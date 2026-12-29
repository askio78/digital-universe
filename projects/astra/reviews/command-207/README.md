# 指挥中心 · 档案 2.07

仅生成[独立评审](../../../../docs/olympus/command-207/README.md)。在 2.06 与本次增量恢复好的独立目录，保留归档的 poster.jpg，使用 Node 24 及锁文件对应的离线缓存。仓库根目录执行

```sh
cd projects/astra
npm ci --offline --ignore-scripts --no-audit --no-fund
cd reviews/command-207
node verify.mjs | cmp - ../../../../docs/olympus/command-207/verification.json
node build.mjs
cd ../../../..
sha256sum -c SHA256SUMS --ignore-missing
```

design.js 定义岗位、坐标、样线。room.js 复用原舰桥，equipment.js 定义仪器与盖亚人模。viewer.js 为静态 WebGL 评审，所有状态仅存在本页。verify.mjs 用分离轴、平面采样、水平视线与现役路网交叉检查，读取 2.06 复算文件摘要。图册、总图及工作簿作为归档成品恢复。禁止用评审样线替换运行路径。
