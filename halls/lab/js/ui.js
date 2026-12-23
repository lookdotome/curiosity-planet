
/* js/ui.js */
'use strict';

/* ui.js: 指针交互、撤销清空、我的作品、设计说明 */

/* ============ 交互：按下 ============ */
/*
 * 就近取端子。数码管、BCD 译码器这类管脚密的元件，端子间距只有约 13 px，
 * 而命中框是 46×46 px —— 大面积重叠，closest('.port') 只会拿到 DOM 里
 * 最靠后的那个，触屏上几乎必然选到隔壁脚，逐脚接线根本做不到。
 * 改成"落点附近 maxDist 内、离得最近的那个端子"，由几何距离决定意图。
 */
function nearestPort(x, y, maxDist) {
  const nodes = nodeLayer.querySelectorAll('.port');
  let best = null, bestD = maxDist || 22;
  for (let i = 0; i < nodes.length; i++) {
    const r = nodes[i].getBoundingClientRect();
    const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < bestD) { bestD = d; best = nodes[i]; }
  }
  return best;
}

function onDown(e) {
  /*
   * 多指误触兜底：第一根手指正拖着元件，第二根手指又按到别的卡片上时，
   * 下面的逻辑会直接覆盖 drag——上一场的预览图就成了孤儿，永远悬浮在页面上
   * （只有刷新才消失）。所以开新拖拽前，先把另一个指针的旧拖拽作废、预览图删掉。
   */
  /*
   * 上一场拖拽的残留：元件盒的跟手预览（div）和画线的虚线预览（svg path）都要清。
   * 触屏多指时第二个手指按下来会覆盖 drag，第一个手指的虚线预览就成了孤儿，
   * 永远钉在屏幕上——只有刷新才消失。这里连"扫一遍所有 wire-preview"一起做。
   */
  if (drag && drag.id !== e.pointerId) {
    if (drag.ghost) drag.ghost.remove();
    if (drag.preview && drag.preview.parentNode) drag.preview.remove();
    drag = null;
  }
  const stalePrev = wireLayer.querySelectorAll('.wire-preview');
  for (let i = 0; i < stalePrev.length; i++) {
    if (!drag || drag.preview !== stalePrev[i]) stalePrev[i].remove();
  }
  const card = e.target.closest ? e.target.closest('.part-card') : null;
  if (card && palette.contains(card)) {
    /*
     * 触屏上不能 preventDefault：元件盒在竖屏/窄屏是一条横向滚动带，
     * 手指按在卡片上往左划，得让浏览器把这一下认成滚动，而不是拖拽。
     * 一旦浏览器接管成滚动，它会发 pointercancel，下面的 onUp 就作废这次拖拽。
     */
    if (e.pointerType === 'mouse') e.preventDefault();
    const ghost = document.createElement('div');
    ghost.className = 'ghost';
    ghost.innerHTML = ICONS[card.dataset.type];
    document.body.appendChild(ghost);
    ghost.style.left = e.clientX + 'px';
    ghost.style.top = e.clientY + 'px';
    // 跟手的那块预览也要跟着缩放，否则拖的时候比落到画布上大一圈，看着像跳了一下
    if (view.s < 1) ghost.style.transform = 'translate(-50%, -50%) scale(' + (1.06 * view.s) + ')';
    drag = {
      mode: 'new', type: card.dataset.type, ghost: ghost, id: e.pointerId,
      startX: e.clientX, startY: e.clientY, touch: e.pointerType === 'touch'
    };
    return;
  }

  const del = e.target.closest ? e.target.closest('.part-del') : null;
  if (del) {
    e.preventDefault();
    const el = del.closest('.part');
    const p = findPart(el.dataset.id);
    if (p) removePart(p);
    return;
  }

  const turn = e.target.closest ? e.target.closest('.part-turn') : null;
  if (turn) {
    e.preventDefault();
    const el = turn.closest('.part');
    const p = findPart(el.dataset.id);
    if (p) rotatePart(p);
    return;
  }

  const flipBtn = e.target.closest ? e.target.closest('.part-flip') : null;
  if (flipBtn) {
    e.preventDefault();
    const el = flipBtn.closest('.part');
    const p = findPart(el.dataset.id);
    if (p) flipPart(p);
    return;
  }

  /*
   * 滑片：按住它横向拖动就是调阻值。这一支必须排在".part 拖动"前面，
   * 因为滑片本身也在 .part 里面，否则一按就变成搬整个元件了。
   */
  const knob = e.target.closest ? e.target.closest('.rheo-knob') : null;
  if (knob) {
    e.preventDefault();
    const el = knob.closest('.part');
    const p = findPart(el.dataset.id);
    if (p) {
      pushHistory();   // 记下拖动前的滑片位置，撤销能回到原位
      drag = { mode: 'slide', id: e.pointerId, part: p };
    }
    return;
  }

  const port = nearestPort(e.clientX, e.clientY, 26);
  if (port && board.contains(port)) {
    e.preventDefault();
    const el = port.closest('.part');
    const p = findPart(el.dataset.id);
    if (!p) return;
    const start = portPos(p, port.dataset.side);
    // 开新画线前先扫掉任何残留虚线，避免上一条漏网的预览留在画布上
    const leftover = wireLayer.querySelectorAll('.wire-preview');
    for (let i = 0; i < leftover.length; i++) leftover[i].remove();
    drag = {
      mode: 'wire', id: e.pointerId,
      from: portKey(p, port.dataset.side),
      fromSide: port.dataset.side,
      fromXY: start,
      // 引线方向要跟元件的旋转一致：旋转后 L 可能朝上，不能一律按左右猜
      fromDir: dirOf(p, port.dataset.side),
      preview: null
    };
    return;
  }

  const pel = e.target.closest ? e.target.closest('.part') : null;
  if (pel && board.contains(pel)) {
    e.preventDefault();
    const p = findPart(pel.dataset.id);
    if (!p) return;
    setActive(pel);
    const q = toBoard(e.clientX, e.clientY);
    drag = {
      mode: 'move', id: e.pointerId, part: p,
      offX: q.x - p.x,
      offY: q.y - p.y,
      downX: e.clientX, downY: e.clientY, moved: false
    };
    pel.classList.add('dragging');
    /*
     * 电键：按下的一瞬间就闭合。这是它和普通开关最大的区别——
     * 开关是"点一下锁住"，电键是"按住才通、松手就断"，相当于电报机的手指。
     */
    if (p.type === 'key' && !p.closed) {
      p.closed = true;
      pel.dataset.closed = '1';
      pushHistory();
      beep(760, 0.05, 'square');
      evaluate();
    }
    return;
  }

  // 点到连线：第一次选中（变红闪动），再点一次删掉
  const wireEl = e.target.closest ? e.target.closest('.wire') : null;
  if (wireEl && board.contains(wireEl)) {
    e.preventDefault();
    const idx = parseInt(wireEl.dataset.i, 10);
    if (selectedLink === idx) {
      pushHistory();
      links.splice(idx, 1);
      selectedLink = -1;
      renderWires();
      evaluate();
      toast('连线已删除');
      beep(300, 0.09, 'square');
    } else {
      selectedLink = idx;
      renderWires();
      toast('再点一下这根线就能删掉');
    }
    return;
  }

  setActive(null);
  if (selectedLink >= 0) {
    selectedLink = -1;
    renderWires();
  }
}

