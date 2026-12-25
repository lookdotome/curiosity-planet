// 实验室 4：闪电反射弧 v4 —— 双绘本底图（热茶杯/敲膝盖）+ 60fps 等离子神经电弧与 0.08s vs 0.35s 对比
window.BODY_LAB_REFLEX = (function () {
  const cupImg = new Image();
  const kneeImg = new Image();
  let cupReady = false, kneeReady = false;
  cupImg.onload = () => { cupReady = true; };
  kneeImg.onload = () => { kneeReady = true; };
  cupImg.src = './images/labs/lab-reflex-cup-bg.webp';
  kneeImg.src = './images/labs/lab-reflex-knee-bg.webp';

  function bezPt(p0, p1, p2, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
    };
  }

  function drawGuideArc(ctx, p0, p1, p2, color) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.restore();
  }

  function drawElectricPulse(ctx, p0, p1, p2, prog, color, glow) {
    if (prog <= 0 || prog >= 1) return;
    ctx.save();
    ctx.lineCap = 'round';
    const tailStart = Math.max(0, prog - 0.28);
    ctx.beginPath();
    for (let i = 0; i <= 18; i++) {
      const tt = tailStart + (prog - tailStart) * (i / 18);
      const pt = bezPt(p0, p1, p2, tt);
      if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = glow;
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    const head = bezPt(p0, p1, p2, prog);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(head.x, head.y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPill(ctx, text, x, y, accent, bg) {
    ctx.save();
    ctx.font = '700 12px "PingFang SC","Microsoft YaHei",sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 20, ph = 24;
    ctx.fillStyle = bg || 'rgba(14, 18, 38, 0.84)';
    ctx.strokeStyle = accent || 'rgba(255,255,255,0.24)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawBackdrop(ctx, W, H, isCup) {
    ctx.fillStyle = '#121629';
    ctx.fillRect(0, 0, W, H);
    const img = isCup ? cupImg : kneeImg;
    const ready = isCup ? cupReady : kneeReady;
    if (!ready) return { ox: 0, oy: 0, dw: W, dh: H };
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const baseScale = Math.max(W / iw, H / ih);
    const dw = iw * baseScale, dh = ih * baseScale;
    const ox = (W - dw) / 2, oy = (H - dh) / 2;
    ctx.drawImage(img, ox, oy, dw, dh);
    return { ox, oy, dw, dh };
  }

  function draw(ctx, W, H, dt, state) {
    const { reflexScene, reflexT, globalT } = state;
    const isCup = reflexScene !== 'knee';
    const rect = drawBackdrop(ctx, W, H, isCup);
    const px = u => rect.ox + u * rect.dw;
    const py = v => rect.oy + v * rect.dh;

    // 关键节点坐标（针对两张 16:9 绘本底图精确校准）
    const stim = isCup ? { x: px(0.22), y: py(0.58) } : { x: px(0.23), y: py(0.64) };
    const spine = isCup ? { x: px(0.70), y: py(0.64) } : { x: px(0.72), y: py(0.64) };
    const brain = isCup ? { x: px(0.81), y: py(0.25) } : { x: px(0.83), y: py(0.25) };

    const midSens = { x: px(0.46), y: py(0.38) };
    const midMotor = { x: px(0.46), y: py(0.80) };
    const midBrain = { x: px(0.62), y: py(0.34) };

    // 1. 静态虚线神经引导路径
    drawGuideArc(ctx, stim, midSens, spine, 'rgba(56, 189, 248, 0.38)');
    drawGuideArc(ctx, spine, midMotor, stim, 'rgba(251, 191, 36, 0.38)');
    drawGuideArc(ctx, spine, midBrain, brain, 'rgba(232, 121, 249, 0.34)');

    // 2. 触发刺激光波
    if (reflexT > 0.01 && reflexT < 0.35) {
      const k = reflexT / 0.35;
      ctx.save();
      ctx.strokeStyle = isCup ? `rgba(251, 113, 133, ${1 - k})` : `rgba(56, 189, 248, ${1 - k})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(stim.x, stim.y, 12 + k * 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. 三段等离子电弧：传入(0.02..0.34) -> 脊髓闪电传出(0.34..0.62) & 传向大脑(0.34..0.88)
    const sensP = (reflexT - 0.02) / 0.32;
    const motorP = (reflexT - 0.34) / 0.28;
    const brainP = (reflexT - 0.34) / 0.54;

    drawElectricPulse(ctx, stim, midSens, spine, sensP, '#38bdf8', 'rgba(56,189,248,0.88)');
    drawElectricPulse(ctx, spine, midMotor, stim, motorP, '#fbbf24', 'rgba(251,191,36,0.92)');
    drawElectricPulse(ctx, spine, midBrain, brain, brainP, '#e879f9', 'rgba(232,121,249,0.85)');

    // 4. 脊髓与大脑激活发光脉冲
    if (reflexT >= 0.32 && reflexT <= 0.72) {
      const a = Math.sin(((reflexT - 0.32) / 0.40) * Math.PI);
      const sg = ctx.createRadialGradient(spine.x, spine.y, 4, spine.x, spine.y, 64);
      sg.addColorStop(0, `rgba(251, 191, 36, ${0.55 * a})`);
      sg.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(spine.x, spine.y, 64, 0, Math.PI * 2); ctx.fill();
    }
    if (reflexT >= 0.80) {
      const a = Math.min(1, (reflexT - 0.80) / 0.15) * (0.65 + 0.35 * Math.sin(globalT * 8));
      const bg = ctx.createRadialGradient(brain.x, brain.y, 8, brain.x, brain.y, 76);
      bg.addColorStop(0, `rgba(232, 121, 249, ${0.45 * a})`);
      bg.addColorStop(1, 'rgba(232, 121, 249, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(brain.x, brain.y, 76, 0, Math.PI * 2); ctx.fill();
    }

    // 5. 中文标注与速度对比徽章
    drawPill(ctx, '大脑（思考中枢）', brain.x, py(0.08), 'rgba(232,121,249,0.6)');
    drawPill(ctx, '脊髓（快捷中枢）', spine.x, py(0.92), 'rgba(251,191,36,0.6)');
    drawPill(ctx, isCup ? '烫茶杯与指尖' : '膝盖与反射锤', px(0.18), py(0.92), 'rgba(56,189,248,0.6)');

    if (reflexT >= 0.52) {
      drawPill(ctx, isCup ? '0.08 秒 脊髓闪电缩手！' : '0.08 秒 脊髓闪电弹腿！', px(0.45), py(0.84), '#fbbf24', 'rgba(120, 53, 15, 0.88)');
    }
    if (reflexT >= 0.84) {
      drawPill(ctx, isCup ? '0.35 秒 大脑才觉得烫！' : '0.35 秒 大脑才察觉被敲！', px(0.45), py(0.14), '#e879f9', 'rgba(88, 28, 135, 0.88)');
    }
  }

  return { draw };
})();
