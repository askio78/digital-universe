"""D++ free walking with the live input handler, lift, doors and guides.
The test probe can turn the view but cannot write position or jump floors.
"""
from walk import WALK, SHELL, sync_playwright
from shutil import which

FREE = r"""() => {
 const q=checkShip, pos=()=>q.read().xyz, xyz=()=>[pos()[0]-79,pos()[2]]
 const verify=(ok,msg)=>{if(!ok)throw Error(msg+' at '+JSON.stringify([pos(),courseNote.textContent]))}
 const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))
 let travel=0, peak=0, slope=0, frames=0
 function go(v,z){
  const [x,b]=xyz()
  let left=Math.hypot(v-x,z-b)
  if(left<1e-7)return
  q.turn(Math.atan2(z-b,v-x));key('keydown','KeyW')
  for(let n=0;n<200&&left>1e-6;n++){
   const [a,b]=xyz(),eye=q.eye()
   q.tick(Math.min(100,left*1000/1.4))
   const [r,s]=xyz(),step=Math.hypot(r-a,s-b)
   verify(pos()[1]===30&&!allowJump.checked&&step<=.14001&&!q.read().active,'not free walking')
   travel+=step;peak=Math.max(peak,step);slope=Math.max(slope,Math.abs(q.eye()-eye));frames++
   left=Math.hypot(v-r,z-s)
   if(step<.00001)break
  }
  key('keyup','KeyW')
  verify(left<.0001,'blocked towards '+[v,z])
 }
 function visit(points){for(const a of points)go(...a)}
 const checkEye=y=>verify(Math.abs(q.eye()-y)<.02,'wrong eye level '+q.eye())
 // Left stairs to the lower cross aisle, centre stairs to flight, back via
 // the other aisle around the plotter and up the opposite stairs.
 visit([[15.02,1.01],[15.02,4.70],[11.49,4.70]])
 checkEye(29.10)
 visit([[8.68,4.70],[8.68,0],[2.69,0]])
 checkEye(28.45)
 visit([[8.68,0],[8.68,-.96],[11.49,-.96],[11.49,-4.70],[15.02,-4.70]])
 checkEye(29.95)
 visit([[11.49,-4.70],[8.68,-4.70],[8.68,.96],[11.49,.96],[11.49,4.70],[15.02,4.70]])
 // Forward crossover and both ramps, including turning back at the rail.
 visit([[15.02,-6.42],[3.68,-6.42],[3.68,-5.03],[6.065,-5.03],[6.065,-3.31],
 [6.065,-5.03],[3.68,-5.03],[3.68,-6.42],[15.02,-6.42],[15.02,6.42],
 [1.36,6.42],[1.36,-4.9],[2.69,-4.90],[2.69,-4],[4.83,-4]])
 checkEye(28.45)
 verify(slope<.09,'camera jumped')
 locate.click()
 verify(q.read().active&&q.read().selected==='upper','return not selected')
 for(let j=0;q.read().active&&j<600;j++)q.tick()
 verify(Math.hypot(pos()[0]-100,pos()[2])<.05,'return to upper landing')
 flagOn.click();q.tick()
 document.querySelector('.fnav [data-f="stairs"]').click()
 q.tick()
 document.querySelector('.fnav [data-f="nav"]').click()
 verify(q.read().active&&q.read().selected==='bow','forward route not selected')
 let viaSide=false,viaCentre=false
 for(let j=0;q.read().active&&j<600;j++){
  const [a,b]=xyz();q.tick()
  const [x,z]=xyz()
  verify(Math.hypot(a-x,b-z)<=.45001&&!allowJump.checked,'guide jumped')
  if(x>12&&x<13.7&&Math.abs(Math.abs(z)-4.7)<.38)viaSide=true
  if(x>5.15&&x<6.35&&Math.abs(z)<.45)viaCentre=true
 }
 verify(Math.hypot(pos()[0]-81.69,pos()[2])<.05&&viaSide&&viaCentre,'missing stairs')
 return {frames,travel,peak,slope,viaSide,viaCentre}
}"""
if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'),headless=True,
                                   args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1250,'height':788})
        # Software WebGL startup may exceed Chromium’s default while other suites run.
        page.set_default_navigation_timeout(240000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/*',lambda r:r.fulfill(body=SHELL,content_type='text/html')
                   if r.request.resource_type=='document' else r.abort())
        page.goto('https://olympus.invalid/#aboard')
        print('PASS boarding',page.evaluate(WALK,'bridge'),flush=True)
        print('PASS free D++',page.evaluate(FREE),flush=True)
        assert not errors,errors
        browser.close()
