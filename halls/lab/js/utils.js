
/* js/utils.js */
'use strict';

/* utils.js: 坐标、画布、端口等工具函数 */

/* ============ 工具函数 ============ */
function clamp(v, lo, hi) {
  if (hi < lo) hi = lo;   // 画布比元件还小时，至少保证坐标不为负
  return v < lo ? lo : (v > hi ? hi : v);
}
/*
 * 画布矩形。left/top/right/bottom 是**屏幕**坐标（判断指针有没有落在画布上用它），
 * width/height 是**逻辑**尺寸（元件坐标、走线、网格、吸附都在这一套里）。
 * 平时两者数值一致，只有窄屏把展示缩放调低时才不同，见 syncView()。
 */
function boardRect() {
  const r = board.getBoundingClientRect();
  return {
    left: r.left, top: r.top, right: r.right, bottom: r.bottom,
    width: view.w, height: view.h
  };
}

/* 屏幕坐标 → 逻辑坐标。缩放原点在画布左上角，所以只需把偏移量除以缩放比 */
function toBoard(clientX, clientY) {
  const r = board.getBoundingClientRect();
  return { x: (clientX - r.left) / view.s, y: (clientY - r.top) / view.s };
}

/*
 * 屏幕坐标 → 元件自身坐标系的横向位置（0~1），拖滑片要用：屏幕上的 x
 * 不一定对应元件里的 x，元件转过 90° 就是竖向拖动，镜像过还要再翻一次。
 * 取逆的办法就是把镜像和旋转按相反的顺序做回去。
 */
function localU(part, clientX, clientY) {
  const q = toBoard(clientX, clientY);
  const sz = sizeOf(part);
  const back = rotVec({ x: q.x - part.x - sz.w / 2, y: q.y - part.y - sz.h / 2 }, -(part.spin || 0));
  const ux = part.mirror ? -back.x : back.x;
  return (ux + sz.w / 2) / sz.w;
}

/* 量一次画布，算出这次该用多大的展示缩放和多大的逻辑画布 */
function measureView() {
  const r = board.getBoundingClientRect();
  /*
   * 有内容时：适配框等比塞进屏幕画布（contain），塞不下就缩，塞得下也不放大
   * 到 1 以上—— 1 逻辑 px 就是 1 CSS px，元件 104 px 的手感保持不变。
   * 没内容时（自由创作）不缩：沿用"逻辑画布至少 620 宽"的老规则，元件在手机
   * 上也是能点能拖的大小，不会被某个样板的适配框连累。
   */
  const f = frame.fit;
  if (!f) {
    const s0 = Math.max(0.25, Math.min(1, r.width / 620));
    return { s: s0, w: r.width / s0, h: r.height / s0, ox: 0, oy: 0 };
  }
  // 只收紧预置图的适配区域，画布和指针仍使用完整坐标系。
  const usableHeight = r.height - Math.min(94, r.height * .24);
  const s = Math.max(0.18, Math.min(1, r.width / f.w, usableHeight / f.h));
  const w = r.width / s, h = r.height / s;
  /*
   * 原点必须落在 24 px 网格上：spawn() 会 snap() 一次，偏移量带小数的话
   * 同一份坐标在不同窗口尺寸下会取整到不同的格子，形状就悄悄变了。
   * 对齐之后 snap(ox + x) 恒等于 ox + snap(x)，缩放才是真正的等比。
   * 代价是适配框最多偏居中 12 逻辑 px，肉眼看不出来。
   */
  return {
    s: s, w: w, h: h,
    ox: snap((w - f.w) / 2) - f.x,
    oy: snap((usableHeight / s - f.h) / 2) - f.y
  };
}

/*
 * 样板/关卡的归一化坐标（0~1）还原成逻辑坐标：先落回设计画布，再整体挪到
 * 适配框在逻辑画布里的位置。这就是"等比、不拉伸"的全部秘密。
 */
function framePos(nx, ny, sz) {
  return {
    x: frame.ox + frame.w * nx - sz.w / 2,
    y: frame.oy + frame.h * ny - sz.h / 2
  };
}

