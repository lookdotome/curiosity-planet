
/* js/levels.js */
'use strict';

/* levels.js: 关卡流程、样板面板与布局存档 */

/* ============ 自由实验与画布清理 ============ */
function enterSandbox() {
  stopVoice();
  curSample = null;
  curSampleIdx = -1;
  questBadge.textContent = '自由实验';
  questText.textContent = '接通回路，看看会发生什么';
  questEl.classList.remove('done');
  btnClear.disabled = false;
  btnClear.title = '清空画布';
  clearBoard();
  setFrame({}, isPortrait());
  history = [];
  lastLitCount = 0;
  lastShorted = false;
  lastOver = false;
  lastIssue = '';
  evaluate();
}

function clearBoard() {
  nodeLayer.innerHTML = '';
  parts = [];
  links = [];
  selectedLink = -1;
  curLib = null;              // 画布清了，「存布局」就没有对象了
  lastLight = {};             // 光照表是按元件 id 存的，清了画布就该一起清
  lastSound = {};
  simState.iL = {}; simState.vC = {}; simState.vL = {}; simState.iC = {};   // 储能状态同理
  for (const kb in bulbPow) delete bulbPow[kb];                            // 灯丝温度状态
  lcCross = 0; lastVSign = {};                    // 振荡计数按局清零
  ledBlink = 0; lastLedLit = {};                  // LED 闪烁边沿计数同样按局清零
  if (typeof scopePick !== "undefined") scopePick = null;  // 示波器探针选择按局清零
  burnLast = 0;
  Object.keys(burnTimer).forEach(function (k) { delete burnTimer[k]; });
  Object.keys(ibState).forEach(function (k) { delete ibState[k]; });
  Object.keys(ffQ).forEach(function (k) { delete ffQ[k]; });
  Object.keys(ffClk).forEach(function (k) { delete ffClk[k]; });
  Object.keys(cntVal).forEach(function (k) { delete cntVal[k]; });
  Object.keys(cntClk).forEach(function (k) { delete cntClk[k]; });
  icState.oa = {}; icState.oh = {}; icState.dlast = {};   // 二极管的线性化落点也一起清
  renderWires();
}

/* ============ 示例电路 ============ */
const libPanel = document.getElementById('libPanel');
const libMask = document.getElementById('libMask');
const libGrid = document.getElementById('libGrid');

function renderLibGrid() {
  if (!libGrid) return;
  let html = '';
  SAMPLES.forEach(function (sp, i) {
    html += '<button class="level-card' + (i === curSampleIdx ? ' cur' : '') + '" data-lib="' + i + '">' +
      '<span class="lv-no">' + (i + 1) + '</span>' +
      '<span class="lv-body"><span class="lv-name">' + sp.name + '</span>' +
      '<span class="lv-text">' + sp.text + '</span></span>' +
      '</button>';
  });
  libGrid.innerHTML = html;
  const cnt = document.getElementById('libCount');
  if (cnt) cnt.textContent = SAMPLES.length + ' 个电路';
}

function openLibPanel(open) {
  if (open) {
    renderLibGrid();
    for (let i = 0; i < SAMPLES.length; i++) {
      warmVoice(SAMPLES[i].voice || voiceKey('S', i));
    }
  }
  libPanel.classList.toggle('show', open);
  libMask.classList.toggle('show', open);
}

/*
 * 把样板摆到画布上。先切到"自由创作"关——样板和关卡判定是两回事，
 * 不切的话当前关的判定会在旁边闪来闪去（比如摆个双控灯正好把第 6 关过了）。
 */
/* ============ 手工布局存档 ============ */
/*
 * 用户拖好元件位置后点「存布局」，这份布局记在本机（localStorage），
 * 下次打开同一张电路自动还原。存的是**相对默认布局的偏移**，且按设计画布
 * 宽高归一化——换窗口大小、换设备都不会错位（默认布局本身跟着画布缩放，
 * 偏移跟着等比缩放）。横屏和竖屏各存一份，互不打架。
 * 还原时校验元件类型：数量或类型对不上（电路改版了）就静默放弃，
 * 退回默认布局，绝不会摆出张冠李戴的电路。
 */
