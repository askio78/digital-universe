# 05 号 · 评审 2.23 复建

[方案与边界](../../../../docs/olympus/bypass-223/README.md) · [在线三维稿](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/)

从与本档对应的完整副本取现役 V0.52.0、评审源码及原始母舰模型。轻量区可将 SHIP 指向完整副本的 assets/olympus/Olympus-01.glb。使用 Node 24，依赖按 projects/astra/package-lock.json 安装，浏览器测试需 Python Playwright 和 Chromium。在仓库根目录执行以下命令。已有相同锁文件的依赖可直接复用。

```sh
npm ci --ignore-scripts --prefix projects/astra
V=projects/astra/reviews/bypass-223
export OUT="$(mktemp -d)"
node "$V/verify.mjs"
node "$V/build.mjs"
cmp "$OUT/index.html" docs/olympus/bypass-223/index.html
python3 -B "$V/browser.py"
```

- 可用 CHROMIUM 指定系统浏览器路径。默认不写复算文件，明确使用 `--write` 时才重新生成 checks.json。测试使用浏览器内存路由，禁止联网资源。
- survey.mjs 复用 2.19 的测绘及寻路器，在现役 passages 和 pressureBoundary 上重算。双断同时删除两组禁行边。前支组要求经 ax245、g245。model.js 按米插值，闭锁取人物或车辆与门的相对位置，无存档依赖。
- build.mjs 使用 2.14 的母舰提取器，校验原 GLB 摘要，复用 crewWay 的外廊、门框及原动作。构建时仅在内存切出 G01，若原门框形式改变须复核。geometry.js 核对 12 个侧框实测横向净距，剖切非门框墙面。图上尺寸按源码，母舰缩略网格仅供定位。
- verify.mjs 检查连续路径、保留位、双断、门序、卷闸、车头止线、分时让行及宽度边界。最大车宽取 1.60 m，车体外接圆与人员半径 0.56 m 作平面保守分离检查。只用于方案筛查，未校核实物气密、制动与转角。
- 发布目录为 docs/olympus/bypass-223，独立于运行入口。保留原评审、锁文件与标签。
