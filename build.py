#!/usr/bin/env python3
"""讀 prompts.json，產生首頁與每個作品頁。用法：python3 build.py"""
import json,html,pathlib
R=pathlib.Path(__file__).parent
RAW='https://whocare-lab.github.io/stone-portrait-prompts/'   # 圖片一律用完整網址，todo168.org 才讀得到
WEB='https://todo168.org/stone-portrait-prompts/'
D=json.loads((R/'prompts.json').read_text(encoding='utf8'));e=html.escape
ids=[d['id'] for d in D];assert len(set(ids))==len(ids),'id 重複'
for d in D:
    for k in('圖片','分享圖'):assert (R/d[k]).exists(),f"找不到圖片 {d[k]}"
    for g in d['選項']:
        for o in g['其他']:
            for v in('完整版','精簡版'):
                assert any(a in d[v] for a,_ in o['替換']),f"{d['名稱']}／{g['標題']}／{o['名稱']}：{v}裡找不到要替換的字"
CSS=(R/'src/style.css').read_text(encoding='utf8');JS=(R/'src/app.js').read_text(encoding='utf8')
def page(title,desc,path,img,body,data):
    j=json.dumps(data,ensure_ascii=False).replace('<','\\u003c')
    return f'''<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><meta name="theme-color" content="#0c0a09">
<link rel="canonical" href="{WEB}{path}">
<meta property="og:type" content="website"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{WEB}{path}"><meta property="og:image" content="{RAW}{img}"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@700;900&family=Noto+Sans+TC:wght@400;700&display=swap">
<style>{CSS}</style>
</head>
<body>
<header><a class="brand" href="https://todo168.org/">石頭哥工具箱</a><a href="https://todo168.org/light/">枕著光飛翔</a></header>
{body}
<footer><b>石頭哥</b><p>元智 DBA博士生｜教育部部定講師<br>27年半導體品管副處｜元智大學業師｜明新科大講師</p><p class="note">示範照片由 AI 生成，不是真實人物。請用自己的照片，或先取得對方同意。這裡只提供提示詞，不會收到你的照片。</p></footer>
<script>const DATA={j};
{JS}</script>
</body>
</html>
'''
def pic(d,first):return f'<img src="{RAW}{d["圖片"]}" width="1122" height="1402" alt="{e(d["圖片說明"])}"'+(' fetchpriority="high">' if first else ' loading="lazy">')
cards=''.join(f'''<article><a class="pic" href="{d['id']}/">{pic(d,i==0)}<h2>{e(d['名稱'])}</h2></a>
<p>{e(d['一句話'])}</p><div class="row"><button class="go" data-copy="{d['id']}">複製提示詞</button><a class="more" href="{d['id']}/">換背景、換造型</a></div><p class="say" role="status"></p></article>''' for i,d in enumerate(D))
home=f'''<main class="home"><div class="top"><h1>AI 人像提示詞</h1><p>上傳一張自己的照片，貼上提示詞，就能換一張新的。</p></div>
<div class="wall">{cards}</div>
<section class="how"><h2>怎麼用</h2><ol><li>打開 <a href="https://gemini.google.com/" target="_blank" rel="noopener">Gemini</a>，上傳一張臉部清楚的照片</li><li>回來按「複製提示詞」</li><li>貼上送出。不像本人時，換一張正面、光線均勻的照片再試</li></ol></section></main>'''
(R/'index.html').write_text(page('AI 人像提示詞｜石頭哥','、'.join(d['名稱'] for d in D)+'：看照片挑一款，提示詞一鍵複製。','',D[0]['分享圖'],home,D),encoding='utf8')
for i,d in enumerate(D):
    opts=''.join(f'<fieldset><legend>{e(g["標題"])}</legend>'+''.join(f'<label><input type="radio" name="g{k}" value="{n}"{" checked" if n==0 else ""}><span>{e(t)}</span></label>' for n,t in enumerate([g['預設']]+[o['名稱'] for o in g['其他']]))+'</fieldset>' for k,g in enumerate(d['選項']))
    n=D[(i+1)%len(D)]
    nxt=f'<a class="next" href="../{n["id"]}/"><img src="{RAW}{n["圖片"]}" alt="" loading="lazy" width="1122" height="1402"><span>下一款<b>{e(n["名稱"])}</b></span></a>' if len(D)>1 else ''
    b=f'''<main class="one"><div class="pic">{pic(d,True)}</div>
<div class="txt"><a class="back" href="../">← 全部人像</a><h1>{e(d['名稱'])}</h1><p>{e(d['一句話'])}</p>
<form>{opts}<fieldset><legend>長度</legend><label><input type="radio" name="v" value="完整版" checked><span>完整版</span></label><label><input type="radio" name="v" value="精簡版"><span>精簡版</span></label></fieldset></form>
<p class="say hint">選好之後，下面的提示詞會自動換好。照片是預設款的示範。</p>
<pre id="p" tabindex="0" lang="en">{e(d['完整版'])}</pre>
<div class="bar"><button class="go" data-copy="{d['id']}">複製提示詞</button><a class="more" href="https://gemini.google.com/" target="_blank" rel="noopener">打開 Gemini</a></div><p class="say" role="status"></p>
{nxt}</div></main>'''
    (R/d['id']).mkdir(exist_ok=True)
    (R/d['id']/'index.html').write_text(page(f"{d['名稱']}提示詞｜石頭哥",d['一句話'],d['id']+'/',d['分享圖'],b,[d]),encoding='utf8')
print('完成：首頁＋',len(D),'個作品頁',ids)
