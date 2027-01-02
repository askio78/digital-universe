# 第 03 阶段全舰通行 · 独立评审 2.29 源文件

[评审与施工计划](../../../../docs/olympus/passage-229/README.md) · [专项数据](../../../../docs/olympus/passage-229/checks.json)

在含已锁定依赖的 projects/astra 目录执行 npm ci。以下示例从仓库根目录运行，输出指向全新临时目录。使用 Node 24、Python Playwright 和支持 WebGL 2 的 Chromium。模型来自 2.28 的 03 目录，取名含「现役整舰模型」和 749219e 的 .glb.xz 原件，核过上一轮摘要后先解压。SHIP 必须是绝对路径，使用原始 GLB 字节。不要用旧外观模型替代。

```sh
export SHIP=/absolute/path/save.glb
export OUT="$(mktemp -d)"
src=projects/astra/reviews/passage-229
view=docs/olympus/passage-229
node "$src/build.mjs"
cmp "$OUT/index.html" "$view/index.html"
cmp "$OUT/checks.json" "$view/checks.json"
CHROMIUM=/usr/bin/chromium python3 -B "$src/browser.py" "$OUT/index.html"
```

- extract.mjs 核定模型 SHA-256，按原层级保留主要网格及边线，整体量化网格为 25 mm，仅供定位。构建时可用 MESH 提供同次缓存，校验摘要一致才接收。量测由 check.mjs 直接调用现役原件、门扇、路径和保护参数，不用量化模型。
- network.js 沿用 transit-219 任务和求路。数据重新从现役 passages 和母港 fittings 生成。graphics.js 负责视角、比例尺和投影标注。rig.js 复用医疗、住舱、环廊、库区、人物、工蚁和担架构造，辅以剖切、示意台面和拟议导向。现场按独立展开坐标显示。medical.js 和 motion.js 给出推演时序。program.js 列六批、拟议互斥资源及恢复条件。
- check.mjs 的 linked 是现役模块探针。conflicts 是评审规则检查。压力、时间、故障位置和动画停点仅作方案示意。browser.py 使用离线浏览器截获主文档，直接交付本地字节，其余资源禁用。检查交互、47 个现场工况、17 组路线、9 组试派及 390 px 视口。无生产入口、存档写入及跨站依赖。
- 单文件可直接打开。地址锚点包括 #map、#site/04/bed、#site/04/room、#route/8/fault、#joint/1/loss 和 #plan。无需启动开发服务器。重建不替代三级验收。
