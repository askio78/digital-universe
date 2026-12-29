# 奥林匹斯号 · D++ 舰首安全专项

**档案 2.11 · D++ 布局确定，舰首安全专项待审**　舰长正式确定 2.10 全景式布局。仅评审结构承力、双层气密和失电救援。现役 V0.50.2 未改，未获施工授权。　2026-12-29

[承力框](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#frame/deep) · [原壳叠合](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#skin/deep) · [双层气密](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#seal/outer/1) · [失电手动](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#lane/manual) · [X100 隔离](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#plan/hold) · [九页图册](https://askio78.github.io/digital-universe/docs/olympus/safety-211/review.pdf) · [工作表](https://askio78.github.io/digital-universe/docs/olympus/safety-211/Olympus-Review-2.11.xlsx) · [完整复算](verification.json) · [重建](../../../projects/astra/reviews/safety-211/README.md) · [2.10 原稿](../panorama-210/README.md)

![外绕箱梁、双层承压窗、短闸与侧室](poster.jpg)

固定 D++ 三段窗 2.4 / 9 / 2.4 米、两道 0.30 米分隔框、舷壁双屏、16 岗和 1.50 米三级高差。舰长眼高 1.18 米，距前壁 13.62 米。 [舰长](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#capt) · [大厅](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#hall) · [双井接续](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#joint/hold) · [原路网样线](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#deck)。拖动旋转，滚轮缩放，R 复位，F2 专注，空格播放或暂停。切换同一救援工况的镜头保留回放进度。全部为独立演练，离开页面不会更改任何运行实例、授权或存档。

## 01 · 推荐 B 外绕深箱梁，待核原肋

载荷路径拟由窗边压紧框，经上下转接、分隔框节点、箱梁与斜撑传至舰首原肋。回接位置仍是假设。端部预留封帽，灯具、屏体和装甲不计承载。101 kPa × 39.156 m² 约 3.955 MN。中央窗上下均分，每梁 150.49 kN/m。沿窗法线受弯，按两分隔框中心距 9.30 米满布简支，上版净跨 9 米结果另存。跨中弯矩约 1.627 MN·m。按钢材弹性模量 200 GPa、密度 7850 kg/m³ 估算。

| 方案 | 高 × 深 × 壁厚 mm | 弯曲应力 MPa | 线弹性挠度 mm | 两根梁 t |
|---|---:|---:|---:|---:|
| [A 浅梁](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#frame/shallow) | 540 × 460 × 24 | 247.36 | 48.45 | 10.70 |
| [B 深梁](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#frame/deep) | 420 × 840 × 20 | 150.80 | 16.17 | 11.43 |

B 仅两梁增加约 0.73 吨。与上、下装甲盒名义净距 72.5、77.5 毫米。尚未扣除连接件、导靴等。原下接座侵入前横坡，改为先下折再回接，座顶距最低行走面 0.35 米。须再核甲板厚度、线束、下部壳面、原肋、偏心、焊缝、热胀、疲劳、冲击、动载和全舰配平。两梁均伸出舰桥登记框，不等于原舰体内部已空置。不得按图开孔。

[原壳](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#skin/deep)按现役 GLB 转换至 D++ 局部坐标，世界坐标为 (79+z, 28.30+y, −x)。在局部高度 1.65 米，左右 x=±6 米样线遇到 z=±0.22 米表面，中央 x=0 样线未命中。红色表示三角面与窗区包络相交，仅作筛查。回接座表中按左、右各两列，每列先下后上。覆盖 380 个登记框。

| 候选包络 | 现役登记重合 | 原网格三角面数 |
|---|---|---:|
| 浅箱梁上 | 舰桥 | 37 |
| 浅箱梁下 | 舰桥 | 39 |
| 外绕深箱梁上 | 无 | 0 |
| 外绕深箱梁下 | 无 | 2 |
| B 回接座 | 无 | 1 |
| B 回接座 | 无 | 0 |
| B 回接座 | 无 | 1 |
| B 回接座 | 无 | 0 |
| B 下斜撑 | 无 | 0 |
| 短闸 | 舰桥、BR 双闸 | 24 |
| 侧向待援室 | 舰桥、BR 双闸 | 23 |
| 储气与预留 | 舰桥、BR 双闸 | 204 |
| B 回接座 | 无 | 2 |
| B 回接座 | 无 | 0 |
| B 回接座 | 无 | 1 |
| B 回接座 | 无 | 0 |
| B 下斜撑 | 无 | 0 |
| 短闸 | 舰桥、BR 双闸 | 24 |
| 侧向待援室 | 舰桥、BR 双闸 | 23 |
| 储气与预留 | 舰桥、BR 双闸 | 204 |

## 02 · 三段各自双层密封

每段设置独立压框、双道密封、夹层监测口与独立测点。装甲防碎片，不能止漏。将外界真空、舱内 101 kPa 作为两端。参考中压 50.5 kPa 仅为稳态试算。外层失效时夹层趋近真空，内层独自承压。内层失效时夹层趋近舱压，外层受全压。中窗单层按 2708.82 kN、每翼 622.968 kN 复核。双层失效执行失压隔离，压差失信禁止解锁。分段失效不自动证明邻段安全。

原 34 毫米层厚、62 毫米夹层为图形占位。将中央窗按单位宽竖向简支条、70 GPa 估算，线性挠度结果大于板厚，小变形前提失效，不能作真实变形预测。须另比曲面分层、材料、支承刚度及碎片捕获。各层密封总长约 43.84 米。检修拟先用独立承压盲板隔离、卸压、分段更换、分层保压检漏，再核温漂、串漏、测点独立性和复压。允许漏率、持续时间与更换路径待定。图中相邻层错开供查看，微小构造未按制造公差建模。

## 03 · 原 BR 位双列短闸与侧向待援

[现役断电](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#rescue/current)沿用原模型 832 m³ 舰桥和 128.304 m³ 缓冲区，约 0.65 秒双闸闭合，20 秒只剩 15.16 kPa，未能转移。推荐在 X94.68 至 97.38 的原闸位比较双列替换，不能与原 BR 硬件叠装。切换前须另设连续承压屏障与临时通路。单列净腔 2.30 × 2.50 × 2.20 米，前后开口 1.06 米，侧门 1.08 米。原双井不迁移。两侧独立待援室各约 20.35 m³，外缘预留改装格。储气、保安柜、侧门袋、导轨、维护和消防隔开布置仍待装配验证。

| 点选工况 | 示例到达 s | 等效补气 m³ | 终点 |
|---|---:|---:|---|
| [现役失电](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#rescue/current) | — | 0 | 仍在受损侧 |
| [独立保安](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#rescue/local) | 52.2317 | 8.3244 | 抵达候梯区，未签收 |
| [全失电手动](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#rescue/manual) | 82.2671 | 11.2891 | 抵达候梯区，未签收 |
| [左闸被占](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#rescue/bypass) | 59.6303 | 9.4262 | 抵达候梯区，未签收 |
| [X100 隔离](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#rescue/hold) | 54.4317 | 8.3244 | 侧室待援，未脱险 |
| [气源不足](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#rescue/empty) | — | 0 | 拒绝启闸，原位待救 |
| [压差失信](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#rescue/lost) | — | 0 | 拒绝启闸，原位待救 |
| [门槛受阻](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#rescue/stop) | — | 0 | 人员卡在入口 |
| [日常通行](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#rescue/normal) | 16 | 0 | 抵达候梯区，未签收 |

以现役 BR 失电曲线为压力边界。新短闸假定单人已穿合格压力防护服且有独立供气、现场核表和接应。常规供氧面罩无法替代压力防护。入闸前理想跟压，入口锁闭后补气 2 kPa/s，压差门限取 0.30 kPa。前、后、侧门至多开启一道。占门拒夹闭，低气或失信拒转移。20 Hz 对双向选列的 9 类场景检验压力状态、单人半径 0.265 米的门槛及位置连续性。未求解真实流量、舱压反馈、人体耐受或压力服包络。手动操作力和时间未实测。

单列由 4 补至 101 kPa 约用 12.15 m³ 常压等效气体，预留 25% 后约需 15.19 m³，拟配 18 m³。仅支持核算一轮，未计吹扫、泄漏与多人补气。每列按驱动 1.2 kW × 12 秒、值守 0.42 kW × 30 分钟估算 0.214 kWh，全部转热约 0.770 MJ，暂按 1 MJ 热容目标。未获实际电热、氧气和质量配额，不挪用现役双舱。待援室独立呼吸、二氧化碳去除与接应时限未证明，严禁推定 30 分钟生存保证。

## 放行前

下梁、回接与原壳仍有交叠。34 毫米仅占位。须核强度、漏率、独立供气与续航、临时隔离、异地接应、伤员转运和无传送实走。 两部升降机共用 X100，主轴失压时双井均不计独立逃生。保留异地接应与机械接口研究位。侧坡与前横坡的宽件缺口仍为 79.6 和 145 毫米。先解决 L01 闭门穿越、PM-E 访问、门区清场与手动救援，再做多人、伤员、工蚁、离岗持续运行、反向返回和全程禁用传送验证。保留 B1、上置双舷机库、可改装母港 C、舰长最高权限及原始记录。正式建设等待舰长确认。