const LAYOUT_LS = 'circuitLayouts_v1';
let curLib = null;            // 当前打开的样板/关卡：{ key, defaults }
function layoutStore() {
  try { return JSON.parse(localStorage.getItem(LAYOUT_LS) || '{}'); } catch (e) { return {}; }
}
function saveLayoutStore(o) {
  try { localStorage.setItem(LAYOUT_LS, JSON.stringify(o)); } catch (e) {}
}
function applySavedLayout(made) {
  if (!curLib) return;
  /* 我写进页面的官方布局（LAYOUT_FIX）优先于本机草稿 */
  const rec = (typeof LAYOUT_FIX !== 'undefined' && LAYOUT_FIX[curLib.key]) || layoutStore()[curLib.key];
  if (!rec || !rec.t || !rec.t.length) return;
  /* 关卡/样板 bump 了 layoutRev 时，丢掉旧存档坐标，避免盖掉新 preload */
  const needRev = curLib.layoutRev || 0;
  if (needRev && (rec.rev || 0) < needRev) {
    if (!(typeof LAYOUT_FIX !== 'undefined' && LAYOUT_FIX[curLib.key])) {
      const st = layoutStore();
      if (st[curLib.key]) { delete st[curLib.key]; saveLayoutStore(st); }
    }
    return;
  }
  /*
   * v2 记录的是画布上全部元件的绝对位置（含用户加的）；旧记录没有 v 字段，
   * 是相对默认布局的偏移，走老逻辑。
   * 前缀类型校验：预置部分对不上说明电路改版了，放弃还原，不会张冠李戴。
   */
  const n = Math.min(made.length, rec.t.length);
  for (let k = 0; k < n; k++) {
    if (rec.t[k] !== made[k].type) return;
  }
  const abs = rec.v === 2;
  made.forEach(function (p, k) {
    const sz = sizeOf(p);
    if (abs) {
      p.x = snap(clamp(frame.ox + rec.d[k][0] * frame.w, 6, boardRect().width - sz.w - 6));
      p.y = snap(clamp(frame.oy + rec.d[k][1] * frame.h, 6, boardRect().height - sz.h - 6));
    } else {
      p.x = snap(clamp(p.x + rec.d[k][0] * frame.w, 6, boardRect().width - sz.w - 6));
      p.y = snap(clamp(p.y + rec.d[k][1] * frame.h, 6, boardRect().height - sz.h - 6));
    }
    if (rec.s && rec.s[k] !== undefined) { p.spin = rec.s[k]; applySpin(p); }
    placeEl(p, p.el);
  });
  // 用户自己加的元件（预置里没有的）也照原样补建，参数一并还原
  if (abs && rec.t.length > made.length) {
    for (let k = made.length; k < rec.t.length; k++) {
      const o = (rec.o && rec.o[k]) || {};
      spawn(rec.t[k],
        frame.ox + rec.d[k][0] * frame.w, frame.oy + rec.d[k][1] * frame.h,
        { ohm: o.ohm, val: o.val, spin: rec.s[k], side: o.side, closed: o.closed,
          note: o.note, mirror: o.mirror });
    }
  }
}
const btnSaveLayout = document.getElementById('btnSaveLayout');
btnSaveLayout.addEventListener('click', function () {
  if (!curLib) { toast('先从「电路样板」或关卡里打开一个电路，再保存布局'); return; }
  if (!parts.length) { toast('画布上没有元件，没有保存'); return; }
  /*
   * v2：记录画布上**全部元件**（含用户自己加的、删减后的）在设计画布里的
   * 绝对位置和参数。还原时预置部分按类型前缀匹配套用位置，多出来的照原样
   * 补建——所以加个 0 Ω 占位电阻再保存，下次打开它还在。
   */
  const st = layoutStore();
  st[curLib.key] = {
    v: 2,
    rev: curLib.layoutRev || 0,
    t: parts.map(function (p) { return p.type; }),
    d: parts.map(function (p) {
      return [Math.round((p.x - frame.ox) / frame.w * 1000) / 1000,
              Math.round((p.y - frame.oy) / frame.h * 1000) / 1000];
    }),
    s: parts.map(function (p) { return p.spin || 0; }),
    o: parts.map(function (p) {
      const o = {};
      ['ohm', 'val', 'closed', 'side', 'note', 'mirror'].forEach(function (k2) {
        if (p[k2] !== undefined && p[k2] !== null && p[k2] !== '') o[k2] = p[k2];
      });
      return o;
    }),
    m: isPortrait() ? 'p' : 'l'
  };
  saveLayoutStore(st);
  toast('布局已保存，下次打开这张电路还是这样', false, true, 4000);
});
/*
 * 导出：把本机存的所有布局变成一段文本发给我，我把它写进页面数据里
 * （LAYOUT_FIX），从此所有设备打开都是这套布局——本机这份就只是草稿了。
 */