function setActive(el) {
  if (activeEl) activeEl.classList.remove('active');
  activeEl = el;
  if (el) el.classList.add('active');
}

/* ============ 交互：移动 ============ */
let dragRefreshAt = 0;   // 拖动中重解电路的节流时间戳

function onMove(e) {
  if (!drag || drag.id !== e.pointerId) return;

  if (drag.mode === 'new') {
    /*
     * 触屏：元件盒本身可滚动（竖屏是横条、横屏是竖列）。手指刚动的头 10 px 里，
     * 如果主方向和元件盒的滚动方向一致，就认作"我在滑列表"，直接取消这次拖拽。
     * 以前是一按下去就出跟手预览，结果想拖元件到画布、整个列表先跟着滑走了。
     * 主方向垂直于滚动方向（往画布那边拖）时照旧拖拽。
     */
    if (drag.touch && !drag.armed) {
      const dx = Math.abs(e.clientX - drag.startX), dy = Math.abs(e.clientY - drag.startY);
      if (Math.max(dx, dy) > 10) {
        const horiz = palette.scrollWidth > palette.clientWidth + 4;
        const scrollAxis = horiz ? 'x' : 'y';
        const dominant = dx > dy ? 'x' : 'y';
        if (dominant === scrollAxis) {
          if (drag.ghost) drag.ghost.remove();
          drag = null;
          return;
        }
        drag.armed = true;
      }
    }
    drag.ghost.style.left = e.clientX + 'px';
    drag.ghost.style.top = e.clientY + 'px';
    return;
  }

  if (drag.mode === 'slide') {
    const p = drag.part;
    p.slide = clamp(localU(p, e.clientX, e.clientY), 0.06, 0.94);
    paintRheo(p);
    renderWires();   // p 端子跟着滑片走，接到它上面的线必须立刻重画
    const nowS = performance.now();
    if (nowS - dragRefreshAt > 50) { dragRefreshAt = nowS; refresh(); }
    return;
  }

  if (drag.mode === 'move') {
    const q = toBoard(e.clientX, e.clientY);
    drag.moved = Math.abs(e.clientX - drag.downX) > 6 || Math.abs(e.clientY - drag.downY) > 6;
    const szD = sizeOf(drag.part);
    drag.part.x = clamp(q.x - drag.offX, 6, view.w - szD.w - 6);
    drag.part.y = clamp(q.y - drag.offY, 6, view.h - szD.h - 6);
    placeEl(drag.part, drag.part.el);
    renderWires();
    /*
     * 拖动过程中也要重解电路，不能等松手。
     * 光敏电阻的阻值取决于"离光多远"——拖着手电筒靠近或远离它时，读数、三极管通断、
     * 灯泡亮灭都该跟着实时变，否则看起来就像"拖了没反应"。
     * 按 50 ms 节流：一次 pointermove 序列里帧率可能很高，没必要每次都解一遍矩阵。
     */
    const now = performance.now();
    if (now - dragRefreshAt > 50) { dragRefreshAt = now; refresh(); }
    return;
  }

  if (drag.mode === 'wire') {
    const cur = toBoard(e.clientX, e.clientY);
    drag.cur = cur;
    if (!drag.preview) {
      drag.preview = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      drag.preview.setAttribute('class', 'wire-preview');   // 打上标记，便于清扫残留
      drag.preview.setAttribute('stroke', '#FF8A3D');
      drag.preview.setAttribute('stroke-width', '5');
      drag.preview.setAttribute('stroke-dasharray', '9 7');
      drag.preview.setAttribute('fill', 'none');
      drag.preview.setAttribute('stroke-linecap', 'round');
      wireLayer.appendChild(drag.preview);
    }
    // 拖拽时用直线跟手，松手落定后再换成直角走线
    const dir = drag.fromDir || { x: 1, y: 0 };
    const sx = drag.fromXY.x + dir.x * PORT_GAP;
    const sy = drag.fromXY.y + dir.y * PORT_GAP;
    drag.preview.setAttribute('d', 'M' + sx + ',' + sy + ' L' + cur.x + ',' + cur.y);

    const hit = e.target.closest ? e.target.closest('.port') : null;
    const ports = nodeLayer.querySelectorAll('.port.hot');
    for (let i = 0; i < ports.length; i++) ports[i].classList.remove('hot');
    if (hit && board.contains(hit)) hit.classList.add('hot');
  }
}

