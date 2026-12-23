
/* js/wires.js */
'use strict';

/* wires.js: 连线路由与渲染 */

/* ============ 连线渲染 ============ */
/*
 * 走线规则：
 * 1. 一律从接线圆点的「外侧」引出（端子朝哪边就先往哪边走一段），先走一段固定长度的引线；
 * 2. 拐弯只允许直角，不画曲线；
 * 3. 两端正面相对且高度一致时直接连成一条直线，否则用中间竖直通道折成 Z 形。
 *
 * 元件能旋转后，端子朝向有上下左右四种。分成三种情况处理：
 *   都水平 / 都竖直 —— 同一条轴上的问题，转置坐标后共用一套算法；
 *   一横一竖       —— 需要 L 形过渡，单独处理。
 */
const PORT_GAP = 9;    // 线段起点离圆点中心的距离，避免线头压住圆点
const STUB = 30;       // 从端口向外引出的直线段长度

/*
 * 沿一条轴算折线。ax/ay 是起点沿轴/垂直轴的坐标，bx/by 是终点。
 * 返回 [[沿轴, 垂直轴], ...]，调用方负责把长轴和短轴换回真实的 x/y。
 * extent 是垂直轴方向画布的长度，绕行时用来判断放不放得下。
 * pad 是绕行通道离元件边缘的距离，见 orthoPoints 里的说明。
 * endPad 只作用于绕行分支最后一段：把它再推远一点，避免和另一根线的
 * 起始段落在同一个高度上叠成一条。
 */
function routeAxis(ax, ay, bx, by, d1, d2, extent, pad, endPad) {
  const x1 = ax + d1 * PORT_GAP, y1 = ay;
  const x2 = bx + d2 * PORT_GAP, y2 = by;
  const e1x = ax + d1 * STUB, e2x = bx + d2 * STUB;

  /*
   * 三种相对位置，走法不同：
   *   headOn   两端端口正对，中间是空的 —— 可以直接走直线或 Z 形；
   *   sameDir  两端都朝同一侧，通道会横穿元件 —— 必须从元件两侧绕；
   *   back     两端背对背 —— 同样必须绕。
   */
  const headOn = (d1 > 0 && d2 < 0 && e1x <= e2x) || (d1 < 0 && d2 > 0 && e1x >= e2x);
  const sameY = Math.abs(y1 - y2) < 0.5;

  const pts = [[x1, y1]];

  if (headOn && sameY) {
    pts.push([x2, y2]);                       // 正对且齐平：一条直线
  } else if (headOn) {
    const midX = (e1x + e2x) / 2;             // 正对但错开：Z 形，两段引出线等长
    pts.push([e1x, y1]);
    pts.push([midX, y1]);
    pts.push([midX, y2]);
    pts.push([e2x, y2]);
    pts.push([x2, y2]);
  } else if (d1 === d2 && !sameY) {
    // 同向且错开：通道贴到两者最外侧，一定在元件之外，不会横穿
    const midX = d2 > 0 ? Math.max(e1x, e2x) : Math.min(e1x, e2x);
    pts.push([e1x, y1]);
    pts.push([midX, y1]);
    pts.push([midX, y2]);
    pts.push([e2x, y2]);
    pts.push([x2, y2]);
  } else {
    /*
     * 走这里的是「背对背」和「同向同高」两种情况：
     * 通道不是穿过元件，就是因为两点齐平而退化成一条横穿的直线，
     * 只能从元件的一侧绕过去。同向时按出口方向分两侧；
     * 背对背时按起点端子的位置区分（见 orthoPoints 的 pad），
     * 否则两根背对背的线会挤在同一条通道上，看上去像只有一根。
     */
    let preferFar;
    if (d1 === d2) preferFar = !(d1 > 0);
    else preferFar = d1 > 0;

    let far = Math.max(y1, y2) + SIZE / 2 + pad;
    let near = Math.min(y1, y2) - SIZE / 2 - pad;
    let midY = preferFar ? far : near;

    if (midY > extent - 6 || midY < 6) {
      midY = preferFar ? near : far;
    }
    midY = clamp(midY, 6, Math.max(6, extent - 6));

    // 最后一段的横向通道再往外让一点，和别的线错开高度
    const e2s = bx + d2 * (STUB + (endPad || 0));

    pts.push([e1x, y1]);
    pts.push([e1x, midY]);
    pts.push([e2s, midY]);
    pts.push([e2s, y2]);
    pts.push([x2, y2]);
  }
  return pts;
}

