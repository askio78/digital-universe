# 安全专题 · 2.11 重建

先按[恢复指引](../../../../docs/library/RECOVERY.md)还原 2.10 至 693807a，再叠加本轮增量。保留 2.11 的 poster.jpg 和原运行模型。使用 Node 24 与锁文件对应的离线缓存，在仓库根目录执行

```sh
cd projects/astra
npm ci --offline --ignore-scripts --no-fund --no-audit
cd reviews/safety-211
node verify.mjs | cmp - ../../../../docs/olympus/safety-211/verification.json
node build.mjs
cd ../../../..
sha256sum -c SHA256SUMS --ignore-missing
```

构建仅在内存中适配 2.08 至 2.10 原有模块。检查固定来源哈希，复算上版数据，复用现役压力逻辑生成只读回放。网页自带模型，不访问存档与现役运行实例。评审用尺寸不构成结构认证。