/* ============ 交互：抬起 ============ */
function onUp(e) {
  if (!drag || drag.id !== e.pointerId) return;
  const d = drag;
  drag = null;

  if (d.mode === 'slide') {
    paintRheo(d.part);
    renderWires();
    evaluate();
    return;
  }

  if (d.mode === 'new') {
    if (d.ghost) d.ghost.remove();
    // 浏览器把这一下判成滚动了：这次拖拽直接作废，别顺手往画布上丢一个元件
    if (e.type === 'pointercancel') return;
    const r = boardRect();
    const inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    if (inside) {
      const q = toBoard(e.clientX, e.clientY);
      const szN = sizeOf({ type: d.type });
      spawn(d.type, q.x - szN.w / 2, q.y - szN.h / 2);
      return;
    }
    /*
     * 触屏轻点卡片 = 直接放到画布的空白处。手机竖屏时元件盒在屏幕底部、画布在上方，
     * 「按住卡片一路往上拖」很容易被滚动条抢走手势，所以额外给一个不用拖的入口。
     * 放好以后照样能按住挪位置，拖动逻辑完全复用。
     */
    const movedFar = Math.abs(e.clientX - d.startX) > 12 || Math.abs(e.clientY - d.startY) > 12;
    if (!movedFar && e.type === 'pointerup') placeFromTray(d.type);
    return;
  }

  if (d.mode === 'move') {
    d.part.el.classList.remove('dragging');
    // 电键一松手就断开，而且不做"点一下翻转"那套（那是普通开关的手势）
    if (d.part.type === 'key') {
      if (d.part.closed) {
        d.part.closed = false;
        d.part.el.dataset.closed = '0';
        beep(420, 0.05, 'square');
        evaluate();
      }
      return;
    }
    if (!d.moved) {
      if (d.part.burnt) {
        pushHistory();
        d.part.burnt = false;
        d.part.el.classList.remove('burnt');
        burnTimer[d.part.id] = 0;
        toast('换了一颗新的灯。注意：电路没改的话它还会烧——想留住它，得先把电流降下来', false, true, 6000);
        beep(700, 0.08, 'triangle');
        evaluate();
      } else if (d.part.type === 'torch') {
        pushHistory();
        d.part.off = !d.part.off;
        d.part.el.classList.toggle('off', !!d.part.off);
        toast(d.part.off ? '手电筒关掉了' : '手电筒打开了，能照到光敏电阻');
        beep(d.part.off ? 360 : 780, 0.07, 'triangle');
        evaluate();
      } else if (d.part.type === 'switch') {
        d.part.closed = !d.part.closed;
        d.part.el.dataset.closed = d.part.closed ? '1' : '0';
        beep(d.part.closed ? 520 : 380, 0.07, 'square');
        evaluate();
      } else if (d.part.type === 'spdt') {
        d.part.side = d.part.side === 'R2' ? 'R1' : 'R2';
        d.part.el.dataset.side = d.part.side;
        beep(540, 0.07, 'square');
        evaluate();
      } else if (d.part.type === 'resistor') {
        // 点一下换下一档阻值，十档从小到大循环。和拨开关是同一个手势，不用额外教
        pushHistory();
        d.part.ohm = OHMS[(ohmIdx(d.part) + 1) % OHMS.length];
        paintBands(d.part);
        toast('电阻换成 ' + ohmLabel(ohmOf(d.part)));
        beep(520 + ohmIdx(d.part) * 110, 0.06, 'triangle');
        evaluate();
      } else if (d.part.type === 'clk') {
        pushHistory();
        const ic = CLK_FREQS.indexOf(clkFreq(d.part));
        d.part.val = CLK_FREQS[(ic + 1) % CLK_FREQS.length];
        paintValue(d.part);
        toast('方波时钟改成 ' + clkFreq(d.part) + ' Hz');
        beep(600, 0.06, 'triangle');
        evaluate();
      } else if (d.part.type === 'vcc') {
        pushHistory();
        const iv = VCC_VOLTS.indexOf(vccVolt(d.part));
        d.part.val = VCC_VOLTS[(iv + 1) % VCC_VOLTS.length];
        paintValue(d.part);
        toast('VCC 改成 ' + vccVolt(d.part) + ' V');
        beep(640, 0.06, 'triangle');
        evaluate();
      } else if (d.part.type === 'ac') {
        // 和电阻换阻值同一个手势：点一下换频率
        pushHistory();
        const ia = AC_FREQS.indexOf(acFreq(d.part));
        d.part.val = AC_FREQS[(ia + 1) % AC_FREQS.length];
        paintValue(d.part);
        toast('交流电源改成 ' + acFreq(d.part) + ' Hz');
        beep(680, 0.06, 'triangle');
        evaluate();
      } else if (d.part.type === 'rheo') {
        // 和电阻换阻值同一个手势：点一下换下一档规格
        pushHistory();
        const i0 = RHEO_RATED.indexOf(rheoRated(d.part));
        d.part.ohm = RHEO_RATED[(i0 + 1) % RHEO_RATED.length];
        toast('滑动变阻器换成 ' + ohmLabel(rheoRated(d.part)) + ' 那个规格');
        beep(600, 0.06, 'triangle');
        evaluate();
      } else if (d.part.type === 'inductor' || d.part.type === 'capacitor') {
        // 和电阻同一个手势：点一下换下一档，值越大幅度变化越慢（T = 2π√(LC)）
        pushHistory();
        const list = valList(d.part);
        d.part.val = list[(valIdx(d.part) + 1) % list.length];
        paintValue(d.part);
        /*
         * 换挡同时把这个元件的储能清零——语义上是"拆下来换一个新的"，新元件当然没电。
         * 这还有个副作用是正需要的：LC 衰减完以后电容已经充到稳态电压，
         * 光拨开关不会再荡（物理上就是如此）。点一下电容就能重看一次振荡。
         */
        if (d.part.type === 'inductor') {
          simState.iL[d.part.id] = 0; simState.vL[d.part.id] = 0;
        } else {
          simState.vC[d.part.id] = 0; simState.iC[d.part.id] = 0;
        }
        toast((d.part.type === 'capacitor' ? '电容换成 ' : '电感换成 ') + valLabel(d.part));
        beep(d.part.type === 'capacitor' ? 480 : 620, 0.06, 'triangle');
        evaluate();
      } else {
        toast(TYPES[d.part.type].desc, false, true);
      }
    } else {
      d.part.x = snap(d.part.x);
      d.part.y = snap(d.part.y);
      placeEl(d.part, d.part.el);
      renderWires();
      evaluate();
    }
    return;
  }

  if (d.mode === 'wire') {
    if (d.preview && d.preview.parentNode) d.preview.remove();
    const ports = nodeLayer.querySelectorAll('.port.hot');
    for (let i = 0; i < ports.length; i++) ports[i].classList.remove('hot');

    /*
     * 命中测试用 elementsFromPoint（返回该点上的全部元素）而不是 elementFromPoint：
     * 松手处如果有已存在的连线穿过（.wire-hit 的 26px 热区很宽），
     * elementFromPoint 会返回那根线，closest('.port') 找不到端子，
     * 新连线就静默丢失——这才是"接好了却不亮"的真凶。
     */
    let portEl = nearestPort(e.clientX, e.clientY, 26);
    const hits = portEl ? [] : document.elementsFromPoint(e.clientX, e.clientY);
    for (let hi = 0; hi < hits.length; hi++) {
      const cand = hits[hi].closest ? hits[hi].closest('.port') : null;
      if (cand && board.contains(cand)) { portEl = cand; break; }
    }
    if (portEl && board.contains(portEl)) {
      const el = portEl.closest('.part');
      const p = findPart(el.dataset.id);
      if (p) {
        const toKey = portKey(p, portEl.dataset.side);
        if (toKey !== d.from) {
          const dup = links.some(function (l) {
            return (l.a === d.from && l.b === toKey) || (l.a === toKey && l.b === d.from);
          });
          if (!dup) {
            pushHistory();
            links.push({ a: d.from, b: toKey });
            renderWires();
            beep(560, 0.08, 'triangle');
            evaluate();
          }
        }
      }
    } else {
      // 松手没命中端子：静默丢线不好排查，给一句轻提示
      toast('没接到端子上，对准圆点再松手', false, false, 2200);
    }
    return;
  }
}

