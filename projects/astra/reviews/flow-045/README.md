# 洁污分流与旋转接口 · 独立评审

[提案、尺寸和已知接触面](../../../../docs/olympus/flow-045.md) · [交互页](https://askio78.github.io/digital-universe/docs/olympus/flow-045.html#joint) · [档案恢复](../../../../docs/library/RECOVERY.md)。本目录仅供 V0.45.0 方案评审。现役 `v0.44.0`，档案 1.84，未授权施工。离线可用 WebGL 2 浏览器直接打开 `docs/olympus/flow-045.html`，没有在线素材依赖。

## 复查

在项目根目录执行。沿用 `projects/astra` 锁定的 Three.js、esbuild 和 Node 24 工具链。干净副本可先在 `projects/astra` 下执行 `npm ci --no-audit --no-fund`。测量另需 Python 3、NumPy 与 C++17。单人实走另需 Playwright 和 Chromium，可通过 `CHROMIUM` 指定程序位置。

```sh
python3 -B projects/astra/olympus/acceptance/plan.py --json
review=projects/astra/reviews/flow-045
python3 -B "$review/audit.py"
python3 -B "$review/access.py"
node "$review/build.mjs"
```

- `plan.py` 检查运行输入。档案提交预期 `no-runtime-change`。这只说明无需按运行差异派发测试，仍要做本目录专项。若输入变化须重算关联。
- `audit.py` 先调 `verify.mjs`，从现役路径、B1、固定试验管、循环账、总仓与货运接驳读取约束。复用 043 的 `survey.mjs --live`、网格距离内核与 044 的路网工具，不调用整舰运行套件。默认比对 [clearances.json](clearances.json)，仅在设计复查后用 `--record` 显式重录。
- `access.py` 从现役验收工具读取既有步行断言，额外观测后环角度。临时无头会话只跑 A01、换舷、M01、M02、LC-01、E02、W05、S04 和返程。个人档案不参与。验证的是现役单人通行。
- `build.mjs` 以同目录 `viewer.js` 为入口，内嵌样式、Three.js、图例、测量摘要、四视图与许可，写出独立 HTML。先还原同提交的 `flow-045.jpg` 再构建。图册、四视图和表格为归档成品，不由该命令覆盖。编译后按根目录 `SHA256SUMS` 比对。
- `#joint`、`#map`、`#lab`、`#ring`、`#cargo`、`#crew`、`#safety` 为七章，斜杠后为从 0 起算的视角编号。`#ring/3` 固定在 45°。浏览器专项另检查折叠、触控布局、图签、相位、旋转、复位、切页、离线和 WebGL 2 不可用时的图册入口。

## 如何读测量值

`plan.js` 采用舰体坐标，X 向舰尾增加。后环转轴为 X，动段以零相位列点，接头为同轴独立环槽。`handling` 为展开总仓坐标（弧长、高度、100 加横向偏移），`upperPort` 将顶管高度换成半径。货运分步图不按比例。夹具、阀组和环盒外饰为示意。

1. `lengths` 是折线中心长度。`branch`、`retained`、`fluidGaps` 和 `clearRuns` 比较实装三角面、预留体或路径包络。`busy` 逐段列明接入与穿接区域。`interfaces` 包含这些接触，不能把自由段的正净距外推到全线。`formerBlind` 对应早期 M01 草图。
2. `rejected` 为两处未采用的径向直段，每行依次是 X、后环相位角度和到桁架的距离。按现役桁架三角边求交，再核验该相位。`fullTurnLowerBound` 在 X 与半径平面比较全周扫掠与本次固定网格的保守包围区间。长三角面细分后仍覆盖原面，按米圆整至四位。测量对象为转管外包络，排除随动环体，不含尚未设计的紧固件和支架。
3. 两条管线各取 720 相位复算接口半径和长度。`spoke` 取同转的半径 29 至 80 直段。`hubSkin`、`outerSkin` 的零值标明穿接需求。`stator_at_zero` 只表示零相位。`carAxial`、`bearingAxial` 取轴向投影。
4. `storage` 以空闲阀门、开启双闸及空货架建模，W03 至 W05 动件另验。`clamp`、`cleanHatch` 与 `wasteHatch` 接触须另审。`afterLowering`、`afterLifting` 仅覆盖下放或提离后、避开顶板开口的单件路径，净罐与残料包络分别为 0.394 × 0.454 × 0.36 和 0.42 × 0.38 × 0.45。净距不能代表机械手与压界验收。
5. 水冰批次只在内存中调用现役入账、清洗、销位和重载逻辑。未来的反向货运、灰水处理、跨环液压、堵漏联锁和新存档均未实现或验收。
