# 奥林匹斯号 · 新会话入口

**现役 [V0.50.2](docs/olympus/closeout-2.md)　·　档案 2.11**

**档案 2.11 · D++ 布局确定，舰首安全专项待审**　舰长正式确定 2.10 全景式布局。仅评审结构承力、双层气密和失电救援。现役 V0.50.2 未改，未获施工授权。 320 人为长期目标，现役试住上限 13 人。 建议 B 外绕深箱梁、三段独立双层承压与原 BR 位双列短闸。X100 失压时只进侧室待援。装甲不止漏，到达前室或暂避均不计救援签收。

先修 L01 闭门穿越，再核双井共用 X100、PM-E 操作和宽件转运。全舰一体化与无缝通行优先。保留 B1、母港 C、上置双舷机库、改装边界和现役权限。

全舰空间总体规划 → 舰首综合指挥中心 → 全舰实体通行 → 室内建筑与照明 → 舰员与工蚁协作 → 阿波罗与全舰能源 → 生活保障与分批扩编 → 自主检查与综合验收。L01 穿门先修后开新站。人员离岗仍运行，禁用传送实走。

[承力框](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#frame/deep) · [原壳叠合](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#skin/deep) · [双层气密](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#seal/outer/1) · [失电手动](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#lane/manual) · [X100 隔离](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#plan/hold) · [九页图册](https://askio78.github.io/digital-universe/docs/olympus/safety-211/review.pdf) · [工作表](https://askio78.github.io/digital-universe/docs/olympus/safety-211/Olympus-Review-2.11.xlsx) · [专项复核](docs/olympus/safety-211/README.md) · [2.10 已定布局](docs/olympus/panorama-210/README.md) · [八阶段](docs/olympus/space-206/README.md)

[Z3 前接应](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#zeus/rescue) · [A3 后接应](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#athena/rescue) · [电热与防火](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#athena/power) · [全舰配平](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#zeus/trim) · [四页手册](https://askio78.github.io/digital-universe/assets/olympus/Olympus-V0502-Guide.pdf) · [47 页签计划表](https://askio78.github.io/digital-universe/docs/olympus/Olympus-V0502-Plan.xlsx)

**母舰收尾第二阶段，已施工，待舰长签收。** 舰长最高指挥。保留 B 双舱、B1、P-01、原账与双签、上置双舷机库及可改装母港 C。Shift+Z 指挥、Shift+J 盖亚、Shift+M 医疗。#01–04 保留第一阶段复验，#05–07 已做模型复验，#08 仅前轴，#10 质量预算未标定。其余问题按表 28–29。机务、地表、子舰全面接通和远航继续暂停。

**接着读 [CURRENT.md](CURRENT.md)，即可回答进度与下一步。** 从 [仓库 main](https://github.com/askio78/digital-universe) 读取同一提交的两份短文。一般讨论到此即可。免读整卷档案、日志、打包网页与模型。

奥林匹斯号是 680 米级深空潜航母舰，目标是跨星系自足探索。星渊号是原型。**全舰一体化与无缝通行优先**。关闭传送后，同一人须能经气闸出入、往返每个开放功能区。离岗、换镜头或收起面板后，系统仍按舰时和安全联锁运行。

大型功能区先评估独立模块，并比较原区改造和邻接扩建。核通行、载荷、电热、隔离、运动及检修余量，随改动更新台账。远期预留须单独评审。

## 三个执行等级

1. **日常讨论**　只读交接和当前状态。按问题补查决定或原始依据。
2. **三维方案评审**　按需查相关设计，复用模型，专项复算、记录边界并备份评审资料。等舰长确认后施工。
3. **正式版本施工**　核对基线与备份、云端体检、分阶段验收与留档、发布、双端备份和恢复验证。

按[工程规则](docs/library/RECOVERY.md#三个执行等级)执行。节省重复阅读、建模和传输，不削减质量或备份。

**常规备份**　按[云盘归档规则](docs/library/RECOVERY.md#云盘归档)直接追加到舰长独享的原目录，保留旧版并回读校验，无需逐次确认。正式施工仍须舰长确认方案。

## 增量验收

**V0.44.0 完整基线，V0.45.0 起执行。** 施工查[变更与关联](docs/olympus/acceptance/modules.md)，正式版合并各阶段并查核心安全、真实页面和恢复。每五个正式版全检。V0.49.0 已做首轮，下一轮 V0.54.0。公共系统、重大结构、里程碑或影响不明立即全检。按[规则](docs/olympus/acceptance/README.md)选测，复用须能追到[历史证据](docs/olympus/acceptance/history.md)。

## 按需查阅

- 查设定或接口时，只取 [DECISIONS.md](DECISIONS.md) 对应小节及所引资料。先复用既有模块和测试。
- 动工前核对 `git status -sb` 和 [建造原则](projects/astra/olympus/AGENTS.md)。有差异先查相关变更。大型布局先交可旋转三维方案，舰长确认后施工。
- [工程档案](docs/olympus/README.md) · [计划](docs/olympus/roadmap.html) · [资产](docs/library/README.md) · [日志](docs/library/LOG.md) · [备份与交接维护](docs/library/RECOVERY.md#交接维护)
