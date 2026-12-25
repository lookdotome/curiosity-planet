
/* js/parts.js */
'use strict';

/* parts.js: 提示、网格、元件盒与元件生成 */

/* ============ 提示 ============ */
let toastTimer = null;

function toast(msg, warn, long, ms) {
  toastEl.textContent = msg;
  toastEl.classList.toggle('warn', !!warn);
  toastEl.classList.toggle('long', !!long);
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toastEl.classList.remove('show'); },
    ms || (long ? 7000 : 1900));
}

/* ============ 网格 ============ */
function paintGrid() {
  const r = boardRect();
  gridLayer.setAttribute('width', String(r.width));
  gridLayer.setAttribute('height', String(r.height));
  gridLayer.innerHTML =
    '<defs><pattern id="dots" width="' + GRID + '" height="' + GRID + '" patternUnits="userSpaceOnUse">' +
    '<circle cx="2" cy="2" r="1.4" fill="#CBD5E1"/></pattern></defs>' +
    '<rect width="100%" height="100%" fill="url(#dots)"/>';
}

/* ============ 元件盒 ============ */
/*
 * 高级元器件：默认折叠，点标题展开（状态只活在这一次打开里，刷新回到折叠）。
 * 收进来的是逻辑门 + 555 + 运放——都是"有输入有输出、要自己接公共端"的芯片类，
 * 平时搭基础电路用不上，摊在元件盒里只会把常用元件挤走。
 */
const ADV_TYPES = ['vcc', 'gnd', 'and', 'or', 'not', 'xor', 'mux', 'dff', 'clk', 'cnt4', 'dec7', 'seg7', 'ic138', 'opamp', 'ic555'];

function makeCard(type, adv) {
  const card = document.createElement('button');
  card.type = 'button';
  card.setAttribute('aria-label', '添加' + TYPES[type].name);
  card.title = TYPES[type].desc;
  card.addEventListener('click', function (event) {
    // 触摸和鼠标由 onUp 处理，键盘及辅助技术的点击单独处理。
    if (event.detail === 0) placeFromTray(type);
  });
  card.className = 'part-card';
  card.dataset.type = type;
  if (adv) card.dataset.adv = '1';
  card.innerHTML = ICONS[type] + '<span class="nm">' + TYPES[type].name + '</span>';
  return card;
}

function buildPalette() {
  Object.keys(TYPES).forEach(function (type) {
    if (ADV_TYPES.indexOf(type) >= 0) return;   // 高级的放进折叠组
    palette.appendChild(makeCard(type));
  });
  const tabs = document.querySelectorAll('.tray-tabs button');
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      palette.classList.toggle('adv-open', i === 1);
      tabs.forEach(function (item) { item.setAttribute('aria-pressed', String(item === tab)); });
      palette.scrollTo(0, 0);
    });
  });
  ADV_TYPES.forEach(function (type) { palette.appendChild(makeCard(type, true)); });
}

/* ============ 元件生成 ============ */

/* 把画布压成一份快照：撤销和存档都用它，字段只此一处，不会两边漏字段 */
function snapshotParts() {
  return parts.map(function (p) {
    return { id: p.id, type: p.type, x: p.x, y: p.y, closed: p.closed, side: p.side, spin: p.spin, mirror: p.mirror ? 1 : 0, slide: p.slide, ohm: p.ohm, val: p.val, note: p.note, off: p.off ? 1 : 0, burnt: p.burnt ? 1 : 0, q: ffQ[p.id] ? 1 : 0 };
  });
}

function pushHistory() {
  history.push(JSON.stringify(snapshotParts().concat([{ __links: links.slice() }])));
  if (history.length > 40) history.shift();
}

/* 镜像图标：虚线是翻转轴，左边实心三角、右边空心三角，读作"左右翻" */
const FLIP_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 2.6v18.8" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2.6 3" stroke-linecap="round"/>' +
    '<path d="M9.4 6.4 4 12l5.4 5.6z" fill="currentColor"/>' +
    '<path d="M14.6 6.4 20 12l-5.4 5.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
  '</svg>';

