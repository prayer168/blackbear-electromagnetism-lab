const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)]
const tabs=all('nav button')
function select(i){
 tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);all('article')[j].hidden=j!==i})
 if(i!==1 && state.on){state.on=false;render()}
 $('lab').scrollIntoView()
}
tabs.forEach((b,i)=>b.onclick=()=>select(i))

let slide=1
function display(n){
 slide=Math.min(19,Math.max(1,n))
 $('screen').src='slides/'+slide+'.jpg'
 $('screen').alt='電磁作用簡報第 '+slide+' 頁'
 $('page').textContent=slide+' / 19'
 $('prev').disabled=slide===1
 $('next').disabled=slide===19
}
all('[data-slide]').forEach(b=>b.onclick=()=>{display(+b.dataset.slide);$('viewer').showModal()})
$('prev').onclick=()=>display(slide-1)
$('next').onclick=()=>display(slide+1)
$('close').onclick=()=>$('viewer').close()
$('viewer').onkeydown=e=>{if(e.key==='ArrowRight') display(slide+1);if(e.key==='ArrowLeft')display(slide-1)}
let right=false,on=false,load=false
function crane(){
 $('lift').style.transform='translateX('+(right?280:0)+'px)'
 $('steel').style.transform='translate('+(load?280:0)+'px,'+(on&&load===right?-39:0)+'px)'
 $('switch').textContent=on?'斷電':'通電'
 $('move').textContent=right?'往左移':'往右移'
 $('tip').textContent=!on&&load?'搬運成功！通電吸起，斷電釋放。':load!==right?'吊盤下方沒有鐵條，先移回去。':on?right?'到達回收區，怎麼放下鐵條？':'吸住了！保持通電，試著往右移。':'吊盤在左邊，現在是斷電狀態。'
}
$('switch').onclick=()=>{on=!on;crane()}
$('move').onclick=()=>{if(on&&right===load)load=!load;right=!right;crane()}
$('again').onclick=()=>{right=on=load=false;crane()}
function quiz(){
 $('quiz').replaceChildren();const answers=new Map()
 const qs=[['空心線圈通電，但沒有吸起迴紋針。代表什麼？','沒有磁場','有磁場，吸力可能不足',1,'通電線圈會產生磁場，吸起物體還需要足夠的力。'],['比較圈數時，哪種設計公平？','只改圈數','圈數、棒材一起改',0,'固定棒材、電源設定、繞線區長度與測法。'],['導線沿南北放置，保持電流方向不變，從磁針正上方換到正下方會怎樣？','偏轉換邊','偏轉不變',0,'磁針位於導線的另一側，導線磁場方向也反過來。'],['遠離磁鐵和電器，轉動指北針外殼並等磁針靜止，N 端大致朝哪裡？','外殼的 N 字','地磁指示的北方',1,'磁針受地球磁場影響，能自由轉動。'],['線圈繞向不變，反接後重新通電，哪個說法合理？','兩端磁極對調','一定放下鐵件',0,'電磁鐵換極，仍可吸住鐵件。'],['想控制吊盤放下鐵件，應該怎麼做？','多繞幾圈','斷電',1,'斷電使電磁鐵的磁性減弱。']]
 function score(){$('score').textContent='已答 '+answers.size+' / '+qs.length+'　答對 '+[...answers.values()].filter(Boolean).length+' 題'}
 qs.forEach(([q,a,b,key,msg],i)=>{
 const s=document.createElement('section');s.innerHTML='<b>'+(i+1)+'　'+q+'</b><br><button>'+a+'</button><button>'+b+'</button><div role="status"></div>'
 $('quiz').append(s)
 const buttons=[...s.querySelectorAll('button')]
 buttons.forEach((btn,j)=>btn.onclick=()=>{
 buttons.forEach(x=>x.setAttribute('aria-pressed',x===btn))
 answers.set(i,j===key);score();s.lastChild.textContent=(j===key?'答對了！':'再想想。')+msg
 })
 });score()
}
quiz();$('retry').onclick=quiz
$('reset').onclick=()=>{if(confirm('清除本次實測、作答與操作紀錄？')){
 location.reload()
}}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function paint(id,svg,insert=false,wind=false){
 const el=$(id),old={}
 const moving='[data-key],[data-clip]'
 const key=n=>n.dataset.key??n.dataset.clip
 const previous=el.querySelector('.paperclip')
 const tray=el.querySelector('.tray')
 const height=tray?new DOMMatrix(getComputedStyle(tray).transform).f:0
 const lift=previous&&previous.transform.baseVal[0].matrix.f>260
 el.querySelectorAll(moving).forEach(n=>old[key(n)]=new DOMMatrix(getComputedStyle(n).transform))
 el.innerHTML=svg
 if(reduced()){el.querySelectorAll('.sand').forEach(n=>n.remove());return}
 const pickup=lift&&el.querySelector('.paperclip')?.transform.baseVal[0].matrix.f<261
 const translate=y=>'translateY('+y+'px)'
 if(pickup)el.querySelector('.tray')?.animate([height,-80,0].map((y,i)=>({transform:translate(y),offset:[0,.62,1][i]})),{duration:780})
 else if(height)el.querySelector('.tray')?.animate([{transform:translate(height)},{transform:translate(0)}],{duration:390,easing:'cubic-bezier(.33,0,.67,.34)'})
 el.querySelectorAll(moving).forEach(node=>{
 const from=old[key(node)],to=node.transform.baseVal[0].matrix
 if(!from)return
 if(node.dataset.key){
  if(Math.abs(from.b-to.b)>.000001)node.animate([{transform:from.toString()},{transform:'rotate('+node.dataset.angle+'deg)'}],{duration:800,easing:'cubic-bezier(.25,1.35,.45,1)'})
  return
 }
 const i=Number(node.dataset.clip),row=Math.floor(i/6),y=to.f
 const frame=(v,offset)=>({transform:'translate('+to.e+'px,'+v+'px)',offset})
 if(pickup&&from.f>260){
  const contact=197+25*row
  node.animate([frame(from.f,0),frame(contact,.62),frame(y,1)],{duration:780})
 }else if(Math.abs(from.f-y)>.01){
  const drop=y>from.f
  node.animate([frame(from.f,0),frame(y,1)],{duration:drop?390:460,easing:drop?'cubic-bezier(.33,0,.67,.34)':'ease-out'})
 }
 })
 el.querySelectorAll('.sand').forEach(n=>n.animate([0,-8,8,-8,8,0].map(v=>({transform:translate(v),composite:'add'})),{duration:950}).onfinish=()=>n.remove())
 if(insert)el.querySelector('.rod')?.animate([{transform:'translateX(640px)'},{transform:'none'}],{duration:650,easing:'ease-out'})
 if(wind){
  const turns=el.querySelectorAll('.turn'),backs=el.querySelectorAll('.rear'),dt=1300/(2*turns.length)
  turns.forEach((t,i)=>[t,backs[i]].forEach((p,j)=>p.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:dt,delay:(2*i+j)*dt,fill:'backwards'})))
  el.querySelectorAll('.exitWire').forEach(p=>p.animate([{opacity:0},{opacity:1}],{delay:1300,duration:80,fill:'backwards'}))
 }
}
function choices(label,k,vs,v,lock=false){
 return '<fieldset><legend>'+label+'</legend>'+vs.map(([x,t])=>'<button data-k="'+k+'" data-v="'+x+'" aria-pressed="'+(v===x)+'" '+(lock?'disabled':'')+'>'+t+'</button>').join('')+'</fieldset>'
}
function keep(id,html){
 const el=$(id),a=el.contains(document.activeElement)?document.activeElement:null
 el.innerHTML=html
 if(a){const target=a.id?$(a.id):el.querySelector('[data-k="'+a.dataset.k+'"][data-v="'+a.dataset.v+'"]');target?.focus({preventScroll:true})}
}
const indexed=a=>a.map((x,i)=>[i,x])
let floating=false
const geo={turn:0,magnet:0,side:1,distance:165}
function geography(){
 keep('geoCtrl',choices('哪一極靠近磁針？','magnet',[[0,'移開'],[1,'N 極'],[-1,'S 極']],geo.magnet)+choices('從哪邊接近？','side',[[-1,'左側'],[1,'右側']],geo.side)+
 '<label>磁鐵距離　近至遠<input type="range" id="distance" min="152" max="214" value="'+geo.distance+'"></label><label>旋轉外殼　<output id="degrees">'+geo.turn+'°</output><input type="range" id="turn" min="-180" max="180" value="'+geo.turn+'"></label>')
 paint('earth',geoScene(geo))
}
$('geoCtrl').onclick=e=>{const {k,v}=e.target.dataset;if(k){geo[k]=+v;geography()}}
$('geoCtrl').oninput=e=>{geo[e.target.id]=+e.target.value;$('degrees').value=geo.turn+'°';paint('earth',geoScene(geo))}
geography()
function floatingMagnet(){
 paint('earth',board('漂浮磁鐵最後沿磁北與磁南排列',txt(400,37,'↑ 磁北')+group(400,223,circle(165,'#acd9d9','#468b8f',5)+circle(148,'#d1eeee','#fff',3)+circle(119,'#fff8e6','#79a8a9',3)+'<g id="floatBar" transform="rotate(90)">'+bar(0,0,1)+'</g>')+txt(400,426,'盤子能自由轉動，紅色 N 極最後指向磁北。',teal),455))
 if(!reduced())$('floatBar').animate([0,118,78,95,90].map((a,i)=>({transform:'rotate('+a+'deg)',offset:[0,.39,.67,.86,1][i]})),{duration:2600,easing:'ease-in-out'})
}
$('floatMag').onclick=()=>{
 floating=!floating;$('disturb').hidden=!floating;$('geoCtrl').hidden=floating
 $('earth').parentElement.parentElement.classList.toggle('water',floating)
 $('floatMag').textContent=floating?'切回指北針':'換成漂浮磁鐵'
 $('floatInfo').textContent=floating?'把條形磁鐵固定在浮盤上，遠離其他磁鐵。試著撥動它，再觀察停下來的方向。':''
 if(floating)floatingMagnet();else geography()
}
$('disturb').onclick=floatingMagnet
const topics=[
 ['通電導線','把導線移到磁針下方，紅端往哪裡偏？','先固定電流方向，只換上下位置。再固定位置，只改電流方向。','偏轉換邊','偏轉不變',4],
 ['組裝線圈','該怎麼讓電流通過線圈？','從吸管開始，沿同一方向繞線。試試看，少做哪一步會讓電路不通？','要磨除兩端的漆','不用磨漆',6],
 ['抽換棒材','哪一種棒材最容易吸起迴紋針？','固定 30 圈與 1 顆電池。先看未通電的情形，再通電比較。','木棒','鋁棒','鐵棒',7],
 ['雙針判極','反接通電後，甲端的磁極會怎麼變？','紅端是磁針 N 極。先觀察左右兩支磁針，再揭曉甲、乙的磁極。','磁極對調','維持原樣',8],
 ['電池比較','哪一組能吸起較多迴紋針？','固定 30 圈與鐵棒。比較一顆與兩顆串聯，再探索並聯。','1 顆','2 顆串聯','2 顆並聯',9],
 ['圈數比較','增加線圈圈數，吸附表現如何改變？','相同鐵棒、電源、線徑和繞線區長度。比較 30、60、90 圈。','增加','減少','差不多',10],
 ['自由探究','怎麼知道是哪個條件造成差異？','先選一組設定，通電並存下基準。斷電後只換一個條件再通電。','比較材質','比較圈數','比較電池',12],
 ['實驗報告','數據支持你的預測嗎？','先選資料來源，再選比較項目。保留零值和每次原始數據。',14]]