/*
 * 一横一竖：需要一次 L 形过渡。
 * 优先走「先水平后竖直」——转折点落在对方端子的正前方，看起来最顺。
 * 如果这样会往回拐，或者最后一段会顶着端子出口方向撞进去，就退回
 * 「先竖直后水平」，最后一段从侧面进入端子，永远不会打架。
 */
function routeMixed(p1, d1, p2, d2) {
  if (d1.x === 0) {   // 统一成「d1 水平、d2 竖直」
    const tp = p1; p1 = p2; p2 = tp;
    const td = d1; d1 = d2; d2 = td;
  }
  const s1 = { x: p1.x + d1.x * PORT_GAP, y: p1.y };
  const e1 = { x: p1.x + d1.x * STUB, y: p1.y };
  const s2 = { x: p2.x, y: p2.y + d2.y * PORT_GAP };
  const e2 = { x: p2.x, y: p2.y + d2.y * STUB };

  const noBacktrack = (e2.x - e1.x) * d1.x >= -0.5;   // 第一段别往回走
  const intoPort = (e1.y - e2.y) * d2.y >= -0.5;      // 最后一段顺着端子出口方向进

  if (noBacktrack && intoPort) {
    return [[s1.x, s1.y], [e1.x, e1.y], [e2.x, e1.y], [e2.x, e2.y], [s2.x, s2.y]];
  }
  return [[s1.x, s1.y], [e1.x, e1.y], [e1.x, e2.y], [e2.x, e2.y], [s2.x, s2.y]];
}

function pathOf(pts) {
  // 去掉重合点，避免出现长度为 0 的线段
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = out[out.length - 1];
    if (!b || Math.abs(a[0] - b[0]) > 0.5 || Math.abs(a[1] - b[1]) > 0.5) out.push(a);
  }
  return 'M' + out.map(function (q) { return q[0] + ',' + q[1]; }).join(' L');
}

/*
 * 只算折点，不拼字符串——因为跨线桥要按"哪一段被谁跨过"去插弧，
 * 必须在笛卡尔坐标上做，拼成 path 字符串以后就不好改形状了。
 */
function orthoPoints(pa, sa, pb, sb) {
  /*
   * 走线在「设计画布坐标系」里算，算完再平移回逻辑画布。routeAxis 要靠画布
   * 边界决定绕行通道的高度，直接用逻辑画布的话（它的高度随窗口尺寸变）同一
   * 张图在不同窗口下会走出不同的线，甚至多出或少掉穿件。设计画布尺寸是固定
   * 的，于是走线只取决于元件的相对位置，任何窗口尺寸下都画出一模一样的线。
   * 原点为 0（设计画布正好铺满逻辑画布的桌面场景）时与旧版逐像素一致。
   */
  const oX = frame.ox, oY = frame.oy;
  const r = boardRect();
  const a1 = portPos(pa, sa), a2 = portPos(pb, sb);
  const p1 = { x: a1.x - oX, y: a1.y - oY }, p2 = { x: a2.x - oX, y: a2.y - oY };
  const d1 = dirOf(pa, sa), d2 = dirOf(pb, sb);
  const h1 = d1.x !== 0, h2 = d2.x !== 0;

  /*
   * 绕行通道的偏移量按起点端子区分：从左边端子出发的贴 26 px，从右边端子出发的
   * 推远到 42 px。两个元件首尾交叉接线时，两根线的绕行通道就会各走各的，
   * 不会叠成一根。这个值只跟端子有关，不跟连线顺序有关，所以加删别的线时
   * 现有走线不会跳来跳去。
   */
  const pad = 26 + (sa === 'L' ? 0 : 16);
  const endPad = sb === 'L' ? 0 : 18;
  // 绕行通道的活动范围：frame.ext 是专用通道范围（竖屏排版时给得很大，
  // 免得线被画布边缘夹住）；ext 为空就是自由创作，用整个逻辑画布
  const extW = frame.ext ? frame.ext.w : r.width, extH = frame.ext ? frame.ext.h : r.height;

  let pts;
  if (h1 && h2) {
    pts = routeAxis(p1.x, p1.y, p2.x, p2.y, d1.x, d2.x, extH, pad, endPad);
  } else if (!h1 && !h2) {
    // 都竖直：把坐标转置成"横着搭"，算完再换回来
    pts = routeAxis(p1.y, p1.x, p2.y, p2.x, d1.y, d2.y, extW, pad, endPad)
      .map(function (q) { return [q[1], q[0]]; });
  } else {
    pts = routeMixed(p1, d1, p2, d2);
  }
  return pts.map(function (q) { return [q[0] + oX, q[1] + oY]; });
}

