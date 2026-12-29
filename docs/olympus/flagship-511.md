# 奥林匹斯号 V0.51.1 · 舰桥阶梯和自由通行

2026-12-29　·　档案 2.13　·　单人实走复验　·　待舰长签收

[阶梯](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.1/#flagship/stairs) · [实走到舰首，按 K 开始](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.1/#walk/bow) · [全景](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.1/#flagship/hall) · [七页验收手册](https://askio78.github.io/digital-universe/assets/olympus/Olympus-V0511-Guide.pdf) · [工程计划第 82、83 页](https://askio78.github.io/digital-universe/docs/olympus/Olympus-V0511-Plan.xlsx) · [上一版](flagship.md)

## 现场复核

从「阶梯」俯看左舷梯，点「实走至航行区」。若要自己走，按 W 接管，沿梯直走至第二道横向标线，转入中线走下中央梯。返程绕过投影台，换另一侧梯上行。走到最外侧航行席旁，点「步行至梯口」核对能返回 L01。观察视角只调镜头，实际行走沿当班角色的原位置出发。

| 修复前 · V0.51.0 | 修复后 · V0.51.1 |
|---|---|
| ![翼席挤占梯口，两侧可见星空](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.1/before.jpg) | ![连续封板与直通走道](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.1/after.jpg) |

两张图来自同一实机渲染入口和相同检查机位。局部横向 −4.50 m、纵向 14.10 m，视高 1.65 m，视场角 75°。截图使用检查相机，不修改角色位置。

## 问题及处理

上版能沿指定线路到达目的地，但座椅与扶手封住梯脚，部分站位成了孤岛。斜板、台阶和立面没有闭合，护栏旁能直接看见星空。旧的安装检查排除了舰桥自身的装配件，不能发现这些缺口。此次复现了透空和局部高度突变，未观察到角色经此进入舱外活动模式。

- 保留十六岗、座椅与舰长眼位，调整航行席和翼席台面、前后位置、设备支座和投影台。两条横道从投影台前后贯通，桌椅不再挡住梯口。PM-E 改为嵌装，操作位置不变。
- 两侧各五级，宽 1.60 m，每级高 17 cm、深 34 cm。中央四级，宽 1.72 m，每级高 16.25 cm、深 30 cm。两侧坡道和窗前横坡均为 1∶12。尺寸为建模宽度，实际站位要扣除扶手与身体半径。
- 台阶加踢面、两侧封板与连续内底。补足双井门槛，内底止于救援井之前。实物和通行读取同一套站位与踏面，镜头随步幅平顺变化。
- 两舷梯、两条横道、中央梯及外侧航行席加入引导。回到标线之前检查直线路段能否容纳角色，防止引导穿过桌椅和栏杆。地图同步标出坡梯、座席和上层梯口。
- 维持 X154／158 逐侧接应、L01 实位门禁、B1 回运、母港 C、三段窗与双层气密、改装预留和个人存档。没有新增岗位、舱室或传送点。

![从综合层沿中央梯看向航行席](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.1/center.jpg)

## 独立复验

| 项目 | 现场结果 | 适用边界 |
|---|---|---|
| 舰桥平面 | 2 cm 采样 547,200 点，246,333 个可站点均相连。修复前分为 19 片，含细小孤点 | 局部横向 −7.20 至 7.18 m，纵向 0 至 15.18 m，排除活动短闸 |
| 相邻足底 | 486,180 对，相邻最大高度变化从 85 cm 降至 17 cm | 四邻接，基于实际梯级高度 |
| [三维表面](Olympus-V0511-Skin.json) | 61,513 个可站样本均有脚下支撑，未检出躯干碰撞。132,848 个底衬投影连续 | 4 cm 网格。相对踏面 0.365 至 1.87 m，半径 0.30 m。检测受力面允许 35 mm 装饰缝和面层误差 |
| 导航 | 6,929 个离开引导线的起点逐一检查可接入路线 | 12 cm 采样，静态固定设施 |
| 浏览器 | 在舰桥通过 W 键控制器实走 146.97 m，1,067 帧，单步最长 14 cm。随后从航行席旁走回升降口，按引导再经两段楼梯抵达舰首 | 仿真时钟，手动行走由测试控制转向，未写入坐标或使用传送。生产页另验渲染 |
| [整舰复核](Olympus-V0511-Balance.json) | 33 处安装检查，192 组配平，48 种配置 × 137 处目的地双向连通 | 6,576 组图上往返，区分实际行走及拓扑连通 |

验证范围为游戏内单人步行及既有仿真。未验证多人交错、担架转弯、320 人疏散或实船结构气密。 左右接应末端仍位于同一主轴段。舰长复验后，建议按区把同类检查扩展到整舰其他舱室和通道。

## 可复现的检查

在 projects/astra 依锁定版本安装 npm 依赖。在 olympus 下运行以下命令。Python 浏览器用例需 Playwright 和 Chromium。检查探针仅编入测试构建。

```sh
node flagFloor.test.js
node acceptance/flagSkin.mjs
python3 -B acceptance/flagWalk.py
python3 -B acceptance/flagshipRelease.py
node acceptance/flagClearance.mjs
```

## 分阶段源码

1. [统一尺寸](https://github.com/askio78/digital-universe/commit/515cf38ef508e2df79bd351cb5531ac8f439c322)　以同一份舱内坐标定义走道、台阶、护栏和 16 组工位，保留指挥层基准。
2. [调整实物与通行](https://github.com/askio78/digital-universe/commit/fcd5de687814f06e330cf55f3c998157157b1125)　收进翼席和前排控制台，增加封闭踢面、梯侧封板、内底与门槛，统一足底和视点。
3. [连接自由步行路线](https://github.com/askio78/digital-universe/commit/4b456f38b1c200f49712b1e848ede5cc0b4b0825)　增设梯口与横道节点。沿线行走和返梯绕开设备，分列保留双闸联锁。
4. [核对设备坐标](https://github.com/askio78/digital-universe/commit/597f9ca9e69dbf8174679018c998ccdc7691738e)　PM-E 嵌入后壁，设备图、总装模型与实机坐标同步。保持原操作站和电源连接。
5. [复测通行净空](https://github.com/askio78/digital-universe/commit/29213f6705e31598c8fc34a68735617a84eca334)　每 2 cm 检查相邻落差与连通，每 4 cm 对实装三角面查支撑、内底及固定障碍。
6. [实走与复验](https://github.com/askio78/digital-universe/commit/a51e5ffbb3b047385e008c17ff944ca4cf5b77f5)　按键通过左右梯、中央梯和两侧坡道，再从航行席旁返回 L01，上下梯均走实体路径。
