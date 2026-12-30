# 奥林匹斯号 V0.51.4 · 整板与单机告警

**档案 2.17 · 三级施工 · 待舰长本人复验**

舰尾一台推进器故障，只让这台机组从机匣到喷口一起变红。装甲板有破损，整块板发出红光。暗时仍能辨认故障位置。细看破损形状与面积，请进入原有的装甲测绘台。

[舰尾 01 演练](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.4/#flagship/p3) · [单板演练](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.4/#flagship/plate) · [正常全息台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.4/#flagship/holo) · [P3 台架](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.4/#aft) · [舰长席](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.4/#flagship/capt) · [装甲测绘](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.4/#armour) · [实走至圆台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.4/#walk/brHolo)

[操作图册](guide-514.html) · [PDF 手册](../../assets/olympus/Olympus-V0514-Guide.pdf) · [工程计划第 88、89 页](Olympus-V0514-Plan.xlsx) · [验收记录](acceptance/history.md) · [恢复说明](../library/RECOVERY.md)

![舰尾上方 01 号机红色告警，其余两台保持冰蓝](../../assets/olympus/versions/v0.51.4/p3-01.jpg)

## 三种复验路径

1. **只看表现。** 进「舰尾 01 演练」，按 02、03、装甲板切换，观察机号和板号。拖动旋转、俯仰，滚轮缩放。按 X 透视，R 横向复位。点「结束演练」退回原投影。正常页面不预置故障。演练期间不向 P3、测绘记录及损管写入事件。
2. **本航次机务。** 进「P3 台架」，展开「单机报障与复测」，选一台报障，5 秒内再点确认。留在同一页面，按 Shift+B 看舰长席，再选择「全息台 → 舰尾」。退出后核对机号，检修合格再双确认复测。需要原机在位、待机、支路有电且动力间安全。通用试车台继续遵守人员、气闸和其他原有点火联锁。不要刷新或另开页面来切换视角。
3. **本航次板件。** 在「装甲测绘」选 F04-P。手描同一装甲带上跨到 F05-P 的轮廓，或导入本航次测量文件。Esc 返回圆台，两板分别变红。对其中一块换板复测，另一块继续标红。旧轮廓可从历史回看。离页前导出。独立样例和测量格式见[板面协议](armour-513/README.md)。

实走请从「实走至圆台」进入，关闭传送，按 K 沿原路线到 brHolo，按 E 查看。H 收起或展开，Esc 逐层退出。留在原位，自由往返两侧阶梯、梯脚和舰长席。观察镜头不移动人员。请舰长确认远观亮度、近看机号、旋转与收起的手感。

## 显示与数据来源

| 输入 | 全息台的表现 | 解除条件 |
|---|---|---|
| 已登记的本航次板面损伤 | 按当前装配和板号匹配实际三角面，整板标红。重复受损只亮一次 | 对该板最新记录完成换板复测登记，邻板保持原状 |
| P3 / 01、02 或 03 已确认故障 | 单独点亮整台推进器。多台同时故障时可一起显示 | 台架待机、机号和安装位置相符，逐台确认合格复测 |
| 供电、火警、失压、门禁或测压告警 | 保留原设备与分区提示，光圈指示报告范围 | 按原系统恢复程序执行 |
| 独立演练 | 只给投影提供一个机号或板号，明确标注演练 | 结束、收起、打开测绘、切离全息台、失电或本航次报告告警 |

- **装甲。** 继续使用每档 676 个实装板面和三档共 996 个板号。全息告警只读板号和类型，按板件局部三角面及其机构变换绘制。检修图、舰体外表面和历史记录仍保留轮廓。区域事件和巡检经过不会生成损伤。测绘样本的格点精度和跨缝范围按 [V0.51.3](flagship-513.md) 执行。
- **主推。** 三台 P3 从同一母舰模型提取，在投影合批前保留机号，每台 5,648 个投影三角面。现役主推只有共用静态试车输出与热控数据。单机来源是本航次确认报障。未接入独立推力计或发动机自诊断。任一报障时试车台进入原冷却流程，所有故障复测解除后仍须手动点火。其余机组的颜色代表有无故障报告，不代表推力。未改变母舰运动。
- **视觉。** 同一舰钟驱动 1.25 秒一次的平滑红光。系统偏好减少动态效果时保持亮红。文字同步显示板号或机号。「下一项」切换当前说明。复用 [V0.51.2 圆台](flagship-512.md) 的 X 88.98、Y 28.906、Z 0 m 位置、1∶800 比例和台面上方 0.60 m 横向默认姿态。工作 120 W、待机 4 W、失电 0 W。无新增碰撞、甲板、灯具或通行站点。
- **记录。** 机务故障留在本次运行内，关闭观察页和离开岗位时继续有效。浏览器重新加载会重开航次。测绘文件单独导出，个人浏览器档案不进入发布包。

## 实页对照

| 舰尾观察 | 装甲与指挥室 |
|---|---|
| [01 号机](../../assets/olympus/versions/v0.51.4/p3-01.jpg) · [02 号机](../../assets/olympus/versions/v0.51.4/p3-02.jpg) · [03 号机](../../assets/olympus/versions/v0.51.4/p3-03.jpg) | [整板演练](../../assets/olympus/versions/v0.51.4/plate.jpg) · [两板告警](../../assets/olympus/versions/v0.51.4/table.jpg) · [检修轮廓](../../assets/olympus/versions/v0.51.4/measured.jpg) |
| [透视](../../assets/olympus/versions/v0.51.4/p3-xray.jpg) · [手机近景](../../assets/olympus/versions/v0.51.4/mobile-p3.jpg) | [舰长席](../../assets/olympus/versions/v0.51.4/captain-p3.jpg) · [手机整板](../../assets/olympus/versions/v0.51.4/mobile-plate.jpg) · [正常观察](../../assets/olympus/versions/v0.51.4/quiet.jpg) |

图片取自同版运行页。机组与单板演练静帧启用系统减少动态效果，默认缓闪请看三维页。

## 六阶段和复算

| 阶段 | 工作 | 版本 |
|---|---|---|
| 01 | P3 故障登记和原台架联锁 | [adbd0a9](https://github.com/askio78/digital-universe/commit/adbd0a94aa4901f11659e8917e5ee93591501c63) |
| 02 | 整板和单机几何、颜色与检修分层 | [700fe2b](https://github.com/askio78/digital-universe/commit/700fe2b3e79670e9e684f8a10d75d2753a90996f) |
| 03 | P3 操作、双确认与单台复测 | [a175ca9](https://github.com/askio78/digital-universe/commit/a175ca9aa7863261173d28003ce620c11a306ff6) |
| 04 | 全息近景、隔离演练与告警优先 | [e33e137](https://github.com/askio78/digital-universe/commit/e33e1376daea0fd794f621d74745519ead4483f0) |
| 05 | 专项联测和竖屏取景 | [e331424](https://github.com/askio78/digital-universe/commit/e3314246f9f968d6ceb6da5ba0b21f30fdb40575) |
| 06 | 同版运行页、图册、工程档案和可重建源码 | [v0.51.4](https://github.com/askio78/digital-universe/tree/v0.51.4) |

从 [V0.51.3](https://github.com/askio78/digital-universe/tree/v0.51.3) 与 2.16 接续。原 674 项 SHA-256 清单通过，完整性检查无异常。共享主循环变化按增量机制升级全检，周期检查点仍为 V0.54.0。

在仓库根目录执行以下命令。需 Node、Python 3、Playwright 和支持 WebGL 2 的 Chromium。

```sh
(cd projects/astra && npm ci --ignore-scripts && node build-olympus.mjs)
cmp assets/olympus/index.html assets/olympus/versions/v0.51.4/index.html
python3 -B projects/astra/olympus/acceptance/plan.py --release v0.51.4 --json
python3 -B projects/astra/olympus/acceptance/moduleRelease.py
python3 -B projects/astra/olympus/acceptance/armourRelease.py
python3 -B projects/astra/olympus/acceptance/holoRelease.py
python3 -B projects/astra/olympus/acceptance/flagWalk.py
```

主入口与固定页 SHA-256 为 `8794b8bb9eed7aa802c0e6a11c62e14bde8f32fffc427b6def72657592186802`。回看当时的完整输入和命令，以验收历史中 V0.51.4 的记录为准。各阶段均保存源码，完整工程包另含模型、图册、档案及校验表。五文件验收增量只补证据，运行标签保留。第三级施工止于本次告警工程，八阶段计划的第三阶段仍未开工。