function initial(exp){
 return {exp,on:false,dir:1,core:exp===2||exp===3?0:3,n:30,pack:0,below:0,field:true,needles:exp===4||exp===7,clips:exp!==4,step:0,gap:65,zoom:false,reveal:false,guess:-1,baseline:null,compare:false}
}
let state=initial(1),results=[],message=''
const counts=[30,60,90],numbered=counts.map(x=>[x,x+' 圈'])
const steps=['繞上漆包線','磨除兩端絕緣漆','插入棒材','接上電源']
const fields=['core','n','pack','dir']
const config=s=>cores[s.core]+' · '+s.n+' 圈 · '+packs[s.pack]+' · '+(s.dir===1?'正接':'反接')
const toggle=(k,label,s)=>'<button data-k="'+k+'" aria-pressed="'+s[k]+'">'+label+'</button>'
const ctrl=(id,t,lock=false)=>'<button id="'+id+'" '+(lock?'disabled':'')+'>'+t+'</button>'
function experiments(){
 $('experiments').innerHTML=topics.map((t,i)=>'<button data-exp="'+(i+1)+'"><b>0'+(i+1)+'</b>'+t[0]+'</button>').join('')
 $('experiments').onclick=e=>{const b=e.target.closest('button');if(b)start(+b.dataset.exp)}
}
function start(exp,scroll=true){
 $('scene').replaceChildren()
 state=initial(exp);message=''
 all('[data-exp]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.exp===exp))
 const t=topics[exp-1]
 $('number').textContent='實驗 0'+exp+'　／　'+t[0]
 $('question').textContent=t[1];$('task').textContent=t[2]
 $('lesson').onclick=()=>{$('viewer').showModal();display(t.at(-1))}
 $('work').hidden=exp===8;$('notebook').hidden=exp!==8
 $('back').textContent=exp===1?'← 指北針':'← 上一項'
 $('forward').textContent=exp===8?'生活應用 →':'下一項 →'
 $('restart').hidden=exp===8
 if(exp===8)report();else render()
 logbook()
 if(scroll)$('lab').scrollIntoView()
}
$('enter').onclick=$('openLab').onclick=()=>select(1)
$('forward').onclick=()=>state.exp===8?select(2):start(state.exp+1)
$('back').onclick=()=>state.exp===1?select(0):start(state.exp-1)
$('restart').onclick=()=>start(state.exp)
function render(change=''){
 const s=state,e=s.exp,t=topics[e-1],m=model(s),assembly=e===2,ready=!assembly||s.step===4
 const pick=(label,k,a)=>choices(label,k,a,s[k],s.on)
 keep('prediction',choices('先預測', 'guess',indexed(t.slice(3,-1)),s.guess))
 let ui='',note='',legend=''
 if(e===1){
 ui=pick('電線位置','below',[[0,'上方'],[1,'下方']])+pick('磁針與導線的距離','gap',[[40,'近'],[65,'中'],[120,'遠']])
 note=s.on?'電流向'+(s.dir===1?'南':'北')+'，紅端向'+(s.dir*(s.below?-1:1)>0?'東':'西')+'偏。':'斷電，等紅端回到磁北。'
 legend='右圖從北往南看。⊗ 向紙內，⊙ 向紙外。圓線表示導線磁場，俯視圖的磁針受地磁與導線共同影響。'
 paint('scene',wireScene(s))
 }else{
 if(assembly){
 ui+='<p>組裝進度　'+s.step+' / 4</p>'
 if(s.step===0)ui+=pick('繞線圈數','n',numbered)
 if(s.step===2)ui+=pick('選擇要插入的棒材','core',indexed(cores).slice(1))
 if(!ready)ui+=ctrl('build',steps[s.step])
 }
 if(e===3||e===7)ui+=pick('棒材','core',indexed(cores))
 if(e===6||e===7)ui+=pick('線圈圈數','n',numbered)
 if(e===5||e===7)ui+=pick('電池組合','pack',indexed(packs))
 note=s.on?(e===4?(s.reveal?'甲為 '+(s.dir>0?'S':'N')+' 極，乙為 '+(s.dir>0?'N':'S')+' 極。':'哪一支磁針的紅端朝向鐵芯？'):'示例吸起 '+m.count+' 枚。'+(s.core===3?'電流反向時仍可吸鐵。':'線圈仍產生磁場，本例不足以吸起迴紋針。')):ready?'開關未閉合，沒有線圈電流。本模型略去殘磁。':'按步驟組裝，也可以試著提早通電。'

 if(s.on&&s.guess>=0&&e===3)note+=' 你原先選了'+t[3+s.guess]+'，換另外兩根試試看。'
 if(s.on&&e===5)note+=' 並聯不會讓電壓加倍，內阻也會影響電流。'
 if(s.baseline){
 const diff=fields.filter(k=>s[k]!==s.baseline[k])
 note+=' 基準為'+config(s.baseline)+'，吸起 '+model(s.baseline).count+' 枚。'+(diff.length>1?'同時改了多個條件，無法分辨影響。':diff.length?'只改一項，可以比較。':'設定相同。')
 }
 legend=s.zoom?'線圈放大圖。'+(s.needles?'下方同步顯示甲、乙兩端的磁針，紅端為 N 極。':'')+'切回全圖可看電源。':'俯視圖，磁北朝上。紅色針尖為 N 極。'
 legend+=(s.field&&s.on&&!(e===4&&!s.reveal)?'綠線表示磁場，內部由 S 至 N，外部由 N 至 S。':'')+(s.on&&!(e===4&&!s.reveal)?'黃箭頭表示電流，線圈上的箭頭標出近側方向。':'')
 if(e>=5)legend+=' 30 圈接 1 顆電池時，電流相對值設為 1。'
 if(e!==4&&ready&&!s.zoom)legend+=' 托盤共備 18 枚，接觸後分組示意吸起數，非實際運動軌跡。'
 paint('scene',coilScene(s),change==='core'||change==='insert',change==='n'||change==='wind')
 }
 if([1,4,7].includes(e))ui+=pick('接線方向','dir',[[1,'正接'],[-1,'反接']])
 ui+='<div class="switches">'+ctrl('power',s.on?'斷電':'通電')+(s.on?'先斷電再調整':'')+'</div>'
 if(e===4)ui+=ctrl('reveal',s.reveal?'隱藏磁極':'揭曉磁極',!s.on)
 if(ready&&(e!==4||s.reveal))ui+=toggle('field','磁場線',s)
 if(e!==1&&ready)ui+=toggle('zoom',s.zoom?'看全圖':'放大線圈',s)
 if(e===7)ui+=toggle('needles','指北針',s)+ctrl('base','存為基準',!s.on)
 if(e===6)ui+=toggle('compare','三組並列',s)
 if([3,5,6,7].includes(e))ui+=ctrl('save','記下示例',!s.on)
 keep('controls',ui)
 $('meter').innerHTML=e>=5?'<div><b>電流相對值　'+m.current.toFixed(2)+'</b><meter aria-label="電流相對值" max="1.67" value="'+m.current+'"></meter></div><div><b>示例吸附　'+m.count+' / 18 枚</b><meter aria-label="模擬吸附枚數" max="18" value="'+m.count+'"></meter></div>':''
 $('legend').textContent=legend
 $('feedback').textContent=message||note
 $('compare').innerHTML=s.compare?'<strong>相同電源下的比較　／　示例</strong><div class="tri">'+counts.map(n=>{const obj={...s,n};return '<div><svg viewBox="155 100 490 115">'+winding(n,false)+rod(3)+tube()+winding(n,true)+'</svg><b>'+n+' 圈</b><br>'+model(obj).count+' 枚</div>'}).join('')+'</div>':''
}
$('console').onclick=ev=>{
 const b=ev.target.closest('button');if(!b||b.disabled)return
 const s=state,{k,v}=b.dataset
 let change=k;message=''
 if(k){
 s[k]=v===undefined?!s[k]:+v
 if(k==='dir')s.reveal=false
 }else switch(b.id){
 case 'power':
 if(s.exp===2&&s.step<4){message=['尚未繞線，無法形成電路。','兩端絕緣漆阻擋電流，先磨除。','尚未接上電源。先選棒材完成本次任務。','線圈還沒接上電源。'][s.step];break}
 s.on=!s.on;s.reveal=false;break
 case 'build':
 if(s.step===2&&!s.core){message='請先選木棒、鋁棒或鐵棒。';break}
 s.step++;s.zoom=false;change=['','wind','','insert',''][s.step];break
 case 'base':s.baseline={...s,baseline:null};break
 case 'reveal':s.reveal=!s.reveal;break
 case 'save':saveSample();break
 }
 render(change)
}
function logbook(){
 const rows=results.filter(r=>r.exp===state.exp)
 $('log').innerHTML=rows.length?'<details open><summary>本次示例紀錄（'+rows.length+'）</summary>'+rows.map(r=>'<div>'+config(r)+'　'+model(r).count+' 枚</div>').join('')+ctrl('samples','看示例報告')+'</details>':''
}
function saveSample(){
 const s=state
 if(results.filter(r=>r.exp===s.exp&&config(r)===config(s)).length>=3){message='相同設定已有三次紀錄。請看報告或更換設定。';return}
 results.push({...s,baseline:null});message='已記錄 '+model(s).count+' 枚，請到實驗 8 查看示例報告。';logbook()
}
$('log').onclick=e=>{if(e.target.id==='samples'){mode=1;kind=state.exp;start(8)}}

let mode=0,kind=6,plot=0
const tables={},kinds=[[6,'圈數'],[3,'材質'],[5,'電池'],[7,'自由設定']]
const title=()=>kinds.find(a=>a[0]===kind)[1]
function conditions(){
 if(kind===7)return [...new Set(results.filter(r=>r.exp===7).map(config))]
 return {6:['30','60','90'],3:cores,5:packs}[kind]
}
function rowName(s){return {6:String(s.n),3:cores[s.core],5:packs[s.pack],7:config(s)}[s.exp]}
function currentTable(){
 const key=mode+'-'+kind
 return tables[key]??=( {total:'20',raw:{},texts:['','','']} )
}
function report(){
 const data=currentTable()
 const labels=conditions()
 const options=choices('資料來源','mode',indexed(['本組實測','模擬示例']),mode)
 +choices('比較項目','kind',mode?kinds:kinds.slice(0,3),kind)
 +(kind===6?choices('圖表','plot',indexed(['長條圖','關係圖']),plot):'')
 keep('options',options)
 $('instruction').textContent=(mode?'模擬示例，固定設定會重現相同結果。回到實驗 '+kind+' 通電後按「記下示例」。':'請輸入實測值。請勿把模擬值抄到此表。')+({6:' 固定鐵棒及電源設定。',3:' 固定 30 圈及 1 顆電池。',5:' 固定鐵棒和 30 圈。',7:' 各組條件可能不同，先檢查控制變因。'}[kind])
 $('variable').textContent=title()+(kind===6?'（圈）':'')
 $('total').value=mode?'18':data.total;$('total').disabled=!!mode
 $('entries').innerHTML=labels.map((label,i)=>{
 const values=mode?results.filter(r=>r.exp===kind&&rowName(r)===label).map(r=>model(r).count):data.raw[label]??[]
 return '<tr><th scope="row">'+label+'</th>'+repeat(3,j=>'<td><input inputmode="numeric" maxlength="4" aria-label="'+label+' 第 '+(j+1)+' 次" value="'+(values[j]??'')+'" '+(mode?'readonly':'')+'></td>')+'<td></td></tr>'
 }).join('')
 $('reason').innerHTML=['主張　你怎麼回答研究問題？','證據　哪些數值支持你的說法？','推理　結果穩定嗎？還有什麼限制？'].map((t,i)=>'<label>'+t+'<textarea rows="2"></textarea><span class="printout"></span></label>').join('')
 all('#reason textarea').forEach((a,i)=>{a.value=data.texts[i];a.nextSibling.textContent=a.value;a.oninput=()=>{a.nextSibling.textContent=data.texts[i]=a.value}})
 chart()
}
$('options').onclick=e=>{
 const {k,v}=e.target.dataset
 if(!k)return
 if(k==='mode'){mode=+v;if(!mode&&kind===7)kind=6}
 if(k==='kind')kind=+v
 if(k==='plot')plot=+v
 report()
}
function number(a,min,max){
 const ok=/^\d+$/.test(a.value)&&+a.value>=min&&+a.value<=max
 a.setAttribute('aria-invalid',!ok&&(min>0||!!a.value))
 return ok?+a.value:null
}
function chart(){
 const data=currentTable(),labels=conditions(),cap=number($('total'),1,9999)
 if(!mode)data.total=$('total').value
 let warn=false
 const vals=all('#entries tr').map((tr,i)=>{
 const cells=[...tr.querySelectorAll('input')]
 if(!mode)data.raw[labels[i]]=cells.map(a=>a.value.replace(/[^0-9]/g,'')===a.value?a.value:'')
 const v=cells.map(a=>number(a,0,cap??-1))
 const avg=v.includes(null)?null:v.reduce((x,y)=>x+y)/3
 if(avg!==null&&Math.max(...v)-Math.min(...v)>Math.max(2,avg*.5))warn=true
 tr.lastChild.textContent=avg===null?'':+avg.toFixed(2)
 return avg
 })
 const invalid=all('#notebook [aria-invalid=true]').length
 $('status').textContent=!cap?'備用量須是正整數。':invalid?'請輸入 0 到 '+cap+' 之間的整數。':!vals.length?'還沒有紀錄。':(warn?'有一組差距較大，請檢查排列和提起方式，保留原值。':'')+(vals.includes(null)?'填滿每組三筆後再比較。':'最高平均為 '+(+Math.max(...vals).toFixed(2))+' 枚。枚數只代表本裝置的吸附表現。')
 $('print').disabled=$('csv').disabled=!!invalid||!labels.length
 const top=Math.max(4,Math.ceil(Math.max(...vals)/4)*4)
 const axis=kind===6?'圈數（圈）':kind===7?'設定編號（依表格順序）':title()
 const x=i=>84+480*(i+.5)/labels.length,y=v=>264-214*v/top
 const line=kind===6&&plot
 let content=repeat(5,i=>pathD('M84 '+y(i*top/4)+'H564','#adc5bd',1.5)+txt(45,y(i*top/4)+7,i*top/4,ink,18))
 content+=pathD('M84 50V264H564')
 if(line)vals.forEach((v,i)=>{if(i&&v!==null&&vals[i-1]!==null)content+=pathD('M'+x(i-1)+' '+y(vals[i-1])+'L'+x(i)+' '+y(v),teal,4)})
 vals.forEach((v,i)=>{
 content+=txt(x(i),297,kind===7?i+1:labels[i],ink,kind===5?17:21)
 if(v===null)return
 const w=250/labels.length
 content+=(line?group(x(i),y(v),circle(7,teal)):box(x(i)-w/2,y(v),w,264-y(v),2,[teal,'#ce612a','#315d84','#94661f'][i%4]))+txt(x(i),y(v)-12,+v.toFixed(2))
 })
 if(kind===7&&labels.length>8){
  $('graph').textContent='設定超過八組，請以表格或 CSV 逐組比較，避免圖表標籤重疊。'
  return
 }
 $('graph').innerHTML='平均吸附的迴紋針數（枚）<svg viewBox="0 0 600 320" role="img" aria-label="平均值圖表，數值見表格">'+content+'</svg>'+axis+(line?'<br><small>連線只引導觀察趨勢，未測點沒有實測值。</small>':'')
}
$('entries').oninput=chart;$('total').oninput=chart
$('print').onclick=()=>window.print()
$('clear').onclick=()=>{
 if(!confirm('清除此表的數據與推理？'))return
 if(mode)results=results.filter(r=>r.exp!==kind)
 delete tables[mode+'-'+kind];report()
}
$('csv').onclick=()=>{
 const rows=[[mode?'模擬示例':'本組實測',title(), '備用枚數',$('total').value],[$('variable').textContent,'第1次（枚）','第2次（枚）','第3次（枚）','平均（枚）'],...all('#entries tr').map(r=>[r.firstChild.textContent,...[...r.querySelectorAll('input')].map(a=>a.value),r.lastChild.textContent]),...currentTable().texts.map((v,i)=>[['主張','證據','推理'][i],v])]
 const csv=rows.map(r=>r.map(x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.download=rows[0][0]+'-'+title()+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function machine(type,displayId){
 let dir=1,running=false
 const motor=type==='motor',flip=$(motor?'flipMotor':'flipTrain')
 function draw(){
 const on=running&&!reduced()
 const train=box(-109,-36,218,68,28,'#e88340')+box(-103,8,206,19,8,ink)+repeat(5,i=>box(-80+i*34,-24,27,23,6,'#e5f8f6'))+box(-78,30,156,12,4,'#bc492c')
 const rotor=group(400,112,`<g class="rotor" style="animation-direction:${dir>0?'normal':'reverse'};animation-play-state:${on?'running':'paused'}">${circle(82,'url(#iron)',ink,3)}${repeat(6,i=>`<g transform="rotate(${60*i})">${box(-14,-72,28,55,10,'url(#copper)')}</g>`)}${circle(21,'url(#al)',ink,3)}${circle(8,ink)}</g>`)
 $(displayId).innerHTML=board(motor?'直流馬達軸端轉向示意':'磁浮列車推進示意',motor?
 box(172,50,126,124,10,red)+txt(235,121,'N','white',38)+rotor+box(502,50,126,124,10,teal)+txt(565,121,'S','white',38)+txt(400,238,running?(dir>0?'順時針 ↻':'逆時針 ↺'):'靜止',teal,24):
 box(30,152,740,12,5,ink)+repeat(16,i=>box(40+i*45,168,39,24,6,'url(#copper)'))+group(400,94,'<g class="car" style="animation-direction:'+(dir>0?'normal':'reverse')+';animation-play-state:'+(on?'running':'paused')+'">'+train+'</g>')+txt(400,229,running?(dir>0?'行進方向 →':'← 行進方向'):'車站',teal,22),256)
 $(type).textContent=running?'停止':motor?'接通馬達':'啟動列車'
 flip.disabled=running;flip.textContent=(motor?'反接電源':'改變行進方向')+'（目前'+(motor?(dir>0?'正接':'反接'):(dir>0?'向右':'向左'))+'）'
 $(type+'Info').textContent=(motor?'端視示意。固定磁鐵，反接電源後轉向相反。':'推進示意。停止後改變軌道線圈激磁順序，再啟動。')+(reduced()?'已依裝置設定減少動畫。':'')
 }
 $(type).onclick=()=>{running=!running;draw()}
 flip.onclick=()=>{dir=-dir;draw()}
 draw()
}
machine('motor','wheel');machine('train','rail')
experiments();start(1,false)
