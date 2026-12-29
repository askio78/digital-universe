# 指挥中心 · 档案 2.08

仅生成[独立评审](../../../../docs/olympus/flagship-208/README.md)。先按[版本保留与恢复](../../../../docs/library/RECOVERY.md)在独立目录还原到 2.07，再叠加 2.08 和本轮说明勘误。2.07 提供原 B 模型、岗位和复算基准，从 2.06 直接跳到 2.08 会缺文件。保留归档的 poster.jpg，使用 Node 24 及锁文件对应的离线缓存。仓库根目录执行

```sh
cd projects/astra
npm ci --offline --ignore-scripts --no-audit --no-fund
cd reviews/flagship-208
node verify.mjs | cmp - ../../../../docs/olympus/flagship-208/verification.json
node build.mjs
cd ../../../..
sha256sum -c SHA256SUMS --ignore-missing
```

design.js 定义岗位、坐标、样线。room.js 复用 2.07 的原 B 方案，systems.js 绘制态势屏及星景，岗位与人模复用上轮。viewer.js 为静态 WebGL 评审，所有状态仅存在本页。verify.mjs 用分离轴、平面采样、水平视线与现役路网交叉检查，读取 2.07 复算文件摘要并扫描原舰首表面。图册、总图及工作簿作为归档成品恢复。禁止用评审样线替换运行路径。
