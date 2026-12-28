# 前轴救援与独立保障 · 档案 2.01

[三维方案](https://askio78.github.io/digital-universe/docs/olympus/rescue-201/) · [设计输入、限制与变更范围](../../../../docs/olympus/rescue-201/README.md) · [恢复说明](../../../../docs/library/RECOVERY.md)

二级独立评审。复用现役双舱、轴廊、舰体、舰桥、泊位和医疗尺寸。`design.js` 仅建评审参数，`pages.js` 提供视图与读数，`scenes.js` 负责场景。`viewer.js` 不连接真实游戏、舰时、遥控、库存或存档。双舱墙体和切片用于示意，不绘制实际切割施工图。

## 在恢复的副本复算

在工程根目录用 Node 24 和锁文件中的 Three.js 0.180.0、esbuild 0.25.11。海报为本版视图快照，须与源码同时还原。PDF 和工作表是归档成品，构建命令只生成独立 HTML。

```sh
cd projects/astra
npm ci --ignore-scripts --no-audit --no-fund
cd reviews/rescue-201
node verify.mjs > /tmp/olympus-rescue201.json
cmp /tmp/olympus-rescue201.json ../../../../docs/olympus/rescue-201/verification.json
node build.mjs
cd ../../../..
sha256sum -c SHA256SUMS --ignore-missing
python3 -B projects/astra/olympus/acceptance/plan.py --json
```

整仓核验时去掉 `--ignore-missing`。在 `projects/astra/olympus` 可复跑本次复用的专项测试。

```sh
node --test zeusBays.test.js zeusDispatch.test.js pressure.test.js pressureRig.test.js medicalRoute.test.js gaiaHome.test.js portTransit.test.js berthControl.test.js passages.test.js shipWatch.test.js prometheus.test.js powerLink.test.js escape.test.js
```

## 核验边界

- `verify.mjs` 仅复制现役节点与边，拆分两段端部连接并加入两支候选救援边。先测现役受困，再核正常状态的 133 个目的地双向可达、封闭中段、任一路失效与两端都失效。Z1door 和 A2door 表示舱内侧集散坐标。未经过原闸走向破口。图验证不代替第一人称实走。
- 28 秒单轮门序每 0.01 秒采样，核双门、担架纵向占用、故障拒绝、复压和人员时限。简化预算与门控条件未接入现役联锁。耐火等级、承力、失压流体、人员与工蚁混行仍须实施后验证。
- 复用 `zeus-050/envelopes.mjs` 的可见网格三角形检测。预期异常保留在输出中，删除或增加冲突均需解释。折线路径采用每侧 0.12 m 扫掠，显示线宽、光标与高亮环仅为读图。已排除的长接管是对照样本。
- `sensitivity.cases` 为三档弧底、八种子舰状态、四种机库装载和两种 K1 情形。各取样点单位质量 1 t。张量交叉项按负号约定。工作表第 43 页签列出缺项，严禁据此认定整舰已配平。
- 浏览器复核时从 `#split` 开始，遍历八页 25 个状态及滑杆端点，查看 `#pressure/2`、`#rescue/2` 保持闭锁，`#energy/3` 显示再掉电，`#map/1` 对应现役 24 m。可用 F2 隐藏面板。离线 HTML 不依赖外部资源，图册和文档链接需联网。
