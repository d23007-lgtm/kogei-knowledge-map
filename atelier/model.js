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
function paint(){frame=0;if(pair>=0)drawPair();else drawModel();$('#sun').style.left=50+50*cos(angle)+'%';$('#sun').style.top=50+50*sin(angle)+'%';$('#scene').style.transform='translate(-50%,-50%) scale('+zoom+')'
}
function update(){if(!frame)frame=requestAnimationFrame(paint)}
function move(e){let r=cv.getBoundingClientRect();angle=atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)+.21;update()}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);move(e)};cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))move(e)};
cv.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();angle+=['ArrowRight','ArrowDown'].includes(e.key)?.15:-.15;update()}};
document.querySelectorAll('.tools button').forEach((b,i)=>b.onclick=()=>{if(i==2){zoom=1;angle=-2.22;spread=0;spacing=.38;amount=.64;setValues(1,.16);if(item===2&&pair<0)activate(tab);if(pair>=0)$('#both').value=64;wave()}else zoom=max(.7,min(1.9,zoom+(i?.3:-.3)));update()})