const TURN_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M19.6 12a7.6 7.6 0 1 1-2.3-5.4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M19.8 3.4v5.4h-5.4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
  '</svg>';

// 可旋转的内层 + 两个角上的操作按钮。旋转只转内层，按钮始终正着
function partInner(type) {
  // 光晕跟着元件一起转没关系：径向渐变是中心对称的，转 90° 看不出来
  const glowable = isLED(type) || type === 'bulb' || type === 'rgbLed';
  const halo = glowable ? '<i class="halo"></i>' : '';
  // 数值标签放在 .part-body 外面，这样元件转成竖的时候字还是正的。
  // 光敏电阻的标签写的是"当前阻值"，会随光照实时变，所以初值留空。
  const tag = (type === 'resistor' || type === 'ldr' || type === 'inductor' || type === 'capacitor')
    ? '<span class="val-tag"></span>'
    // 表和变阻器挂读数标签：.read 只换配色，位置和别的标签一致
    : (type === 'ammeter' || type === 'voltmeter' || type === 'rheo')
      ? '<span class="val-tag read"></span>'
      : type === 'ac' ? '<span class="val-tag"></span>'
      : type === 'clk' ? '<span class="val-tag"></span>'
      : type === 'vcc' ? '<span class="val-tag"></span>'
      : type === 'battery' ? '<span class="val-tag">5 V</span>' : '';
  /*
   * 只有三极管给镜像按钮：H 桥里高边 / 低边的管子常要把基极翻到另一侧，
   * 90° 旋转拼不出来。其余元件不开放——LED、电池的图形本身带极性，
   * 左右翻过去会让符号和电路模型对不上（箭头反了但电流方向没变），那是骗人。
   */
  const flip = (type === 'npn' || type === 'pnp')
    ? '<button class="part-flip" aria-label="镜像翻转">' + FLIP_ICON + '</button>'
    : '';
  // 滑动变阻器多一个滑片，它必须待在 .part-body 里：旋转、镜像要连着它一起转
  const knob = (type === 'rheo') ? '<i class="rheo-knob"><b class="rheo-handle"></b></i>' : '';
  return '<div class="part-body">' + ICONS[type] + halo + portsHTML(type) + knob + '</div>' + tag + flip +
    '<button class="part-turn" aria-label="旋转元件">' + TURN_ICON + '</button>' +
    '<button class="part-del" aria-label="删除">×</button>';
}

/* 把当前阻值画成三根色环，并把数值写到标签上 */
function paintBands(part) {
  if (!part || part.type !== 'resistor' || !part.el) return;
  const bands = bandsOf(ohmOf(part));
  for (let i = 0; i < 3; i++) {
    const el = part.el.querySelector('.rb' + (i + 1));
    if (el) el.setAttribute('fill', BAND_COLORS[String(bands[i])] || BAND_COLORS['0']);
  }
  const tag = part.el.querySelector('.val-tag');
  if (tag) tag.textContent = ohmLabel(ohmOf(part));
  part.el.dataset.ohm = String(ohmOf(part));
}

