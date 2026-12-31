# 07 号短井出口 · 医疗转运动态评审

**工程档案 2.21　·　二级方案待舰长确认　·　现役 V0.51.5**

[旋转查看](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/) · [正向播放](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/#forward) · [反向播放](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/#reverse) · [回看原 07](https://askio78.github.io/digital-universe/docs/olympus/transit-219/#site/7) · [复算结果](checks.json) · [重建方法](../../../projects/astra/reviews/shaft-221/README.md)

![回转位、床架扫掠及保护带缺口](turn.jpg)

建议先保留舱体。回转前收把对中，护送员离开扫掠区，窄闸按前护送员、载患者的导向车、后护送员分三轮放行。人员和工蚁不能在门槛或回转区排队。已占用时失联必须制动并保留占用。待复验和批准，未启动第三阶段施工。

## 舰长试看顺序

| 操作 | 重点检查 |
|---|---|
| [全舰](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/#ship) → 共桥 → 全段 | 07 位于两条救援线合流后的 X321.45。原门受阻时，O2 至医务由 337.05 m 改经 352.15 m 绕行线。 |
| [正向](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/#forward)和[反向回转](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/#return) | 比较两个方向转过 90° 时的护送位置。偏心向 −X 侧，先试 50 mm，再试 [60 mm](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/#offset)。越界时预画红弧并禁止发车。归中后再播放。 |
| [导向车过闸](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/#gate) | 前人先行，患者随车，后人最后通过。A 在短井侧，B 在主轴侧，反向时进出门互换。切换透视可看闸心。 |
| [人机避让](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/#yield) | 人员、B01 工蚁退到主轴两侧黄框，前 5 s 医疗组不动。正向交接仍占主轴，维持待位。反向离开接收区后解除等待。 |
| [失联](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/#fault) | 第二轮闸心双门锁闭，患者、担架和护送员保持位置，不记第二轮完成。只能经模拟人工复核续行。 |
| [原门与共桥同断](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/#dual) | 对照六个原岗位，受阻者原地待援，抵达人数为零。计时只记录已等待时长，不推算生存时间。 |

拖动旋转，滚轮或双指缩放，右键或双指平移。下方按钮跳到各轮，时间条逐段回看，倍率 0.5× 至 4×。空格播放，方向键逐秒，R 重置视角。切换场景重新演示。拖时间条是回放，不能作为恢复放行的证据。单文件 HTML 内置模型和程序，使用支持 WebGL 2 的浏览器即可离线运行。

## 尺寸与联锁

X321.45、Z−9.25 为回转中心。A、B 门分别在 Z−5.18、−2.32，闸心 Z−3.75。双向单次演示各 80 s，正向依次为回转 6 s、对位 4 s、三轮各 22 s、重组 4 s。反向按主轴解组、三轮、退回导向位、反向回转执行。每轮预留开入门 1 s、进入 7 s、闭锁复核 3 s、开出门 1 s、出闸点名 7 s、复闭 3 s。演示门扇按原机构 0.5 s 行程，两门不能同开。

| 项目 | 判定 |
|---|---|
| 1.36 m 喉口与 1.40 m 保护带 | 差 40 mm，红条提示禁止并行。 |
| 2.00 × 0.65 m 床架四周留 80 mm | 收把外包 2.16 × 0.81 m，直行总余宽 550 mm。居中时每侧 275 mm。 |
| 2.38 m 回转位与 2.262974 m 扫掠直径 | 单侧 58.51 mm。偏心 50 mm 后余 8.51 mm，偏心 60 mm 后越界 1.49 mm。 |
| 2.86 m 闸心段与 2.16 m 收把长度 | 轴向总余量 700 mm，扣除门扇、人员和装配误差时须分别核算。 |

[按 0.01 s 复算](checks.json)包含双向、三档偏心及人机避让共 65,008 个采样状态，另验失联、双断、越界。假设护送员平面半径 0.30 m，床架用圆角安全包络，门扇沿通行方向取半厚 78 mm。样本中护送员与床架安全包络的最小间隙 40 mm，非全开门扇与通行对象最小轴向余量 122 mm。数字仅适用于该平面假设。

## 施工前保留的问题

- 复用母舰 GLB、路网、短井盒体、医用担架、患者、护送员、原门和 B01。现役只在短井往主轴方向生成三轮医疗脚本，反向有几何路径。反向三轮、人员换位、主轴待位和偏心联锁均为评审动作。局部甲板与护栏为剖切表达，全舰缩略网格仅供定位。
- 待核实真实握持、载荷晃动、转向装置、门扇行程与防夹、制动滑移、高差、气密及检修占用。黄框暂定，B01 空载退让不能外推到全部底盘及载荷。激活清场和复核须有真实现场数据。
- 等舰长复验 D++、2.20 及本方案。保留原通道、逃生路线、05 绕行与 08 避难复核顺序。未改现役入口、碰撞、存档、路网或运行标签。
