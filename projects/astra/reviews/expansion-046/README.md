# 全舰扩建与接口规划 · 档案 1.87

[在线三维](https://askio78.github.io/digital-universe/docs/olympus/expansion-046.html#atlas) · [设计、尺寸与决策](../../../../docs/olympus/expansion-046.md) · [九页图册](../../../../docs/olympus/expansion-046.pdf) · [第 15 页签](../../../../docs/olympus/Olympus-Plan-1.87.xlsx)

独立规划稿。复用 V0.45.0、1.86 已有装配和评审模型。网页内嵌渲染器、图形与备用总图。首次装配时保留总图，WebGL 2 不可用时提供 PDF 和总图链接。图册链接使用在线地址，离线时可打开同一目录的文件。页面不读取存档，不写舰时、舱压、人员或库存。

## 重建和复核

使用档案 1.87 对应的完整目录，从仓库根目录执行。Node 24、npm 锁文件，复用已安装依赖时可跳过第一行。

```sh
npm ci --prefix projects/astra --ignore-scripts --no-audit --no-fund
node projects/astra/reviews/expansion-046/verify.mjs
node projects/astra/reviews/expansion-046/build.mjs
python3 -B projects/astra/reviews/expansion-046/access.py
python3 -B projects/astra/olympus/acceptance/plan.py --json
```

- `plan.js` 为本稿候选坐标、接口、分组与台账条目。其余坐标来自现役源文件。修改后同步图册、计划表、规划说明和校验清单。`verify.mjs` 默认只读比较 [survey.json](survey.json)。仅在新修订经过核对后用 `--write` 生成新记录。独立稿不加入母舰运行包。
- `verify.mjs` 读取实际回送指示件的包围盒，在 58–61 秒两趟各采 301 帧，并检查每段外包络。旧位作为应当检出的反例。新位验证箱体、端面、抽换和分组避让。对照 284 个静态体块，绕 X 旋转件取外接框。三档弧高另作可见网格三角面与候选箱相交检查。机库转弯只测中心。静态面片筛查不能替代实体包含、动态夹具或疲劳分析。
- `budget.js` 调用现役普罗米修斯，六组 900 秒对比，0.1 秒步长。对照 466 K 协同与 493 K 保护阈值，检查能量平衡。`thermal.js` 逐秒显示采样，保护动作与尖峰可能落在两次读数间。支承弯矩和质心仅为假定载荷下的灵敏度估算。
- `access.py` 需 Python 3、Playwright 与 Chromium，可设置 CHROMIUM。隔离存档，读取原验收行走逻辑，用实舰导航做 16 站往返和离岗检查。HL28.5exit 是途经节点，选择 HL28.5shop 并测量沿途步点与出口的距离。测试只覆盖现役通路。新增舱没有可用入口。
- `section.js` 仅在评审副本裁去完全位于同一剖切面外侧的三角面。验证使用完整原网格。`scenes.js` 和 `plant.js` 描绘选址及接口断点，`pages.js` 与 `viewer.js` 负责图注、键盘、镜头及时间轴。七章 23 个视角。进入 `#retrofit` 对照旧位，`#retrofit/2` 改看残料，`#works/2` 看双支承，`#power/2` 看叠加试载。

本次按评审级增量复核。关联运行测试为 `shipPlan`、`flowRig`、`hangars`、`harbour`、`hades`、`prometheus` 和 `powerDeck` 的 `.test.js` 文件。V0.45.0 已验的实装证据仍见 [历史验收](../../../../docs/olympus/acceptance/history.md)。任何拟建部分均不得据此标记为已装舰。
