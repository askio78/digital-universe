# 舷壁方案 · 2.09 重建

先按[恢复指引](../../../../docs/library/RECOVERY.md)还原 2.08 及其勘误至 d8bf8ea，再叠加本轮增量。保留 2.09 的 poster.jpg 和原运行模型。使用 Node 24 与锁文件对应的离线缓存，在仓库根目录执行

```sh
cd projects/astra
npm ci --offline --ignore-scripts --no-fund --no-audit
cd reviews/bulkhead-209
node verify.mjs | cmp - ../../../../docs/olympus/bulkhead-209/verification.json
node build.mjs
cd ../../../..
sha256sum -c SHA256SUMS --ignore-missing
```

构建脚本先核对 2.08 四份来源的 SHA-256，只在内存中的打包副本提供舷壁选项。原案与 D+ 共用 2.08 岗位、人员、灯光、甲板和仪表图。spec.js 为两侧尺寸，wall.js 为嵌屏与前窗内衬，viewer.js 提供共用相机。verify.mjs 重算并比对既有基准，另核舷壁包络、视角、钢肋、检修和路径。图册、工作表、总图以归档成品恢复。无现役控制、网络调用或存档写入。
