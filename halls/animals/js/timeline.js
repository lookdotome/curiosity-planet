/* 生命馆第一期：38 亿年生命演化长河（7 大时代绘本动画版 + 活化石精装插画） */
(function () {
  "use strict";

  // ====== 0. 绘本级 Canvas 2D 公共工具 ======
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function safeR(r) {
    return Math.max(0.5, Number.isFinite(r) ? r : 0.5);
  }
  function makeRng(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function setupHiDPI(canvas, lw, lh) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const pw = Math.max(1, Math.round(lw * dpr));
    const ph = Math.max(1, Math.round(lh * dpr));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }
  function drawSunGlow(ctx, x, y, rCore, rGlow, coreColor, midColor, outerColor) {
    try {
      ctx.save();
      const rg = ctx.createRadialGradient(x, y, safeR(rCore * 0.25), x, y, safeR(rGlow));
      rg.addColorStop(0, coreColor);
      rg.addColorStop(0.45, midColor);
      rg.addColorStop(1, outerColor);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, safeR(rGlow), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(x, y, safeR(rCore), 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }
  function drawSoftCloud(ctx, x, y, scale, fill, alpha) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha == null ? 0.78 : alpha;
      ctx.fillStyle = fill || "#fff8ea";
      ctx.beginPath();
      ctx.arc(-26, 4, 15, 0, Math.PI * 2);
      ctx.arc(-8, -4, 20, 0, Math.PI * 2);
      ctx.arc(14, -1, 17, 0, Math.PI * 2);
      ctx.arc(30, 5, 13, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }
  function drawVignette(ctx, w, h, strength) {
    try {
      ctx.save();
      const g = ctx.createRadialGradient(w * 0.5, h * 0.48, safeR(w * 0.28), w * 0.5, h * 0.5, safeR(w * 0.68));
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(10,20,18," + (strength == null ? 0.22 : strength) + ")");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } finally {
      ctx.restore();
    }
  }
  function drawCausticBeams(ctx, w, topY, botY, t, count, colorRgb, maxAlpha) {
    try {
      ctx.save();
      for (let i = 0; i < count; i++) {
        const baseX = (w / (count + 0.6)) * (i + 0.45) + Math.sin(t * 0.55 + i * 1.4) * 14;
        const topW = 14 + (i % 3) * 8;
        const botW = topW * 2.6 + Math.sin(t * 0.8 + i) * 6;
        const slant = 28 + Math.sin(t * 0.4 + i * 0.9) * 10;
        const a = (maxAlpha || 0.14) * (0.65 + 0.35 * Math.sin(t * 1.1 + i * 1.7));
        const g = ctx.createLinearGradient(baseX, topY, baseX + slant, botY);
        g.addColorStop(0, "rgba(" + colorRgb + "," + a.toFixed(3) + ")");
        g.addColorStop(0.6, "rgba(" + colorRgb + "," + (a * 0.42).toFixed(3) + ")");
        g.addColorStop(1, "rgba(" + colorRgb + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(baseX - topW * 0.5, topY);
        ctx.lineTo(baseX + topW * 0.5, topY);
        ctx.lineTo(baseX + slant + botW * 0.5, botY);
        ctx.lineTo(baseX + slant - botW * 0.5, botY);
        ctx.closePath();
        ctx.fill();
      }
    } finally {
      ctx.restore();
    }
  }


  // ====== 1. 太古宙（38 亿年前 · 生命诞生） ======
  const originRng = makeRng(38001);
  const originBubbles = Array.from({ length: 28 }, function () {
    return {
      x: 70 + originRng() * 340,
      y: 170 + originRng() * 130,
      r: 1.4 + originRng() * 3.1,
      sp: 12 + originRng() * 18,
      wob: originRng() * Math.PI * 2
    };
  });
  const originEmbers = Array.from({ length: 22 }, function () {
    return {
      x: 118 + (originRng() - 0.5) * 26,
      phase: originRng(),
      sp: 0.16 + originRng() * 0.2,
      drift: (originRng() - 0.3) * 48,
      r: 1.2 + originRng() * 2.1
    };
  });
  const originMicrobes = [
    { x: 105, y: 215, r: 10, kind: "ring", ph: 0.3 },
    { x: 258, y: 196, r: 7.5, kind: "chain", ph: 1.7 },
    { x: 392, y: 218, r: 11, kind: "oval", ph: 2.8 },
    { x: 185, y: 235, r: 6.5, kind: "ring", ph: 4.1 },
    { x: 468, y: 198, r: 8.5, kind: "chain", ph: 5.2 }
  ];

  function drawOriginEra(ctx, w, h, t) {
    const seaY = 152;
    try {
      ctx.save();
      // 1) Primordial amber-rose sky
      const sky = ctx.createLinearGradient(0, 0, 0, seaY);
      sky.addColorStop(0, "#b86858");
      sky.addColorStop(0.45, "#df9a70");
      sky.addColorStop(0.82, "#f3c992");
      sky.addColorStop(1, "#f7deb0");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, seaY + 4);

      // Hazy large primordial sun
      drawSunGlow(ctx, 438, 66, 26, 98, "rgba(255,244,205,0.95)", "rgba(255,212,148,0.42)", "rgba(255,180,120,0)");

      // Drifting volcanic ash clouds
      const ashShift1 = ((t * 6) % (w + 160)) - 80;
      const ashShift2 = ((t * 4 + 280) % (w + 180)) - 90;
      drawSoftCloud(ctx, ashShift1, 44, 1.05, "#87534a", 0.34);
      drawSoftCloud(ctx, ashShift2, 76, 1.3, "#9c6252", 0.28);
      drawSoftCloud(ctx, 210 + Math.sin(t * 0.2) * 14, 52, 0.9, "#6d4542", 0.32);

      // Distant volcanic islets
      ctx.fillStyle = "#8a5c53";
      ctx.beginPath();
      ctx.moveTo(260, seaY);
      ctx.lineTo(295, 130);
      ctx.lineTo(318, 138);
      ctx.lineTo(342, 124);
      ctx.lineTo(385, seaY);
      ctx.closePath();
      ctx.fill();

      // Rising volcanic ash plume behind main volcano
      for (let i = 0; i < 6; i++) {
        const p = ((t * 0.14 + i / 6) % 1);
        const px = 118 + p * 74 + Math.sin(t * 1.2 + i) * 7;
        const py = 64 - p * 56;
        const pr = safeR(11 + p * 26);
        ctx.fillStyle = "rgba(88, 56, 52, " + ((1 - p) * 0.38).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Main craggy volcanic island (positioned so top-left badge stays clear)
      const vGrad = ctx.createLinearGradient(55, 64, 185, seaY);
      vGrad.addColorStop(0, "#4a2b28");
      vGrad.addColorStop(0.55, "#613a33");
      vGrad.addColorStop(1, "#3b2321");
      ctx.fillStyle = vGrad;
      ctx.beginPath();
      ctx.moveTo(28, seaY);
      ctx.lineTo(68, 118);
      ctx.lineTo(84, 108);
      ctx.lineTo(106, 68);
      ctx.lineTo(118, 72);
      ctx.lineTo(130, 66);
      ctx.lineTo(156, 110);
      ctx.lineTo(178, 122);
      ctx.lineTo(216, seaY);
      ctx.closePath();
      ctx.fill();

      // Lit right ridge of volcano
      ctx.fillStyle = "rgba(235, 162, 110, 0.24)";
      ctx.beginPath();
      ctx.moveTo(130, 66);
      ctx.lineTo(156, 110);
      ctx.lineTo(178, 122);
      ctx.lineTo(216, seaY);
      ctx.lineTo(152, seaY);
      ctx.lineTo(124, 92);
      ctx.closePath();
      ctx.fill();

      // Glowing crater & magma fissures
      const pulse = 0.78 + 0.22 * Math.sin(t * 3.4);
      const craterG = ctx.createRadialGradient(118, 70, 2, 118, 70, 26);
      craterG.addColorStop(0, "rgba(255, 215, 110, " + (0.9 * pulse).toFixed(3) + ")");
      craterG.addColorStop(0.45, "rgba(242, 106, 46, " + (0.55 * pulse).toFixed(3) + ")");
      craterG.addColorStop(1, "rgba(242, 106, 46, 0)");
      ctx.fillStyle = craterG;
      ctx.beginPath();
      ctx.arc(118, 70, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 146, 56, " + (0.85 * pulse).toFixed(3) + ")";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(116, 72);
      ctx.quadraticCurveTo(106, 98, 92, 124);
      ctx.moveTo(122, 72);
      ctx.quadraticCurveTo(132, 95, 142, 118);
      ctx.lineTo(150, 138);
      ctx.stroke();

      // Rising glowing embers
      for (let i = 0; i < originEmbers.length; i++) {
        const em = originEmbers[i];
        const p = (em.phase + t * em.sp) % 1;
        const ex = em.x + em.drift * p + Math.sin(t * 3 + i) * 4;
        const ey = 68 - p * 62;
        ctx.fillStyle = "rgba(255, 198, 92, " + ((1 - p) * 0.9).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(ex, ey, safeR(em.r * (1 - p * 0.5)), 0, Math.PI * 2);
        ctx.fill();
      }

      // 2) Primordial deep teal ocean
      const sea = ctx.createLinearGradient(0, seaY, 0, h);
      sea.addColorStop(0, "#1c6b69");
      sea.addColorStop(0.28, "#124c4f");
      sea.addColorStop(0.75, "#0b3238");
      sea.addColorStop(1, "#072026");
      ctx.fillStyle = sea;
      ctx.fillRect(0, seaY, w, h - seaY);

      // Sun shimmer & surface waves
      ctx.fillStyle = "rgba(255, 226, 166, 0.25)";
      for (let i = 0; i < 6; i++) {
        const wy = seaY + 3 + i * 5;
        const ww = 68 - i * 8 + Math.sin(t * 2 + i) * 8;
        ctx.fillRect(438 - ww * 0.5, wy, ww, 2);
      }
      ctx.strokeStyle = "rgba(155, 232, 214, 0.36)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 14) {
        const y = seaY + Math.sin(x * 0.035 + t * 1.6) * 2.5;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Underwater caustic light shafts
      drawCausticBeams(ctx, w, seaY, h, t, 5, "178, 240, 220", 0.13);

      // Hydrothermal vent chimney on right floor
      ctx.fillStyle = "#182d32";
      ctx.beginPath();
      ctx.moveTo(458, h);
      ctx.lineTo(476, 250);
      ctx.lineTo(496, 250);
      ctx.lineTo(514, h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255, 134, 62, " + (0.45 + 0.25 * Math.sin(t * 4)).toFixed(3) + ")";
      ctx.beginPath();
      ctx.ellipse(486, 252, 9, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        const p = (t * 0.25 + i / 5) % 1;
        const vx = 486 + Math.sin(t * 2 + i * 1.3) * 8;
        const vy = 248 - p * 75;
        ctx.fillStyle = "rgba(116, 178, 176, " + ((1 - p) * 0.22).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(vx, vy, safeR(6 + p * 16), 0, Math.PI * 2);
        ctx.fill();
      }

      // 3) Layered rocky stromatolite domes
      const domes = [
        { cx: 92, cy: 312, rx: 68, ry: 44, c1: "#3e7d67", c2: "#1f4d44" },
        { cx: 204, cy: 314, rx: 78, ry: 52, c1: "#4f9475", c2: "#22574b" },
        { cx: 320, cy: 316, rx: 66, ry: 40, c1: "#3b7a64", c2: "#1b453e" },
        { cx: 404, cy: 320, rx: 52, ry: 30, c1: "#2f6655", c2: "#173b36" }
      ];
      for (let i = 0; i < domes.length; i++) {
        const d = domes[i];
        const dg = ctx.createRadialGradient(d.cx - d.rx * 0.2, d.cy - d.ry * 0.65, 6, d.cx, d.cy, safeR(d.rx));
        dg.addColorStop(0, d.c1);
        dg.addColorStop(1, d.c2);
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.ellipse(d.cx, d.cy, safeR(d.rx), safeR(d.ry), 0, Math.PI, 0);
        ctx.lineTo(d.cx + d.rx, h);
        ctx.lineTo(d.cx - d.rx, h);
        ctx.closePath();
        ctx.fill();

        // Sedimentary banding lines on stromatolites
        ctx.strokeStyle = "rgba(182, 236, 198, 0.26)";
        ctx.lineWidth = 1.6;
        for (let b = 1; b <= 3; b++) {
          ctx.beginPath();
          ctx.ellipse(d.cx, d.cy + b * 4, safeR(d.rx * (1 - b * 0.14)), safeR(d.ry * (1 - b * 0.16)), 0, Math.PI * 1.08, -Math.PI * 0.08);
          ctx.stroke();
        }
        // Highlight biofilm rim
        ctx.strokeStyle = "rgba(176, 242, 186, 0.48)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(d.cx, d.cy, safeR(d.rx * 0.94), safeR(d.ry * 0.94), 0, Math.PI * 1.18, -Math.PI * 0.18);
        ctx.stroke();
      }

      // 4) Rising oxygen bubbles from stromatolites
      for (let i = 0; i < originBubbles.length; i++) {
        const b = originBubbles[i];
        const span = 148;
        const by = 300 - ((300 - b.y + t * b.sp) % span);
        if (by < seaY + 5) continue;
        const bx = b.x + Math.sin(t * 2.2 + b.wob) * 4.5;
        const alpha = clamp((by - seaY) / 36, 0, 1) * 0.78;
        ctx.fillStyle = "rgba(188, 250, 224, " + (alpha * 0.35).toFixed(3) + ")";
        ctx.strokeStyle = "rgba(218, 255, 238, " + alpha.toFixed(3) + ")";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(bx, by, safeR(b.r), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255," + (alpha * 0.85).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(bx - b.r * 0.32, by - b.r * 0.32, safeR(b.r * 0.28), 0, Math.PI * 2);
        ctx.fill();
      }

      // 5) Glowing translucent single-celled microbes
      for (let i = 0; i < originMicrobes.length; i++) {
        const m = originMicrobes[i];
        const mx = m.x + Math.sin(t * 0.85 + m.ph) * 9;
        const my = m.y + Math.cos(t * 1.05 + m.ph) * 6;
        const glow = ctx.createRadialGradient(mx, my, 1, mx, my, safeR(m.r * 2.2));
        glow.addColorStop(0, "rgba(164, 255, 210, 0.42)");
        glow.addColorStop(1, "rgba(164, 255, 210, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(mx, my, safeR(m.r * 2.2), 0, Math.PI * 2);
        ctx.fill();

        if (m.kind === "ring") {
          ctx.fillStyle = "rgba(130, 238, 198, 0.28)";
          ctx.strokeStyle = "rgba(214, 255, 232, 0.86)";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(mx, my, safeR(m.r), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "rgba(232, 255, 210, 0.88)";
          ctx.beginPath();
          ctx.arc(mx + 1.5, my - 1, safeR(m.r * 0.36), 0, Math.PI * 2);
          ctx.fill();
        } else if (m.kind === "chain") {
          for (let c = -2; c <= 2; c++) {
            const cx = mx + c * 6.5;
            const cy = my + Math.sin(t * 2 + c * 0.8 + m.ph) * 2.5;
            ctx.fillStyle = "rgba(150, 245, 196, 0.65)";
            ctx.strokeStyle = "rgba(225, 255, 234, 0.88)";
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        } else {
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(Math.sin(t * 0.7 + m.ph) * 0.25);
          ctx.fillStyle = "rgba(146, 236, 218, 0.3)";
          ctx.strokeStyle = "rgba(222, 255, 242, 0.88)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, safeR(m.r * 1.45), safeR(m.r * 0.75), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "rgba(244, 255, 200, 0.85)";
          ctx.beginPath();
          ctx.arc(-2, 0, safeR(m.r * 0.34), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      drawVignette(ctx, w, h, 0.18);
    } finally {
      ctx.restore();
    }
  }

  // ====== 2. 寒武纪大爆发（5.4 亿年前） ======
  function drawTrilobite(ctx, x, y, scale, t) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      // Ground shadow
      ctx.fillStyle = "rgba(18, 36, 42, 0.32)";
      ctx.beginPath();
      ctx.ellipse(0, 8, 42, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny walking legs along underside
      ctx.strokeStyle = "#6e4c2a";
      ctx.lineWidth = 1.6;
      for (let i = -3; i <= 3; i++) {
        const swing = Math.sin(t * 5.2 + i * 1.1) * 2.5;
        ctx.beginPath();
        ctx.moveTo(i * 8, 4);
        ctx.lineTo(i * 8 + swing, 10);
        ctx.stroke();
      }

      // Main three-lobed body (facing right)
      const bodyG = ctx.createLinearGradient(0, -18, 0, 8);
      bodyG.addColorStop(0, "#d8a56a");
      bodyG.addColorStop(0.55, "#a6703c");
      bodyG.addColorStop(1, "#6b4322");
      ctx.fillStyle = bodyG;
      ctx.strokeStyle = "#4d2f16";
      ctx.lineWidth = 1.6;

      // Tail (pygidium) & thorax segments
      for (let s = 0; s < 6; s++) {
        const sx = -28 + s * 8.5;
        const sh = 11 + Math.sin((s / 5) * Math.PI) * 5;
        ctx.beginPath();
        ctx.ellipse(sx, -1, 7.5, sh, 0, Math.PI, 0);
        ctx.lineTo(sx + 7.5, 4);
        ctx.lineTo(sx - 7.5, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Cephalon (head shield)
      ctx.beginPath();
      ctx.moveTo(18, 5);
      ctx.quadraticCurveTo(22, -16, 44, -4);
      ctx.quadraticCurveTo(48, 3, 38, 6);
      ctx.lineTo(14, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Central axial lobe highlight
      ctx.fillStyle = "rgba(255, 226, 178, 0.34)";
      ctx.beginPath();
      ctx.ellipse(2, -7, 26, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crescent compound eye
      ctx.fillStyle = "#261a10";
      ctx.beginPath();
      ctx.arc(32, -5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(33, -6, 1, 0, Math.PI * 2);
      ctx.fill();

      // Antennae
      ctx.strokeStyle = "#8a5a2d";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(41, 0);
      ctx.quadraticCurveTo(52, -7 + Math.sin(t * 3) * 2, 60, -3 + Math.sin(t * 3) * 3);
      ctx.moveTo(41, 3);
      ctx.quadraticCurveTo(50, 7, 57, 5 + Math.cos(t * 2.8) * 2);
      ctx.stroke();
    } finally {
      ctx.restore();
    }
  }

  function drawAnomalocaris(ctx, x, y, scale, t) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.rotate(Math.sin(t * 1.4) * 0.05);

      // Fan tail
      ctx.fillStyle = "#c95b45";
      ctx.strokeStyle = "#6e291d";
      ctx.lineWidth = 1.4;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(-62, i * 7, 15, 5, i * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Undulating lateral swimming flaps (10 pairs)
      for (let i = 0; i < 9; i++) {
        const fx = -46 + i * 9.5;
        const wave = Math.sin(t * 5.5 - i * 0.7) * 5.5;
        const flapLen = 14 + Math.sin((i / 8) * Math.PI) * 11;
        // Upper flap
        ctx.fillStyle = "rgba(235, 134, 96, 0.78)";
        ctx.beginPath();
        ctx.moveTo(fx - 5, -3);
        ctx.quadraticCurveTo(fx + 2, -flapLen + wave * 0.5, fx + 7, -4);
        ctx.closePath();
        ctx.fill();
        // Lower flap
        ctx.fillStyle = "rgba(218, 108, 74, 0.86)";
        ctx.beginPath();
        ctx.moveTo(fx - 5, 4);
        ctx.quadraticCurveTo(fx + 1, flapLen + wave, fx + 7, 5);
        ctx.closePath();
        ctx.fill();
      }

      // Streamlined segmented torso
      const bodyG = ctx.createLinearGradient(0, -14, 0, 14);
      bodyG.addColorStop(0, "#e57d5a");
      bodyG.addColorStop(0.55, "#c4533c");
      bodyG.addColorStop(1, "#7d2c21");
      ctx.fillStyle = bodyG;
      ctx.strokeStyle = "#5c1f16";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-54, 0);
      ctx.quadraticCurveTo(-18, -14, 34, -10);
      ctx.quadraticCurveTo(50, -8, 52, 0);
      ctx.quadraticCurveTo(50, 9, 34, 11);
      ctx.quadraticCurveTo(-18, 14, -54, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Segment stripes
      ctx.strokeStyle = "rgba(255, 214, 178, 0.36)";
      ctx.lineWidth = 1.3;
      for (let i = 0; i < 7; i++) {
        const sx = -36 + i * 10;
        ctx.beginPath();
        ctx.moveTo(sx, -8);
        ctx.quadraticCurveTo(sx + 3, 0, sx, 8);
        ctx.stroke();
      }

      // Stalked compound eyes
      ctx.strokeStyle = "#7d2c21";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(38, -8);
      ctx.lineTo(44, -17);
      ctx.moveTo(36, 7);
      ctx.lineTo(42, 15);
      ctx.stroke();
      ctx.fillStyle = "#1c2224";
      ctx.beginPath();
      ctx.arc(45, -18, 4.4, 0, Math.PI * 2);
      ctx.arc(43, 16, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#d9f8ff";
      ctx.beginPath();
      ctx.arc(46.2, -19.2, 1.5, 0, Math.PI * 2);
      ctx.arc(44, 15, 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Iconic curved grasping frontal appendages
      const curl = Math.sin(t * 2.6) * 0.12;
      ctx.strokeStyle = "#a83e2b";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(49, -3);
      ctx.quadraticCurveTo(64, -9 + curl * 20, 68, 5 + curl * 18);
      ctx.quadraticCurveTo(66, 14, 58, 13);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(49, 4);
      ctx.quadraticCurveTo(60, 12, 55, 20 + curl * 12);
      ctx.stroke();
    } finally {
      ctx.restore();
    }
  }

  function drawCambrianEra(ctx, w, h, t) {
    try {
      ctx.save();
      // 1) Sunlit turquoise shallow sea
      const sea = ctx.createLinearGradient(0, 0, 0, h);
      sea.addColorStop(0, "#5ad0d8");
      sea.addColorStop(0.22, "#2a99b0");
      sea.addColorStop(0.65, "#155f7a");
      sea.addColorStop(1, "#0d3a50");
      ctx.fillStyle = sea;
      ctx.fillRect(0, 0, w, h);

      // Shimmering water surface ribbon at top
      ctx.fillStyle = "rgba(218, 255, 252, 0.34)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      for (let x = w; x >= 0; x -= 20) {
        ctx.lineTo(x, 18 + Math.sin(x * 0.04 + t * 2.1) * 4);
      }
      ctx.closePath();
      ctx.fill();

      // Dancing caustic light beams
      drawCausticBeams(ctx, w, 0, h - 40, t, 6, "195, 252, 248", 0.16);

      // Distant reef silhouettes
      ctx.fillStyle = "rgba(14, 72, 92, 0.55)";
      ctx.beginPath();
      ctx.moveTo(0, 250);
      ctx.quadraticCurveTo(95, 205, 195, 236);
      ctx.quadraticCurveTo(310, 202, 420, 232);
      ctx.quadraticCurveTo(495, 212, w, 240);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // 2) Rippled sandy seafloor
      const sand = ctx.createLinearGradient(0, 236, 0, h);
      sand.addColorStop(0, "#d9bc86");
      sand.addColorStop(0.45, "#be9a62");
      sand.addColorStop(1, "#8c693c");
      ctx.fillStyle = sand;
      ctx.beginPath();
      ctx.moveTo(0, 258);
      ctx.quadraticCurveTo(150, 238, 300, 254);
      ctx.quadraticCurveTo(445, 268, w, 244);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Sand ripples
      ctx.strokeStyle = "rgba(255, 240, 204, 0.34)";
      ctx.lineWidth = 1.6;
      for (let r = 0; r < 5; r++) {
        const ry = 266 + r * 11;
        ctx.beginPath();
        ctx.moveTo(30 + r * 28, ry);
        ctx.quadraticCurveTo(180 + r * 18, ry - 4, 340 + r * 22, ry + 2);
        ctx.stroke();
      }

      // 3) Swaying crinoids (sea lilies) & sea sponges
      const crinoids = [
        { x: 56, y: 266, h: 72, col: "#e09c64" },
        { x: 96, y: 260, h: 56, col: "#d97b74" },
        { x: 472, y: 256, h: 78, col: "#6ad1b5" },
        { x: 514, y: 264, h: 60, col: "#e8be6b" }
      ];
      for (let i = 0; i < crinoids.length; i++) {
        const cr = crinoids[i];
        const sway = Math.sin(t * 1.6 + i * 1.3) * 10;
        const tx = cr.x + sway;
        const ty = cr.y - cr.h;
        ctx.strokeStyle = "#4e7c6c";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(cr.x, cr.y);
        ctx.quadraticCurveTo(cr.x + sway * 0.45, cr.y - cr.h * 0.5, tx, ty);
        ctx.stroke();
        // Feathery arms
        ctx.strokeStyle = cr.col;
        ctx.lineWidth = 1.8;
        for (let a = -3; a <= 3; a++) {
          const ang = -Math.PI / 2 + a * 0.34 + sway * 0.015;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.quadraticCurveTo(tx + Math.cos(ang) * 14, ty + Math.sin(ang) * 14 - 4, tx + Math.cos(ang) * 22, ty + Math.sin(ang) * 20);
          ctx.stroke();
        }
      }

      // Tubular colorful sea sponges
      const sponges = [
        { x: 148, y: 268, w: 14, h: 34, c: "#e69a5c" },
        { x: 162, y: 272, w: 11, h: 24, c: "#d97b54" },
        { x: 420, y: 268, w: 15, h: 38, c: "#d86b82" },
        { x: 436, y: 274, w: 12, h: 26, c: "#e88b9a" }
      ];
      for (let i = 0; i < sponges.length; i++) {
        const sp = sponges[i];
        ctx.fillStyle = sp.c;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(sp.x - sp.w / 2, sp.y - sp.h, sp.w, sp.h, 6) : ctx.rect(sp.x - sp.w / 2, sp.y - sp.h, sp.w, sp.h);
        ctx.fill();
        ctx.fillStyle = "rgba(40, 20, 24, 0.45)";
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y - sp.h + 2, sp.w * 0.36, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4) Drifting translucent jellyfish
      const jellies = [
        { x: 448, y: 84, s: 0.9, ph: 0.5 },
        { x: 96, y: 126, s: 0.68, ph: 2.3 }
      ];
      for (let i = 0; i < jellies.length; i++) {
        const jf = jellies[i];
        const jx = jf.x + Math.sin(t * 0.9 + jf.ph) * 8;
        const jy = jf.y + Math.cos(t * 1.4 + jf.ph) * 7;
        const pulse = 1 + Math.sin(t * 2.8 + jf.ph) * 0.08;
        ctx.save();
        ctx.translate(jx, jy);
        ctx.scale(jf.s * pulse, jf.s / pulse);
        ctx.fillStyle = "rgba(255, 224, 240, 0.48)";
        ctx.strokeStyle = "rgba(255, 245, 252, 0.8)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, 16, Math.PI, 0);
        ctx.quadraticCurveTo(8, 5, 0, 2);
        ctx.quadraticCurveTo(-8, 5, -16, 0);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 212, 234, 0.6)";
        ctx.lineWidth = 1.2;
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.moveTo(k * 5, 2);
          ctx.quadraticCurveTo(k * 5 + Math.sin(t * 3 + k) * 4, 14, k * 4 - Math.sin(t * 3 + k) * 3, 25);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5) Small school of Haikouichthys (early chordates)
      for (let i = 0; i < 4; i++) {
        const fx = ((t * 22 + i * 38 + 40) % (w + 90)) - 45;
        const fy = 166 + i * 11 + Math.sin(t * 3.2 + i) * 4;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.fillStyle = "rgba(202, 248, 245, 0.82)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(-16, -4 + Math.sin(t * 9 + i) * 2);
        ctx.lineTo(-16, 4 + Math.sin(t * 9 + i) * 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#10323e";
        ctx.beginPath();
        ctx.arc(6.5, -0.5, 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 6) Hero Anomalocaris swimming across upper-mid water
      const ax = 285 + Math.sin(t * 0.65) * 36;
      const ay = 108 + Math.cos(t * 1.1) * 10;
      drawAnomalocaris(ctx, ax, ay, 1.12, t);

      // 7) Hero Trilobite crawling across sandy seabed
      const tx = 262 + Math.sin(t * 0.45) * 26;
      const ty = 278 + Math.cos(t * 0.9) * 2;
      drawTrilobite(ctx, tx, ty, 1.16, t);

      // Floating sea plankton sparkles
      for (let i = 0; i < 16; i++) {
        const px = (i * 41 + t * 8) % w;
        const py = 36 + ((i * 59 + Math.sin(t + i) * 14) % 210);
        ctx.fillStyle = "rgba(220, 255, 250, 0.36)";
        ctx.beginPath();
        ctx.arc(px, py, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      drawVignette(ctx, w, h, 0.16);
    } finally {
      ctx.restore();
    }
  }

  // ====== 3. 泥盆纪（3.75 亿年前 · 鱼类登陆） ======
  function drawTiktaalik(ctx, x, y, scale, t) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const breathe = Math.sin(t * 2.2) * 1.2;

      // Contact shadow on wet mudbank
      ctx.fillStyle = "rgba(38, 28, 16, 0.32)";
      ctx.beginPath();
      ctx.ellipse(10, 20, 68, 12, -0.06, 0, Math.PI * 2);
      ctx.fill();

      // Tail fin curving back into the shallow water (left)
      const tailSway = Math.sin(t * 2.4) * 5;
      ctx.fillStyle = "#52786a";
      ctx.strokeStyle = "#264038";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-48, 8);
      ctx.quadraticCurveTo(-82, 16 + tailSway, -104, 8 + tailSway);
      ctx.quadraticCurveTo(-94, -4 + tailSway, -76, -2 + tailSway * 0.5);
      ctx.quadraticCurveTo(-60, 0, -48, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Back pelvic lobe-fin
      ctx.fillStyle = "#6c8c68";
      ctx.beginPath();
      ctx.moveTo(-26, 8);
      ctx.quadraticCurveTo(-36, 22, -22, 24);
      ctx.quadraticCurveTo(-12, 22, -14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Torso (olive-bronze back, warm cream belly)
      const bodyG = ctx.createLinearGradient(0, -24, 0, 18);
      bodyG.addColorStop(0, "#5e7d52");
      bodyG.addColorStop(0.55, "#7f9662");
      bodyG.addColorStop(1, "#dfd3a4");
      ctx.fillStyle = bodyG;
      ctx.beginPath();
      ctx.moveTo(-54, 4);
      ctx.quadraticCurveTo(-18, -16 + breathe, 34, -14 + breathe);
      ctx.quadraticCurveTo(64, -10 + breathe, 78, -2 + breathe);
      ctx.quadraticCurveTo(84, 5 + breathe, 72, 10 + breathe);
      ctx.quadraticCurveTo(32, 15, -18, 13);
      ctx.quadraticCurveTo(-40, 12, -54, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Scale mottling along back
      ctx.fillStyle = "rgba(42, 62, 38, 0.36)";
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.ellipse(-28 + i * 15, -6 + (i % 2) * 3 + breathe * 0.7, 6, 3, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Muscular front pectoral fin-limb propping up on the mudbank!
      const limbG = ctx.createLinearGradient(22, 2, 36, 28);
      limbG.addColorStop(0, "#758f5e");
      limbG.addColorStop(1, "#c8b98a");
      ctx.fillStyle = limbG;
      ctx.strokeStyle = "#2b4232";
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(20, 2 + breathe * 0.5);
      ctx.quadraticCurveTo(26, 18, 36, 24);
      ctx.quadraticCurveTo(50, 26, 48, 18);
      ctx.quadraticCurveTo(40, 13, 35, 3 + breathe * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fin rays at edge of limb
      ctx.strokeStyle = "rgba(43, 66, 50, 0.45)";
      ctx.lineWidth = 1.1;
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        ctx.moveTo(35 + r * 3, 19);
        ctx.lineTo(40 + r * 3.5, 24);
        ctx.stroke();
      }

      // Flattened crocodile-like head details: dorsal eyes + gentle smile
      ctx.fillStyle = "#f2e2a0";
      ctx.strokeStyle = "#263829";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(54, -10 + breathe, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#19241b";
      ctx.beginPath();
      ctx.arc(55, -10 + breathe, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(55.8, -11 + breathe, 0.9, 0, Math.PI * 2);
      ctx.fill();

      // Nostril & mouth line
      ctx.fillStyle = "#263829";
      ctx.beginPath();
      ctx.arc(73, -4 + breathe, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#2d4030";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(54, 4 + breathe);
      ctx.quadraticCurveTo(68, 5 + breathe, 78, 1 + breathe);
      ctx.stroke();
    } finally {
      ctx.restore();
    }
  }

  function drawDevonianEra(ctx, w, h, t) {
    const horizonY = 148;
    try {
      ctx.save();
      // 1) Golden-hour coastal estuary sky
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, "#6898ad");
      sky.addColorStop(0.5, "#b8b498");
      sky.addColorStop(0.84, "#e8be84");
      sky.addColorStop(1, "#f6d79f");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizonY + 8);

      drawSunGlow(ctx, 130, 86, 20, 88, "rgba(255, 246, 212, 0.95)", "rgba(255, 210, 132, 0.44)", "rgba(255, 195, 110, 0)");
      drawSoftCloud(ctx, ((t * 5 + 160) % (w + 150)) - 75, 48, 1.0, "#fff2d8", 0.65);
      drawSoftCloud(ctx, ((t * 3.5 + 390) % (w + 150)) - 75, 68, 1.2, "#ffe8c6", 0.52);

      // Distant misty headlands
      ctx.fillStyle = "#889a87";
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.quadraticCurveTo(110, 126, 225, horizonY);
      ctx.quadraticCurveTo(360, 118, w, 138);
      ctx.lineTo(w, horizonY + 12);
      ctx.lineTo(0, horizonY + 12);
      ctx.closePath();
      ctx.fill();

      // 2) Shallow coastal estuary water (left & mid-back)
      const water = ctx.createLinearGradient(0, horizonY, 0, h);
      water.addColorStop(0, "#75a6a4");
      water.addColorStop(0.32, "#357379");
      water.addColorStop(0.75, "#1f4e59");
      water.addColorStop(1, "#143640");
      ctx.fillStyle = water;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Warm sun reflection on estuary
      ctx.fillStyle = "rgba(255, 228, 168, 0.34)";
      for (let i = 0; i < 6; i++) {
        const ww = 72 - i * 9 + Math.sin(t * 2 + i) * 7;
        ctx.fillRect(130 - ww * 0.5, horizonY + 6 + i * 7, ww, 2.2);
      }

      // Armored Devonian fish (Dunkleosteus-like) cruising in deeper left water
      const dfX = 94 + Math.sin(t * 0.8) * 20;
      const dfY = 238 + Math.cos(t * 1.2) * 5;
      ctx.save();
      ctx.translate(dfX, dfY);
      ctx.fillStyle = "rgba(24, 58, 66, 0.72)";
      ctx.beginPath();
      ctx.moveTo(-48, 0);
      ctx.quadraticCurveTo(-24, -14, 18, -12);
      ctx.quadraticCurveTo(42, -9, 48, 0);
      ctx.quadraticCurveTo(38, 12, 10, 12);
      ctx.quadraticCurveTo(-24, 11, -48, 0);
      ctx.closePath();
      ctx.fill();
      // Tail
      ctx.beginPath();
      ctx.moveTo(-44, 0);
      ctx.lineTo(-64, -14 + Math.sin(t * 4) * 3);
      ctx.lineTo(-56, 2);
      ctx.lineTo(-62, 11 + Math.sin(t * 4) * 3);
      ctx.closePath();
      ctx.fill();
      // Bony armor plate highlight
      ctx.strokeStyle = "rgba(148, 206, 200, 0.42)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(14, -10);
      ctx.quadraticCurveTo(22, 0, 14, 10);
      ctx.stroke();
      ctx.fillStyle = "#b8e4dc";
      ctx.beginPath();
      ctx.arc(33, -3, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3) Glistening wet mudbank curving in from the right
      const bank = ctx.createLinearGradient(210, 180, w, h);
      bank.addColorStop(0, "#9e865d");
      bank.addColorStop(0.4, "#856c47");
      bank.addColorStop(1, "#5c492e");
      ctx.fillStyle = bank;
      ctx.beginPath();
      ctx.moveTo(w, 162);
      ctx.quadraticCurveTo(410, 174, 305, 198);
      ctx.quadraticCurveTo(224, 218, 216, 256);
      ctx.quadraticCurveTo(212, 286, 266, h);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Wet glistening shoreline foam & ripples
      ctx.strokeStyle = "rgba(232, 248, 238, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(315, 198);
      ctx.quadraticCurveTo(226, 218, 216, 256);
      ctx.quadraticCurveTo(212, 285, 255, h);
      ctx.stroke();

      // Concentric water ripples near Tiktaalik's tail
      for (let r = 0; r < 3; r++) {
        const p = (t * 0.45 + r / 3) % 1;
        ctx.strokeStyle = "rgba(220, 248, 242, " + ((1 - p) * 0.45).toFixed(3) + ")";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(234, 254, safeR(14 + p * 38), safeR(5 + p * 12), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 4) Primitive Horsetails, Cooksonia & early ferns along bank
      const floraX = [388, 414, 440, 468, 496, 524, 542];
      for (let i = 0; i < floraX.length; i++) {
        const fx = floraX[i];
        const fy = 178 + (i % 3) * 14;
        const fh = 58 + (i % 3) * 22;
        const sway = Math.sin(t * 1.4 + i * 0.9) * 5;
        // Jointed horsetail stem
        ctx.strokeStyle = i % 2 === 0 ? "#4c7d48" : "#5e8f52";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(fx + sway * 0.5, fy - fh * 0.5, fx + sway, fy - fh);
        ctx.stroke();
        // Whorls of needle-like leaves
        ctx.strokeStyle = "#6ca358";
        ctx.lineWidth = 1.3;
        for (let n = 1; n <= 4; n++) {
          const ny = fy - (fh * n) / 5;
          const nx = fx + sway * (n / 5);
          ctx.beginPath();
          ctx.moveTo(nx, ny); ctx.lineTo(nx - 10, ny - 6);
          ctx.moveTo(nx, ny); ctx.lineTo(nx + 10, ny - 6);
          ctx.stroke();
        }
        // Golden sporangia tip (Cooksonia style) on alternate stems
        if (i % 2 === 1) {
          ctx.fillStyle = "#e5be5c";
          ctx.beginPath();
          ctx.arc(fx + sway, fy - fh, 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Lush foreground early fern clump on right
      for (let f = 0; f < 5; f++) {
        const ang = -2.2 + f * 0.36 + Math.sin(t * 1.3 + f) * 0.04;
        const len = 54 + (f % 2) * 16;
        const ex = 516 + Math.cos(ang) * len;
        const ey = 266 + Math.sin(ang) * len;
        ctx.strokeStyle = "#3c6b3b";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(516, 266);
        ctx.quadraticCurveTo(516 + Math.cos(ang) * len * 0.5, 266 + Math.sin(ang) * len * 0.5 - 8, ex, ey);
        ctx.stroke();
        ctx.fillStyle = "#5c944c";
        for (let p = 0.25; p <= 0.9; p += 0.16) {
          const lx = lerp(516, ex, p);
          const ly = lerp(266, ey, p) - Math.sin(p * Math.PI) * 5;
          ctx.beginPath();
          ctx.ellipse(lx - 4, ly, 5, 2.2, ang + 0.8, 0, Math.PI * 2);
          ctx.ellipse(lx + 4, ly, 5, 2.2, ang - 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Smooth wet river stones
      const stones = [[305, 286, 12, 6], [336, 294, 9, 4.5], [446, 278, 13, 6.5]];
      for (let i = 0; i < stones.length; i++) {
        const s = stones[i];
        ctx.fillStyle = "#6e6858";
        ctx.beginPath();
        ctx.ellipse(s[0], s[1], s[2], s[3], 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5) Hero Tiktaalik propping itself onto the mudbank
      drawTiktaalik(ctx, 336, 240, 1.15, t);

      drawVignette(ctx, w, h, 0.16);
    } finally {
      ctx.restore();
    }
  }


  // ====== 4. 石炭纪（3 亿年前 · 巨虫森林） ======
  const carbRng = makeRng(30004);
  const carbSpores = Array.from({ length: 26 }, function () {
    return {
      x: carbRng() * 560,
      y: 25 + carbRng() * 240,
      r: 1.2 + carbRng() * 2.1,
      sp: 4 + carbRng() * 9,
      ph: carbRng() * Math.PI * 2
    };
  });

  function drawMeganeura(ctx, x, y, scale, t) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.rotate(-0.14 + Math.sin(t * 2.2) * 0.04);

      const flap1 = Math.sin(t * 36) * 0.24;
      const flap2 = Math.sin(t * 36 + 1.4) * 0.24;

      // Translucent iridescent back wings (drawn behind thorax)
      function drawWing(angle, len, wid, alpha) {
        ctx.save();
        ctx.rotate(angle);
        const wg = ctx.createLinearGradient(0, 0, len, 0);
        wg.addColorStop(0, "rgba(218, 255, 240, " + alpha + ")");
        wg.addColorStop(0.6, "rgba(182, 238, 246, " + (alpha * 0.72) + ")");
        wg.addColorStop(1, "rgba(255, 238, 188, " + (alpha * 0.5) + ")");
        ctx.fillStyle = wg;
        ctx.strokeStyle = "rgba(88, 146, 134, 0.72)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -wid, len, -wid * 0.15);
        ctx.quadraticCurveTo(len * 0.55, wid * 0.85, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Delicate wing venation
        ctx.strokeStyle = "rgba(96, 152, 138, 0.4)";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.lineTo(len * 0.9, -wid * 0.1);
        for (let v = 0.25; v < 0.85; v += 0.2) {
          ctx.moveTo(len * v, -wid * 0.35);
          ctx.lineTo(len * v + 4, wid * 0.28);
        }
        ctx.stroke();
        ctx.restore();
      }

      drawWing(-0.68 + flap1, 78, 13, 0.58);
      drawWing(-2.45 - flap1, 74, 12, 0.52);

      // Long segmented emerald-gold abdomen
      for (let i = 0; i < 8; i++) {
        const ax = -12 - i * 9.2;
        const ay = 2 + i * 1.1;
        const rw = 5.4 - i * 0.32;
        ctx.fillStyle = i % 2 === 0 ? "#287c6e" : "#4ca88a";
        ctx.strokeStyle = "#14423b";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(ax, ay, 5.8, safeR(rw), 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Thorax
      const thG = ctx.createRadialGradient(4, -3, 2, 4, 0, 14);
      thG.addColorStop(0, "#75d4a6");
      thG.addColorStop(0.6, "#2c826d");
      thG.addColorStop(1, "#16483e");
      ctx.fillStyle = thG;
      ctx.strokeStyle = "#10332c";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(4, 0, 13, 9, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Head & large jewel-like compound eyes
      ctx.fillStyle = "#3ca082";
      ctx.beginPath();
      ctx.arc(19, -1, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#d99838";
      ctx.beginPath();
      ctx.ellipse(21.5, -3.5, 4.6, 5.4, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 250, 224, 0.85)";
      ctx.beginPath();
      ctx.arc(22.6, -5.4, 1.6, 0, Math.PI * 2);
      ctx.fill();

      // Fore wings (drawn slightly in front for depth)
      drawWing(-0.34 + flap2, 86, 14, 0.68);
      drawWing(-2.78 - flap2, 80, 13, 0.6);
    } finally {
      ctx.restore();
    }
  }

  function drawArthropleura(ctx, x, y, scale, t) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.rotate(-0.11);

      // 11 armored bronze-umber segments curving over the mossy log
      const segs = 11;
      for (let i = 0; i < segs; i++) {
        const sx = -58 + i * 11.2;
        const sy = Math.sin(i * 0.42 + t * 2.5) * 1.6 - Math.sin((i / (segs - 1)) * Math.PI) * 5;
        // Little rippling legs underneath
        ctx.strokeStyle = "#543622";
        ctx.lineWidth = 1.3;
        const legSwing = Math.sin(t * 7 + i * 1.2) * 2.4;
        ctx.beginPath();
        ctx.moveTo(sx - 2, sy + 6);
        ctx.lineTo(sx - 4 + legSwing, sy + 13);
        ctx.moveTo(sx + 2, sy + 6);
        ctx.lineTo(sx + 3 - legSwing, sy + 13);
        ctx.stroke();

        // Armored tergite plate
        const sg = ctx.createLinearGradient(sx, sy - 9, sx, sy + 7);
        sg.addColorStop(0, "#9c6d42");
        sg.addColorStop(0.55, "#6e4628");
        sg.addColorStop(1, "#3d2514");
        ctx.fillStyle = sg;
        ctx.strokeStyle = "#29180d";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 8.2, 7.2, 0, Math.PI, 0);
        ctx.lineTo(sx + 8.2, sy + 5.5);
        ctx.lineTo(sx - 8.2, sy + 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Highlight ridge
        ctx.fillStyle = "rgba(242, 206, 152, 0.34)";
        ctx.beginPath();
        ctx.ellipse(sx, sy - 3, 4.5, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Head & antennae at right end
      const hx = -58 + segs * 11.2 - 3;
      ctx.fillStyle = "#59381f";
      ctx.beginPath();
      ctx.arc(hx, 0, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#7a4f2d";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(hx + 5, -2);
      ctx.quadraticCurveTo(hx + 15, -9 + Math.sin(t * 3.5) * 2, hx + 22, -6);
      ctx.moveTo(hx + 5, 1);
      ctx.quadraticCurveTo(hx + 14, 5, hx + 20, 4 + Math.cos(t * 3.5) * 2);
      ctx.stroke();
    } finally {
      ctx.restore();
    }
  }

  function drawCarboniferousEra(ctx, w, h, t) {
    try {
      ctx.save();
      // 1) Lush emerald-mist swamp canopy sky
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#1d4f46");
      bg.addColorStop(0.35, "#2b6e56");
      bg.addColorStop(0.68, "#225242");
      bg.addColorStop(1, "#0f2c27");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Warm golden volumetric sunbeams filtering through high canopy
      drawCausticBeams(ctx, w, 0, 260, t * 0.7, 5, "238, 250, 196", 0.14);

      // Distant misty giant scale-trees (Lepidodendron trunks)
      const backTrunks = [38, 118, 224, 348, 456, 526];
      for (let i = 0; i < backTrunks.length; i++) {
        const tx = backTrunks[i];
        const tw = 16 + (i % 3) * 7;
        ctx.fillStyle = "rgba(20, 56, 48, 0.56)";
        ctx.fillRect(tx - tw / 2, 0, tw, 240);
      }

      // Soft misty forest haze above bog water
      const mist = ctx.createLinearGradient(0, 145, 0, 230);
      mist.addColorStop(0, "rgba(182, 232, 198, 0)");
      mist.addColorStop(0.55, "rgba(190, 238, 202, 0.18)");
      mist.addColorStop(1, "rgba(182, 232, 198, 0)");
      ctx.fillStyle = mist;
      ctx.fillRect(0, 145, w, 85);

      // 2) Foreground giant scale-trees with diamond bark pattern
      const foreTrees = [
        { x: 64, w: 30, c1: "#3d5e3c", c2: "#223b28" },
        { x: 492, w: 34, c1: "#3a5a3a", c2: "#1f3726" }
      ];
      for (let i = 0; i < foreTrees.length; i++) {
        const tr = foreTrees[i];
        const tg = ctx.createLinearGradient(tr.x - tr.w / 2, 0, tr.x + tr.w / 2, 0);
        tg.addColorStop(0, tr.c2);
        tg.addColorStop(0.45, tr.c1);
        tg.addColorStop(1, tr.c2);
        ctx.fillStyle = tg;
        ctx.fillRect(tr.x - tr.w / 2, 0, tr.w, 265);
        // Diamond scale-tree bark marks
        ctx.strokeStyle = "rgba(130, 178, 118, 0.24)";
        ctx.lineWidth = 1;
        for (let y = 18; y < 245; y += 16) {
          ctx.beginPath();
          ctx.moveTo(tr.x - tr.w * 0.36, y);
          ctx.lineTo(tr.x, y - 6);
          ctx.lineTo(tr.x + tr.w * 0.36, y);
          ctx.lineTo(tr.x, y + 6);
          ctx.closePath();
          ctx.stroke();
        }
      }

      // Canopy overhanging lush tree-fern fronds
      const fernClusters = [
        { x: 40, y: 12, dir: 1, count: 5 },
        { x: 525, y: 16, dir: -1, count: 5 },
        { x: 180, y: 196, dir: 1, count: 4 },
        { x: 424, y: 204, dir: -1, count: 4 }
      ];
      for (let c = 0; c < fernClusters.length; c++) {
        const fc = fernClusters[c];
        for (let f = 0; f < fc.count; f++) {
          const sway = Math.sin(t * 1.1 + c + f * 0.7) * 0.05;
          const ang = (fc.dir > 0 ? 0.2 + f * 0.22 : Math.PI - 0.2 - f * 0.22) + sway;
          const len = 68 + (f % 2) * 24;
          const ex = fc.x + Math.cos(ang) * len;
          const ey = fc.y + Math.sin(ang) * len * 0.65 + (fc.y < 100 ? 18 : -24);
          ctx.strokeStyle = "#3c7c48";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(fc.x, fc.y);
          ctx.quadraticCurveTo(lerp(fc.x, ex, 0.5), lerp(fc.y, ey, 0.5) - 10, ex, ey);
          ctx.stroke();
          ctx.fillStyle = c < 2 ? "#4b9652" : "#5da858";
          for (let p = 0.2; p <= 0.9; p += 0.14) {
            const lx = lerp(fc.x, ex, p);
            const ly = lerp(fc.y, ey, p) - Math.sin(p * Math.PI) * 6;
            ctx.beginPath();
            ctx.ellipse(lx, ly - 4, 6.5, 2.5, ang + 0.6, 0, Math.PI * 2);
            ctx.ellipse(lx, ly + 4, 6.5, 2.5, ang - 0.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 3) Mirror-like dark bog water
      const bogY = 226;
      const bog = ctx.createLinearGradient(0, bogY, 0, h);
      bog.addColorStop(0, "#1c4b42");
      bog.addColorStop(0.5, "#11332e");
      bog.addColorStop(1, "#0a201e");
      ctx.fillStyle = bog;
      ctx.fillRect(0, bogY, w, h - bogY);

      // Gentle glowing reflections & water ripples
      ctx.fillStyle = "rgba(196, 240, 178, 0.14)";
      for (let i = 0; i < 6; i++) {
        const rx = 120 + i * 72 + Math.sin(t * 1.4 + i) * 8;
        ctx.fillRect(rx, bogY + 12 + (i % 3) * 14, 42 - i * 3, 2);
      }
      const ripP = (t * 0.38) % 1;
      ctx.strokeStyle = "rgba(195, 240, 212, " + ((1 - ripP) * 0.32).toFixed(3) + ")";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(396, 276, safeR(12 + ripP * 44), safeR(4 + ripP * 12), 0, 0, Math.PI * 2);
      ctx.stroke();

      // 4) Mossy fallen log arching across foreground left-to-center
      const logG = ctx.createLinearGradient(0, 248, 0, 298);
      logG.addColorStop(0, "#6d583c");
      logG.addColorStop(0.45, "#4c3c28");
      logG.addColorStop(1, "#2a2015");
      ctx.fillStyle = logG;
      ctx.beginPath();
      ctx.moveTo(-10, 298);
      ctx.quadraticCurveTo(145, 254, 338, 250);
      ctx.quadraticCurveTo(352, 260, 340, 272);
      ctx.quadraticCurveTo(160, 276, 40, h + 6);
      ctx.lineTo(-10, h + 6);
      ctx.closePath();
      ctx.fill();

      // Lush moss patches on fallen trunk
      ctx.fillStyle = "#5c9e4c";
      const mossSpots = [[78, 276, 28, 7], [164, 260, 34, 8], [262, 253, 30, 7]];
      for (let i = 0; i < mossSpots.length; i++) {
        const m = mossSpots[i];
        ctx.beginPath();
        ctx.ellipse(m[0], m[1], m[2], m[3], -0.08, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5) Hero Arthropleura crawling along mossy log
      const arX = 186 + Math.sin(t * 0.45) * 28;
      const arY = 250 - Math.sin(t * 0.45) * 3;
      drawArthropleura(ctx, arX, arY, 1.05, t);

      // 6) Hero giant Meganeura hovering in sunbeam
      const mgX = 330 + Math.sin(t * 1.1) * 18;
      const mgY = 122 + Math.cos(t * 1.7) * 9;
      drawMeganeura(ctx, mgX, mgY, 1.16, t);

      // 7) Drifting golden pollen spores
      for (let i = 0; i < carbSpores.length; i++) {
        const sp = carbSpores[i];
        const sx = (sp.x + t * sp.sp) % w;
        const sy = sp.y + Math.sin(t * 1.4 + sp.ph) * 10;
        const a = 0.42 + 0.35 * Math.sin(t * 2.2 + sp.ph);
        ctx.fillStyle = "rgba(255, 242, 168, " + a.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, safeR(sp.r), 0, Math.PI * 2);
        ctx.fill();
      }

      drawVignette(ctx, w, h, 0.2);
    } finally {
      ctx.restore();
    }
  }

  // ====== 5. 中生代（2.3 亿 – 6600 万年前 · 恐龙王朝） ======
  function drawBrachiosaurus(ctx, x, y, scale, t) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const neckSway = Math.sin(t * 1.2) * 3.5;

      // Ground shadow
      ctx.fillStyle = "rgba(46, 56, 32, 0.26)";
      ctx.beginPath();
      ctx.ellipse(0, 42, 54, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Far legs
      ctx.fillStyle = "#527858";
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-24, 6, 13, 35, 5) : ctx.rect(-24, 6, 13, 35);
      ctx.roundRect ? ctx.roundRect(14, 0, 14, 40, 5) : ctx.rect(14, 0, 14, 40);
      ctx.fill();

      // Graceful sloping body & long sweeping tail
      const bg = ctx.createLinearGradient(-30, -40, 30, 36);
      bg.addColorStop(0, "#7ea66e");
      bg.addColorStop(0.65, "#608a58");
      bg.addColorStop(1, "#446844");
      ctx.fillStyle = bg;
      ctx.strokeStyle = "#2d4a30";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-78, 22 + Math.sin(t * 1.5) * 3);
      ctx.quadraticCurveTo(-48, 12, -32, -2);
      ctx.quadraticCurveTo(-6, -24, 24, -18);
      // Long soaring neck
      ctx.quadraticCurveTo(36, -54, 46 + neckSway, -88);
      // Small crested head
      ctx.quadraticCurveTo(56 + neckSway, -96, 65 + neckSway, -88);
      ctx.quadraticCurveTo(66 + neckSway, -81, 54 + neckSway, -80);
      // Throat back down to chest
      ctx.quadraticCurveTo(46, -46, 36, -4);
      ctx.quadraticCurveTo(22, 16, -24, 15);
      ctx.quadraticCurveTo(-50, 16, -78, 22 + Math.sin(t * 1.5) * 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Near legs
      ctx.fillStyle = "#6c9662";
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-30, 8, 14, 34, 5) : ctx.rect(-30, 8, 14, 34);
      ctx.roundRect ? ctx.roundRect(18, -2, 15, 44, 5) : ctx.rect(18, -2, 15, 44);
      ctx.fill();
      ctx.stroke();

      // Dappled storybook spots & eye
      ctx.fillStyle = "rgba(210, 236, 174, 0.34)";
      ctx.beginPath();
      ctx.ellipse(-6, -4, 9, 4.5, -0.2, 0, Math.PI * 2);
      ctx.ellipse(10, -8, 7, 3.8, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1d2b1e";
      ctx.beginPath();
      ctx.arc(56 + neckSway, -87, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }

  function drawTriceratops(ctx, x, y, scale, t) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const bob = Math.sin(t * 2.1) * 1.2;

      // Ground shadow
      ctx.fillStyle = "rgba(52, 46, 26, 0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 26, 46, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Far legs
      ctx.fillStyle = "#8a6234";
      ctx.fillRect(-16, 6, 11, 20);
      ctx.fillRect(10, 8, 10, 18);

      // Sturdy body + tail (facing left toward valley center)
      const tg = ctx.createLinearGradient(0, -18, 0, 20);
      tg.addColorStop(0, "#c89652");
      tg.addColorStop(0.65, "#a37338");
      tg.addColorStop(1, "#704d24");
      ctx.fillStyle = tg;
      ctx.strokeStyle = "#4d3316";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(58, 8);
      ctx.quadraticCurveTo(36, 2, 26, -8);
      ctx.quadraticCurveTo(4, -20, -20, -10);
      ctx.lineTo(-22, 12);
      ctx.quadraticCurveTo(10, 18, 32, 10);
      ctx.quadraticCurveTo(46, 9, 58, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Near legs
      ctx.fillStyle = "#b07f40";
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(14, 6, 12, 20, 4) : ctx.rect(14, 6, 12, 20);
      ctx.roundRect ? ctx.roundRect(-14, 8, 11, 19, 4) : ctx.rect(-14, 8, 11, 19);
      ctx.fill();
      ctx.stroke();

      // Sculpted neck frill (scalloped crest)
      ctx.fillStyle = "#b8823e";
      ctx.beginPath();
      ctx.moveTo(-16, -8 + bob);
      ctx.quadraticCurveTo(-8, -30 + bob, -24, -28 + bob);
      ctx.quadraticCurveTo(-36, -24 + bob, -30, -4 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Head & beak
      ctx.fillStyle = "#c48f4a";
      ctx.beginPath();
      ctx.moveTo(-22, -12 + bob);
      ctx.quadraticCurveTo(-40, -10 + bob, -48, 2 + bob);
      ctx.quadraticCurveTo(-44, 10 + bob, -24, 8 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Three ivory horns
      ctx.fillStyle = "#f7eed6";
      ctx.strokeStyle = "#6e5534";
      ctx.lineWidth = 1.2;
      // Brow horns
      ctx.beginPath();
      ctx.moveTo(-28, -11 + bob);
      ctx.lineTo(-47, -23 + bob);
      ctx.lineTo(-32, -6 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Nose horn
      ctx.beginPath();
      ctx.moveTo(-43, -2 + bob);
      ctx.lineTo(-50, -9 + bob);
      ctx.lineTo(-40, 1 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eye
      ctx.fillStyle = "#1f1810";
      ctx.beginPath();
      ctx.arc(-32, -4 + bob, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }

  function drawArchaeopteryx(ctx, x, y, scale, t) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const flap = Math.sin(t * 5.2) * 10;

      // Long feathered tail
      ctx.fillStyle = "#2d7868";
      ctx.strokeStyle = "#17423a";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-10, 2);
      ctx.quadraticCurveTo(-30, 8, -44, 4);
      ctx.quadraticCurveTo(-34, -3, -10, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Far wing
      ctx.fillStyle = "#3f9680";
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.quadraticCurveTo(-14, -24 + flap * 0.7, 16, -18 + flap);
      ctx.quadraticCurveTo(10, -4, 4, 0);
      ctx.closePath();
      ctx.fill();

      // Body & head
      ctx.fillStyle = "#e5a654";
      ctx.beginPath();
      ctx.ellipse(2, 0, 12, 5.2, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2b7365";
      ctx.beginPath();
      ctx.arc(15, -3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f2cf7e";
      ctx.beginPath();
      ctx.moveTo(19, -4);
      ctx.lineTo(27, -2);
      ctx.lineTo(19, -1);
      ctx.closePath();
      ctx.fill();

      // Near banded feathered wing
      ctx.fillStyle = "#266e5e";
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.quadraticCurveTo(-16, -28 + flap, 10, -26 + flap * 1.1);
      ctx.quadraticCurveTo(14, -8, 6, 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f4e6c1";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4, -10 + flap * 0.4);
      ctx.lineTo(8, -14 + flap * 0.6);
      ctx.stroke();
    } finally {
      ctx.restore();
    }
  }

  function drawMesozoicEra(ctx, w, h, t) {
    try {
      ctx.save();
      // 1) Golden Jurassic-Cretaceous sky
      const sky = ctx.createLinearGradient(0, 0, 0, 195);
      sky.addColorStop(0, "#6ca8c9");
      sky.addColorStop(0.55, "#c9dbbc");
      sky.addColorStop(1, "#fae0a2");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, 200);

      drawSunGlow(ctx, 456, 62, 22, 92, "rgba(255, 250, 220, 0.96)", "rgba(255, 226, 152, 0.44)", "rgba(255, 210, 128, 0)");
      drawSoftCloud(ctx, ((t * 5 + 90) % (w + 150)) - 75, 48, 0.95, "#fff8e8", 0.72);
      drawSoftCloud(ctx, ((t * 3.8 + 310) % (w + 150)) - 75, 64, 1.15, "#fff2d6", 0.62);

      // Distant smoking volcano on left-mid horizon
      for (let i = 0; i < 4; i++) {
        const p = (t * 0.12 + i / 4) % 1;
        ctx.fillStyle = "rgba(155, 148, 140, " + ((1 - p) * 0.3).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(328 + p * 46, 108 - p * 38, safeR(7 + p * 16), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#8a9a98";
      ctx.beginPath();
      ctx.moveTo(0, 185);
      ctx.lineTo(110, 142);
      ctx.lineTo(220, 170);
      ctx.lineTo(286, 148);
      ctx.lineTo(324, 108);
      ctx.lineTo(334, 108);
      ctx.lineTo(378, 156);
      ctx.lineTo(465, 134);
      ctx.lineTo(w, 166);
      ctx.lineTo(w, 200);
      ctx.lineTo(0, 200);
      ctx.closePath();
      ctx.fill();

      // Gliding distant Pterosaur high in the warm sky
      const ptX = ((t * 24 + 140) % (w + 120)) - 60;
      const ptY = 72 + Math.sin(t * 2.2) * 6;
      ctx.save();
      ctx.translate(ptX, ptY);
      ctx.fillStyle = "#5c4d66";
      ctx.beginPath();
      ctx.moveTo(-26, -6 + Math.sin(t * 4) * 5);
      ctx.quadraticCurveTo(-8, -1, 0, -2);
      ctx.quadraticCurveTo(10, -4, 24, -10 + Math.sin(t * 4) * 5);
      ctx.quadraticCurveTo(12, 3, 2, 2);
      ctx.lineTo(14, 5);
      ctx.lineTo(-2, 4);
      ctx.quadraticCurveTo(-12, 4, -26, -6 + Math.sin(t * 4) * 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 2) Sunlit rolling Mesozoic plains & distant conifer treeline
      const midHill = ctx.createLinearGradient(0, 166, 0, 255);
      midHill.addColorStop(0, "#7ca66c");
      midHill.addColorStop(1, "#4e7c4e");
      ctx.fillStyle = midHill;
      ctx.beginPath();
      ctx.moveTo(0, 188);
      ctx.quadraticCurveTo(160, 164, 320, 186);
      ctx.quadraticCurveTo(455, 202, w, 174);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Conifer pines on left & right ridges
      function drawConifer(cx, cy, ch, col) {
        ctx.fillStyle = "#5e452e";
        ctx.fillRect(cx - 2.5, cy - ch * 0.25, 5, ch * 0.28);
        ctx.fillStyle = col;
        for (let k = 0; k < 3; k++) {
          const ty = cy - ch * (0.22 + k * 0.24);
          const tw = (18 - k * 4) * (ch / 56);
          ctx.beginPath();
          ctx.moveTo(cx, ty - ch * 0.34);
          ctx.lineTo(cx - tw, ty);
          ctx.lineTo(cx + tw, ty);
          ctx.closePath();
          ctx.fill();
        }
      }
      drawConifer(52, 212, 62, "#356642");
      drawConifer(84, 202, 48, "#3e754a");
      drawConifer(236, 198, 44, "#44784d");
      drawConifer(514, 206, 58, "#356642");
      drawConifer(540, 216, 46, "#2c5738");

      // Distant Tyrannosaurus silhouette striding along mid-ridge
      ctx.save();
      ctx.translate(290 + Math.sin(t * 0.5) * 8, 206);
      ctx.scale(0.55, 0.55);
      ctx.fillStyle = "#4d5c3a";
      ctx.beginPath();
      ctx.moveTo(-54, -4);
      ctx.quadraticCurveTo(-24, -14, 6, -12);
      ctx.quadraticCurveTo(18, -28, 32, -28);
      ctx.lineTo(44, -22);
      ctx.lineTo(36, -14);
      ctx.lineTo(20, -10);
      ctx.lineTo(14, 6);
      ctx.lineTo(2, 24);
      ctx.lineTo(-8, 24);
      ctx.lineTo(-4, 6);
      ctx.lineTo(-18, 22);
      ctx.lineTo(-26, 22);
      ctx.lineTo(-18, 2);
      ctx.quadraticCurveTo(-36, 0, -54, -4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3) Foreground warm sunlit valley meadow
      const fore = ctx.createLinearGradient(0, 224, 0, h);
      fore.addColorStop(0, "#9ec26e");
      fore.addColorStop(0.55, "#749e52");
      fore.addColorStop(1, "#4e753b");
      ctx.fillStyle = fore;
      ctx.beginPath();
      ctx.moveTo(0, 232);
      ctx.quadraticCurveTo(190, 214, 385, 236);
      ctx.quadraticCurveTo(485, 246, w, 228);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Winding sunlit river glint
      ctx.fillStyle = "rgba(138, 206, 210, 0.55)";
      ctx.beginPath();
      ctx.moveTo(220, 232);
      ctx.quadraticCurveTo(286, 244, 244, 268);
      ctx.quadraticCurveTo(212, 286, 274, h);
      ctx.lineTo(318, h);
      ctx.quadraticCurveTo(260, 286, 288, 264);
      ctx.quadraticCurveTo(314, 244, 246, 230);
      ctx.closePath();
      ctx.fill();

      // Cycad palm-like shrub on foreground left
      ctx.fillStyle = "#6e4e2d";
      ctx.fillRect(36, 272, 10, 26);
      ctx.strokeStyle = "#3f7d40";
      ctx.lineWidth = 3;
      for (let a = -2.4; a <= -0.6; a += 0.36) {
        ctx.beginPath();
        ctx.moveTo(41, 274);
        ctx.quadraticCurveTo(41 + Math.cos(a) * 18, 266 + Math.sin(a) * 16, 41 + Math.cos(a) * 32, 274 + Math.sin(a) * 18);
        ctx.stroke();
      }

      // 4) Hero Brachiosaurus grazing on left-mid meadow
      drawBrachiosaurus(ctx, 162, 236, 1.06, t);

      // 5) Hero Triceratops on sunlit right plain
      drawTriceratops(ctx, 412, 256, 1.12, t);

      // 6) Feathered Archaeopteryx gliding across warm sky
      const arX = 376 + Math.sin(t * 0.9) * 26;
      const arY = 104 + Math.cos(t * 1.6) * 8;
      drawArchaeopteryx(ctx, arX, arY, 1.08, t);

      drawVignette(ctx, w, h, 0.14);
    } finally {
      ctx.restore();
    }
  }


  // ====== 6. 新生代（6600 万 – 1 万年前 · 哺乳动物崛起） ======
  const cenoRng = makeRng(66006);
  const cenoFlowers = Array.from({ length: 34 }, function () {
    const cols = ["#ffd55a", "#f28c6b", "#fff5d6", "#a8d8ff", "#f6a6c1"];
    return {
      x: 18 + cenoRng() * 524,
      y: 234 + cenoRng() * 78,
      col: cols[Math.floor(cenoRng() * cols.length)],
      r: 1.8 + cenoRng() * 1.8,
      ph: cenoRng() * Math.PI * 2
    };
  });

  function drawMammoth(ctx, x, y, scale, t) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const step = Math.sin(t * 2.2) * 3;
      const trunkSwing = Math.sin(t * 1.6) * 5;

      // Ground shadow
      ctx.fillStyle = "rgba(48, 56, 36, 0.28)";
      ctx.beginPath();
      ctx.ellipse(2, 42, 56, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Far shaggy legs
      ctx.fillStyle = "#5c3923";
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-34 + step * 0.6, 12, 16, 30, 6) : ctx.rect(-34 + step * 0.6, 12, 16, 30);
      ctx.roundRect ? ctx.roundRect(14 - step * 0.6, 10, 17, 32, 6) : ctx.rect(14 - step * 0.6, 10, 17, 32);
      ctx.fill();

      // Shaggy cinnamon-brown woolly body with high domed shoulder & head
      const coatG = ctx.createLinearGradient(0, -48, 0, 26);
      coatG.addColorStop(0, "#9c633b");
      coatG.addColorStop(0.55, "#784828");
      coatG.addColorStop(1, "#4c2b17");
      ctx.fillStyle = coatG;
      ctx.strokeStyle = "#361e0f";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      // Tail
      ctx.moveTo(-48, 4);
      ctx.quadraticCurveTo(-50, -14, -30, -24);
      // High sloping back to domed skull
      ctx.quadraticCurveTo(-6, -34, 14, -40);
      ctx.quadraticCurveTo(32, -52, 46, -36);
      ctx.quadraticCurveTo(54, -24, 52, -6);
      // Shaggy belly fringe
      ctx.quadraticCurveTo(38, 16, 18, 18);
      ctx.quadraticCurveTo(-6, 22, -32, 16);
      ctx.quadraticCurveTo(-48, 14, -48, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Woolly fur texture tufts along belly & shoulder
      ctx.strokeStyle = "rgba(186, 128, 82, 0.36)";
      ctx.lineWidth = 1.5;
      for (let i = -30; i <= 32; i += 9) {
        ctx.beginPath();
        ctx.moveTo(i, 6);
        ctx.lineTo(i - 2, 15);
        ctx.stroke();
      }

      // Near shaggy legs
      ctx.fillStyle = "#7a4a2b";
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-24 - step * 0.6, 12, 17, 31, 6) : ctx.rect(-24 - step * 0.6, 12, 17, 31);
      ctx.roundRect ? ctx.roundRect(22 + step * 0.6, 10, 18, 33, 6) : ctx.rect(22 + step * 0.6, 10, 18, 33);
      ctx.fill();
      ctx.stroke();

      // Small woolly ear
      ctx.fillStyle = "#683c20";
      ctx.beginPath();
      ctx.ellipse(26, -24, 7, 10, 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Long swaying woolly trunk
      ctx.strokeStyle = "#754527";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(49, -16);
      ctx.quadraticCurveTo(64 + trunkSwing * 0.4, 2, 56 + trunkSwing, 22);
      ctx.quadraticCurveTo(52 + trunkSwing, 30, 62 + trunkSwing, 28);
      ctx.stroke();
      ctx.strokeStyle = "#3b2111";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(54, -14);
      ctx.quadraticCurveTo(68 + trunkSwing * 0.4, 2, 60 + trunkSwing, 22);
      ctx.stroke();

      // Iconic sweeping curved ivory tusks!
      ctx.strokeStyle = "#f7eed6";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(48, -6);
      ctx.quadraticCurveTo(72, 10, 88, -14);
      ctx.quadraticCurveTo(92, -24, 84, -30);
      ctx.stroke();
      ctx.strokeStyle = "#c9b68c";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(48, -4);
      ctx.quadraticCurveTo(72, 12, 89, -12);
      ctx.stroke();

      // Eye
      ctx.fillStyle = "#1c120a";
      ctx.beginPath();
      ctx.arc(41, -24, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(41.8, -24.8, 0.8, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }

  function drawSabertooth(ctx, x, y, scale, t) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const bob = Math.sin(t * 2.4) * 1;

      ctx.fillStyle = "rgba(44, 48, 30, 0.25)";
      ctx.beginPath();
      ctx.ellipse(0, 18, 28, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Muscular tawny-gold body (facing left)
      const sg = ctx.createLinearGradient(0, -16, 0, 16);
      sg.addColorStop(0, "#dfa356");
      sg.addColorStop(0.65, "#c28038");
      sg.addColorStop(1, "#8f5822");
      ctx.fillStyle = sg;
      ctx.strokeStyle = "#573514";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      // Short bobbed tail on right
      ctx.moveTo(30, -2);
      ctx.quadraticCurveTo(22, -12, 4, -10);
      ctx.quadraticCurveTo(-14, -14, -24, -6);
      ctx.lineTo(-22, 16);
      ctx.lineTo(-14, 16);
      ctx.lineTo(-12, 5);
      ctx.lineTo(10, 5);
      ctx.lineTo(14, 16);
      ctx.lineTo(22, 16);
      ctx.lineTo(22, 2);
      ctx.quadraticCurveTo(28, 4, 30, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Head & curved saber canines
      ctx.fillStyle = "#d9984a";
      ctx.beginPath();
      ctx.arc(-25, -7 + bob, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Ear
      ctx.beginPath();
      ctx.arc(-20, -15 + bob, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Ivory saber teeth!
      ctx.fillStyle = "#fff9e6";
      ctx.beginPath();
      ctx.moveTo(-31, -2 + bob);
      ctx.lineTo(-33, 8 + bob);
      ctx.lineTo(-28, 0 + bob);
      ctx.closePath();
      ctx.fill();
      // Eye
      ctx.fillStyle = "#1f150a";
      ctx.beginPath();
      ctx.arc(-28, -9 + bob, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }

  function drawCenozoicEra(ctx, w, h, t) {
    try {
      ctx.save();
      // 1) Crisp azure sky
      const sky = ctx.createLinearGradient(0, 0, 0, 190);
      sky.addColorStop(0, "#4c94cf");
      sky.addColorStop(0.55, "#95cbe9");
      sky.addColorStop(1, "#e6f2e4");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, 195);

      drawSunGlow(ctx, 466, 56, 18, 76, "rgba(255, 253, 232, 0.96)", "rgba(255, 240, 186, 0.36)", "rgba(255, 240, 186, 0)");
      drawSoftCloud(ctx, ((t * 6 + 60) % (w + 150)) - 75, 48, 1.0, "#ffffff", 0.85);
      drawSoftCloud(ctx, ((t * 4.2 + 270) % (w + 150)) - 75, 72, 1.2, "#f6fbff", 0.78);
      drawSoftCloud(ctx, ((t * 3 + 440) % (w + 150)) - 75, 44, 0.82, "#ffffff", 0.72);

      // 2) Distant snow-capped mountain range
      ctx.fillStyle = "#7e9bb5";
      ctx.beginPath();
      ctx.moveTo(0, 185);
      ctx.lineTo(74, 114);
      ctx.lineTo(136, 152);
      ctx.lineTo(222, 86);
      ctx.lineTo(304, 146);
      ctx.lineTo(382, 102);
      ctx.lineTo(458, 148);
      ctx.lineTo(526, 118);
      ctx.lineTo(w, 156);
      ctx.lineTo(w, 195);
      ctx.lineTo(0, 195);
      ctx.closePath();
      ctx.fill();

      // Sunlit snow caps on peaks
      const peaks = [[74, 114, 24], [222, 86, 36], [382, 102, 28], [526, 118, 22]];
      for (let i = 0; i < peaks.length; i++) {
        const pk = peaks[i];
        ctx.fillStyle = "#f4f9fc";
        ctx.beginPath();
        ctx.moveTo(pk[0], pk[1]);
        ctx.lineTo(pk[0] - pk[2] * 0.75, pk[1] + pk[2] * 0.85);
        ctx.lineTo(pk[0] - pk[2] * 0.15, pk[1] + pk[2] * 0.58);
        ctx.lineTo(pk[0] + pk[2] * 0.2, pk[1] + pk[2] * 0.88);
        ctx.lineTo(pk[0] + pk[2] * 0.85, pk[1] + pk[2] * 0.9);
        ctx.closePath();
        ctx.fill();
      }

      // Flock of modern birds soaring smoothly overhead
      for (let b = 0; b < 5; b++) {
        const bx = ((t * 28 + b * 24 + 80) % (w + 100)) - 50;
        const by = 66 + (b % 3) * 11 + Math.sin(t * 3 + b) * 3;
        const wing = Math.sin(t * 6.5 + b * 0.9) * 4;
        ctx.strokeStyle = "#2d4c66";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx - 7, by + wing);
        ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
        ctx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + wing);
        ctx.stroke();
      }

      // 3) Rolling green savanna foothills
      const midHill = ctx.createLinearGradient(0, 162, 0, 240);
      midHill.addColorStop(0, "#85ba6a");
      midHill.addColorStop(1, "#5c944c");
      ctx.fillStyle = midHill;
      ctx.beginPath();
      ctx.moveTo(0, 186);
      ctx.quadraticCurveTo(155, 160, 310, 184);
      ctx.quadraticCurveTo(450, 200, w, 174);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Foreground blooming wildflower meadow
      const meadow = ctx.createLinearGradient(0, 212, 0, h);
      meadow.addColorStop(0, "#a6cf68");
      meadow.addColorStop(0.55, "#7fae4c");
      meadow.addColorStop(1, "#527c36");
      ctx.fillStyle = meadow;
      ctx.beginPath();
      ctx.moveTo(0, 224);
      ctx.quadraticCurveTo(190, 202, 376, 226);
      ctx.quadraticCurveTo(480, 236, w, 216);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Sunlit rock outcrop on right for sabertooth
      ctx.fillStyle = "#9e9888";
      ctx.beginPath();
      ctx.moveTo(410, 286);
      ctx.quadraticCurveTo(445, 250, 496, 258);
      ctx.quadraticCurveTo(532, 266, 548, 294);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#bdb7a4";
      ctx.beginPath();
      ctx.moveTo(426, 276);
      ctx.quadraticCurveTo(452, 254, 496, 260);
      ctx.lineTo(484, 276);
      ctx.closePath();
      ctx.fill();

      // 4) Hero Woolly Mammoth & baby mammoth striding across meadow
      drawMammoth(ctx, 292, 240, 0.56, t + 1.2);
      drawMammoth(ctx, 172, 238, 1.12, t);

      // 5) Saber-toothed cat on right rocky outcrop
      drawSabertooth(ctx, 464, 246, 0.96, t);

      // 6) Swaying meadow grass & blooming wildflowers
      for (let i = 0; i < cenoFlowers.length; i++) {
        const fl = cenoFlowers[i];
        const sway = Math.sin(t * 2.1 + fl.ph) * 3;
        ctx.strokeStyle = "#487630";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(fl.x, fl.y + 8);
        ctx.quadraticCurveTo(fl.x + sway * 0.5, fl.y + 3, fl.x + sway, fl.y);
        ctx.stroke();
        ctx.fillStyle = fl.col;
        ctx.beginPath();
        ctx.arc(fl.x + sway, fl.y, safeR(fl.r), 0, Math.PI * 2);
        ctx.fill();
      }

      drawVignette(ctx, w, h, 0.12);
    } finally {
      ctx.restore();
    }
  }

  // ====== 7. 第四纪（30 万年前至今 · 人类与现代地球） ======
  const humanRng = makeRng(300007);
  const humanStars = Array.from({ length: 34 }, function () {
    return {
      x: 16 + humanRng() * 528,
      y: 12 + humanRng() * 108,
      r: 0.9 + humanRng() * 1.4,
      ph: humanRng() * Math.PI * 2
    };
  });
  const fireSparks = Array.from({ length: 18 }, function () {
    return {
      phase: humanRng(),
      sp: 0.25 + humanRng() * 0.3,
      drift: (humanRng() - 0.5) * 36,
      r: 1.0 + humanRng() * 1.6
    };
  });

  function drawExplorerFigure(ctx, x, y, scale, pose, t) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Warm firelight rim & silhouette cloak
      ctx.fillStyle = "#3a2822";
      // Tunic/cloak body
      ctx.beginPath();
      ctx.moveTo(-10, 26);
      ctx.quadraticCurveTo(-8, 0, -5, -10);
      ctx.lineTo(5, -10);
      ctx.quadraticCurveTo(9, 2, 11, 26);
      ctx.closePath();
      ctx.fill();

      // Warm firelight edge highlight
      ctx.strokeStyle = "rgba(255, 198, 118, 0.62)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (pose === "left") {
        ctx.moveTo(5, -10);
        ctx.quadraticCurveTo(9, 2, 10, 24);
      } else {
        ctx.moveTo(-5, -10);
        ctx.quadraticCurveTo(-8, 2, -9, 24);
      }
      ctx.stroke();

      // Head
      ctx.fillStyle = "#472f26";
      ctx.beginPath();
      ctx.arc(0, -17, 7, 0, Math.PI * 2);
      ctx.fill();

      // Pointing arm toward starry dawn sky (for standing explorer)
      if (pose === "point") {
        const wave = Math.sin(t * 1.4) * 2;
        ctx.strokeStyle = "#472f26";
        ctx.lineWidth = 3.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(4, -6);
        ctx.lineTo(18, -22 + wave);
        ctx.stroke();
        // Walking staff in left hand
        ctx.strokeStyle = "#6e4a30";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-8, -8);
        ctx.lineTo(-14, 28);
        ctx.stroke();
      } else if (pose === "left") {
        // Seated/crouching warming hands toward fire
        ctx.strokeStyle = "#472f26";
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(5, -4);
        ctx.lineTo(16, 2);
        ctx.stroke();
      }
    } finally {
      ctx.restore();
    }
  }

  function drawHumanEra(ctx, w, h, t) {
    try {
      ctx.save();
      // 1) Warm twilight-to-dawn panorama sky
      const sky = ctx.createLinearGradient(0, 0, 0, 188);
      sky.addColorStop(0, "#152548");
      sky.addColorStop(0.36, "#3a4572");
      sky.addColorStop(0.72, "#b56c69");
      sky.addColorStop(1, "#f6be76");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, 192);

      // Gentle dawn horizon glow
      drawSunGlow(ctx, 290, 174, 18, 128, "rgba(255, 240, 198, 0.85)", "rgba(255, 186, 118, 0.36)", "rgba(255, 168, 108, 0)");

      // Twinkling stars fading into dawn
      for (let i = 0; i < humanStars.length; i++) {
        const st = humanStars[i];
        const fade = clamp(1 - st.y / 122, 0.15, 1);
        const tw = (0.45 + 0.55 * Math.sin(t * 2.4 + st.ph)) * fade;
        ctx.fillStyle = "rgba(255, 250, 226, " + tw.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(st.x, st.y, safeR(st.r), 0, Math.PI * 2);
        ctx.fill();
      }

      // Delicate crescent moon in upper right
      ctx.fillStyle = "#fff4cf";
      ctx.beginPath();
      ctx.arc(478, 52, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#24345c";
      ctx.beginPath();
      ctx.arc(484, 48, 11.5, 0, Math.PI * 2);
      ctx.fill();

      // 2) Layered valley ridges & winding dawn river
      ctx.fillStyle = "#3c4b5c";
      ctx.beginPath();
      ctx.moveTo(0, 186);
      ctx.quadraticCurveTo(118, 138, 242, 172);
      ctx.quadraticCurveTo(366, 146, 476, 168);
      ctx.lineTo(w, 152);
      ctx.lineTo(w, 210);
      ctx.lineTo(0, 210);
      ctx.closePath();
      ctx.fill();

      // Lush mid-valley forest hills
      const valley = ctx.createLinearGradient(0, 170, 0, 256);
      valley.addColorStop(0, "#2f574b");
      valley.addColorStop(1, "#1e3d38");
      ctx.fillStyle = valley;
      ctx.beginPath();
      ctx.moveTo(0, 188);
      ctx.quadraticCurveTo(175, 168, 330, 196);
      ctx.quadraticCurveTo(458, 214, w, 182);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Winding river reflecting dawn gold
      const rivG = ctx.createLinearGradient(250, 182, 360, 260);
      rivG.addColorStop(0, "rgba(255, 206, 138, 0.78)");
      rivG.addColorStop(0.55, "rgba(186, 154, 132, 0.56)");
      rivG.addColorStop(1, "rgba(88, 128, 132, 0.45)");
      ctx.fillStyle = rivG;
      ctx.beginPath();
      ctx.moveTo(286, 182);
      ctx.quadraticCurveTo(232, 198, 298, 216);
      ctx.quadraticCurveTo(362, 232, 314, 258);
      ctx.lineTo(356, 258);
      ctx.quadraticCurveTo(394, 230, 326, 212);
      ctx.quadraticCurveTo(270, 198, 304, 182);
      ctx.closePath();
      ctx.fill();

      // Pine tree silhouettes framing left & right valley edges
      const pines = [[36, 218, 44], [64, 224, 34], [492, 212, 46], [526, 222, 38]];
      ctx.fillStyle = "#19332f";
      for (let i = 0; i < pines.length; i++) {
        const p = pines[i];
        ctx.beginPath();
        ctx.moveTo(p[0], p[1] - p[2]);
        ctx.lineTo(p[0] - p[2] * 0.34, p[1]);
        ctx.lineTo(p[0] + p[2] * 0.34, p[1]);
        ctx.closePath();
        ctx.fill();
      }

      // 3) Foreground grassy camp overlook
      const campG = ctx.createLinearGradient(0, 232, 0, h);
      campG.addColorStop(0, "#3d5e45");
      campG.addColorStop(0.55, "#284234");
      campG.addColorStop(1, "#182922");
      ctx.fillStyle = campG;
      ctx.beginPath();
      ctx.moveTo(0, 244);
      ctx.quadraticCurveTo(185, 220, 376, 248);
      ctx.quadraticCurveTo(480, 260, w, 242);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Gentle deer silhouette grazing on right meadow
      ctx.save();
      ctx.translate(454, 250);
      ctx.fillStyle = "#2b3b30";
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-8, 4, 2.5, 13);
      ctx.fillRect(5, 4, 2.5, 13);
      ctx.beginPath();
      ctx.moveTo(-8, -3);
      ctx.lineTo(-14, -14);
      ctx.lineTo(-19, -12);
      ctx.lineTo(-13, -7);
      ctx.closePath();
      ctx.fill();
      // Antlers
      ctx.strokeStyle = "#2b3b30";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-14, -14); ctx.lineTo(-12, -21);
      ctx.moveTo(-13, -17); ctx.lineTo(-17, -20);
      ctx.stroke();
      ctx.restore();

      // 4) Warm flickering campfire glow pool on ground
      const fireX = 212;
      const fireY = 278;
      const flick = 0.9 + 0.1 * Math.sin(t * 9.5) + 0.06 * Math.cos(t * 14.3);
      const glow = ctx.createRadialGradient(fireX, fireY - 8, 6, fireX, fireY, safeR(118 * flick));
      glow.addColorStop(0, "rgba(255, 206, 112, 0.56)");
      glow.addColorStop(0.45, "rgba(246, 134, 62, 0.24)");
      glow.addColorStop(1, "rgba(246, 134, 62, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(fireX, fireY, safeR(118 * flick), safeR(54 * flick), 0, 0, Math.PI * 2);
      ctx.fill();

      // Campfire stones & crossed logs
      ctx.fillStyle = "#5a4a3e";
      for (let s = -2; s <= 2; s++) {
        ctx.beginPath();
        ctx.ellipse(fireX + s * 9, fireY + 5, 5.5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "#4d2f1a";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(fireX - 16, fireY + 3); ctx.lineTo(fireX + 14, fireY - 3);
      ctx.moveTo(fireX + 16, fireY + 3); ctx.lineTo(fireX - 14, fireY - 3);
      ctx.stroke();

      // Dancing layered flames
      const fH = 26 * flick;
      ctx.fillStyle = "#f26b29";
      ctx.beginPath();
      ctx.moveTo(fireX - 12, fireY + 1);
      ctx.quadraticCurveTo(fireX - 14, fireY - fH * 0.6, fireX + Math.sin(t * 11) * 3, fireY - fH);
      ctx.quadraticCurveTo(fireX + 14, fireY - fH * 0.6, fireX + 12, fireY + 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffd35c";
      ctx.beginPath();
      ctx.moveTo(fireX - 7, fireY + 1);
      ctx.quadraticCurveTo(fireX - 8, fireY - fH * 0.45, fireX - Math.sin(t * 13) * 2, fireY - fH * 0.72);
      ctx.quadraticCurveTo(fireX + 8, fireY - fH * 0.45, fireX + 7, fireY + 1);
      ctx.closePath();
      ctx.fill();

      // Rising warm campfire sparks
      for (let i = 0; i < fireSparks.length; i++) {
        const sp = fireSparks[i];
        const p = (sp.phase + t * sp.sp) % 1;
        const sx = fireX + sp.drift * p + Math.sin(t * 4 + i) * 5;
        const sy = fireY - 14 - p * 86;
        ctx.fillStyle = "rgba(255, 224, 134, " + ((1 - p) * 0.92).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, safeR(sp.r * (1 - p * 0.5)), 0, Math.PI * 2);
        ctx.fill();
      }

      // 5) Early human explorers gathered around the campfire
      drawExplorerFigure(ctx, 162, 262, 1.0, "left", t);
      drawExplorerFigure(ctx, 266, 256, 1.05, "point", t);
      drawExplorerFigure(ctx, 238, 270, 0.72, "child", t);

      // Morning birds greeting the dawn
      for (let b = 0; b < 3; b++) {
        const bx = ((t * 18 + b * 28 + 310) % (w + 80)) - 40;
        const by = 128 + b * 9 + Math.sin(t * 3.5 + b) * 3;
        ctx.strokeStyle = "#3a384e";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(bx - 6, by + Math.sin(t * 6 + b) * 3);
        ctx.quadraticCurveTo(bx - 2, by - 3, bx, by);
        ctx.quadraticCurveTo(bx + 2, by - 3, bx + 6, by + Math.sin(t * 6 + b) * 3);
        ctx.stroke();
      }

      drawVignette(ctx, w, h, 0.16);
    } finally {
      ctx.restore();
    }
  }

  const ERA_RENDERERS = {
    origin: drawOriginEra,
    cambrian: drawCambrianEra,
    devonian: drawDevonianEra,
    carboniferous: drawCarboniferousEra,
    mesozoic: drawMesozoicEra,
    cenozoic: drawCenozoicEra,
    human: drawHumanEra
  };


  // ====== 8. 活化石精装卡片视觉（实拍照片 + 绘本级分层矢量插画） ======
  const LF_ART = {
    "银杏": '<img class="lf-photo" src="images/plants/Ginkgo.webp" alt="银杏叶实拍" loading="lazy">',
    "鸭嘴兽": '<img class="lf-photo" src="images/animals/platypus.webp" alt="鸭嘴兽实拍" loading="lazy">',
    "腔棘鱼":
      '<img class="lf-photo" src="images/storybook/lf-coelacanth.webp" alt="腔棘鱼绘本插画" loading="lazy">',
    "腔棘鱼__vector":
      '<svg class="lf-svg" viewBox="0 0 80 80" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="lf-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e6a82"/><stop offset="100%" stop-color="#0b2e40"/></linearGradient>' +
          '<linearGradient id="lf-coel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4ba0ba"/><stop offset="55%" stop-color="#256782"/><stop offset="100%" stop-color="#133d52"/></linearGradient>' +
        '</defs>' +
        '<rect width="80" height="80" rx="12" fill="url(#lf-sea)"/>' +
        '<circle cx="16" cy="18" r="2.2" fill="#9be4f5" opacity=".45"/><circle cx="24" cy="12" r="1.4" fill="#c2f2ff" opacity=".55"/>' +
        '<path d="M18 42 L6 28 Q11 42 6 56 L18 42 Z" fill="#3a86a1" stroke="#0d2c3b" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M9 42 L3 38 L3 46 Z" fill="#63b5cc"/>' +
        '<path d="M36 27 Q43 15 51 22 Q49 30 43 32 Z" fill="#4696b0" stroke="#0d2c3b" stroke-width="1.4"/>' +
        '<path d="M26 51 Q22 63 32 61 Q36 57 35 50 Z" fill="#4696b0" stroke="#0d2c3b" stroke-width="1.4"/>' +
        '<path d="M46 50 Q48 64 58 60 Q60 55 54 48 Z" fill="#52a4bd" stroke="#0d2c3b" stroke-width="1.4"/>' +
        '<path d="M15 42 Q32 23 58 30 Q72 34 73 42 Q71 50 56 54 Q32 60 15 42 Z" fill="url(#lf-coel)" stroke="#0d2c3b" stroke-width="1.8"/>' +
        '<path d="M55 32 Q59 42 54 51" fill="none" stroke="#0f3345" stroke-width="1.6"/>' +
        '<g fill="#c9f1fa" opacity=".78"><circle cx="29" cy="40" r="1.7"/><circle cx="36" cy="36" r="2"/><circle cx="43" cy="43" r="1.8"/><circle cx="48" cy="37" r="1.6"/><circle cx="39" cy="47" r="1.5"/></g>' +
        '<circle cx="62" cy="38" r="3.2" fill="#f7efc8" stroke="#0d2c3b" stroke-width="1.2"/><circle cx="62.8" cy="38" r="1.5" fill="#10222b"/><circle cx="63.4" cy="37.2" r=".7" fill="#fff"/>' +
      '</svg>',
    "鲎（hòu）":
      '<img class="lf-photo" src="images/storybook/lf-horseshoe-crab.webp" alt="鲎绘本插画" loading="lazy">',
    "鲎（hòu）__vector":
      '<svg class="lf-svg" viewBox="0 0 80 80" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="lf-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3c8a96"/><stop offset="52%" stop-color="#c4a777"/><stop offset="100%" stop-color="#9e7f50"/></linearGradient>' +
          '<linearGradient id="lf-shell" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#b58d5e"/><stop offset="55%" stop-color="#85613b"/><stop offset="100%" stop-color="#52391f"/></linearGradient>' +
        '</defs>' +
        '<rect width="80" height="80" rx="12" fill="url(#lf-sand)"/>' +
        '<path d="M0 38 Q20 34 40 39 Q60 43 80 37 L80 44 Q60 49 40 45 Q20 41 0 45 Z" fill="#e6f7f5" opacity=".45"/>' +
        '<ellipse cx="40" cy="45" rx="22" ry="18" fill="#3a2815" opacity=".24"/>' +
        '<path d="M40 53 L40 74" stroke="#422c16" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M40 53 L40 73" stroke="#967048" stroke-width="1.3" stroke-linecap="round"/>' +
        '<path d="M24 38 L56 38 L51 54 L40 57 L29 54 Z" fill="#735130" stroke="#3b2613" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M16 39 C16 14 64 14 64 39 L55 44 L40 40 L25 44 Z" fill="url(#lf-shell)" stroke="#3b2613" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M26 26 Q40 20 54 26" fill="none" stroke="#d9b789" stroke-width="1.6" opacity=".55"/>' +
        '<path d="M40 21 L40 52" stroke="#4d341c" stroke-width="1.4" opacity=".65"/>' +
        '<circle cx="28" cy="29" r="2.2" fill="#1e1710"/><circle cx="52" cy="29" r="2.2" fill="#1e1710"/>' +
        '<circle cx="28.6" cy="28.4" r=".7" fill="#fff"/><circle cx="52.6" cy="28.4" r=".7" fill="#fff"/>' +
      '</svg>'
  };

  function renderLivingFossilMedia(lf) {
    return LF_ART[lf.name] || lf.svg;
  }


  // ====== 9A. 七大时代绘本插画底图 + 轻量环境动画（气泡 / 光尘 / 水面波光） ======
  const ERA_STORYBOOK = {
    origin: "./images/storybook/era-1-origin.webp",
    cambrian: "./images/storybook/era-2-cambrian.webp",
    devonian: "./images/storybook/era-3-devonian.webp",
    carboniferous: "./images/storybook/era-4-carboniferous.webp",
    mesozoic: "./images/storybook/era-5-mesozoic.webp",
    cenozoic: "./images/storybook/era-6-cenozoic.webp",
    human: "./images/storybook/era-7-human.webp"
  };
  // 每个时代的环境动画类型：水下气泡、林间光尘、陆地暖光尘
  const ERA_AMBIENT = {
    origin: "water",
    cambrian: "water",
    devonian: "water",
    carboniferous: "forest",
    mesozoic: "land",
    cenozoic: "land",
    human: "land"
  };
  const eraStoryImages = {};
  const eraStoryWaiters = [];
  let eraStoryRequested = false;
  function loadEraStoryImages(onEach) {
    if (onEach) eraStoryWaiters.push(onEach);
    if (eraStoryRequested) return;
    eraStoryRequested = true;
    Object.keys(ERA_STORYBOOK).forEach(function (id) {
      const img = new Image();
      img.decoding = "async";
      img.onload = function () {
        eraStoryImages[id] = img;
        eraStoryWaiters.forEach(function (fn) { fn(id); });
      };
      img.src = ERA_STORYBOOK[id];
    });
  }
  function drawImageCover(ctx, img, w, h) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const scale = Math.max(w / iw, h / ih);
    const sw = w / scale;
    const sh = h / scale;
    ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, w, h);
  }
  const eraAmbientRng = makeRng(90210);
  const ERA_MOTES = Array.from({ length: 34 }, function () {
    return {
      x: eraAmbientRng(),
      y: eraAmbientRng(),
      r: 1.2 + eraAmbientRng() * 2.6,
      sp: 0.035 + eraAmbientRng() * 0.06,
      ph: eraAmbientRng() * 6.28,
      drift: 4 + eraAmbientRng() * 8
    };
  });
  function drawEraAmbient(ctx, w, h, t, kind) {
    try {
      ctx.save();
      if (kind === "water") {
        // 轻柔的水面波光
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 5; i++) {
          const y = h * (0.08 + i * 0.07) + Math.sin(t * 0.7 + i * 1.3) * 3;
          const g = ctx.createLinearGradient(0, y - 6, 0, y + 6);
          g.addColorStop(0, "rgba(255,246,210,0)");
          g.addColorStop(0.5, "rgba(255,246,210," + (0.07 + 0.04 * Math.sin(t * 1.1 + i)).toFixed(3) + ")");
          g.addColorStop(1, "rgba(255,246,210,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(0, y);
          for (let x = 0; x <= w; x += 20) {
            ctx.lineTo(x, y + Math.sin(x * 0.02 + t * 0.9 + i) * 3);
          }
          ctx.lineTo(w, y + 10);
          ctx.lineTo(0, y + 10);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";
        // 上升的小气泡
        ERA_MOTES.forEach(function (m, i) {
          if (i % 2) return;
          const p = (m.y + t * m.sp * 1.6) % 1;
          const x = m.x * w + Math.sin(t * 0.9 + m.ph) * m.drift;
          const y = h + 6 - p * (h + 12);
          const a = Math.sin(p * Math.PI) * 0.55;
          ctx.strokeStyle = "rgba(235,250,255," + a.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, m.r * 1.3, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255," + (a * 0.6).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(x - m.r * 0.4, y - m.r * 0.4, m.r * 0.35, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // 漂浮的暖色光尘（森林偏绿金，陆地偏金）
        ctx.globalCompositeOperation = "lighter";
        const rgb = kind === "forest" ? "226,255,170" : "255,236,170";
        ERA_MOTES.forEach(function (m) {
          const p = (m.y + t * m.sp) % 1;
          const x = m.x * w + Math.sin(t * 0.6 + m.ph) * m.drift * 1.6;
          const y = h * (1 - p) + Math.cos(t * 0.5 + m.ph) * 4;
          const a = Math.sin(p * Math.PI) * (0.35 + 0.3 * Math.sin(t * 1.7 + m.ph));
          if (a <= 0.02) return;
          const rr = m.r * 2.4;
          const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
          g.addColorStop(0, "rgba(" + rgb + "," + a.toFixed(3) + ")");
          g.addColorStop(1, "rgba(" + rgb + ",0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, rr, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    } finally {
      ctx.restore();
    }
  }
  // 绘制某个时代：优先绘本插画；插画尚未加载时退回原 Canvas 绘制，避免空白
  function drawEraStorybook(ctx, eraId, w, h, t, alpha) {
    const img = eraStoryImages[eraId];
    ctx.save();
    if (alpha != null) ctx.globalAlpha = alpha;
    if (img) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      drawImageCover(ctx, img, w, h);
      drawEraAmbient(ctx, w, h, t, ERA_AMBIENT[eraId] || "land");
      drawVignette(ctx, w, h, 0.14);
    } else {
      const fn = ERA_RENDERERS[eraId] || drawOriginEra;
      fn(ctx, w, h, t);
    }
    ctx.restore();
  }

  // ====== 9. 交互控制与 HiDPI 动画主循环 ======
  function initTimeline() {
    const root = document.getElementById("life-timeline");
    if (!root || !window.LIFE_P1) return;
    const P1 = window.LIFE_P1;
    const eras = P1.TIMELINE_ERAS;
    let idx = 0;

    root.innerHTML =
      '<div class="card p1-card tl-hero">' +
        '<div class="tl-head">' +
          '<div><h2 class="section-title">38 亿年生命演化长河</h2><p class="section-sub">拖动滑块或点击年代节点，穿越地球生命从单细胞到恐龙与人类的奇幻旅程。</p></div>' +
          '<div class="tl-nav-btns"><button type="button" class="p1-btn ghost" id="tl-prev">上一时代</button><button type="button" class="p1-btn primary" id="tl-next">下一时代</button></div>' +
        '</div>' +
        '<div class="tl-scrubber">' +
          '<input type="range" id="tl-range" min="0" max="' + (eras.length - 1) + '" value="0" aria-label="切换地质年代">' +
          '<div class="tl-stops" id="tl-stops">' +
            eras.map(function (e, i) {
              return '<button type="button" class="tl-stop' + (i === 0 ? " on" : "") + '" data-i="' + i + '"><span class="dot"></span><b>' + e.shortTime + '</b><small>' + e.era.split(" · ")[0] + '</small></button>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="tl-stage" id="tl-stage">' +
          '<div class="tl-art">' +
            '<canvas class="tl-canvas" id="tl-canvas" width="560" height="320" aria-label="地质年代生态插画"></canvas>' +
            '<span class="tl-badge" id="tl-badge"></span>' +
          '</div>' +
          '<div class="tl-body" id="tl-body"></div>' +
        '</div>' +
      '</div>' +
      '<div class="tl-extras">' +
        '<div class="card p1-card">' +
          '<div class="p1-card-head"><div><h3 class="p1-h3">五次生物大灭绝</h3><p class="p1-sub">生命长河并不总是一帆风顺，每次低谷后又会绽放新的演化奇迹。</p></div>' +
          P1.audio.btn("p1-extinction", "听故事", "地球历史上发生过五次规模巨大的生物大灭绝。最惨烈的是二叠纪末的超级火山喷发，最著名的是六千六百万年前小行星撞击导致非鸟恐龙灭绝。但每次危机过后，幸存下来的生命又会重新繁盛起来。") + '</div>' +
          '<div class="ext-list">' +
            P1.EXTINCTIONS.map(function (x, i) {
              return '<div class="ext-item"><span class="ext-num">第' + (i + 1) + '次</span><div><b>' + x.name + ' · ' + x.when + '</b><p>' + x.cause + '</p></div></div>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="card p1-card">' +
          '<div class="p1-card-head"><div><h3 class="p1-h3">穿越亿年的「活化石」</h3><p class="p1-sub">它们几乎保留了亿万年前祖先的模样，至今仍和我们同住地球。</p></div>' +
          P1.audio.btn("p1-living-fossils", "听故事", "有些生物特别顽强，历经几亿年沧海桑田，模样却几乎没有大变化，科学家把它们叫做活化石。比如恐龙时代就有的银杏、躲在深海的腔棘鱼、长着蓝色血液的鲎，还有会下蛋却给宝宝喂奶的鸭嘴兽。") + '</div>' +
          '<div class="lf-grid">' +
            P1.LIVING_FOSSILS.map(function (lf) {
              return '<article class="lf-card"><div class="lf-ico">' + renderLivingFossilMedia(lf) + '</div><div><div class="lf-top"><h4>' + lf.name + '</h4><span>' + lf.age + '</span></div><p>' + lf.fact + '</p></div></article>';
            }).join("") +
          '</div>' +
        '</div>' +
      '</div>';

    const range = document.getElementById("tl-range");
    const stops = document.getElementById("tl-stops");
    const canvas = document.getElementById("tl-canvas");
    const badge = document.getElementById("tl-badge");
    const body = document.getElementById("tl-body");
    const W = 560;
    const H = 320;

    let rafId = null;
    let lastTs = 0;
    let simTime = 0;
    let isVisible = true;
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let shownEraId = null;      // 当前画面上的时代
    let fadeFromId = null;      // 正在淡出的上一时代
    let fadeStart = 0;
    const FADE_SEC = 0.65;

    function drawFrame() {
      const e = eras[idx];
      const ctx = setupHiDPI(canvas, W, H);
      ctx.clearRect(0, 0, W, H);
      if (shownEraId == null) shownEraId = e.id;
      if (e.id !== shownEraId) {
        fadeFromId = shownEraId;
        shownEraId = e.id;
        fadeStart = simTime;
      }
      let fade = fadeFromId ? (simTime - fadeStart) / FADE_SEC : 1;
      if (reducedMotion) fade = 1;
      if (fadeFromId && fade < 1) {
        drawEraStorybook(ctx, fadeFromId, W, H, simTime, 1);
        // smoothstep 让交叉淡入更柔和
        const k = clamp(fade, 0, 1);
        drawEraStorybook(ctx, shownEraId, W, H, simTime, k * k * (3 - 2 * k));
      } else {
        fadeFromId = null;
        drawEraStorybook(ctx, shownEraId, W, H, simTime, 1);
      }
    }

    function stopLoop() {
      if (rafId != null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTs = 0;
    }

    function tick(ts) {
      if (!isVisible || document.hidden || !canvas.isConnected) {
        stopLoop();
        return;
      }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      simTime += dt;
      drawFrame();
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (reducedMotion) {
        drawFrame();
        return;
      }
      // 交叉淡入尚未结束时也继续动画

      if (rafId == null && isVisible && !document.hidden) {
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    function renderEra(i) {
      idx = (i + eras.length) % eras.length;
      range.value = String(idx);
      const e = eras[idx];
      stops.querySelectorAll(".tl-stop").forEach(function (b, bi) {
        b.classList.toggle("on", bi === idx);
        b.setAttribute("aria-pressed", bi === idx ? "true" : "false");
      });
      badge.textContent = e.time;
      body.innerHTML =
        '<div class="tl-eyebrow">' + e.era + '</div>' +
        '<h3>' + e.title + '</h3>' +
        '<p class="tl-summary">' + e.summary + '</p>' +
        '<p class="tl-story">' + e.story + '</p>' +
        '<div class="tl-creatures">' +
          e.creatures.map(function (c) {
            return '<span class="tl-chip"><b>' + c.name + '</b><em>' + c.role + '</em></span>';
          }).join("") +
        '</div>' +
        '<div class="tl-actions">' + P1.audio.btn(e.audio, "听这一时代讲解", e.era + "，" + e.time + "。" + e.story) + '</div>';
      drawFrame();
      startLoop();
    }

    range.addEventListener("input", function () { renderEra(Number(range.value)); });
    stops.addEventListener("click", function (ev) {
      const b = ev.target.closest(".tl-stop");
      if (b) renderEra(Number(b.dataset.i));
    });
    document.getElementById("tl-prev").addEventListener("click", function () { renderEra(idx - 1); });
    document.getElementById("tl-next").addEventListener("click", function () { renderEra(idx + 1); });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopLoop(); else startLoop();
    });
    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(function (entries) {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
        if (isVisible) startLoop(); else stopLoop();
      }, { threshold: 0.05 });
      io.observe(canvas);
    }

    loadEraStoryImages(function () {
      drawFrame();
      startLoop();
    });

    renderEra(0);
  }

  // Expose helper for automated visual inspection / contact-sheet rendering
  window._renderTimelineEraToCanvas = function (eraId, canvas, t) {
    const W = 560;
    const H = 320;
    const ctx = setupHiDPI(canvas, W, H);
    ctx.clearRect(0, 0, W, H);
    loadEraStoryImages(null);
    drawEraStorybook(ctx, eraId, W, H, t == null ? 1.8 : t, 1);
  };

  window.initLifeTimeline = initTimeline;
})();
