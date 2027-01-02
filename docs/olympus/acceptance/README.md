# 奥林匹斯号 · 增量验收

**V0.53.0 起**　[全舰通行](../passage-530.md)按原依赖与触发规则，新增前环、舰桥与接应、双舷气闸、货线与库存、检修廊和母港的实体专项，保留 05 至 08。见 [plan.py](../../../projects/astra/olympus/acceptance/plan.py) 与[模块表](modules.md)。跨区使用 [fleetPassage.mjs](../../../projects/astra/olympus/acceptance/fleetPassage.mjs) 复核 17 组任务及控制器。图上路径、实走、实页、空目录恢复分开留证。L03 用新旧两次全量拓扑检查。原 043 和 044 测量入口由 [portSurvey.py](../../../projects/astra/olympus/acceptance/portSurvey.py) 调用，原限值、整表、历史摘要及新旧距离逐项核准。

2.30 六批各自从上一合格点选测，均有共享风险。正式交付按 V0.52.3 至 V0.53.0 的合并变化再全检。六批计一次正式版，原 V0.54.0 固定全检节点照常。重要结构、公共系统、里程碑、影响不明仍提前全检。执行步骤见[第二轮验收流程](execution.md)。

**施工默认入口**　[第二轮执行说明](execution.md) · [执行器](../../../projects/astra/olympus/acceptance/run.py)。原 `plan.py` 选测，`--focus` 指定各前置阶段首项。专项通过才并行回归，附加任务共用额度。预览、估时和旧日志复核均不算新实测。下列选测、风险升级、正式版核心和恢复要求全部保留。

**V0.52.3 起**　[06 双舷机库医疗转运](../lift-523.md)按 HGR、MED 与核心安全加测 [liftMesh.mjs](../../../projects/astra/olympus/acceptance/liftMesh.mjs) 和 [liftRelease.py](../../../projects/astra/olympus/acceptance/liftRelease.py)。核四梯实体截面、过桥、握持、过门、损管面板、离岗制停、两次人工确认和交接。另核 05 冲突、R01 与接诊。第五版周期和风险触发保持不变。

**V0.52.2 起**　[08 号下层避难](../refuge-522.md)接入原两部人员井。以 [refugeMesh.mjs](../../../projects/astra/olympus/acceptance/refugeMesh.mjs)校核轿厢、入口、四席及人体包络，以 [refugeRelease.py](../../../projects/astra/olympus/acceptance/refugeRelease.py)复验实舰派遣、断电制动、人工盘车、供气供电、05 互锁、离岗与逐人接收。另核 1 至 4 人、拒绝第五席、超时记录及双井双向失电。与 05、07 共用的时段须检验交接前拒绝抢占。共享通行、损管或供电变更触发全检。保留 V0.54.0 固定节点。

**V0.52.1 起**　[05 号主轴绕行](../bypass-521.md)随 G01 及核心验收加入 [bypassMesh.mjs](../../../projects/astra/olympus/acceptance/bypassMesh.mjs) 与 [bypassRelease.py](../../../projects/astra/olympus/acceptance/bypassRelease.py)。复查六个固定框净宽、门扇、人员与含灯车体包络、零速转角、制动、短井借道、双断待援、离岗、手动复核及实页。改动 05 位置保护与手动恢复时，另行运行 [bypassFailure.mjs](../../../projects/astra/olympus/acceptance/bypassFailure.mjs)，在集结、门扇运动、车体回转与回泊过程中切断反馈。共享通行和供电触发本版全检，保留 V0.54.0 固定节点。

**V0.52.0 起**　[07 号出口](../shaft-520.md)随医疗及核心验收加入 [shaftMesh.mjs](../../../projects/astra/olympus/acceptance/shaftMesh.mjs) 和 [shaftRelease.py](../../../projects/astra/olympus/acceptance/shaftRelease.py)。以两个独立适岗班次验证双向集结和离岗转运，核原门关闭后实走两井往返、补休、故障复通、超限和窄屏实页。对 shaftLimits、shaftSequence、shaftTraffic、medical07 及既有盖亚和医疗测试做关联复验。0.125 秒网格复算另查手掌、鞋尖、门框与半闭门槛。[五项故障专项](../../../projects/astra/olympus/acceptance/shaftFailure.mjs)在改动 07 联锁时另行复跑。公共通行和累计第五版双重触发全检，V0.54.0 固定节点保留。

**V0.51.5 起**　[工程整理](../maintenance-220.md)增加架构、路网与工作区检查。按[模块表](modules.md)登记 runtime 和 parts 的相对路径。程序检查读实际构建输入，独立检查从 view 解析 ESM，排查循环、运行中误引评审和未接入源码。路网检查比较 48 种配装的路段、代价、下一跳与圆台往返。签名变化须先逐项核对和复验。专项几何及实页验收仍需执行。

**V0.51.4 起**　[整板和单机告警](../flagship-514.md)联测旗舰指挥与推进。确认实况优先、失电、复测、熄灯和独立演练。