/* 电感 / 电容的取值标签：和电阻一样挂在元件外面，转成竖的也读得出来 */
function paintValue(part) {
  if (!part || !part.el) return;
  /*
   * 光敏电阻的标签写的是"当前阻值"，要等求解器算出来才填。
   * 但没接电路的时候也得有个字，否则元件下面挂着一个空的小药丸，看着像坏了。
   * 先写暗阻，接上电路后 evaluate() 会用实际值覆盖。
   */
  if (part.type === 'ldr') {
    const t0 = part.el.querySelector('.val-tag');
    if (t0 && !t0.textContent) t0.textContent = ohmLabel(R_LDR_DARK);
    return;
  }
  // 方波时钟的标签：高低两档 + 频率
  if (part.type === 'clk') {
    const tc = part.el.querySelector('.val-tag');
    if (tc) tc.textContent = '0 / ' + V_SRC + ' V 方波 · ' + clkFreq(part) + ' Hz';
    return;
  }
  // VCC 电源轨：当前电压档
  if (part.type === 'vcc') {
    const tv = part.el.querySelector('.val-tag');
    if (tv) tv.textContent = vccVolt(part) + ' V';
    return;
  }
  // 交流电源的标签写"峰值 · 频率"，换频率时要重刷
  if (part.type === 'ac') {
    const ta = part.el.querySelector('.val-tag');
    if (ta) ta.textContent = V_AC_PEAK + ' V ~ · ' + acFreq(part) + ' Hz';
    return;
  }
  if (part.type !== 'inductor' && part.type !== 'capacitor') return;
  const tag = part.el.querySelector('.val-tag');
  if (tag) tag.textContent = valLabel(part);
  part.el.dataset.val = String(valOf(part));
}

/* 这个变阻器装的是哪一档规格（p.ohm 复用来存规格，和电阻一个习惯） */
function rheoRated(p) {
  const v = p && p.ohm;
  return (RHEO_RATED.indexOf(v) >= 0) ? v : RHEO_DEFAULT;
}

/* 变阻器的阻值写法：12.0Ω / 120Ω / 1.88kΩ。按量级定小数位，标签才不会长到看不清 */
function ohmText(v) {
  if (v >= 1000) {
    const k = v / 1000;
    return (Math.round(k * 100) % 100 === 0 ? k.toFixed(0) : k.toFixed(2)) + 'kΩ';
  }
  return v >= 100 ? Math.round(v) + 'Ω' : v.toFixed(1) + 'Ω';
}

/* 滑片位置（0~1），两端各留 6% 限制，免得滑到端点把某一段压成 0 Ω */
function slideOf(part) {
  const t = (part && typeof part.slide === 'number') ? part.slide : 0.5;
  return Math.max(0.06, Math.min(0.94, t));
}

/*
 * 滑片一动，两样东西跟着变：滑块本身、上方 p 端子的横向位置。
 * 它们都在 .part-body 里面，写百分比就行——旋转和镜像由外层变换自动带上；
 * 读数标签在 .part-body 外面（永远是正的），文字由 refresh() 统一刷。
 */
function paintRheo(part) {
  if (!part || part.type !== 'rheo' || !part.el) return;
  const pct = (slideOf(part) * 100).toFixed(2) + '%';
  const knob = part.el.querySelector('.rheo-knob');
  if (knob) knob.style.left = pct;
  const pp = part.el.querySelector('.port-rheo-p');
  if (pp) pp.style.left = pct;
}

/*
 * 读数写成字。三条规则：
 *   电流表——小于 1 A 一律用 mA，孩子对"14 mA"比"0.0136 A"有感觉；
 *   电压表——两位小数，5 V 的电路里 0.01 V 的分辨率够用；
 *   变阻器——报"正在用的那一段"的阻值；一点电流都没有时退回显示滑片位置，
 *             因为那时候还没接进回路，报阻值会让人以为它已经在工作了。
 */
function readText(p, res) {
  const rd = res.read ? res.read[p.id] : null;
  if (p.type === 'ammeter') {
    const a = rd || 0;
    const mA = a * 1000;
    if (Math.abs(a) < 1e-4) return '0.0 mA';
    if (Math.abs(a) < 1) {
      // 10 mA 以下留一位小数（3.1 mA），以上取整（168 mA）——小数位对判读没帮助，只会让标签变长
      return (Math.abs(mA) < 10 ? mA.toFixed(1) : Math.round(mA)) + ' mA';
    }
    return a.toFixed(2) + ' A';
  }
  if (p.type === 'voltmeter') {
    const u = rd || 0;
    return (Math.abs(u) < 0.005 ? '0.00' : u.toFixed(2)) + ' V';
  }
  if (rd && (Math.abs(rd.iap) > 1e-5 || Math.abs(rd.ipb) > 1e-5)) {
    const r = Math.abs(rd.iap) >= Math.abs(rd.ipb) ? rd.ap : rd.pb;
    return ohmText(r);
  }
  // 没通电时显示"规格 · 滑片位置"，一眼能看出现在装的是哪一档
  return ohmText(rheoRated(p)) + ' · ' + Math.round(slideOf(p) * 100) + '%';
}

