'use strict';
const D=STUDY_DATA,K=new Map(D.nodes.map(k=>[k.id,k])),R=new Map(D.edges.map(r=>[r.id,r]));
const $=id=>document.getElementById(id),app=$('app'),vp=$('viewport'),canvas=$('edges'),ctx=canvas.getContext('2d'),nodeRoot=$('nodes'),panel=$('panel'),detail=$('detail');
const state={kind:null,id:null,interest:'all',topic:null,zoom:1,dx:0,dy:0,density:false};
let priorView=null;
const visitedEdges=new Set();
// Reading depth is independent of the map zoom. Keep a visitor's choice while following links.
let readingDepth='overview';
const depthButtons=[...document.querySelectorAll('#depth-bar [data-depth]')];
let evidenceAnchor=null,evidenceBoxes=[];
function applyReadingDepth(next=readingDepth,resetScroll=false){
 readingDepth=next;detail.dataset.depth=next;
 for(const b of depthButtons)b.setAttribute('aria-pressed',String(b.dataset.depth===next));
 $('depth-inquiry').textContent=state.kind==='connection'?'比較':'工夫';
 // In the reference-focused view, bring evidence forward, without duplicating it.
 if(evidenceAnchor?.parentNode){
  if(next==='detail'){
   const target=state.kind==='knowledge'?detail.querySelector('.summary'):detail.querySelector('.relation-note')||detail.querySelector('h2');
   if(target)target.after(...evidenceBoxes)
  }else evidenceAnchor.after(...evidenceBoxes)
 }
 for(const n of evidenceBoxes)n.open=next==='detail';
 for(const n of detail.querySelectorAll('.diagram-support'))n.open=next!=='overview';
 if(resetScroll)detail.scrollTop=0;
}
depthButtons.forEach(b=>b.addEventListener('click',()=>applyReadingDepth(b.dataset.depth,true)));

