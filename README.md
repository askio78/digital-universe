# Digital Universe · 三维资产库

[《数字宇宙 · 世界观与工程档案》第一卷 · 奥林匹斯计划](docs/olympus/README.md)

[星渊号 V2.0 · 龙骨改装工作台](https://askio78.github.io/digital-universe/assets/astra/Keel.html) · [组件与存档说明](projects/astra/workbench/README.md)
| 作品 | 可编辑源码 | 离线网页 | 预览 |
| --- | --- | --- | --- |
| 奥林匹斯号 V0.7.1 | [舰体与总装台](projects/astra/olympus) | [离线网页](assets/olympus/index.html) | [在线总装](https://askio78.github.io/digital-universe/assets/olympus/) · [GLB](assets/olympus/Olympus-01.glb) |
| 游鳞 | [模型与动画生成器](projects/youlin) | [Youlin.html](assets/youlin/Youlin.html) | [配乐短片](assets/youlin/Youlin-Preview.mp4) |
| 星渊号 | [苏醒 V1.1 · 飞船与分层交互](projects/astra) | [Astra.html](assets/astra/Astra.html) | [拆解演示](assets/astra/Astra-mobile.mp4) |

下载 HTML 后用支持 WebGL 2 的浏览器打开。游鳞另有 [GLB](assets/youlin/Youlin.glb) 和 [Blender 工程](assets/youlin/Youlin-Studio.blend)。星渊号由代码实时生成。

在对应项目目录使用 Node.js 24 运行 npm ci 和 npm run build。星渊号输出到 assets/astra，游鳞输出到项目内的 dist。更多说明见[游鳞指南](projects/youlin/README.md)。奥林匹斯号在 projects/astra 下安装依赖后用 `node build-olympus.mjs` 构建，输出到 assets/olympus。网页均包含第三方库的许可文本。

![星渊号](assets/astra/Astra-preview.jpg)
![游鳞](assets/youlin/Youlin-Studio.png)

## 作品集入口

解压后打开 [index.html](index.html)。GitHub Pages 可选 main 分支根目录。另附 [游鳞高清动画](assets/youlin/Youlin.mp4) 和 [原声 WAV](assets/youlin/Youlin.wav)。星渊号的模型定义见 [model.js](projects/astra/model.js)。

## 使用许可

原创源码采用 [MIT](LICENSE)，原创模型、图像、动画和音乐采用 [CC BY 4.0](LICENSE-ASSETS.md)。

第三方代码按各自许可使用，见 [Three.js](projects/youlin/licenses/Three-LICENSE.txt) 和 [fflate](projects/youlin/licenses/fflate-LICENSE.txt)。
