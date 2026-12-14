from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,math
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=False)
with sync_playwright() as api:
 b=api.chromium.launch(channel='chrome')
 p=b.new_page(reduced_motion='reduce')
 p.goto(sys.argv[2] if len(sys.argv)>2 else Path('index.html').resolve().as_uri())
 p.click('#enter')
 bad=0
 for w,h in [(1280,800),(768,1024),(375,812)]:
  p.set_viewport_size(dict(width=w,height=h))
  for sign in [1,-1]:
   for pos in [0,1]:
    for gap in [40,65,120]:
     p.evaluate("""([sign,pos,gap])=>{
      const press=(k,v)=>document.querySelector('[data-k='+k+'][data-v="'+v+'"]').click()
      if(state.on)document.querySelector('#power').click()
      press('dir',sign);press('below',pos);press('gap',gap);document.querySelector('#power').click()
     }""",[sign,pos,gap])
     a,space,labels=p.evaluate("""()=>{
      const svg=document.querySelector('#scene svg'),q=s=>svg.querySelector(s).getBoundingClientRect()
      const wire=q('circle[r="13"]'),dial=q('rect[width="74"]'),v=q('path[d="M365 22V414"]')
      const text=[...svg.querySelectorAll('text')].filter(n=>['N','S'].includes(n.textContent)).map(n=>n.getBoundingClientRect())
      const m=svg.querySelector('.pointer').getCTM()
      return [Math.atan2(m.b,m.a)*180/Math.PI,Math.max(wire.top-dial.bottom,dial.top-wire.bottom),Math.min(...text.map(t=>Math.max(v.left-t.right,t.left-v.right)))]
     }""")
     assert abs(a-math.degrees(math.atan(sign*(1-2*pos)*90/gap)))<1e-5
     bad+=int(space<=0 or labels<=0)
     if sign==1 and pos==0 and gap==40:print(w,space,labels)
     p.locator('#scene').screenshot(path=str(out/f'{w}_{sign}_{pos}_{gap}.png'))
  p.evaluate("()=>{for(let i=0;i<20;i++) document.querySelector('#power').click()}")
  assert p.evaluate("state.on")
  p.click('#restart')
  assert p.evaluate("!state.on&&state.gap===65")
 print('36 angle checks passed. Layout failures:',bad)
 assert not bad
