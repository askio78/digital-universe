# 奥林匹斯号 V0.51.3 · 装甲破损测绘

2026-12-30　·　工程档案 2.16　·　三级施工　·　待舰长复验

[本航次](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.3/#armour) · [舰首跨缝演练](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.3/#armour/seam) · [重力环演练](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.3/#armour/ring) · [舰长席](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.3/#flagship/capt) · [实走到圆台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.3/#walk/brHolo)

![舰首跨缝试验中两块装甲的损伤范围](../../assets/olympus/versions/v0.51.3/joint.jpg)

## 舰长复验

1. 先开「舰首跨缝演练」，确认右上角写着「独立演练」。F04-P、F05-P 同时受损。切换两条损伤记录，对照同一处破口在两块板上的不同面积。「放大破损」可看格点和贯穿包络。
2. 拖动舰体旋转，滚轮或加减按钮缩放。点上图选板，点下图查 U、V 和格点损失。点「近看选板」回到板前，点「全舰」或按 R 复位。X 可切换透视。重力环演练中，观察板号、舰体坐标与曲板展开图。
3. 演练中选一块板，点击「换板复测」，核实板号后再次确认。邻板仍然受损。用「查看历史」选择同一事件中的不同板，核对复测前轮廓。点「返回当前」恢复最新状态。
4. 点「回本航次」，确认演练无写入。正式测绘用「手描轮廓」或「导入测量」。从选中板起笔，沿破损边缘取点并闭合。无测量时保持未测。用「导出测绘」留存记录，另开同配装空白页验证恢复。
5. 实走入口关闭传送，按 K 沿原路到圆台，按 E 打开。选择「装甲测绘」，用 H 或「收起」切回圆台待机，再按 H 展开。Esc 分层返回。核对人物仍在原位，走离引导线，经左右梯脚返回。另在舰长席确认主屏和前窗无遮挡。

[七页手册](../../assets/olympus/Olympus-V0513-Guide.pdf) · [网页手册](guide-513.html) · [工程计划第 86、87 页](Olympus-V0513-Plan.xlsx) · [板面目录、字段和样例](armour-513/README.md)

## 板面如何登记

舰长已确认在 [V0.51.2 圆台](flagship-512.md) 上做逐板测绘。沿用 D++ 原圆台，投影轴线距台面 0.60 m，横向、1∶800。母舰、人员和机构各只有一套运行状态。显示层读取现役建模函数，在合批之前记录真实外表面。投影及观察视图复用几何和同一台渲染器，不新建可通行的副本。

| 组件 | 板号 | 现役板面 | 划分依据 |
| --- | --- | ---: | --- |
| 舰首装甲 | F | 56 | 七条实装装甲带各八个面，保留井口和侧通道 |
| 舰桥防护 | BR | 18 | 三段窗对应的上下活动闸片 |
| 前后重力环 | RA、RB | 96 | 每环 48 个实装外弧段 |
| 双舷机库 | HL、HR | 256 | 每舷 128 面，含外闸、上盖、底护板和端壁 |
| 母港弧甲 | C18、C24、C30 | 160 | 只用当前配型，前后弧、内外层各自编号 |
| 动力舱 | PM | 54 | 主壳外带、两侧护板和散热阵列护板 |
| 哈迪斯 | HX | 9 | 上下盖与侧板，人员廊开口保留 |
| 观景台 | O1 | 24 | 随现有机构收展的底部、前部护板 |
| 巡检甲板 | O2 | 3 | 原巡检臂三处测位 |
| 合计 | | **676** | 每一配型对应 4,204 个有效三角面 |

676 是现役模型的独立测绘板面数。连续外壳按设计装甲带和面划分，不能据此推算制造板件总数或全舰防护覆盖率。板内展开图以米为单位。跨缝实测只允许同一装甲带共面板，逐板裁切，缝隙、开口和背后结构不计面积。曲板按折面弦长展开，弧段与活动闸片分板测量。

## 哪些数据会产生告警

- **本航次**　由实际测量文件或人工描绘生成板内轮廓。母舰持有一份测绘记录，圆台、板面展开图、舰长席和外部表面按同一记录刷新。外部叠层接受深度遮挡，不加入碰撞体、承压边界或 GLB。小比例视图标出板框，实际范围以板面展开图为准。
- **巡检与故障**　O2 从原巡检臂读取经过板件的舰时，工坊演练不入本航次。现有探头没有连续测厚输出。火警、舱压、玻璃和供电仍由原损管和设备上报，不能反推装甲孔洞。记录外甲贯穿也不会自动造成内层失压。
- **冲击演练**　以指定位置、类型和半径在同一防护层的邻近板面生成可重复试验轮廓。黄色为擦蚀，橙色为凹损，橙红为裂纹，红色为贯穿。演练不写入本航次、设备故障、库存或机务工单。换回正式航次、退出或收起时移出演练画面。
- **复测与历史**　重复覆盖取并集。重叠处保留最高类别和最大局部损失。历史按事件保存各板当时的像素。回看时机构仍按当前舰时运动，只回放损伤。复测双确认只关闭本板已核实的记录，不会替代工程修复、压力检漏、复电和人员清点。

![实页测试中闭合前的七个描边点](../../assets/olympus/versions/v0.51.3/trace.jpg)

七点测试取自正式页面隔离运行的人工输入。F04-P 量得约 17.094 m²、F05-P 约 11.753 m²。两块之间留出模型原有的 1 m 间隙。这组人工描边与跨缝冲击演练采用不同输入，面积各自独立。限制精度的是板面网格与测量来源，分辨率显示不等于传感器精度。

## 六阶段与验收

| 阶段 | 提交与复算 |
| --- | --- |
| 01　实装登记 | [dd344b7](https://github.com/askio78/digital-universe/commit/dd344b7312984b9e251e24f99d80a2693d7f50c5) · 井口、斜面、曲板、母港和运动坐标 |
| 02　板内测量 | [393ab36](https://github.com/askio78/digital-universe/commit/393ab36d367ed39d5d4833791e35179c5c532536) · 轮廓入账、重叠、历史、复测、损伤类别 |
| 03　母舰联动 | [dbfb808](https://github.com/askio78/digital-universe/commit/dbfb808c805bfd1892a71773898666c42d330799) · 巡检来源、层间隔离和板面贴图 |
| 04　实舱操作 | [e0bc956](https://github.com/askio78/digital-universe/commit/e0bc95675ba6546a113d1de246bed2a78687eaf5) · 原位进入、展开、描边和导出 |
| 05　跨缝与复验 | [4c345bf](https://github.com/askio78/digital-universe/commit/4c345bf9654746206706a32b059a164d554dd72d) · 真实共面跨缝输入、三档目录、浏览器实走、窄屏收起 |
| 06　固定发行 | [v0.51.3](https://github.com/askio78/digital-universe/tree/v0.51.3) · 单页、目录、手册、资产、恢复包及同版验收增量 |

共享模型和主循环触发全舰完整验收。实走与原位返回、三档配装、O2 巡检、HL2 火警和历史隔离见 [armourRelease.py](../../projects/astra/olympus/acceptance/armourRelease.py)。另在未注入测试探针的单页执行七点描绘、导入导出、回看、换板复验和手机操作。按锁文件安装依赖后，在仓库根目录运行以下命令。

```sh
(cd projects/astra && node build-olympus.mjs)
cmp assets/olympus/index.html assets/olympus/versions/v0.51.3/index.html
for t in armourPlates armourField armourWatch holoSignals holoControl; do node "projects/astra/olympus/$t.test.js"; done
python3 -B projects/astra/olympus/acceptance/armourRelease.py
python3 -B projects/astra/olympus/acceptance/holoRelease.py
node projects/astra/olympus/acceptance/flagSkin.mjs
node projects/astra/olympus/acceptance/flagClearance.mjs
```

抽查 0.50 m² 轮廓与重复采集。三档母港每档 676 个板号均唯一，合计 996 个跨配装编号。实装甲板按 4 cm 间距检查 61,513 个有效站位，脚底缺失和躯干碰撞均为零。三档母港和 16 个 EX 停位覆盖 48 种配装，逐一核查圆台与 138 个目的地之间的 6,624 组往返。整舰与母港独立导出的网格顶点位置和索引与原版一致，分别 618,352 和 85,820 个三角面。保留经校核的原 GLB，动态轮廓随网页运行。软件测试不构成材料、气密或飞行认证。

[增量规则](acceptance/README.md) · [验收历史](acceptance/history.md) · [恢复说明](../library/RECOVERY.md) · [上版自由通行](flagship-511.md)

舰长仍需亲自复验舰桥自由通行、原圆台视野和本次逐板测绘。八阶段计划中的第三阶段全舰实体通行工程尚未启动。