function applySpin(part) {
  const body = part.el && part.el.querySelector('.part-body');
  /*
   * 镜像必须先翻再转：CSS 的变换列表从右往左作用，写成 rotate(θ) scaleX(-1)
   * 正好是"先在元件自己的坐标里左右翻，再绕中心转 θ"，和 portPos() / dirOf()
   * 里"先把偏移的 x 取反、再 rotVec"的顺序完全一致——顺序错了端子就会和圆点错位。
   */
  if (body) {
    body.style.transform = 'rotate(' + (part.spin || 0) + 'deg)' +
      (part.mirror ? ' scaleX(-1)' : '');
  }
  /*
   * LED 的 + / − 和 RGB 灯的 R / G / B 都要反向自转，抵掉元件的旋转。
   * 不这么做的话元件竖起来以后："+" 还是加号（四向对称，转 90° 看不出来），
   * 但 "−" 会变成一根竖杠、字母也会躺倒，反而更让人看不懂。
   * 绕各自的锚点反向转同样角度，字符就永远正立。
   */
  /*
   * 图标里的文字（端子名 A/K/CLK、极性 +/−、表的 A/V）统一反向自转，抵掉
   * 元件的旋转——元件竖起来以后字还是正的，否则字母会跟着躺倒。数值标签
   * （val-tag）本来就挂在 .part-body 外面，不用管。
   */
  if (part.el) {
    const inv = -((part.spin || 0) % 360);
    part.el.querySelectorAll('.part-body text').forEach(function (t) {
      const x = parseFloat(t.getAttribute('x')) || 0, y = parseFloat(t.getAttribute('y')) || 0;
      const fs = parseFloat(t.getAttribute('font-size')) || 11;
      /*
       * 转轴必须落在**字形中心**而不是基线锚点：SVG 文字的 (x,y) 是基线，
       * 字形在基线上方约 1/3 字高处才是字心。绕基线反向自转，字会随角度
       * 平移出原位——电流表/电压表正中的 A、V 就是这样错位的。
       */
      const mid = (t.getAttribute('text-anchor') || '') === 'middle';
      const cx = mid ? x : x + fs * 0.3;
      const cy = y - fs * 0.35;
      t.setAttribute('transform', inv ? 'rotate(' + inv + ' ' + cx + ' ' + cy + ')' : '');
    });
  }
}

