const f=document.querySelector('form'),p=document.getElementById('p');
// 依選項換字；mark=true 時標出換過的地方
function make(d,mark){
  let t=f?d[f.v.value]:d['完整版'];const M=[];
  if(f)d['選項'].forEach((g,k)=>{const n=+f['g'+k].value;if(n)for(const [a,b] of g['其他'][n-1]['替換'])if(t.includes(a)){t=t.replace(a,()=>b);M.push(b)}});
  return mark?[t,M]:t}
if(f)f.onchange=()=>{const [t,M]=make(DATA[0],true);p.textContent='';let r=t;
  while(r){let i=-1,h='';for(const m of M){const x=r.indexOf(m);if(x>=0&&(i<0||x<i)){i=x;h=m}}
    if(i<0){p.append(r);break}const k=document.createElement('mark');k.textContent=h;p.append(r.slice(0,i),k);r=r.slice(i+h.length)}
  document.querySelector('[role=status]').textContent=''};
async function put(t){try{await navigator.clipboard.writeText(t);return true}catch{
  const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}}
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
  const d=DATA.find(x=>x.id===b.dataset.copy),ok=await put(make(d)),s=b.parentElement.nextElementSibling;
  b.textContent=ok?'已複製':'複製提示詞';s.textContent=ok?'到 Gemini 上傳照片，再貼上就可以了。':'這個瀏覽器不讓網頁複製，請長按提示詞自己複製。';
  if(ok)setTimeout(()=>b.textContent='複製提示詞',2500)});