**V0.51.3 起**　FLAG 增加 [逐板测绘](../flagship-513.md)。运行 acceptance/armourRelease.py 检查三档配型、板号、开口、独立演练、单板复测、巡检和原位返回。用正式页补验跨缝描边、恢复测绘及导出模型。

**V0.51.2 起**　FLAG 增加 holoSignals、holoControl、holoMesh、holoRig 和 acceptance/holoRelease.py。共用电力、主循环或通行变更按规则升级全检。在独立浏览器内走到 brHolo，核对观察位置、双环相位、外片故障与检漏、机库火警和主梯故障。成品另查真实 WebGL、舰长席和手机布局。新增站点不开放传送，现为 138 个目的地、128 个可选传送点。

**V0.51.1 起**　FLAG 加入三层检查。flagFloor.test.js 从舱内各站位检查连通与离开引导线后的返程。flagSkin.mjs 对实装三角面检查脚下支撑、身体和底衬。flagWalk.py 关闭传送并用真实输入通行。保留原有门禁、独立接应、整舰外部净空与线路测试。共享通行变更触发全检。详见[适用边界和复现](../flagship-511.md)。

**V0.51.0 起**　FLAG 登记 D++。共享升降机、损管或重大结构变化按全检执行。实页验收含 flagshipRelease.py。用正式页导出整舰后运行 flagClearance.mjs，核定左右闸、三段窗、梁、接应线与配平。V0.49.0 的五版周期不变。

**V0.50.2 起**　共享前轴损管、保安与配平输入归入 ZEUS。全检及有关选测按计划运行 zeusRelease.py、closeoutRelease.py、foreRelease.py。核关闭传送的两端清点、失联就地硬停、配平 192 组与真实页面。原 2.01 评审仍保留。程序通过与舰长签收分列。

**V0.50.1 起**　完整验收另运行 `python3 -B projects/astra/olympus/acceptance/closeoutRelease.py`，核四项安全修复。保留档案 1.99 的故障版复现脚本及历史输入，现役复验用[第一阶段方法](../closeout-1.md)。

**V0.49.0**　MED 登记[依赖表](modules.md)。首轮五版周期覆盖 V0.45.0 至 V0.49.0。全检加 `python3 -B projects/astra/olympus/acceptance/medicalRelease.py`，检查四站通行、满编、护送和离岗监护。用 `node projects/astra/olympus/acceptance/medicalHandover.mjs` 联验现役班表、G11 授权、补休、静稳交班和旧档接入。下轮周期截止 V0.54.0，重大改动随时提前触发。

**V0.48.0**　GAIA 为入驻里程碑，按既有规则合并全检。正式版新增 `python3 -B projects/astra/olympus/acceptance/gaiaRelease.py`。离线运行需 Python Playwright 和系统 Chromium。

**V0.47.0 首件**　FORGE 登记在[依赖表](modules.md)。正式回归包含 forgeRelease.py。原批取自得墨忒耳，独立 V6，旧单不得覆盖。[实装](../forge.md)

**V0.46.0 单批**　ORE 纳入接口选测。跨环水务先按存档实际代际复核，另验原代不变。[实装](../demeter.md) · [十岗、V4 和 V5](../../../projects/astra/olympus/acceptance/oreRelease.py)。

[工程档案](../README.md) · [设计规范](../design-standard.md) · [模块依赖表](modules.md) · [历史验收记录](history.md) · [发布与恢复](../../library/RECOVERY.md)

