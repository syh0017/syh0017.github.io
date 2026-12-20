# 雨夜の街角 — HOSHI MART

一个可自由拖拽、旋转、缩放的日式雨夜便利店街角微缩模型（三渲二 / cel-shaded 3D diorama）。  
这是一个**纯网页版**单文件场景；打开浏览器即可观看，页面上没有按钮、菜单、标题栏等任何界面元素。

## 交付物

| 文件 | 用途 |
| --- | --- |
| `index.html` | **主交付：网页版 3D 场景**。单文件，双击用现代浏览器打开即可 |
| `preview.png` | 1600×1000 默认视角预览 |
| `gallery/` | 入口、左侧、背面、竖屏等更多视角 |
| `src/`、`tools/` | 全部源码与构建 / 截图 / 校验脚本 |

## 立即观看

直接用现代浏览器打开项目根目录的：

```
index.html
```

无需安装、无需联网、无需本地服务器。首次打开时画面会淡入。这个文件可以单独复制走，或上传到任意静态托管。

## 发布到 GitHub / GitHub Pages

这个目录可以直接作为 Git 仓库根目录。`node_modules/`、测试截图和本地缓存已写入 `.gitignore`，不会被提交。
`index.html` 就在仓库根目录，因此不需要在 GitHub 上执行构建，就能用 GitHub Pages 展示。

