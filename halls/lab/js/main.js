
/* js/main.js */
﻿'use strict';

/* main.js: 初始化入口 */

/* ============ 初始化 ============ */
function init() {
  document.title = '电路实验室 · 电路积木 · build ' + BUILD;
  // 先量画布定缩放：后面所有预置坐标都按逻辑画布算，量晚了会摆错位置
  syncView(false);
  buildPalette();
  paintGrid();
  renderWires();

  document.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  // 朗读说明：正在读的时候再点一下就是停下
  btnSpeak.addEventListener('click', function () {
    if (speakBusy()) { stopVoice(); return; }
    if (curSample) {
      toast(curSample.text, false, true, 12000);
      playVoice(curSample.key, curSample.text);
      return;
    }
    toast('先从「示例电路」里选一个电路，再点这里就能听讲解');
  });

  /*
   * 窗口变了（转屏、拉窗口、手机地址栏收起）就重新量一次：缩放跟着变，
   * 已有元件按新旧逻辑画布的比例整体换算，位置关系不变，不会被裁到画面外。
   */
  window.addEventListener('resize', function () { syncView(true); });
  /*
   * 兜底：窗口失焦（拖到一半切走、鼠标在窗外松开）时 pointerup 收不到，
   * 拖拽状态和预览图一并清掉——预览图残留只有刷新才会消失，代价太大。
   */
  window.addEventListener('blur', function () {
    if (drag && drag.ghost) drag.ghost.remove();
    if (drag && drag.preview && drag.preview.parentNode) drag.preview.remove();
    drag = null;
  });
  window.addEventListener('orientationchange', function () {
    setTimeout(function () { syncView(true); }, 220);
  });

  // 阻止双指缩放
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });

  setTimeout(function () {
    // 首屏字体/地址栏落定之后画布尺寸可能又变了一点，进关卡前再量一次
    syncView(true);
    // 演示模式：地址栏末尾加 #demo，自动搭出一个已经通电的回路
    if (location.hash === '#demo') {
      const r = boardRect();
      const cy = Math.round((r.height / 2 - SIZE / 2) / GRID) * GRID;
      clearBoard();
      const b = spawn('battery', Math.round(r.width * 0.22), cy - 110);
      const l = spawn('bulb', Math.round(r.width * 0.60), cy - 110);
      const s = spawn('switch', Math.round(r.width * 0.41), cy + 100);
      links.push({ a: portKey(b, 'R'), b: portKey(l, 'L') });
      links.push({ a: portKey(l, 'R'), b: portKey(s, 'R') });
      links.push({ a: portKey(s, 'L'), b: portKey(b, 'L') });
      renderWires();
      evaluate();
      return;
    }

    // 不覆盖首屏加载期间已经添加的元件或选中的示例。
    if (!parts.length && !curSample) enterSandbox();
  }, 150);
}

init();

/* ---- 嵌入「好奇星球」壳时与父页面通信（独立打开时无副作用） ---- */
// Keep the draft separate from the three explicit save slots.
window.planet={
  voiceLabel(){return speakBusy()?'停一下':'听一听'},
  stop:stopVoice,
  read(){
    if(!curSample&&!speakBusy())return false
    btnSpeak.click()
    return true
  },
  state(){
    const {width,height}=boardRect()
    return {page:'lab',title:SAMPLES[curSampleIdx]?.name||'自由实验',sample:curSampleIdx,
      parts:snapshotParts(),links:links.slice(),width,height,layout:{...frame}}
  },
  open(s){
    syncView(true)
    if(s.parts?.length&&s.width&&s.height){
      // Reuse the editor's uniform scaling and move by its grid-aligned offset.
      // Scaling x and y separately distorts circuits on an orientation change.
      const layout=s.layout||{ox:0,oy:0}
      Object.assign(frame,layout)
      if(!frame.fit)frame.fit={x:0,y:0,w:s.width,h:s.height}
      syncView(false)
      const saved=s.parts.map(p=>({...p,x:p.x+frame.ox-layout.ox,y:p.y+frame.oy-layout.oy}))
      history.push(JSON.stringify([...saved,{__links:s.links}]))
      restore()
      const sample=SAMPLES[s.sample]
      if(sample){
        curSampleIdx=s.sample
        curSample={key:sample.voice||voiceKey('S',s.sample),text:sample.tip||sample.name}
        questBadge.textContent='示例 '+(s.sample+1)
        questText.textContent=sample.name+' · '+sample.text
      }
    }
    if(s.page==='examples')openLibPanel(true)
    if(s.page==='works')openSavePanel(true)
  }
}
document.getElementById('openSpec').hidden=true
document.getElementById('openSpec').style.display='none'
