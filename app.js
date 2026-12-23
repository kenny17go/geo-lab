'use strict'
const $=id=>document.getElementById(id),canvas=$('atlas'),ctx=canvas.getContext('2d'),pic=new Image(),panel=$('panel')
const cats=['山脈','河川','山峰','地形','海陸','離島','湖庫','縣市'], modes=['看位置猜名稱','看名稱找位置','輸入地名','綜合挑戰']
const byCat=c=>bank.filter(p=>p.cat===c),shuffle=a=>{
 a=[...a]
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
let record={scores:{},wrong:[],history:[]}
try{record=JSON.parse(localStorage.geoLab1)||record}catch{}
function save(){try{localStorage.geoLab1=JSON.stringify(record)}catch{$('offline').textContent='未存檔'}}
let group='山脈',mode=0,count=10,study=false,explore=false,selected=null,deck=[],i=0,score=0,q,choices=[],kind,answered=false,miss=null,submitted='',review=false
let w,h,cx,cy,s,base
const counties=byCat('縣市')
const hit=document.createElement('canvas').getContext('2d')
const colors=['#f4ba64','#71ccb5','#c79fe8','#f5a69c','#78c5ef','#ed9481','#b9dc76','#f4a761','#87cbd5','#bc9be4','#f3c973','#80cfb4','#d4df72','#ec9686','#96c8ed','#a7db83','#b69de7','#8acbea','#f0bd69','#e9a4bb','#79d4be','#ebaa70']
for(const p of counties)p.area=new Path2D(areas[p.name])
function countyAt(x,y){
 return counties.find(p=>hit.isPointInPath(p.area,x,y,'evenodd'))
}
function drawCounties(items,focus){
 ctx.save()
 ctx.translate(X(0),Y(0));ctx.scale(s,s)
 for(const p of [...counties].sort((a,b)=>Number(a===focus)-Number(b===focus))){
  const active=p===focus||p===miss
  ctx.fillStyle=p===miss?'#cc3940':p===focus?(q&&answered?'#027569':'#ff721e'):q?(items.includes(p)?'#55bac3':'#ebeee9'):colors[counties.indexOf(p)]
  ctx.globalAlpha=active?1:.82
  ctx.fill(p.area,'evenodd')
  ctx.globalAlpha=1
  ctx.strokeStyle=active?'#632d18':'#234953'
  ctx.lineWidth=(active?2:.8)/s
  ctx.stroke(p.area)
 }
 ctx.restore()
 if(!q&&!explore)overview(items)
 if(q&&kind===1&&!answered)items.forEach((p,j)=>{
  ctx.fillStyle='#073641';ctx.textAlign='center';ctx.strokeStyle='white';ctx.lineWidth=3
  ctx.strokeText('ABCD'[j],X(p.x),Y(p.y)+4);ctx.fillText('ABCD'[j],X(p.x),Y(p.y)+4)
 })
 if(focus&&(q?answered:explore))tag(focus,focus.name)
}
function visible(){
 if(q?.area&&kind===1&&answered)return counties
 if(!q)return study?byCat(group):byCat(group==='全部'?'山脈':group)
 return kind===1?[...choices]:[q]
}
function fitMap(){
 const pts=visible(),all=pts.some(p=>p.x<590||p.y<405||p.y>1870)
 cx=all?808:1039;cy=all?1024:1133
 base=Math.min((w-26)/(all?1650:939),(h-32)/(all?2050:1510))
 if(!q){
  const margin=w<355?66:w<480?74:92
  const xs=pts.map(p=>p.x)
  base=Math.min(base,(w-margin*2)/(Math.max(...xs)-Math.min(...xs)))
  cx=Math.max(Math.max(...xs)-(w/2-margin)/base,Math.min(cx,Math.min(...xs)+(w/2-margin)/base))
 }
 s=base
 draw()
}
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 let ratio=Math.min(devicePixelRatio,3)
 canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);fitMap()
}
const X=x=>w/2+(x-cx)*s,Y=y=>h/2+(y-cy)*s
function path(p){
 ctx.beginPath()
 for(let l of p.lines){ctx.moveTo(X(l[0][0]),Y(l[0][1]));for(let [x,y] of l)ctx.lineTo(X(x),Y(y))}
}
function dot(p,color,r,t=''){
 let x=X(p.x),y=Y(p.y)
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
 if(t){ctx.fillStyle='white';ctx.textAlign='center';ctx.fillText(t,x,y+5)}
}
function tag(p,t){
 const width=ctx.measureText(t).width+14
 let x=X(p.x),y=Y(p.y)
 if(x<0||x>w||y<0||y>h)return
 let left=Math.min(w-width-2,Math.max(2,x+(x>w/2?-width-14:14)))
 ctx.fillStyle='#063e43ec';ctx.beginPath();ctx.roundRect(left,y-12,width,24,6);ctx.fill()
 ctx.fillStyle='white';ctx.textAlign='left';ctx.fillText(t,left+7,y+5)
}
let labels=[]
function overview(items){
 const font=items.length>=29&&h<503?12:w<355?12:w<480?13:15
 ctx.font='bold '+font+'px system-ui'
 const points=items.filter(p=>X(p.x)>=0&&X(p.x)<=w&&Y(p.y)>=0&&Y(p.y)<=h).sort((a,b)=>a.x-b.x)
 const split=Math.ceil(points.length/2)
 const top=39,bottom=h-59
 for(let side of [0,1]){
  let list=points.slice(side?split:0,side?points.length:split).sort((a,b)=>a.y-b.y)
  const gap=Math.min(font+14,(bottom-top)/Math.max(1,list.length-1))
  let prev=top-gap
  list.forEach((p,j)=>{
   const y=Math.max(prev+gap,Math.min(bottom-(list.length-1-j)*gap,Y(p.y)))
   prev=y
   const width=Math.ceil(ctx.measureText(p.name).width)+12
   const left=side?w-width-5:5
   labels.push({p,left,y,width,height:Math.min(gap-2,font+10),side})
  })
 }
 for(let {p,left,y,width,side} of labels){
  ctx.beginPath();ctx.moveTo(X(p.x),Y(p.y));ctx.lineTo(side?left:left+width,y)
  ctx.lineWidth=3;ctx.strokeStyle='#ffffffcc';ctx.stroke()
  ctx.lineWidth=1.2;ctx.strokeStyle=p===selected?'#aa3807':'#174e56';ctx.stroke()
 }
 for(let {p,left,y,width,height} of labels){
  const color=p===selected?'#ad410f':p.lines?'#07557b':'#074843'
  if(!p.area)dot(p,color,p===selected?6:4)
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(left,y-height/2,width,height,5);ctx.fill()
  ctx.fillStyle='white';ctx.textAlign='center';ctx.fillText(p.name,left+width/2,y+font*.36)
 }
}
function draw(){
 labels=[]
 if(!w)return
 cx=Math.max(0,Math.min(1792,cx));cy=Math.max(0,Math.min(2048,cy))
 ctx.fillStyle='#c5e3e7';ctx.fillRect(0,0,w,h)
 if(pic.naturalWidth)ctx.drawImage(pic,X(0),Y(0),1792*s,2048*s)
 ctx.font='bold 13px system-ui';ctx.lineJoin=ctx.lineCap='round'
 let items=visible(),focus=q?(answered||kind!==1?q:null):selected
 if(items[0]?.area)drawCounties(items,focus)
 else {
 for(let p of items){
  if(p===focus||p===miss)continue
  if(p.lines){path(p);ctx.strokeStyle='#086da6';ctx.lineWidth=2;ctx.stroke()}
  if(q&&kind===1)dot(p,'#063e43',13,'ABCD'[choices.indexOf(p)])
  else if(!p.lines||(!q&&study&&explore))dot(p,'#075856',6)
 }
 for(let p of [miss,focus]){
  if(!p)continue
  let color=p===miss?'#ad4334':answered?'#036346':'#ce4e13'
  if(p.lines){path(p);ctx.lineWidth=6;ctx.strokeStyle='#fff9';ctx.stroke();ctx.lineWidth=3.5;ctx.strokeStyle=color;ctx.stroke()}
  dot(p,color,12,p===miss?'×':q&&!answered?'?':'✓')
  if((q&&answered&&p!==miss)||(!q&&study&&explore))tag(p,p.name)
 }
 if(!q&&!(study&&explore))overview(items)
 }
 $('scale').textContent='約 '+Math.round(80/s*.28)+' km / 80 px'
}
function zoom(f,x=w/2,y=h/2){
 const before=s;s=Math.max(base,Math.min(18,base*120,s*f))
 cx+=(x-w/2)*(1/before-1/s);cy+=(y-h/2)*(1/before-1/s);draw()
}
$('plus').onclick=()=>zoom(1.6);$('minus').onclick=()=>zoom(.625);$('fit').onclick=fitMap
canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.3:1/1.3,e.offsetX,e.offsetY)}
let fingers=new Map(),moved=false
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,[e.offsetX,e.offsetY]);moved=fingers.size>1
}
canvas.onpointermove=e=>{
 const a=fingers.get(e.pointerId);if(!a)return
 const x=e.offsetX,y=e.offsetY,dx=x-a[0],dy=y-a[1]
 if(!moved&&Math.hypot(dx,dy)<5)return
 moved=true
 if(fingers.size===1){cx-=dx/s;cy-=dy/s;draw()}
 else{
 const b=[...fingers.values()].find(v=>v!==a)
 zoom(Math.hypot(x-b[0],y-b[1])/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),(x+b[0])/2,(y+b[1])/2)
 }
 fingers.set(e.pointerId,[x,y])
}
canvas.onpointercancel=e=>{fingers.delete(e.pointerId);moved=true}
canvas.onpointerup=e=>{
 fingers.delete(e.pointerId)
 if(moved||answered||q&&kind!==1)return
 let x=e.offsetX,y=e.offsetY,items=visible()
 const label=labels.find(l=>x>=l.left&&x<=l.left+l.width&&Math.abs(y-l.y)<=l.height/2+1)
 if(label){selected=label.p;group=selected.cat;study=true;menu(false);return}
 if(items[0]?.area){
  const p=countyAt(cx+(x-w/2)/s,cy+(y-h/2)/s)
  if(!p)return
  if(q){answer(p)}
  else{study=true;selected=selected===p?null:p;menu(false)}
  return
 }
 function dist(p){return Math.hypot(X(p.x)-x,Y(p.y)-y)}
 let found=items.sort((a,b)=>dist(a)-dist(b))[0]
 if(dist(found)>19){
 ctx.lineWidth=22
 const near=items.filter(p=>{if(!p.lines)return false;path(p);return ctx.isPointInStroke(x*ctx.getTransform().a,y*ctx.getTransform().d)})
 if(near.length!==1)return
 found=near[0]
 }
 if(q)answer(found)
 else{if(group==='全部')group=found.cat;selected=study&&explore&&selected===found?null:found;study=true;menu(false)}
}
function note(p){
 return p.lines?'藍線為簡化河段，圓點為選答標記。':p.cat==='縣市'?'點選行政區內部，小島可放大辨識。':p.cat==='河川'?'此河以代表河段或河口的圓點標示。':p.cat==='山脈'||p.cat==='地形'?'以代表點辨識，並未標示完整範圍。':'以地理位置附近的圓點辨識。'
}
const options=(arr,value)=>arr.map(v=>'<option '+(v===value?'selected':'')+'>'+v+'</option>').join('')
function menu(reset=true){
 document.body.classList.toggle('reading',study)
 document.body.classList.toggle('waterways',group==='河川')
 document.body.classList.toggle('dense',group==='河川'||group==='縣市')
 q=null;miss=null;answered=false;document.body.classList.remove('play')
 const pool=group==='全部'?bank:byCat(group)
 panel.innerHTML='<small>TAIWAN　/　地圖練習</small><h1>臺灣地形探索</h1>'+
 '<div class="row"><select aria-label="選擇分類" id="group">'+options(study?cats:['全部',...cats],group)+'</select><button id="study">'+(study?'返回測驗':'地圖學習')+'</button></div>'+
 (study?'<div class="grid switcher">'+['全圖學習','點選探索'].map((title,j)=>'<button data-view="'+j+'" aria-pressed="'+(explore===!!j)+'" class="'+(explore===!!j?'on':'')+'">'+title+'</button>').join('')+'</div><div class="categories">'+cats.map(c=>'<button data-cat="'+c+'" class="'+(group===c?'on':'')+'">'+c+'</button>').join('')+'</div><p class="soft">'+group+' · 共 '+pool.length+' 個地名<br>'+ (selected?selected.name+'　'+note(selected):explore?'點區域、圓點或河道看名稱，再點一次隱藏。':'全圖顯示所有名稱，點標籤可醒目標示。')+'</p>'+(selected?'<button class="primary" id="locate">放大看位置</button>':''):
 '<label>測驗方式 · '+pool.length+' 個地名</label><div class="grid">'+modes.map((m,j)=>'<button data-mode="'+j+'" class="'+(mode===j?'on':'')+'">'+m+'</button>').join('')+'</div><label>每回題數</label><select id="count">'+options([5,10,20,'全部'],count)+'</select><button class="primary" id="start">開始測驗　→</button><button id="review" '+(record.wrong.length?'':'disabled')+'>錯題重練 · '+record.wrong.length+'</button>')
 $('group').onchange=e=>{group=e.target.value;selected=null;menu()}
 $('study').onclick=()=>{study=!study;if(group==='全部')group='山脈';selected=null;menu()}
 if(study){
 panel.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
  const nextView=b.dataset.view==='1'
  if(nextView===explore)return
  explore=nextView;selected=null;menu(false)
 })
 panel.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{group=b.dataset.cat;selected=null;menu()})
 if(!explore){
  panel.insertAdjacentHTML('beforeend','<select aria-label="快速定位地名" id="jump"><option value="">快速定位地名</option>'+pool.map((p,j)=>'<option value="'+j+'">'+p.name+'</option>').join('')+'</select>')
  $('jump').onchange=e=>{if(e.target.value==='')return;selected=pool[+e.target.value];menu(false);$('locate').click();canvas.scrollIntoView({block:'nearest'})}
 }
 if(selected) $('locate').onclick=()=>{cx=selected.x;cy=selected.y;s=base*(selected.lines?2:selected.area?3:4);draw()}
 }else{
 panel.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=+b.dataset.mode;menu(false)})
 $('count').onchange=e=>count=+e.target.value||'全部'
 $('start').onclick=()=>start(pool,false)
 $('review').onclick=()=>start(bank.filter(p=>record.wrong.includes(p.name)),true)
 }
 if(reset)fitMap();else draw()
}
function start(pool,retry){
 review=retry;deck=shuffle(pool).slice(0,count==='全部'?pool.length:count);score=i=0;next()
}
function next(){
 q=deck[i];kind=mode===3?i%3:mode;answered=false;miss=null;submitted=''
 let set=[q],others=shuffle(byCat(q.cat).filter(p=>p!==q))
 for(let d of [160,75,0])for(let p of others)if(set.length<4&&!set.includes(p)&&set.every(b=>Math.hypot(p.x-b.x,p.y-b.y)>d))set.push(p)
 choices=shuffle(set);document.body.classList.remove('dense','reading');document.body.classList.add('play')
 fitMap();question();window.scrollTo(0,0)
}
function question(){
 panel.innerHTML='<div class="row"><small>'+q.cat+'　'+(i+1)+' / '+deck.length+'　答對 '+score+'</small><button id="exit">結束</button></div><progress max="'+deck.length+'" value="'+(i+Number(answered))+'"></progress><h2>'+(kind===1?'找出「'+q.name+'」':kind===2?'請輸入標記的地名':'標記的是哪個地名？')+'</h2>'+
 (answered?'<div role="status" class="'+(submitted?'bad':'good')+'">'+(submitted?'再記一次，答案是 ':'答對了！')+'<b>'+q.name+'</b><div id="reply"></div></div><button class="primary" id="next">'+(i+1===deck.length?'查看成績':'下一題　→')+'</button>':
 kind===2?'<form class="row" id="entry"><input required maxlength="30" aria-label="輸入地名" autocomplete="off" placeholder="臺、台皆可"><button class="on">送出</button></form><button id="skip">看答案</button>':
 '<div class="grid">'+choices.map((p,j)=>'<button data-choice="'+j+'">'+(kind===1?'ABCD'[j]:p.name)+'</button>').join('')+'</div>')+
 '<small>'+(kind===1&&!answered?'點地圖或選代號。':'')+note(q)+'</small>'
 $('exit').onclick=()=>{if(answered&&i===deck.length-1)return finish();if(confirm('結束本回？已答題目會保留在分類統計。'))menu()}
 if(answered){
 $('reply').textContent=submitted?'你的答案　'+submitted:''
 // Advance only once for each response.
 $('next').onclick=()=>{i++;if(i===deck.length)finish();else next()}
 }else if(kind===2){
 $('entry').onsubmit=e=>{e.preventDefault();answer(null,e.target.elements[0].value.trim())}
 $('skip').onclick=()=>answer(null,'未作答')
 }else panel.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>answer(choices[+b.dataset.choice]))
}
function answer(p,t=''){
 if(answered)return
 answered=true
 const norm=v=>v.replace(/台/g,'臺').replace(/\s/g,'').replace(/^琉球嶼$/,'小琉球').replace(/^玉山主峰$/,'玉山').replace(/^雪山主峰$/,'雪山').replace(/^合歡山$/,'合歡山主峰').replace(/^烏溪$|^大肚溪$/,'烏溪')
 let ok=p?p===q:norm(t)===norm(q.name)
 const stat=record.scores[q.cat]??=[0,0];stat[1]++
 record.wrong=record.wrong.filter(v=>v!==q.name)
 if(ok){score++;stat[0]++}else{miss=p;submitted=p?p.name:t||'空白';record.wrong.push(q.name)}
 save();question();fitMap()
}
function finish(){
 record.history.unshift([new Date().toLocaleDateString('zh-TW'),review?'錯題':group,score,deck.length]);record.history.length=Math.min(record.history.length,30);save()
 panel.innerHTML='<small>本回完成</small><h1>'+score+' / '+deck.length+' 題正確</h1><p>'+deck.filter(p=>record.wrong.includes(p.name)).map(p=>p.name).join('、')+'</p><button class="primary" id="back">回到首頁</button><button id="again">再練一次</button>'
 $('back').onclick=()=>menu();$('again').onclick=()=>start(deck,review)
}
function show(html){$('info').innerHTML=html;$('sheet').showModal()}
$('stats').onclick=()=>show('<h2>分類答對率</h2>'+cats.map(c=>{let [a,b]=record.scores[c]||[0,0];return c+'　'+(b?Math.round(100*a/b)+'%　'+a+' / '+b:'尚未練習')+'<br>'}).join('')+'<hr>待複習　'+(record.wrong.join('、')||'目前沒有錯題')+'<hr>最近 30 回<br>'+record.history.map(([d,c,a,b])=>d+'　'+c+'　'+a+'/'+b).join('<br>'))
$('about').onclick=()=>show('<h2>臺灣圖誌</h2>GeoLab V1.3 · '+bank.length+' 個地名<p>雙指縮放或拖曳。相鄰位置請放大後再點選。題數超過分類時採全部。綜合挑戰依序輪替三種題型。錯題答對後移除，紀錄只存在本機。</p><p>縣市採用<a href="https://github.com/kiang/taiwan_basecode/blob/master/county/topo/20200820.json">2020 年縣市界簡化圖</a>，限底圖範圍。新增河川以河口或沿岸代表點標示，並未繪製全河道。山脈、地形等為人工整理的代表點，未逐點測量。河道取自經濟部水利署 <a href="https://data.gov.tw/dataset/25780">河川支流</a>、<a href="https://data.gov.tw/dataset/25781">河川河道</a>，依<a href="https://data.gov.tw/license">政府資料開放授權條款第 1 版</a>簡化。舊圖資可能缺段，僅供學習。</p><p>分層設色與陰影依 <a href="https://registry.opendata.aws/terrain-tiles/">Mapzen Terrain Tiles</a> 製作。© Mapzen contributors · SRTM, GMTED, ETOPO1 等。<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">完整來源及授權</a></p>')
pic.onload=draw;pic.src='tw.webp'
new ResizeObserver(resize).observe(canvas);resize();menu()
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('offline').textContent='V1.3 · 可離線').catch(()=>$('offline').textContent='未快取')