**V0.44.0 是首次完整验收基线。V0.45.0 起，施工按改动验证，正式版收口时合并各阶段结果，每五个正式运行版本做一次全舰完整验收。** 正常排期为 V0.49.0、V0.54.0。讨论、评审、档案修订和施工提交均不计次。遇到下列风险立即升级，提前全检不推迟既定节点。沿用[三个执行等级](../../../HANDOFF.md#三个执行等级)。

## 先按变化确定范围

| 变化 | 至少复验 | 可以沿用的范围 |
|---|---|---|
| 文字、命名、计划、交接 | 设定、编号、链接、版本、日志和可恢复备份。改到搜索、按钮或编号映射也要实测对应功能 | 运行输入不变时沿用现役验收 |
| 局部外观或界面 | 实际绘制、窄屏、操作和读数，核对尺寸、遮挡、碰撞及可达性 | 无变化的动力、库存和远端舱段 |
| 单台设备 | 正常、停机、故障、复位、离岗及直接相连设备。核对资源收支、交接、唯一签收 | 独立且无共同故障或资源影响的设备 |
| 新模块或局部扩建 | 新功能与接口专项、上下游、实体往返、故障退路、静态和运动净距，检查船员与改装预留 | 经核对未受影响的旧设施 |
| 共享规则、重大结构、里程碑或影响不明 | 升级全舰完整验收，加入新风险专项 | 旧记录只作对照 |

**立即升级的情形**包括统一舰时、公共配电与散热、全舰舱压、公共库存及存档迁移、跨区安全联锁、主通路或主承力结构、构建与运行依赖变更，以及船员入驻等重要里程碑。普通设备使用原供电接口仅查支路和联动。若改动公共分配策略，立即核全舰失电、复电和负载。发现跨区异常、测试与现场矛盾或基线失效，先停止复用，查清并补验。不能限定影响时按完整范围处理。

## 施工与发布分开验

1. **施工前**　取最近通过的正式记录，核对版本、备份及实际差异。先读[依赖表](modules.md)相关行，查物理相邻、信号、流体、电热、人员、物流、共用故障和存档。新增模块要补源文件、案例、接口及专项。对新风险先定通过条件。
2. **每阶段**　可从有合格记录的上一检查点起算，检查改动组、直接接口和引用变更文件的测试。间接关联逐项补验或写明复用依据。来自同一候选、输入、依赖、工况、测试方法与环境等价且已通过的结果可合并一次。同一风险只跑一遍有效全检。后续改动使有关证据失效时重新验证。
3. **每个正式运行版**　从上一个已验收运行版重新汇总全部差异，不能只核末次提交。合并受影响项、下方核心安全检查、实装页面和恢复验证。核对成品、构建输入、锁文件、模型、档案、体检、日志、标签及双端备份。检查点可复用，候选版的核心安全和实际恢复必须有本版证据。
4. **完整验收**　覆盖全部已登记源码测试和浏览器场景、[撤离与无传送往返](../continuous-access.md#维护者复测)、原案及实装几何、旋转与冷移、旧库存兼容、成品显示和恢复复验。以[基线复验命令](../../library/RECOVERY.md#波塞冬固定试验管与库存恢复)为起点，加上后续各版新增专项。不能锁死在 92 个文件或 10 个场景。
5. **记录与结论**　按[留档方法](history.md#后续怎样留档)列出实测、复用、待判定、失败与限制。漏项、失败、证据不全或恢复失败时暂停发布或归档确认，保留最近合格版本。修复后重测受影响范围，涉及公共安全时升级。不得把只读选测、跳过或尚未施工记为通过。

### 正式版核心安全

- **实体通行**　关闭传送，同一人从住舱经 P01 出舰、S01 回舰，到岗操作并返回。至少验证 P-01 双岗代表路线，另走本版所有新增或改变的通路和故障退路。观察镜头不能充当人员移动。
- **系统协同**　核舰时、离岗、收面板、失电保位与应急供能、热控、隔离与人工复通、库存恢复和唯一签收。保护 B1 独立回运、同批互斥、X02 盲板及母港 C 检修空间。出现物理交集做实装净距和全行程复算。
- **运行和恢复**　用独立存档检查正式网页、主入口与固定版本、版本兼容、演练隔离和真实绘制。按[恢复规则](../../library/RECOVERY.md#发布和清理)从空目录解包重建、比对并复测。保留旧版、GitHub、00 / 03 / 08 备份和 SHA-256 校验。增量验收不改变正式工程包和六阶段源码包要求。

## 工具用法

在仓库根目录用 Python 3.9 以上和标准库运行[只读选测](../../../projects/astra/olympus/acceptance/plan.py)。默认比较历史输入指纹与当前文件，含未提交变更。无需启动三维场景。

```bash
# 当前阶段。需要明细时加 --json
python3 -B projects/astra/olympus/acceptance/plan.py

# 已复验的阶段检查点，仅在 Git 工作区使用。这里用正式基线举例
python3 -B projects/astra/olympus/acceptance/plan.py --since 72ca795

# 预演，文件仅为示例
python3 -B projects/astra/olympus/acceptance/plan.py --paths analysisRoom.js loop.js waterStation.js poseidon.js --release v0.46.0 --json

# 正式发布前按真实变更选测，额外核对后环总仓和回收
python3 -B projects/astra/olympus/acceptance/plan.py --release v0.46.0 --include R02 --include W06 --json
```

- `--json` 给出改动、关联、间接待判定、测试和推荐命令。在隔离环境准备依赖，先构建对应版本，再执行适用命令及现场检查。`walk.py --pilot --water` 可合并专项并去重。`--operations` 始终全选，`--pressure` 同测工作点。生成计划不执行测试，不写文件。
- `--risk shared`、`--risk structure`、`--risk milestone` 或 `--risk uncertain` 立即全检。`--include` 只追加范围。工具覆盖表内代码、入口、已登记构建输入和静态相对引用。几何相邻、动态加载、资源、外部脚本、测试夹具和依赖表自身变更需人工复核，重新评估相应历史证据。漏登、缺件或记录断链时先修复，再决定复用。
- `--since` 仅限最近验收提交至当前 HEAD 之间的有效祖先，需有对应实测记录。`--paths` 仅供估算。发布不能用检查点缩短范围，预演不能生成验收草稿。改动工具或表格后运行 `python3 -B projects/astra/olympus/acceptance/test_plan.py`，核对涉及的真实专项。
