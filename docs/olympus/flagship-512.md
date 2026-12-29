# 奥林匹斯号 V0.51.2 · 全息态势台

2026-12-29　·　工程档案 2.15　·　三级施工　·　舰桥通行与投影视野待舰长复验

[全息台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.2/#flagship/holo) · [舰长席](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.2/#flagship/capt) · [实走至圆台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.2/#walk/brHolo) · [手册](../../assets/olympus/Olympus-V0512-Guide.pdf) · [网页版手册](guide-512.html) · [工程计划](Olympus-V0512-Plan.xlsx) · [原评审](holo-214/README.md) · [通行修复](flagship-511.md)

![指挥中心原圆台上的实时舰影](../../assets/olympus/versions/v0.51.2/normal.jpg)

## 舰长复验

1. 从舰长席前望，确认主控屏上缘、完整舰影和前窗可以同时看见。按 H 收起，再按一次展开。Shift+B 进入或离开指挥中心观察，Esc 返回。
2. 选择“全息台”，拖动舰体左右旋转、上下改变观察角度。可用左右方向键、滚轮、自动旋转、X 透视、R 横向复位。收起只关闭投影，仍能读到故障。已有故障时用“下一项”轮看。
3. 关闭快捷传送，选“实走至圆台”。从固定步行入口按 K 开始。到位后按 E 观察，返回后仍在同一位置。离开导引线走两侧通道，复验前排、梯脚和坡道。
4. **看故障效果可以直接看下方实拍。** 如需亲测，另开独立测试航次。打开“安全台”，选中窗，连续确认两次“外层”。关闭安全台，观察夹层气压和装甲行程，等待装甲全闭后在安全台选“封堵检漏”。结束后核实复原。双层贯穿会使舰桥实际失压，涉及撤离、封堵、检漏和人工复通，不建议在保留的值更航次中尝试。

| 舰长席 | 结构透视 |
| --- | --- |
| ![舰长席与前窗](../../assets/olympus/versions/v0.51.2/capt.jpg) | ![承力与通路示意](../../assets/olympus/versions/v0.51.2/xray.jpg) |
| **中窗外片失效** | **双层贯穿及舰桥失压** |
| ![外片失效](../../assets/olympus/versions/v0.51.2/fault.jpg) | ![舰桥失压](../../assets/olympus/versions/v0.51.2/damage.jpg) |

[转动后](../../assets/olympus/versions/v0.51.2/rotate.jpg) · [收起后](../../assets/olympus/versions/v0.51.2/fold.jpg) · [手机告警](../../assets/olympus/versions/v0.51.2/mobile.jpg) · [窄屏](../../assets/olympus/versions/v0.51.2/small.jpg)

## 位置与模型

舰长确认 [2.14](holo-214/README.md) 的高位横向方案。投影轴心位于母舰坐标 X 88.98、Y 28.906、Z 0 m，距原台面 0.60 m。680 m 舰体按 1∶800 缩放，标称长度 0.85 m。初始偏航 90°，从舰长席看舰首朝左。桌边站点 brHolo 位于 X 88.98、Z +0.96 m，沿左舷既有连廊进出。两侧均可近距离操作。

首次观察时从当前舰体提取几何，适当省略细小面片。更换 K1 装备或母港弧高后刷新。两座重力环使用原环相位。透视中的金色轴线和薄荷色支路表示主干、升降井和机库通路关系，通行许可须看现场门禁。光学显示不占走道，不改座椅、舱壁、楼板、门槛或外壳，不计作第二艘船，也不写入 GLB。

## 读数和告警

| 来源 | 反馈 | 如何判断 |
| --- | --- | --- |
| 21 个气密分区 | 火警、失压、预防隔离、气压、烟气和闸位 | 危险为红，处理中为琥珀，隔离为紫，待人工复通继续显示 |
| 三段承压窗、双列接应 | 内外片、贯穿、测压、装甲、检漏、保障和到站状态 | 装甲闭合不能证明止漏。到站后仍需清点 |
| 交通和母港 | 四部主梯、机库泊位、下层待援和中央 01 告警 | 保位和支路隔离单独标明，防止误认舰体破损 |
| 宙斯、雅典娜、前轴 | 前轴双区、联动中闸、短闸、供电、光路和冷却 | 测压失信为灰色。未收到有效读数时明确提示 |
| 普罗米修斯 | 母线、负载、温度、泵、发电机、支路与热保护 | 主推数值指试车输出。旋转、收起、换镜头均不改变推进命令 |

显示按同一舰钟刷新，默认选取最高优先级。多项事件保留各自标记。当活动事件或严重度变化时重新排序。定位精度到报告分区或设备，无法推算板材裂纹或破口尺寸。无空间坐标的信号只显示文字。告警以原设备确认的状态为准。没有独立故障开关、独立损管副本或自动复通。

功耗计入原生命保障与导航支路，展开 120 W、收起 4 W，仿真按全热负荷折算。主电源退出、支路不供电、热保护或低储能保底时卸载至 0 W。复电后保留此前的收起选择。实际材料、散热与供电参数未经实体认证。

## 六阶段和验收边界

| 阶段 | 记录 | 复核 |
| --- | --- | --- |
| 01 | [4f4eaca](https://github.com/askio78/digital-universe/commit/4f4eacabc5237877df1d7ccb301b502158f6c870) 遥测 | 21 区 × 3 档母港 × 3 类事件，共 189 组，另核设备故障与复通 |
| 02 | [bbdc8fd](https://github.com/askio78/digital-universe/commit/bbdc8fd44214de84f93151a2ea9948a330a62692) 控制和供电 | 支路计量、断电保护、旋转、收起和告警选择 |
| 03 | [b076cd4](https://github.com/askio78/digital-universe/commit/b076cd42744ab29752fba3aabe53cfdaeee17230) 原舰取形 | 前后环分离，机库及当前母港，原圆台旁增加一站 |
| 04 | [ef2c19a](https://github.com/askio78/digital-universe/commit/ef2c19a99860a54da3819ad7565ae04f29201d1c) 交互 | 原主循环与舰长席共用状态，桌边实走，观察与位置分开 |
| 05 | [81ab26b](https://github.com/askio78/digital-universe/commit/81ab26b075d6af66e9331d1c868e9d7d36885cfa) 联动 | 修复按键重复处理，禁止圆台传送。核对状态保持、火警和故障并存 |
| 06 | [v0.51.2](https://github.com/askio78/digital-universe/tree/v0.51.2) 成品 | 近看时完整显示定位圈，窄屏控件换行。双入口、手册、85 页签工作簿、源码及整包恢复 |

原撤离样本计数随新增站点更新。全舰现有 136 个常设目的地和两个选装点，128 个检查落点保持不变。48 种配置共 6,624 组双向连通，另查 410,400 组撤离、288 组待援、33 处净空和 192 组配平。原舰桥 2 cm 采样的 246,333 个合法站位连成一区，实际三角面 4 cm 取样的 61,513 处站位没有脚底缺失或躯干碰撞。单人步行结果不扩大到多人交错、担架通行或满编疏散。

按[增量机制](acceptance/README.md)，本版触及主循环、供电和步行网络，升级全检。V0.54.0 周期不变。[历史证据](acceptance/history.md)随发布增量登记。[恢复说明](../library/RECOVERY.md)保留旧版和本版的独立恢复点。八阶段计划第三阶段仍待舰长确认。

在项目根目录复跑本项。浏览器脚本使用隔离航次，测试用控制接口不进入成品。

```bash
node projects/astra/olympus/holoSignals.test.js
node projects/astra/olympus/holoControl.test.js
python3 -B projects/astra/olympus/acceptance/holoRelease.py
node projects/astra/olympus/acceptance/flagClearance.mjs
node projects/astra/olympus/acceptance/flagSkin.mjs
```
