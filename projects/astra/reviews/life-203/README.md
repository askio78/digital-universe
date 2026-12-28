# 档案 2.03　·　能源、入住与合格交接三维评审

[独立三维页](https://askio78.github.io/digital-universe/docs/olympus/life-203/) · [评审说明](../../../../docs/olympus/life-203/README.md) · [工作表](../../../../docs/olympus/life-203/Olympus-Review-2.03.xlsx)

以 V0.50.2 及档案 2.02 为基准。只读导入现役规格和公共舱模型。运行版未引用本目录，不读取个人存档。归档内的 poster.jpg 是离线页启动图。依赖使用 projects/astra 的锁文件，从该目录运行以下命令。

```sh
npm ci --ignore-scripts --no-audit --no-fund
cd reviews/life-203
node build.mjs
node verify.mjs > result.json
cmp result.json ../../../../docs/olympus/life-203/verification.json
node verify.mjs --replay > replay.json
cmp replay.json result.json
```

最后两行可选，按 0.1 秒推进独立的普罗米修斯实例，按分钟末保守判定回水，核对 10,080 分钟与归档 week.json。常规路径直接核验记录，另测 24 个逐时案例。design.js 只算设计预算。scenes.js 复用盖亚家具和人物、原 R02 旋转接口、旧三维总装外形及构件。pages.js、viewer.js 和 shell.html 负责八个章节。标线、工序台和库存液柱为示意，桁架与座位参数以评审记录为准。

后续施工须先复核短支路净空、柜体承载和湿区隔离，再核功耗、通行、独立持久化及实员交接。不得直接将样例库存、岸供或支路接入主舰。
