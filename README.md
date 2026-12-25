# 好奇星球 · Curiosity Planet

面向 iPad 的儿童科学探索网页应用。十个互动展馆装进一个「星球」：进馆、听讲解、点星星收藏、接着上次的进度继续玩。无需账号，收藏与明信片只保存在本机。

## 十馆结构

首页为十座小岛：**横屏 5×2、竖屏 2×5** 的响应式布局，针对 iPad Air 11 的触控操作优化。原来的生命馆（`halls/life/`）已拆分并扩充为**动物馆**和**植物馆**；旧版保存在本机的「生命馆」收藏与继续探索记录会自动迁移：植物辨认页转到植物馆图鉴，其余页面转到动物馆的动物王国。

```
apps/planet/          主工程（Vue 3 + Vite + TypeScript）：十岛首页、导航、语音、收藏
halls/                独立展馆：零构建、零依赖，可单独打开，也可被主工程以 iframe 嵌入
  animals/            动物馆：动物王国（分类阶梯 / 亲缘对比 / 奇趣动物 / 38亿年演化长河）/ 恐龙与鸟（演化树 / 恐龙身高尺 / 考古挖化石）
                      / 超能力实验室（动物感官大揭秘 / 世界动物之最比一比 / 蝴蝶与青蛙变态发育）
                      / 生态与伪装（伪装捉迷藏 / 草原、海洋、雨林食物网 / 动物大迁徙世界地图）/ 动物小博士
  plants/             植物馆：植物与真菌图鉴（分科图鉴 / 搜索 / 亲缘对比 / 场景筛选）/ 植物小工厂（光合作用 / 种子旅行记 / 一粒种子的成长日记 / 花朵解剖与传粉小剧场）
                      / 奇妙植物园（食虫植物 / 植物防身术 / 蘑菇王国）/ 餐桌上的植物（食物归位到根、茎、叶、花、果实、种子）/ 植物小博士
  atom/               元素馆：元素是什么 / 走进原子 / 元素周期表 / 拼分子（20种）/ 小挑战
  lab/                电路馆：自由实验 / 示例电路（实时电路仿真 + 讲解）
  cosmos/             宇宙馆：3D可旋转行星与太阳系 / 恒星的一生 / 相对论吸积盘黑洞与中子星 / 星系 / 语音问答
  physics/            物理馆：重力实验 / 磁力探索 / 光学迷宫 / 物理问答
  earth/              地球馆：六大力量地貌大观（39种地貌 + 一对一成因对比）/ 火山实验室 / 地貌雕刻师 / 地球探险家（真实中国与世界地图、明信片与问答）
  body/               人体馆：人体透视镜（八大身体系统）/ 器官实验室（心跳 / 呼吸 / 消化 / 反射）/ 细胞保卫战 / 人体小侦探
  ocean/              海洋馆：深潜探秘 / 潮汐与洋流 / 珊瑚礁家园 / 海洋小博士
  machine/            机械馆：简单机械工坊 / 齿轮实验室 / 交通大揭秘 / 造桥测承重 / 机械小博士
preview-pc.cmd        Windows：一键预览（需 Python 3）
preview-ipad.cmd      Windows：局域网预览，供 iPad 同网访问
```

每个展馆目录的约定：

| 路径 | 说明 |
| --- | --- |
| `index.html` | 页面结构，只引用本目录资源（相对路径） |
| `style.css` | 样式 |
| `js/` | 数据层与逻辑代码（如 `assets.js`、`data.js`、`credits.js`、`map-geo.js`、各互动模块脚本） |
| `audio/` | 离线预生成的讲解语音 `.m4a`（24 kbps 单声道 AAC，独立文件，不再内嵌 base64） |
| `images/` | 图片统一为 `.webp`：精选实物与实景照片（动物馆的物种、植物馆的植物与物种、元素馆的元素实物、宇宙馆的天体影像、地球馆的地貌实景），以及儿童科普绘本插画（人体馆 `anatomy/`、`labs/`、`battles/`、`cells/`，动物馆 `storybook/`，植物馆 `art/`） |

### 画面与互动

- 人体馆、动物馆与植物馆的新增内容采用**儿童科普绘本风 `.webp` 插画**作底图，上层叠加轻量的 Canvas 2D / SVG 交互热点、粒子与动效（血流、气流、心电图、反射电弧、食物轨迹等）。
- 原生命馆的精选实拍照片与讲解语音按类别完整迁移到动物馆和植物馆。

展馆末尾的内嵌代码暴露 `window.planet` 接口（`read` / `stop` / `state` / `open` / `voiceLabel`）。被主工程嵌入时，父页面用它做语音联动、收藏、"继续探索"与状态恢复；单独打开时接口闲置，无副作用。因此构建期不再向展馆注入任何代码。

