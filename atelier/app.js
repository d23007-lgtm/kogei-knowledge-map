let mode='B',tab=0;
const names=['観察','工程','比較','背景'],navs=[...document.querySelectorAll('nav button')],sheet=$('#sheet'),body=$('#body');
function setValues(d,g){depth=d;grain=g;document.querySelectorAll('input').forEach(el=>{el.value=100*(el.name==='layers'?spread:el.name==='gap'?spacing:el.name==='depth'?d:g)});update()}
function content(i){if(item===2)return bambooTab(i);
let [title,copy]= (ceramic?[
['溝にたまる色を見る','並んだ線に光を当ててみましょう。器の表面を削ると、溝と溝のあいだに細い山が残ります。'],
['土を等しい幅で削る','カキベラなどで土を削り、細い山を繰り返しつくります。下のつまみで、削る前後の断面を比べられます。'],
['溝に色が集まると？','くぼみに釉薬（うわぐすり）がたまったときの濃淡を、同じ形で比べてみましょう。'],
['「鎬」という名前の由来','日本刀の刃と峰のあいだにある、盛り上がった線が「鎬」です。器の表面に残る線がこれに似ていることから、技法の名前になりました。']
]:[
['光の向きで、線が浮かぶ','盆の表面で、山のように盛り上がった線を「稜線」と呼びます。光を動かして、明るい面と暗い面が入れ替わるところを探してみてください。'],
['中央を彫って、山を残す','彫りの深さを変えながら、平らな面に線が現れる様子を見てみましょう。'],
['木目が強かったら？','同じ彫りに、異なる強さの木目を重ねます。稜線と木目、どちらが先に目に入りますか。'],
['畑の畝から、盆の稜線へ','日本工芸会の作品解説によると、中川勝之は田起こしをした畑の畝（うね）から着想を得ました。稜線を生かすため、あえて木目が単純な欅（けやき）を選んでいます。']
])[i];
let ends=i===1?['削る前','削った後']:ceramic?['均一な色','溝に濃淡']:['控えめな木目','強い木目'];
return '<h2>'+title+'</h2><p>'+copy+'</p>'+(i===1||i===2?'<div class="control"><label><span class="row"><span>'+ends[0]+'</span><span>'+ends[1]+'</span></span><input aria-label="'+title+'" name="'+(i===1?'depth':'grain')+'" type="range" value="'+(i===1?100:16)+'"></label><small>模式シミュレーション · '+(i===1?'実際の工程の再現ではありません':'見え方の仮想比較')+'</small></div>':'')+(i===0||i===1?'<svg id="diagram" viewBox="0 0 320 64" aria-label="稜線と溝の断面模式図"><path class="wave" stroke="#886234" stroke-width="1.4" fill="#c5985b33"/><g font-size="11" fill="currentColor" text-anchor="middle"><text x="80" y="13">稜線</text><text x="200" y="13">溝</text></g><path stroke="currentColor" stroke-dasharray="2 2" d="M80 16V29 M200 16V37"/></svg>':'')
}
function wave(){document.querySelectorAll('.wave').forEach(el=>{let d='M0 30';for(let x=0;x<320;x+=80)d+='q40 '+(39*depth)+' 80 0';el.setAttribute('d',d+'V60H0Z')})}
function activate(i){
tab=i;spread=i===1?.75:0;spacing=.38;setValues(i===1?.64:1,i===2?.84:.16);
if(mode==='C'){document.querySelectorAll('.step').forEach((a,k)=>a.classList.toggle('active',k===i))}
else{body.innerHTML=content(i);setValues(depth,grain);document.querySelectorAll('.tabs button').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',k===i)})}
wave()
}
body.oninput=e=>{if(pair>=0){amount=e.target.value/100;update();return}if(item===2){if(e.target.name==='layers')spread=e.target.value/100;else {spread=0;spacing=e.target.value/100}update();return}if(e.target.name==='depth'){depth=e.target.value/100;grain=.16}else{grain=e.target.value/100;depth=1}wave();update()}
function render(){
document.body.className=mode;sheet.scrollTop=0;window.scrollTo(0,0);$('details').open=false;
navs.forEach((b,i)=>{b.classList.toggle('on','ABC'[i]===mode);b.setAttribute('aria-pressed','ABC'[i]===mode)});
$('#plate').textContent='FIG. 0'+(ceramic?'2':'1')+'　 /　模式標本';
$('#title').textContent=ceramic?'削って線をつくる':'木目をひかえる';
$('#meta').textContent=ceramic?'陶芸　／　鎬（しのぎ）':'木工　／　素材の選択';
$('#work').textContent=ceramic?'技法の観察　 ·　鎬と釉薬':'中川勝之　《欅拭漆稜線飾盆》';
$('.tabs').innerHTML=names.map((t,i)=>'<button onclick="activate('+i+')">'+t+'</button>').join('');
$('#source').innerHTML=(ceramic?'『やきものの教科書』「しのぎ（鎬）」の項（参照資料②、PDF内7ページ）。':'<a href="https://www.nihonkogeikai.or.jp/works/230/47731/" target="_blank" rel="noopener">日本工芸会「欅拭漆稜線飾盆」作品解説 ↗</a>')+'<p>形・色・断面は仕組みを伝えるために作成した模式図です。実作品や実測値の再現ではありません。他の事例との比較は本研究の視点です。</p>';
if(item===2){
$('#plate').textContent='FIG. 03　 /　側面の模式図';
$('#meta').textContent='竹工　／　二重構造';
$('#title').textContent=titles[2];$('#work').textContent='河野祥篁　《透網代花籠「朝露」》';
$('#source').innerHTML='<a href="https://www.bunka.go.jp/seisaku/bunkazai/kokuyuzaisan/bunkazai/pdf/94103901_01.pdf#page=15" target="_blank" rel="noopener">文化庁「購入文化財の概要」15頁 ↗</a><p>内外の構造を拡大した模式図です。編み順・ひごの本数・作品の形や模様は再現していません。</p>'}
$('#items').innerHTML=crafts.map((c,i)=>'<button class="'+(i===item?'on':'')+'" aria-pressed="'+(i===item)+'" onclick="go('+i+')"><b>0'+(i+1)+'</b>'+c+'</button>').join('');
links();
if(mode==='C')body.innerHTML='<button class="down" onclick="nextStep(0)">↓　スクロールで観察を進める</button>'+names.map((t,i)=>'<article class="step"><small>0'+(i+1)+'　／　'+t+'</small>'+content(i)+(i<3?'<button class="down" onclick="nextStep('+(i+1)+')">↓　'+names[i+1]+'へ</button>':'')+'</article>').join('');
activate(0);zoom=1;angle=-2.22;update()
}
function threshold(){return innerWidth<=800?$('#stage').offsetHeight+60+innerHeight*.19:innerHeight*.55}
function nextStep(i){window.scrollBy({top:document.querySelectorAll('.step')[i].getBoundingClientRect().top-threshold()+50,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
window.addEventListener('scroll',()=>{if(mode!=='C')return;let next=0;document.querySelectorAll('.step').forEach((a,i)=>{if(a.getBoundingClientRect().top<=threshold())next=i});if(next!==tab)activate(next)},{passive:true});

navs.forEach((b,i)=>b.onclick=()=>{mode='ABC'[i];render()});render()
const picker=$('dialog');
$('#pick').onclick=()=>{
$('#choices').innerHTML=['01','02','12'].map(k=>'<button class="related" onclick="choosePair(\''+k+'\')"><span><small>'+crafts[k[0]]+' × '+crafts[k[1]]+'</small><b>'+comparisons[k][0]+'</b></span><em>→</em></button>').join('');
picker.showModal()
};
function choosePair(k){
picker.close();
const a=+k[0],b=+k[1];
if(pair>=0)restore();
if(item!==a&&item!==b)go(a);
compare(item===a?b:a)
}
const requested=new URLSearchParams(location.search).get('compare');
if(['01','02','12'].includes(requested))choosePair(requested);
