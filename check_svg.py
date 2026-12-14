from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(sys.argv[1])
root.mkdir(parents=True,exist_ok=True)
with sync_playwright() as api:
 b=api.chromium.launch(channel='chrome')
 p=b.new_page(reduced_motion='reduce')
 p.goto(sys.argv[2] if len(sys.argv)>2 else Path('index.html').resolve().as_uri(),wait_until='domcontentloaded')
 p.set_default_timeout(4000)
 p.click('#enter')
 for w,h in [(1280,800),(768,1024),(375,812)]:
  p.set_viewport_size(dict(width=w,height=h))
  def snap(tag):
   sel='#graph' if e==8 else '#scene'
   p.locator(sel).screenshot(path=root/f'{w}-{e}-{tag}.png')
   issues=p.eval_on_selector(sel,"""el=>{
    const s=el.querySelector('svg'),rect=n=>n.getBoundingClientRect(),r=rect(s),bad=[]
    const texts=[...s.querySelectorAll('text')],over=(a,b)=>Math.min(a.right,b.right)>Math.max(a.left,b.left)+.1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+.1
    texts.forEach((t,i)=>{
     const a=rect(t)
     if(t.getBBox().width<=0||a.left<r.left-1||a.top<r.top-1||a.bottom>r.bottom+1||a.right>r.right+1)bad.push(t.textContent+' outside')
     for(const u of [...texts.slice(i+1),...s.querySelectorAll('.turn,.paperclip,.rod,.pointer,.flux,.flow,.nearCurrent,.tray')])if(over(a,rect(u)))bad.push(t.textContent+' vs '+(u.textContent||u.getAttribute('class')))
    })
    if(document.documentElement.scrollWidth>innerWidth||s.outerHTML.includes('NaN'))bad.push('overflow')
    const all=q=>Array.from(s.querySelectorAll(q)),turns=all('.turn'),rear=all('.rear')
    const point=(p,f)=>p.getPointAtLength(p.getTotalLength()*f)
    const close=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y)<.01
    turns.forEach((t,i)=>{
     if(!close(point(t,1),point(rear[i],0))||!close(point(rear[i],1),turns[i+1]?point(turns[i+1],0):{x:550,y:122})||point(t,1).y<=point(t,0).y)bad.push('broken turn')
    })
    const direction=p=>p.transform.baseVal[0].matrix
    for(const loop of all('.flux')){
     const p=loop.firstChild
     if(!close(point(p,0),point(p,1))||direction(loop.lastChild.firstChild).a!==-state.dir)bad.push('field')
    }
    all('.flow path').forEach((p,i)=>{if(direction(p).a!==(i<2?1:-1)*state.dir)bad.push('lead')})
    for(const p of all('.nearCurrent path'))if(Math.abs(direction(p).b-state.dir)>.001)bad.push('current')
    const pins=all('.paperclip'),rod=s.querySelector('.rod')
    pins.forEach((pin,i)=>{
     if(pin.transform.baseVal[0].matrix.f>=261)return
     const a=rect(pin),b=rect(i<6?rod:pins[i-6])
     if(a.left<b.left-1||a.right>b.right+1||Math.abs(a.top-b.bottom)>2)bad.push('contact')
    })
    return bad
   }""")
   if issues:print(w,e,tag,issues[:5],flush=True)
   assert not issues
  def click(q,tag):
   p.click(q)
   snap(tag)
  def pick(k,v):click(f'[data-k="{k}"][data-v="{v}"]',k+str(v))
  for e in range(1,9):
   click(f'[data-exp="{e}"]','start')
   if e==2:
    pick('n',90)
    for j in range(4):
     if j==2:pick('core',3)
     click('#build','build'+str(j))
   if e==3:
    for j in [1,2]:
     pick('core',j);click('#power','on'+str(j));click('#power','off'+str(j))
    pick('core',3)
   if e==5:pick('pack',2)
   if e in [6,7]:pick('n',90)
   if e==7:pick('pack',1);pick('dir',-1)
   if e==8:
    for j,v in enumerate([0,0,0,2,3,3,9,10,11]):
     p.locator('#entries input').nth(j).fill(str(v));snap('data'+str(j))
    assert p.locator('#entries td:last-child').all_text_contents()==['0','2.67','10']
    pick('plot',1)
    continue
   click('#power','on')
   if e==4:
    def needles(sign):
     readings=p.eval_on_selector_all('#scene .pointer', '''nodes=>nodes.map(n=>{
      const r=n.getBoundingClientRect(),b=n.ownerSVGElement.getBoundingClientRect(),m=n.getCTM()
      return [Math.atan2(m.b,m.a)*180/Math.PI,r.width>0&&r.left>b.left&&r.right<b.right&&r.top>b.top&&r.bottom<b.bottom]
     })''')
     assert len(readings)==2 and all(visible and abs(angle-sign*80.537678)<.001 for angle,visible in readings),readings
    needles(1)
    click('[data-k=zoom]','zoom');needles(1)
    click('#reveal','reveal');needles(1)
    click('#power','disconnect');needles(0)
    pick('dir',-1)
    click('#power','reverse');needles(-1)
    click('[data-k=zoom]','full');needles(-1)
   if e==6:click('[data-k=compare]','compare');p.locator('#compare').screenshot(path=root/f'{w}-6-trio.png')
   if e==7:click('[data-k=zoom]','zoom');click('[data-k=zoom]','full')
   click('#power','off')
  print(w,'done',flush=True)
  p.on('dialog',lambda d:d.accept()) if w==1280 else None
  p.click('#clear')
