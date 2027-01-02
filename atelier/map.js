const atlas=document.createElement('dialog');
atlas.id='atlas';atlas.setAttribute('aria-labelledby','atlasTitle');
atlas.innerHTML='<div class="bar"><h2 id="atlasTitle">工夫の全体図</h2><button class="dismiss">閉じる　×</button></div><div id="net"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg></div><footer>□　標本を観察する　　　⇄　工夫を見比べる</footer>';
document.body.append(atlas);
const net=$('#net'),mobile=matchMedia('(max-width:800px)');
const pairs=['01','02','12'];
function locate(){
 const p=mobile.matches?[[50,17],[18,67],[82,67],[23,41],[77,41],[50,84]]:[[50,21],[15,68],[85,68],[29,42],[71,42],[50,74]];
 net.querySelectorAll('button').forEach((b,i)=>{b.style.left=p[i][0]+'%';b.style.top=p[i][1]+'%'});
 $('#net svg').innerHTML=pairs.map((k,i)=>'<path class="'+(pair>=0&&keyFor(pair)===k?'lit':'')+'" d="M'+p[k[0]]+' L'+p[i+3]+' L'+p[k[1]]+'"/>').join('')
}
mobile.addEventListener('change',locate);
function enterMap(){
 const active=pair<0?item:3+pairs.indexOf(keyFor(pair));
 if(!net.querySelector('button')){
 const saved=[item,ceramic,depth,grain,angle,spacing,spread];depth=1;grain=.18;angle=-2.22;spacing=.6;spread=.1;
 for(let i=0;i<6;i++){
 let b=document.createElement('button');net.append(b);
 if(i<3){
 b.className='object';b.innerHTML='<small>0'+(i+1)+'</small><canvas width="354" height="300"></canvas><span>'+titles[i]+'</span>';
 b.setAttribute('aria-label',crafts[i]+'　'+titles[i]);item=i;ceramic=i===1;drawModel();b.querySelector('canvas').getContext('2d').drawImage(cv,0,0,354,300)
 }else{
 const k=pairs[i-3];b.className='link';b.innerHTML='<b>⇄</b><span>'+comparisons[k][0]+'</span>';
 b.setAttribute('aria-label',crafts[k[0]]+'と'+crafts[k[1]]+'を見比べる　'+comparisons[k][0])
 }
 b.onclick=()=>{atlas.close();if(i<3){if(i!==item||pair!==-1)go(i)}else if(pair<0||pairs[i-3]!==keyFor(pair))choosePair(pairs[i-3])}
 }
 ;[item,ceramic,depth,grain,angle,spacing,spread]=saved;update()
 }
 net.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('lit',active===i);if(active===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
 locate();atlas.showModal();atlas.scrollTop=0
}
$('#openMap').onclick=()=>location.href='index.html';$('#atlas .dismiss').onclick=()=>atlas.close();
if(new URLSearchParams(location.search).get('view')==='study')enterMap();