1. 在 GitHub 新建一个仓库，例如 `rainy-night-corner`。
2. 在本目录提交并推送：

   ```bash
   git init -b main
   git add .
   git commit -m "Initial release: rainy night convenience store diorama"
   git remote add origin https://github.com/<你的用户名>/rainy-night-corner.git
   git push -u origin main
   ```

   如果电脑没有安装 Git，可以安装 [Git for Windows](https://git-scm.com/download/win) 或 GitHub Desktop，
   也可以直接把本目录中的文件（不要包含 `node_modules/`）拖到 GitHub 仓库的 **Add file → Upload files** 页面。
3. 在仓库打开 **Settings → Pages → Build and deployment**，把 Source 设为 **Deploy from a branch**，
   Branch 选择 `main` 和 `/(root)`，然后保存。
4. 等待 Pages 构建完成，访问：

   ```
   https://<你的用户名>.github.io/rainy-night-corner/
   ```

仓库包含 `.nojekyll`，避免 GitHub Pages 用 Jekyll 处理这些静态文件。建议在仓库的 **About** 中填写简介并把上面的 Pages 地址设为 Website。
克隆仓库后如需重新构建，执行 `npm install && npm run build` 即可；`node_modules/` 不会进入版本库。

## 操作方式

| 操作 | 效果 |
| --- | --- |
| 左键拖拽 / 单指拖动 | 旋转视角 |
| 鼠标滚轮 / 双指捏合 | 缩放 |
| 右键拖拽 / 双指拖动 | 平移视野（带边界限制） |
| 放置不动约 3.5 秒 | 进入缓慢的展示环绕；一旦手动操作即永久停止自动旋转 |

竖屏打开时会自动拉远镜头，保证完整底座仍能横向入镜。支持触屏与高分屏。

## 场景内容

- 完整正方形底座（带底座铭牌、黄铜嵌条、分层台座）
- HOSHI MART 便利店：发光招牌、玻璃橱窗、自动门、雨棚、门垫、内部货架 / 冷柜 / 收银台 / 热食柜 / 吊牌 / 海报
- 自动贩卖机 ×2、暖帘与红色灯笼的小居酒屋、窄巷入口
- 自行车 ×2、雨伞架（四把湿伞）、分类垃圾桶、易拉罐回收桶、饮料周转箱
- 电线杆 ×3、变压器、横担、绝缘子、交错的架空电线、路灯及体积光晕
- 凸面反光镜、街道名牌、「止まれ」标志、限速 30、停车位标志
- 白色护栏、停车位与轮挡、路缘石、触觉铺装、排水沟与格栅、井盖
- 反射路面：真实平面反射 + 程序化积水、雨滴涟漪、店铺与霓虹倒影
- 两层小店（霓虹招牌「スナック月」）、公告栏、橱窗海报
- 空调外机（屋顶、侧墙、后墙、后巷）、管线、屋顶水箱与天线
- 店门口躲雨的小猫
- 约 1500 条动态雨丝、路面涟漪、暖帘 / 灯箱 / 灯光的辉光与泛光

## 画面与实现

- **Three.js r180** WebGL2 渲染，全部几何体由代码生成，无外部模型与图片素材。
- **三渲二**：阶梯式 toon 渐变、反向外壳描边（屏幕空间等宽）、扁平色块与夜景配色。
- **后期**：HalfFloat HDR + 4× MSAA → UnrealBloom → 色调映射（Neutral）→ 色彩分级 / 暗角 / 胶片颗粒。
- **湿地反射**：`Reflector` 平面反射 + 自定义 GLSL：程序化积水遮罩、竖向拖影、雨滴扰动与微光带。
- **雨**：实例化朝向相机的雨丝，带风偏、近远景分层；建筑、雨棚、贩卖机下方自动遮挡；路面另有实例化涟漪环。
- **字体**：M PLUS Rounded 1c 与 Dela Gothic One（按实际用到的字符做子集化并内嵌为 base64）。
- **自适应**：窗口尺寸变化自动调整相机纵横比、泛光与反射缓冲尺寸；竖屏自动拉远。

## 重新构建

依赖 Node.js 18+：

```bash
npm install
npm run build
```

`npm run build` 会：

1. 扫描 `src/` 中用到的日文 / 拉丁字符，从 Fontsource 分包中挑选对应字形并生成 `src/generated-fonts.js`；
2. 用 esbuild 打包 Three.js 与全部场景代码；
3. 内联字体与脚本，输出单文件 `index.html`。

截图 / 自测脚本（需要本机 Edge + Playwright Core）：

```bash
npm run shoot -- --views=default,left,back,entrance --w=1600 --h=1000
npm run shoot -- --views=default --interact=1
npm run verify
```

`npm run verify` 会检查：WebGL 是否成功启动、页面是否只有一个画布且没有可见文字 / 按钮、是否存在任何外部网络请求、
自动环绕是否在首次交互后停止、真实鼠标拖拽旋转与滚轮缩放是否生效，以及关键对象是否都在场景里。

## 目录

```
index.html                 主交付：可交互网页场景
.gitignore                 忽略 node_modules、缓存与测试截图
.gitattributes             文本换行与二进制文件声明
.nojekyll                  GitHub Pages 禁用 Jekyll 处理
preview.png                默认视角预览
gallery/                   更多视角截图
licenses/                  第三方许可文本
src/
  main.js                  渲染器、相机、OrbitControls、后期、响应式、动画循环
  utils.js                 toon 材质、描边、几何与画布文字工具
  textures.js              程序化沥青 / 地砖 / 触觉铺装 / 井盖 / 排水格栅等
  signage.js               所有招牌、海报、贩卖机面板、公告栏等 Canvas 贴图
  street.js                底座、路面、人行道、路缘、标线、停车位、排水
  store.js                 便利店建筑、店内陈设、屋顶设备、店铺后墙
  props.js                 贩卖机、自行车、雨伞架、垃圾桶、空调外机、公告栏、小猫等
  neighbor.js              居酒屋、小巷、壁灯、防盗窗、霓虹招牌
  infrastructure.js        护栏、电线杆、电线、路灯、路牌、反光镜
  wet.js                   湿地反射着色器与封装
  atmosphere.js            雨、路面涟漪、路灯光锥、全局灯光
  index.template.html      页面壳（画布 + 错误回退）
  generated-fonts.js       构建时生成的字体子集（自动生成，无需手改）
tools/
  build-fonts.mjs          字体子集化
  build.mjs                完整构建（输出根目录 index.html）
  shoot.mjs                Playwright 截图与交互验证
  verify.mjs               端到端冒烟测试（npm run verify）
```

## 第三方许可

- Three.js — MIT，见 `licenses/three.js-MIT.txt`
- Dela Gothic One — SIL Open Font License 1.1，见 `licenses/dela-gothic-one-OFL.txt`
- M PLUS Rounded 1c — SIL Open Font License 1.1，见 `licenses/m-plus-rounded-1c-OFL.txt`

场景内的品牌「HOSHI MART / ほしマート」及所有海报、招牌文案均为虚构创作。
