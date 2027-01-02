let item=0, pair=-1, spread=0, spacing=.38, amount=.64;
function basket(){
const c=ctx;
c.clearRect(0,0,w,h);
c.save();c.translate(472,380);c.rotate(-.115);
let lx=cos(angle),ly=sin(angle),dx=spread*93;
function grad(x,y,x2,y2,colors){
let g=c.createLinearGradient(x,y,x2,y2);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g
}
function panel(){
c.beginPath();c.moveTo(-294,-230);c.quadraticCurveTo(0,-150,294,-230);c.bezierCurveTo(363,-80,379,120,282,225);c.quadraticCurveTo(0,316,-282,225);c.bezierCurveTo(-379,120,-363,-80,-294,-230);c.closePath()
}
c.save();c.translate(-dx,-dx*.68);panel();c.clip();c.fillStyle='#10221f';c.fillRect(-400,-300,800,600);
c.save();c.rotate(.68);
for(let k=-510;k<510;k+=23){
c.fillStyle=grad(k,0,k+17,0,['#080a09','#4b4234','#282620','#121613']);c.fillRect(k,-540,17,1080)
}
for(let j=-22;j<=22;j++){
let y=j*23;c.fillStyle=grad(0,y,0,y+17,['#141611','#544d40','#37362e','#171713']);
for(let k=-24;k<23;k+=4)c.fillRect(23*(k+j%4)-5,y,45,17)
}
c.restore();
c.fillStyle=grad(-350,0,350,0,['#000b','#0000','#0000','#0009']);c.fillRect(-400,-320,800,650);c.restore();
c.save();c.translate(dx,dx*.68);panel();c.clip();
let count= Math.round(34-spacing*16);
for(let i=-count;i<=count;i++){
let t=i/count, a=t*1.24,X=sin(a)*367,ww=15*cos(a)+1;
c.save();c.translate(X,0);c.transform(1,0,.005*t,1,0,0);
let sheen=.5+.5*cos(a-lx*1.55);
let col=(l)=>'hsl('+(29+3*sheen)+' 59% '+(l*(.58+.54*sheen))+'%)';
c.beginPath();
for(let s of [-1,1])for(let k=0;k<=80;k++){
let y=s*(k*7.5-300),x=-t*.00097*(y-26)**2+s*ww*(.45+.08*sin(y*.024+2*a));
if(s===-1&&k===0)c.moveTo(x,y);else c.lineTo(x,y)
}c.closePath();c.shadowColor='#060b09bb';c.shadowBlur=5;c.shadowOffsetX=-lx*6;c.fillStyle=grad(0,-270,0,260,[col(31),col(47),col(70-ly*12),col(55),col(36)]);c.fill();c.shadowColor='transparent';c.strokeStyle=col(22);c.lineWidth=1;c.stroke();c.clip();
for(let j=-4;j<=4;j++){
c.beginPath();for(let k=-300;k<=300;k+=6)c.lineTo(-t*.00097*(k-26)**2+j*ww*.113+.38*sin(k*.04+i+j),k);
c.strokeStyle=j===-3?'#ffe4a599':j===3?'#361c0fa0':j%2?'#ffdf9338':'#34170340';c.lineWidth=j===-3?1.7:.8;c.stroke()
}c.restore()
}
for(let sign of [-1,1]){
let p=sign===1?226:-231;
for(let k=0;k<3;k++){c.beginPath();c.moveTo(-302,p-sign*k*7);c.quadraticCurveTo(0,p+88-sign*k*7,302,p-sign*k*7);c.strokeStyle=['#24170c','#ad713b','#41240f'][k];c.lineWidth=8;c.stroke()}
}
c.restore();c.restore()
}
