# 05 号主轴绕行 · 二级动态评审 2.23

[打开三维评审](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/) · [母舰定位](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#ship) · [原始评审点](https://askio78.github.io/digital-universe/docs/olympus/transit-219/#site/5) · [复算数据](checks.json) · [重建与测试](../../../projects/astra/reviews/bypass-223/README.md)

**建议保留三支路，损管组优先，货车分时反向通过。** 本次等舰长确认。现役仍为 V0.52.0，未改变实舰通行、气密程序、航次或标签。

![05 号绕行与门组会车复核](bypass.jpg)

拖动旋转，滚轮或双指缩放，右键平移，双击复位。点门位放大，点进度节点定格，空格播放或暂停。右侧近景跟随当前通行者，窄屏向下滚动可看近景和车宽试算。网页打包了全部资源，下载 index.html 即可离线打开。须启用 WebGL 2。

## 舰长复核顺序

| 工况 | 从 X316 出发 | 应看到什么 |
|---|---|---|
| [正常通行](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#normal) | 216 m，到 X524 后转入动力间 | 主轴直接通过 X341–359，G01 保持备用 |
| [主轴隔离](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#fault) | 259 m，增加 43 m | 退 3 m，经 X313 的 A、B 门，走右舷外廊 74 m，通过 X342 卷闸，在 X387 依次过 B、A 门，沿主轴到动力间 |
| [前支分流](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#front) | 395 m，指定 X245 入口 | 前支途经 X290、X342 两处卷闸，也依赖 G01。它是调度备选，不代表入口损坏后的全图最短路 |
| [双路中断](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#dual) | 不派往动力间，至 DC-01 为 18.53 m | 三支共封，前站清点、呼叫，保留后站及两处扩建位。[待援定格](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#wait)不会自动复通或记作获救 |

## 先看门框，再看队尾

[中支净宽](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#gate) · [反向货车](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#cart) · [紧跟损管组](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#follow) · [全程](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#full)

- 3.16 m 是损管门组参数。现役 G01 双扇全开时，固定侧框决定净宽，2 × (1.40 − 0.67 ÷ 2) = **2.13 m**。三支各两道门共 12 个侧框按模型复查。白尺为净宽，青、橙条为人车宽度，红条为不足量。红框指会车不足，红斜纹长段指隔离。
- 试算按单人宽 0.90 m、货车宽 1.24 m、长 1.64 m，两侧和人车之间各留 0.10 m。迎面需要 2.44 m，差 **310 mm**。分时单列最少余 690 mm。拖动车宽在 0.80–1.60 m 试算，0.93 m 时恰好等宽，仍保持单向轮放。此处只比较横向包络。
- 后支外货车停在 X383，车头距 X384.18 退让线 0.36 m。损管组先清空双门，队尾越过 X387 中线 3.35 m 后才给货车通行权。货车经 X387 进入外廊，从 X313 回主轴。无闸内排队，无双门同时开启。

## 边界与待确认项

复用原母舰 GLB、现役通行图、人员模型、G01 外廊、联锁门和卷闸。剖面略去顶板及部分侧墙，局部主轴、动力间和货车为评审表达。每 0.005 演示秒抽查，共 19,004 个状态。实际行进时长、制动和压差不从动画换算。

双断为出发前将现役 AX 与 G01 两种禁行边取并集，296 节点图上排除 10 条边，双向均不可达。未假设已在闸内者瞬移撤回，也未给实舰增加并发损管能力。停派后仍须现场核实气密、氧气、接应和授权。

请确认是否采用 X313 优先、X245 指定分流、X387 队尾清场后反放、双断前站待援。正式施工前需核实载具实际宽长、随身装备、转角扫掠、制动与门扇公差、在途故障清场和接应确认。07、D++ 与 2.20 整理仍待舰长复验。