/*
 * 跨线桥
 * ------
 * 两条线在正交方向上穿过彼此、又没有电气连接时，让其中一条在交叉点
 * 抬一个半圆翻过去——就是手画电路图里的过桥符号。
 *
 * 判定：线段都是轴对齐的，一条横一条竖就只有一个候选交点，
 * 落在两条线段内部才算（贴着端点的接触是接线，不是交叉）。
 * 同一电气网络上的线（经端子连通）即使几何相交也不画桥，避免把真正的汇合画成翻越。
 * 折点里共线的中间点先合并成长段，否则拐角处的交叉会被当成"贴端点"而漏桥。
 */
const HOP_R = 10;       // 桥的半圆半径（逻辑坐标）：比 5 px 的线宽略大，一眼看得出是"翻过去"

/* 合并共线折点，让一段直边就是一条线段，交叉检测更稳 */
function mergeColinear(pts) {
  if (!pts || pts.length < 3) return (pts || []).slice();
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = out[out.length - 1], b = pts[i], c = pts[i + 1];
    const colH = Math.abs(a[1] - b[1]) < 0.5 && Math.abs(b[1] - c[1]) < 0.5;
    const colV = Math.abs(a[0] - b[0]) < 0.5 && Math.abs(b[0] - c[0]) < 0.5;
    if (!(colH || colV)) out.push(b);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/* 端子连通分量：两条 link 若端点落在同一分量里，几何交叉也不画桥 */
function wireNetIds() {
  const parent = {};
  function find(x) {
    if (parent[x] === undefined) parent[x] = x;
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  }
  function uni(a, b) {
    a = find(a); b = find(b);
    if (a !== b) parent[b] = a;
  }
  links.forEach(function (l) { uni(l.a, l.b); });
  return { find: find };
}

function crossings(pts, other) {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    const horiz = Math.abs(a[1] - b[1]) < 0.5;
    const vert = Math.abs(a[0] - b[0]) < 0.5;
    if (!horiz && !vert) continue;   // 非轴对齐段不参与（理论上走线全是直角）
    for (let k = 0; k + 1 < other.length; k++) {
      const c = other[k], e = other[k + 1];
      const oh = Math.abs(c[1] - e[1]) < 0.5;
      const ov = Math.abs(c[0] - e[0]) < 0.5;
      if (!oh && !ov) continue;
      if (horiz === oh) continue;   // 平行（含共线）——重叠不画桥
      const h = horiz ? [a, b] : [c, e];
      const v = horiz ? [c, e] : [a, b];
      const yh = h[0][1], xv = v[0][0];
      const x0 = Math.min(h[0][0], h[1][0]), x1 = Math.max(h[0][0], h[1][0]);
      const y0 = Math.min(v[0][1], v[1][1]), y1 = Math.max(v[0][1], v[1][1]);
      // 端点接触（T 接）不算跨线；1.5px 吃掉吸附误差，仍远小于桥半径
      if (xv <= x0 + 1.5 || xv >= x1 - 1.5) continue;
      if (yh <= y0 + 1.5 || yh >= y1 - 1.5) continue;
      out.push({ seg: i, x: xv, y: yh });
    }
  }
  return out;
}

/*
 * 拼 path：普通线段照旧，交叉点插一段半圆。
 * 半圆一律往 -y（横线）或 -x（竖线）方向抬，跟线是从左往右还是从右往左画无关。
 * 短线段上按比例缩小桥半径，避免"段不够长 → 整段不画桥"。
 */
