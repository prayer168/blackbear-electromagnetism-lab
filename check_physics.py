"""Run from this folder with Python, Playwright and local Chrome. Read-only browser checks."""
from pathlib import Path
from math import isclose, degrees, atan
from itertools import product
from playwright.sync_api import sync_playwright
import json,sys

source=Path(__file__).resolve().parent
plan=json.loads((source/'physics-audit.json').read_text(encoding='utf8'))
url=sys.argv[1] if len(sys.argv)>1 else (source/plan['entry']).as_uri()
with sync_playwright() as api:
 browser=api.chromium.launch(channel='chrome')
 page=browser.new_page(viewport={'width':1366,'height':900})
 page.goto(url,wait_until='domcontentloaded')
 page.click('#enter')
 page.click('[data-exp="7"]')
 cases=0
 for n,material,battery,direction,power in product([30,60,90],range(4),range(3),[1,-1],[False,True]):
  obj=dict(n=n,core=material,pack=battery,dir=direction,on=power)
  actual=page.evaluate("""o=>{
   state={...initial(7),...o};render()
   const nodes=q=>[...document.querySelectorAll('#scene '+q)]
   const size=n=>n.getBoundingClientRect().width>0
   return {amps:model(state).current, turns:nodes('.turn').filter(size).length,
     backs:nodes('.rear').length, visible:nodes('.paperclip').filter(size).length,
     poles:nodes('text').filter(n=>n.getAttribute('fill')==='white'&&['N','S'].includes(n.textContent)).map(n=>n.textContent).join(''),
     needle:nodes('.pointer').map(a=>Number(a.dataset.angle)),
     clipped:nodes('.paperclip').filter(n=>n.transform.baseVal[0].matrix.f<261).length,
     reading:Number(document.querySelector('#meter meter:last-of-type').value),
     count:Number(document.querySelectorAll('#meter meter')[1].value)}
  }""",obj)
  # emf units of a single cell, resistance in fifths of the reference load
  r=3+n//30+[1,2,.5][battery]
  i=(10 if battery==1 else 5)/r if power else 0
  axial=(n/30)*i*(12 if material==3 else 1)
  phi=degrees(atan(direction*axial/2))
  assert isclose(i,actual['amps'],abs_tol=1e-10) and isclose(i,actual['reading'],abs_tol=1e-10),(obj,actual)
  assert actual['turns']==actual['backs']==n and actual['visible']==18,(obj,actual)
  assert actual['poles']==(('SN' if direction==1 else 'NS') if power else ''),(obj,actual)
  assert len(actual['needle'])==2 and all(abs(angle-phi)<1e-5 for angle in actual['needle']),(obj,actual)
  assert actual['clipped']==actual['count'] and 0<=actual['count']<=18
  expected=min(18,int((axial+1e-9)/2)) if axial>=4 else 0
  assert actual['count']==expected,(obj,actual,expected)
  cases+=1
 print('Circuit and SVG states:',cases)
 # Inspect animated SVG matrices at controlled instants. No changes to the exported simulation.
 page.click('[data-exp="4"]')
 page.click('#power')
 def trace(selector):
  return page.eval_on_selector(selector,"""el=>{
   const a=el.getAnimations()[0];a.pause()
   const out=[0,.35,.8,1].map(f=>{
    a.currentTime=f*a.effect.getTiming().duration
    const m=el.getCTM();return [Math.atan2(m.b,m.a)*180/Math.PI,m.e,m.f]
   })
   a.finish();return out
  }""")
 x=trace('#scene .pointer')
 assert abs(x[0][0])<.01 and x[1][0]>0 and x[2][0]>0 and abs(x[-1][0]-degrees(atan(6)))<.001,x
 page.click('[data-exp="6"]');page.click('#power')
 y=trace('#scene .paperclip')
 assert y[0][2]>y[1][2]>y[2][2] and isclose(y[2][2],y[3][2],abs_tol=.01),y  # attached during tray withdrawal
 page.click('#power')
 z=trace('#scene .paperclip')
 assert all(a[2]<b[2] for a,b in zip(z,z[1:])),z
 print('Needle degrees, lift and drop y positions:',[[round(u[k],2) for u in v] for v,k in [(x,0),(y,2),(z,2)]])
 # Interrupt an ongoing pickup, then repeatedly reset power.
 delta=page.evaluate('''()=>{
  const hit=()=>document.querySelector('#power').click()
  const pin=()=>document.querySelector('#scene .paperclip')
  const y=()=>pin().getCTM().f
  hit()
  for(const a of document.querySelector('#scene').getAnimations({subtree:true})){a.pause();a.currentTime=250}
  const start=y()
  hit()
  const jump=Math.abs(y()-start)
  for(let i=0;i<20;i++)hit()
  return jump
 }''')
 assert delta<.1,delta
 page.wait_for_timeout(950)
 assert page.evaluate("!state.on && [...document.querySelectorAll('#scene .paperclip')].every(n=>n.getAnimations().length===0&&n.transform.baseVal[0].matrix.f>260)")
 print('Interrupted lift displacement:',delta)
 page.click('nav button:first-child');page.click('#floatMag')
 t=trace('#floatBar')
 assert abs(t[-1][0]-90)<.01
 print('Floating magnet settled.')
 page.click('nav button:last-child');page.click('#motor')
 def direction(selector):
  return page.eval_on_selector(selector,"""el=>{
   const a=el.getAnimations()[0];a.pause()
   return [.35,.8].map(f=>{a.currentTime=f*a.effect.getTiming().duration;const m=el.getCTM();return [Math.atan2(m.b,m.a),m.e]})
  }""")
 assert direction('.rotor')[0][0]>0
 page.click('#motor');page.click('#flipMotor');page.click('#motor')
 assert direction('.rotor')[0][0]<0
 page.get_by_text('磁浮列車怎麼前進？').click();page.click('#train')
 a,b=direction('.car');assert a[1]<b[1]
 page.click('#train');page.click('#flipTrain');page.click('#train')
 a,b=direction('.car');assert a[1]>b[1]
 print('Motor and train directions passed.')
 browser.close()