function portsHTML(type) {
  if (type === 'torch') return '';
  if (type === 'mux') {
    return '<div class="port port-gate-a" data-side="A"></div>' +
      '<div class="port port-gate-b" data-side="B"></div>' +
      '<div class="port port-gate-s" data-side="S"></div>' +
      '<div class="port port-gate-y" data-side="Y"></div>' +
      '<div class="port port-gate-g" data-side="G"></div>';
  }
  if (type === 'ic138') {
    /*
     * 三个地址和八个输出全部用内联 top：位置只有一处来源（和 portUV 的数字对齐）。
     * 千万别借用门的 .port-gate-a/-b：那是给 104 px 高的元件定的百分比，
     * 放到 200 px 上位置会整体漂移（B 74% 和 C 78% 只差 6.7 px，圆点直接叠住）。
     */
    let h = '<div class="port port-gate-in" data-side="A" style="top:22%"></div>' +
      '<div class="port port-gate-in" data-side="B" style="top:50%"></div>' +
      '<div class="port port-gate-in" data-side="C" style="top:78%"></div>';
    for (let i = 0; i < 8; i++) {
      h += '<div class="port port-gate-out" data-side="Y' + i + '" style="top:' +
        (8 + i * 12) + '%"></div>';
    }
    return h + '<div class="port port-gate-g" data-side="G"></div>';
  }
  if (type === 'dff') {
    return '<div class="port port-gate-a" data-side="D"></div>' +
      '<div class="port port-gate-b" data-side="CLK"></div>' +
      '<div class="port port-gate-out" data-side="Q" style="top:30%"></div>' +
      '<div class="port port-gate-out" data-side="QN" style="top:70%"></div>' +
      '<div class="port port-gate-g" data-side="G"></div>';
  }
  if (type === 'cnt4') {
    return '<div class="port port-gate-in" data-side="CLK" style="top:30%"></div>' +
      '<div class="port port-gate-in" data-side="RST" style="top:70%"></div>' +
      '<div class="port port-gate-out" data-side="Q0" style="top:20%"></div>' +
      '<div class="port port-gate-out" data-side="Q1" style="top:40%"></div>' +
      '<div class="port port-gate-out" data-side="Q2" style="top:60%"></div>' +
      '<div class="port port-gate-out" data-side="Q3" style="top:80%"></div>' +
      '<div class="port port-gate-g" data-side="G"></div>';
  }
  if (type === 'seg7') {
    let h = '';
    ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'].forEach(function (sd, i) {
      h += '<div class="port port-gate-in" data-side="' + sd + '" style="top:' + (8 + i * 12) + '%"></div>';
    });
    return h + '<div class="port port-gate-g" data-side="G"></div>';
  }
  if (type === 'dec7') {
    let h = '<div class="port port-gate-in" data-side="B0" style="top:20%"></div>' +
      '<div class="port port-gate-in" data-side="B1" style="top:40%"></div>' +
      '<div class="port port-gate-in" data-side="B2" style="top:60%"></div>' +
      '<div class="port port-gate-in" data-side="B3" style="top:80%"></div>';
    ['a', 'b', 'c', 'd', 'e', 'f', 'g'].forEach(function (sd, i) {
      h += '<div class="port port-gate-out" data-side="' + sd + '" style="top:' + (7 + i * 14.33) + '%"></div>';
    });
    return h + '<div class="port port-gate-g" data-side="G"></div>';
  }
  if (isGate(type)) {
    const a = '<div class="port port-gate-a" data-side="A"></div>';
    const b = (type === 'not') ? '' : '<div class="port port-gate-b" data-side="B"></div>';
    return a + b +
      '<div class="port port-gate-y" data-side="Y"></div>' +
      '<div class="port port-gate-g" data-side="G"></div>';
  }
  /*
   * 电池的 + 画在右边，所以右边那个圆点才是 L(+)。
   * 注意两个名字各管一件事：类名 .port-l / .port-r 只管**位置**（贴左 / 贴右），
   * data-side 才是**电气身份**（拼 portKey、算 portPos / dirOf 都用它）。
   * 上一版只挪了几何没换 data-side，结果点右边的 + 却从左边端子引线。
   */
  if (type === 'vcc') {
    // 端子在底部：朝下接到电路
    return '<div class="port port-rail-bot" data-side="L"></div>';
  }
  if (type === 'gnd') {
    // 端子在顶部：朝上接到电路
    return '<div class="port port-rail-top" data-side="G"></div>';
  }
  if (type === 'battery') {
    return '<div class="port port-l" data-side="R"></div>' +
           '<div class="port port-r" data-side="L"></div>';
  }
  if (type === 'spdt') {
    return '<div class="port port-l" data-side="L"></div>' +
           '<div class="port port-r1" data-side="R1"></div>' +
           '<div class="port port-r2" data-side="R2"></div>';
  }
  if (type === 'npn' || type === 'pnp') {
    return '<div class="port port-b" data-side="B"></div>' +
           '<div class="port port-c" data-side="C"></div>' +
           '<div class="port port-e" data-side="E"></div>';
  }
  if (type === 'opto') {
    return '<div class="port port-op-a" data-side="A"></div>' +
           '<div class="port port-op-k" data-side="K"></div>' +
           '<div class="port port-op-c" data-side="C"></div>' +
           '<div class="port port-op-e" data-side="E"></div>';
  }
  if (type === 'opamp') {
    return '<div class="port port-op-p" data-side="P"></div>' +
           '<div class="port port-op-n" data-side="N"></div>' +
           '<div class="port port-op-o" data-side="O"></div>' +
           '<div class="port port-op-v" data-side="V"></div>' +
           '<div class="port port-op-g" data-side="G"></div>';
  }
  if (type === 'ic555') {
    return '<div class="port port-ic-t" data-side="T"></div>' +
           '<div class="port port-ic-o" data-side="O"></div>' +
           '<div class="port port-ic-d" data-side="D"></div>' +
           '<div class="port port-ic-v" data-side="V"></div>' +
           '<div class="port port-ic-g" data-side="G"></div>';
  }
  // 滑动变阻器：左右沿用通用端子，顶上多一个滑片 p
  if (type === 'rheo') {
    return '<div class="port port-l" data-side="L"></div>' +
           '<div class="port port-rheo-p" data-side="p"></div>' +
           '<div class="port port-r" data-side="R"></div>';
  }
  if (type === 'rgbLed') {
    return '<div class="port port-rgb-r" data-side="r"></div>' +
           '<div class="port port-rgb-g" data-side="g"></div>' +
           '<div class="port port-rgb-b" data-side="b"></div>' +
           '<div class="port port-rgb-k" data-side="k"></div>';
  }
  return '<div class="port port-l" data-side="L"></div>' +
         '<div class="port port-r" data-side="R"></div>';
}