/*
 * 适配框。默认取所有元件的包围盒再外扩 40 px（引线要往外支 30 px，绕行通道
 * 还会更远一点），而不是整块 1180x700 的设计画布——省下来的空白就是元件能
 * 变大的余量，手机上能大一倍多。样板自带 design: [宽, 高] 时改用整块设计
 * 画布：那是要原样复刻的图，居中会把截图里的位置挪走。
 */
function fitBoxOf(sp) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  ((sp && sp.preload) || []).forEach(function (it) {
    const sz = sizeOf({ type: it.type });
    const cx = frame.w * it.x, cy = frame.h * it.y;
    x0 = Math.min(x0, cx - sz.w / 2); y0 = Math.min(y0, cy - sz.h / 2);
    x1 = Math.max(x1, cx + sz.w / 2); y1 = Math.max(y1, cy + sz.h / 2);
  });
  if (x0 > x1) return null;   // 没有元件（自由创作）：不缩放，见 measureView
  const P = 40;
  // 起点也要对齐网格：f.x 一旦带小数，ox 就不再是 24 的倍数，spawn() 的
  // snap() 会在不同尺寸下取整到不同格子，形状/走线就跟着变了
  return { x: snap(x0 - P), y: snap(y0 - P), w: (x1 - x0) + 2 * P, h: (y1 - y0) + 2 * P };
}

/*
 * 屏幕是不是竖着的：画布高比宽大就算竖屏。
 * 竖屏要用另一套排版（preloadP）。横屏那套是从左往右流的，硬塞进竖屏会被
 * 压扁；竖屏那套是从上往下流、元件保持原大小不缩小，横向不够就往竖里长。
 */
function isPortrait() {
  const r = board.getBoundingClientRect();
  return r.height > r.width * 1.05;
}

/* 切换设计画布。样板/关卡可以用 design: [宽, 高] 自带，不带就用默认的。 */
function setFrame(sp, portrait) {
  const d = sp && sp.design;
  /*
   * pdesign 必须先过体检：数据里一旦写成 -2e9 这种占位值，竖屏画布宽度就是负数，
   * measureView 的缩放被钳到下限 0.18，整张电路缩成 18% —— 手机上元件只有
   * 二十来像素，根本点不中。宁可退回默认画布，也不能让一个脏字段毁掉整屏。
   */
  const pdOK = sp && Array.isArray(sp.pdesign) && sp.pdesign.length === 2 &&
    isFinite(sp.pdesign[0]) && isFinite(sp.pdesign[1]) &&
    sp.pdesign[0] > 100 && sp.pdesign[1] > 100;
  if (portrait && sp && sp.preloadP && pdOK) {
    // 竖屏：画布就是竖屏排版自己的尺寸，元件保持原大小，不缩放
    frame.w = sp.pdesign[0];
    frame.h = sp.pdesign[1];
    frame.fit = { x: 0, y: 0, w: frame.w, h: frame.h };
    frame.ext = { w: 2000, h: 2000 };   // 竖屏走线不夹在画布边缘
  } else {
    frame.w = (d && d[0]) || FRAME_W;
    frame.h = (d && d[1]) || FRAME_H;
    frame.fit = d ? { x: 0, y: 0, w: frame.w, h: frame.h } : fitBoxOf(sp);
    frame.ext = frame.fit ? { w: frame.w, h: frame.h } : null;
  }
  syncView(false);
}

/*
 * 把缩放套到三个图层上。transform-origin 固定在左上角，图层宽高写成逻辑尺寸，
 * 于是逻辑坐标 (x, y) 落到屏幕上就是 (x*s, y*s)，和 toBoard() 严格互逆。
 */
function applyView() {
  [gridLayer, wireLayer, nodeLayer].forEach(function (el) {
    el.style.transformOrigin = '0 0';
    el.style.transform = 'scale(' + view.s + ')';
    el.style.width = view.w + 'px';
    el.style.height = view.h + 'px';
  });
}