const nodes=new Map(),edges=new Map(),terms=new Map();
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const MIN_ZOOM=.62,MAX_ZOOM=9;
for(const e of D.edges)for(const [key,value] of Object.entries(e.terms))terms.set(key.split('（')[0],{key,value});
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const button=(label,cls,fn)=>{const e=make('button',cls,label);e.type='button';e.addEventListener('click',fn);return e};
const related=id=>D.edges.filter(x=>x.nodes.some(n=>n.id===id));
const idsOf=e=>e.nodes.map(n=>n.id);
const chain=()=>{const i=make('span','chain');i.setAttribute('aria-hidden','true');return i};
const layers=()=>{const n=make('span','layer-icon');n.append(make('i'),make('i'),make('i'));n.setAttribute('aria-hidden','true');return n};
function termDialog(t,opener){const d=make('dialog'),inner=make('div','dialog-inner');inner.append(make('h2','',t.key),make('p','',t.value),button('閉じる','solid',()=>d.close()));d.append(inner);document.body.append(d);d.addEventListener('close',()=>{d.remove();opener?.focus({preventScroll:true})},{once:true});d.showModal()}
function rich(text,cls=''){const p=make('p',cls),names=[...terms.keys()].sort((a,b)=>b.length-a.length);if(!names.length){p.textContent=text;return p}const re=new RegExp(names.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');let prev=0;for(const m of text.matchAll(re)){p.append(document.createTextNode(text.slice(prev,m.index)));const b=button(m[0],'term',()=>termDialog(terms.get(m[0]),b));b.setAttribute('aria-label',m[0]+'の意味を見る');p.append(b);prev=m.index+m[0].length}p.append(document.createTextNode(text.slice(prev)));return p}
function sources(selected){const box=make('details','source-box');box.append(make('summary','','出典を見る'));const list=make('ul');for(const id of selected){const k=K.get(id),s=k.source,li=make('li');li.append(make('strong','',k.name));if(s.url){const a=make('a','',s.label);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a)}else li.append(make('span','',s.label));li.append(make('span','source-note',s.note));if(k.audit){li.append(make('span','source-note',(typeof k.audit.ledger_id==='string'&&/^[A-Z]/.test(k.audit.ledger_id)?'新規調査 '+k.audit.ledger_id:'台帳 No.'+k.audit.ledger_id)+'｜'+k.audit.review_status+'｜仮収録・公開未承認'),make('span','source-note',k.audit.cautions))}if(k.sourceStatus)li.append(make('span','source-note',k.sourceStatus+'｜表示検証用・仮収録'));for(const x of k.extraSources||[]){const a=make('a','',x.label);a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a,make('span','source-note',x.note))}list.append(li)}box.append(list);return box}
// All diagrams are deliberately schematic, not reconstructions of real craft objects.
const colors={paper:'#efede3',ink:'#304b43',earth:'#b18c67',clay:'#a88062',cream:'#d8c6a8',teal:'#5d8a80',pale:'#c4dcd0',gold:'#ceab57',wood:'#9c7953',dark:'#486059'};
function rect(g,x,y,w,h,fill,stroke){g.fillStyle=fill;g.fillRect(x,y,w,h);if(stroke){g.strokeStyle=stroke;g.lineWidth=1.5;g.strokeRect(x,y,w,h)}}
function line(g,points,stroke='#49665b',w=2,dash=[]){g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.strokeStyle=stroke;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])}
function poly(g,points,fill,stroke){g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.4;g.stroke()}}
function arrow(g,x1,y1,x2,y2,color=colors.gold,dash=false){line(g,[[x1,y1],[x2,y2]],color,2.2,dash?[5,4]:[]);const a=Math.atan2(y2-y1,x2-x1);poly(g,[[x2,y2],[x2-8*Math.cos(a-.45),y2-8*Math.sin(a-.45)],[x2-8*Math.cos(a+.45),y2-8*Math.sin(a+.45)]],color)}
function text(g,t,x,y,size=12){g.fillStyle=colors.ink;g.font='500 '+size+'px sans-serif';g.textAlign='center';g.fillText(t,x,y)}
function draw(g,id,W,H,thumb=false){
 const P=colors;g.save();g.clearRect(0,0,W,H);g.fillStyle=P.paper;g.fillRect(0,0,W,H);
 const s=Math.min(W/240,H/160);g.translate((W-240*s)/2,(H-160*s)/2);g.scale(s,s);
 if(id==='49'||id==='71'){
  // The same scale and viewing direction make the actual opening and glaze-filled opening distinguishable.
  const filled=id==='71';rect(g,23,59,194,45,P.clay,P.dark);rect(g,94,59,52,45,filled?P.pale:P.paper);
  if(filled){rect(g,94,59,52,45,P.pale,P.teal);line(g,[[101,62],[139,101]],'#a2c5b9',1.4);line(g,[[111,60],[145,94]],'#dbe9df',2)}
  else{line(g,[[94,59],[94,104]],P.dark,1.3);line(g,[[146,59],[146,104]],P.dark,1.3)}
  [107,120,133].forEach(x=>arrow(g,x,29,x,125,P.gold,filled));
  if(!thumb){text(g,'光',120,22);text(g,filled?'透明な釉薬':'空洞',120,145)}
 }else if(id==='3'){
  // A generic section identifying the ridge, not an exact cross-section of the work.
  poly(g,[[22,101],[66,101],[120,55],[173,101],[218,101],[218,124],[22,124]],P.wood,P.dark);
  poly(g,[[66,101],[120,55],[120,101]],'#d1b482');poly(g,[[120,55],[173,101],[120,101]],'#795a3f');
  line(g,[[120,55],[120,100]],'#625039',1.3);
  [44,63,82].forEach((x,i)=>arrow(g,x,27,x+32,52+i*5,P.gold));
  if(!thumb){text(g,'照明',59,18);text(g,'面の境目',120,144)}
 }else if(id==='13'||id==='10'){
  // Two physical layers are intentionally drawn separately; rear layer is not a copy of an actual weave.
  const isGap=id==='13';rect(g,35,38,170,80,'#c6cfbf',P.dark);
  for(let i=0;i<7;i++){line(g,[[35+i*26,38],[35+i*26,118]],'#5e6d62',7);line(g,[[35,39+i*13],[205,39+i*13]],'#6b7a6e',5)}
  if(isGap){
   // front layer shown as solid slats, with raised labels and a visible opening
   for(const x of [48,91,134,177])rect(g,x,25,13,106,'#ac8358',P.dark);
   if(!thumb){line(g,[[105,18],[131,18]],P.ink,1.5);line(g,[[105,14],[105,22]],P.ink,1.5);line(g,[[131,14],[131,22]],P.ink,1.5);text(g,'間隔',118,12);text(g,'外側のひご・内側の編み',120,148,11)}
  }else{
   // Slightly separated representations: identify the front and rear layers without implying measured thickness.
   rect(g,24,28,83,101,'#d1b58e',P.dark);
   for(const x of [30,52,74,96])rect(g,x,28,10,101,'#997447',P.dark);
   rect(g,133,28,83,101,'#c7d0c1',P.dark);
   for(let x=140;x<=210;x+=16)line(g,[[x,28],[x,129]],'#495f57',5);
   for(let y=37;y<129;y+=16)line(g,[[133,y],[216,y]],'#6a776a',5);
   if(!thumb){text(g,'外側',65,147);text(g,'内側',174,147)}
  }
 }else if(id==='45'){
  // Diagram of layers and stages, not a literal depiction of paint chemistry or physical thickness.
  rect(g,30,102,180,30,'#c4a581',P.dark);
  rect(g,30,93,180,9,'#5f7c91');
  rect(g,30,72,180,21,'#c5dcd2',P.teal);
  for(const x of [43,82,125,171])rect(g,x,62,20,10,'#b88160',P.dark);
  arrow(g,120,22,120,57,P.gold);
  if(!thumb){text(g,'上絵',120,17);text(g,'素地と下絵・釉薬',120,149,11)}
 }else if(id==='63'){
  // Cross-section, round material before and simplified faceted result.
  g.fillStyle=P.clay;g.strokeStyle=P.dark;g.lineWidth=1.5;g.beginPath();g.arc(62,80,36,0,Math.PI*2);g.fill();g.stroke();
  poly(g,[[144,45],[176,45],[198,67],[198,94],[176,116],[144,116],[122,94],[122,67]],P.clay,P.dark);
  arrow(g,100,80,119,80,P.gold);if(!thumb){text(g,'曲面',62,133);text(g,'平らな面',160,133)}
 }else if(id==='29'){
  poly(g,[[24,112],[24,86],[45,52],[66,86],[87,52],[108,86],[129,52],[150,86],[171,52],[192,86],[216,86],[216,112]],P.clay,P.dark);
  for(const x of [45,87,129,171])line(g,[[x,52],[x,74]],P.cream,2);
  if(!thumb){text(g,'削って稜線を残す',120,142)}
 }else if(id==='72'){
  rect(g,24,105,192,20,P.clay,P.dark);g.fillStyle=P.cream;g.strokeStyle=P.dark;g.lineWidth=1.3;
  for(const x of [58,112,166]){g.beginPath();g.arc(x,105,13,Math.PI,2*Math.PI);g.closePath();g.fill();g.stroke()}
  poly(g,[[90,20],[140,20],[123,65],[108,65]],P.teal,P.dark);arrow(g,116,66,116,87,P.gold);
  if(!thumb){text(g,'筒から材料を絞り出す',120,145)}
 }else if(id==='30'){
  rect(g,22,79,196,40,P.clay,P.dark);rect(g,22,64,196,15,P.cream);
  rect(g,99,64,42,15,P.clay);line(g,[[99,64],[99,79],[141,79],[141,64]],P.dark,1.2);
  arrow(g,120,58,120,31,P.gold);if(!thumb){text(g,'化粧土',55,54);text(g,'下の土の色',120,143)}
 }else if(id==='33'){
  const pal=['#b38662','#dfd2b5','#886852','#c8a583'];
  for(let y=0;y<4;y++)for(let x=0;x<4;x++)rect(g,22+x*22,38+y*22,22,22,pal[(x+y*2)%4],P.dark);
  arrow(g,117,82,140,82,P.gold);
  for(let y=0;y<4;y++)for(let x=0;x<3;x++)poly(g,[[150+x*19,42+y*17],[169+x*19,42+y*17],[178+x*19,59+y*17],[159+x*19,59+y*17]],pal[(x+y*2)%4],P.dark);
  if(!thumb){text(g,'色土を組む',66,143);text(g,'断面を使う',181,143)}
 }else if(id==='8'){
  // A generic component diagram, not a recreation of the cited work.
  for(let x=45;x<194;x+=22)line(g,[[x,59],[x,122]],P.teal,6);
  for(let y=65;y<124;y+=15)line(g,[[37,y],[201,y]],P.wood,6);
  g.strokeStyle='#9b7048';g.lineWidth=9;g.beginPath();g.ellipse(120,43,80,22,0,0,2*Math.PI);g.stroke();
  if(!thumb){text(g,'薄木の輪',120,14);text(g,'竹の編組',120,146)}
 }else if(id==='55'){
  poly(g,[[23,80],[85,54],[111,80],[49,107]],P.clay,P.dark);
  arrow(g,115,81,141,81,P.gold);
  g.strokeStyle=P.clay;g.lineWidth=19;g.beginPath();g.ellipse(180,86,33,30,0,0,2*Math.PI);g.stroke();
  if(!thumb){text(g,'板のような土',67,142);text(g,'曲げた形',181,142)}
 }else if(id==='11'){
  rect(g,25,42,190,77,'#633d37',P.dark);rect(g,25,42,65,77,'#a34b3d');rect(g,90,42,62,77,'#825747');
  for(const [x,y] of [[48,67],[83,92],[127,69],[163,92],[190,62]]){g.fillStyle='#d6b66b';g.beginPath();g.arc(x,y,4.7,0,2*Math.PI);g.fill()}
  if(!thumb){text(g,'漆の色調と金（概念図）',120,142)}
 }else if(id==='67'){
  rect(g,25,92,190,30,P.clay,P.dark);rect(g,25,82,190,10,P.pale,P.teal);
  for(const x of [42,96,150])rect(g,x,72,30,10,'#cfae62',P.dark);
  arrow(g,120,26,120,65,P.gold);if(!thumb){text(g,'金属を用いる上絵',120,20);text(g,'釉薬と素地',120,145)}

 }else if(id==='20'){
  // Generic grain, lightly tinted with a finish; no actual object is reproduced.
  for(const [x,fill] of [[25,'#c9ae87'],[128,'#886343']]){
   rect(g,x,44,87,74,fill,P.dark);
   for(let n=0;n<5;n++){const yy=54+n*13;line(g,[[x+5,yy],[x+24,yy-3],[x+40,yy+3],[x+61,yy-2],[x+82,yy]],x===25?'#a78b6e':'#553b28',1.8)}
  }
  arrow(g,113,82,124,82,P.gold);if(!thumb){text(g,'木の面',69,139);text(g,'拭漆の例',171,139)}
 }else if(id==='25'){
  rect(g,24,67,91,16,P.wood,P.dark);
  arrow(g,117,75,138,75,P.gold);
  g.strokeStyle=P.wood;g.lineWidth=15;g.beginPath();g.moveTo(149,112);g.quadraticCurveTo(149,46,214,46);g.stroke();
  if(!thumb){text(g,'木の部材',70,139);text(g,'曲げた形',179,139)}
 }else if(id==='26'){
  rect(g,36,24,168,108,'#c2a476',P.dark);
  for(let x=46;x<200;x+=13)line(g,[[x,27],[x,129]],'#97794e',1.4);
  for(const [x,y] of [[51,46],[94,81],[137,39],[160,102],[78,113]])poly(g,[[x,y],[x+35,y-4],[x+26,y+5],[x+4,y+8]],'#e9d6aa');
  if(!thumb)text(g,'柾目と斑模様（概念図）',120,147,11)
 }else if(id==='93'){
  rect(g,28,42,72,83,'#718e8c',P.dark);
  for(const y of [60,82,104]){line(g,[[43,y-7],[56,y],[43,y+7]],P.cream,7);line(g,[[85,y-7],[72,y],[85,y+7]],P.cream,7)}
  arrow(g,105,83,131,83,P.gold);rect(g,140,42,72,83,'#527e83',P.dark);
  for(const [x,y] of [[159,63],[192,81],[161,105]]){g.fillStyle=P.paper;g.beginPath();g.arc(x,y,8,0,Math.PI*2);g.fill()}
  if(!thumb){text(g,'絞る',65,144);text(g,'染まらない部分',176,144,10)}
 }else if(id==='115'){
  for(let i=0;i<4;i++)rect(g,35+i*3,91+i*6,167,7,'#c4d7cb',P.dark);
  rect(g,57,72,13,28,P.cream,P.dark);rect(g,162,72,13,28,P.cream,P.dark);
  for(const x of [91,119,147])arrow(g,x,30,x,86,'#658f9b');
  if(!thumb){text(g,'糊の囲い',117,65);text(g,'重ねた布',120,146)}
 }else if(id==='103'){
  rect(g,32,39,160,86,'#a9bbb0',P.dark);rect(g,70,52,80,62,'#d2c3a4',P.dark);
  for(let i=0;i<5;i++)line(g,[[42,49+i*16],[181,49+i*16]],'#577b75',2.2,[7,5]);
  if(!thumb)text(g,'重なった布を縫う',120,145)
 }else if(id==='18'){
  for(const x of [22,134]){rect(g,x,61,83,48,'#9d7b52',P.dark);rect(g,x,53,83,8,'#903e36')}
  rect(g,61,53,19,8,P.paper);arrow(g,106,84,132,84,P.gold);
  if(!thumb){text(g,'塗膜の傷み',65,133);text(g,'塗り直し',175,133)}
 }else if(id==='111'){
  for(const [j,step] of [[0,1],[1,2],[2,4]]){
   const x0=15+j*71;
   for(let x=0;x<6;x++)for(let y=0;y<6;y++)rect(g,x0+x*10,45+y*10,10,10,((x+(j===2?y*2:y))%(j===0?2:j===1?3:5))===0?'#af9169':'#63877e',P.paper);
  }
  if(!thumb){text(g,'平織',44,131,11);text(g,'綾織',115,131,11);text(g,'繻子織',186,131,11)}
 }else if(id==='75'){
  rect(g,28,75,184,45,P.clay,P.dark);rect(g,28,70,184,5,'#6b8e95');
  rect(g,99,70,42,5,P.cream);for(const x of [52,78,120,162,187])arrow(g,x,35,x,63,'#6689a0');
  if(!thumb){text(g,'絵具など',120,24);text(g,'付かない部分',120,145)}
 }else if(id==='G01'){
  poly(g,[[24,60],[84,60],[120,98],[156,60],[216,60],[216,126],[24,126]],'#a8c9c4',P.dark);
  line(g,[[84,60],[120,98],[156,60]],'#457e77',2.5);
  // Indicate shape and light only. Do not assert a measured or ray-traced optical path.
  for(const x of [83,120,157])arrow(g,x,23,x,48,P.gold);
  if(!thumb){text(g,'光',120,16);text(g,'V字状の溝（模式図）',120,145,11)}
 }else if(id==='G02'){
  rect(g,22,92,196,33,'#b9dad4',P.dark);poly(g,[[22,52],[65,52],[175,92],[218,92],[218,100],[22,100]],'#3c837e',P.dark);
  if(!thumb){text(g,'色ガラス',62,44);text(g,'透明ガラス',120,145);arrow(g,155,45,125,73,P.gold)}
 }else if(id==='G03'||id==='T01'){
  const stencil=id==='T01';rect(g,35,27,170,103,stencil?'#bdac88':'#c2ded8',P.dark);
  for(let x=62;x<205;x+=35)line(g,[[x,32],[x,125]],P.dark,1.3,[5,4]);
  for(let y=47;y<130;y+=28)line(g,[[39,y],[201,y]],P.dark,1.3,[5,4]);
  if(stencil){for(const y of [42,114])for(const x of [42,198]){g.fillStyle=P.paper;g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill();g.stroke()}}
  if(!thumb){text(g,stencil?'縁の小孔で位置合わせ':'縦横の加工位置の目印',120,147,11)}
 }else if(id==='G04'||id==='W01'){
  const glass=id==='G04',base=glass?'#b9d8d4':'#b99265',edge=glass?'#6c9691':'#68553c'; 
  poly(g,[[38,38],[202,38],[190,121],[50,121]],base,edge);
  for(let i=1;i<8;i++){let x=38+i*164/8;line(g,[[x,39],[50+i*140/8,121]],edge,1.5)}
  for(const y of [54,104]){line(g,[[43,y],[197,y]],glass?'#608f8b':'#75693e',8);if(glass)for(let x=47;x<191;x+=13)line(g,[[x,y-4],[x+7,y+4]],'#c7e1dc',1.5)}
  if(!thumb)text(g,glass?'桶を模した形・輪の装飾':'木の板と締める輪',120,146,11);
 }else if(id==='B01'||id==='T03'){
  const bamboo=id==='B01',pal=bamboo?['#d7bb95','#ba8b6b','#a16e51','#784b38']:['#d4d5ce','#b7c3a8','#91ab92','#6f8c76','#54745e'];
  for(let j=0;j<pal.length;j++){let x=24+j*192/pal.length;rect(g,x,38,192/pal.length-3,84,pal[j],P.dark);for(let k=1;k<(bamboo?5:7);k++)line(g,[[x+4,38+k*84/(bamboo?5:7)],[x+192/pal.length-6,38+k*84/(bamboo?5:7)]],P.paper,1.6)}
  if(!thumb)text(g,bamboo?'竹材を4段階に染め分ける':'色ごとに5段階の糸',120,146,11)
 }else if(id==='B02'||id==='T02'){
  const bamboo=id==='B02';
  rect(g,30,25,180,107,'#cebfa0',P.dark);
  for(let x=38;x<210;x+=13)line(g,[[x,27],[x,130]],'#8f8060',5);
  for(let y=32;y<133;y+=12)line(g,[[31,y],[209,y]],'#9b896a',4);
  // A generic motif made of differently colored strips, not the cited design.
  for(const [x,y,w] of [[69,55,39],[95,67,52],[108,79,53],[82,91,35]])line(g,[[x,y],[x+w,y]],bamboo?'#5f776b':'#a26864',bamboo?6:8);
  if(!thumb)text(g,bamboo?'色・太さの差で模様を構成':'色の横糸を表に浮かせる',120,146,11)
 }else if(id==='B04'){
  for(const d of [0,1]){g.beginPath();g.ellipse(120,d?119:40,77,12,0,0,Math.PI*2);g.lineWidth=9;g.strokeStyle=P.wood;g.stroke()}
  for(let i=0;i<9;i++){let x=45+i*18.75;g.beginPath();g.moveTo(x,40);g.quadraticCurveTo(120+(x-120)*.33,79,x,119);g.strokeStyle='#8e9a66';g.lineWidth=4;g.stroke()}
  if(!thumb){text(g,'内向きの穴',120,20,11);text(g,'曲線をつくるひご',120,147,11)}
 }else if(id==='M01'||id==='L01'){
  const metal=id==='M01',pal=metal?['#d6d6ce','#bb795c','#716c66']:['#e5decf','#8f7495','#433d45'];
  for(let j=0;j<6;j++)rect(g,24,62+j*10,192,10,pal[j%3],P.dark);
  poly(g,[[74,61],[118,108],[162,61]],P.paper,P.dark);
  if(!thumb){text(g,metal?'異色の金属層':'色漆の層',120,47);text(g,metal?'接合した層を削る':'必要な色の層まで彫る',120,145,11)}
 }else if(id==='M02'||id==='L02'){
  const metal=id==='M02';
  rect(g,24,76,192,44,metal?'#ba886a':'#4c4643',P.dark);
  rect(g,94,76,52,17,metal?'#745451':'#bcbfb9',P.dark);
  if(metal){rect(g,94,35,52,13,'#745451',P.dark);arrow(g,120,50,120,72,P.gold)}
  else{for(let i=0;i<15;i++){g.fillStyle='#bcbfb9';g.beginPath();g.arc(96+(i%5)*11,37+Math.floor(i/5)*10,2.3,0,Math.PI*2);g.fill()}arrow(g,120,62,120,72,P.gold)}
  if(!thumb)text(g,metal?'別の金属片をはめる':'漆の溝に粉などを入れる',120,146,11)
 }
 g.restore()
}
function diagram(id,thumb=false){const k=K.get(id),c=make('canvas');c.width=thumb?240:720;c.height=thumb?240:480;c.setAttribute('role','img');c.setAttribute('aria-label',k.name+'の仕組みの模式図（実作品の再現ではありません）');draw(c.getContext('2d'),id,c.width,c.height,thumb);return c}

