export const template=`<div class="aTop">
 <div class="aBrand"><svg width="39" height="39" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M20 2 36 11v18L20 38 4 29V11Z"/><path d="M9 27 20 9l11 18-11-5Z"/><path d="M14 30l6-3 6 3M4 11l9 5m23-5-9 5M20 27v11"/></svg><div><span>OLYMPUS – 01　/　D++</span><h2>装甲破损测绘</h2></div></div>
 <div class="aMetrics"><div>登记板面 <strong id="aTotal">—</strong></div><div>受损 <strong id="aHurt">0</strong></div><div>贯穿 <strong id="aHole">0</strong></div></div>
 <div class="aSpace"></div>
 <div class="aReview"><span id="aMode">本航次</span><em id="aTime">T+ 0 s</em></div>
 <button data-a="fold" aria-label="一键收起投影">收起 <span>H</span></button>
 <button data-a="exit">返回圆台 <span>Esc</span></button>
</div>
<div class="aBody">
 <div class="aMain">
  <div class="aStage">
   <div id="aOrbit" role="application" tabindex="0" aria-label="拖动旋转，单击装甲选板，滚轮缩放">
    <div class="aPointer" hidden id="aPointer"><i></i><span></span></div>
    <div class="aCorner"></div><div class="aCorner end"></div>
    <div class="aSight"><span class="aK">01　/　舰体定位</span><div id="aXYZ">X　Y　Z</div></div>
    <div class="aTools"><button data-a="overview">全舰</button><button data-a="focus">近看选板</button><button data-a="xray">透视 X</button></div>
    <div class="aHint">拖动旋转　·　点选板件　·　滚轮缩放</div>
    <div class="aZoom"><button data-a="out" aria-label="缩小">−</button><button data-a="in" aria-label="放大">＋</button></div>
   </div>
   <div class="aLoss" hidden>主电源保护　/　态势台离线</div>
  </div>
  <div class="aScan">
   <div class="aBand"><span class="aK">02　/　板面展开</span><strong id="aBoard">—</strong><span class="aSpace"></span><span id="aDims"></span><button data-a="detail">放大破损</button></div>
   <div class="aMap"><canvas id="aPlot" aria-label="板内 U V 米制测绘图，点击选择位置"></canvas></div>
   <div class="aFoot"><div><i></i>擦蚀<i></i>凹损<i></i>裂纹<i></i>贯穿</div><span id="aUV"></span></div>
  </div>
 </div>
 <aside class="aAside">
  <div class="aBlock">
   <div class="aBand"><span class="aK">03　/　板件档案</span><span class="aSpace"></span><span id="aFlag"></span></div>
   <div class="aLine"><select aria-label="选择组件" id="aZone"></select><select aria-label="选择板号" id="aId"></select></div>
   <div class="aName"><strong id="aTitle"></strong><span id="aPart"></span></div>
   <div class="aStats"><div><span>受损面积</span><strong id="aArea"></strong></div><div><span>贯穿面积</span><strong id="aBreach"></strong></div><div><span>受损占比</span><strong id="aRatio"></strong></div><div><span>最大局部损失</span><strong id="aDepth"></strong></div></div>
   <div id="aSource"></div><div id="aEvidence"></div>
  </div>
  <div class="aBlock aList">
   <div class="aBand"><span class="aK">04　/　损伤记录</span><span class="aSpace"></span><button data-a="history">查看历史</button></div>
   <div id="aRecords"></div>
  </div>
  <div class="aBlock aExperiment">
   <div class="aBand"><span id="aEditor" class="aK">实测登记</span><span class="aSpace"></span><button data-a="example">跨缝示例</button><button data-a="mode">切换演练</button></div>
   <div class="aLine"><select id="aKind" aria-label="损伤类型"><option value="1">擦蚀</option><option value="2">凹损</option><option value="3">裂纹</option><option value="4" selected>贯穿</option></select><label id="aRad">半径 <input id="aRadius" aria-label="冲击半径，米" type="number" min=".02" max="15" step=".01" value="1.6"> m</label><label id="aDep">损失 <input id="aPercent" aria-label="局部损失百分比" type="number" min="1" max="100" value="100"> %</label></div>
   <div class="aLine"><button class="aHot" data-a="impact">在选点试验</button><button class="aHot" data-a="trace">手描轮廓</button><button data-a="retest">换板复测</button><button data-a="cancel">取消绘制</button></div><div class="aLine" id="aUndo" hidden><button data-a="undo">撤回一点</button><button data-a="close">闭合并登记</button></div>
   <div class="aLine"><button data-a="import">导入测量</button><button data-a="export">导出测绘</button></div>
   <input id="aFile" hidden type="file" accept="application/json,.json">
   <div id="aMessage" aria-live="polite"></div>
  </div>
 </aside>
</div>
`
export const style=`#flagUI[data-survey="open"]{background:none;touch-action:pan-y}
#flagUI[data-survey="open"]> :not(#ams){display:none!important}
#flagUI #aLaunch{border-color:#60d9d1;color:#92ffe8;background:#123339}
#flagUI #aMarker{position:absolute;top:77px;right:3%;cursor:pointer;color:#ffbc83;border-color:#955644;max-width:48%;text-overflow:ellipsis;overflow:hidden}
#flagUI .aStamp{font:11px/1.35 ui-monospace,monospace;color:#ffbf87;letter-spacing:.9px}
#flagUI #ams[hidden],#ams [hidden]{display:none!important}
#ams{--edge:#264358;--bg:#081928;--sea:#82ebda;--light:#bee0ef;--faded:#89a9bf;--mono:ui-monospace,"SFMono-Regular","Cascadia Mono",monospace;position:absolute;inset:0;display:flex;flex-direction:column;background:transparent;color:#e3f2fb;font:14px/1.45 system-ui,sans-serif;touch-action:pan-y}
#ams *{box-sizing:border-box}
#ams h2{font-size:21px;line-height:1.3;margin:1px 0 0;letter-spacing:2px;font-weight:610}
#ams strong{color:#eafaff;font:600 17px/1.3 var(--mono);letter-spacing:0}
#ams button,#ams select,#ams input{font:13px/1.2 system-ui,sans-serif;color:var(--light);background:#0e2639;border:1px solid #315269;outline-offset:2px;border-radius:5px;min-width:0;padding:0 11px;height:34px;cursor:pointer;touch-action:manipulation}
#ams select{padding:0 5px;max-width:100%;font-variant-numeric:tabular-nums}
#ams button:hover,#ams button[data-on="1"]{background:#163d48;color:var(--sea);border-color:#51b6b1}
#ams button:focus-visible,#ams select:focus-visible{outline:2px solid var(--sea)}
#ams button:disabled{opacity:.47;cursor:default}
#ams button.aHot{border-color:#ffaf72;color:#14212a;background:#ffb172;font-weight:650}
#ams button.aHot:hover{background:#ffd09a}
#ams .aTop,#ams .aBrand,#ams .aBand,#ams .aLine,#ams .aMetrics,#ams .aFoot,#ams .aName{display:flex;align-items:center;gap:10px}
#ams .aTop{height:78px;flex-shrink:0;border-bottom:1px solid var(--edge);background:#081624;padding:0 2.2%;gap:23px}
#ams .aBrand svg{color:var(--sea)}
#ams .aBrand span,#ams .aK{font:600 12px/1.4 var(--mono);letter-spacing:1.2px;color:var(--sea)}
#ams .aBrand span{font-size:10px;letter-spacing:1.4px}
#ams .aSpace{flex:1}
#ams .aMetrics{gap:0;color:var(--faded);font-size:12px}
#ams .aMetrics>div{display:flex;gap:11px;align-items:center;padding:0 22px;border-left:1px solid var(--edge)}
#ams .aMetrics strong{font-size:21px}
#ams #aHurt{color:#ffbc7f}
#ams #aHole{color:#ff7975}
#ams .aReview{font:12px/1.55 var(--mono);color:#ffc18e;text-align:right}
#ams .aReview em{display:block;font-style:normal;color:var(--faded)}
#ams .aTop button span{color:#94b8ce;font-size:11px;margin-left:5px}
#ams .aBody{display:grid;grid-template-columns:minmax(0,1fr) clamp(310px,25vw,396px);min-height:0;flex:1}
#ams .aMain{display:grid;grid-template-rows:minmax(0,1.15fr) minmax(0,1fr);min-width:0;min-height:0}
#ams .aStage{position:relative;background:radial-gradient(ellipse at 50% 48%,transparent 38%,#05101d70 92%)}
#ams #aOrbit{position:absolute;inset:0;cursor:grab;overflow:hidden;touch-action:none;background-image:linear-gradient(#78c9ff09 1px,transparent 1px),linear-gradient(90deg,#78c9ff09 1px,transparent 1px);background-size:42px 42px;outline:0}
#ams #aOrbit:active{cursor:grabbing}
#ams .aCorner{position:absolute;top:14px;left:14px;border-left:1px solid #4586a7;border-top:1px solid #4586a7;height:17px;width:17px}
#ams .aCorner.end{top:auto;left:auto;bottom:14px;right:14px;transform:rotate(180deg)}
#ams .aSight{position:absolute;left:3.2%;top:21px;pointer-events:none;text-shadow:0 1px 2px #010b10}
#ams #aXYZ{font:11px/1.85 var(--mono);color:#97bed1}
#ams .aTools,#ams .aZoom{display:flex;gap:5px;position:absolute;right:3%;top:18px}
#ams .aTools button,#ams .aZoom button{height:30px;padding:0 10px;background:#081c2dea;font-size:12px}
#ams .aTools button[data-on="1"]{color:#8bf3da;border-color:#65c9b689;background:#133738ee}
#ams .aZoom{top:auto;bottom:17px}
#ams .aZoom button{font-size:17px;width:31px;padding:0}
#ams .aHint{font-size:12px;position:absolute;bottom:20px;left:3.2%;color:#87aabf;pointer-events:none}
#ams .aPointer{position:absolute;width:0;height:0;pointer-events:none;--pin:#96ffe0;z-index:2}
#ams .aPointer.bad{--pin:#ff956f}
#ams .aPointer i{display:block;position:absolute;inset:-12px;border:1.5px solid var(--pin);border-radius:50%;box-shadow:0 0 13px #0009,0 0 0 4px #8eecff1a}
#ams .aPointer i:before{position:absolute;content:"";width:6px;height:6px;left:7.5px;top:7.5px;background:var(--pin);border-radius:50%}
#ams .aPointer:before{content:"";position:absolute;bottom:9px;left:8px;width:40px;border-top:1px solid var(--pin);transform-origin:left;transform:rotate(-51deg)}
#ams .aPointer span{position:absolute;left:33px;bottom:39px;white-space:nowrap;color:var(--pin);padding:5px 9px;font:600 12px var(--mono);letter-spacing:.7px;border-left:2px solid var(--pin);background:#071724f5}
#ams .aPointer.leftward{transform:scaleX(-1)}
#ams .aPointer.leftward span{transform:scaleX(-1)}
#ams .aPointer.below:before{transform:rotate(51deg);bottom:-9px}
#ams .aPointer.below span{bottom:auto;top:39px}
#ams .aScan{border-top:1px solid var(--edge);background:linear-gradient(150deg,#0a2030,#081725);padding:15px 3.2% 13px;display:flex;flex-direction:column;gap:8px;min-height:0}
#ams .aBand{min-height:22px}
#ams .aBand strong{font-size:15px}
#ams #aDims,#ams .aFoot{font:12px/1.4 var(--mono);color:#9bbfd3}
#ams .aMap{flex:1;position:relative;min-height:0}
#ams #aPlot{width:100%;height:100%;position:absolute;inset:0;cursor:crosshair;touch-action:none}
#ams .aFoot{justify-content:space-between;gap:5px}
#ams .aFoot i{display:inline-block;width:8px;height:8px;background:#f4d46e;margin:0 6px 0 14px;border-radius:1px}
#ams .aFoot i:first-child{margin-left:0}
#ams .aFoot i:nth-child(2){background:#ff9b49}
#ams .aFoot i:nth-child(3){background:#ff705e}
#ams .aFoot i:nth-child(4){background:#ff3648}
#ams .aAside{background:#0a1b2a;overflow:auto;scrollbar-width:thin;scrollbar-color:#37576d #0a1b2a;touch-action:pan-y;border-left:1px solid var(--edge)}
#ams .aBlock{padding:16px clamp(15px,1.5vw,25px);border-bottom:1px solid var(--edge)}
#ams .aBlock:last-child{border:0}
#ams .aBlock .aBand{margin-bottom:11px}
#ams .aBlock .aBand button{font-size:12px;line-height:1;background:none;height:24px;border:0;padding:0;color:#9acbe3}
#ams .aLine{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:7px 0}
#ams .aLine>*{min-width:0;width:100%}
#ams .aLine label{display:flex;gap:5px;align-items:center;justify-content:space-between;font-size:12px;color:#90b7cc}
#ams .aLine input{background:#071523;font:13px var(--mono);flex:1;padding:0 4px}
#ams .aName{margin:12px 0;gap:10px;flex-wrap:wrap}
#ams #aTitle{color:#e8f8ff;font-size:19px}
#ams #aPart{font-size:12px;color:#9ec0d4}
#ams #aFlag{font-size:12px;font-weight:600}
#ams .aStats{display:grid;grid-template-columns:1fr 1fr;gap:13px 10px;border-block:1px solid #6eabc725;padding:12px 0}
#ams .aStats span{display:block;font-size:12px;color:#9fbacb;margin-bottom:4px}
#ams .aStats strong{font-size:19px}
#ams #aBreach{color:#ff877b}
#ams #aSource,#ams #aEvidence,#ams #aMessage{font-size:12px;line-height:1.58;color:#95b7c9}
#ams #aSource,#ams #aMessage{margin-top:9px}
#ams #aEvidence{color:#b8dfec}
#ams #aRecords{max-height:148px;overflow:auto;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#3b536c #0a1b2a}
#ams #aRecords button{display:flex;align-items:center;gap:8px;text-align:left;padding:0 9px;width:100%;height:34px;margin-bottom:5px;font:12px var(--mono);color:#c4e2f4;background:#0a1421;border-color:#20384b}
#ams #aRecords button:last-child{margin-bottom:0}
#ams #aRecords button[data-on="1"]{background:#183443;border-color:#457587}
#ams #aRecords i{width:7px;height:7px;border-radius:50%}
#ams #aRecords span{margin-left:auto}
#ams #aRecords:empty:after{content:"暂无板面损伤记录";font-size:12px;color:#91afc2}
#ams .aLoss{position:absolute;inset:0;background:#091421;display:grid;place-items:center;color:#ffbd86}
#ams #aMessage[data-fail="1"]{color:#ffb68b}
@media(max-width:940px){
 #ams .aMetrics>div{padding:0 10px;gap:6px}
 #ams .aTop{gap:10px}#ams .aMetrics strong{font-size:16px}
 #ams #aXYZ{max-width:180px}
}
@media(max-width:760px),(max-height:525px){
 #ams{overflow:auto;touch-action:pan-y;background:none}
 #ams .aBody{display:flex;flex-direction:column;flex:none;min-height:auto}
 #ams .aMain{display:flex;flex-direction:column;flex:none}
 #ams .aStage{height:clamp(220px,34svh,370px);flex:none;min-height:220px}
 #ams .aScan{height:clamp(225px,31svh,350px);flex:none;padding:12px}
 #ams .aAside{overflow:visible;flex:none;border-left:0;border-top:1px solid var(--edge);padding-bottom:14px}
 #ams .aTop{height:67px;gap:8px;padding:0 12px}
 #ams .aBrand svg,#ams .aMetrics,#ams .aTop button span{display:none}
 #ams .aReview{font-size:10px}
 #ams .aBrand span{font-size:9px}
 #ams h2{font-size:16px}
 #ams .aTop button{height:30px;font-size:11px;padding:0 7px}
 #ams .aTools{top:12px;gap:3px;right:10px}
 #ams .aTools button{font-size:11px;padding:0 7px;height:26px}
 #ams .aCorner,#ams #aXYZ{display:none}
 #ams .aSight{top:16px}
 #ams .aHint{font-size:11px;bottom:14px}
 #ams .aZoom{bottom:10px}#ams .aZoom button{height:26px;width:26px}
 #ams .aBand{gap:6px}
 #ams .aK,#ams #aDims{font-size:11px;letter-spacing:.4px}
 #ams .aFoot{font-size:10px;flex-wrap:wrap}#ams .aFoot i{margin:0 4px 0 8px}
 #ams .aStats{gap:9px}
 #ams .aBlock{padding:13px 15px}
 #ams .aBlock .aBand{margin-bottom:7px}
 #flagUI #aMarker{top:57px;right:3%;font-size:11px;height:24px}
 #flagUI .aStamp{display:none}
}
@media(max-width:380px){#ams .aReview em{display:none}#ams .aReview{max-width:50px}#ams .aFoot{font-size:9px}#ams .aBand strong{font-size:13px}}

#ams .aTop{background:#081624}
#ams #aMode{color:#95f7d5}
#ams[data-trial="1"] #aMode,#ams[data-trial="1"] #aEditor{color:#ffbc84}
#ams[data-trial="1"] .aTop{border-bottom-color:#8c613d}
#ams .aScan button{font-size:11px;height:25px;padding:0 7px}
#ams .aLine button{padding:0 5px}
#ams #aRecords .aNote{display:block;color:#96bed3;font:12px/1.6 system-ui,sans-serif}
#ams .aPointer,#ams .aHint,#ams .aCorner{pointer-events:none}
#flagUI #aLaunch.alarm{color:#ffad87;border-color:#f98c64}
#flagUI #ams .aExperiment button[data-a=mode]{color:#7af6d7}
#flagUI[data-survey="open"] #ams strong{letter-spacing:0}
#ams .aLoss{z-index:4}
#ams[data-off="1"] .aScan,#ams[data-off="1"] .aAside{visibility:hidden}
#ams[data-off="1"]{background:#061422}
@media(max-width:760px){
 #ams .aTop{position:sticky;top:0;z-index:6}
 #ams .aBrand{min-width:max-content}
 #ams .aScan .aK{font-size:0}
 #ams .aScan .aK:after{content:"展开图";font-size:11px}
 #ams .aBand{gap:5px}
 #ams .aScan button{padding-inline:4px}
 #ams #aDims{font-size:10px}
 #ams .aScan .aBand strong{font-size:12px}
 #ams .aFoot{font-size:10px}
}
@media(max-width:395px){#ams .aTop{gap:5px;padding:0 8px}#ams .aTop button{padding:0 5px}#ams .aBrand span{letter-spacing:.5px;font-size:8px}#ams .aScan .aK{display:none}#ams .aFoot{font-size:9px}}
`
