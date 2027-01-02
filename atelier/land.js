ink='#193d33'
const el=s=>document.querySelector(s),world=el('#world'),stage=el('main'),panel=el('dialog'),small=()=>stage.clientWidth<900
const titles = collection.viewpoints.map(v => v.question)
const lens = collection.viewpoints.map(v => v.comparison)
const crafts = collection.viewpoints.flatMap(v => collection.crafts.filter(c => c.viewpoint === v.id))
const names = crafts.map(c => c.title)
const notes = crafts.map(c => [c.field,c.observation,c.background])
function evidenceFor(c) {
 const src = collection.sources[c.source]
 const label = {A:'作品解説が選択理由を説明',B:'工程・資料に基づく整理。作者の意図は未確認',C:'研究者の仮説。作者の意図は未確認'}[c.evidence]
 const credit = src.url ? `<a href="${src.url}" target="_blank" rel="noopener">${src.label}</a>` : src.label
 const status = src.match==='pending' ? '原文との照合は未了です。' : src.url ? '' : '参照箇所の表示は準備中です。'
 return `<details open><summary>根拠と出典</summary><p>${label}</p>${credit} ${status}</details>`
}
function companion(k) {
 const id = crafts[k].workId
 if (!id) return ''
 const n = crafts.findIndex((c,i) => i!==k && c.workId===id)
 return n<0 ? '' : `<button onclick="show('k${n}')">同じ作品の別の工夫　${names[n]}</button>`
}
const colors=['#ad4b28','#167069','#a16520','#445e99','#993c50'],xy=[[-142,-96],[142,-96],[0,112]]
const icon=k=>'<svg viewBox="-40 -40 80 80" aria-hidden="true">'+swatch(crafts[k].symbol)+'</svg>'
let centers,scale,X,Y,base,idx=0,sel='',pt=new Map(),moved=false
world.innerHTML='<svg style="position:absolute;width:0;height:0"><defs><clipPath id="sq"><rect x="-38" y="-38" width="76" height="76"/></clipPath></defs></svg>'+rep(5,i=>{
let c=colors[i],lines=rep(15,j=>path(curve(t=>{let r=1+.068*S(3*t+i)+.054*C(5*t+j*.07+i);return [(86+j*11)*r*C(t),(54+j*8)*r*S(t)]},96),c,j%5?1:1.9,.39))
return '<section class="land" style="--c:'+c+'"><svg viewBox="-245 -161 490 322">'+'<g class="terrain">'+lines+'</g><g class="threads">'+xy.map(([x,y],j)=>'<g class="arm"><path d="M0 -24 L'+x+' '+y+'" stroke="#f7f7ec" stroke-width="7"/><path pathLength="1" d="M0 -24 L'+x+' '+y+'" stroke="currentColor" stroke-width="2.5"/></g>').join('')+'</g>'+'</svg><button class="place" data-a="z'+i+'"><div class="samples" aria-hidden="true">'+rep(3,j=>icon(3*i+j))+'</div><span>'+titles[i].replace('時の変化とどう付き合うか','時の変化と<wbr>どう付き合うか').replace('何を変え、何を守るか','何を変え、<wbr>何を守るか').replace('素材の癖をどう生かすか','素材の癖を<wbr>どう生かすか')+'？</span></button>'+xy.map(([x,y],j)=>{let k=3*i+j;return '<button class="tile" data-a="k'+k+'" style="left:'+(245+x)+'px;top:'+(161+y)+'px">'+icon(k)+'<span>'+names[k]+'</span><em>'+notes[k][0]+'</em></button>'}).join('')+'<button class="ask" data-a="q'+i+'"><b>見比べる</b><span>'+titles[i]+'？</span></button></section>'})
const W=()=>stage.clientWidth,H=()=>stage.clientHeight
function layout(){
let narrow=small()
centers=narrow?[[240,180],[755,380],[240,690],[755,890],[240,1200]]:[[262,205],[792,246],[1310,190],[517,616],[1070,606]]
document.querySelectorAll('.land').forEach((l,i)=>{l.querySelectorAll('.tile').forEach((t,j)=>{
let y=narrow?(j===2?185:-151):xy[j][1]
t.style.top=(161+y)+'px'
l.querySelectorAll('.arm')[j].querySelectorAll('path').forEach(p=>p.setAttribute('d','M0 -24 L'+xy[j][0]+' '+y))
})
l.style.left=centers[i][0]+'px';l.style.top=centers[i][1]+'px'})
base=Math.min(W()/(narrow?1030:1580),(H()-36)/(narrow?1390:830));home()
}
let picked=-1
const lands=[...document.querySelectorAll('.land')]
const midScale=()=>Math.max(base*1.36,Math.min(1.15,W()/462,(H()-48)/(small()?470:350)),.64)
const nearScale=()=>midScale()*1.52
function highlight(k){
lands.forEach((l,i)=>{
 let on=i===Math.floor(k/3)
 l.classList.toggle('lit',on)
 l.querySelectorAll('.arm').forEach((a,j)=>a.classList.toggle('primary',on&&j===k%3))
 l.querySelectorAll('.tile').forEach((t,j)=>t.classList.toggle('active',on&&j===k%3))
})
}
function pick(k){
 picked=k;highlight(k)
 lands.forEach(l=>l.querySelector('.ask').classList.remove('active'))
 if(k>=0)idx=Math.floor(k/3)
}
function home(){pick(-1);scale=base;X=small()?505:785;Y=(small()?690:410)+14/base;paint()}
function paint(){
let compact=scale<base+(midScale()-base)*.65,near=scale>=nearScale()*.94
if(compact&&picked>=0)pick(-1)

world.style.setProperty("--label",Math.min(53,Math.max(22,14/scale))+"px")
X=Math.min((small()?1000:1570),Math.max(0,X));Y=Math.min(small()?1390:820,Math.max(0,Y))
world.className=(compact?'compact':near?'near':'')+(small()?' mobile':'')
world.style.transform='translate('+(W()/2-X*scale)+'px,'+(H()/2-Y*scale)+'px) scale('+scale+')'
el('#tip').textContent=compact?'問いを選んで、地図に近づく':'四角で観察する　／　丸で見比べる'
document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('sel',j===(compact?1:near?3:2)))
}
function focusAt(i,s){if(i!==idx)pick(-1);idx=i;[X,Y]=centers[i];scale=Math.max(s,base);Y+=12/scale;paint()}
function zoomAt(s,x=0,y=0){s=Math.max(base,Math.min(Math.max(2.6,nearScale()),s));if(s===base)return home();X+=x*(1/scale-1/s);Y+=y*(1/scale-1/s);scale=Math.max(s,base);paint()}
document.querySelectorAll('nav button').forEach((b,j)=>b.onclick=()=>[()=>zoomAt(scale/1.45),home,()=>focusAt(idx,midScale()),()=>focusAt(idx,nearScale()),()=>zoomAt(scale*1.45),home][j]())
stage.onwheel=e=>{e.preventDefault();zoomAt(scale*Math.exp(-e.deltaY*.002),e.clientX-W()/2,e.clientY-stage.offsetTop-H()/2)}
stage.onpointerdown=e=>{if(!pt.size)moved=false;pt.set(e.pointerId,[e.clientX,e.clientY]);world.style.transition='none';e.target.setPointerCapture(e.pointerId)}
const dist=()=>{let [a,b]=pt.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
stage.onpointermove=e=>{let a=pt.get(e.pointerId);if(!a)return;let dx=e.clientX-a[0],dy=e.clientY-a[1];if(!moved&&Math.hypot(dx,dy)<5)return;moved=true;let d=pt.size===2&&dist();pt.set(e.pointerId,[e.clientX,e.clientY]);if(d)zoomAt(scale*dist()/d);else{X-=dx/scale;Y-=dy/scale;paint()}}
stage.onpointerup=stage.onpointercancel=e=>{pt.delete(e.pointerId);if(!pt.size)world.style.transition=''}
function show(id){
panel.classList.remove('wood','wide','pot');sel=id;let k=+id.slice(1),q=id[0]==='q',i=q?k:Math.floor(k/3);if(!q)pick(k)
else if(idx!==i)pick(-1)
idx=i
document.querySelectorAll('[data-a]').forEach(b=>b.classList.toggle('active',b.dataset.a===id))
panel.innerHTML='<header><i>0'+(i+1)+'　／　'+(q?'工夫を見比べる':notes[k][0])+'</i><button onclick="panel.close()">地図へ　×</button></header>'+(q?'<h1>'+titles[i]+'？</h1><small>研究者が選んだ比較の視点</small>'+rep(3,j=>{let n=i*3+(picked>=0?(picked%3+j)%3:j);return '<article>'+icon(n)+'<div><small>'+notes[n][0]+'</small><h3>'+names[n]+'</h3><p>'+notes[n][1]+'</p><button onclick="show(\'k'+n+'\')">詳しく見る →</button></div></article>'})+'<p>'+lens[i]+'</p>':'<h1>'+names[k]+'</h1>'+icon(k).replace('<svg','<svg class="big"')+'<small>細部の模式図</small><p>'+notes[k][1]+'</p>'+(notes[k][2]?'<p>'+notes[k][2]+'</p>':'')+(k===0?'<a href="study.html">光と木目を動かす　↗</a>':'')+'<button class="go" onclick="show(\'q'+i+'\')">'+titles[i]+'？　見比べる →</button>'+companion(k)+evidenceFor(crafts[k]))
if(!q&&crafts[k].id==='K01')woodView();if(!q&&crafts[k].id==='K13')potView();if(!panel.open)panel.showModal();panel.scrollTop=0;panel.querySelector('button').focus()
}
world.onclick=e=>{let b=e.target.closest('button');if(!b||moved&&e.detail)return;let id=b.dataset.a;let n=+id.slice(1)
if(id[0]=='z'){pick(-1);focusAt(n,midScale())}
else show(id)}
panel.onclick=e=>{let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientY<b.top)panel.close()}
window.onresize=layout;world.style.transition="none";layout();requestAnimationFrame(()=>requestAnimationFrame(()=>world.style.transition=""))

panel.onclose=()=>{highlight(picked);if(Math.abs(X-centers[idx][0])*scale>W()*.32||Math.abs(Y-centers[idx][1])*scale>H()*.32)focusAt(idx,midScale())}
world.onpointerover=e=>{let t=e.target.closest('.tile');if(t&&e.pointerType==='mouse'&&picked<0&&!pt.size)highlight(+t.dataset.a.slice(1))}
world.onpointerout=e=>{if(picked<0&&e.target.closest('.tile'))highlight(-1)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.open){pick(-1);paint()}})