/*
 * 重新量画布并刷一次图案/连线。
 * keepParts 为真（窗口尺寸变了）时，元件的逻辑坐标**只平移不缩放**：跟着
 * 适配框的原点一起挪，整张图的形状一个像素都不会变。旧版这里按新旧画布
 * 比例分别缩放 x 和 y，转一次屏就把图拉歪一次，是竖屏变形的另一半来源。
 */
/*
 * 诊断钩子（只读，无副作用）：控制台里执行 __view() 就能看到当前缩放、画布、
 * 适配框和板上元件数。排查"手机上元件特别小"这类问题全靠它——直接从运行时
 * 读真实状态，比对着代码猜快十倍。
 */
window.__view = function () {
  return {
    s: view.s, w: view.w, h: view.h,
    frame: { w: frame.w, h: frame.h, fit: frame.fit, ox: frame.ox, oy: frame.oy },
    parts: parts.length,
    level: (typeof level === 'number') ? level : null,
    portrait: (typeof isPortrait === 'function') ? isPortrait() : null
  };
};

function syncView(keepParts) {
  const oldOx = frame.ox, oldOy = frame.oy;
  const nv = measureView();
  view.s = nv.s; view.w = nv.w; view.h = nv.h;
  frame.ox = nv.ox; frame.oy = nv.oy;
  applyView();
  if (keepParts && parts.length) {
    const dx = frame.ox - oldOx, dy = frame.oy - oldOy;
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
      parts.forEach(function (p) {
        p.x += dx; p.y += dy;
        placeEl(p, p.el);
      });
    }
  }
  paintGrid();
  renderWires();
}
function snap(v) { return Math.round(v / GRID) * GRID; }
// 左侧接线柱 .port-l 位于元件左边 -23px 处：元件 x 至少留出一个网格（24px），左侧接线柱才不会被画布左边缘裁掉。
const MIN_PART_X = GRID;

// 每个元件有哪些接线端子。双掷开关和三极管都是三端，其余都是左右两端。
function portsOf(part) {
  if (part.type === 'vcc') return ['L'];
  if (part.type === 'gnd') return ['G'];
  if (part.type === 'spdt') return ['L', 'R1', 'R2'];
  if (part.type === 'npn' || part.type === 'pnp') return ['B', 'C', 'E'];
  if (part.type === 'rgbLed') return ['r', 'g', 'b', 'k'];
  // 光耦：A/K 输入侧、C/E 输出侧，各占一侧
  if (part.type === 'opto') return ['A', 'K', 'C', 'E'];
  // 运放：P 同相输入、N 反相输入（都在左）、O 输出、V/G 正负电源
  if (part.type === 'opamp') return ['P', 'N', 'O', 'V', 'G'];
  // 555：T 触发/阈值（2、6 脚内部短接）、O 输出、D 放电、V/G 电源
  if (part.type === 'ic555') return ['T', 'O', 'D', 'V', 'G'];
  // 滑动变阻器：左右两端沿用 L / R，滑片单独叫小写 p（大写 P 是运放的同相输入）
  if (part.type === 'rheo') return ['L', 'p', 'R'];
  if (part.type === 'torch') return [];      // 手电筒不接电，一个端子都没有
  // 逻辑门：A/B 输入在左、Y 输出在右、G 公共端在下
  if (isGate(part.type)) return (part.type === 'not') ? ['A', 'Y', 'G'] : ['A', 'B', 'Y', 'G'];
  if (part.type === 'mux') return ['A', 'B', 'S', 'Y', 'G'];
  if (part.type === 'dff') return ['D', 'CLK', 'Q', 'QN', 'G'];
  if (part.type === 'cnt4') return ['CLK', 'RST', 'Q0', 'Q1', 'Q2', 'Q3', 'G'];
  if (part.type === 'seg7') return ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp', 'G'];
  if (part.type === 'dec7') return ['B0', 'B1', 'B2', 'B3', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'G'];
  if (part.type === 'ic138') {
    return ['A', 'B', 'C', 'Y0', 'Y1', 'Y2', 'Y3', 'Y4', 'Y5', 'Y6', 'Y7', 'G'];
  }
  return ['L', 'R'];
}

