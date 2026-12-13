const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)]
const tabs=all('nav button')
function select(i){
 tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);all('article')[j].hidden=j!==i})
 $('lab').scrollIntoView()
}
tabs.forEach((b,i)=>b.onclick=()=>select(i))
all('.next').forEach((b,i)=>b.onclick=()=>{select(i+1);tabs[i+1].focus()})
let slide=1
function display(n){
 slide=Math.min(15,Math.max(1,n))
 $('screen').src='slides/'+slide+'.jpg'
 $('screen').alt='電磁作用簡報第 '+slide+' 頁'
 $('page').textContent=slide+' / 15'
 $('prev').disabled=slide===1
 $('next').disabled=slide===15
}
all('[data-slide]').forEach(b=>b.onclick=()=>{display(+b.dataset.slide);$('viewer').showModal()})
$('prev').onclick=()=>display(slide-1)
$('next').onclick=()=>display(slide+1)
$('close').onclick=()=>$('viewer').close()
$('viewer').onkeydown=e=>{if(e.key==='ArrowRight') display(slide+1);if(e.key==='ArrowLeft')display(slide-1)}
for(let i=0;i<60;i++) $('ticks').innerHTML+='<path stroke="#163846" stroke-width="2" transform="rotate('+6*i+')" d="M0 -138v'+(i%5?6:15)+'"/>'
for(let i=0;i<10;i++) $('coil').innerHTML+='<path transform="translate('+ (209+20*i)+' 0)" d="M0 199Q-8 197 -6 125Q-5 110 5 116L20 196"/>'
$('turn').oninput=()=>{$('angle').value=$('turn').value+'°';$('dial').style.transform='rotate('+$('turn').value+'deg)'}
function power(id){
 const box=$('power'+id),result=$('result'+id)
 const choices=['斷電','通電','反接通電'].map((t,i)=>{
 const b=document.createElement('button');b.textContent=t;box.append(b)
 b.onclick=()=>change(i);return b
 })
 function change(i){
 choices.forEach((b,j)=>{b.disabled=!!i&&!!j&&j!==i;b.setAttribute('aria-pressed',i===j)})
 if(id===1){
 $('wire').setAttribute('opacity',i?0.9:0.42)
 $('flow').textContent=['','↓','↑'][i]
 $('needle').style.transform='rotate('+[0,48,-48][i]+'deg)'
 result.textContent=['斷電時，紅端大致指向北方。','電流往南，紅端向東偏。先斷電才能換線。','電流往北，紅端向西偏。'][i]
 }else{
 $('pole').textContent=['','S','N'][i];$('poleB').textContent=['','N','S'][i]
 $('small').style.transform='rotate('+[0,90,-90][i]+'deg)'
 $('clips').style.transform=i?'translate(-37px,-48px)':'none'
 result.textContent=['斷電後磁性減弱，迴紋針落下。實物可能還有少量殘磁。','紅端朝 A，A 為 S 極。先斷電才能反接。','藍綠端朝 A，A 變成 N 極。仍能吸住迴紋針。'][i]
 }
 }
 change(0)
}
power(1);power(2)
const sets=[20,40].map((n,i)=>{
 const row=$('entries').insertRow()
 const fields=['圈數','第 1 次','第 2 次','第 3 次'].map((t,j)=>{
 const a=document.createElement('input')
 a.setAttribute('aria-label','線圈'+(i+1)+t);a.inputMode='numeric';a.maxLength=5
 a.defaultValue=j?'':n;row.insertCell().append(a);return a
 })
 return {fields,output:row.insertCell()}
})
function read(a,min,max=99999){
 const x=a.value,ok=/^[0-9]+$/.test(x)&&+x>=min&&+x<=max
 a.setAttribute('aria-invalid',!ok&&(x!==''||min>0))
 return ok?+x:null
}
function chart(){
 const max=read($('total'),1),coils=sets.map(s=>read(s.fields[0],1))
 const valid=max&&coils.every(Boolean)&&coils[0]!==coils[1]
 const values=sets.map(({fields,output})=>{
 const v=fields.slice(1).map(a=>read(a,0,max??-1))
 const avg=valid&&!v.includes(null)?v.reduce((a,b)=>a+b,0)/3:null
 output.textContent=avg===null?'':+avg.toFixed(2)
 return avg
 })
 const top=Math.max(4,Math.ceil(Math.max(...values)/4)*4)
 $('bars').innerHTML=Array.from({length:5},(_,i)=>'<i style="bottom:'+25*i+'%">'+top*i/4+'</i>').join('')+values.map((v,i)=>'<div class="bar" style="height:'+100*v/top+'%"><span>'+sets[i].output.textContent+'</span><b>'+(coils[i]??'')+'</b></div>').join('')
 $('status').textContent=!valid?'備用枚數和圈數請填正整數，兩種圈數須不同。':all('[aria-invalid=true]').length?'每次請輸入 0 到 '+max+' 之間的整數。':values.includes(null)?'請保留每一次實測值。':(values[0]===values[1]?'兩種圈數平均相同。':coils[+(values[1]>values[0])]+' 圈的平均較高。')+'枚數只代表這套裝置的吸附表現。'
}
$('records').oninput=chart
$('records').onreset=()=>setTimeout(chart,0)
chart()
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
 const qs=[['轉動指北針外殼後，磁針靜止時，N 端大致朝哪裡？','外殼的 N 字','地磁指示的北方',1,'磁針受地球磁場影響，能自由轉動。'],['反接後重新通電，哪個說法合理？','兩端磁極對調','一定放下鐵件',0,'電磁鐵換極，仍可吸住鐵件。'],['想控制吊盤放下鐵件，應該怎麼做？','多繞幾圈','斷電',1,'斷電使電磁鐵的磁性減弱。']]
 function score(){$('score').textContent='已答 '+answers.size+' / 3　答對 '+[...answers.values()].filter(Boolean).length+' 題'}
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
 $('records').reset();$('turn').value=0;$('turn').oninput()
 $('power1').firstChild.click();$('power2').firstChild.click();$('again').click();quiz();select(0)
}}