const btnExportLayout = document.getElementById('btnExportLayout');
btnExportLayout.addEventListener('click', function () {
  const st = layoutStore();
  if (!Object.keys(st).length) { toast('还没有保存过任何布局：先拖好元件再点「存布局」'); return; }
  const txt = JSON.stringify(st);
  /* 一次打包本机保存过的全部布局，不用一张一张导 */
  function ok() { toast('已复制 ' + Object.keys(st).length + ' 张电路的布局到剪贴板，发给我一次性固定', false, true, 8000); }
  function fallback() { window.prompt('全选复制这段文本，发给我固定到页面里', txt); }
  // 同时下载一个 json 文件：长文本走剪贴板可能被截断，文件最可靠
  try {
    const blob = new Blob([txt], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'circuit-layouts.json';
    a.click();
  } catch (e) {}
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(ok, fallback);
  } else fallback();
});

function loadSample(i) {
  const sp = SAMPLES[i];
  if (!sp) return;
  openLibPanel(false);
  stopVoice();
  clearBoard();
  curSampleIdx = i;
  questBadge.textContent = '示例 ' + (i + 1);
  questText.textContent = sp.name + ' · ' + sp.text;
  const portrait = isPortrait();
  setFrame(sp, portrait);
  const items = (portrait && sp.preloadP) ? sp.preloadP : sp.preload;
  const made = items.map(function (it) {
    const szK = sizeOf({ type: it.type });
    const fp = framePos(it.x, it.y, szK);
    return spawn(it.type, fp.x, fp.y,
      { ohm: it.ohm, val: it.val, spin: it.spin, side: it.side, closed: it.closed, note: it.note });
  });
  curLib = { key: 's' + i + (portrait ? ':p' : ':l'),
             layoutRev: sp.layoutRev || 0,
             defaults: made.map(function (p) { return { x: p.x, y: p.y }; }) };
  applySavedLayout(made);
  (sp.prelinks || []).forEach(function (L) {
    const a = made[L[0]], b = made[L[2]];
    if (a && b) links.push({ a: portKey(a, L[1]), b: portKey(b, L[3]) });
  });
  renderWires();
  history = [];
  lastIssue = '';
  evaluate();
  toast(sp.tip || sp.name, false, true, 12000);
  const vKey = sp.voice || voiceKey('S', i);
  curSample = { key: vKey, text: sp.tip || sp.name };
  playVoice(curSample.key, curSample.text);
}

libGrid.addEventListener('click', function (e) {
  const card = e.target.closest ? e.target.closest('.level-card') : null;
  if (!card || card.dataset.lib === undefined) return;
  loadSample(parseInt(card.dataset.lib, 10));
});
document.getElementById('btnLib').addEventListener('click', function () { openLibPanel(true); });
document.getElementById('btnCloseLib').addEventListener('click', function () { openLibPanel(false); });
libMask.addEventListener('click', function () { openLibPanel(false); });
questBadge.addEventListener('click', function () { openLibPanel(true); });
document.getElementById('tryCircuit').addEventListener('click', function () {
  if (!parts.length) loadSample(SAMPLES.findIndex(sp => sp.name === '开关控制灯泡'));
});

/*
 * 键盘快捷方式：L 开关示例电路列表，Esc 关掉浮层
 */
document.addEventListener('keydown', function (e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  const k = e.key.toLowerCase();

  if (k === 'escape') {
    if (libPanel.classList.contains('show')) { openLibPanel(false); e.preventDefault(); }
    else if (savePanel && savePanel.classList.contains('show')) { openSavePanel(false); e.preventDefault(); }
    else if (spec.classList.contains('show')) { toggleSpec(false); e.preventDefault(); }
    return;
  }
  if (k === 'l') {
    openLibPanel(!libPanel.classList.contains('show'));
    e.preventDefault();
  }
});

