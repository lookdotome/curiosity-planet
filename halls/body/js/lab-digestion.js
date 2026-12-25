// 实验室 3：食物大冒险 v4 —— 儿童科普绘本消化道与小肠绒毛底图 + 60fps 食物追踪与营养吸收动画
window.BODY_LAB_DIGESTION = (function () {
  const bgImg = new Image();
  let bgReady = false;
  bgImg.onload = () => { bgReady = true; };
  bgImg.src = './images/labs/lab-digestion-bg.webp';

  const STATIONS = [
    { name: '① 口腔咀嚼', u: 0.17, v: 0.30 },
    { name: '② 食道蠕动', u: 0.25, v: 0.45 },
    { name: '③ 胃酸搅拌', u: 0.31, v: 0.66 },
    { name: '④ 小肠吸收', u: 0.25, v: 0.84 },
    { name: '⑤ 大肠吸水', u: 0.35, v: 0.78 },
    { name: '⑥ 旅程终点', u: 0.27, v: 0.94 }
  ];

  const villiNutrients = Array.from({ length: 24 }, (_, i) => ({
    u: 0.56 + ((i * 0.037) % 0.30),
    phase: (i * 0.17) % 1
  }));

  const acidBubbles = Array.from({ length: 14 }, (_, i) => ({
    du: ((i * 13) % 11 - 5) * 0.006,
    phase: (i * 0.23) % 1,
    r: 2.2 + (i % 3) * 1.1
  }));

  function drawFoodSprite(ctx, foodId, x, y, size, chewFactor) {
    ctx.save();
    ctx.translate(x, y);
    const s = size * (1 - chewFactor * 0.28);
    ctx.shadowColor = 'rgba(255, 224, 130, 0.95)';
    ctx.shadowBlur = 14;
    if (chewFactor > 0.65) {
      const cols = { apple: '#fb923c', bread: '#facc15', milk: '#e0f2fe', chicken: '#f59e0b' };
      ctx.fillStyle = cols[foodId] || '#fde047';
      for (let i = 0; i < 5; i++) {
        const a = i * 1.25;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * s * 0.34, Math.sin(a) * s * 0.26, s * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (foodId === 'apple') {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.ellipse(s * 0.3, -s * 0.95, s * 0.38, s * 0.2, -0.4, 0, Math.PI * 2); ctx.fill();
    } else if (foodId === 'bread') {
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.roundRect(-s * 0.85, -s * 0.75, s * 1.7, s * 1.5, 5); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.roundRect(-s * 0.65, -s * 0.55, s * 1.3, s * 1.1, 3); ctx.fill();
    } else if (foodId === 'milk') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.roundRect(-s * 0.55, -s * 0.85, s * 1.1, s * 1.7, 5); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-s * 0.55, -s * 0.15, s * 1.1, s * 0.35);
    } else {
      ctx.fillStyle = '#ea580c';
      ctx.beginPath(); ctx.ellipse(-s * 0.15, 0, s * 0.75, s * 0.55, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.roundRect(s * 0.4, -s * 0.18, s * 0.6, s * 0.36, 4); ctx.fill();
    }
    ctx.restore();
  }

  function drawPill(ctx, text, x, y, accent) {
    ctx.save();
    ctx.font = '700 12px "PingFang SC","Microsoft YaHei",sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 20, ph = 24;
    ctx.fillStyle = 'rgba(26, 14, 22, 0.82)';
    ctx.strokeStyle = accent || 'rgba(255,255,255,0.24)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5ee';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawBackdrop(ctx, W, H) {
    ctx.fillStyle = '#1c1118';
    ctx.fillRect(0, 0, W, H);
    if (!bgReady) return { ox: 0, oy: 0, dw: W, dh: H };
    const iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
    const baseScale = Math.max(W / iw, H / ih);
    const dw = iw * baseScale, dh = ih * baseScale;
    const ox = (W - dw) / 2, oy = (H - dh) / 2;
    ctx.drawImage(bgImg, ox, oy, dw, dh);
    return { ox, oy, dw, dh };
  }

  function draw(ctx, W, H, dt, state) {
    const { digProgress, foodId, globalT } = state;
    const prog = Math.max(0, Math.min(1, digProgress > 1 ? digProgress / 100 : digProgress));
    const rect = drawBackdrop(ctx, W, H);
    const px = u => rect.ox + u * rect.dw;
    const py = v => rect.oy + v * rect.dh;

    // 1. 计算食物当前所在站点坐标
    const segF = prog * (STATIONS.length - 1);
    const idx = Math.min(STATIONS.length - 2, Math.floor(segF));
    const localT = segF - idx;
    const sA = STATIONS[idx], sB = STATIONS[idx + 1];
    const fu = sA.u + (sB.u - sA.u) * localT;
    const fv = sA.v + (sB.v - sA.v) * localT;
    const fx = px(fu), fy = py(fv);

    // 2. 发光消化轨迹线
    ctx.save();
    ctx.beginPath();
    STATIONS.forEach((s, i) => {
      if (i === 0) ctx.moveTo(px(s.u), py(s.v));
      else ctx.lineTo(px(s.u), py(s.v));
    });
    ctx.strokeStyle = 'rgba(255, 214, 130, 0.30)';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 6]);
    ctx.stroke();
    ctx.restore();

    // 3. 胃酸冒泡动画（当食物接近或位于胃部时更明显）
    const stomachBoost = Math.exp(-Math.pow((prog - 0.42) / 0.18, 2));
    for (const b of acidBubbles) {
      b.phase = (b.phase + dt * (0.45 + stomachBoost * 0.55)) % 1;
      const bx = px(0.31 + b.du);
      const by = py(0.70 - b.phase * 0.09);
      ctx.save();
      ctx.globalAlpha = Math.sin(b.phase * Math.PI) * (0.35 + stomachBoost * 0.65);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. 当前食物与脉冲高亮环
    const pulse = 1 + 0.18 * Math.sin(globalT * 6);
    ctx.save();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(fx, fy, 15 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    drawFoodSprite(ctx, foodId, fx, fy, 11, Math.min(1, prog * 2.4));

    // 5. 右侧小肠绒毛放大镜：金色营养微粒被绒毛吸收
    const absorbBoost = 0.45 + 0.55 * Math.exp(-Math.pow((prog - 0.62) / 0.22, 2));
    for (const n of villiNutrients) {
      n.phase = (n.phase + dt * 0.38 * absorbBoost) % 1;
      const nx = px(n.u + Math.sin(globalT * 2 + n.u * 20) * 0.008);
      const ny = py(0.24 + n.phase * 0.44);
      const alpha = Math.sin(n.phase * Math.PI) * absorbBoost;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.arc(nx, ny, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. 中文标注卡
    const activeStation = STATIONS[Math.min(STATIONS.length - 1, Math.round(segF))];
    drawPill(ctx, '当前站：' + activeStation.name, px(0.25), py(0.08), 'rgba(253,224,71,0.65)');
    drawPill(ctx, '小肠绒毛吸收放大镜', px(0.71), py(0.93), 'rgba(244,114,182,0.58)');
  }

  return { draw };
})();