/* ============ 撤销 / 清空 ============ */
/* ============ 我的作品（本机三格存档） ============
 * 只存本机 localStorage：不做账号、不做二维码分享（那需要服务端和一条公开链接，
 * 先把"能存下来"这件事做掉）。读取时把快照塞进撤销栈再调 restore()，
 * 重建逻辑一处都不用重写——这也是为什么快照字段统一走 snapshotParts()。
 */
const SAVE_KEY = 'circuit-lab-slots-v1';
const saveGrid = document.getElementById('saveGrid');
const savePanel = document.getElementById('savePanel');
const saveMask = document.getElementById('saveMask');

function readSlots() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); } catch (e) { return {}; }
}
function writeSlots(o) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(o)); } catch (e) { toast('这台设备存不下了'); }
}
function slotName(snap) {
  if (!snap) return '空着';
  const kinds = {};
  snap.parts.forEach(function (p) { kinds[p.type] = (kinds[p.type] || 0) + 1; });
  const names = Object.keys(kinds).map(function (t) {
    return (TYPES[t] ? TYPES[t].name : t) + (kinds[t] > 1 ? '×' + kinds[t] : '');
  });
  return snap.parts.length + ' 个元件：' + names.slice(0, 3).join('、') + (names.length > 3 ? ' 等' : '');
}
function renderSaveGrid() {
  if (!saveGrid) return;
  const o = readSlots();
  let html = '';
  for (let i = 0; i < 3; i++) {
    const snap = o[i];
    html += '<div class="save-slot" data-slot="' + i + '">' +
      '<span class="lv-no">' + (i + 1) + '</span>' +
      '<span class="save-name' + (snap ? '' : ' empty') + '">' + slotName(snap) + '</span>' +
      '<button class="save-act" data-act="put">存</button>' +
      '<button class="save-act" data-act="get"' + (snap ? '' : ' disabled') + '>读</button>' +
      '</div>';
  }
  saveGrid.innerHTML = html;
}
function openSavePanel(open) {
  if (open) renderSaveGrid();
  savePanel.classList.toggle('show', open);
  saveMask.classList.toggle('show', open);
}
function saveToSlot(i) {
  if (!parts.length) { toast('画布还是空的'); return; }
  const o = readSlots();
  o[i] = { when: Date.now(), parts: snapshotParts(), links: links.slice() };
  writeSlots(o);
  renderSaveGrid();
  toast('存到第 ' + (i + 1) + ' 格了');
  beep(640, 0.08, 'triangle');
}
function loadFromSlot(i) {
  const snap = readSlots()[i];
  if (!snap) { toast('这一格还空着'); return; }
  openSavePanel(false);
  stopVoice();
  curSample = null;
  curSampleIdx = -1;
  questBadge.textContent = '我的作品';
  questText.textContent = '已读取第 ' + (i + 1) + ' 格作品，可继续编辑或保存';
  history.push(JSON.stringify(snap.parts.concat([{ __links: snap.links }])));
  restore();
  toast('读回来了');
  beep(560, 0.08, 'triangle');
}
if (saveGrid) {
  saveGrid.addEventListener('click', function (e) {
    const btn = e.target.closest ? e.target.closest('.save-act') : null;
    if (!btn) return;
    const slot = btn.closest('.save-slot');
    const i = parseInt(slot.dataset.slot, 10);
    if (btn.dataset.act === 'put') saveToSlot(i); else loadFromSlot(i);
  });
  document.getElementById('openSave').addEventListener('click', function () { openSavePanel(true); });
  document.getElementById('btnCloseSave').addEventListener('click', function () { openSavePanel(false); });
  saveMask.addEventListener('click', function () { openSavePanel(false); });
}

