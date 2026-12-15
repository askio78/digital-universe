# 游鳞 · 机械锦鲤

这是一件可以亲手改形、拆开观察和导出模型的三维作品。鱼身由截面曲线和参数曲面生成。154 片鳞甲、10 枚齿轮、脊柱、触须和鱼鳍共用一套 251 节的骨骼。精细模型含 183,414 个顶点、286,682 个三角面，按表面材质合并成 16 个蒙皮网格。

## 一分钟体验

用支持 WebGL 2 的现代浏览器打开 **Youlin.html**。桌面版可以直接打开文件。如果系统默认调用文件预览器，请改用浏览器打开。桌面浏览器开启硬件加速时效果最佳。文字、几何、声音和导出程序都在这一个文件中。

1. **先看演示。** 点右上角的「演示」或带三角形的方框。打开喇叭可听到 24 秒的原作配乐。点画面暂停，再点一次继续。退出后返回原来的操作模式。
2. **亲手改形。** 选「塑形」，再选「蝶尾」。拖鱼鳍上的四个金色圆点，看看尾长、尾幅、背鳍和胸鳍如何变化。正侧视角下，上尾尖调开幅，下尾尖调长度。视角过斜时可用滑杆精调。切换「网格」能看见三角面跟着骨骼一起弯曲。「原型」恢复初始比例。
3. **看里面怎么动。** 选「拆解」，把滑杆推到右端。点击「隐藏鳞甲」，再把拆解程度拉回 0%，就能看见分节脊柱驱动尾鳍的过程。点「双侧机芯」标注，把倍率设为 0.25×，观察中央大轮、四枚小轮和摆轮。
4. **让锦鲤追上手指。** 切到「投喂」，在水面上点一下或沿弧线划动。锦鲤会按顺序转身追食。最多保留十颗尚未吃到的鱼食。顶部数字累计已吃到的颗数。「清空水面」移除剩余的鱼食。
5. **留下作品。** 左下角选择朱砂、青瓷、曜金。相机图标可生成没有控件的 PNG。「塑形」中的「导出 GLB」会打包当前比例、默认釉色、全部材质变体和两段动画。等「保存 GLB」出现后点击下载。刷新或关页前请先导出自定义造型。

在「观赏」「拆解」和「塑形」中，拖动空白处旋转，滚轮或双指缩放，右键拖动或双指同向移动平移。点缩放读数恢复 100%。点鱼身查看部件，轻点空白区域退出特写。帮助面板里的「渲染画质」可切换自动、精细、流畅。流畅模式的预览使用 59,495 个三角面，导出 GLB 始终使用精细网格。

| 键盘 | 操作 |
| --- | --- |
| 1 / 2 / 3 / 4 | 观赏 / 拆解 / 投喂 / 塑形 |
| 空格 / Esc | 暂停或继续 / 返回 |
| R / + / − | 恢复视角 / 放大 / 缩小 |
| 方向键 | 旋转，特写中左右切换部件。聚焦金色控制点时微调比例，按住 Shift 每次调 5% |
| L / W | 显示标注 / 在塑形模式切换网格 |
| M / P / F / ? | 声音 / 留影 / 全屏 / 帮助 |

## 模型与动画

- **Youlin.glb** 是可导入 Blender、Three.js 和其他 glTF 2.0 工具的朱砂原型。两个动作分别是 8 秒游动和 8 秒拆解复原。查看器通常默认播放其中一个动作。若能选择动画，请分别播放。三套釉色使用 KHR_materials_variants 扩展，未实现扩展的工具显示默认釉色。模型的 asset.extras 中也记录了形状参数。
- **Youlin-Studio.blend** 是独立的 Blender 4.3 工程。按空格播放 16 秒时间线。第 0–191 帧游动，第 192–383 帧拆解与复原。跳到第 287 帧可看展开状态。小键盘 0 切换摄像机视角，F12 渲染当前帧。默认隐藏叠加层，按 Shift + Alt + Z 打开叠加层后可以检查骨骼。9 张贴图已经嵌入。
- **Youlin-Studio.png** 是用 Cycles 从工程第 0 帧渲染的 2560 × 1440 静帧。
- **Youlin.mp4** 是由网页演示镜头逐帧渲染的 24 秒短片，1920 × 1080，24 fps，48 kHz 立体声。网页、标准 glTF 材质和 Cycles 使用的灯光与着色不同，金属反射和半透明鳍膜会有差异。GLB 只含锦鲤和动画，水面、交互控制、镜头和配乐由展示程序提供。

