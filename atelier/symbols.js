const A=Math.PI*2,C=Math.cos,S=Math.sin
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
let ink,paper,accent,out,pal
const g=(x,y,b,t='')=>'<g transform="translate('+x+' '+y+') '+t+'">'+b+'</g>'
const path=(d,c,w=1,o=1,a='')=>'<path fill="none" d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" '+a+'/>'
const circ=(r,c,w=1,o=1,f='none')=>'<circle r="'+r+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" fill="'+f+'"/>'
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
const txt=(x,y,s,z=18,c=ink,a='middle',ser=false,sp=1)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'" font-size="'+z+'" font-family="Noto '+(ser?'Serif':'Sans')+' CJK JP" letter-spacing="'+sp+'">'+s+'</text>'
const p=(x,y)=>x.toFixed(1)+' '+y.toFixed(1)
const curve=(f,n=180)=>Array.from({length:n+1},(_,i)=>(i?'L':'M')+p(...f(A*i/n))).join('')
const motif=(i,c)=>{
 let r=rep(11,j=>{let b=18+j*4.7
 if(i==0)return path('M-90 '+(j*7-35)+'Q-10 -76 0 -5T90 '+(j*7-35),c,1.6,.83)
 if(i==1)return circ(b,c,1.6,.88)
 if(i==2)return path(curve(t=>[b*C(t)*(1+.24*C(6*t)),b*S(t)*(1+.24*C(6*t))]),c,1.35)
 if(i==3)return path(curve(t=>[b*C(t)+9*S(3*t+j*.14),b*S(t)+12*C(2*t)]),c,1.55)
 return g(0,0,'<rect x="-'+b+'" y="-'+b+'" width="'+2*b+'" height="'+2*b+'" fill="none" stroke="'+c+'" stroke-width="1.35"/>','rotate('+j*4+')')
 });return r}
function swatch(i){
let b=['#aa5a26','#2b4856','#6f1e15','#20485b','#7a201b','#c89867','#305b79','#e8ddc1','#233531','#975c26','#9b402f','#84482a','#d8a172','#243e55','#74371e'][i],w='#f8e8bf',d='#552817',y='#e5b85f'
let h=[rep(13,j=>path('M-42 '+(j*7-42)+'Q-12 '+(j*6-14)+' 0 '+(j*6-34)+'T42 '+(j*7-36),j%2?d:y,2)),rep(17,j=>path('M'+(j*5-40)+' -44v88',w,1.6)),path('M-44 -33Q0 1 44 -33',d,22)+path('M-44 1Q0 28 44 1',y,5),rep(7,j=>path('M-40 '+(j*12-36)+'h88',w,2,1,'stroke-dasharray="6 4"')),path('M-36 42L42 -38','#290e10',52)+path('M-42 25Q-15 0 5 0T44 -30','#d44c31',10),rep(5,j=>g(j*17-36,0,path('M0 -44l8 19 -9 21 12 24 -2 23M-1 -4l19 5',d,1.4))),rep(9,j=>g(j%3*26-26,Math.floor(j/3)*26-26,'<rect x="-9" y="-9" width="18" height="18" rx="4" fill="'+w+'"/>'+circ(2,b,1,1,b))),rep(6,j=>g(0,0,'<ellipse cy="-22" rx="10" ry="20" fill="#719c99"/>','rotate('+60*j+')')),rep(6,j=>path('M-45 '+(j*15-40)+'l90 42','#94816c',4)+path('M'+(j*15-36)+' -45v90',y,7)),rep(7,j=>path('M'+(j*13-41)+' -40q10 40 0 82',j%2?y:d,6)),rep(23,j=>path('M-42 '+(j*3.5-40)+'h85',j%3?y:w,1+j%2)),path('M-50 0Q-20 -60 5 -13T45 -30','#97a474',39)+path('M-49 24Q-20 -36 5 11T45 -6','#d5ab60',4),rep(6,j=>g(-17,33,circ(j*10+12,d,3))),path('M-42 -42L42 42M42 -42L-42 42',w,15)+circ(11,y,2,1,b),rep(6,j=>path('M-44 '+(j*13-40)+'l90 40M-44 '+(j*13-10)+'l90 -40',y,4))+rect(-5,-42,11,84,d)][i]
return '<g clip-path="url(#sq)">'+rect(-38,-38,76,76,b)+h+'</g><rect x="-38" y="-38" width="76" height="76" fill="none" stroke="'+ink+'" stroke-width="2"/>'
}