function restore() {
  if (!history.length) { toast('没有可以撤销的操作'); return; }
  const raw = JSON.parse(history.pop());
  const linkData = raw.filter(function (o) { return o.__links; })[0];
  const partData = raw.filter(function (o) { return !o.__links; });

  nodeLayer.innerHTML = '';
  parts = [];
  activeEl = null;
  partData.forEach(function (d) {
    const el = document.createElement('div');
    el.className = 'part';
    el.dataset.type = d.type;
    el.dataset.id = d.id;
    if (d.type === 'switch') el.dataset.closed = d.closed ? '1' : '0';
    if (d.type === 'spdt') el.dataset.side = d.side === 'R2' ? 'R2' : 'R1';
    el.innerHTML = partInner(d.type);
    const p = {
      id: d.id, type: d.type, x: d.x, y: d.y,
      closed: d.closed, side: d.side === 'R2' ? 'R2' : 'R1',
      spin: d.spin || 0, mirror: !!d.mirror,
      slide: (typeof d.slide === 'number') ? d.slide : 0.5,
      ohm: (typeof d.ohm === 'number') ? d.ohm : 220,
      val: (typeof d.val === 'number') ? d.val : (d.type === 'capacitor' ? 4700 : 1),
      note: d.note, el: el
    };
    if (d.off) { p.off = true; el.classList.add('off'); }
    if (d.burnt) { p.burnt = true; el.classList.add('burnt'); }
    if (d.q && d.type === 'dff') ffQ[p.id] = true;
    // 头顶标注（电台 / 麦克风）也要跟着回来，否则撤销一次就丢了
    if (d.note) {
      const nt = document.createElement('span');
      nt.className = 'part-note';
      nt.textContent = d.note;
      el.appendChild(nt);
    }
    paintBands(p);
    paintValue(p);
    applySpin(p);
    placeEl(p, el);
    nodeLayer.appendChild(el);
    parts.push(p);
    // 读档回来的 id 是 p7、p12 这种，seq 必须跟上，否则新建元件会撞号、连线错乱
    const no = parseInt(String(d.id).slice(1), 10);
    if (isFinite(no) && no > seq) seq = no;
  });
  links = (linkData && linkData.__links) ? linkData.__links.slice() : [];
  selectedLink = -1;
  renderWires();
  evaluate();
}

document.getElementById('btnUndo').addEventListener('click', restore);
document.getElementById('btnClear').addEventListener('click', function () {
  if (!parts.length && !links.length) return;
  pushHistory();
  stopVoice();
  curSample = null;
  curSampleIdx = -1;
  questBadge.textContent = '自由实验';
  questText.textContent = '接通回路，看看会发生什么';
  clearBoard();
  lastLitCount = 0;
  lastShorted = false;
  lastOver = false;
  lastIssue = '';
  evaluate();
});

/* ============ 设计说明面板 ============ */
const spec = document.getElementById('specPanel');
const mask = document.getElementById('specMask');
function toggleSpec(open) {
  spec.classList.toggle('show', open);
  mask.classList.toggle('show', open);
}
document.getElementById('openSpec').addEventListener('click', function () { toggleSpec(true); });
document.getElementById('closeSpec').addEventListener('click', function () { toggleSpec(false); });
mask.addEventListener('click', function () { toggleSpec(false); });

