const f=document.querySelector('form'),p=document.getElementById('p');
// 依選項換字；mark=true 時標出換過的地方
function make(d,mark,version){
  let t=d[version||(f?f.v.value:'完整版')];const M=[];
  if(f)d['選項'].forEach((g,k)=>{const n=+f['g'+k].value;if(n)for(const [a,b] of g['其他'][n-1]['替換'])if(t.includes(a)){t=t.replace(a,()=>b);M.push(b)}});
  return mark?[t,M]:t}
if(f)f.onchange=()=>{const [t,M]=make(DATA[0],true);p.textContent='';let r=t;
  while(r){let i=-1,h='';for(const m of M){const x=r.indexOf(m);if(x>=0&&(i<0||x<i)){i=x;h=m}}
    if(i<0){p.append(r);break}const k=document.createElement('mark');k.textContent=h;p.append(r.slice(0,i),k);r=r.slice(i+h.length)}
  document.querySelector('[role=status]').textContent=''};
async function put(t){try{await navigator.clipboard.writeText(t);return true}catch{
  const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}}
document.querySelectorAll('[data-copy]').forEach(b=>{
  const label=b.textContent.trim();let reset;
  b.onclick=async()=>{
    const d=DATA.find(x=>x.id===b.dataset.copy),version=b.dataset.version;
    const t=make(d,false,version),ok=await put(t);
    const card=b.closest('article'),s=card?card.querySelector('[role=status]'):b.parentElement.nextElementSibling;
    clearTimeout(reset);
    b.textContent=ok?'已複製 ✓':label;
    s.textContent=ok?(version?version+'已複製；到 Gemini 上傳照片後貼上即可。':'到 Gemini 上傳照片，再貼上就可以了。'):'這個瀏覽器無法自動複製，請展開提示詞後手動複製。';
    if(ok)reset=setTimeout(()=>b.textContent=label,2500);
    else if(card){const preview=card.querySelector('details[data-preview="'+version+'"]');if(preview)preview.open=true;}
  }
});

/* 每個主題各自輪播；只預載下一張，離開畫面或切換分頁時不再下載新的照片。 */
document.querySelectorAll('[data-gallery]').forEach(frame=>{
  const d=DATA.find(x=>x.id===frame.dataset.gallery);
  const slides=d&&d['相簿'];
  if(!slides||slides.length<2)return;
  const root='https://whocare-lab.github.io/stone-portrait-prompts/';
  const photo=frame.querySelector('.gallery-image'),link=frame.querySelector('.gallery-pic');
  const caption=frame.querySelector('.gallery-caption'),count=frame.querySelector('.gallery-count');
  const play=frame.querySelector('.gallery-play'),prev=frame.querySelector('.gallery-prev'),next=frame.querySelector('.gallery-next');
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  let position=0,requested=0,ticket=0,busy=false,inView=true,playing=!reduce.matches;
  const cache=new Map();
  function load(i){const src=root+slides[i]['圖片'];if(cache.has(src))return cache.get(src);
    const pending=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(src);im.onerror=()=>reject(new Error('image'));im.src=src;});
    cache.set(src,pending);pending.catch(()=>cache.delete(src));return pending;}
  function prefetch(){load((position+1)%slides.length).catch(()=>{});}
  function show(i){
    const target=(i+slides.length)%slides.length,version=++ticket;requested=target;busy=true;
    load(target).then(src=>{
      if(version!==ticket)return;
      const slide=slides[target];position=target;photo.src=src;photo.alt=slide['圖片說明'];
      caption.textContent=slide['標示'];count.textContent=(target+1)+' / '+slides.length;
      if(frame.dataset.galleryMode==='detail')link.href=src;
      busy=false;prefetch();
    }).catch(()=>{if(version===ticket){busy=false;requested=position;}});
  }
  function playState(){play.textContent=playing?'暫停':'播放';play.setAttribute('aria-label',playing?'暫停照片輪播':'播放照片輪播');play.setAttribute('aria-pressed',String(playing));}
  prev.addEventListener('click',()=>show(requested-1));
  next.addEventListener('click',()=>show(requested+1));
  play.addEventListener('click',()=>{playing=!playing;playState();});
  reduce.addEventListener?.('change',()=>{if(reduce.matches){playing=false;playState();}});
  let observer;if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{inView=entries.some(e=>e.isIntersecting);if(inView)prefetch();},{threshold:.15});observer.observe(frame);}
  else prefetch();
  setInterval(()=>{if(playing&&!busy&&inView&&!document.hidden&&!frame.matches(':hover')&&!frame.matches(':focus-within'))show(position+1);},5500);
  playState();
});
