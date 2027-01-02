const skin=`
body.detourOn > :not(#view):not(#bpDesk){visibility:hidden!important}
body.detourOn #view{visibility:visible!important;opacity:1!important;display:block!important;background:radial-gradient(ellipse at 40% 47%,#203e51,#0b1d2b 59%,#060f16)}
#bpDesk{position:fixed;inset:0;z-index:1030;color:#e0edf5;--side:317px;font:14px/1.5 system-ui,sans-serif;pointer-events:auto;text-align:left}
#bpDesk[hidden],#bpDesk [hidden]{display:none!important}
#bpDesk *{box-sizing:border-box}
#bpDesk button{position:static;cursor:pointer;display:inline-flex;justify-content:center;align-items:center;pointer-events:auto;letter-spacing:0;color:#bfd7e6;background:#102535;border:1px solid #304d60;font:500 13px system-ui;border-radius:6px;box-shadow:none;padding:7px 11px;margin:0;width:auto;min-height:34px}
#bpDesk button:hover,#bpDesk button[aria-pressed=true]{background:#154251;color:#91e8ff;border-color:#69c3de}
#bpDesk button.go{background:#ffb255;color:#171d26;border-color:#ffb255;font-weight:650}
#bpDesk button.stop{color:#ff939e;border-color:#803c4a;background:#311c27}
#bpDesk button:disabled{opacity:.45;cursor:default}
#bpDesk small{font-size:12px;color:#95bacf;letter-spacing:.55px}
#bpDesk strong{font-weight:650;color:white}
#bpDesk b{font-weight:600;color:#8ae6ff;font-variant-numeric:tabular-nums}
#bpDesk .gold{color:#ffc16e}
#bpDesk .bad{color:#ff8293}
#bpDesk .line{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#bpDesk .row05{display:flex;justify-content:space-between;align-items:center;gap:6px}
#bpStage,#bpPins{position:absolute;inset:0 var(--side) 0 0;touch-action:none;cursor:grab;overflow:hidden}
#bpStage:active{cursor:grabbing}
#bpPins{pointer-events:none}
#bpPins span{position:absolute;background:#081c28ed;border:1px solid #387286;padding:4px 8px;border-radius:4px;color:#9be6fc;white-space:nowrap;font-size:12px;box-shadow:0 3px 8px #0004}
#bpPins span.bad{color:#ff91a0;background:#2c1520ef;border-color:#a54959}
#bpPins span.gold{color:#ffce86;border-color:#845b2b;background:#2b1f19f7}
#bpPanel{position:absolute;right:14px;top:15px;bottom:15px;width:calc(var(--side) - 20px);border-radius:13px;border:1px solid #2c4a60;padding:15px;background:#091924f2;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
#bpPanel section{display:block;position:static;padding:14px 0;border-bottom:1px solid #223d50;margin:0}
#bpPanel section:last-child{border:0}
#bpPanel p,#bpBar p{font-size:13px;color:#b1c9d8;margin:6px 0;line-height:1.65}
#bpPanel .line{margin-top:8px}
#bpMetric{font:600 32px ui-monospace,monospace;letter-spacing:-1px}
#bpDesk .led{flex:1;text-align:center;background:#142b39;border-radius:4px;padding:5px 2px;color:#9db9cb;font:12px ui-monospace,monospace}
#bpDesk .lit{background:#16443f;color:#76f7ce}
#bpHead,#bpBar{position:absolute;left:22px;right:calc(var(--side) + 18px);pointer-events:none}
#bpHead{top:20px}
#bpHead h2{font:600 22px system-ui;letter-spacing:1px;margin:4px 0 12px}
#bpBar{bottom:18px;border-radius:10px;border:1px solid #284355;padding:12px 16px;background:#081823e6}
#bpBar strong{font-size:16px}
#bpProgress{height:4px;border-radius:3px;background:#203a48;overflow:hidden;margin:9px 0}
#bpProgress i{display:block;height:100%;background:#54ebca}
#bpDesk #bpShow{position:absolute;top:12px;right:14px;z-index:1}
#bpDesk.clean #bpHead,#bpDesk.clean #bpPanel,#bpDesk.clean #bpBar,#bpDesk.clean #bpPins{display:none}
#bpDesk.clean #bpStage{right:0;bottom:0}
@media(max-width:910px){
 #bpDesk{--side:274px}
 #bpDesk button{font-size:12px;padding:6px 8px}
 #bpHead,#bpBar{left:12px}
 #bpHead h2{font-size:18px}
}
@media(max-width:730px){
 #bpDesk{--side:0px;--bottom:35%}
 #bpStage,#bpPins{bottom:var(--bottom)}
 #bpHead{top:9px;right:9px}
 #bpHead h2{font-size:16px;margin:2px 0 6px}
 #bpHead small{font-size:10px}
 #bpDesk .line{gap:4px}
 #bpDesk button{font-size:12px;padding:5px 7px;min-height:29px}
 #bpBar{bottom:calc(var(--bottom) + 4px);right:9px;padding:6px 9px}
 #bpBar strong{font-size:14px}
 #bpBar p{font-size:11px;margin:3px 0}
 #bpPanel{left:8px;right:8px;bottom:5px;top:auto;height:calc(var(--bottom) - 7px);width:auto;padding:8px 12px}
 #bpPanel section{padding:8px 0}
 #bpMetric{font-size:24px}
 #bpPins span{font-size:10px;padding:3px 4px}
 #bpProgress{margin:5px 0}
}
`
export const trafficStyle=(prefix='bp',scope='detourOn')=>skin.replaceAll('#bp','#'+prefix).replaceAll('detourOn',scope)
