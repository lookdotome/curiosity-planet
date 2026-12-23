
/* js/state.js */
'use strict';

/* state.js: 运行时状态与 DOM 引用 */

/* ============ 状态 ============ */
let parts = [];        // { id, type, x, y, closed, el }
let links = [];        // { a: 'p1:L', b: 'p2:R' }
let seq = 0;
let history = [];      // 撤销栈，存快照
let drag = null;
let activeEl = null;
let lastDown = null;
let selectedLink = -1;   // 被点中、等待二次点击删除的连线下标
let curSample = null;    // 最近摆的示例 { key, text }：喇叭按钮重播它的讲解
let curSampleIdx = -1;   // 当前选中的示例电路索引（-1 表示自由实验）

/* ============ DOM ============ */
const board = document.getElementById('board');
const palette = document.getElementById('palette');

/*
 * 竖屏下元件盒是一条横向滚动的带子（grid-auto-flow: column + overflow-x: auto）。
 * 手指滑动靠 touch-action: pan-x 就能用，但鼠标滚轮只会发纵向 deltaY，
 * 横向容器压根不响应 —— 表现就是"底部元件划不动，后面几个永远够不着"。
 * 这里把纵向滚轮翻译成横向滚动；已经到头了就放行，别把页面滚动吃死。
 */
palette.addEventListener('wheel', function (e) {
  if (palette.scrollWidth <= palette.clientWidth + 1) return;   // 没溢出，不用管
  const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (!d) return;
  const max = palette.scrollWidth - palette.clientWidth;
  /*
   * 判据要拿"当前"位置比，不能拿"下一步"比：
   * 一步跨过终点时 next 会大于 max，按 next 判会直接返回，
   * 结果最后一截永远滚不到（卡在 1320 / 1494 这种地方）。到边了才放行。
   */
  if ((d < 0 && palette.scrollLeft <= 0) || (d > 0 && palette.scrollLeft >= max - 1)) return;
  e.preventDefault();
  palette.scrollLeft = Math.max(0, Math.min(max, palette.scrollLeft + d));
}, { passive: false });
const nodeLayer = document.getElementById('nodeLayer');
const wireLayer = document.getElementById('wireLayer');
const gridLayer = document.getElementById('gridLayer');
const hintEmpty = document.getElementById('hintEmpty');
const toastEl = document.getElementById('toast');
const btnClear = document.getElementById('btnClear');
const btnSpeak = document.getElementById('btnSpeak');
const questEl = document.getElementById('quest');
const questBadge = document.getElementById('questBadge');
const questText = document.getElementById('questText');

