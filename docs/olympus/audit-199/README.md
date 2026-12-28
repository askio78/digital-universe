# 奥林匹斯号 · 母舰十组排查　1.99

**2026-12-28　/　待舰长审阅　/　未施工、未复验、未签收**

[在线筛选](https://askio78.github.io/digital-universe/docs/olympus/audit-199/) · [11 页报告](Olympus-Audit-1.99.pdf) · [37 页签排查表](Olympus-Audit-1.99.xlsx) · [十组范围](../mother-audit.md) · [历史验收](../acceptance/history.md) · [原始定案索引](../../../DECISIONS.md) · [恢复](../../library/RECOVERY.md)

常态下可以关掉快捷传送，步行出入母舰并到达开放工位。双舱受困、交回调度和生活保障出现四项可复现故障，母舰暂不能签收。 **建议先处理 #01 至 #04。** 六批都只是提议。舰长始终拥有最高指挥权。保留 B1 原线、上置双舷机库、母港 C 中空一体框架、水平侧舰和居中 01。保留检修、改装与左舷工业空间。地表往返、三艘子舰全面接通及远航继续暂停。

## 证据口径

本轮在现役 [V0.50.0](https://github.com/askio78/digital-universe/tree/8fce506df1999efcf5341179007f98cc15c6ac9d) 与档案 [1.98](https://github.com/askio78/digital-universe/tree/58d816aee27004c41a9f3288fbbebfe52acba0f8) 上做增量排查。原始工程档案 1.7 的七项技术方向和早期建造表的 13 项通行验收条件逐条列在工作表中。早期的舰型、人口和寿命推演沿用历史身份。后续批准的 680 米本舰、12 名国际舰员加舰长、五型工蚁等为现役对照。原稿与私有备份信息不写入公开报告。

- **复用**　[完整快照](../acceptance/history/v0.50.0.json) 的 357 个输入及 12 个交付物逐一比对。原全检有 119 个测试文件、10 项浏览器检查。复用[无缝通行](../continuous-access.md)、[压力](../pressure.md)、[医疗](../medical.md)、[首件](../forge.md)和[指挥](../zeus.md)等同版证据。关闭传送实走的范围是 131 个常设目的地及两个选装接口。
- **补查**　3 档弧底 × 16 个机位 × 133 站，共 6,384 项双向路网核对，断路 0。双舱各 6 个工况，16 路独立送断电检查，8 类电热场景，9 组生活储备，隔离页面两次，七日联算一次。页面探针只运行逻辑与输入，不做 GPU 画质和性能结论。
- **留待验证**　133 个站点对 21 个损管区的坐标判断有 21 个未命中、8 个多重命中。包括外部、通道和重叠作业区，不能据此声称缺 21 个气密区。需结合门、轴段和实际压力边界复核。通路存在不能证明人员与担架共车、整柜运输或烟气封锁时的撤离能力。

## 十组与问题编号

状态限定于相应证据。每条问题的原设定、实际表现、风险、修复建议、复验条件和源码入口见链接。

| 组别 | 范围 | 状态 | 问题 |
|---|---|---|---|
| 01 | [舰体与总装](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#g01) | 待核 | #10、#15 |
| 02 | [连续通行](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#g02) | 已运行 | #11、#15、#18 |
| 03 | [舱压与撤离](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#g03) | 故障 | #01、#07、#08 |
| 04 | [能源与热控](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#g04) | 局部试验 | #05、#06、#09 |
| 05 | [指挥与监督](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#g05) | 故障 | #02、#05、#11、#20 |
| 06 | [生态与生活](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#g06) | 故障 | #03、#04、#09、#14 |
| 07 | [舰员与医疗](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#g07) | 局部试验 | #08、#12、#13 |
| 08 | [物流与工业](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#g08) | 局部试验 | #14、#16 |
| 09 | [机库和母港](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#g09) | 局部试验 | #10、#17、#19 |
| 10 | [交付与持续运行](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#g10) | 局部试验 | #18、#19、#20 |

## 问题台账

P0 为四项已复现故障，P1 为十项安全或功能问题，P2 为六项能力边界、资料和后续验证工作。当前各行修复提交、复验和签收均未发生。备份见档案 1.99 增量以及 08 同短号回读报告。

| 编号 | 优先级 | 性质 | 问题 | 关联组 | 源码 |
|---|---|---|---|---|---|
| #01 | P0 | 故障 | [两个出口都堵了，待援计时没启动](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f01) | 03 | [zeusBays.js#L72](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/zeusBays.js#L72) |
| #02 | P0 | 故障 | [余氧耗尽仍可交回调度](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f02) | 05 | [zeusRelief.js#L14](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/zeusRelief.js#L14) |
| #03 | P0 | 故障 | [切断水务后仍能批准满编](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f03) | 06 | [gaiaHome.js#L89](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/gaiaHome.js#L89) |
| #04 | P0 | 故障 | [净水短缺会冻结其他生活消耗](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f04) | 06 | [gaiaHome.js#L10](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/gaiaHome.js#L10) |
| #05 | P1 | 局部试验 | [双舱有分路，仍会同时失去主冷却](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f05) | 04 05 | [prometheus.js#L49](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/prometheus.js#L49) |
| #06 | P1 | 局部试验 | [复位成功时电池可能接近空电](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f06) | 04 | [zeusBays.js#L77](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/zeusBays.js#L77) |
| #07 | P1 | 缺失 | [双舱封闭没有覆盖真实主轴失压](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f07) | 03 | [pressureSpec.js#L45](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/pressureSpec.js#L45) |
| #08 | P1 | 缺失 | [共用路段中断后缺独立接应](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f08) | 03 07 | [pressureSpec.js#L94](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/pressureSpec.js#L94) |
| #09 | P1 | 局部试验 | [七日试住缺少主燃料联算](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f09) | 04 06 | [powerSpec.js#L4](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/powerSpec.js#L4) |
| #10 | P1 | 待核 | [局部配平不能判定全舰重心](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f10) | 01 09 | [zeusBays.js#L10](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/zeusBays.js#L10) |
| #11 | P1 | 局部试验 | [部分信号只有状态摘要](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f11) | 02 05 | [zeusSignals.js#L14](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/zeusSignals.js#L14) |
| #12 | P1 | 局部试验 | [病患来源和医材周转受限](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f12) | 07 | [medicalPlant.js#L40](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/medicalPlant.js#L40) |
| #13 | P1 | 待核 | [人员与工蚁不能只按路径估算](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f13) | 07 | [gaiaCrew.js#L47](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/gaiaCrew.js#L47) |
| #14 | P1 | 缺失 | [生活和工业之间缺合格交接](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f14) | 06 08 | [gaiaHome.js#L4](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/gaiaHome.js#L4) |
| #15 | P2 | 缺失 | [双舱剖面与综合规划缺入口](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f15) | 01 02 | [atlas.js#L63](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/atlas.js#L63) |
| #16 | P2 | 局部试验 | [单批首件和分类暂存未形成持续维修](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f16) | 08 | [forgeLedger.js#L1](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/forgeLedger.js#L1) |
| #17 | P2 | 预留 | [机库和母港验收边界须分开](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f17) | 09 | [portTransit.js#L62](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/portTransit.js#L62) |
| #18 | P2 | 待核 | [目标设备三轮性能未形成证据](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f18) | 02 10 | [view.js#L1957](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/view.js#L1957) |
| #19 | P2 | 待核 | [旧入口和摘要易被当成现役](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f19) | 09 10 | [view.js#L1828](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/view.js#L1828) |
| #20 | P2 | 局部试验 | [分档恢复尚不支持整船断点续航](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f20) | 05 10 | [zeusRelief.js#L61](https://github.com/askio78/digital-universe/blob/8fce506df1999efcf5341179007f98cc15c6ac9d/projects/astra/olympus/zeusRelief.js#L61) |

## 四项复现

| 编号 | 复现与对照 | 记录 |
|---|---|---|
| #01 | 禁用快捷传送，从 L01 走到 Z。依次停用 Z1、Z2。过 60 舰秒，1 人余氧仍为 1,800 秒且警报为空。恢复双门改用封轴指令，余氧按时下降。控制器对 A 重复同样的对照。 | [界面](evidence/ui.json) · [双舱矩阵](evidence/facts.json) |
| #02 | 封轴超出单人 1,800 秒预算。解除封闭后人仍在、报警未清，按接管、核账、交回。记录显示“舰长已交回”，人工模式已退。随后步行离开。 | [交回动作](evidence/rescue.json) |
| #03 | 断开水务，确认支路停供。连续在盖亚页先试住再批准两次。含舰长总人数 5 → 8 → 13。 | [生活控制台](evidence/ui.json) |
| #04 | 独立 5 人模型断水，每步 1 小时。普通生命母线仍工作。到 175 小时只入账 172 小时，水短缺后氧和干粮同时停扣。 | [控制器 short](evidence/facts.json) |

## 三项重点与原案边界

1. **主轴及援救**　Z 在 X118，A 在 X146。X114、122、142、150 四个门都接同一前轴。四个逃生目标为 ax100、ax118、dc1、dc2。现有 AX 在 X341–359，双舱前室的 101 kPa 参考不能代表前轴失压。双井共 BR、X02 共 G01、M02 与 O2 分闸后共桥、医疗共 R01。须区分改道、避难、外援接应和已撤离。
2. **共同故障**　两舱有各自开关、备用电量和热缓冲。双泵停运时两台主机均退出。停泵 2,160 秒后试门 1 秒，恢复一泵并黑启动，30 秒时尝试复位被拒。继续推进 0.5 加 360 秒，复位运行 1 秒后各约 0.096 kWh。再次停泵，Z 和 A 分别在第 58 和 87 秒断电。满电冷态的 32 和 36 分钟上限不能套用。未证明线束、火区、冷源及桥端相互独立。
3. **配平**　新增 9.6 t，横向矩抵消，新增质心 X132，关于 X340 的纵向质量矩 −1,996.8 t·m。设改装前全舰质量为 M₀（t）、质心为 X₀（m），则纵向位移 ΔX = 9.6 × (132 − X₀) / (M₀ + 9.6)。X340 只是几何参考。门角 140.59 / 160 kN，支脚 22.07 / 28 kN 均为仿真值，不能据此认定整舰超限或安全。

**七日供给**　[七日计算](evidence/week.json) 的 13 人、双环与双舱常开工况中，第 8,257 分钟末水务已断，第 9,441 分钟首次水量不足。这是从初始库存开始、按分钟推进的供电和生活库存联算。没有加入升降、工业等额外负荷。主燃料可发电 1,296,000 MJ，七日差额约 286,157 MJ。只算固定 80% 回水时第七天还剩 88.8 kg 净水，这一差异正是扩编需要联算的原因。 关双环的 2.236 MW 只做静态比较，主燃料约 6.71 天。应急机并不保证水务。改变负载和回水率须重算。

**保留现役成果**　上置 HL / HR 共 16 个标准位及两个通高工位，实艇 EX-01 一艘。旧 D01 输送入口仍指向物流，未发现需要再造一套机库的证据。母港 C 的 01 居中、02 和 03 水平，弧底 18 / 24 / 30 m 对应 01 的 Y 为 −94 / −88 / −82 m。两肩 Z 为 ±62 m。B1 原线穿双侧承力短颈之间，原加强筋和检修面保留。B1 与 P-01 分账，01 试泊、02 / 03 接收与冷移不代表三艘全面接通。赫尔墨斯远航规划仍属后续。保留本舰导航余量和返航安全接口的核查。

## 离线复核

在 1.99 对应的工程副本根目录执行，沿用 Node 24、工程依赖、Python 3、Playwright 和系统 Chromium。脚本向标准输出写结果，不修改项目或用户存档。浏览器脚本在隔离页复用原验收探针，拦截全部外部请求，取最后一行 JSON 即可。只需复查相关项。

```sh
d=docs/olympus/audit-199/evidence
python3 -B projects/astra/olympus/acceptance/plan.py --json
node "$d/audit.mjs"
node "$d/endurance.mjs"
python3 -B "$d/followup.py"
python3 -B "$d/followup.py" --rescue
```

依次对照 [facts](evidence/facts.json)、[week](evidence/week.json)、[ui](evidence/ui.json) 和 [rescue](evidence/rescue.json)。脚本锁定故障版，用于复现。脚本正常退出只表示取证完成。后续修复须在新提交上按工作表中的期望结果另做回归，不能改写已有故障记录。

本轮只追加排查资料和档案日志。无运行版增量，不占周期。表格第 1–25 页保留原始记录和公式，第 26 页为十组排查，后附 11 页。批准前不改母舰、图纸或运行设定。