/*
 * 旋转。只允许 0/90/180/270 四个角度，所以不用三角函数，
 * 90° 顺转一次是 (x,y) -> (-y,x)（屏幕坐标 y 朝下，顺时针为正）。
 * part.spin 是累计角度（0,90,180,270,360…），只增不减：
 * 几何上用 spin % 360，CSS 上用原值，这样 270° -> 0° 会继续顺时针转，
 * 而不是倒着转回去。
 */
function rotVec(v, spin) {
  const m = ((spin || 0) % 360 + 360) % 360;
  if (m === 90) return { x: -v.y, y: v.x };
  if (m === 180) return { x: -v.x, y: -v.y };
  if (m === 270) return { x: v.y, y: -v.x };
  return { x: v.x, y: v.y };
}

/*
 * 端子在元件里的相对位置（0~1），旋转前。
 *
 * 三极管必须看类型：NPN 是 C 上 E 下，PNP 是 E 上 C 下——两者的符号画法不同，
 * 端子位置也就不同。所以这个函数收的是 part 而不是 side。
 * 基极在左，另外两个竖直引出（u=0.55），和图标里 x=44 那条竖线对齐。
 *
 * RGB 灯用的小写 r/g/b/k，故意和两脚元件的 'R'（右）区分开：
 * 大写 R 在这里是"右端子"，小写 r 是"红光输入"，混用迟早出事。
 */
