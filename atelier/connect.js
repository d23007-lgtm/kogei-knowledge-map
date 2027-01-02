const crafts=['木工','陶芸','竹工'],titles=['木目をひかえる','削って線をつくる','編み目をのぞかせる'];
const comparisons={
'01':['稜線をどう見せる？','同じように山と溝が並ぶ面でも、線の見え方に関わるものが違います。','木目の強さ','溝の色の濃さ','木目が強いと彫りの線はどう見えますか。器では、色がたまった溝を目で追ってみましょう。'],
'02':['重なる線の見え方','盆では木目と彫りの線が同じ面にあります。花籠では手前のひごと奥の編み目が別の層にあります。','木目の強さ','','縦ひごの間隔','木目の強さと竹のすき間を変えて、もう一つの線がどこまで見えるか探してみましょう。'],
'12':['並ぶ線はどう生まれる？','器と花籠の表面に並ぶ線。器は土を削って山を残し、花籠は細く割った竹を並べます。','','削りの深さ','縦ひごの間隔','器の暗い線は溝の陰、竹のすき間に見えるのは奥の編み目です。光を動かすと違いが見えてきます。']
};
const keyFor=j=>[item,j].sort().join('');
function links(){
$('#links').innerHTML='<small>工夫を見比べる　／　研究の視点</small>'+[0,1,2].filter(j=>j!==item).map(j=>'<button class="related" onclick="compare('+j+')"><span class="mini '+['wood','','bamboo'][j]+'"></span><span><small>'+crafts[item]+' × '+crafts[j]+'</small><b>'+comparisons[keyFor(j)][0]+'</b></span><em>→</em></button>').join('')+'<details><summary>画面構成を切り替える</summary>'+['A 分割','B 重ねる','C スクロール'].map((t,i)=>'<button style="padding:6px" onclick="navs['+i+'].click()">'+t+'</button>').join('')+'</details>'
}
function bambooTab(i){
let [t,p]=[
['すき間から、何が見える？','竹を細く割った帯を「ひご」と呼びます。茶色の縦ひごの奥に、黒い竹の編み目がのぞいています。'],
['内側を編み、外から覆う','先に内側の籠を編み、外側に縦ひごを固定します。二つの層を離して、奥に隠れていた編み目を見てみましょう。'],
['ひごの間隔が変わると？','外側のひごを並べる間隔を変えてみましょう。黒い編み目は、どのくらい見えるでしょうか。'],
['一本ずつ、形を削り出す','文化庁の解説によると、完成したときに花びらが連なる模様が浮かぶよう、外側のひごに一本ずつ印をつけて削っています。内側に加えた輪は、籠を強くし、外のひごを固定する役割もあります。']
][i];
return '<h2>'+t+'</h2><p>'+p+'</p>'+([1,2].includes(i)?'<label><span class="row"><span>'+(i===1?'重ねる':'狭く')+'</span><span>'+(i===1?'離す':'広く')+'</span></span><input type="range" aria-label="'+t+'" name="'+(i===1?'layers':'gap')+'" value="'+(i===1?75:38)+'"></label><small>側面の模式図 · '+(i===1?'観察用の分解表示':'間隔は仮想比較')+'</small>':'')
}
const out=document.createElement('canvas');out.width=w;out.height=h;const pen=out.getContext('2d');
function drawPair(){
const start=item,other=pair,k=keyFor(pair);
pen.clearRect(0,0,w,h);
for(let i=0;i<2;i++){
item=i?other:start;ceramic=item===1;
spacing=amount;spread=0;depth=k==='12'?amount:1;grain=k==='12'?.2:amount;
drawModel();
pen.drawImage(cv,i?440:-34,120,540,458);
pen.fillStyle='#fff3d6';pen.font='28px serif';pen.textAlign='center';pen.fillText((i?'右　':'左　')+crafts[item],i?710:236,585)
}
item=start;ceramic=item===1;ctx.clearRect(0,0,w,h);ctx.drawImage(out,0,0)
}
let former;
function compare(j){
former=[tab,angle,zoom,depth,grain,spacing,spread,window.scrollY,sheet.scrollTop,mode];
pair=j;amount=.64;zoom=1;mode='B';document.body.className='B paired';window.scrollTo(0,0);sheet.scrollTop=0;
const data=comparisons[keyFor(j)];$('#plate').textContent='比較　 /　模式標本';$('#meta').textContent='研究の視点　／　'+crafts[item]+' × '+crafts[j];$('#title').textContent=data[0];
body.innerHTML='<p>'+data[1]+'</p>'+[item,j].map((k,i)=>'<div class="pairRow"><small>'+(i?'右':'左')+'　'+crafts[k]+'</small><b>'+titles[k]+'</b>'+data[2+k]+'を変える</div>').join('')+'<label><span class="row"><span>小さく</span><span>大きく</span></span><input id="both" type="range" value="64" aria-label="二つの条件を同時に変える"></label><small>左右で異なる条件を動かす仮想比較</small><p>'+data.at(-1)+'</p>';
$('#links').innerHTML='<button class="next" onclick="go(pair)">'+crafts[j]+'の工夫を観察する　→</button><button class="back" onclick="restore()">← '+crafts[item]+'に戻る</button>';update()
}
function restore(){
const [i,a,z,d,g,s,r,y,top,m]=former;mode=m;go(item);activate(i);angle=a;zoom=z;spacing=s;spread=r;setValues(d,g);wave();window.scrollTo(0,y);sheet.scrollTop=top
}
function go(j){item=j;ceramic=j===1;pair=-1;spread=0;spacing=.38;render()}