## 快速开始

需要 Node.js 22.12+ 或 24。

```sh
npm run install:app    # 等价于 npm --prefix apps/planet ci
npm run dev            # 本地开发预览（http://127.0.0.1:5173）
npm run build          # 生成 apps/planet/dist
npm run preview        # 预览构建产物
```

也可以进入 `apps/planet` 目录直接执行 `npm ci`、`npm run dev`、`npm run build`。Windows 下可双击根目录的 `preview-pc.cmd`（电脑预览 `127.0.0.1:18776`）或 `preview-ipad.cmd`（局域网 `:18777`）。预览服务器的 `/halls/` 直接读取仓库根目录实时的 `halls/`，并禁止浏览器缓存，因此修改展馆后刷新浏览器即可生效；修改主壳后需要重新 `npm run build`。

## 构建与运行机制

- `apps/planet/tools/sync-halls.mjs`：把 `halls/*` 原样复制到 `apps/planet/public/halls/`（构建产物，已忽略），Vite 随之输出到 `dist/halls/`。
- `apps/planet/src/main.ts`：Vue 壳。`iframe` 加载 `./halls/<id>/index.html`，`@load` 后经 `window.planet` 读写展馆状态。
- `apps/planet/src/pictures.ts`、`sky.css`、`halls.css`：原创 SVG 场景、动画与横竖屏布局。
- **离线语音**：全站讲解语音统一使用火山引擎**豆包语音合成 3.0（团子 3.0，`multi_female_tuanzi_v3_uranus_bigtts`）**预先生成，再经 `ffmpeg` 转为 **24 kbps 单声道、24 kHz 的 AAC `.m4a`**。动物馆、植物馆中从原生命馆迁移过来的旧讲解语音保持原样保留（`audio/tracks/`、`audio/dino/` 等）。首页语音位于 `apps/planet/public/voice/`：首页欢迎与探索页分别使用 `home6.m4a`、`explore6.m4a`，各展馆介绍为 `<展馆id>.m4a`。缺少语音时只显示温和提示，**不使用浏览器 `speechSynthesis` 机械合成音回退**。
- 本项目不使用 Service Worker 和离线缓存。`apps/planet/public/sw.js` 是自注销脚本，`apps/planet/src/main.ts` 启动时也会静默卸载旧版本残留的 Service Worker 并清空 Cache Storage。
- `apps/planet/public/`：图标、manifest、首页语音 `voice/*.m4a`。

## 发布

把 `apps/planet/dist/` 整个目录放到任意静态站点即可，使用时需要联网。站点不能把资源缺失回退成首页；若站点上曾发布过带 Service Worker 的旧版本，可在原 `sw.js` 位置保留自注销脚本，帮助旧设备卸载残留缓存。较大资源均为独立文件，不再有超大单文件要求。

要生成可分发压缩包：`py apps/planet/tools/package_release.py`（输出 `apps/planet/好奇星球-网页发布包.zip`）。

## 许可与素材说明

- 代码与工程：[MIT](./LICENSE)
- 动物馆、植物馆的物种与植物照片、`halls/atom` 的元素实物照片及 `halls/earth` 的地貌实景照片来自 Wikimedia Commons，归各自作者所有；署名、来源与许可信息分别保留在 `halls/animals/js/assets.js`、`halls/plants/js/assets.js`（`__CREDIT` / `PLANT_PHOTOS` 等）、`halls/atom/js/assets.js` 与 `halls/earth/js/credits.js` 及页面展示中，再分发时请一并保留
- `halls/earth/js/map-geo.js` 的真实地图矢量数据：中国省级行政区划与南海断续线源自 DataV GeoAtlas（`100000_full`），世界各国与周边邻国边界源自 Natural Earth 50m（公有领域），长江与黄河水系源自 Natural Earth 10m 河流数据（公有领域）
- 宇宙馆影像见[来源与处理说明](halls/cosmos/IMAGES.md)。公转采用圆轨道的投影，大小、距离和起始相位为示意，不是实时星历。默认压缩周期差异以便观察外行星，开启「按真实周期比」后 1 倍速每秒推进约 6 个地球日。
- 宇宙馆 `js/topics.js` 的每项依次为 ID、名称、引导问题、讲解、测验题、两个选项和正确选项下标（从 0 开始）。修改时同步更新 `images/<id>.webp`、`images/thumb/<id>.webp`、`audio/<id>.m4a` 和 `audio/<id>-q.m4a`，保留旧 ID 以兼容收藏。
- 绘本插画、其余图形与讲解语音为本项目素材，随仓库一并提供
