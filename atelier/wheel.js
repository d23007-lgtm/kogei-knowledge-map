let motor=false
function potView(){
panel.classList.add('wood','pot')
const pot='M151 45 C147 69 100 70 107 132 Q111 179 137 208 Q180 220 223 208 Q249 179 253 132 C260 70 213 69 209 45Z'
panel.innerHTML=`<header><button id="size" aria-expanded="false">⛶　大きく見る</button><button id="leave">地図へ　×</button></header>
<div class="spread"><section class="spec"><div class="woodtop"><span>05　／　陶芸</span><span>工程の模式図</span></div>
<svg class="kiln" viewBox="0 0 360 311" role="img" aria-label="甕の一部を透かした模式図。内側を手で支え、外から木の板で叩く。下のろくろの動力を切り替えられます。">
<defs>
<linearGradient id="clay"><stop stop-color="#8e442d"/><stop offset=".19" stop-color="#d68859"/><stop offset=".38" stop-color="#e8a976"/><stop offset=".73" stop-color="#b85f41"/><stop offset="1" stop-color="#572e23"/></linearGradient>
<linearGradient id="disk"><stop stop-color="#a46a37"/><stop offset=".4" stop-color="#fad29a"/><stop offset="1" stop-color="#795232"/></linearGradient>
<clipPath id="curve"><path d="${pot}"/></clipPath>
<pattern id="fibre" width="23" height="17" patternUnits="userSpaceOnUse"><path d="M1 3h4m12 6h4m-13 5h3m2-9h1" stroke="#5c2416" stroke-opacity=".27" stroke-width=".7"/></pattern>
</defs>
<g stroke="#f7e8bd" stroke-width=".7" opacity=".28" fill="none"><circle cx="180" cy="128" r="105"/><circle cx="180" cy="128" r="109" stroke-dasharray="1 4"/><path d="M180 12V298M35 118H328" stroke-dasharray="5 5"/></g>
<g id="drive"><g class="foot"><path fill="#b58b60" d="M170 223h20v43h-20z"/><ellipse cx="180" cy="270" rx="91" ry="14" fill="#82613f"/><ellipse cx="180" cy="265" rx="91" ry="13" fill="#c2996d"/>
<path d="M278 234l-13 24q-12 13-26 7l-25-6q-7-5 0-9l26-2 10-22" fill="#efc294" stroke="#593c2c"/><path d="M246 229l38 14 9-21-35-15" fill="#789794"/>
<path d="M209 287q37 0 61-11l-5 7m5-7-9-1" stroke="#ffdf91" fill="none"/></g>
<g class="electric"><rect x="166" y="227" width="28" height="42" fill="#827a60"/><path d="M115 237h130l10 40H105Z" fill="#6b9184" stroke="#c8d4b6"/><path d="M116 266h128" stroke="#173b34" stroke-width="5" stroke-dasharray="2 5"/><circle cx="132" cy="250" r="5" fill="#ffe29f"/><path d="M251 264q38 21 72-7" fill="none" stroke="#ecd5a7" stroke-width="3"/><path d="M183 237l-13 16h9l-3 11 15-17h-10Z" fill="#ffe3a0"/></g></g>
<path d="M76 211h208v11c0 21-208 21-208 0Z" fill="url(#disk)"/><ellipse cx="180" cy="211" rx="104" ry="16" fill="#d9b883" stroke="#ffdfa4"/>
<ellipse cx="180" cy="211" rx="73" ry="11" fill="#462513" opacity=".6"/>
<path d="${pot}" fill="url(#clay)" stroke="#dfad75"/>
<g clip-path="url(#curve)"><path d="${pot}" fill="url(#fibre)"/>${rep(44,j=>'<path d="M94 '+(39+4*j)+'q86 '+(11+4*Math.sin(j))+' 172 0" stroke="'+(j%2?'#ffd79c':'#421b0f')+'" opacity=".16" fill="none" stroke-width="'+(j%3+.3)+'"/>')}
<path d="M177 42h95v168h-95Z" fill="#371c16" opacity=".68"/>
<path d="M188 42q-13 43 5 63l31 22q10 7 15-1l3-26q-2-12-10-9l-6 12-16-17-7-46Z" fill="#f0be8b" stroke="#713724"/>
<path d="M227 107l-8 11m13-9-6 13m10-9-4 12" stroke="#9a5536" fill="none"/>
</g>
<path d="M150 41q30 5 60 0v9q-30 6-60 0Z" fill="url(#clay)"/><ellipse cx="180" cy="41" rx="31" ry="5" fill="#55271e" stroke="#eeae76" stroke-width="3"/>
<path d="M187 54l-2-28 17-2 2 30" fill="#efbe90"/>
<path d="M183 32l-4-20 23-3 4 21" fill="#88a299"/>
<g id="paddle" transform="rotate(13 273 162)"><path d="M264 86q9-4 20 0v64l-6 6v37h-9v-37l-5-6Z" fill="url(#disk)" stroke="#ffdaa6"/><path d="M270 90v54m6-54v49" stroke="#876043" fill="none"/></g>
<g fill="#fbf1d7" font-size="13"><text x="4" y="74">内側を支える</text><text x="274" y="65">外から叩く</text><text x="180" y="304" text-anchor="middle" id="power" fill="#ffdf98"></text></g>
<path d="M6 81H88L214 112M345 71H306L291 99" fill="none" stroke="#ffedcc" stroke-width=".9"/><circle cx="214" cy="112" r="2.7" fill="#ffedcc"/>
</svg>
<div class="ctrl"><div class="woodtop"><span>ろくろを回す力</span><button id="hit">もう一度叩く ↺</button></div>
<div class="switch"><button id="kick">足で蹴る</button><button id="elec">電気で回す</button></div>
<div id="result" aria-live="polite"></div></div></section>
<section class="read"><small>沖縄の酒甕（さけがめ）づくり</small><h1>ろくろを替えると、<br>手の仕事も変わる？</h1>
<p>沖縄の陶工、新垣栄用が作るのは、泡盛を入れる大きな甕。ろくろの回し方を切り替えて、甕の内側と外側に注目してみてください。</p>
<details><summary>手と木の板は、何をしている？</summary><p>ひも状の粘土を巻きながら積み上げます。内側を手で支え、外側から「タタキ」と呼ぶ木の板で叩いて、形を整えます。これが叩きろくろ成形です。</p></details>
<details><summary>なぜ電動に替えたの？</summary><p>酒造会社から古酒を入れる甕の注文が相次ぎました。一定の品質で数多く作る必要があり、新垣は足で蹴るろくろから電動に切り替えました。</p><small>書籍の取材記事に基づく要約</small></details>
<details><summary>ここから読み取れるこだわり</summary><p>ろくろを回すことと、土に触れて形を決めること。二つを分けて見ると、注文に応えながら、手で形を整える方法を続けたことが見えてきます。</p><small>研究者の解釈です。叩く工程を残した動機までは確認できません。</small></details>
<details><summary>出典と模式図について</summary><p>『民藝のうつわをめぐる旅』22–23頁。新垣栄用の紹介記事。成形の手順と動力を替えた経緯は22頁を参照。</p><p>手と道具の関係を示すため、甕の一部を透かしています。機械の構造や叩く速さ、当時の工房を再現したものではありません。</p></details>
<button class="go" id="other">何を変え、何を守るか？　見比べる →</button></section></div>`
el('#leave').onclick=()=>panel.close()
el('#other').onclick=()=>show('q4')
function resizePot(){
const wide=panel.classList.toggle('wide')
el('#size').setAttribute('aria-expanded',wide)
el('#size').textContent=wide?'↙　詳細に戻る':'⛶　大きく見る'
panel.scrollTop=0
}
el('#size').onclick=resizePot
panel.oncancel=e=>{if(panel.classList.contains('wide')){e.preventDefault();resizePot()}}
function hit(){
const a=el('#paddle')
if(matchMedia('(prefers-reduced-motion: reduce)').matches){a.style.transform=a.style.transform?"":"rotate(-13deg)";return}
a.animate([{transform:'rotate(13deg)'},{transform:'rotate(-13deg)',offset:.4},{transform:'rotate(13deg)'}],{duration:720,easing:'ease-in-out',iterations:2})
}
function setPower(on,play=true){
motor=on
el('#drive').classList.toggle('on',on)
el('#kick').setAttribute('aria-pressed',!on)
el('#elec').setAttribute('aria-pressed',on)
el('#power').textContent=on?'電動ろくろ':'蹴りろくろ'
el('#result').textContent=on?'電気で回しても、手で支え、板で叩く。':'足で回し、手で支え、板で叩く。'
if(play)hit()
}
el('#hit').onclick=hit;el('#kick').onclick=()=>setPower(false);el('#elec').onclick=()=>setPower(true);setPower(motor,false)
}
