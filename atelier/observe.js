let woodState={light:-2.22,strength:16}
function woodView(){
panel.classList.add('wood')
panel.innerHTML=`<header><button id="size" aria-expanded="false">⛶　大きく見る</button><button id="leave">地図へ　×</button></header>
<div class="spread"><section class="spec"><div class="woodtop"><span>01　／　木工・漆</span><span>模式標本</span></div>
<div class="tray"><div class="ring"><b>☀</b></div><canvas width="944" height="800" tabindex="0" aria-label="盆の模式図。ドラッグか矢印キーで光を動かす"></canvas></div>
<div class="ctrl"><div class="light">ドラッグで光を動かす</div>
<label><span>控えめな木目</span><span>強い木目</span><input type="range" aria-label="木目の強さ" value="${woodState.strength}"></label>
<div class="woodtop"><span>木目の強さは仮想の条件です</span><button id="again">↺ 元に戻す</button></div></div></section>
<section class="read"><small>欅（けやき）の木目</small><h1>木目と彫りの線、<br>どちらが先に見える？</h1>
<p>盆の表面に、細い山が並んでいます。山の頂をつなぐ線が「稜線（りょうせん）」です。光の向きを変えて、線を目で追ってみてください。</p>
<details><summary>なぜ、この木目を選んだの？</summary><p>木工作家の中川勝之は、田を耕したあとに並ぶ土の盛り上がりから、盆の稜線を思いつきました。彫った線を引き立てるために、木目の単純な欅を選んだと日本工芸会は解説しています。</p><small>制作の選択についての作品解説</small></details>
<details><summary>ここから読み取れるこだわり</summary><p>木目を控えめにすると、光を動かしたときに現れる線が目に入りやすくなります。木そのものの模様と、彫って生まれる模様のどちらを前に出すか。木を選ぶところから、その調整が始まっていたと考えられます。</p><small>研究者の解釈。作者の言葉ではありません。</small></details>
<details><summary>出典と模式図について</summary><p>中川勝之《欅拭漆稜線飾盆》<br>第41回日本伝統工芸近畿展</p><p>光と木目の関係を試すための図です。実作品の形状や光の反射を正確に再現したものではありません。</p><a href="https://www.nihonkogeikai.or.jp/works/230/47731/" target="_blank" rel="noopener">日本工芸会の作品解説を読む ↗</a></details>
<button class="go" id="moreWood">万筋の縞・段の金蒔と見比べる　→</button></section></div>`
el('#leave').onclick=()=>panel.close()
el('#moreWood').onclick=()=>show('q0')
function resizeWood(){
let big=panel.classList.toggle('wide')
el('#size').setAttribute('aria-expanded',big)
el('#size').textContent=big?'↙　詳細に戻る':'⛶　大きく見る'
panel.scrollTop=0
}
el('#size').onclick=resizeWood
panel.oncancel=e=>{if(panel.classList.contains('wide')){e.preventDefault();resizeWood()}}
let item=0
const $=s=>document.querySelector(s), cv=$('canvas'),ctx=cv.getContext('2d'),w=cv.width,h=cv.height,im=ctx.createImageData(w,h),buf=im.data;
let ceramic=false,angle=-2.22,zoom=1,grain=.16,depth=1,cache={},frame;
const {sin,cos,sqrt,pow,abs,atan2,min,max,hypot}=Math,cap=t=>min(1,max(0,t)),smooth=t=>cap(t)**2*(3-2*cap(t));
function build(){
let list=new Float32Array(w*h*9),n=0;
function profile(r){
if(r>1)return -.09;
let t=cap((r-.815)/.17);
return .105*t*t+.014*Math.exp(-((r-.98)**2)*3000)-.028*smooth((r-.988)/.012)
}
function cut(x,y,r){
let f=ceramic? r*104 : (x*.82+y*.51+.09*sin(4*y-2*x)+.042*sin(7*x+2*y))*42;
return (1-Math.sqrt(.007+.5-.5*cos(f)))*smooth((.88-r)/.07)*(ceramic?.016:.026)
}
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
let x=(i-w/2)/393,y=(j-h*.48)/393,u=x*.9848-y*.17365,v=(x*.17365+y*.9848)/.69,r=sqrt(u*u+v*v);
if(r>1 &&(v<0||u*u+(v-.106)**2>1))continue;
let a=atan2(v,u),side=r>1,dx=.0015;
let sl=side?1.55:(profile(r+dx)-profile(r-dx))/(2*dx);
let c=cut(u,v,r),gx=(cut(u+dx,v,hypot(u+dx,v))-c)/dx,gy=(cut(u,v+dx,hypot(u,v+dx))-c)/dx;
let q=v+.14*u+.05*sin(4*u+3*v)+.012*sin(8*u-3*v)+.11*Math.exp(-((u+.24)**2*6+(v+.15)**2*45))+.002*sin(u*25+v*30);
let p=side? (v-sqrt(1-u*u)) * 950+sin(u*8)*3:q*215+sin(q*46)*2+sin(q*18)*6+.18*sin(17*u+q*60);
let g=sin(p)+.5*sin(p*2.02)+.22*sin(p*4.04)+.45*sin(q*54)+.65*sin(p*.48);
let noise=(Math.random()-.5);
list[n++]=(j*w+i)*4;list[n++]=sl*cos(a);list[n++]=sl*sin(a);list[n++]=gx;list[n++]=gy;
list[n++]=ceramic?noise*.056: g*.082+noise*.09+.03*sin(q*912);
list[n++]=ceramic?c*34-.29:g*.245;
list[n++]=side?.50-.22*(r-1)*7:.96-.22*Math.exp(-((r-.89)**2)*190);
list[n++]=u;
}return list.subarray(0,n)
}
function drawModel(){if(item===2){basket();return}
frame=0;let data=cache[ceramic]??=build(),lx=cos(angle)*.8,ly=sin(angle)*.8, lz=.6;
let hx=lx,hy=ly+.44,hz=lz+.9,hh=1/hypot(hx,hy,hz);
for(let k=0;k<data.length;k+=9){
let t=data[k],x=-data[k+1]-depth*data[k+3],y=-data[k+2]-depth*data[k+4],f=1/sqrt(1+x*x+y*y),g=data[k+5],u=data[k+8];
let spec=max(0,(hx*x+hy*y+hz)*f*hh);spec*=spec;spec*=spec;spec*=spec;spec*=spec;
let gloss=spec*spec*(ceramic?86:62)*(1-.48*u)+spec*14;
let level=(.44+max(-.18,(x*lx+y*ly+lz)*f)*.79)*data[k+7]*(1+g+grain*data[k+6]*(ceramic?depth:1));
buf[t]=(ceramic?171:168)*level+gloss;
buf[t+1]=(ceramic?199:85)*level+gloss*.88;
buf[t+2]=(ceramic?188:39)*level+gloss*.68;
buf[t+3]=255
}ctx.putImageData(im,0,0)}
angle=woodState.light;grain=woodState.strength/100
const dot=el('.ring b'),slider=panel.querySelector('input')
function update(){
woodState={light:angle,strength:Math.round(grain*100)}
if(!frame)frame=requestAnimationFrame(()=>{if(!cv.isConnected)return;drawModel();dot.style.left=(50+50*cos(angle))+'%';dot.style.top=(50+50*sin(angle))+'%'})
}
function move(e){let r=cv.getBoundingClientRect();angle=atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)+.21;update()}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);move(e)};cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))move(e)};
cv.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();angle+=['ArrowRight','ArrowDown'].includes(e.key)?.15:-.15;update()}};
slider.oninput=()=>{grain=slider.value/100;update()}
el('#again').onclick=()=>{angle=-2.22;grain=.16;slider.value=16;update()}
update()
}
