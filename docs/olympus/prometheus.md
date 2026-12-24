# 普罗米修斯 · 能源与散热

> **V0.43.0**　[接收台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#hades)由 X02 独立支路供电。B1 在 G1 恢复，HAD-01 在 G2 后才可申请驱动。侧取、输送、接收、分流分别为 0.36、0.54、0.42、0.32 MW，空轨检修自检 0.18 MW。86% 计入废热。失电制动后驱动负载归零，核对封门和箱号，人工复通。HX-S 独立 3.6 MJ 电池只供本地 2 kW 待援。详见[实装与检修](hades.md)。

> V0.42.0 分区更新见[舱压与隔离](pressure.md)。损管泵与故障处理按状态给生命保障增加 0 至 0.36 MW。应急梯计入交通支路。机务和检修臂隔离时取消该动件的作业功耗。主电跳闸后 HR2 仍可撤到 DC-01，保留原黑启动流程。其余原版试算采用 V0.41.0 联调基线。

OLYMPUS-01　·　V0.41.0　·　2026-12-24

[三维动力舱](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#prometheus) · [步行去配电台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#walk/grid) · [乘梯到舰桥](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#walk/emergency) · [六页图解](../../assets/olympus/Olympus-V041-Guide.pdf) · [计划、通路与功率试算](Olympus-V041-Plan.xlsx)

[![动力舱与普罗米修斯设备](../../assets/olympus/power-overview.jpg)](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#prometheus)

配电台、舰桥、总装视角和两块现场屏读取同一座电站。开关一条支路会改变相应作业的实际进度、燃料和热量。人员离岗、关掉操作面板或切换镜头，运行中的作业继续。主电失效时先保障人员返舱，再逐步恢复生产。以下数值为游戏试验设定，供平衡、故障演练和后续改装比较使用。

## 先走一趟，再切断主电

1. 新体验从[主轴 L01](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#walk/grid)开始。保持「直达关闭」，按 K 沿主轴向舰尾，步行约 432.7 m 到 X 524 动力间。也可用 WASD 接手，M 查图。到 PM-01 大屏前按 E。沿用旁边的[冷却控制位](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#walk/cool)。
2. 「供电」看双机、主储能和应急储能。「支路」接入 6 MW 制造试载，观察实供增加，再卸载。「热控」核对发热与排热，停主用泵，观察另一路接替，再排故。切到「记录」检查燃料消耗、累计供电、排热和最近 16 条事件。
3. 双泵正常后，在「供电」选「模拟双机失电」，5 秒内再次确认。断开最后一台主机组或隔离运行中的最后一台主泵也需确认。观察 UPS 接管与 2.5 秒后的应急机供电。按 Esc 收起，用 N 搜 PM-E，按 K 沿原路回主轴，乘 L01 去舰桥。舰桥一段从 L01 起步行约 24.6 m。不要另开页面，避免重新开始演练。
4. 到 PM-E 前按 E。查看保供支路与停机原因。若两泵都停，先在「热控」排故至少一路，超温时等到保护解除。选择「黑启动」，即用独立应急电源重新启动主机组。观察 5、7、9 秒三次切换。已手动断开的支路需主动合闸，P3 不会自行点火。
5. 用 N 返回 PM-01，核对同一条事件记录与累计消耗。F2 隐藏再恢复界面不重置演练。撤掉试载，恢复双泵与两台机组。直接打开[舰桥入口](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#walk/emergency)只用于新体验。操作个人库存前另存 J 导出、K1 方案和弧高。

[![PM-01 配电台](../../assets/olympus/power-station.jpg)](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#walk/grid)
[![PM-E 舰桥应急席](../../assets/olympus/power-bridge.jpg)](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#walk/emergency)

## 电从哪里来

| 设备 | 试验额定值 | 正常与异常动作 |
|---|---|---|
| PM-G1、G2 | 各 12 MW，效率 60%，共用 2 160 000 MJ 主燃料 | 按需发电。单机可用主储能补峰。双机停转后主储能与应急回路隔离。 |
| PM-B1、B2 | 合计 240 MJ，最大放电 6 MW，最大充电 2 MW | 充、放电各 95%。低至 20% 加一步保护量时停高功率支路，恢复至 55% 再开放。与浓液 B1、K1 腹挂编号分开。 |
| UPS | 48 MJ，放电 5 MW，充电 1 MW | 主电消失先供 E 母线。可用余量先补 UPS，再补主储能。 |
| 独立应急机 | 4.8 MW，效率 50%，独立燃料 1 080 000 MJ | 失电后启动，专供保安负载、励磁和 UPS。连续保供时间取决于实际负载。 |
| 外接救援 | 上限 5 MW，单独记账 | 两台主机组离线、应急燃料不足额定一秒且 UPS 不高于 20% 时可人工接入。用于返舱和具备条件的启动，不能补充主燃料。 |

两环运行、作业空闲时约 2.55 MW。P3 满输出且双泵协同时约 13.56 MW，加上两项试载约 22.56 MW。双机额定 24 MW 能供给这个瞬时工况，持续运行还要看总管温度。失去主电后两环值守约 1.99 MW，人员升降、气闸、返航和舱门并用时约 3.27 MW，另加励磁 0.78 MW 仍在 E 机能力内。工作簿「供电热控」列有六个可复算工况。

## 当前 13 条支路的恢复顺序

| 时刻 | 支路 | 舰员能看到的变化 |
|---|---|---|
| 失电即刻 | 生命保障与导航、升降气闸与返航、热控泵与双环 | E 先保通行和冷却。禁止开始新的舱外作业，已在外人员能走 P01 或 S01 复压返舱。 |
| 黑启动后约 5 秒 | 母港 C、B1 密封回运、双舷转运入库 | G1 并网。01 失电制动后须人工排故再继续或中止。其余受控作业按原条件接续。 |
| 约 7 秒 | 净水与回收、机务与检修臂、总仓巡检、X02 密封接收 | G2 并网。仍受过热、局部开关、库存及暂停约束。 |
| 约 9 秒 | P3、制造试载、扩建试载 | 允许重新申请。检查喷流、检修廊与其他联锁后人工操作。 |

应急励磁需要冷却可用、无热保护、主燃料满足启动条件，并有足够应急能源或外援。中断时重新检查，不能跳级。每个时间步按优先级完整分配功率，余量不足的支路等待。按键手动暂停、H03 本地断电和人为隔离的状态都保留。

- **母港 C**　保留上抬 18、24、30 m 与 B1 原线。01 双锁、气闸和压力检查沿用[单泊位规则](berth-01.md)，冷移途中失电要在安全台确认。02、03 仍为原调度。
- **物流与水站**　B1 与货运转接分别受电源约束。断电不越站、不预先入账。实采 20 kg 后三舱各取 5 kg，浓液回箱在 LC-01 只签收一次 2 kg。J 面板三项原小批量工序改用 4 或 8 秒带电作业，末端复核库存再结算。
- **试载**　制造与扩建开关只模拟电负载和发热，不生产物资。P3 只做静态试车，舰体没有进入飞行。完整生命支持、全舰分区舱压、真实损伤和阿波罗外源采能仍待建设。

[![应急电源与受限支路](../../assets/olympus/power-emergency.jpg)](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#prometheus)

## 怎样判断散热是否足够

「热控」比较发热和排热两条曲线。持续发热较高时，总管升温。左舷 A 为蓝色，右舷 B 为绿色，隔离显示红色，E 有独立散热面。切换主用泵不会清除积热。单路排热不足时双路自动协同，466 K 强制协同。达到 493 K 暂停第二、三级作业，降至 443 K 解除保护。双主泵都失效时切断主电，应急回路继续处理保供和余热。

- 总管初温 405 K，等效热容 5.8 MJ/K。以发热减排热积分升降温，345 K 时用旁路限制继续冷却。
- 每路主散热面有效面积 4 000 m²，应急面 4 900 m² 且排热上限 11 MW。按 0.88 × σ × 面积 × (总管温度⁴ − 3⁴) 计算辐射功率，再从 W 换为 MW。面积是模拟输入。
- 燃料转换损失、储能损失与设备废热共同入账。P3 余热按 9 秒时间常数释放，熄火后仍要排热。燃料与外援输入加储能净释放，应等于做功、累计排热、待排余热及总管内能变化之和。
- 复测过热时先清空 P3 检修通道，确认主机安全条件。静态满推力叠加 6 MW 与 3 MW，等候保护动作。核对负载下降、余热消退与冷却后主机仍停止。

[![温度、发热与排热](../../assets/olympus/power-thermal.jpg)](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#prometheus)
[![事件与本次航段守恒账](../../assets/olympus/power-log.jpg)](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#prometheus)

## 改装接口和复验

沿用动力舱和两舷散热总管。作业层位于 P3 密封廊下方，主机组中心 X 553、Y −9、Z ±11 m。主储能位于 X 577。PM-01 操作点为 (523.3, 0, 8)，舰桥 PM-E 为 (87, 30, 2.65)。危险设备从隔离位置操作。三维剖视与彩色规划图使用同一母舰坐标。

在 X 593、Y −9、Z ±11 m 留出 PM-X1、X2 两个空位，每处净空 9 × 8 × 8 m，保留底座、封闭接头和两侧检修空间。**两处合用一条 3 MW 试载支路**。安装前先复核密封廊、推进器座、散热回路与动件范围，再测单机、单泵、失电退路和连续散热。额定试载不能直接折算为持续可用功率。

[![预留底座与接头](../../assets/olympus/power-retrofit.jpg)](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#prometheus)

复验采用 80 个源码测试文件和九组隔离浏览器场景。另以 24 舰上小时值守、24 小时并发保供及 200 次追加切换复核能量收支，收尾时共 201 次黑启动。运行限于活动会话，关页不会积累产量。燃料、储能、温度和事件随会话结束，个人库存、配装和弧高沿用原格式。整舰 GLB 保存导出时的设备与读数快照。

[额定量与支路](../../projects/astra/olympus/powerSpec.js) · [能量与热量计算](../../projects/astra/olympus/prometheus.js) · [现场用电采样](../../projects/astra/olympus/powerLink.js) · [无传送复验](continuous-access.md) · [设计规范](design-standard.md) · [返回交接单](../../HANDOFF.md)
