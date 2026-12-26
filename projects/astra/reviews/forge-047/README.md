# 1.89 · 右舷首件评审复核

[评审依据与限制](../../../../docs/olympus/forge-047.md) · [计算结果](survey.json)。以 V0.46.0 的 beedb71 为底。仅引用现役代码，入口为独立 HTML，无存档写入。按 1 至 7 切页，空格播放，F2 看大图。

在 projects/astra 按锁文件安装依赖后运行以下命令。

```sh
node reviews/forge-047/verify.mjs
node reviews/forge-047/build.mjs
python3 -B reviews/forge-047/access.py
```

保留 docs/olympus/forge-047.jpg 作为离线回退图。复算默认只比对，改稿时才用 `--write` 更新 survey.json。access.py 需 Playwright、Chromium 与 WebGL 2，复用现役走路断言与内存探针，关闭传送。验证现役 20 站与离岗巡检，未把拟设工位接进正式路网。

plan.js 给出轴向包络、示例传感器和独立动作时间轴。rig.js 引用现役巡检设备和工蚁。桥、短轨、台面设备为概念件。verify.mjs 每 0.01 秒检查位置连续、闸位、夹持、归位和跨板高度。三档布局比较包络，担架每度一组，供电副本每 0.1 秒一步。数值不证明实体制动、密封或全姿态无碰撞。
