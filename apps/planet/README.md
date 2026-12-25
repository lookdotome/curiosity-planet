# 好奇星球 · 主工程（apps/planet）

面向 iPad 的儿童科学探索 PWA 外壳。负责十岛首页导航、展馆切换、讲解语音联动、收藏、继续探索和本机存储。不做离线缓存：启动时会静默卸载旧版本残留的 Service Worker 并清空 Cache Storage。各展馆本体位于仓库根目录 `halls/`，构建前由 `tools/sync-halls.mjs` 原样复制到 `public/halls/`。

## 十座小岛

首页按 **横屏 5×2、竖屏 2×5** 响应式排列十个展馆（针对 iPad Air 11 触控优化）：

| 展馆 | 目录 |
| --- | --- |
| 动物馆 | `halls/animals/` |
| 植物馆 | `halls/plants/` |
| 元素馆 | `halls/atom/` |
| 电路馆 | `halls/lab/` |
| 宇宙馆 | `halls/cosmos/` |
| 物理馆 | `halls/physics/` |
| 地球馆 | `halls/earth/` |
| 人体馆 | `halls/body/` |
| 海洋馆 | `halls/ocean/` |
| 机械馆 | `halls/machine/` |

原生命馆（`halls/life/`）已拆分并扩充为动物馆和植物馆。`src/main.ts` 会把旧版保存在本机的 `life` 收藏与继续探索记录自动迁移到动物馆或植物馆。

## 目录

- `index.html`：Vue 页面与 iframe 容器（`./halls/<id>/index.html`）
- `src/main.ts`：导航、收藏、继续探索、本机存储、首页语音播放，以及启动时清理旧版本残留的 Service Worker 与 Cache Storage
- `src/pictures.ts`、`src/sky.css`、`src/halls.css`：原创 SVG 场景、动画与横竖屏布局
- `public/`：图标、`manifest.webmanifest`、自注销的 `sw.js`、首页语音 `voice/*.m4a`；`public/halls/` 为同步生成的副本，勿手改
- `tools/sync-halls.mjs`：复制 `halls/*` → `public/halls/`
- `tools/preview.py`：本地预览（`preview-pc.cmd` / `preview-ipad.cmd` 调用）。主壳读取 `dist/`，`/halls/` 直接读取仓库根目录实时的 `halls/`，所有响应禁止缓存；`/sw.js` 返回自注销脚本
- `tools/package_release.py`：把 `dist/` 打成可分发的 zip

## 首页语音

`public/voice/` 中的语音均为豆包语音合成 3.0（团子 3.0）预生成的 24 kbps 单声道、24 kHz AAC `.m4a`：

- 首页欢迎：`home6.m4a`；探索页：`explore6.m4a`；收藏页：`star.m4a`
- 展馆介绍：`animals.m4a`、`plants.m4a`、`atom.m4a`、`lab.m4a`、`physics.m4a`、`earth.m4a`、`body.m4a`。在展馆内点「听一听」时，若展馆的 `read()` 返回真，则由展馆自己朗读当前页
- `home.m4a`、`home4.m4a`、`home5.m4a`、`explore.m4a`、`explore4.m4a`、`explore5.m4a` 为旧版首页语音，当前页面不再引用

不使用浏览器 `speechSynthesis` 回退。

## 与展馆的约定

iframe 加载完成后，`main.ts` 通过 `iframe.contentWindow.planet` 调用展馆暴露的接口：

| 方法 | 作用 |
| --- | --- |
| `read()` | 点顶部「听一听」：读当前页；正在读时停下 |
| `stop()` | 离开展馆 / 切后台时停止朗读 |
| `state()` | 返回 `{page, title, ...}` 当前位置，用于收藏、继续探索 |
| `open(state)` | 恢复上次位置（物种、恐龙节点、元素、分子、电路快照等） |
| `voiceLabel()` | 返回按钮文案（听一听 / 停一下 / 继续听） |

接口实现随展馆代码存放在 `halls/animals/js/app.js`、`halls/plants/js/app.js`、`halls/atom/js/app.js`、`halls/lab/js/main.js`、`halls/cosmos/js/app.js`、`halls/physics/js/app.js`、`halls/earth/js/app.js`、`halls/body/js/app.js` 中，独立打开展馆时无副作用。

## 命令

```sh
npm ci
npm run dev        # 同步展馆后启动 Vite 开发服务器
npm run build      # 同步展馆 → tsc 类型检查 → vite build，成品在 dist/
npm run preview    # vite preview
```

需要 Node.js 22.12+ 或 24。成品在 `dist/`，可直接当静态站发布，无需在服务器运行 Node。

## 本地预览与 iPad

- 电脑：仓库根目录双击 `preview-pc.cmd`（`http://127.0.0.1:18776/`），或 `npm run preview`。
- iPad：同一 Wi-Fi 下双击 `preview-ipad.cmd`，Safari 访问窗口里打印的电脑 IPv4 地址（`:18777`），需要保持联网。
- 修改主壳（`apps/planet/src`、`index.html`）后需要重新 `npm run build`；修改 `halls/` 下的展馆后直接刷新浏览器即可看到。
- 不要直接双击打开 `dist/index.html`（`file://` 不支持模块脚本）。

## 许可

代码 MIT（见仓库根 `LICENSE`）；展馆内的图片与语音素材说明见仓库根 `README.md`。
