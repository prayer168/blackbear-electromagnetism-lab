// 座標約定：紙面右為東，上為磁北，朝觀察者為正 z。
// 電源左端為正時，電流由甲流向乙，近側線段向下，右手定則得乙端為 N。
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const ink='#11394a',gold='#ffcb69',red='#dc482a',teal='#00786f'
const group=(x,y,body,attr='')=>`<g transform="translate(${x} ${y})" ${attr}>${body}</g>`
const pathD=(d,stroke=ink,w=2,attr='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${attr}/>`
const txt=(x,y,str,color=ink,size=20)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="middle" font-weight="bold">${str}</text>`
const circle=(r,c,s='none',w=1)=>`<circle r="${r}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const box=(x,y,w,h,r,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${extra}/>`
const arrow=(x,y,deg,c=gold,z=1)=>group(x,y,`<path d="M-10 -7L10 0L-10 7Z" fill="${c}" transform="rotate(${deg}) scale(${z})"/>`)
const colors={iron:['#344551','#9daeb9','#536878','#253945'],al:['#9baabd','#fff','#d6e2e9','#93a9b2'],wood:['#aa6230','#ffd493','#e5a961','#af6334'],glass:['#4ea3a699','#e7ffff55','#a2dcde22','#2c7f8d99'],copper:['#78371e','#ffbb71','#f08b44','#c55523','#ffbb70','#78290c'],brass:['#9a5a2c','#ffe6a4','#d39a49','#b56e27'],cell:['#172731','#516674','#193342','#0e202a']}
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(colors).map(([k,v])=>`<linearGradient id="${k}" x2="0" y2="1">${v.map((c,i)=>`<stop offset="${i/(v.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')}
 <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#bed1c8"/></pattern></defs></svg>`)
function board(label,body,h=480,view=''){
 return `<svg class="instrument" role="img" aria-label="${label}" viewBox="${view||'0 0 800 '+h}" xmlns="http://www.w3.org/2000/svg">

 ${box(0,0,800,h,0,'#eef4e9')}${box(0,0,800,h,0,'url(#grid)')}${body}</svg>`
}
function compass(x,y,r,angle,turn=0,key='main',labelX=0){
 return group(x,y,`<g transform="scale(${r/100})">${circle(99,'url(#brass)',ink,2)}${circle(93,ink)}${circle(86,'#fffcf0')}
 <g transform="rotate(${turn})">${repeat(48,i=>pathD('M0 -83V'+(i%3?-79:-74),ink,i%3?1:2,'transform="rotate('+i*7.5+')"'))}
 ${txt(labelX,-55,'N',red,19)}${txt(labelX,69,'S',ink,19)}${txt(62,6,'E',ink,18)}${txt(-62,6,'W',ink,18)}</g>
 ${circle(48,'none','#ccceb8')}${pathD('M-48 0H48 M0 -48V48','#ccceb8',1)}
 <g class="pointer" data-key="${key}" data-angle="${angle}" transform="rotate(${angle})">
 <path fill="${red}" d="M0 -54L11 0H-11Z"/><path fill="#ff8352" d="M0 -54V0H-11Z"/>
 <path fill="${teal}" d="M0 54L11 0H-11Z"/><path fill="#5ab7af" d="M0 54V0H-11Z"/></g>
 ${circle(8,'url(#brass)',ink,2)}${circle(3,ink)}</g>`)
}
function bar(x,y,sign){
 return group(x,y,`<g transform="scale(${sign},1)">${box(-86,-25,172,50,5,teal)}${box(-86,-25,86,50,4,red)}${box(-82,-21,164,5,2,'#ffffff66')}${box(-82,15,164,8,2,'#0002')}</g>${txt(-44*sign,8,'N','white',24)}${txt(44*sign,8,'S','white',24)}`)
}
function geoScene(s){
 const side=s.side, near=s.distance,sign=s.magnet
 // 近極在右且為 N，指北端向左。兩極的軸向場相減。
 const angle=Math.atan(-side*sign*54000*(1/near**2-1/(near+172)**2))*180/Math.PI
 const x=400+side*(near+86)
 return board('磁針與條形磁鐵的相互作用',txt(400,36,'↑ 磁北')+compass(400,217,146,angle,s.turn)+(sign?bar(x,217,sign*side):'')+
 txt(400,411,sign?'紅端受地磁與附近磁鐵共同影響':'轉動外殼，磁針仍能獨立轉動',teal,21),442)
}
function wireScene(s){
 const sign=s.on*s.dir*(s.below?-1:1)
 const angle=Math.atan(sign*90/s.gap)*180/Math.PI
 const wire=pathD('M365 22V414','#873a2299',8)+pathD('M363 22V414','#f2945677',3)
 const dial=compass(365,218,146,angle,0,'main',16)
 let cross=group(660,218,circle(95,'#d5e7de',teal,2)+txt(0,-116,'從北往南看',ink,19)+txt(0,121,'左東　右西',ink,17))
 // Schematic spacing leaves room for the wire radius and dial thickness.
 const y=218+(s.below?1:-1)*(15+s.gap*.25)
 cross+=group(660,y,circle(13,'#e79654',ink,2)+(s.on?txt(0,8,s.dir===1?'×':'•',ink,23):''))
 cross+=box(623,212,74,12,6,ink)
 if(s.field&&s.on)cross+=group(660,y,[21,35,49].map(r=>circle(r,'none',teal,1.7)+arrow(r,0,90*s.dir,teal,.66)).join(''))
 return board('導線與指北針的俯視圖及端視圖',txt(97,58,'俯視圖')+txt(97,100,'↑ 磁北',teal)+txt(97,210,s.below?'導線在下':'導線在上')+txt(97,254,s.on?(s.dir===1?'電流向南':'電流向北'):'斷電',red)+
 (s.below?wire+dial:dial+wire)+(s.on?arrow(365,45,90*s.dir,red,1.5):'')+cross+txt(660,385,'深色橫條為針盤',ink,17)+txt(660,412,'⊗ 入紙面　⊙ 出紙面',ink,17),440)
}
const cores=['空心','木棒','鋁棒','鐵棒'], packs=['1 顆','2 顆串聯','2 顆並聯']
// 相對單位。電池內阻按串並聯換算，固定限流電阻與隨線長增加的線阻。
// 只作同一教具的比較。枚數為離散教學例值，不由磁場換算真實吸力。
function model(s){
 const emf=[1,2,1][s.pack], internal=[.2,.4,.1][s.pack]
 const current=s.on?emf/(.6+.2*s.n/30+internal):0
 const field=current*s.n/30*(s.core===3?12:1)
 return {current,field,count:Math.min(18,field<4?0:Math.floor(field/2)),angle:Math.atan(s.dir*field*.5)*180/Math.PI}
}
function cable(d,color){return pathD(d,ink,10)+pathD(d,color,7)}
function cell(x,y,w,dir){
 return group(x,y,`<g transform="scale(${dir} 1)">${box(-w/2-8,-9,12,18,3,'url(#al)')}${box(-w/2,-20,w,40,6,'url(#cell)')}${box(-w/2,-20,w*.34,40,4,'url(#copper)')}</g>${txt(-dir*(w/2-16),7,'+','white',24)}${txt(dir*(w/2-16),7,'−','white',24)}`)
}
function circuit(s){
 const l=s.dir===1?'#d54930':'#365c7d',r=s.dir===1?'#365c7d':'#d54930'
 let out=cable(s.pack===2?'M290 398H206':'M302 398H206',l)+cable('M132 398H114Q72 398 72 356V318Q72 294 99 294H186Q211 294 211 271V238',l)+
 cable((s.pack===2?'M510':'M498')+' 398H704Q748 398 748 354V326Q748 294 712 294H652V238',r)
 if(s.pack===2)out+=cable('M290 398V347H318M290 398V449H318',l)+cable('M510 398V347H482M510 398V449H482',r)+cell(400,347,164,s.dir)+cell(400,449,164,s.dir)
 else out+=s.pack?cell(345,398,102,s.dir)+cell(455,398,102,s.dir):cell(400,398,204,s.dir)
 out+=box(110,388,116,28,7,'#83959b')+pathD(s.on?'M132 398H206':'M132 398L195 364','#a46b25',10)+group(132,398,circle(8,gold,ink,2))+group(206,398,circle(8,gold,ink,2))
 out+=box(553,386,94,24,6,'#f6dfa4','stroke="#674631" stroke-width="2"')+repeat(3,i=>box(569+24*i,386,6,24,1,['#754633','#bd4627','#c78e22'][i]))+txt(600,444,'限流電阻',ink,18)+txt(167,444,s.on?'閉合':'開路',ink,18)
 out+=txt(400,s.pack===2?405:452,packs[s.pack],ink,18)
 if(s.on)out+=arrow(118,294,s.dir===1?0:180,ink)+arrow(695,294,s.dir===1?0:180,ink)
 return out
}
function winding(n,front){
 const d=300/n
 return repeat(n,i=>{
 const x=250+i*d,y=front?114:206,dy=front?92:-92
 const line='M'+(x+(front?0:d/2))+' '+y+' q'+(front?2:-2)+' '+(dy*.5)+' '+(d/2)+' '+dy
 return pathD(line,front?'url(#copper)':'#995430',3.05,'class="'+(front?'turn':'rear')+'"')
 })
}
function rod(core){
 if(!core)return ''
 const metal=['','wood','al','iron'][core]
 return '<g class="rod">'+box(175,136,450,48,7,'url(#'+metal+')')+
 (core===1?repeat(6,i=>pathD('M180 '+(142+i*7)+'q65 -4 124 0t130 0t180 0','#90532b88',1.4)):'')+
 `<ellipse cx="620" cy="160" rx="7" ry="23" fill="${['','#cf904e','#d7dee1','#697c86'][core]}" stroke="#344651" stroke-width="1.2"/></g>`
}
function flux(s,m){
 if(!m.field||!s.field)return ''
 const num=2+Math.min(3,Math.floor(m.field/10))
 return [-1,1].map(side=>repeat(num,i=>{
 const h=side*(67+i*11)
 return pathD('M175 160 C'+(145-i*8)+' 160 144 '+(160+h)+' 400 '+(160+h)+' S'+(655+i*8)+' 160 625 160',teal,1.9)+arrow(400,160+h,s.dir>0?180:0,teal,.77)
 })).join('')+pathD('M175 160H625',teal,2)+arrow(400,160,s.dir>0?0:180,teal)
}
function clip(x,y,rot=0){
 const d='M-3 14V-9a4 4 0 0 1 8 0v22a6 6 0 0 1-12 0v-25a8 8 0 0 1 16 0v26'
 return group(x,y,`<g transform="rotate(${rot})">${pathD(d,ink,3.6)}${pathD(d,'#d0e5e8',1.6)}</g>`)
}
function coilScene(s){
 const m=model(s),step=s.exp===2?s.step:6,wound=step>=1,connected=step>=4
 const count=s.clips?m.count:0,focus=s.exp===4&&!s.reveal
 let out=txt(400,29,wound?s.n+' 圈　／　'+cores[step<3?0:s.core]:'吸管約 8 公分',ink,20)
 if(connected)out+=circuit(s)
 if(wound)out+=winding(s.n,false)
 out+=rod(s.exp===2&&s.step<3?0:s.core)+box(221,124,358,72,12,'url(#glass)','stroke="#589da6" stroke-width="2"')+
 box(225,124,19,72,4,'#e56442cc')+box(556,124,19,72,4,'#198798cc')+
 '<ellipse cx="576" cy="160" rx="7" ry="35" fill="none" stroke="#326876" stroke-width="2"/>'
 if(wound){
 out+=winding(s.n,true)+pathD('M250 114Q211 64 211 124V216M550 114Q652 64 652 124V216','#a84926',4)
 out+=pathD('M211 216V238M652 216V238',step>=2?'#e3964a':'#953618',5)
 if(connected)out+=group(211,238,circle(7,gold,ink,2))+group(652,238,circle(7,gold,ink,2))
 }
 if(s.on&&!focus){
 out+=flux(s,m)+group(191,160,circle(15,ink)+txt(0,7,s.dir>0?'S':'N','white'))+group(608,160,circle(15,ink)+txt(0,7,s.dir>0?'N':'S','white'))
 out+=group(326,160,circle(14,ink)+arrow(0,0,90*s.dir,gold,.9))
 }
 out+=txt(164,83,'甲',ink)+txt(636,83,'乙',ink)
 if(s.needles)out+=compass(81,160,65,m.angle,0,'a')+compass(719,160,65,m.angle,0,'b')
 if(s.clips&&connected)out+=box(551,245,98,126,10,'#deebe5','stroke="#95b3a6"')+repeat(18,i=>{
 const held=i<count
 return `<g class="paperclip" data-clip="${i}" transform="translate(${570+(i%6)*12} ${held?198+Math.floor(i/6)*28:268+Math.floor(i/6)*38})">${'<g transform="scale(.56 .94)">'+clip(0,0,0)+'</g>'}</g>`
 })
 if(!connected)out+=txt(400,379,['兩色膠帶標出甲、乙兩端','同方向纏繞，兩端保留導線','磨除兩端絕緣漆，露出銅線','插入等長的棒材'][step],teal,23)
 if(s.exp===2&&s.step===2)out+=[211,652].map(x=>group(x,229,box(-32,-15,64,30,5,'#b8834c')+repeat(5,i=>pathD('M'+(-21+i*10)+' -10l-6 20','#745231',2)), 'class="sand"')).join('')
 return board('電磁鐵裝置，甲端在左，乙端在右。'+cores[s.core]+s.n+'圈',out,480,s.zoom?'160 40 480 235':'')
}