function portUV(part, side) {
  const pnp = part && part.type === 'pnp';
  const opto = part && part.type === 'opto';
  // 电源轨必须抢在通用 'G'/'L' 规则前面，否则 GND 会被当成芯片公共端摆到底边
  if (part && part.type === 'vcc') return { u: 0.5, v: 1 };
  if (part && part.type === 'gnd') return { u: 0.5, v: 0 };
  /*
   * 逻辑门排在最前面判断：后面通用那几条（A / K / P / N）会先把它截胡，
   * 结果非门的 A 被当成光耦的 A 摆到左上角，和图标里居中的那根引线对不上。
   */
  if (isGate(part && part.type)) {
    if (side === 'A') return { u: 0, v: (part.type === 'not') ? 0.5 : 0.26 };
    if (side === 'B') return { u: 0, v: 0.74 };
    if (side === 'Y') return { u: 1, v: 0.5 };
  }
  /*
   * 选择器 / 触发器也排在最前面：'D' 这个名字 555 的放电脚在用（右下角），
   * 不抢先判断的话触发器的 D 会被摆到右边去。
   */
  if (part && part.type === 'mux') {
    if (side === 'A') return { u: 0, v: 0.28 };
    if (side === 'B') return { u: 0, v: 0.72 };
    if (side === 'S') return { u: 0.5, v: 0 };
    if (side === 'Y') return { u: 1, v: 0.5 };
  }
  if (part && part.type === 'dff') {
    if (side === 'D') return { u: 0, v: 0.26 };
    if (side === 'CLK') return { u: 0, v: 0.74 };
    if (side === 'Q') return { u: 1, v: 0.3 };
    if (side === 'QN') return { u: 1, v: 0.7 };
  }
  if (part && part.type === 'cnt4') {
    if (side === 'CLK') return { u: 0, v: 0.3 };
    if (side === 'RST') return { u: 0, v: 0.7 };
    if (side === 'Q0') return { u: 1, v: 0.2 };
    if (side === 'Q1') return { u: 1, v: 0.4 };
    if (side === 'Q2') return { u: 1, v: 0.6 };
    if (side === 'Q3') return { u: 1, v: 0.8 };
  }
  if (part && part.type === 'seg7') {
    const si = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'].indexOf(side);
    if (si >= 0) return { u: 0, v: 0.08 + si * 0.12 };
  }
  if (part && part.type === 'dec7') {
    if (side === 'B0') return { u: 0, v: 0.2 };
    if (side === 'B1') return { u: 0, v: 0.4 };
    if (side === 'B2') return { u: 0, v: 0.6 };
    if (side === 'B3') return { u: 0, v: 0.8 };
    const di = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].indexOf(side);
    if (di >= 0) return { u: 1, v: 0.07 + di * 0.1433 };
  }
  if (part && part.type === 'ic138') {
    if (side === 'A') return { u: 0, v: 0.22 };
    if (side === 'B') return { u: 0, v: 0.5 };
    if (side === 'C') return { u: 0, v: 0.78 };
    if (side.charAt(0) === 'Y') return { u: 1, v: 0.08 + (+side.slice(1)) * 0.12 };
  }
  if (side === 'R1') return { u: 1, v: 0.26 };
  if (side === 'R2') return { u: 1, v: 0.74 };
  // 光耦：A 左上、K 左下、C 右上、E 右下
  if (side === 'A') return { u: 0, v: 0.26 };
  if (side === 'K') return { u: 0, v: 0.74 };
  // 运放：左侧两个输入上下分列，输出右，电源上下
  if (side === 'P') return { u: 0, v: 0.26 };
  if (side === 'N') return { u: 0, v: 0.74 };
  /*
   * O 这个名字运放和 555 共用，位置却不一样：
   *   运放 —— 右侧正中（v=0.5），三角符号的输出尖端
   *   555 —— 右上 3 脚（v=0.26），和 CSS .port-ic-o { top:26% }、图标里 y=27 那根 stub 对齐
   * 之前一律 v=0.5，555 的线头停在盒子中腰，圆点却在右上，看起来就像"3 脚没接上"。
   */
  if (side === 'O') {
    if (part && part.type === 'ic555') return { u: 1, v: 0.26 };
    return { u: 1, v: 0.5 };
  }
  // 555：左侧触发/阈值，右侧下放电（输出 O 已在上面按类型分支）
  if (side === 'T') return { u: 0, v: 0.5 };
  if (side === 'D') return { u: 1, v: 0.74 };
  if (side === 'V') return { u: 0.5, v: 0 };
  if (side === 'G') return { u: 0.5, v: 1 };
  if (side === 'r') return { u: 0, v: 0.5 };
  if (side === 'g') return { u: 0.5, v: 0 };
  if (side === 'b') return { u: 1, v: 0.5 };
  if (side === 'k') return { u: 0.5, v: 1 };
  // 滑片端子：在顶边，横向位置跟着滑片走（这是唯一一个会动的端子）
  if (side === 'p') return { u: slideOf(part), v: 0 };
  if (side === 'B') return { u: 0, v: 0.5 };
  /*
   * C / E 两个名字光耦和三极管都在用，位置完全不同：
   *   光耦  —— 在输出侧，右上 / 右下（见样式表 .port-op-c / .port-op-e）
   *   三极管 —— 竖直引出，NPN 是 C 上 E 下，PNP 反过来
   * 之前 'E' 被上面那行"光耦 E"提前 return 掉、'C' 又被三极管那行吃掉，
   * 结果三极管的 E 和光耦的 C 都接到了错的位置：圆点在一处、线头在另一处。
   * 所以这里必须先看元件类型，再决定用哪一套坐标。
   */
  if (side === 'C') return opto ? { u: 1, v: 0.26 } : { u: 0.55, v: pnp ? 1 : 0 };
  if (side === 'E') return opto ? { u: 1, v: 0.74 } : { u: 0.55, v: pnp ? 0 : 1 };
  /*
   * 电池反过来：+ 画在右边（外壳凸起那一头），所以右边的端口才是 L(+)。
   * 其余两脚元件仍然是左 L 右 R。
   */
  if (part && part.type === 'battery') return side === 'L' ? { u: 1, v: 0.5 } : { u: 0, v: 0.5 };
  if (side === 'L') return { u: 0, v: 0.5 };
  return { u: 1, v: 0.5 };
}

