import {ease} from './terrain.js'

// Use one push clock for the visor, head and both arms. Keep the hands
// slightly behind the body and leave a quiet beat before the double rub.
export const recoveryTime=4
export function reaction(t){
 const rise=(a,b)=>ease((t-a)/(b-a))
 const pulse=(a,b,c,d)=>rise(a,b)-rise(c,d)
 const spread=pulse(.075,.56,.84,1.68)
 const scratch=pulse(1.94,2.64,3.22,recoveryTime)
 const rub=Math.sin(4*Math.PI*rise(2.56,3.32))*pulse(2.56,2.7,3.18,3.32)
 const attention=pulse(.04,.36,3.41,4)
 const blink=pulse(1.37,1.47,1.49,1.61)
 const phase=t<1.25?'球轮纠偏':t<1.94?'恢复平衡':t<3.22?'挠挠头':t<4?'放松归位':'平衡驻停'
 return {spread,scratch,rub,attention,blink,phase,
  follow:pulse(.13,.68,.93,1.79),
  mood:t<.07?0:t<1.46?4:t<2.38?1:t<3.88?2:0}
}
