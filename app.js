'use strict';
const D=CRAFT_DATA,K=new Map(D.knowledge.map(k=>[k.id,k])),R=new Map(D.relationships.map(r=>[r.id,r])),T=new Map(D.terms.map(t=>[t.id,t])),S=new Map(D.sources.map(s=>[s.id,s]));
const $=id=>document.getElementById(id),app=$('app'),map=$('map'),vp=$('viewport'),canvas=$('edges'),ctx=canvas.getContext('2d'),nodeRoot=$('nodes'),panel=$('panel'),detail=$('detail');
const state={kind:null,id:null,interest:'all',zoom:1,dx:0,dy:0};const nodes=new Map(),edges=new Map();
const positions={K001:{x:-185,y:0},K002:{x:185,y:-150},K003:{x:185,y:150}};
const fact={
 K001:{material:'栃の木',feature:'木目の模様'},
 K002:{material:'木と銀',feature:'異なる素材の組み合わせ'},
 K003:{material:'古いジーンズ生地',feature:'使い込まれた風合い'}
};
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const button=(label,cls,fn)=>{const e=make('button',cls,label);e.type='button';e.addEventListener('click',fn);return e};
function chain(){const i=make('span','chain');i.setAttribute('aria-hidden','true');return i}
function layers(){const n=make('span','layer-icon');n.append(make('i'),make('i'),make('i'));n.setAttribute('aria-hidden','true');return n}
function sourceLink(s){const a=make('a','',s.label);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';return a}
function sourceBlock(refs){const s=make('details','source-box');s.append(make('summary','','出典・根拠を見る'));const ul=make('ul');[...new Set(refs.map(r=>typeof r==='string'?r:r.sourceId))].forEach(id=>{const x=S.get(id);if(!x)return;const li=make('li');li.append(sourceLink(x));const v=[x.publication||x.publisher];if(x.verification?.includes('indexed'))v.push('公開索引の記述を確認（原PDF全文は未照合）');li.append(make('span','source-note',v.filter(Boolean).join('・')));ul.append(li)});s.append(ul);return s}
function openTerm(id,opener){const t=T.get(id);if(!t)return;const d=make('dialog'),inner=make('div','dialog-inner');inner.append(make('h2','',t.name+'（'+t.reading+'）'),make('p','',t.definition));t.sourceRefs.forEach(s=>{if(S.has(s))inner.append(sourceLink(S.get(s)))});inner.append(button('閉じる','solid',()=>d.close()));d.append(inner);document.body.append(d);d.addEventListener('close',()=>{d.remove();opener?.focus({preventScroll:true})},{once:true});d.showModal();}
function rich(text,cls=''){const p=make('p',cls);const terms=[...T.values()].sort((a,b)=>b.name.length-a.name.length);const regex=new RegExp(terms.map(t=>t.name).join('|'),'g');let prev=0;for(const m of (text||'').matchAll(regex)){p.append(document.createTextNode(text.slice(prev,m.index)));const t=terms.find(t=>t.name===m[0]);const b=button(m[0],'term',()=>openTerm(t.id,b));b.setAttribute('aria-label',t.name+'の意味を見る');p.append(b);prev=m.index+m[0].length;}p.append(document.createTextNode((text||'').slice(prev)));return p}
function block(title,content,cls='detail-block'){const s=make('section',cls);s.append(make('h3','',title),rich(content));return s}
function related(id){return D.relationships.filter(r=>r.knowledgeIds.includes(id))}
function drawGrain(c,x,y,w,h,rot,tone){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,tone[0]);g.addColorStop(1,tone[1]);c.fillStyle=g;c.fillRect(x,y,w,h);
 c.translate(x+w/2,y+h/2);c.rotate(rot);const span=Math.hypot(w,h);
 for(let i=-span;i<span;i+=Math.max(5,h*.079)){c.beginPath();for(let j=-span;j<span;j+=3){const yy=i+Math.sin(j*.058+i*.036)*2.6+Math.sin(j*.14+i*.02)*.9;if(j===-span)c.moveTo(j,yy);else c.lineTo(j,yy)}c.lineWidth=i%2?1.15:1.8;c.strokeStyle='rgba(83,45,21,.32)';c.stroke()}
 c.restore();
}
function drawMaterial(c,id,x,y,w,h){
 if(id==='K001'){
  const tones=[['#9d633b','#c38d58'],['#dab17b','#c79860'],['#bd8550','#a46d43'],['#dbb581','#c8965c'],['#c39766','#a97646'],['#cda167','#d8b882']];
  const ww=w/3,hh=h/2;
  for(let i=0;i<6;i++){drawGrain(c,x+(i%3)*ww,y+Math.floor(i/3)*hh,ww+.6,hh+.6,i%2===0?0:Math.PI/2,tones[i])}
 }else if(id==='K002'){
  drawGrain(c,x,y,w,h,.05,['#6e5345','#443126']);
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const s=c.createLinearGradient(x,y,x+w,y+h);s.addColorStop(0,'#809897');s.addColorStop(.38,'#eff2e9');s.addColorStop(.6,'#bdc6c3');s.addColorStop(1,'#ecf1eb');c.strokeStyle=s;c.lineWidth=Math.max(2,w*.025);
  c.beginPath();c.moveTo(x,y+h*.3);c.lineTo(x+w,y+h*.3);c.moveTo(x,y+h*.69);c.lineTo(x+w,y+h*.69);c.moveTo(x+w*.49,y);c.lineTo(x+w*.49,y+h);c.stroke();c.restore();
 }else{
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle='#42677e';c.fillRect(x,y,w,h);
  for(let j=0;j<=w;j+=5){c.fillStyle=j%15===0?'#87a5ae80':'#668b9e9c';c.fillRect(x+j,y,2,h)}
  for(let j=0;j<=h;j+=4){c.fillStyle=j%12===0?'#d7e0df65':'#254c6580';c.fillRect(x,y+j,w,1.8)}
  for(let j=0;j<18;j++){const px=(j*23.7)%(w-1),py=(j*17.1)%(h-1);c.fillStyle='#c6d5d550';c.fillRect(x+px,y+py,Math.min(w-px,8),1.2)}
  const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#b1c4bf20');g.addColorStop(1,'#20394935');c.fillStyle=g;c.fillRect(x,y,w,h);c.restore();
 }
}
function material(id,hero=false){const c=make('canvas');c.width=hero?560:240;c.height=hero?240:240;const g=c.getContext('2d');if(hero){g.fillStyle='#eeeae0';g.fillRect(0,0,c.width,c.height);const w=360,h=200;drawMaterial(g,id,(c.width-w)/2,(c.height-h)/2,w,h)}else drawMaterial(g,id,0,0,c.width,c.height);c.setAttribute('role','img');c.setAttribute('aria-label',K.get(id).title+'の模式図（実作品の再現ではありません）');return c}
function buildNodes(){
 D.knowledge.forEach(k=>{const b=button('','knowledge',()=>select('knowledge',k.id));b.setAttribute('aria-label',k.title+'、'+k.domain+'の工夫を見る');b.setAttribute('aria-pressed','false');const sample=make('span','sample');sample.append(material(k.id),layers());const copy=make('span','node-copy');copy.append(make('span','node-name',k.title),make('span','node-domain',k.domain),make('span','node-summary',k.summary));b.append(sample,copy);nodeRoot.append(b);nodes.set(k.id,b)});
 D.relationships.forEach(r=>{const b=button('','edge-btn',()=>select('connection',r.id));b.setAttribute('aria-label',r.title+'：'+r.knowledgeIds.map(id=>K.get(id).title).join('と')+'の関係を見る');b.setAttribute('aria-pressed','false');const dot=make('span','edge-dot');dot.append(chain());b.append(dot,make('span','edge-label',r.title));nodeRoot.append(b);edges.set(r.id,b)});
}
let scheduled=false,renderMetrics=null;
function renderSoon(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;layout()})}
function layout(){
 const w=vp.clientWidth,h=vp.clientHeight;if(!w||!h)return;const mobile=w<600,ratio=Math.min(devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 const fit=Math.max(.29,Math.min((w-(mobile?138:230))/370,(h-(mobile?219:260))/300,1.7));
 const cx=w/2,cy=h/2+(mobile?10:8),scale=fit*state.zoom;renderMetrics={w,h,cx,cy,fit,scale};
 const project=p=>({x:cx+state.dx+p.x*scale,y:cy+state.dy+p.y*scale});
 const edgeSelected=state.kind==='connection'?R.get(state.id):null;
 const relatedIds=state.kind==='knowledge'?new Set(related(state.id).flatMap(r=>r.knowledgeIds)):new Set(edgeSelected?.knowledgeIds||[]);
 const selectedR=new Set(state.kind==='knowledge'?related(state.id).map(r=>r.id):edgeSelected?[edgeSelected.id]:[]);
 const activeInterest=k=>state.interest==='all'||k.interestIds.includes(state.interest);
 const size=Math.round(Math.max(mobile?44:60,Math.min(mobile?73:116,(mobile?58:82)*Math.sqrt(state.zoom)*(mobile?Math.min(1,fit/.58):1))));
 for(const r of D.relationships){
   const [a,b]=r.knowledgeIds.map(id=>project(positions[id]));const c1={x:a.x+(b.x-a.x)*.43,y:a.y},c2={x:a.x+(b.x-a.x)*.57,y:b.y};
   const connectionActive=selectedR.has(r.id),dim=(state.kind&&!connectionActive)||(!r.knowledgeIds.some(id=>activeInterest(K.get(id))));
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.bezierCurveTo(c1.x,c1.y,c2.x,c2.y,b.x,b.y);ctx.strokeStyle=connectionActive?'#e9c58b':dim?'#68877d88':'#a2bbb0';ctx.lineWidth=connectionActive?2.8:1.6;ctx.stroke();
   const middle={x:(a.x+3*c1.x+3*c2.x+b.x)/8,y:(a.y+3*c1.y+3*c2.y+b.y)/8};
   const el=edges.get(r.id);el.style.left=middle.x+'px';el.style.top=middle.y+'px';el.classList.toggle('active',state.kind==='connection'&&state.id===r.id);el.classList.toggle('dim',!!dim);el.setAttribute('aria-pressed',String(state.kind==='connection'&&state.id===r.id));
 }
 for(const k of D.knowledge){const p=project(positions[k.id]),el=nodes.get(k.id),active=state.kind==='knowledge'&&state.id===k.id,rel=edgeSelected?.knowledgeIds.includes(k.id)||false;
  const low=state.zoom<.82&&!active&&!rel,high=state.zoom>1.45&&!mobile;el.classList.toggle('low',low);el.classList.toggle('high',high);el.classList.toggle('active',active);el.classList.toggle('related',rel);el.classList.toggle('dim',(!activeInterest(k)&&!active&&!rel)||(state.kind==='connection'&&!rel)||(state.kind==='knowledge'&&!relatedIds.has(k.id)));
  const s=low?44:size;el.style.setProperty('--size',s+'px');el.style.left=p.x+'px';el.style.top=p.y+'px';el.style.transform='translate(-50%, -'+(s/2)+'px)';el.setAttribute('aria-pressed',String(active||rel));
 }
 $('scale').textContent=Math.round(state.zoom*100)+'%';$('minus').disabled=state.zoom<=.62+.01;$('plus').disabled=state.zoom>=2.45-.01;
}
function hideHint(){$('intro-hint').classList.add('gone')}
function select(kind,id,fromHistory=false){
 if(kind==='knowledge'&&!K.has(id)||kind==='connection'&&!R.has(id))return;
 const same=state.kind===kind&&state.id===id;if(same&&!fromHistory)return;
 state.kind=kind;state.id=id;app.classList.add('has-detail');panel.hidden=false;hideHint();renderDetail();
 if(!fromHistory){history.pushState({kind,id},'', '#'+kind+'/'+id)}renderSoon();
}
function closePanel(fromHistory=false){state.kind=null;state.id=null;panel.hidden=true;app.classList.remove('has-detail');if(!fromHistory)history.pushState({},'','#map');renderSoon()}
function applyRoute(){const [kind,id]=location.hash.slice(1).split('/');if((kind==='knowledge'&&K.has(id))||(kind==='connection'&&R.has(id)))select(kind,id,true);else closePanel(true)}
function labelType(kind,s){const type=$('panel-type');type.replaceChildren();const ico=make('span',kind==='knowledge'?'kind-square':'kind-round');if(kind==='connection')ico.append(chain());type.append(ico,document.createTextNode(s))}
function renderDetail(){detail.replaceChildren();detail.scrollTop=0;
 if(state.kind==='knowledge'){
  const k=K.get(state.id);labelType('knowledge','工夫 / '+k.domain);detail.append(make('h2','',k.title),rich(k.summary,'summary'));
  const hero=make('figure','sample-hero');hero.append(material(k.id,true),make('figcaption','caption','模式図（実作品の再現ではありません）'));detail.append(hero);
  detail.append(block('制作事例',k.case),block('方法',k.method));if(k.documentedIntent)detail.append(block('制作の意図',k.documentedIntent));
  detail.append(block('研究の着眼点',k.viewpoint,'viewpoint'));
  if(k.termIds.length){const s=make('section','detail-block');s.append(make('h3','','用語'));const terms=make('div','terms');k.termIds.forEach(id=>{const t=T.get(id);if(t){const b=button(t.name+'（'+t.reading+'）','term-chip',()=>openTerm(id,b));terms.append(b)}});s.append(terms);detail.append(s)}
  detail.append(sourceBlock(k.sourceRefs));
  const rs=make('section','detail-block');rs.append(make('h3','','つながる工夫'));const list=make('div','related-list');related(k.id).forEach(r=>{const other=K.get(r.knowledgeIds.find(id=>id!==k.id));const b=button('','related-btn',()=>select('connection',r.id));const ico=make('span','small-edge');ico.append(chain());const text=make('span');text.append(make('strong','',r.title),make('small','',other.title));b.append(ico,text);list.append(b)});rs.append(list);detail.append(rs)
 }else if(state.kind==='connection'){
  const r=R.get(state.id);labelType('connection',r.basis==='researcher_comparison'?'つながり / 研究上の比較':'つながり / 技法の関係');detail.append(make('h2','',r.title));
  const headline=r.id==='R002'?'素材の特徴に目を向け、表現に活かす。':'表面に材料をはめ込んで模様をつくる。';detail.append(rich(headline,'summary'));
  const comp=make('div','compare-rows');
  r.knowledgeIds.forEach(id=>{const k=K.get(id),row=make('article','compare-row'),art=make('div','compare-art');art.append(material(id));const info=make('div','compare-info');info.append(make('small','',k.domain),button(k.title,'compare-title',()=>select('knowledge',id)));const dl=make('dl');const f=fact[id];[["素材",f.material],["特徴",f.feature],["方法",k.method]].forEach(([a,b])=>{dl.append(make('dt','',a),make('dd','',b))});info.append(dl);row.append(art,info);comp.append(row)});detail.append(comp,make('p','caption','素材の図は模式図です。'));
  detail.append(block(r.basis==='researcher_comparison'?'共通する着眼点（本研究の整理）':'共通する技法の関係',r.summary,'viewpoint'));
  detail.append(make('p','relation-note',r.basis==='researcher_comparison'?'二つの制作事例を比較して見いだした着眼点です。同じ技法・歴史的な因果関係を示すものではありません。':'資料をもとに整理した技法上の関係です。作品同士の影響や歴史的な因果関係を示すものではありません。'));
  detail.append(sourceBlock(r.sourceRefs));const actions=make('div','actions');r.knowledgeIds.forEach(id=>actions.append(button(K.get(id).title+'を見る','outline',()=>select('knowledge',id))));detail.append(actions)
 }
}
function zoomAt(next,x,y){if(!renderMetrics){layout();if(!renderMetrics)return}const old=state.zoom;next=Math.max(.62,Math.min(2.45,next));if(Math.abs(next-old)<.0001)return;const m=renderMetrics,rel=next/old;state.dx=x-m.cx-(x-m.cx-state.dx)*rel;state.dy=y-m.cy-(y-m.cy-state.dy)*rel;state.zoom=next;clampPan();hideHint();renderSoon()}
function clampPan(){const w=vp.clientWidth,h=vp.clientHeight;state.dx=Math.max(-w*.85,Math.min(w*.85,state.dx));state.dy=Math.max(-h*.8,Math.min(h*.8,state.dy))}
function stepZoom(f){const m=renderMetrics;if(m)zoomAt(state.zoom*f,m.cx,m.cy)}
$('plus').addEventListener('click',()=>stepZoom(1.25));$('minus').addEventListener('click',()=>stepZoom(.8));$('reset').addEventListener('click',()=>{state.zoom=1;state.dx=state.dy=0;renderSoon();hideHint()});
$('close').addEventListener('click',()=>{const target=state.kind==='knowledge'?nodes.get(state.id):edges.get(state.id);closePanel();target?.focus({preventScroll:true})});
$('interest').addEventListener('change',e=>{state.interest=e.target.value;const n=D.knowledge.filter(k=>state.interest==='all'||k.interestIds.includes(state.interest)).length;$('count').textContent=state.interest==='all'?'工夫 3件 ・ つながり 2件':n+'件の工夫に注目';hideHint();renderSoon()});
$('help').addEventListener('click',()=>$('help-dialog').showModal());$('help-close').addEventListener('click',()=>$('help-dialog').close());
vp.addEventListener('wheel',e=>{e.preventDefault();const rect=vp.getBoundingClientRect();zoomAt(state.zoom*Math.exp(-e.deltaY*.0015),e.clientX-rect.left,e.clientY-rect.top)},{passive:false});
const pointers=new Map();let dragStart=null,pinch=null;
function startPinch(){const [a,b]=[...pointers.values()];pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};dragStart=null;}
vp.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;const rect=vp.getBoundingClientRect();pointers.set(e.pointerId,{x:e.clientX-rect.left,y:e.clientY-rect.top});vp.setPointerCapture(e.pointerId);if(pointers.size===2)startPinch();else if(pointers.size===1)dragStart={x:e.clientX,y:e.clientY,dx:state.dx,dy:state.dy};});
vp.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const rect=vp.getBoundingClientRect();pointers.set(e.pointerId,{x:e.clientX-rect.left,y:e.clientY-rect.top});
 if(pointers.size===2&&pinch){const [a,b]=[...pointers.values()],dist=Math.hypot(a.x-b.x,a.y-b.y),x=(a.x+b.x)/2,y=(a.y+b.y)/2;if(pinch.distance>1&&dist>1){state.dx+=x-pinch.x;state.dy+=y-pinch.y;zoomAt(state.zoom*dist/pinch.distance,x,y);clampPan();renderSoon()}pinch={distance:dist,x,y};}
 else if(dragStart){const dx=e.clientX-dragStart.x,dy=e.clientY-dragStart.y;if(Math.hypot(dx,dy)>3){state.dx=dragStart.dx+dx;state.dy=dragStart.dy+dy;clampPan();hideHint();renderSoon()}}
});
function release(e){pointers.delete(e.pointerId);pinch=null;if(pointers.size===1){const [a]=pointers.values(),r=vp.getBoundingClientRect();dragStart={x:a.x+r.left,y:a.y+r.top,dx:state.dx,dy:state.dy}}else dragStart=null}
vp.addEventListener('pointerup',release);vp.addEventListener('pointercancel',release);vp.addEventListener('lostpointercapture',release);
vp.addEventListener('keydown',e=>{if(e.target.closest('button'))return;let handled=true;switch(e.key){case '+':case '=':stepZoom(1.25);break;case '-':stepZoom(.8);break;case 'ArrowUp':state.dy+=36;break;case 'ArrowDown':state.dy-=36;break;case 'ArrowLeft':state.dx+=36;break;case 'ArrowRight':state.dx-=36;break;case '0':state.zoom=1;state.dx=state.dy=0;break;default:handled=false}if(handled){e.preventDefault();clampPan();hideHint();renderSoon()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.kind&&!document.querySelector('dialog[open]'))closePanel()});
window.addEventListener('popstate',applyRoute);window.addEventListener('hashchange',applyRoute);
buildNodes();new ResizeObserver(renderSoon).observe(vp);applyRoute();renderSoon();
