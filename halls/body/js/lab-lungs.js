// 实验室 2：深呼吸小风箱 v4 —— 儿童科普绘本胸腔与肺泡底图 + 60fps Retina 2x 气体交换粒子层
window.BODY_LAB_LUNGS = (function () {
  const bgImg = new Image();
  let bgReady = false;
  bgImg.onload = () => { bgReady = true; };
  bgImg.src = './images/labs/lab-lungs-bg.webp';

  const airMotes = Array.from({ length: 34 }, (_, i) => ({
    t: i / 34,
    branch: i % 2,
    offset: ((i * 7) % 9 - 4) * 1.4,
    r: 2.6 + (i % 3) * 0.9
  }));

  const capRBCs = Array.from({ length: 12 }, (_, i) => ({ t: i / 12 }));
  const gasDiff = Array.from({ length: 16 }, (_, i) => ({
    type: i < 9 ? 'o2' : 'co2',
    phase: (i * 0.19) % 1,
    ang: -1.1 + (i % 8) * 0.36
  }));

  function drawPill(ctx, text, x, y, accent) {
    ctx.save();
    ctx.font = '700 12px "PingFang SC","Microsoft YaHei",sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 20, ph = 24;
    ctx.fillStyle = 'rgba(10, 22, 30, 0.80)';
    ctx.strokeStyle = accent || 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#eefaff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawBackdrop(ctx, W, H, scale) {
    ctx.fillStyle = '#0e1b24';
    ctx.fillRect(0, 0, W, H);
    if (!bgReady) return { ox: 0, oy: 0, dw: W, dh: H };
    const iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
    const baseScale = Math.max(W / iw, H / ih);
    const dw = iw * baseScale * scale;
    const dh = ih * baseScale * scale;
    const ox = (W - dw) / 2;
    const oy = (H - dh) / 2;
    ctx.drawImage(bgImg, ox, oy, dw, dh);
    return { ox, oy, dw, dh };
  }

  function draw(ctx, W, H, dt, state) {
    const { lungFill, inhaling, globalT } = state;

    // 1. 绘本底图随肺部充气微微舒张
    const rect = drawBackdrop(ctx, W, H, 1 + lungFill * 0.015);
    const px = u => rect.ox + u * rect.dw;
    const py = v => rect.oy + v * rect.dh;

    // 2. 双肺充气柔光 & 膈肌起伏指示光带
    const lungGlow = ctx.createRadialGradient(px(0.26), py(0.62), 12, px(0.26), py(0.62), rect.dw * 0.19);
    lungGlow.addColorStop(0, inhaling
      ? `rgba(56, 224, 248, ${0.08 + lungFill * 0.22})`
      : `rgba(251, 191, 36, ${0.06 + (1 - lungFill) * 0.16})`);
    lungGlow.addColorStop(1, 'rgba(56, 224, 248, 0)');
    ctx.fillStyle = lungGlow;
    ctx.beginPath();
    ctx.arc(px(0.26), py(0.62), rect.dw * 0.19, 0, Math.PI * 2);
    ctx.fill();

    // 3. 鼻腔 -> 气管 -> 左右支气管 气流粒子
    const dir = inhaling ? 1 : -1;
    for (const m of airMotes) {
      m.t = (m.t + dt * 0.36 * dir + 1) % 1;
      let mx, my;
      if (m.t < 0.28) {
        const k = m.t / 0.28;
        mx = px(0.11 + k * 0.14);
        my = py(0.12 + k * 0.18);
      } else if (m.t < 0.58) {
        const k = (m.t - 0.28) / 0.30;
        mx = px(0.25) + m.offset * 0.7;
        my = py(0.30 + k * 0.24);
      } else {
        const k = (m.t - 0.58) / 0.42;
        const targetX = m.branch === 0 ? 0.17 : 0.34;
        mx = px(0.25 + (targetX - 0.25) * k) + m.offset;
        my = py(0.54 + k * 0.20);
      }
      ctx.save();
      ctx.fillStyle = inhaling ? 'rgba(94, 242, 255, 0.92)' : 'rgba(253, 200, 96, 0.88)';
      ctx.shadowColor = inhaling ? '#22d3ee' : '#f59e0b';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. 右侧玻璃放大镜内的肺泡气体交换（O2 入血 / CO2 呼出 + 毛细血管红细胞变色）
    const cx = px(0.75), cy = py(0.49), rad = Math.min(rect.dw * 0.16, rect.dh * 0.32);

    // 绕肺泡毛细血管奔流的红细胞（蓝 -> 红）
    for (const c of capRBCs) {
      c.t = (c.t + dt * 0.16) % 1;
      const a = -Math.PI * 0.82 + c.t * Math.PI * 1.64;
      const rx = cx + Math.cos(a) * rad * 0.92;
      const ry = cy + Math.sin(a) * rad * 0.92;
      const oxy = c.t;
      const cr = Math.round(70 + oxy * 185);
      const cg = Math.round(135 - oxy * 70);
      const cb = Math.round(240 - oxy * 175);
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.shadowColor = oxy > 0.5 ? 'rgba(255,95,95,0.8)' : 'rgba(80,170,255,0.8)';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.2, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 跨膜气体分子动画
    for (const g of gasDiff) {
      g.phase = (g.phase + dt * 0.42) % 1;
      const isO2 = g.type === 'o2';
      const dist = isO2 ? (0.28 + g.phase * 0.62) : (0.90 - g.phase * 0.62);
      const gx = cx + Math.cos(g.ang + Math.sin(globalT) * 0.1) * rad * dist;
      const gy = cy + Math.sin(g.ang + Math.cos(globalT) * 0.1) * rad * dist;
      const alpha = Math.sin(g.phase * Math.PI);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = isO2 ? '#67e8f9' : '#fcd34d';
      ctx.shadowColor = isO2 ? '#06b6d4' : '#f59e0b';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(gx, gy, isO2 ? 3.8 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. 中文标注卡
    drawPill(ctx, inhaling ? '吸气：O₂ 涌入肺泡' : '呼气：CO₂ 排出体外', px(0.25), py(0.92), inhaling ? 'rgba(34,211,238,0.65)' : 'rgba(251,191,36,0.65)');
    drawPill(ctx, '肺泡气体交换放大镜', px(0.75), py(0.93), 'rgba(103,232,249,0.55)');
  }

  return { draw };
})();