function portPos(part, side) {
  const uv = portUV(part, side);
  // 镜像过的元件先把 u 翻过来（u → 1-u），再和旋转一起算，顺序同 applySpin()
  const ox = part.mirror ? 0.5 - uv.u : uv.u - 0.5;
  const sz = sizeOf(part);
  const r = rotVec({ x: ox, y: uv.v - 0.5 }, part.spin);
  return {
    x: part.x + sz.w / 2 + r.x * sz.w,
    y: part.y + sz.h / 2 + r.y * sz.h
  };
}

/*
 * 每个端子朝外的方向。基础元件按左右两向，三极管的集电极 / 发射极朝上或朝下，
 * 具体朝哪边取决于管子类型，所以这里也要看 part。
 * 这张表要和 portUV 一一对上：位置在顶上就朝上，在底下就朝下，否则连线会歪。
 */
function dirOf(part, side) {
  const pnp = part && part.type === 'pnp';
  const opto = part && part.type === 'opto';
  let d = { x: 1, y: 0 };
  if (part && part.type === 'vcc') {
    d = { x: 0, y: 1 };
  } else if (part && part.type === 'gnd') {
    d = { x: 0, y: -1 };
  } else if (side === 'V') d = { x: 0, y: -1 };
  else if (side === 'G') d = { x: 0, y: 1 };
  else if (side === 'P' || side === 'N' || side === 'T' || side === 'A' || side === 'K') d = { x: -1, y: 0 };
  else if (side === 'L' || side === 'B' || side === 'r') d = { x: -1, y: 0 };
  else if (side === 'g') d = { x: 0, y: -1 };
  else if (side === 'k') d = { x: 0, y: 1 };
  else if (side === 'p') d = { x: 0, y: -1 };
  // 光耦的 C / E 在输出侧（右），三极管的 C / E 是竖直引出，朝向必须分开算
  else if (side === 'C') d = opto ? { x: 1, y: 0 } : { x: 0, y: pnp ? 1 : -1 };
  else if (side === 'E') d = opto ? { x: 1, y: 0 } : { x: 0, y: pnp ? -1 : 1 };
  // 电池的极性反着画，两个端子的出口方向也跟着反：L(+) 朝右、R(−) 朝左
  if (part.type === 'battery') d = (side === 'L') ? { x: 1, y: 0 } : { x: -1, y: 0 };
  // 选择器的 S 从顶上出、触发器的 D / CLK 都在左（'D' 不能落到 555 那条规则上）
  if (part.type === 'mux' && side === 'S') d = { x: 0, y: -1 };
  if (part.type === 'dff' && (side === 'D' || side === 'CLK')) d = { x: -1, y: 0 };
  // 138：地址在左、八路输出在右（通用规则里 A 是左、Y 没有，得单独给）
  if (part.type === 'ic138') {
    if (side === 'A' || side === 'B' || side === 'C') d = { x: -1, y: 0 };
    else if (side.charAt(0) === 'Y') d = { x: 1, y: 0 };
  }
  if (part.type === 'dff' && (side === 'Q' || side === 'QN')) d = { x: 1, y: 0 };
  if (part.type === 'cnt4') {
    if (side === 'CLK' || side === 'RST') d = { x: -1, y: 0 };
    else if (side.charAt(0) === 'Q') d = { x: 1, y: 0 };
  }
  if (part.type === 'seg7' && side !== 'G') d = { x: -1, y: 0 };
  if (part.type === 'dec7') {
    if (side.charAt(0) === 'B') d = { x: -1, y: 0 };
    else if (side !== 'G') d = { x: 1, y: 0 };
  }
  if (part.mirror) d = { x: -d.x, y: d.y };   // 镜像过：朝向的左右分量翻个身
  return rotVec(d, part.spin);
}

function portKey(part, side) { return part.id + ':' + side; }
function findPart(id) {
  for (let i = 0; i < parts.length; i++) if (parts[i].id === id) return parts[i];
  return null;
}