function photoImage(p,cls=''){const img=make('img',cls);img.src=p.src;img.alt=p.title+'（'+p.medium+'）';img.decoding='async';img.draggable=false;return img}
function photoSource(p){const cap=make('div','photo-credit');cap.append(make('span','',[p.title,p.date,p.medium].filter(Boolean).join('｜')));const link=make('a','','The Metropolitan Museum of Art · '+p.accession);link.href=p.url;link.target='_blank';link.rel='noopener noreferrer';cap.append(link,make('span','','Public Domain（Open Access）'));return cap}
function photoDialog(p,opener){const d=make('dialog','photo-dialog');const inner=make('div','photo-dialog-inner'),bar=make('div','photo-dialog-bar'),view=make('div','photo-view');const close=button('閉じる','photo-close',()=>d.close());const img=photoImage(p);img.src='images/met-'+p.id+'-full.jpg';img.addEventListener('error',()=>{img.src=p.src},{once:true});const zoom=button('細部を拡大','photo-close',()=>{const v=view.classList.toggle('magnified');zoom.textContent=v?'全体に戻す':'細部を拡大';zoom.setAttribute('aria-pressed',String(v));if(!v){view.scrollLeft=0;view.scrollTop=0}});zoom.setAttribute('aria-pressed','false');bar.append(zoom,close);view.append(img);inner.append(bar,view,photoSource(p));d.append(inner);document.body.append(d);d.addEventListener('close',()=>{d.remove();opener?.focus({preventScroll:true})},{once:true});d.addEventListener('click',e=>{if(e.target===d)d.close()});d.showModal()}
function photoGallery(id){const data=PHOTO_EXAMPLES[id];if(!data)return null;const sec=make('section','photo-gallery');sec.append(make('h3','','作品で見る'),make('p','photo-explanation',id==='45'?'染付と上絵の違いを実作品で比べる。':'関連する別作品の写真で、工夫の見え方を確認する。'));const main=make('div','photo-main'),tabs=make('div','photo-tabs');let idx=0;const tabList=[];
 function render(n){idx=n;const p=data[idx];main.replaceChildren();const op=button('','photo-open',()=>photoDialog(p,op)),pic=photoImage(p);op.setAttribute('aria-label',p.label+'の作品写真を拡大');op.append(pic,make('span','photo-enlarge','＋ 拡大'));main.append(op,make('strong','photo-kind',p.label),make('p','photo-point',p.point),photoSource(p));tabList.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)))}
 data.forEach((p,i)=>{const b=button('','photo-tab',()=>render(i));b.append(photoImage(p),make('span','',p.label));tabList.push(b);tabs.append(b)});
 if(data.length>1)sec.append(tabs);sec.append(main,make('p','photo-explanation','所蔵館の資料に基づく関連作例です。元のリサーチ資料に掲載された作品とは限りません。'));render(0);return sec}