function spawn(type, x, y, opts) {
  pushHistory();
  const o = opts || {};
  const part = {
    id: 'p' + (++seq),
    type: type,
    x: snap(clamp(x, MIN_PART_X, boardRect().width - sizeOf({ type: type }).w - 6)),
    y: snap(clamp(y, 6, boardRect().height - sizeOf({ type: type }).h - 6)),
    // 电键默认是断开的（没人按），其余元件默认闭合
    closed: (o.closed === undefined) ? (type !== 'key') : !!o.closed,
    side: (o.side === 'R2') ? 'R2' : 'R1',   // 双掷开关当前拨向哪一边
    spin: o.spin || 0,   // 旋转角，累计值，只增不减
    mirror: !!o.mirror,  // 左右镜像（只有三极管会用到）
    slide: (typeof o.slide === 'number') ? o.slide : 0.5,   // 滑动变阻器的滑片位置 0~1
    // 电阻默认 220Ω；变阻器的 ohm 存的是规格（20 / 200 / 2000），默认 200
    ohm: (typeof o.ohm === 'number') ? o.ohm : (type === 'rheo' ? RHEO_DEFAULT : 220),
    val: (typeof o.val === 'number') ? o.val
      : (type === 'capacitor' ? 4700
        : type === 'vcc' ? 5
          : type === 'clk' ? 1
            : type === 'ac' ? 1
              : 100),  // 电感默认；VCC/时钟/交流各有自己的默认档
    el: null
  };

  const el = document.createElement('div');
  el.className = 'part';
  el.dataset.type = type;
  el.dataset.id = part.id;
  const sz = sizeOf(part);
  if (sz.w !== SIZE || sz.h !== SIZE) {
    el.style.width = sz.w + 'px';
    el.style.height = sz.h + 'px';
  }
  if (type === 'switch' || type === 'key') el.dataset.closed = part.closed ? '1' : '0';
  if (type === 'spdt') el.dataset.side = part.side;
  el.innerHTML = partInner(type);
  // 头顶标注必须放在 innerHTML 之后，否则会被整块覆盖掉
  if (o.note) {
    const nt = document.createElement('span');
    nt.className = 'part-note';
    nt.textContent = o.note;
    el.appendChild(nt);
    part.note = o.note;     // 记在 part 上，撤销时才能还原
  }

  part.el = el;
  paintBands(part);           // 色环必须在插入文档前刷好，否则会闪一下默认配色
  paintValue(part);           // 电感 / 电容的取值标签同理
  applySpin(part);            // 必须在插入文档之前设置，否则会看到一次从 0 开始的旋转动画
  placeEl(part, el);
  nodeLayer.appendChild(el);
  parts.push(part);

  beep(660, 0.09, 'triangle');
  evaluate();
  return part;
}

