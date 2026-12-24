# V0.43.0 哈迪斯独立三维评审

仅作选址、空间与接口评审。现役模型来源为 `projects/astra/olympus` 的 V0.42.0。此目录单向导入其造型和坐标定义，不由现役入口加载，也不启动舰上时钟、存档或作业。变更旧版源码后复算时须同时确认基线。

## 复现

使用仓库附带的 `projects/astra/package-lock.json` 与 Node.js 24。首次缺依赖时在 `projects/astra` 执行 `npm ci`。从仓库根目录运行下列命令。

```bash
node projects/astra/reviews/hades-043/build.mjs
python3 -B projects/astra/reviews/hades-043/audit.py
```

构建输出为 [单文件 HTML](../../../../docs/olympus/hades-043.html)。Three.js 和对应许可均内嵌，封面采用同目录的 `hades-043.jpg`。已有[图册](../../../../docs/olympus/hades-043.pdf)与[说明](../../../../docs/olympus/hades-043.md)另存。浏览器启用 WebGL 2，本地可直接打开。布局与票据只存在当前页面内，不读写现役存档。

- `baseline.js` 组装现役副本。用默认上挂、HR-01 实艇和一个签收座示例，测试时在副本中轮换母港弧底和 K1。只调用造型同步。
- `plan.js` 存放提案尺寸、导轨、人员动线和拟留平面。`structure.js` 复用原壳和旧案，加上修订支座、井廊、侧取盒与导轨。`workshop.js` 绘制新的 HAD-01 与前环预留示意，沿用旧案其余分层。
- `scene.js` 负责装配与视角。`surface.js` 只合并评审页的固定表面，测量仍使用原始网格。`viewer.js`、`illustration.js` 和 `pages.js` 负责相机、标签和界面。分层图拉开距离，通路图、短颈局部以示意体定位，生活图按局部展开。三者不能直接测量实装距离。
- `survey.mjs` 提取米制三角网格。`clearance.cpp` 和 `audit.py` 需要 C++17、Python 3、NumPy，在临时目录中编译和测距。默认核对 `clearances.json`，仅在确认变更了设计参数时用 `--record` 重算并检查差异。
- 数值为网格表面最短距离与静态预留体比对。直出段按各泊位中心的 17 × 12.8 × 108 米受限空间估算，双环按两处 48 × 212 × 212 米整体扫掠预留体。检查 3 档弧高、各档 3 艘子舰冷移体、16 条机库直出段和 8 次单件腹挂。门扇及吊具的连续动作、完整包容关系、密封、承力、散热和人因需另验。
- 明确区分外部箱轨、LC-01 接收间和原轨。开口及鞋座面是有意对接，数值 0 需按对象解读。侧取盒与接收间内部网格按收回状态核对。检修和担架平面只验证矩形预留无重叠及转弯尺度，待舱体获批后再实走。