function compactPhoto(id){const p=PHOTO_EXAMPLES[id]?.[0];if(!p)return null;const btn=button('','compare-photo',()=>photoDialog(p,btn));btn.setAttribute('aria-label','関連作例の写真を拡大');btn.append(photoImage(p));const wrap=make('div','compare-photo-wrap');wrap.append(btn,make('span','photo-explanation','関連作例・写真を拡大'));return wrap}

const SHORT={"49":"穴でつくる模様","71":"光が透ける穴","13":"竹の隙間","3":"木の面と光","10":"竹の二重構造","45":"絵付けの重なり","63":"曲面を平らに削る","29":"削って残す稜線","72":"盛り上がる線","30":"下の土の色","33":"色土の模様","8":"竹と木の組立","55":"板状の土で立体","11":"漆と金の装飾","67":"金銀の絵付け","20":"木目を引き立てる","25":"木を曲げる","26":"切る向きと木目","93":"染めない模様","115":"糊で染め分ける","103":"布を縫って補強","18":"漆器を直す","111":"糸の交差","75":"絵具をはじく","G01":"ガラスの溝と光","G02":"ガラスの濃淡","G03":"削る位置の印","G04":"木桶の形を表す","B01":"竹の濃淡","B02":"竹で描く鶴","W01":"板を輪で締める","T01":"型紙の目印","T02":"色糸の浮き模様","T03":"糸の濃淡","B04":"竹ひごの曲線","M01":"金属の木目模様","M02":"金属をはめる","L01":"漆の色層","L02":"漆の溝と粉"};
const MARK={"陶芸":"土","竹工":"竹","木工":"木","竹工・木工":"竹・木","染織":"布","漆芸":"漆","ガラス":"ガラス","金工":"金"};
function tile(k,cls='sample'){const swatch=make('span',cls);const p=PHOTO_EXAMPLES[k.id]?.[0];swatch.append(make('span','material-mark',MARK[k.domain]||k.domain));if(p){swatch.classList.add('has-photo');const img=photoImage(p,'node-photo');img.alt='';img.setAttribute('aria-hidden','true');swatch.append(img)}return swatch}
function buildNodes(){
 for(const k of D.nodes){const b=button('','knowledge',()=>select('knowledge',k.id));b.setAttribute('aria-label',SHORT[k.id]+'：'+k.name+'、'+k.domain+'の工夫を見る');const sample=tile(k);const copy=make('span','node-copy');copy.append(make('span','node-name',SHORT[k.id]||k.name),make('span','node-domain',k.domain),make('span','node-feature',k.name));b.append(sample,copy);nodeRoot.append(b);nodes.set(k.id,b)}
 for(const r of D.edges){const b=button('','edge-btn',()=>select('connection',r.id)),dot=make('span','edge-dot');dot.append(chain());b.append(dot,make('span','edge-label',r.name));b.setAttribute('aria-label',r.name+'：'+idsOf(r).map(id=>K.get(id).name).join('と')+'の関係を見る');nodeRoot.append(b);edges.set(r.id,b)}
}
function labelType(kind,s){const type=$('panel-type');type.replaceChildren();const ico=make('span',kind==='knowledge'?'kind-square':'kind-round');if(kind==='connection')ico.append(chain());type.append(ico,document.createTextNode(s))}
function renderDetail(){
 detail.replaceChildren();detail.scrollTop=0;evidenceAnchor=null;evidenceBoxes=[];
 if(state.kind==='connection'){
  const r=R.get(state.id);labelType('connection','つながり');
  detail.append(make('h2','',r.heading));if(r.supplement)detail.append(make('p','relation-note',r.origin+'・追加検証中。'));
  const compare=make('div','compare-grid');
  for(const n of r.nodes){const k=K.get(n.id),card=make('article','compare-card');card.append(make('span','compare-domain',k.domain),button(k.title,'compare-title',()=>select('knowledge',k.id)),...(PHOTO_EXAMPLES[k.id]?[compactPhoto(k.id),diagram(k.id)]:[diagram(k.id)]),rich(n.fact,'depth-inquiry'));compare.append(card)}
  detail.append(compare,make('p','compare-note','写真は関連作例、図は仕組みの模式図です。'));
  const note=make('section','viewpoint');note.append(make('h3','','つながり（研究上の比較）'),rich(r.comparison));detail.append(note);const limits=make('details','source-box');limits.append(make('summary','','比較の根拠と限界'),rich(r.limit||'研究上の比較。歴史的な影響関係は示さない。'));detail.append(limits,sources(idsOf(r)));
  const actions=make('div','actions');for(const id of idsOf(r))actions.append(button(K.get(id).name+'を見る','outline',()=>select('knowledge',id)));detail.append(actions);
 }else{
  const k=K.get(state.id);labelType('knowledge','工夫 / '+k.domain);detail.append(make('h2','',k.feature),make('div','formal-name',k.title),rich(k.fact,'summary'));
  const gallery=photoGallery(k.id);if(gallery)detail.append(gallery);const f=make('figure','sample-hero');f.append(diagram(k.id),make('figcaption','caption','仕組みの模式図（実作品の再現ではありません）'));if(gallery){const support=make('details','diagram-support');support.append(make('summary','','仕組みを図解で見る'),f);detail.append(support)}else detail.append(f); const info=make('section','detail-block depth-inquiry');info.append(make('h3','','注目箇所'),rich(k.focus),make('h3','','つくり方'),rich(k.method),make('h3','','見え方・特徴'),rich(k.effect));detail.append(info);
  const rs=make('section','detail-block');rs.append(make('h3','','つながる工夫'));const list=make('div','related-list');
  for(const r of related(k.id)){const other=K.get(idsOf(r).find(x=>x!==k.id)),b=button('','related-btn',()=>select('connection',r.id)),ico=make('span','small-edge');ico.append(chain());const t=make('span');t.append(make('strong','',SHORT[other.id]||other.name),make('small','',r.name+' · '+other.name));b.append(ico,t);list.append(b)}rs.append(list);detail.append(rs);
  // Same work metadata, not a fabricated new edge.
  if(k.sameWork?.length){const box=make('div','same-work');box.append(make('h3','','同じ作品の別の工夫'));for(const other of k.sameWork)box.append(button(K.get(other).name,'outline',()=>select('knowledge',other)));detail.append(box)}
  if(k.background){const b=make('section','detail-block depth-inquiry');b.append(make('h3','','背景・補足'),rich(k.background));detail.append(b)}
  detail.append(sources([k.id]));
 }
 evidenceBoxes=[...detail.querySelectorAll(':scope > .source-box')];
 if(evidenceBoxes.length){evidenceAnchor=document.createComment('original evidence position');detail.insertBefore(evidenceAnchor,evidenceBoxes[0])}
 applyReadingDepth();
}
let scheduled=false,metric=null;
const renderSoon=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;layout()})};
// Editorial navigation labels are provisional; multiple entries may lead to the same knowledge.
const TOPICS={
 appearance:[['色の濃淡','30 45 33 93 115 75 G02 B01 T03 L01'],['光・透け方','49 71 13 3 G01 G02'],['模様','49 29 33 45 67 93 115 75 B02 T02 M01 M02 L01 L02'],['質感・凹凸','3 63 29 72 20 26 111 T02 G01 L01']],
 making:[['削る・彫る','49 63 29 30 G01 G02 G03 M01 L01 L02'],['重ねる','10 45 11 T02 M01 L01'],['組み合わせる','13 10 8 33 111 B02 W01 M02'],['染める・描く','45 67 93 115 75 B01 B02 T03 T01 L02'],['曲げる・形づくる','55 25 B04 W01 G04'],['直す・補強する','103 18']],
 material:[['土','49 71 45 63 29 72 30 33 55 67 75'],['竹・木','13 3 10 8 11 20 25 26 B01 B02 B04 W01'],['布・糸','93 115 103 111 T01 T02 T03'],['ガラス','G01 G02 G03 G04'],['金属','11 67 M01 M02 L02'],['漆','11 18 20 L01 L02']],
 background:[['作品と着眼点','13 3 10 8 11 20 103 18 G01 G02 G03 G04 B01 B02 W01 T01 T02 T03 B04 M01 M02 L01 L02'],['長く使う工夫','103 18']]
};
const ENTRY=Object.fromEntries(Object.entries(TOPICS).map(([id,topics])=>[id,{topics:topics.map(([label,ids])=>({label,ids:ids.split(' ').filter(x=>K.has(x))})).filter(t=>t.ids.length),ids:[...new Set(topics.flatMap(t=>t[1].split(' ')))].filter(x=>K.has(x))}]));
const focusIds=()=>D.nodes.map(x=>x.id);
const entryButtons=[...document.querySelectorAll('[data-entry]')];
const entryMatches=()=>new Set(state.topic&&ENTRY[state.interest]?ENTRY[state.interest].topics.find(t=>t.label===state.topic)?.ids||[]:ENTRY[state.interest]?.ids||[]);
const compactMedia=matchMedia('(max-width: 650px)');
const DISCOVER=[['93','糸で縛り、染め分ける'],['M01','金属に木目のような模様'],['T02','糸で模様を浮かせる'],['L01','色の層を彫って見せる']];
function buildDiscover(){
 const list=$('discover-list');list.replaceChildren();
 for(const [id,label] of DISCOVER){const k=K.get(id),p=PHOTO_EXAMPLES[id]?.[0];if(!k||!p)continue;const b=button('','discover-item',()=>select('knowledge',id));const pic=photoImage(p);pic.alt='';b.append(pic,make('span','discover-name',label),make('small','',k.domain));b.setAttribute('aria-label',label+'（'+k.name+'の関連作例）を見る');list.append(b)}
}