/*
 * 轻点元件盒放件：按 12 px 网格扫一遍画布，找第一个不和现有元件重叠的位置。
 * 手机竖屏下元件盒只有底部一条带子、画布在上方，让手指一路往上拖很容易被
 * 横向滚动带走，所以轻点一下直接把元件摆到空位上，之后照样能按住挪。
 */
function placeFromTray(type) {
  const r = boardRect();
  const step = SIZE + 14;
  const cols = Math.max(1, Math.floor((r.width - 16) / step));
  const rows = Math.max(1, Math.floor((r.height - 16) / step));
  let spot = null;
  for (let row = 0; row < rows && !spot; row++) {
    for (let col = 0; col < cols; col++) {
      const x = 8 + col * step;
      const y = 8 + row * step;
      const clash = parts.some(function (p) {
        return Math.abs(p.x - x) < SIZE * 0.85 && Math.abs(p.y - y) < SIZE * 0.85 &&
          Math.abs((p.y + sizeOf(p).h) - (y + sizeOf({ type: type }).h)) < SIZE * 0.85;
      });
      if (!clash) { spot = { x: x, y: y }; break; }
    }
  }
  const szT = sizeOf({ type: type });
  spawn(type, spot ? spot.x : (r.width - szT.w) / 2, spot ? spot.y : (r.height - szT.h) / 2);
  toast('已经放到画布上，按住它能挪位置');
}

function placeEl(part, el) {
  el.style.left = part.x + 'px';
  el.style.top = part.y + 'px';
}

/*
 * 每点一次转 90°，累计角度只增不减：几何上用 spin % 360，CSS 上用原值，
 * 270° 之后继续顺时针转到 360°，而不是倒着转回去。
 *
 * 刻意不做旋转补间动画。只允许四档角度，端子朝向永远落在上下左右四个正方向，
 * 而路由算法正是建立在这个前提上的；补间中途朝向会变成斜的，9px 引线偏移只能
 * 沿一个轴算，线头就会和圆点脱开。宁可转得干脆，也不让画面骗人。
 */
function rotatePart(part) {
  pushHistory();
  part.spin = (part.spin || 0) + 90;
  applySpin(part);
  renderWires();
  evaluate();
  beep(680, 0.06, 'triangle');
}

/*
 * 镜像：把元件左右翻过来（几何上就是 u → 1-u），端子的位置和朝向一起翻，
 * 所以翻完线头照样落在圆点上。和旋转一样是瞬时动作，翻的时候不补间——
 * 补间中途端子朝向是斜的，走线会绕着弯接上去，看着像接错了。
 */
function flipPart(part) {
  pushHistory();
  part.mirror = !part.mirror;
  applySpin(part);
  renderWires();
  evaluate();
  beep(620, 0.06, 'triangle');
}

function removePart(part) {
  pushHistory();
  links = links.filter(function (l) {
    return l.a.indexOf(part.id + ':') !== 0 && l.b.indexOf(part.id + ':') !== 0;
  });
  // 灯泡的热态阻值是按元件 id 记的，元件删了就别留着占地方
  if (part.type === 'bulb') delete bulbState.r[part.id];
  part.el.remove();
  parts = parts.filter(function (p) { return p !== part; });
  selectedLink = -1;
  renderWires();
  evaluate();
}

