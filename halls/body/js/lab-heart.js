// 实验室 1：心跳小马达 v4 —— 儿童科普绘本解剖底图 + 60fps Retina 2x 血细胞双循环 + 实时心电图
window.BODY_LAB_HEART = (function () {
  const bgImg = new Image();
  let bgReady = false;
  bgImg.onload = () => { bgReady = true; };
  bgImg.src = './images/labs/lab-heart-bg.webp';

  // 84 个 3D 双凹红细胞，沿绘本底图校准的肺循环与体循环血管奔流
  const rbcs = Array.from({ length: 84 }, (_, i) => ({
    loop: i % 4, // 0: 肺动脉(蓝), 1: 肺静脉(红), 2: 主动脉体循环(红), 3: 腔静脉回心(蓝)
    t: (i / 84 + (i % 7) * 0.037) % 1,
    lane: ((i * 19) % 9 - 4) * 1.1,
    r: 3.8 + (i % 3) * 0.85
  }));

  const ecgLen = 150;
  const ecgBuf = new Float32Array(ecgLen);
  let ecgAcc = 0;

  function ecgSample(p) {
    let v = 0;
    v += 0.18 * Math.exp(-Math.pow((p - 0.12) / 0.032, 2));
    v -= 0.15 * Math.exp(-Math.pow((p - 0.22) / 0.012, 2));
    v += 1.00 * Math.exp(-Math.pow((p - 0.255) / 0.014, 2));
    v -= 0.30 * Math.exp(-Math.pow((p - 0.29) / 0.015, 2));
    v += 0.34 * Math.exp(-Math.pow((p - 0.46) / 0.055, 2));
    return v;
  }

  function cubicPt(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const tt = t * t, uu = u * u;
    const x = uu * u * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + tt * t * p3.x;
    const y = uu * u * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + tt * t * p3.y;
    const dx = 3 * uu * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * tt * (p3.x - p2.x);
    const dy = 3 * uu * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * tt * (p3.y - p2.y);
    const len = Math.hypot(dx, dy) || 1;
    return { x, y, ang: Math.atan2(dy, dx), nx: -dy / len, ny: dx / len };
  }

  function drawRBC(ctx, x, y, r, ang, oxy) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    const cr = Math.round(72 + oxy * 183);
    const cg = Math.round(138 - oxy * 76);
    const cb = Math.round(245 - oxy * 180);
    ctx.shadowColor = oxy > 0.5 ? 'rgba(255,95,95,0.7)' : 'rgba(90,175,255,0.7)';
    ctx.shadowBlur = 7;
    ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.28, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, -r * 0.2, r * 0.45, r * 0.22, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPill(ctx, text, x, y, accent) {
    ctx.save();
    ctx.font = '700 12px "PingFang SC","Microsoft YaHei",sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 20, ph = 24;
    ctx.fillStyle = 'rgba(18, 12, 28, 0.78)';
    ctx.strokeStyle = accent || 'rgba(255,255,255,0.22)';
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

  function drawBackdrop(ctx, W, H, scale) {
    ctx.fillStyle = '#150e1f';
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
    const { bpm, beatPhase } = state;
    const beatPulse = Math.exp(-Math.pow((beatPhase - 0.16) / 0.08, 2))
      + 0.42 * Math.exp(-Math.pow((beatPhase - 0.40) / 0.09, 2));

    // 1. 绘制绘本解剖底图（随心跳微微搏动）
    const rect = drawBackdrop(ctx, W, H, 1 + beatPulse * 0.012);
    const px = u => rect.ox + u * rect.dw;
    const py = v => rect.oy + v * rect.dh;

    // 2. 心脏跳动柔光脉冲
    const hGlow = ctx.createRadialGradient(px(0.49), py(0.56), 10, px(0.49), py(0.56), rect.dw * 0.19);
    hGlow.addColorStop(0, `rgba(255, 110, 100, ${0.10 + beatPulse * 0.22})`);
    hGlow.addColorStop(1, 'rgba(255, 90, 90, 0)');
    ctx.fillStyle = hGlow;
    ctx.beginPath();
    ctx.arc(px(0.49), py(0.56), rect.dw * 0.19, 0, Math.PI * 2);
    ctx.fill();

    // 3. 校准到绘本血管位置的四条循环路径
    const paths = [
      // 0: 肺动脉（心 -> 左肺，蓝色缺氧血）
      [
        { x: px(0.42), y: py(0.32) },
        { x: px(0.31), y: py(0.24) },
        { x: px(0.22), y: py(0.30) },
        { x: px(0.14), y: py(0.42) }
      ],
      // 1: 肺静脉（左肺 -> 心，鲜红富氧血）
      [
        { x: px(0.15), y: py(0.54) },
        { x: px(0.24), y: py(0.55) },
        { x: px(0.33), y: py(0.50) },
        { x: px(0.42), y: py(0.50) }
      ],
      // 2: 主动脉体循环（心 -> 右侧毛细血管，鲜红富氧血）
      [
        { x: px(0.50), y: py(0.16) },
        { x: px(0.62), y: py(0.18) },
        { x: px(0.71), y: py(0.30) },
        { x: px(0.83), y: py(0.44) }
      ],
      // 3: 腔静脉回流（右侧毛细血管 -> 心，蓝色缺氧血）
      [
        { x: px(0.82), y: py(0.62) },
        { x: px(0.71), y: py(0.68) },
        { x: px(0.62), y: py(0.62) },
        { x: px(0.54), y: py(0.52) }
      ]
    ];

    const speed = (bpm / 72) * (0.24 + beatPulse * 0.22);
    for (const rbc of rbcs) {
      rbc.t = (rbc.t + dt * speed) % 1;
      const p = paths[rbc.loop];
      const pt = cubicPt(p[0], p[1], p[2], p[3], rbc.t);
      const oxy = rbc.loop === 1 || rbc.loop === 2
        ? (rbc.loop === 2 ? Math.max(0.2, 1 - rbc.t * 0.55) : Math.min(1, 0.35 + rbc.t * 0.65))
        : (rbc.loop === 0 ? Math.max(0.05, 0.25 - rbc.t * 0.2) : 0.12);
      drawRBC(ctx, pt.x + pt.nx * rbc.lane, pt.y + pt.ny * rbc.lane, rbc.r, pt.ang, oxy);
    }

    // 4. 更新并绘制左下角透明玻璃实时心电图（不遮挡心脏与肺）
    ecgAcc += dt * 42;
    while (ecgAcc >= 1) {
      ecgAcc -= 1;
      ecgBuf.copyWithin(0, 1);
      ecgBuf[ecgLen - 1] = ecgSample(beatPhase);
    }
    const ex = 14, ey = H - 62, ew = Math.min(230, W * 0.34), eh = 48;
    ctx.save();
    ctx.fillStyle = 'rgba(12, 10, 22, 0.78)';
    ctx.strokeStyle = 'rgba(64, 224, 198, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(ex, ey, ew, eh, 10);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 10px "PingFang SC",sans-serif';
    ctx.fillStyle = '#5eead4';
    ctx.fillText('实时心电图 ECG', ex + 10, ey + 14);

    ctx.beginPath();
    const baseLine = ey + eh * 0.68;
    for (let i = 0; i < ecgLen; i++) {
      const gx = ex + 8 + (i / (ecgLen - 1)) * (ew - 16);
      const gy = baseLine - ecgBuf[i] * 22;
      if (i === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
    }
    ctx.strokeStyle = '#38f2cf';
    ctx.shadowColor = '#2dd4bf';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    // 5. 清晰中文标注卡
    drawPill(ctx, '肺部 · 充入氧气', px(0.14), py(0.11), 'rgba(244,114,182,0.55)');
    drawPill(ctx, '四腔室心脏', px(0.49), py(0.93), 'rgba(248,113,113,0.6)');
    drawPill(ctx, '全身毛细血管 · 送出氧气', px(0.82), py(0.11), 'rgba(251,191,36,0.55)');
  }

  return { draw };
})();
