# 奥林匹斯号 · 当前状态

**现役 V0.51.2　·　档案 2.15　·　D++ 全息态势台**　待舰长复验。原圆台上方 0.60 m 横向展示本航次母舰，双环随动，故障和损伤按设备或报告分区定位。保留十六岗、三级甲板、双闸接应和上版通行修复。

[全息态势台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.2/#flagship/holo) · [舰长席](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.2/#flagship/capt) · [实走至圆台，按 K 开始](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.2/#walk/brHolo) · [阶梯](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.2/#flagship/stairs) · [施工与验收](docs/olympus/flagship-512.md) · [验收手册](https://askio78.github.io/digital-universe/assets/olympus/Olympus-V0512-Guide.pdf) · [工程计划第 84、85 页](https://askio78.github.io/digital-universe/docs/olympus/Olympus-V0512-Plan.xlsx) · [固定版本](https://github.com/askio78/digital-universe/tree/v0.51.2)

Shift+B → 全息台，或步行到圆台旁按 E。拖动旋转与俯仰，X 透视，R 横向复位，H 收起或展开。退出观察保留人员位置。安全台的故障操作需要二次确认，会改变本航次。评审 2.14 的示例故障只留在历史页。全舰实体通行工程仍待舰长确认。

运行提交 [835f4c3](https://github.com/askio78/digital-universe/commit/835f4c3904dcaf0949976431b8719b291c54de01)。全舰程序验收、实页操作和两次独立重建通过。[2.15 验收证据](docs/olympus/acceptance/history/v0.51.2.json) · [验收历史](docs/olympus/acceptance/history.md)

[V0.51.1](https://github.com/askio78/digital-universe/tree/v0.51.1) · [ccac30e](https://github.com/askio78/digital-universe/commit/ccac30ea778f897bcbfa71c71d4c1c044c1b5945) 全检和独立恢复通过。[验收证据](docs/olympus/acceptance/history/v0.51.1.json) · [同机位对照](docs/olympus/flagship-511.md)

[原版 V0.51.0 验收及适用范围](docs/olympus/acceptance/history/v0.51.0.json) · [恢复说明](docs/library/RECOVERY.md)

- 本次沿原通道新增 brHolo，136 个常设点及两个选装点。投影轴高 0.60 m，运行 120 W、收起 4 W、失电 0 W。无告警时不显示评审用故障。
- 保留上版梯脚、踏步与护栏修复及“步行至梯口”返程。第 82、83 页记录上版通行，84、85 页记录本版投影和复验。
- 十六岗、三级高差 1.50 m、舷壁双屏。Shift+B 进入指挥中心，选择安全台。实走至舰长席，F 落座。Shift+Z 指挥、Shift+J 盖亚、Shift+M 医疗。
- 区分镜头与人员，区分暂避、到站与清点。两井共用 X100，独立接应位于 X154／158，早期 X170／174 作废。三段各配 180 mm 双片，装甲不止漏。L01 与 L01-B 共用实位门禁逻辑。保留改装、检修与通行空间。
- 保留 B1 回运、P-01、上置双舷机库、母港 C 可拆接口、前轴 FZ／FA、存档分代与既有批准。暂不推进子舰全面接通和远航。试住上限仍为 12 名舰员加舰长。只确认软件模型。材料、气密、热容量和载荷均为仿真假定，未取得实物认证。逐人接应不代表担架、满编疏散或 320 人长期入住获准。
- [增量规则](docs/olympus/acceptance/README.md)遇结构和公共系统触发全检。基线 V0.44.0，上次周期 V0.49.0，下次 V0.54.0。旧版 v0.51.0，修复前 f9cab9b。#08、#09、#10、#14 等未整体销项。

## 下一步

请舰长一并复验 V0.51.1 的自由通行和本版全息台。观察投影后退出，确认人物仍在圆台旁，沿两侧台阶自由走一遍。

舰长签收后，建议进入八阶段的第三项，检查全舰实体通行、多人排队、受伤人员窄闸护送、担架转弯和接应端共同失效。再依次推进室内与照明、人机协作、阿波罗与能源、生活保障与分批扩编、自检总验。 2.03 水务与 2.05 内置双聚变舱、十二瓣采集帆仍属方案。
