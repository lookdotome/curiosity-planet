# 宇宙馆图像与 3D 贴图来源

## 一、3D 球体等距圆柱投影贴图（`images/tex/`）

以下 13 张天体表面、云层、夜景与光环贴图来源于 [Solar System Scope Textures](https://www.solarsystemscope.com/textures/)（基于 NASA / USGS / LRO / MESSENGER / Cassini 等公开观测数据制作），许可协议为 **CC BY 4.0**（署名 4.0 国际）。已按需缩放并转码为轻量 WebP 格式以适配离线 PWA 缓存：

- `sun.webp`（`2k_sun.jpg`）：太阳光球层贴图
- `mercury.webp`（`2k_mercury.jpg`）：水星全球地表贴图（基于 NASA MESSENGER 数据）
- `venus.webp`（`2k_venus_atmosphere.jpg`）：金星大气云层贴图
- `earth.webp`（`2k_earth_daymap.jpg`）：地球日间地表贴图（基于 NASA Blue Marble）
- `earth_clouds.webp`（`2k_earth_clouds.jpg`）：地球全球云层贴图
- `earth_night.webp`（`2k_earth_nightmap.jpg`）：地球夜间城市灯光贴图
- `moon.webp`（`2k_moon.jpg`）：月球全球地表贴图（基于 NASA LRO 数据）
- `mars.webp`（`2k_mars.jpg`）：火星全球地表贴图
- `jupiter.webp`（`2k_jupiter.jpg`）：木星大气云带与大红斑贴图
- `saturn.webp`（`2k_saturn.jpg`）：土星大气条纹贴图
- `saturn_ring.webp`（`2k_saturn_ring_alpha.png`）：土星多环带透明度与反照率贴图
- `uranus.webp`（`2k_uranus.jpg`）：天王星大气贴图
- `neptune.webp`（`2k_neptune.jpg`）：海王星大气与风暴斑贴图

其余非行星天体（星云、恒星、蓝巨星、红巨星、白矮星、超新星、黑洞、吸积盘、中子星、脉冲星、银河系、仙女座星系、椭圆星系、星系群）由原生 WebGL 着色器与 3D 粒子系统实时程序化建模。

## 二、缩略图、公转示意图与降级静态图（`images/`）

以下影像来自 NASA 及合作机构。链接指向 Commons 的原图、公共领域说明与署名。为适配深色背景，图像经过裁切、背景透明化、缩放、锐化与 WebP 转码；土星另有画面旋转。颜色包括仪器合成色，不代表肉眼所见。

- [水星](https://commons.wikimedia.org/wiki/File:Mercury_in_color_-_Prockter07_centered.jpg)：NASA / Johns Hopkins University Applied Physics Laboratory / Carnegie Institution of Washington，Papa Lima Whiskey 编辑。信使号首次飞掠合成图。
- [金星](https://commons.wikimedia.org/wiki/File:Venus_globe.jpg)：NASA / JPL。雷达合成的地表，不是云层外观。
- [月球](https://commons.wikimedia.org/wiki/File:Moon_nearside_LRO.jpg)：NASA / GSFC / Arizona State University。LRO 月球正面拼接图。
- [火星](https://commons.wikimedia.org/wiki/File:Mars_Valles_Marineris.jpeg)：NASA / USGS，PIA04304。
- [木星](https://commons.wikimedia.org/wiki/File:Jupiter_and_its_shrunken_Great_Red_Spot.jpg)：NASA / ESA / A. Simon (Goddard Space Flight Center)。
- [土星](https://commons.wikimedia.org/wiki/File:Saturn_during_Equinox.jpg)：NASA / JPL / Space Science Institute。
- [天王星](https://commons.wikimedia.org/wiki/File:Uranus2.jpg)：NASA / JPL-Caltech。
- [海王星](https://commons.wikimedia.org/wiki/File:Neptune_Full.jpg)：NASA。

[地球](https://earthobservatory.nasa.gov/features/BlueMarble) 使用 NASA Earth Observatory 的 Blue Marble: Next Generation（Basemap 的 `bmng.jpg`）做球面投影，叠加了示意性光照和云层。其余天体、星系与背景均为程序绘制的科普示意图，不是观测照片。
