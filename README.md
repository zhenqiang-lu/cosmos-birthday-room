# 月牙湾 · 孤岛漫游 H5

## 静态服务器部署

把 `github-pages/` **里面的文件和目录**一起上传到站点根目录或任意子目录。入口是 `index.html`，无需 Node.js、数据库、微信 SDK 或构建步骤。

```text
index.html
styles.css
js/
assets/
  icon.png
  audio/
```

资源使用相对路径。例如部署到 `/moonbay/` 后，访问 `https://example.com/moonbay/`。服务器应使用目录默认页 `index.html`，并为 `.js` 文件返回 JavaScript MIME 类型。避免把脚本和声音的请求重写到 HTML 页面。

本地预览可从仓库根目录启动静态服务。

```sh
python3 -m http.server 8080 --directory github-pages
```

打开 [本地游戏](http://localhost:8080/)。浏览器通过 HTTP 加载 ES 模块和声音，直接双击 HTML 文件可能无法运行。

用以下命令从仓库根目录制作部署包。

```sh
mkdir -p outputs
(cd github-pages && zip -X ../outputs/moonbay-h5.zip index.html styles.css js/*.js assets/icon.png assets/audio/*.wav)
```

原有 GitHub Pages 工作流同样发布 `github-pages/`。

## 玩法

- 拖动画面转头，左下角摇杆或点击地面行走。电脑可以用 WASD。
- 靠近物品后，点物品或拾取提示，也可以按 E。
- 点右下角背包或按 B，选择物品后点丢弃。物品留在地面，可以再次拾取。
- 右上角问号打开操作指南。支持全屏的浏览器还会显示全屏开关。
- 第一次操作后开启声音，左上角可静音。页面切到后台时暂停。
- 存档保存在浏览器当前站点的 localStorage 中，键名为 `moonbay-v1`。位置、背包、地面物品和静音偏好会保留，不跨设备同步。

## 应用开发

游戏逻辑、WebGL 场景和界面在 `github-pages/js/`，静态入口是 `boot.js`。原项目的应用首页 `app/page.tsx` 复用同一个 `mountGame`。可使用 Node.js 22.13+ 和 npm 运行应用构建和测试。

```sh
npm ci
npm run dev
npm test
npm run lint
```

`npm test` 会执行生产构建，并验证首页渲染、资源、物品拾放、寻路、碰撞与海岸限制。仅部署静态站点时直接使用上方的静态目录。