## 从源码构建

在源码根目录使用 Node.js 22 或 24 和 npm。已附上锁文件、降级海报与演示音频。

```sh
npm ci
npm run build
npm start
```

访问 [本地预览](http://localhost:3000/)。构建生成的 dist/index.html 就是完整离线页。启动服务只提供首页和 /youlin.html 下载地址。可用 PORT 指定端口。

- `npm run model` 生成 dist/Youlin.glb 并用 glTF Validator 检查。可用 `node tools/model.mjs dist/custom butterfly 1` 导出青瓷蝶尾。依次传入目录、造型名和釉色序号。造型名可选 compact、natural、butterfly，序号 0、1、2 对应朱砂、青瓷、曜金。
- `npm test` 检查网格索引、法线、蒙皮权重、形变复原、透视拖动、齿轮速比、取景、200 组投喂与 glTF 导出。
- `npm run test:browser` 使用 Playwright 做无外部网络的浏览器测试。默认选择系统 Chromium 或 Playwright 自带的 Chromium。如缺浏览器，先运行 `npx playwright install chromium`，也可通过 BROWSER 指定已有 Chromium 的路径。截图放在系统临时目录的 youlin-captures，或用 CAPTURES 指定输出目录。

### 几何与交互代码

| 模块 | 作用 |
| --- | --- |
| src/form.js 和 src/geometry.js | 由截面样条得到鱼体表面，生成管线、旋转体与蒙皮 |
| src/head.js、body.js、fins.js | 眼与触须、鳞片分片、齿轮轮廓、肋骨以及曲面鳍条 |
| src/shape.js 和 src/grips.js | 在绑定姿势下改形，变换法线和关节枢轴，通过透视投影将屏幕拖动还原为形状参数 |
| src/finish.js 和 src/water.js | 程序纹理、金属和釉面反射、鳍膜、悬浮粒子与水下光束 |
| src/stage.js、pond.js、tour.js | 镜头取景、网格拾取、游动控制、追食路径和演示分镜 |
| src/serialize.js 和 src/export-worker.js | 打包 glTF 网格、材质变体、内嵌 PNG 和骨骼动画 |
| src/atelier.js、main.js、labels.js | 编辑面板、鼠标触摸输入、跟随部件移动的标注 |

### 可选的渲染流程

生成 GLB 后，用安装了 glTF 导入器的 Blender 4.3 运行下列命令。第三条需要带 OpenImageDenoise 的官方 Blender 或兼容的 bpy。静帧参数依次为输出路径、帧号、分辨率比例、采样数和线程数。

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/studio.py
blender -b dist/Youlin-Studio.blend --python-exit-code 1 -P tests/studio.py
blender -b --python-exit-code 1 -P tools/render_studio.py -- dist/Youlin-Studio.png 0 100 40 2
```

短片使用 Playwright、FFmpeg、Python 3、NumPy 和 SciPy。下列命令面向 Bash。渲染完整片需要约 2 GB 临时空间。先运行 `node tools/movie.mjs` 可以对照低分辨率分镜。脚本自动跳过已有帧，设置 REPLACE=1 可以重绘。

```sh
python3 tools/score.py dist/Youlin.wav
OUT=dist/frames FRAMES=1 W=1920 H=1080 node tools/movie.mjs
bash tools/encode.sh
```

网页中的配乐已内嵌。修改作曲脚本后，可使用 `ffmpeg -i dist/Youlin.wav -filter:a volume=-5.4dB -c:a libmp3lame -b:a 128k public/tour.mp3` 重制网页配乐，再运行 `npm run build`。

建模、材质、动画、配乐均由项目代码生成。网页分发使用的 Three.js 和 fflate 许可文本附在离线文件末尾，也在 licenses 目录内。