function hopPath(pts, hops) {
  if (!hops.length) return pathOf(pts);
  hops = hops.slice().sort(function (p, q) { return p.seg - q.seg; });
  let d = 'M' + pts[0][0] + ',' + pts[0][1];
  let h = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    const seg = [];
    while (h < hops.length && hops[h].seg === i) { seg.push(hops[h]); h++; }
    if (!seg.length) { d += ' L' + b[0] + ',' + b[1]; continue; }

    const horiz = Math.abs(a[1] - b[1]) < 0.5;
    const forward = horiz ? (b[0] > a[0]) : (b[1] > a[1]);
    const len = horiz ? Math.abs(b[0] - a[0]) : Math.abs(b[1] - a[1]);
    // 段短时缩小桥：最短允许半径 4，两端至少留 2px
    const r = Math.max(4, Math.min(HOP_R, (len - 4) / 2));
    if (len < 10) { d += ' L' + b[0] + ',' + b[1]; continue; }
    seg.sort(function (p, q) {
      const dp = Math.abs(horiz ? p.x - a[0] : p.y - a[1]);
      const dq = Math.abs(horiz ? q.x - a[0] : q.y - a[1]);
      return forward ? dp - dq : dq - dp;
    });
    let last = -1e9;
    for (let n = 0; n < seg.length; n++) {
      const s = seg[n];
      const along = Math.abs(horiz ? s.x - a[0] : s.y - a[1]);
      if (along < r + 2 || len - along < r + 2) continue;
      if (along - last < r * 2 + 4) continue;
      last = along;
      const sgn = forward ? 1 : -1;
      if (horiz) {
        d += ' L' + (s.x - r * sgn) + ',' + s.y;
        d += ' A' + r + ' ' + r + ' 0 0 ' + (forward ? 1 : 0) + ' ' +
             (s.x + r * sgn) + ',' + s.y;
      } else {
        d += ' L' + s.x + ',' + (s.y - r * sgn);
        d += ' A' + r + ' ' + r + ' 0 0 ' + (forward ? 0 : 1) + ' ' +
             s.x + ',' + (s.y + r * sgn);
      }
    }
    d += ' L' + b[0] + ',' + b[1];
  }
  return d;
}

function renderWires() {
  let html = '';
  const r = boardRect();
  wireLayer.setAttribute('width', String(r.width));
  wireLayer.setAttribute('height', String(r.height));

  // 先把每条线的折点都算出来（共线点合并），才知道谁跨过了谁
  const nets = wireNetIds();
  const drawn = [];
  links.forEach(function (l, i) {
    const ka = l.a.split(':'), kb = l.b.split(':');
    const pa = findPart(ka[0]), pb = findPart(kb[0]);
    if (!pa || !pb) return;
    drawn.push({ i: i, pts: mergeColinear(orthoPoints(pa, ka[1], pb, kb[1])),
      a: l.a, b: l.b });
  });

  /*
   * 跨线桥：只跟序号更小的线比，且跳过同一电气网（端子连通）的线。
   * 真正塞进 DOM 时把选中线放到最后，避免重叠时流动虚线被盖住只剩一截。
   */
  drawn.forEach(function (w, n) {
    let hops = [];
    const root = nets.find(w.a);
    for (let k = 0; k < n; k++) {
      const o = drawn[k];
      if (nets.find(o.a) === root || nets.find(o.b) === root) continue;
      hops = hops.concat(crossings(w.pts, o.pts));
    }
    w.d = hopPath(w.pts, hops);
  });
  const paint = drawn.slice().sort(function (a, b) {
    return (a.i === selectedLink ? 1 : 0) - (b.i === selectedLink ? 1 : 0);
  });
  paint.forEach(function (w) {
    html += '<g class="wire' + (w.i === selectedLink ? ' sel' : '') + '" data-i="' + w.i + '">';
    html += '<path class="wire-halo" d="' + w.d + '"/>';
    html += '<path class="wire-core" d="' + w.d + '"/>';
    html += '<path class="wire-hit" d="' + w.d + '"/>';
    html += '</g>';
  });
  wireLayer.innerHTML = html;

  /*
   * 标记哪些端子真的接了线，让圆点跟着变色。
   * 每帧都要重算（拖线、删线、旋转都会改变连接），但只有几十个元素，开销可忽略。
   * 选中导线时两端端子再加 wire-end：整条 path 再长、再绕，也能一眼看到两头圆点。
   */
  const used = new Set();
  links.forEach(function (l) { used.add(l.a); used.add(l.b); });
  const ends = new Set();
  if (selectedLink >= 0 && links[selectedLink]) {
    ends.add(links[selectedLink].a);
    ends.add(links[selectedLink].b);
  }
  parts.forEach(function (p) {
    const ports = p.el.querySelectorAll('.port');
    for (let k = 0; k < ports.length; k++) {
      const key = p.id + ':' + ports[k].dataset.side;
      if (used.has(key)) ports[k].classList.add('used');
      else ports[k].classList.remove('used');
      if (ends.has(key)) ports[k].classList.add('wire-end');
      else ports[k].classList.remove('wire-end');
    }
  });
}