const defaultControlParent=document.querySelector('.map-top'),mapControl=document.querySelector('.map-control');
const entryLabels={appearance:'見た目',making:'つくり方',material:'素材',background:'背景'};
function sortedMatches(){return [...entryMatches()].sort((a,b)=>Number(!!PHOTO_EXAMPLES[b])-Number(!!PHOTO_EXAMPLES[a]))}
function exampleButton(id,closeOptions=false){
 const k=K.get(id),b=button('','entry-example',()=>{if(closeOptions)$('entry-options').close();select('knowledge',id)});
 const swatch=tile(k,'entry-thumb');const t=make('span','entry-example-text');t.append(make('strong','',SHORT[id]||k.name),make('small','',k.domain+' · '+k.name+(PHOTO_EXAMPLES[id]?' · 関連作例':'')));b.append(swatch,t);b.setAttribute('aria-label',SHORT[id]+'（'+k.name+'）を見る');return b
}
function openEntryOptions(){
 const entry=ENTRY[state.interest];if(!entry||state.density)return;
 $('entry-options-title').textContent=(state.topic||entryLabels[state.interest])+'から探す';
 $('options-note').textContent=entryMatches().size+'件の工夫。写真は関連作例です。';
 const list=$('options-list');list.replaceChildren();for(const id of sortedMatches())list.append(exampleButton(id,true));
 $('entry-options').showModal()
}
function updateEntry(){
 const entry=ENTRY[state.interest],box=$('entry-examples'),topics=$('entry-topics');$('discover').hidden=!!entry||state.density;
 entryButtons.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.entry===state.interest));b.disabled=state.density});
 $('clear-entry').hidden=!entry;$('clear-entry').disabled=state.density;
 topics.replaceChildren();topics.hidden=!entry||state.density;
 if(entry&&!state.density){for(const t of entry.topics){const b=button(t.label,'topic-button',()=>{state.topic=state.topic===t.label?null:t.label;updateEntry();renderSoon()});b.setAttribute('aria-pressed',String(state.topic===t.label));topics.append(b)}}
 $('entry-status').textContent=state.density?'密度検証中（工芸の知識ではありません）。':entry?'':'';
 box.replaceChildren();box.hidden=!entry||state.density;
 if(entry&&!state.density){
  const ids=sortedMatches();if(ids.length)box.append(exampleButton(ids[0]));if(!compactMedia.matches&&ids.length>1)box.append(exampleButton(ids[1]));
  const more=button('候補一覧 '+ids.length+'件','entry-more',openEntryOptions);more.setAttribute('aria-label',(state.topic||entryLabels[state.interest])+'の候補'+ids.length+'件をすべて見る');box.append(more)
 }
}
function syncCompact(){const options=$('entry-options');if(options.open)options.close();if(compactMedia.matches)$('mobile-research-tools').append(mapControl);else defaultControlParent.append(mapControl);updateEntry();renderSoon()}
$('options-close').addEventListener('click',()=>$('entry-options').close());
$('entry-options').addEventListener('click',e=>{if(e.target===$('entry-options'))$('entry-options').close()});
$('entry-options').addEventListener('close',()=>document.querySelector('.entry-more')?.focus({preventScroll:true}));
compactMedia.addEventListener('change',syncCompact);
function setEntry(id){if(state.density)return;if(state.kind)closePanel(false);state.interest=state.interest===id?'all':id;state.topic=null;updateEntry();updateCount();renderSoon()}
// Layout is generated from connected components; visual distance has no semantic meaning.
function componentLayout(ids, relations, portrait){
 if(ids.length===39){return {pos:Object.fromEntries(Object.entries(STAGE_POS[portrait?'portrait':'desktop']).map(([id,[x,y]])=>[id,{x,y}])),groups:[]}}
 if(ids.length===25){
  const positions=portrait?{
   '18':[-360,-660],'103':[-120,-660],'111':[120,-660],'13':[120,-420],'49':[-120,-420],'71':[-360,-420],
   '3':[-360,-180],'G01':[-120,-75],'20':[360,-180],'26':[360,60],'63':[-360,60],'29':[-120,60],'72':[120,60],
   '30':[-120,300],'33':[120,300],'75':[-120,540],'93':[120,540],'115':[360,540],
   '10':[-360,870],'45':[-120,870],'67':[-120,1090],'11':[-360,1090],
   '8':[120,870],'55':[360,870],'25':[360,1090]
  }:{
   '18':[-750,-390],'103':[-500,-390],'111':[-250,-390],'13':[-250,-140],'49':[0,-140],'71':[250,-140],
   '3':[500,-140],'G01':[690,-390],'20':[750,-140],'26':[750,110],'63':[250,110],'29':[500,110],'72':[500,245],
   '30':[250,360],'33':[750,360],'75':[0,360],'93':[-250,360],'115':[-500,360],
   '10':[-750,650],'45':[-500,650],'67':[-250,650],'11':[0,650],
   '8':[250,650],'55':[500,650],'25':[750,650]
  };
  return {pos:Object.fromEntries(Object.entries(positions).map(([id,[x,y]])=>[id,{x,y}])),groups:[{ids:['18','103','111','13','49','71','3','G01','20','26','63','29','72','30','33','75','93','115'],label:'素材・形・表面'},{ids:['10','45','67','11'],label:'重なり・装飾'},{ids:['8','55','25'],label:'素材から形へ'}]};
 }

 if(ids.length===15){
 const positions=portrait?{
 '13':[-245,0],'49':[0,0],'71':[245,0],'3':[245,210],'63':[0,210],'29':[-245,210],'72':[-245,420],'30':[0,420],'33':[245,420],
 '10':[-245,720],'45':[0,720],'67':[245,720],'11':[245,930],'8':[-245,930],'55':[0,930]
 }:{
 '13':[-570,-240],'49':[-325,-240],'71':[-80,-240],'3':[-80,0],'63':[-325,0],'29':[-570,0],'72':[-570,240],'30':[-325,240],'33':[-80,240],
 '10':[205,-240],'45':[450,-240],'67':[450,0],'11':[205,0],'8':[205,300],'55':[450,300]
 };
 return {pos:Object.fromEntries(Object.entries(positions).map(([id,[x,y]])=>[id,{x,y}])),groups:[{ids:['13','49','71','3','63','29','72','30','33'],label:'光・表面・模様'},{ids:['10','45','67','11'],label:'重なり・装飾'},{ids:['8','55'],label:'素材から形へ'}]};
 }

 const adj=new Map(ids.map(id=>[id,[]])); for(const e of relations){const [u,v]=idsOf(e);if(adj.has(u)&&adj.has(v)){adj.get(u).push(v);adj.get(v).push(u)}}
 const seen=new Set(),components=[];
 for(const id of ids){if(seen.has(id))continue;const todo=[id],comp=[];seen.add(id);while(todo.length){const u=todo.shift();comp.push(u);for(const v of adj.get(u))if(!seen.has(v)){seen.add(v);todo.push(v)}}components.push(comp)}
 components.sort((a,b)=>b.length-a.length);
 const pos={},groups=[];let y=0;
 for(const comp of components){const endpoint=comp.find(id=>adj.get(id).length<=1)||comp[0];const ordered=[],q=[endpoint],done=new Set(q);while(q.length){const u=q.shift();ordered.push(u);for(const v of adj.get(u))if(!done.has(v)){done.add(v);q.push(v)}}
  const cols=portrait?2:Math.min(4,ordered.length),rows=Math.ceil(ordered.length/cols),dx=portrait?240:260,dy=portrait?210:190;
  ordered.forEach((id,i)=>{const row=Math.floor(i/cols),col=i%cols;const n=Math.min(cols,ordered.length-row*cols);const serp=row%2===1?n-1-col:col;pos[id]={x:(serp-(n-1)/2)*dx,y:y+row*dy+(portrait?0:(col%2)*84)}});
  groups.push({ids:comp,y:y-86});y+=rows*dy+(portrait?130:150);
 }
 return {pos,groups};
}
const pseudo=[];const pseudoEdges=[];
for(let c=0;c<5;c++){
 const count=[8,7,9,6,6][c],centers=[[-390,-220],[0,-330],[390,-220],[-250,190],[265,190]], [cx,cy]=centers[c];
 for(let i=0;i<count;i++){const angle=i/count*Math.PI*2+c*.48+Math.sin(i*2.39+c)*.31;const radius=[88,152,113,170,63,131,94,160,110][(i+c)%9];const id=pseudo.length; pseudo.push({id,x:cx+Math.cos(angle)*radius,y:cy+Math.sin(angle)*radius,tone:c});if(i>0)pseudoEdges.push([id-1,id]);if(i===count-1)pseudoEdges.push([id-count+1,id]);if(i>3&&i%3===0)pseudoEdges.push([id-3,id]);}
}
pseudoEdges.push([1,9],[5,24],[11,18],[15,22],[20,31],[26,34],[6,27]);
function bounds(coords){const xx=coords.map(p=>p.x),yy=coords.map(p=>p.y);return {minX:Math.min(...xx),maxX:Math.max(...xx),minY:Math.min(...yy),maxY:Math.max(...yy)}}
let graphCacheKey='',graphCache=null,groupKey='',groupLabels=[];
const field=$('focus-field'),groupRoot=$('map-groups');
function getGraph(portrait){const key=portrait+'|'+state.density;if(key===graphCacheKey&&graphCache)return graphCache;const ids=focusIds(),idSet=new Set(ids),visibleEdges=D.edges.filter(e=>idsOf(e).every(x=>idSet.has(x)));const G=componentLayout(ids,visibleEdges,portrait);const coords=state.density?pseudo:Object.values(G.pos),B=bounds(coords);graphCacheKey=key;return graphCache={ids,idSet,visibleEdges,edgeSet:new Set(visibleEdges),G,B,midX:(B.minX+B.maxX)/2,midY:(B.minY+B.maxY)/2}}
function updateGroups(show,G,project){const key=show?graphCacheKey:'';if(key!==groupKey){groupRoot.replaceChildren();groupLabels=[];groupKey=key;if(show){for(const g of G.groups){const points=g.ids.map(id=>G.pos[id]);const bb=bounds(points);const label=make('div','map-group-label',g.label||'');groupRoot.append(label);groupLabels.push({label,point:{x:(bb.minX+bb.maxX)/2,y:bb.minY-80}})}}}if(show)for(const g of groupLabels){const p=project(g.point);g.label.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) translate(-50%,-50%)'}}
function updateFocusField(project,G,cx,cy,pitch,w,h){let q={x:cx,y:cy};if(state.kind&&!state.density){if(state.kind==='knowledge'&&G.pos[state.id])q=project(G.pos[state.id]);else if(state.kind==='connection'){const ps=idsOf(R.get(state.id)).map(id=>G.pos[id]).filter(Boolean);if(ps.length===2)q=project({x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2})}}if(!state.kind&&state.focal)q={x:state.focal.x*w,y:state.focal.y*h};const depth=Math.max(0,Math.min(1,(pitch-65)/150));const brightness=state.kind?.76:.10+.48*depth;field.style.opacity=String(state.density?.16:brightness);field.style.transform='translate3d('+Math.round(q.x)+'px,'+Math.round(q.y)+'px,0) translate(-50%,-50%) scale('+(state.kind?1:.84+depth*.26)+')'}
function layout(){
 const w=vp.clientWidth,h=vp.clientHeight;if(!w||!h)return;
 const ratio=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 const portrait=compactMedia.matches, entryBottom=$('entry-panel').getBoundingClientRect().bottom-vp.getBoundingClientRect().top, visibleW=state.kind&&!portrait&&app.dataset.sheet==='half'?Math.max(160,Math.min(w,panel.getBoundingClientRect().left-vp.getBoundingClientRect().left-12)):w, top=state.kind?(portrait?18:42):compactMedia.matches?Math.max(112,entryBottom+13):Math.max(portrait?230:192,entryBottom+(portrait?35:20)),bottom=compactMedia.matches?55:portrait?69:92,usable=Math.max(55,h-top-bottom),cx=visibleW/2,cy=top+usable/2;
 const {ids,idSet,edgeSet,G,B,midX,midY}=getGraph(portrait);
 const fit=Math.min((visibleW-(portrait?84:200))/Math.max(200,B.maxX-B.minX),Math.max(90,usable-(portrait?64:110))/Math.max(150,B.maxY-B.minY),1.4);
 const scale=Math.max(state.kind&&!state.density ? .48 : .035,fit)*state.zoom;metric={w,h,cx,cy,panX:Math.max(w*.95,(B.maxX-B.minX)*scale/2+w*.2),panY:Math.max(h*.9,(B.maxY-B.minY)*scale/2+h*.2)};
 if(state.centerOn&&!state.density&&G.pos[state.centerOn]){let q=G.pos[state.centerOn];if(state.kind==='connection'){const ps=idsOf(R.get(state.id)).map(id=>G.pos[id]).filter(Boolean);if(ps.length===2)q={x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2}}const tx=-(q.x-midX)*scale,ty=-(q.y-midY)*scale;
 const from=state.centerFrom||{x:state.dx,y:state.dy,at:performance.now()};const t=reduceMotion.matches?1:Math.min(1,(performance.now()-from.at)/340),ease=1-Math.pow(1-t,3);state.dx=from.x+(tx-from.x)*ease;state.dy=from.y+(ty-from.y)*ease;if(t>=1)state.centerOn=null;else renderSoon();}
 const project=p=>({x:cx+state.dx+(p.x-midX)*scale,y:cy+state.dy+(p.y-midY)*scale});
 const pitch=scale*210;const level=state.density?(state.zoom<1.28?'overview':state.zoom<2.2?'explore':'detail'):(pitch<(portrait?104:118)?'overview':pitch<(portrait?180:200)?'explore':'detail');if(app.dataset.level!==level)app.dataset.level=level;const edgeLevel=pitch>=(portrait?175:145)?'full':'short';if(app.dataset.edgeLabels!==edgeLevel)app.dataset.edgeLabels=edgeLevel;updateFocusField(project,G,cx,cy,pitch,w,h);
 $('level-label').textContent=state.density?'表示密度の検証・仮のネットワーク':({overview:'全体像',explore:'知識をたどる',detail:'工夫の特徴'}[level]);
 updateGroups(level==='overview'&&!state.kind&&!portrait&&!state.density&&state.interest==='all',G,project);
 // Understated cartographic grid gives movement a frame of reference, not a semantic scale.
 ctx.strokeStyle='rgba(161,196,177,'+(level==='overview'?.025:.055)+')';ctx.lineWidth=1;ctx.beginPath();const grid=48*state.zoom;for(let x=((cx+state.dx)%grid+grid)%grid;x<w;x+=grid){ctx.moveTo(x,0);ctx.lineTo(x,h)}for(let y=((cy+state.dy)%grid+grid)%grid;y<h;y+=grid){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.stroke()
 if(state.density){
   for(const el of nodes.values())el.hidden=true;for(const el of edges.values())el.hidden=true;
   const palette=['#b7ac86','#8bb6a5','#bac8ae','#a3afa6','#779e9a'];
   for(const [i,j] of pseudoEdges){const a=project(pseudo[i]),b=project(pseudo[j]);ctx.strokeStyle='rgba(177,199,186,.42)';ctx.lineWidth=level==='overview'?1:1.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.fillStyle='#a6c5b5';ctx.beginPath();ctx.arc((a.x+b.x)/2,(a.y+b.y)/2,level==='overview'?1.7:3,0,Math.PI*2);ctx.fill()}
   for(const q of pseudo){const pt=project(q),r=level==='overview'?4.5:level==='explore'?7:10;ctx.shadowColor=palette[q.tone];ctx.shadowBlur=level==='overview'?5:0;ctx.fillStyle=palette[q.tone];ctx.fillRect(pt.x-r,pt.y-r,r*2,r*2);ctx.shadowBlur=0;if(level!=='overview'){ctx.font='12px sans-serif';ctx.fillStyle='#ccd8cd';ctx.textAlign='center';ctx.fillText('仮点 '+String(q.id+1).padStart(2,'0'),pt.x,pt.y+r+15)}}
 }else{
   const activeR=state.kind==='connection'?state.id:null;const selected=state.kind==='knowledge'?[state.id]:activeR?idsOf(R.get(activeR)):[];
   const neighbor=new Set(selected.flatMap(id=>related(id).flatMap(idsOf)));
   const activeEdge=new Set(state.kind==='knowledge'?related(state.id).map(x=>x.id):activeR?[activeR]:[]);const matches=entryMatches(),lens=!state.kind&&state.interest!=='all';
   const focusSet=new Set();if(level!=='overview'){
      if(state.kind)for(const id of neighbor)focusSet.add(id);else{
       const px=state.focal?state.focal.x*w:cx,py=state.focal?state.focal.y*h:cy;
       const sampleIds=ids.map(id=>({id,p:project(G.pos[id])})).filter(a=>a.p.x>12&&a.p.x<w-12&&a.p.y>top-15&&a.p.y<h-bottom+15);
       sampleIds.sort((a,b)=>Math.hypot(a.p.x-px,a.p.y-py)-Math.hypot(b.p.x-px,b.p.y-py));
       for(const x of sampleIds.slice(0,portrait?5:8))focusSet.add(x.id);
      }
      for(const id of selected)focusSet.add(id)
   }
   const regularSize=portrait?54:72;const size=level==='overview'?Math.max(15,Math.min(28,pitch*.38)):level==='explore'?regularSize:Math.round(regularSize*1.26);app.style.setProperty('--compact-touch',Math.max(23,Math.min(42,pitch*.42))+'px');
   const labelBoxes=[];for(const r of D.edges){const el=edges.get(r.id);el.hidden=!edgeSet.has(r);if(el.hidden)continue;const [a,b]=idsOf(r).map(id=>project(G.pos[id]));const c1={x:a.x+(b.x-a.x)*.42,y:a.y},c2={x:a.x+(b.x-a.x)*.58,y:b.y};
    const sel=activeR===r.id,near=activeEdge.has(r.id),lensEdge=lens&&idsOf(r).some(id=>matches.has(id)),visited=visitedEdges.has(r.id),dim=(state.kind&&!near&&!visited)||(lens&&!lensEdge);
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.bezierCurveTo(c1.x,c1.y,c2.x,c2.y,b.x,b.y);ctx.strokeStyle=sel?'#edc784':near||lensEdge?'#b2d9c9':visited?'#a6ae91':dim?'#81998d9e':'#90aea1';ctx.lineWidth=sel?3.6:near?2.7:visited?2.2:level==='overview'?1.4:2;ctx.setLineDash(r.supplement?[5,5]:[]);ctx.stroke();ctx.setLineDash([]);
    const mid={x:(a.x+3*c1.x+3*c2.x+b.x)/8,y:(a.y+3*c1.y+3*c2.y+b.y)/8};el.style.transform='translate3d('+mid.x+'px,'+mid.y+'px,0) translate(-50%,-50%)';ctx.font='550 '+(portrait?10:13)+'px sans-serif';const labelW=ctx.measureText(r.name).width+19,box={left:mid.x-labelW/2,right:mid.x+labelW/2,top:mid.y+13,bottom:mid.y+39};const clash=labelBoxes.some(b=>box.left<b.right&&box.right>b.left&&box.top<b.bottom&&box.bottom>b.top);const hideLabel=clash&&!sel&&!near;el.classList.toggle('label-clash',hideLabel);if(!hideLabel)labelBoxes.push(box);el.classList.toggle('active',sel);el.classList.toggle('near',near&&!sel);el.classList.toggle('dim',!!dim);el.classList.toggle('compact',level==='overview');el.classList.toggle('secondary-edge',level!=='overview'&&!sel&&!near&&!idsOf(r).every(id=>focusSet.has(id)));el.classList.toggle('visited',visited);el.classList.toggle('supplement',r.supplement);el.setAttribute('aria-pressed',String(sel));
   }
   const overviewLabels=new Set();if(level==='overview'&&!state.kind){
    const choices=(lens?sortedMatches():['G02','13','T02','M01','L01','45','18','3','49']).filter(id=>G.pos[id]);
    const used=[],allPoints=ids.map(id=>project(G.pos[id]));for(const id of choices){if(overviewLabels.size>=(portrait?4:7))break;const p=project(G.pos[id]),label=SHORT[id]||K.get(id).name;const half=label.length*(portrait?6:7)+6;const b={left:p.x-half,right:p.x+half,top:p.y+size/2+3,bottom:p.y+size/2+23};if(b.left<8||b.right>visibleW-8||b.top<top||b.bottom>h-bottom)continue;if(used.some(a=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)||allPoints.some(q=>Math.hypot(q.x-p.x,q.y-p.y)>2&&q.x>b.left-8&&q.x<b.right+8&&q.y>b.top-8&&q.y<b.bottom+8))continue;overviewLabels.add(id);used.push(b)}
   }
   for(const k of D.nodes){const el=nodes.get(k.id);el.hidden=!idSet.has(k.id)||!G.pos[k.id];if(el.hidden)continue;const p=project(G.pos[k.id]),active=selected.includes(k.id)&&state.kind==='knowledge',rel=(neighbor.has(k.id)||selected.includes(k.id))&&!active;const secondary=level!=='overview'&&!focusSet.has(k.id)&&!active&&!rel;const keySize=secondary?18:level==='overview'&&state.kind&&(active||rel)?42:size;
    el.classList.toggle('active',active);el.classList.toggle('related',rel);el.classList.toggle('dim',!!state.kind&&!active&&!rel||lens&&!matches.has(k.id));el.classList.toggle('entry-match',lens&&matches.has(k.id));el.classList.toggle('landmark',overviewLabels.has(k.id));el.classList.toggle('secondary',secondary);el.classList.toggle('compact',level==='overview'||secondary);el.classList.remove('low');el.setAttribute('aria-pressed',String(active));el.style.setProperty('--size',keySize+'px');el.style.transform='translate3d('+p.x+'px,'+(p.y-Math.max(keySize/2,22))+'px,0) translateX(-50%)';
   }

 }
 $('scale').textContent=Math.round(state.zoom*100)+'%';$('minus').disabled=state.zoom<=MIN_ZOOM+.01;$('plus').disabled=state.zoom>=MAX_ZOOM-.01;
}
function resetView(){stopZoom();state.zoom=1;state.dx=state.dy=0;state.focal=null}
function updateCount(){const v=focusIds();$('count').textContent=state.density?'仮点 '+pseudo.length+'・仮線 '+pseudoEdges.length:'工夫 '+v.length+'件 ・ つながり '+D.edges.filter(e=>idsOf(e).every(x=>v.includes(x))).length+'件'}
let sheet='half';
function setSheet(next){
 if(!state.kind)return;
 sheet=next;app.dataset.sheet=next;app.classList.toggle('full-detail',next==='full');
 $('collapse-detail').textContent=next==='peek'?'開く':'縮める';
 $('collapse-detail').setAttribute('aria-label',next==='peek'?'詳細を開く':'詳細を最小表示にする');
 $('collapse-detail').setAttribute('aria-expanded',String(next!=='peek'));
 $('expand-detail').textContent=next==='full'?'地図と並べる':'拡大';
 $('expand-detail').setAttribute('aria-label',next==='full'?'地図と並べて表示':'詳細を拡大');
 $('depth-bar').inert=next==='peek';detail.inert=next==='peek';
 renderSoon();setTimeout(renderSoon,260)
}
function centerSelection(){
 state.centerOn=state.kind==='knowledge'?state.id:idsOf(R.get(state.id))[0];
 state.centerFrom={x:state.dx,y:state.dy,at:performance.now()};renderSoon()
}
function select(kind,id,fromHistory=false){
 if((kind==='knowledge'&&!K.has(id))||(kind==='connection'&&!R.has(id)))return;
 if(state.density)return;stopZoom();if(!state.kind)priorView={zoom:state.zoom,dx:state.dx,dy:state.dy};
 state.kind=kind;state.id=id;
 if(kind==='connection')visitedEdges.add(id);
 state.zoom=Math.max(1.4,state.zoom);app.classList.add('has-detail');panel.hidden=false;renderDetail();
 $('peek-title').textContent=kind==='knowledge'?(SHORT[id]||K.get(id).name):R.get(id).name;
 setSheet(sheet==='full'?'full':'half');centerSelection();
 if(!fromHistory)history.pushState({},'','#'+kind+'/'+id);renderSoon()
}
function closePanel(fromHistory=false,all=false){
 stopZoom();state.kind=null;state.id=null;state.centerOn=null;sheet='half';app.dataset.sheet='half';panel.hidden=true;app.classList.remove('has-detail','full-detail');
 if(priorView&&!all){Object.assign(state,priorView);priorView=null;}else resetView();
 if(all){priorView=null;visitedEdges.clear();state.interest='all';state.topic=null;updateEntry();updateCount()}
 if(!fromHistory)history.pushState({},'','#map');renderSoon()
}
function applyRoute(){const [k,id]=location.hash.slice(1).split('/');if((k==='knowledge'&&K.has(id))||(k==='connection'&&R.has(id)))select(k,id,true);else closePanel(true)}
function clampPan(){if(!metric)return;state.dx=Math.max(-metric.panX,Math.min(metric.panX,state.dx));state.dy=Math.max(-metric.panY,Math.min(metric.panY,state.dy))}
function zoomAt(next,x,y){state.centerOn=null;if(!metric)layout();if(!metric)return;if(!state.kind)state.focal={x:Math.max(0,Math.min(1,x/metric.w)),y:Math.max(0,Math.min(1,y/metric.h))};next=Math.max(MIN_ZOOM,Math.min(MAX_ZOOM,next));const r=next/state.zoom;state.dx=x-metric.cx-(x-metric.cx-state.dx)*r;state.dy=y-metric.cy-(y-metric.cy-state.dy)*r;state.zoom=next;clampPan();renderSoon()}
let zoomFrame=0,zoomTarget=null;
function stopZoom(){if(zoomFrame)cancelAnimationFrame(zoomFrame);zoomFrame=0;zoomTarget=null}
function stepZoom(f){if(!metric)layout();if(!metric)return;const end=Math.max(MIN_ZOOM,Math.min(MAX_ZOOM,(zoomTarget??state.zoom)*f)),from=state.zoom,x=metric.cx,y=metric.cy;stopZoom();zoomTarget=end;if(reduceMotion.matches){zoomAt(end,x,y);zoomTarget=null;return}const t0=performance.now();function frame(t){const p=Math.min(1,(t-t0)/210);zoomAt(from+(end-from)*(1-Math.pow(1-p,3)),x,y);if(p<1)zoomFrame=requestAnimationFrame(frame);else{zoomFrame=0;zoomTarget=null}}zoomFrame=requestAnimationFrame(frame)}
$('plus').addEventListener('click',()=>stepZoom(1.2));$('minus').addEventListener('click',()=>stepZoom(1/1.2));
$('reset').addEventListener('click',()=>closePanel(false,true));$('close').addEventListener('click',()=>closePanel());
$('density').addEventListener('change',e=>{closePanel(false,true);state.density=e.target.checked;updateEntry();$('legend-knowledge').textContent=state.density?'仮点':'工夫';$('legend-relation').textContent=state.density?'仮線':'つながり';resetView();updateCount();renderSoon()});
$('expand-detail').addEventListener('click',()=>setSheet(sheet==='full'?'half':'full'));
$('collapse-detail').addEventListener('click',()=>setSheet(sheet==='peek'?'half':'peek'));
const sheetHandle=$('sheet-handle');let sheetDrag=null,lastSheetSwipe=0;
function shiftSheet(delta){const levels=['peek','half','full'];setSheet(levels[Math.max(0,Math.min(2,levels.indexOf(sheet)+delta))])}
sheetHandle.addEventListener('pointerdown',e=>{if(e.button!==0)return;sheetDrag={id:e.pointerId,y:e.clientY};sheetHandle.setPointerCapture(e.pointerId)});
sheetHandle.addEventListener('pointerup',e=>{if(!sheetDrag||sheetDrag.id!==e.pointerId)return;const delta=e.clientY-sheetDrag.y;sheetDrag=null;if(Math.abs(delta)>24){lastSheetSwipe=performance.now();shiftSheet(delta>0?-1:1)}});
sheetHandle.addEventListener('pointercancel',()=>{sheetDrag=null});
sheetHandle.addEventListener('click',()=>{if(performance.now()-lastSheetSwipe<350)return;setSheet(sheet==='peek'?'half':sheet==='half'?'peek':'half')});
sheetHandle.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();shiftSheet(e.key==='ArrowUp'?1:-1)}});
entryButtons.forEach(b=>b.addEventListener('click',()=>setEntry(b.dataset.entry)));$('clear-entry').addEventListener('click',()=>setEntry('all'));
$('help').addEventListener('click',()=>$('help-dialog').showModal());$('help-close').addEventListener('click',()=>$('help-dialog').close());
vp.addEventListener('wheel',e=>{e.preventDefault();stopZoom();const rect=vp.getBoundingClientRect();const factor=e.deltaMode===1?16:e.deltaMode===2?vp.clientHeight:1;zoomAt(state.zoom*Math.exp(-e.deltaY*factor*.00135),e.clientX-rect.left,e.clientY-rect.top)},{passive:false});
const pointers=new Map();let drag=null,pinch=null,moved=false,suppressClickUntil=0;
function pinchState(){const [a,b]=[...pointers.values()];return {dist:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
function capture(id){try{vp.setPointerCapture(id)}catch{}}
vp.addEventListener('pointerdown',e=>{if(e.button!==0||pointers.size>=2)return;stopZoom();state.centerOn=null;const r=vp.getBoundingClientRect();pointers.set(e.pointerId,{x:e.clientX-r.left,y:e.clientY-r.top});if(pointers.size===2){moved=true;pinch=pinchState();drag=null;for(const id of pointers.keys())capture(id)}else{moved=false;drag={x:e.clientX,y:e.clientY,dx:state.dx,dy:state.dy}}});
vp.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const r=vp.getBoundingClientRect();pointers.set(e.pointerId,{x:e.clientX-r.left,y:e.clientY-r.top});if(pointers.size===2&&pinch){const q=pinchState();if(pinch.dist>1&&q.dist>1){state.dx+=q.x-pinch.x;state.dy+=q.y-pinch.y;zoomAt(state.zoom*q.dist/pinch.dist,q.x,q.y)}pinch=q;e.preventDefault()}else if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<6)return;if(!moved){moved=true;capture(e.pointerId)}state.dx=drag.dx+dx;state.dy=drag.dy+dy;clampPan();renderSoon();e.preventDefault()}});
function release(e){if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);pinch=null;if(moved)suppressClickUntil=performance.now()+250;if(pointers.size===1){const [a]=pointers.values(),r=vp.getBoundingClientRect();drag={x:a.x+r.left,y:a.y+r.top,dx:state.dx,dy:state.dy}}else{drag=null;moved=false}}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])vp.addEventListener(ev,release);
vp.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
vp.addEventListener('keydown',e=>{if(e.target.closest('button'))return;switch(e.key){case '+':case '=':stepZoom(1.2);break;case '-':stepZoom(1/1.2);break;case 'ArrowUp':state.dy+=36;break;case 'ArrowDown':state.dy-=36;break;case 'ArrowLeft':state.dx+=36;break;case 'ArrowRight':state.dx-=36;break;case '0':closePanel(false,true);break;default:return}e.preventDefault();clampPan();renderSoon()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.kind&&!document.querySelector('dialog[open]'))closePanel()});
window.addEventListener('popstate',applyRoute);window.addEventListener('hashchange',applyRoute);
buildDiscover();buildNodes();syncCompact();updateCount();new ResizeObserver(renderSoon).observe(vp);applyRoute();renderSoon();
