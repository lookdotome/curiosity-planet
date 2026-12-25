/* 生命馆第一期：体型大比拼 + 小小考古学家（12种化石盲盒与发现图鉴 · 绘本精装版） */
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
  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(Math.max(0, r || 0), Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function drawContactShadow(ctx, cx, baseY, rx, ry, alpha) {
    try {
      ctx.save();
      const arx = safeR(rx);
      const ary = safeR(ry);
      const g = ctx.createRadialGradient(cx, baseY + 1, arx * 0.1, cx, baseY + 1, arx);
      g.addColorStop(0, "rgba(42, 34, 22, " + (alpha == null ? 0.24 : alpha) + ")");
      g.addColorStop(0.65, "rgba(42, 34, 22, " + ((alpha == null ? 0.24 : alpha) * 0.42) + ")");
      g.addColorStop(1, "rgba(42, 34, 22, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 1, arx, ary, 0, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }
  // 恐龙身高尺绘本全景底图：草地与前景地面的交界线位于图片高度的约 76.5% 处
  let scaleBackdropImg = null;
  const SCALE_BG_HORIZON = 0.765;
  (function loadScaleBackdrop() {
    const img = new Image();
    img.decoding = "async";
    img.onload = function () {
      scaleBackdropImg = img;
      const root = document.getElementById("dino-scale");
      if (root && typeof root.__rerender === "function") root.__rerender();
    };
    img.src = "./images/storybook/dino-scale-bg.webp";
  })();

  function drawScaleBackdrop(ctx, w, h, groundY, maxM, pxPerM) {
    try {
      ctx.save();
      if (scaleBackdropImg) {
        const img = scaleBackdropImg;
        const iw = img.naturalWidth, ih = img.naturalHeight;
        const horizonPx = ih * SCALE_BG_HORIZON;
        // 缩放以保证铺满宽度，且地平线上下都能覆盖画布
        const scale = Math.max(w / iw, groundY / horizonPx, (h - groundY) / (ih - horizonPx));
        const dw = iw * scale, dh = ih * scale;
        const dx = (w - dw) / 2;
        const dy = groundY - horizonPx * scale;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
      // Warm museum-meets-storybook sky
      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, "#e6f2ec");
      sky.addColorStop(0.55, "#f4f7ee");
      sky.addColorStop(1, "#fbf4e3");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, groundY);

      // Soft warm sun glow in top-right
      const sun = ctx.createRadialGradient(w * 0.84, 52, 8, w * 0.84, 52, 130);
      sun.addColorStop(0, "rgba(255, 241, 194, 0.72)");
      sun.addColorStop(0.5, "rgba(255, 236, 180, 0.22)");
      sun.addColorStop(1, "rgba(255, 236, 180, 0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, groundY);

      // Soft distant storybook hills (two gentle layers)
      ctx.fillStyle = "rgba(182, 206, 188, 0.32)";
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.quadraticCurveTo(w * 0.18, groundY - 52, w * 0.38, groundY - 22);
      ctx.quadraticCurveTo(w * 0.62, groundY - 64, w * 0.84, groundY - 26);
      ctx.quadraticCurveTo(w * 0.94, groundY - 38, w, groundY - 18);
      ctx.lineTo(w, groundY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(155, 186, 158, 0.25)";
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.quadraticCurveTo(w * 0.25, groundY - 24, w * 0.52, groundY - 12);
      ctx.quadraticCurveTo(w * 0.78, groundY - 34, w, groundY - 10);
      ctx.lineTo(w, groundY);
      ctx.closePath();
      ctx.fill();

      // Subtle drifting storybook clouds
      ctx.fillStyle = "rgba(255, 255, 255, 0.62)";
      const clouds = [
        [w * 0.24, 48, 30],
        [w * 0.58, 36, 24],
        [w * 0.78, 66, 20]
      ];
      clouds.forEach(function (c) {
        ctx.beginPath();
        ctx.ellipse(c[0], c[1], c[2] * 1.4, c[2] * 0.48, 0, 0, Math.PI * 2);
        ctx.ellipse(c[0] - c[2] * 0.65, c[1] + 3, c[2] * 0.8, c[2] * 0.36, 0, 0, Math.PI * 2);
        ctx.ellipse(c[0] + c[2] * 0.7, c[1] + 4, c[2] * 0.85, c[2] * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Warm museum earth / meadow strip at groundY
      const earth = ctx.createLinearGradient(0, groundY, 0, h);
      earth.addColorStop(0, "#e6dfc6");
      earth.addColorStop(0.28, "#f0ead6");
      earth.addColorStop(1, "#f6f2e6");
      ctx.fillStyle = earth;
      ctx.fillRect(0, groundY, w, h - groundY);

      // Soft grass-edge ribbon along groundY
      ctx.fillStyle = "#bfd1a8";
      ctx.fillRect(0, groundY - 2, w, 5);
      ctx.strokeStyle = "#8ca87d";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      // Tiny decorative grass tufts along ground
      const rng = makeRng(20261222);
      ctx.strokeStyle = "rgba(104, 138, 92, 0.45)";
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 24; i++) {
        const gx = 68 + rng() * (w - 86);
        const gh = 3 + rng() * 4;
        ctx.beginPath();
        ctx.moveTo(gx, groundY);
        ctx.lineTo(gx - 2, groundY - gh);
        ctx.moveTo(gx, groundY);
        ctx.lineTo(gx + 2, groundY - gh * 0.85);
        ctx.stroke();
      }

      }

      // Crisp museum height ruler on the left
      const rulerX = 52;
      const step = maxM > 12 ? 3 : (maxM > 7 ? 2 : (maxM > 2.4 ? 1 : 0.5));
      ctx.strokeStyle = "rgba(74, 98, 86, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(rulerX, 16);
      ctx.lineTo(rulerX, groundY);
      ctx.stroke();

      ctx.font = "600 11px system-ui, -apple-system, 'PingFang SC', sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let m = 0; m <= maxM + 0.001; m += step) {
        const y = groundY - m * pxPerM;
        if (y < 18) break;
        // Faint horizontal guide
        ctx.save();
        ctx.strokeStyle = m === 0 ? "rgba(74,98,86,0.35)" : "rgba(74, 98, 86, 0.14)";
        ctx.setLineDash(m === 0 ? [] : [4, 5]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rulerX, y);
        ctx.lineTo(w - 14, y);
        ctx.stroke();
        ctx.restore();

        // Ruler tick
        ctx.strokeStyle = "#5f7a6d";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(rulerX - 6, y);
        ctx.lineTo(rulerX, y);
        ctx.stroke();

        // Ruler label
        ctx.fillStyle = "#526a5e";
        const lbl = Number.isInteger(m) ? m + "m" : m.toFixed(1) + "m";
        ctx.fillText(lbl, rulerX - 9, y);
      }
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
    } finally {
      ctx.restore();
    }
  }


  // ====== 1. 体型大比拼：三大参照物绘本插画 ======
  function drawKidIllustration(ctx, cx, baseY, pxPerM) {
    try {
      ctx.save();
      const h = Math.max(36, 1.2 * pxPerM);
      const s = h / 100; // normalized to 100px tall figure
      drawContactShadow(ctx, cx, baseY, 18 * s, 4.5 * s, 0.24);

      ctx.translate(cx, baseY);
      ctx.scale(s, s);

      // Backpack peeking behind torso
      ctx.fillStyle = "#2d7d68";
      ctx.strokeStyle = "#19473b";
      ctx.lineWidth = 1.8;
      roundRectPath(ctx, -17, -64, 14, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f2b84b";
      roundRectPath(ctx, -16, -54, 10, 7, 2.5);
      ctx.fill();

      // Legs
      ctx.fillStyle = "#f4c39c";
      ctx.strokeStyle = "#6e4630";
      ctx.lineWidth = 1.5;
      roundRectPath(ctx, -9.5, -24, 7, 17, 3);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 2.5, -24, 7, 17, 3);
      ctx.fill();
      ctx.stroke();

      // Socks
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-9.5, -11, 7, 4);
      ctx.fillRect(2.5, -11, 7, 4);

      // Sneakers
      function drawShoe(sx, dir) {
        ctx.fillStyle = "#d9534f";
        ctx.strokeStyle = "#5c1f1d";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx - 4, -7);
        ctx.lineTo(sx + 5 * dir, -7);
        ctx.quadraticCurveTo(sx + 10 * dir, -6.5, sx + 10 * dir, -1.5);
        ctx.lineTo(sx - 5, -1.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // White sole
        ctx.fillStyle = "#f7f4ec";
        ctx.fillRect(sx - 5, -3, 15, 2.2);
      }
      drawShoe(-6, -1);
      drawShoe(6, 1);

      // Khaki explorer shorts
      ctx.fillStyle = "#6d8460";
      ctx.strokeStyle = "#31422a";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, -37);
      ctx.lineTo(12, -37);
      ctx.lineTo(13.5, -22);
      ctx.lineTo(2, -22);
      ctx.lineTo(0, -28);
      ctx.lineTo(-2, -22);
      ctx.lineTo(-13.5, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Warm amber-orange T-shirt with subtle gradient
      const shirtGrad = ctx.createLinearGradient(-12, -66, 12, -36);
      shirtGrad.addColorStop(0, "#f59d3d");
      shirtGrad.addColorStop(1, "#d97724");
      ctx.fillStyle = shirtGrad;
      ctx.strokeStyle = "#7a3d10";
      ctx.lineWidth = 1.6;
      roundRectPath(ctx, -12.5, -66, 25, 31, 7);
      ctx.fill();
      ctx.stroke();

      // White stripe on T-shirt
      ctx.fillStyle = "rgba(255, 248, 232, 0.85)";
      ctx.fillRect(-11.5, -52, 23, 4.5);

      // Backpack shoulder straps
      ctx.strokeStyle = "#225c4d";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-8, -65);
      ctx.lineTo(-7, -38);
      ctx.moveTo(8, -65);
      ctx.lineTo(7, -38);
      ctx.stroke();

      // Arms (left relaxed, right waving happily!)
      ctx.strokeStyle = "#6e4630";
      ctx.fillStyle = "#f4c39c";
      ctx.lineWidth = 1.5;
      // Left arm
      ctx.beginPath();
      ctx.moveTo(-12, -61);
      ctx.quadraticCurveTo(-20, -50, -17, -40);
      ctx.lineTo(-12, -41);
      ctx.quadraticCurveTo(-14, -50, -10, -56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Right waving arm
      ctx.beginPath();
      ctx.moveTo(12, -61);
      ctx.quadraticCurveTo(23, -64, 24, -77);
      ctx.lineTo(19, -78);
      ctx.quadraticCurveTo(18, -68, 10, -65);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Hand
      ctx.beginPath();
      ctx.arc(21.5, -79, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Neck & Head
      ctx.fillStyle = "#f5c7a1";
      ctx.fillRect(-4, -71, 8, 7);
      const headGrad = ctx.createRadialGradient(-3, -84, 3, 0, -81, 16);
      headGrad.addColorStop(0, "#ffe0c2");
      headGrad.addColorStop(1, "#f0b98e");
      ctx.fillStyle = headGrad;
      ctx.strokeStyle = "#6e4630";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -81, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Hair tuft
      ctx.fillStyle = "#3b271c";
      ctx.beginPath();
      ctx.arc(0, -84, 13.2, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();

      // Expressive smiling face
      ctx.fillStyle = "#2b1d16";
      ctx.beginPath();
      ctx.arc(-4.5, -80.5, 1.6, 0, Math.PI * 2);
      ctx.arc(4.8, -80.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
      // Eye catchlights
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-5, -81.1, 0.55, 0, Math.PI * 2);
      ctx.arc(4.3, -81.1, 0.55, 0, Math.PI * 2);
      ctx.fill();
      // Rosy cheeks
      ctx.fillStyle = "rgba(232, 118, 102, 0.45)";
      ctx.beginPath();
      ctx.ellipse(-7.8, -77.5, 2.6, 1.5, 0, 0, Math.PI * 2);
      ctx.ellipse(8.0, -77.5, 2.6, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Smile
      ctx.strokeStyle = "#7a3b2a";
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0.2, -77.5, 4.2, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();

      // Explorer sun hat
      ctx.fillStyle = "#e5c37e";
      ctx.strokeStyle = "#7d5c28";
      ctx.lineWidth = 1.6;
      // Hat crown
      ctx.beginPath();
      ctx.moveTo(-12, -89);
      ctx.quadraticCurveTo(-11, -101, 0, -101);
      ctx.quadraticCurveTo(11, -101, 12, -89);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Hat band
      ctx.fillStyle = "#2d7d68";
      ctx.fillRect(-11.5, -92.5, 23, 3.5);
      // Hat brim
      ctx.fillStyle = "#edd092";
      ctx.beginPath();
      ctx.ellipse(0, -89, 20, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } finally {
      ctx.restore();
    }
  }

  function drawElephantIllustration(ctx, cx, baseY, pxPerM) {
    try {
      ctx.save();
      const h = Math.max(44, 3.3 * pxPerM);
      const s = h / 100; // normalized to 100px shoulder/top height
      drawContactShadow(ctx, cx, baseY, 64 * s, 9 * s, 0.25);

      ctx.translate(cx, baseY);
      ctx.scale(s, s);

      // Far-side legs (darker shaded)
      ctx.fillStyle = "#5b6566";
      ctx.strokeStyle = "#313839";
      ctx.lineWidth = 1.8;
      // Back-far leg
      roundRectPath(ctx, -40, -45, 16, 44, 6);
      ctx.fill();
      ctx.stroke();
      // Front-far leg
      roundRectPath(ctx, 14, -46, 15, 45, 6);
      ctx.fill();
      ctx.stroke();

      // Tail with tuft
      ctx.strokeStyle = "#4c5657";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-54, -56);
      ctx.quadraticCurveTo(-66, -42, -62, -24);
      ctx.stroke();
      ctx.fillStyle = "#33393a";
      ctx.beginPath();
      ctx.ellipse(-62, -21, 3.8, 6.5, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Main body (warm gray-taupe with dorsal sunlight & belly shadow)
      const bodyGrad = ctx.createLinearGradient(0, -96, 0, -28);
      bodyGrad.addColorStop(0, "#9aa3a1");
      bodyGrad.addColorStop(0.55, "#7e8987");
      bodyGrad.addColorStop(1, "#5c6666");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = "#333b3c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-55, -56);
      ctx.bezierCurveTo(-56, -86, -24, -95, 8, -94);
      ctx.bezierCurveTo(34, -93, 46, -80, 44, -54);
      ctx.bezierCurveTo(42, -35, 20, -30, -8, -32);
      ctx.bezierCurveTo(-36, -34, -54, -38, -55, -56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle sunlit dorsal highlight
      ctx.strokeStyle = "rgba(232, 238, 232, 0.42)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-40, -82);
      ctx.quadraticCurveTo(-6, -93, 24, -88);
      ctx.stroke();

      // Near-side pillar legs
      const legGrad = ctx.createLinearGradient(0, -55, 0, 0);
      legGrad.addColorStop(0, "#818c8a");
      legGrad.addColorStop(1, "#677271");
      ctx.fillStyle = legGrad;
      ctx.strokeStyle = "#333b3c";
      ctx.lineWidth = 1.9;
      // Back-near leg
      ctx.beginPath();
      ctx.moveTo(-46, -50);
      ctx.lineTo(-48, -4);
      ctx.quadraticCurveTo(-48, 0, -40, 0);
      ctx.lineTo(-30, 0);
      ctx.quadraticCurveTo(-26, 0, -26, -5);
      ctx.lineTo(-27, -46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Front-near leg
      ctx.beginPath();
      ctx.moveTo(8, -50);
      ctx.lineTo(7, -4);
      ctx.quadraticCurveTo(7, 0, 14, 0);
      ctx.lineTo(25, 0);
      ctx.quadraticCurveTo(29, 0, 29, -5);
      ctx.lineTo(27, -48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Toenails
      ctx.fillStyle = "#d8d0be";
      [-45, -39, -33, 10, 16, 22].forEach(function (nx) {
        ctx.beginPath();
        ctx.arc(nx, -1.5, 2.4, Math.PI, 0);
        ctx.fill();
      });

      // Head dome
      const headGrad = ctx.createRadialGradient(48, -82, 4, 46, -74, 24);
      headGrad.addColorStop(0, "#9ca6a4");
      headGrad.addColorStop(1, "#6e7978");
      ctx.fillStyle = headGrad;
      ctx.strokeStyle = "#333b3c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(46, -75, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Muscular trunk with gentle S-curve and ridges
      ctx.fillStyle = "#7b8684";
      ctx.beginPath();
      ctx.moveTo(62, -76);
      ctx.bezierCurveTo(76, -66, 78, -42, 70, -24);
      ctx.quadraticCurveTo(66, -15, 73, -13);
      ctx.quadraticCurveTo(77, -13, 75, -18);
      ctx.quadraticCurveTo(72, -21, 75, -24);
      ctx.bezierCurveTo(84, -42, 83, -68, 65, -82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Trunk transverse skin ridges
      ctx.strokeStyle = "rgba(48, 56, 57, 0.45)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 6; i++) {
        const ty = -66 + i * 7.5;
        ctx.beginPath();
        ctx.moveTo(66 + i * 0.8, ty);
        ctx.lineTo(75 + i * 0.4, ty + 1.5);
        ctx.stroke();
      }

      // Curved ivory tusk
      const tuskGrad = ctx.createLinearGradient(54, -64, 84, -52);
      tuskGrad.addColorStop(0, "#efe6cf");
      tuskGrad.addColorStop(0.6, "#fffcf2");
      tuskGrad.addColorStop(1, "#e2d4b4");
      ctx.fillStyle = tuskGrad;
      ctx.strokeStyle = "#8a7a5c";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(56, -64);
      ctx.quadraticCurveTo(74, -56, 86, -65);
      ctx.quadraticCurveTo(73, -49, 53, -57);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Large fanned African elephant ear (overlapping shoulder)
      const earGrad = ctx.createLinearGradient(14, -92, 46, -54);
      earGrad.addColorStop(0, "#97a19f");
      earGrad.addColorStop(1, "#6f7a79");
      ctx.fillStyle = earGrad;
      ctx.strokeStyle = "#333b3c";
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(38, -88);
      ctx.bezierCurveTo(16, -98, 6, -78, 12, -62);
      ctx.bezierCurveTo(18, -50, 32, -48, 40, -58);
      ctx.bezierCurveTo(45, -68, 45, -80, 38, -88);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Soft inner ear shading & vein lines
      ctx.fillStyle = "rgba(182, 146, 138, 0.25)";
      ctx.beginPath();
      ctx.ellipse(27, -71, 10, 13, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(58, 66, 66, 0.25)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(34, -74); ctx.lineTo(18, -78);
      ctx.moveTo(34, -70); ctx.lineTo(17, -68);
      ctx.moveTo(34, -66); ctx.lineTo(22, -58);
      ctx.stroke();

      // Expressive gentle eye
      ctx.fillStyle = "#222626";
      ctx.beginPath();
      ctx.arc(54, -76, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(53.4, -76.7, 0.75, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }

  function drawSchoolBusIllustration(ctx, cx, baseY, pxPerM) {
    try {
      ctx.save();
      const h = Math.max(34, 3.1 * pxPerM);
      const w = Math.max(104, 11.0 * pxPerM);
      drawContactShadow(ctx, cx, baseY, w * 0.49, Math.max(4, h * 0.08), 0.26);

      const left = cx - w * 0.5;
      const top = baseY - h;
      const wheelR = Math.max(5.5, h * 0.165);
      const bodyBottom = baseY - wheelR * 0.75;
      const hoodW = w * 0.15;
      const cabLeft = left;
      const cabW = w - hoodW;

      // Roof hatches & amber marker lights
      ctx.fillStyle = "#d99a1e";
      ctx.strokeStyle = "#7a520b";
      ctx.lineWidth = 1.2;
      roundRectPath(ctx, cabLeft + cabW * 0.22, top - Math.max(2.5, h * 0.045), cabW * 0.14, Math.max(3, h * 0.05), 2);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, cabLeft + cabW * 0.62, top - Math.max(2.5, h * 0.045), cabW * 0.14, Math.max(3, h * 0.05), 2);
      ctx.fill();
      ctx.stroke();

      // Main golden-yellow bus body
      const busGrad = ctx.createLinearGradient(0, top, 0, bodyBottom);
      busGrad.addColorStop(0, "#ffd452");
      busGrad.addColorStop(0.55, "#f5b82e");
      busGrad.addColorStop(1, "#dc9a19");
      ctx.fillStyle = busGrad;
      ctx.strokeStyle = "#6e4908";
      ctx.lineWidth = 1.8;

      ctx.beginPath();
      ctx.moveTo(cabLeft + 8, top);
      ctx.lineTo(cabLeft + cabW - 6, top);
      ctx.quadraticCurveTo(cabLeft + cabW, top, cabLeft + cabW + 2, top + h * 0.36);
      // Hood slope
      ctx.lineTo(left + w - 4, top + h * 0.41);
      ctx.quadraticCurveTo(left + w, top + h * 0.43, left + w, top + h * 0.54);
      ctx.lineTo(left + w, bodyBottom - 4);
      ctx.quadraticCurveTo(left + w, bodyBottom, left + w - 5, bodyBottom);
      ctx.lineTo(cabLeft + 5, bodyBottom);
      ctx.quadraticCurveTo(cabLeft, bodyBottom, cabLeft, bodyBottom - 5);
      ctx.lineTo(cabLeft, top + 8);
      ctx.quadraticCurveTo(cabLeft, top, cabLeft + 8, top);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Roof specular rim
      ctx.strokeStyle = "rgba(255, 250, 220, 0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cabLeft + 10, top + 2.2);
      ctx.lineTo(cabLeft + cabW - 10, top + 2.2);
      ctx.stroke();

      // Classic black trim stripes along the side
      const stripeY = top + h * 0.52;
      const stripeH = Math.max(2, h * 0.055);
      ctx.fillStyle = "#262a2c";
      ctx.fillRect(cabLeft + 2, stripeY, cabW - 2, stripeH);
      ctx.fillRect(cabLeft + 2, stripeY + stripeH * 1.75, cabW - 2, stripeH * 0.55);

      // Tinted passenger windows with diagonal specular reflection
      const winCount = 6;
      const winPad = cabW * 0.045;
      const winGap = cabW * 0.022;
      const winTotalW = cabW * 0.76;
      const winW = (winTotalW - winGap * (winCount - 1)) / winCount;
      const winY = top + h * 0.13;
      const winH = h * 0.31;
      for (let i = 0; i < winCount; i++) {
        const wx = cabLeft + winPad + i * (winW + winGap);
        const wGrad = ctx.createLinearGradient(wx, winY, wx, winY + winH);
        wGrad.addColorStop(0, "#3b5868");
        wGrad.addColorStop(1, "#6c8ea0");
        ctx.fillStyle = wGrad;
        ctx.strokeStyle = "#2c3a42";
        ctx.lineWidth = 1.2;
        roundRectPath(ctx, wx, winY, winW, winH, 3);
        ctx.fill();
        ctx.stroke();
        // Diagonal glass specular highlight
        ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
        ctx.beginPath();
        ctx.moveTo(wx + 2, winY + winH - 2);
        ctx.lineTo(wx + winW * 0.42, winY + 2);
        ctx.lineTo(wx + winW * 0.62, winY + 2);
        ctx.lineTo(wx + winW * 0.2, winY + winH - 2);
        ctx.closePath();
        ctx.fill();
      }

      // Front door & windshield window
      const doorX = cabLeft + winPad + winTotalW + winGap * 1.4;
      const doorW = Math.max(8, cabW - (doorX - cabLeft) - 5);
      ctx.fillStyle = "#48687a";
      ctx.strokeStyle = "#2c3a42";
      ctx.lineWidth = 1.2;
      roundRectPath(ctx, doorX, winY, doorW, winH * 1.15, 3);
      ctx.fill();
      ctx.stroke();

      // Red octagonal STOP sign on the side
      const stopR = Math.max(4, h * 0.085);
      const stopX = cabLeft + cabW * 0.80;
      const stopY = top + h * 0.50;
      ctx.fillStyle = "#d9362b";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4 + Math.PI / 8;
        const px = stopX + Math.cos(a) * stopR;
        const py = stopY + Math.sin(a) * stopR;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Headlight & front bumper + rear tail light
      ctx.fillStyle = "#fff7c4";
      ctx.strokeStyle = "#8a6d1c";
      ctx.lineWidth = 1;
      roundRectPath(ctx, left + w - 4.5, top + h * 0.57, 4.5, h * 0.12, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#d93829";
      roundRectPath(ctx, cabLeft, top + h * 0.58, 3.5, h * 0.11, 1.5);
      ctx.fill();
      // Bumpers
      ctx.fillStyle = "#2b3033";
      roundRectPath(ctx, left + w - 2, bodyBottom - h * 0.11, 5, h * 0.1, 2);
      ctx.fill();
      roundRectPath(ctx, cabLeft - 3, bodyBottom - h * 0.11, 5, h * 0.1, 2);
      ctx.fill();

      // Rubber wheels with metallic hubcaps
      const wheelXs = [cabLeft + w * 0.22, left + w * 0.82];
      wheelXs.forEach(function (wx) {
        const wy = baseY - wheelR;
        // Wheel well dark arc
        ctx.fillStyle = "#1d2124";
        ctx.beginPath();
        ctx.arc(wx, wy, wheelR * 1.16, Math.PI, 0);
        ctx.fill();
        // Tire
        ctx.fillStyle = "#262a2e";
        ctx.strokeStyle = "#111417";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(wx, wy, wheelR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Rim
        ctx.fillStyle = "#d5dde0";
        ctx.beginPath();
        ctx.arc(wx, wy, wheelR * 0.56, 0, Math.PI * 2);
        ctx.fill();
        // Hubcap center
        ctx.fillStyle = "#6c787d";
        ctx.beginPath();
        ctx.arc(wx, wy, wheelR * 0.22, 0, Math.PI * 2);
        ctx.fill();
      });
    } finally {
      ctx.restore();
    }
  }


  // ====== 2. 体型大比拼：六大物种绘本插画 ======
  function drawHummingbirdBody(ctx, x, y, scale) {
    try {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Translucent fluttering back wing
      ctx.fillStyle = "rgba(182, 232, 224, 0.52)";
      ctx.strokeStyle = "rgba(42, 118, 108, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-4, -13, 18, 6.5, -0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tail feathers (deep teal)
      ctx.fillStyle = "#135c55";
      ctx.strokeStyle = "#0a332f";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-12, 3);
      ctx.lineTo(-27, 13);
      ctx.lineTo(-22, 16);
      ctx.lineTo(-9, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Iridescent emerald body
      const bGrad = ctx.createLinearGradient(-12, -10, 12, 10);
      bGrad.addColorStop(0, "#3bd49e");
      bGrad.addColorStop(0.55, "#199474");
      bGrad.addColorStop(1, "#e7f3e4");
      ctx.fillStyle = bGrad;
      ctx.strokeStyle = "#0e4d3d";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 1, 14, 8.2, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.fillStyle = "#22ad83";
      ctx.beginPath();
      ctx.arc(13, -5.5, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ruby-red iridescent throat gorget
      const ruby = ctx.createRadialGradient(13, -1.5, 1, 12, -1, 6);
      ruby.addColorStop(0, "#ff5e7e");
      ruby.addColorStop(1, "#b5183c");
      ctx.fillStyle = ruby;
      ctx.beginPath();
      ctx.ellipse(12, -1, 5.2, 3.6, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Needle-thin beak
      ctx.strokeStyle = "#202826";
      ctx.lineWidth = 1.7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(19, -6.5);
      ctx.lineTo(35, -9);
      ctx.stroke();

      // Translucent front fluttering wing
      ctx.fillStyle = "rgba(155, 224, 210, 0.65)";
      ctx.strokeStyle = "rgba(28, 104, 90, 0.7)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-6, -10, 19, 6.2, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Eye + sparkle
      ctx.fillStyle = "#111615";
      ctx.beginPath();
      ctx.arc(14.5, -6.8, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(14.1, -7.3, 0.55, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }

  function drawHummingbirdIllustration(ctx, cx, baseY, pxPerM) {
    try {
      ctx.save();
      const realScale = clamp((0.1 * pxPerM) / 36, 0.24, 1.35);
      const hoverY = baseY - Math.max(24, 0.65 * pxPerM);
      drawContactShadow(ctx, cx, baseY, Math.max(6, 12 * realScale), 2.5, 0.14);
      drawHummingbirdBody(ctx, cx, hoverY, realScale);

      // When tiny next to giant dinosaurs, add a clean storybook magnifying callout!
      if (realScale < 0.72) {
        const bubbleR = 36;
        const bx = cx;
        const by = Math.max(54, hoverY - 68);
        // Fine leader line
        ctx.strokeStyle = "rgba(29, 154, 120, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(cx, hoverY - 9);
        ctx.lineTo(bx, by + bubbleR);
        ctx.stroke();
        ctx.setLineDash([]);

        // Magnifying glass ring + warm lens
        const lens = ctx.createRadialGradient(bx - 10, by - 10, 4, bx, by, bubbleR);
        lens.addColorStop(0, "#ffffff");
        lens.addColorStop(0.75, "#f2faf6");
        lens.addColorStop(1, "#dff2ea");
        ctx.fillStyle = lens;
        ctx.strokeStyle = "#1d9a78";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(bx, by, bubbleR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Draw magnified hummingbird inside bubble
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, bubbleR - 2, 0, Math.PI * 2);
        ctx.clip();
        drawHummingbirdBody(ctx, bx - 3, by + 3, 0.92);
        ctx.restore();

        // Small badge pill on bottom of lens
        ctx.fillStyle = "#1d9a78";
        roundRectPath(ctx, bx - 22, by + bubbleR - 9, 44, 16, 8);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 10px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("放大看", bx, by + bubbleR - 1);
      }
    } finally {
      ctx.restore();
    }
  }

  function drawArchaeopteryxBody(ctx, cx, baseY, s) {
    try {
      ctx.save();
      ctx.translate(cx, baseY);
      ctx.scale(s, s);

      // Long feathered bony tail (fanning left-upward)
      ctx.fillStyle = "#2b6b64";
      ctx.strokeStyle = "#123834";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-16, -34);
      ctx.quadraticCurveTo(-56, -48, -74, -56);
      ctx.quadraticCurveTo(-70, -40, -52, -32);
      ctx.quadraticCurveTo(-34, -26, -16, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cream barring on tail feathers
      ctx.strokeStyle = "#e8dfc2";
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-28 - i * 11, -36 - i * 4);
        ctx.lineTo(-24 - i * 11, -28 - i * 3);
        ctx.stroke();
      }

      // Agile bird legs with 3 toes
      ctx.strokeStyle = "#8a6842";
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      // Far leg
      ctx.beginPath();
      ctx.moveTo(-6, -24); ctx.lineTo(-10, -11); ctx.lineTo(-6, -1.5);
      ctx.moveTo(-6, -1.5); ctx.lineTo(2, -1.5);
      ctx.moveTo(-6, -1.5); ctx.lineTo(-12, -1.5);
      ctx.stroke();
      // Near leg
      ctx.beginPath();
      ctx.moveTo(4, -24); ctx.lineTo(1, -11); ctx.lineTo(6, -1.5);
      ctx.moveTo(6, -1.5); ctx.lineTo(14, -1.5);
      ctx.moveTo(6, -1.5); ctx.lineTo(0, -1.5);
      ctx.stroke();

      // Feathered torso
      const bodyGrad = ctx.createLinearGradient(-15, -48, 16, -20);
      bodyGrad.addColorStop(0, "#3d8b7d");
      bodyGrad.addColorStop(0.6, "#276b61");
      bodyGrad.addColorStop(1, "#e7dec4");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = "#123834";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-2, -33, 21, 13, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Fanned primary wing feathers (partially raised for display)
      ctx.fillStyle = "#489b89";
      ctx.strokeStyle = "#143d38";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(2, -39);
      ctx.quadraticCurveTo(-18, -74, -46, -68);
      ctx.quadraticCurveTo(-36, -50, -20, -40);
      ctx.quadraticCurveTo(-8, -32, 8, -33);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Individual feather barbs + white tips
      ctx.strokeStyle = "#e9e2ca";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(-4 - i * 7, -43 - i * 4);
        ctx.lineTo(-14 - i * 7, -56 - i * 2.5);
        ctx.stroke();
      }

      // Iconic 3 tiny clawed wing fingers at wing bend!
      ctx.strokeStyle = "#d9c9a3";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, -55); ctx.lineTo(-8, -62);
      ctx.moveTo(-15, -57); ctx.lineTo(-13, -65);
      ctx.moveTo(-18, -58); ctx.lineTo(-18, -65);
      ctx.stroke();

      // S-curved neck & dinosaur-bird head
      ctx.fillStyle = "#317a6e";
      ctx.strokeStyle = "#123834";
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(12, -38);
      ctx.quadraticCurveTo(22, -48, 25, -58);
      ctx.quadraticCurveTo(33, -61, 43, -56); // toothed snout
      ctx.lineTo(31, -50);
      ctx.quadraticCurveTo(26, -42, 17, -30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny teeth hint along snout
      ctx.strokeStyle = "#fffdf5";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(33, -53); ctx.lineTo(33, -51.2);
      ctx.moveTo(36, -54); ctx.lineTo(36, -52.2);
      ctx.moveTo(39, -54.5); ctx.lineTo(39, -53);
      ctx.stroke();

      // Golden-amber eye
      ctx.fillStyle = "#f5c542";
      ctx.beginPath();
      ctx.arc(28, -56.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#121716";
      ctx.beginPath();
      ctx.arc(28.3, -56.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }

  function drawArchaeopteryxIllustration(ctx, cx, baseY, pxPerM) {
    try {
      ctx.save();
      const s = clamp((0.35 * pxPerM) / 62, 0.28, 1.5);
      drawContactShadow(ctx, cx, baseY, Math.max(12, 34 * s), Math.max(3, 5 * s), 0.2);
      drawArchaeopteryxBody(ctx, cx, baseY, s);

      if (s < 0.45) {
        const bubbleR = 36;
        const bx = cx;
        const by = Math.max(54, baseY - 96);
        ctx.strokeStyle = "rgba(45, 127, 110, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(cx, baseY - 20);
        ctx.lineTo(bx, by + bubbleR);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#f4faf7";
        ctx.strokeStyle = "#2d7f6e";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(bx, by, bubbleR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, bubbleR - 2, 0, Math.PI * 2);
        ctx.clip();
        drawArchaeopteryxBody(ctx, bx + 6, by + 24, 0.56);
        ctx.restore();

        ctx.fillStyle = "#2d7f6e";
        roundRectPath(ctx, bx - 22, by + bubbleR - 9, 44, 16, 8);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 10px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("放大看", bx, by + bubbleR - 1);
      }
    } finally {
      ctx.restore();
    }
  }

  function drawTriceratopsIllustration(ctx, cx, baseY, pxPerM) {
    try {
      ctx.save();
      const h = Math.max(38, 3.0 * pxPerM);
      const s = h / 100; // 100px tall, ~285px wide (9m vs 3m => 3:1)
      drawContactShadow(ctx, cx, baseY, 108 * s, 11 * s, 0.25);

      ctx.translate(cx, baseY);
      ctx.scale(s, s);

      // Far-side legs (darker)
      ctx.fillStyle = "#6e5630";
      ctx.strokeStyle = "#362915";
      ctx.lineWidth = 2;
      roundRectPath(ctx, -46, -48, 22, 47, 7);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 22, -44, 20, 43, 6);
      ctx.fill();
      ctx.stroke();

      // Heavy tail + barrel body (olive-ochre scaly skin)
      const bodyGrad = ctx.createLinearGradient(0, -96, 0, -28);
      bodyGrad.addColorStop(0, "#b08b4a");
      bodyGrad.addColorStop(0.55, "#8f6d34");
      bodyGrad.addColorStop(1, "#c8b382");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = "#3b2c15";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-132, -32);
      ctx.quadraticCurveTo(-92, -64, -56, -84);
      ctx.bezierCurveTo(-22, -100, 20, -96, 48, -74);
      ctx.lineTo(54, -40);
      ctx.bezierCurveTo(22, -26, -24, -26, -64, -36);
      ctx.quadraticCurveTo(-96, -38, -132, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dappled storybook scale patches along back
      ctx.fillStyle = "rgba(86, 62, 26, 0.28)";
      [[-42, -74, 10, 6], [-18, -82, 13, 7], [6, -78, 12, 6], [-66, -58, 9, 5], [-10, -64, 10, 5]].forEach(function (p) {
        ctx.beginPath();
        ctx.ellipse(p[0], p[1], p[2], p[3], -0.15, 0, Math.PI * 2);
        ctx.fill();
      });

      // Near-side sturdy legs
      const legGrad = ctx.createLinearGradient(0, -56, 0, 0);
      legGrad.addColorStop(0, "#97743a");
      legGrad.addColorStop(1, "#745728");
      ctx.fillStyle = legGrad;
      ctx.strokeStyle = "#3b2c15";
      ctx.lineWidth = 2.1;
      // Hind near leg
      ctx.beginPath();
      ctx.moveTo(-60, -58);
      ctx.quadraticCurveTo(-66, -34, -56, -16);
      ctx.lineTo(-60, -3);
      ctx.quadraticCurveTo(-60, 0, -50, 0);
      ctx.lineTo(-37, 0);
      ctx.quadraticCurveTo(-33, 0, -34, -6);
      ctx.lineTo(-32, -48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Front near leg
      ctx.beginPath();
      ctx.moveTo(8, -50);
      ctx.lineTo(10, -3);
      ctx.quadraticCurveTo(10, 0, 19, 0);
      ctx.lineTo(31, 0);
      ctx.quadraticCurveTo(35, 0, 34, -5);
      ctx.lineTo(32, -46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hooved toes
      ctx.fillStyle = "#dfd2b4";
      [-55, -48, -41, 14, 21, 28].forEach(function (nx) {
        ctx.beginPath();
        ctx.arc(nx, -1.5, 2.8, Math.PI, 0);
        ctx.fill();
      });

      // Sculpted scalloped frill with border bumps
      const frillGrad = ctx.createRadialGradient(64, -76, 6, 62, -74, 34);
      frillGrad.addColorStop(0, "#c8964e");
      frillGrad.addColorStop(0.7, "#96692e");
      frillGrad.addColorStop(1, "#6b471e");
      ctx.fillStyle = frillGrad;
      ctx.strokeStyle = "#3b2c15";
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(46, -54);
      ctx.bezierCurveTo(34, -84, 52, -108, 76, -100);
      ctx.bezierCurveTo(88, -94, 90, -76, 82, -56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Scalloped epoccipital bumps along frill rim
      ctx.fillStyle = "#e6d5ad";
      ctx.strokeStyle = "#5c4220";
      ctx.lineWidth = 1.2;
      [[42, -76], [46, -88], [55, -98], [67, -101], [78, -96]].forEach(function (b) {
        ctx.beginPath();
        ctx.arc(b[0], b[1], 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Subtle terracotta eye-spot pattern on frill
      ctx.fillStyle = "rgba(180, 82, 42, 0.35)";
      ctx.beginPath();
      ctx.ellipse(62, -82, 10, 12, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Head & parrot beak
      ctx.fillStyle = "#a37d40";
      ctx.strokeStyle = "#3b2c15";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, -76);
      ctx.quadraticCurveTo(96, -74, 118, -56);
      ctx.quadraticCurveTo(128, -48, 123, -38); // beak tip
      ctx.quadraticCurveTo(110, -34, 94, -38);
      ctx.quadraticCurveTo(74, -40, 62, -52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Beak accent
      ctx.fillStyle = "#574325";
      ctx.beginPath();
      ctx.moveTo(116, -54);
      ctx.quadraticCurveTo(128, -48, 123, -38);
      ctx.lineTo(112, -41);
      ctx.closePath();
      ctx.fill();

      // Three curved ivory horns (2 long brow horns + 1 nasal horn)
      const hornGrad = ctx.createLinearGradient(82, -74, 134, -96);
      hornGrad.addColorStop(0, "#d8c7a0");
      hornGrad.addColorStop(0.5, "#fffaf0");
      hornGrad.addColorStop(1, "#e6d8b8");
      ctx.fillStyle = hornGrad;
      ctx.strokeStyle = "#5c4a2e";
      ctx.lineWidth = 1.6;
      // Far brow horn
      ctx.beginPath();
      ctx.moveTo(86, -74);
      ctx.quadraticCurveTo(114, -84, 134, -95);
      ctx.quadraticCurveTo(114, -76, 88, -68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Near brow horn
      ctx.beginPath();
      ctx.moveTo(80, -72);
      ctx.quadraticCurveTo(108, -78, 130, -86);
      ctx.quadraticCurveTo(108, -70, 82, -64);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Nasal horn
      ctx.beginPath();
      ctx.moveTo(108, -61);
      ctx.quadraticCurveTo(118, -73, 123, -72);
      ctx.quadraticCurveTo(120, -61, 114, -56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eye
      ctx.fillStyle = "#f2b830";
      ctx.beginPath();
      ctx.arc(84, -62, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1a140c";
      ctx.beginPath();
      ctx.arc(84.4, -62, 1.3, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }

  function drawQuetzalcoatlusIllustration(ctx, cx, baseY, pxPerM) {
    try {
      ctx.save();
      const h = Math.max(46, 4.8 * pxPerM);
      const s = h / 145; // majestic giraffe-tall standing pterosaur
      drawContactShadow(ctx, cx, baseY, 46 * s, 7 * s, 0.22);

      ctx.translate(cx, baseY);
      ctx.scale(s, s);

      // Far folded wing & hind leg
      ctx.fillStyle = "#5b4e78";
      ctx.strokeStyle = "#2d2440";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-8, -76);
      ctx.lineTo(-42, -104);
      ctx.lineTo(-52, -48);
      ctx.lineTo(-14, -52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Slender hind legs
      ctx.strokeStyle = "#4c4166";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-16, -54); ctx.lineTo(-24, -26); ctx.lineTo(-22, -2);
      ctx.moveTo(-22, -2); ctx.lineTo(-14, -2);
      ctx.moveTo(-8, -52); ctx.lineTo(-12, -24); ctx.lineTo(-10, -2);
      ctx.moveTo(-10, -2); ctx.lineTo(-2, -2);
      ctx.stroke();

      // Lean body with soft pycnofiber shading
      const bodyGrad = ctx.createLinearGradient(-20, -82, 18, -48);
      bodyGrad.addColorStop(0, "#7f6ea3");
      bodyGrad.addColorStop(0.6, "#66568a");
      bodyGrad.addColorStop(1, "#dfd6e8");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = "#2e2542";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-6, -64, 22, 14, -0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Near folded leathery wing + tall strut forelimb resting on ground!
      const wingGrad = ctx.createLinearGradient(-34, -108, 22, -10);
      wingGrad.addColorStop(0, "#9c82ba");
      wingGrad.addColorStop(0.55, "#745e94");
      wingGrad.addColorStop(1, "#d9b99b");
      ctx.fillStyle = wingGrad;
      ctx.beginPath();
      ctx.moveTo(6, -74);
      ctx.lineTo(18, -4); // wrist touches ground like a vaulting pole
      ctx.lineTo(10, -4);
      ctx.lineTo(-30, -112); // elongated 4th wing finger swept high
      ctx.quadraticCurveTo(-40, -76, -24, -46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Translucent wing membrane ribs
      ctx.strokeStyle = "rgba(255, 240, 220, 0.35)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-26, -104); ctx.lineTo(12, -12);
      ctx.moveTo(-22, -88); ctx.lineTo(6, -34);
      ctx.stroke();

      // Graceful ultra-long upright neck
      const neckGrad = ctx.createLinearGradient(0, -125, 20, -72);
      neckGrad.addColorStop(0, "#8675ab");
      neckGrad.addColorStop(1, "#66568a");
      ctx.fillStyle = neckGrad;
      ctx.strokeStyle = "#2e2542";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, -74);
      ctx.quadraticCurveTo(10, -102, 18, -124);
      ctx.lineTo(28, -121);
      ctx.quadraticCurveTo(22, -98, 13, -70);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dramatic tall crimson-indigo head crest
      const crestGrad = ctx.createLinearGradient(14, -146, 36, -122);
      crestGrad.addColorStop(0, "#d95b54");
      crestGrad.addColorStop(0.6, "#8c4268");
      crestGrad.addColorStop(1, "#4e3c70");
      ctx.fillStyle = crestGrad;
      ctx.beginPath();
      ctx.moveTo(16, -124);
      ctx.quadraticCurveTo(6, -142, 20, -146);
      ctx.quadraticCurveTo(34, -142, 34, -126);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ultra-long tapered spear beak
      const beakGrad = ctx.createLinearGradient(24, -128, 78, -118);
      beakGrad.addColorStop(0, "#7f6ea3");
      beakGrad.addColorStop(0.35, "#e0a958");
      beakGrad.addColorStop(1, "#c76838");
      ctx.fillStyle = beakGrad;
      ctx.beginPath();
      ctx.moveTo(18, -126);
      ctx.lineTo(78, -118);
      ctx.lineTo(22, -116);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eye
      ctx.fillStyle = "#f7d459";
      ctx.beginPath();
      ctx.arc(24, -123, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#181421";
      ctx.beginPath();
      ctx.arc(24.4, -123, 1.1, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }

  function drawTRexIllustration(ctx, cx, baseY, pxPerM) {
    try {
      ctx.save();
      const h = Math.max(44, 4.0 * pxPerM);
      const s = h / 118; // ~118px tall, ~340px long (12m vs 4m)
      drawContactShadow(ctx, cx, baseY, 94 * s, 10 * s, 0.26);

      ctx.translate(cx, baseY);
      ctx.scale(s, s);

      // Far hind leg (darker shaded)
      ctx.fillStyle = "#7a3f20";
      ctx.strokeStyle = "#3b1c0c";
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-2, -64);
      ctx.quadraticCurveTo(16, -46, 8, -28);
      ctx.lineTo(-2, -6);
      ctx.lineTo(14, -2);
      ctx.lineTo(14, 0);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-10, -28);
      ctx.quadraticCurveTo(-20, -48, -16, -64);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sweeping counter-tail + muscular torso + thick S-neck
      const bodyGrad = ctx.createLinearGradient(0, -108, 0, -46);
      bodyGrad.addColorStop(0, "#c46b35");
      bodyGrad.addColorStop(0.55, "#9e4f23");
      bodyGrad.addColorStop(1, "#e6cea5");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = "#3d1d0d";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-162, -74); // tail tip
      ctx.quadraticCurveTo(-104, -84, -52, -88);
      ctx.bezierCurveTo(-10, -96, 36, -98, 66, -106); // neck top
      ctx.lineTo(76, -80); // throat
      ctx.bezierCurveTo(48, -56, 10, -48, -24, -52); // belly
      ctx.quadraticCurveTo(-84, -58, -162, -74);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiger-stripe warm rust markings along back and tail
      ctx.fillStyle = "rgba(74, 30, 12, 0.34)";
      const stripes = [[-118, -74, 10], [-92, -78, 12], [-64, -81, 14], [-34, -84, 16], [-4, -86, 17], [24, -88, 15], [48, -92, 12]];
      stripes.forEach(function (st) {
        ctx.beginPath();
        ctx.moveTo(st[0], st[1]);
        ctx.lineTo(st[0] + 9, st[1] - 1);
        ctx.lineTo(st[0] + 4, st[1] + st[2]);
        ctx.closePath();
        ctx.fill();
      });

      // Tiny iconic 2-fingered arms
      ctx.strokeStyle = "#3d1d0d";
      ctx.fillStyle = "#b55d2c";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(46, -68);
      ctx.lineTo(62, -57);
      ctx.lineTo(69, -60);
      ctx.lineTo(66, -54);
      ctx.lineTo(58, -53);
      ctx.lineTo(42, -62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Powerful near hind thigh + clawed bird-like foot
      const legGrad = ctx.createLinearGradient(-20, -76, 10, 0);
      legGrad.addColorStop(0, "#b8602e");
      legGrad.addColorStop(1, "#85411d");
      ctx.fillStyle = legGrad;
      ctx.beginPath();
      ctx.moveTo(-26, -78);
      ctx.bezierCurveTo(-4, -82, 10, -56, 2, -34);
      ctx.lineTo(-14, -10);
      ctx.lineTo(6, -3);
      ctx.quadraticCurveTo(10, 0, 2, 0);
      ctx.lineTo(-26, 0);
      ctx.lineTo(-24, -10);
      ctx.lineTo(-16, -36);
      ctx.bezierCurveTo(-36, -48, -38, -70, -26, -78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Claws on foot
      ctx.fillStyle = "#efe3c6";
      ctx.beginPath();
      ctx.moveTo(5, -3); ctx.lineTo(13, 0); ctx.lineTo(4, 0); ctx.closePath(); ctx.fill();

      // Dramatic deep sculpted T-Rex skull + open roaring jaw
      const headGrad = ctx.createLinearGradient(64, -118, 128, -76);
      headGrad.addColorStop(0, "#c86d36");
      headGrad.addColorStop(1, "#964920");
      ctx.fillStyle = headGrad;
      ctx.strokeStyle = "#3d1d0d";
      ctx.lineWidth = 2.1;
      // Upper skull
      ctx.beginPath();
      ctx.moveTo(60, -106);
      ctx.quadraticCurveTo(78, -119, 98, -112); // pronounced brow ridge
      ctx.lineTo(128, -106);
      ctx.quadraticCurveTo(135, -101, 130, -92);
      ctx.lineTo(74, -86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lower jaw (slightly open showing ivory serrated teeth)
      ctx.fillStyle = "#8f451e";
      ctx.beginPath();
      ctx.moveTo(74, -88);
      ctx.lineTo(124, -77);
      ctx.quadraticCurveTo(125, -71, 114, -71);
      ctx.lineTo(68, -79);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dark mouth interior
      ctx.fillStyle = "#591f24";
      ctx.beginPath();
      ctx.moveTo(80, -87);
      ctx.lineTo(124, -92);
      ctx.lineTo(118, -78);
      ctx.closePath();
      ctx.fill();

      // Ivory teeth!
      ctx.fillStyle = "#fffaf0";
      for (let t = 0; t < 6; t++) {
        const tx = 88 + t * 6.5;
        ctx.beginPath();
        ctx.moveTo(tx, -90);
        ctx.lineTo(tx + 2.2, -83.5);
        ctx.lineTo(tx + 4.4, -90.5);
        ctx.closePath();
        ctx.fill();
      }
      for (let t = 0; t < 4; t++) {
        const tx = 92 + t * 6.5;
        ctx.beginPath();
        ctx.moveTo(tx, -80);
        ctx.lineTo(tx + 1.8, -84.5);
        ctx.lineTo(tx + 3.6, -79.5);
        ctx.closePath();
        ctx.fill();
      }

      // Fierce amber eye under brow ridge
      ctx.fillStyle = "#ffd046";
      ctx.beginPath();
      ctx.arc(88, -104, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1c1208";
      ctx.beginPath();
      ctx.ellipse(88.3, -104, 1.1, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }

  function drawArgentinosaurusIllustration(ctx, cx, baseY, pxPerM) {
    try {
      ctx.save();
      const h = Math.max(84, 13.5 * pxPerM);
      const s = h / 190; // 190px tall, ~460px long (35m vs 13.5m => ~2.6:1)
      drawContactShadow(ctx, cx - 12 * s, baseY, 136 * s, 11 * s, 0.25);

      ctx.translate(cx, baseY);
      ctx.scale(s, s);

      // Far-side massive pillar legs
      ctx.fillStyle = "#13473d";
      ctx.strokeStyle = "#092620";
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, -64, -74, 24, 73, 8);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 24, -78, 25, 77, 8);
      ctx.fill();
      ctx.stroke();

      // Long tapering whip-like tail + colossal torso + graceful sweeping neck
      const bodyGrad = ctx.createLinearGradient(-40, -186, 40, -52);
      bodyGrad.addColorStop(0, "#3a8c79");
      bodyGrad.addColorStop(0.45, "#236b5c");
      bodyGrad.addColorStop(0.85, "#195246");
      bodyGrad.addColorStop(1, "#98b8a8");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = "#0a2923";
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-228, -42); // whip tail tip
      ctx.quadraticCurveTo(-152, -74, -84, -104); // tail base
      ctx.bezierCurveTo(-40, -124, 16, -128, 52, -112); // massive arched back
      // Graceful sweeping sauropod neck
      ctx.bezierCurveTo(88, -126, 134, -158, 178, -182);
      // Small domed sauropod head
      ctx.quadraticCurveTo(192, -188, 198, -178);
      ctx.quadraticCurveTo(196, -168, 180, -168);
      // Underside of neck
      ctx.bezierCurveTo(138, -138, 96, -96, 56, -74);
      // Deep belly
      ctx.bezierCurveTo(16, -54, -44, -56, -86, -70);
      ctx.quadraticCurveTo(-148, -62, -228, -42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sunlit dorsal ridge highlight
      ctx.strokeStyle = "rgba(182, 232, 210, 0.45)";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-78, -102);
      ctx.bezierCurveTo(-30, -122, 16, -122, 52, -108);
      ctx.bezierCurveTo(92, -122, 134, -154, 172, -176);
      ctx.stroke();

      // Mottled slate-olive hide spots along torso
      ctx.fillStyle = "rgba(12, 46, 39, 0.28)";
      [[-56, -92, 12, 7], [-24, -102, 15, 8], [10, -98, 14, 8], [34, -88, 11, 6], [-10, -82, 11, 6], [-96, -82, 10, 5]].forEach(function (p) {
        ctx.beginPath();
        ctx.ellipse(p[0], p[1], p[2], p[3], -0.1, 0, Math.PI * 2);
        ctx.fill();
      });

      // Near-side massive pillar legs
      const legGrad = ctx.createLinearGradient(0, -84, 0, 0);
      legGrad.addColorStop(0, "#277363");
      legGrad.addColorStop(1, "#184f44");
      ctx.fillStyle = legGrad;
      ctx.strokeStyle = "#0a2923";
      ctx.lineWidth = 2.2;
      // Hind near pillar leg
      roundRectPath(ctx, -82, -78, 28, 78, 9);
      ctx.fill();
      ctx.stroke();
      // Front near pillar leg
      roundRectPath(ctx, 10, -82, 29, 82, 9);
      ctx.fill();
      ctx.stroke();

      // Elephantine toenails
      ctx.fillStyle = "#d0d8cb";
      [-76, -68, -60, 16, 24, 32].forEach(function (nx) {
        ctx.beginPath();
        ctx.arc(nx, -2, 3.2, Math.PI, 0);
        ctx.fill();
      });

      // Gentle eye on small head
      ctx.fillStyle = "#f2d675";
      ctx.beginPath();
      ctx.arc(185, -177, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0b1a16";
      ctx.beginPath();
      ctx.arc(185.4, -177, 1.1, 0, Math.PI * 2);
      ctx.fill();
    } finally {
      ctx.restore();
    }
  }


  // ====== 3. 体型大比拼主交互控制器 ======
  // ====== 体型大比拼：绘本插画透明底 .webp 素材 ======
  // 每张图都已紧贴 alpha 边界裁切，最低的脚 / 车轮正好落在图片最底一行，
  // 因此把图片底边对齐 0m 地面线即可精确落地。
  const SCALE_IMG_FILES = {
    kid: "child",
    elephant: "elephant",
    bus: "bus",
    hummingbird: "hummingbird",
    archaeopteryx: "archaeopteryx",
    triceratops: "triceratops",
    quetzalcoatlus: "quetzalcoatlus",
    trex: "trex",
    argentinosaurus: "argentinosaurus"
  };
  // 素材的 宽/高 比（加载完成前用于布局估算）
  const SCALE_IMG_ASPECT = {
    kid: 457 / 1061,
    elephant: 1013 / 646,
    bus: 1047 / 387,
    hummingbird: 831 / 614,
    archaeopteryx: 997 / 672,
    triceratops: 1100 / 501,
    quetzalcoatlus: 679 / 1014,
    trex: 1094 / 572,
    argentinosaurus: 1100 / 552
  };
  const scaleImages = {};
  const scaleImageWaiters = [];
  let scaleImagesRequested = false;

  function loadScaleImages(onEach) {
    if (onEach) scaleImageWaiters.push(onEach);
    if (scaleImagesRequested) return;
    scaleImagesRequested = true;
    Object.keys(SCALE_IMG_FILES).forEach(function (id) {
      const img = new Image();
      img.decoding = "async";
      img.onload = function () {
        scaleImages[id] = img;
        scaleImageWaiters.forEach(function (fn) { fn(id); });
      };
      img.src = "./images/scale/" + SCALE_IMG_FILES[id] + ".webp";
    });
  }

  function scaleAspect(id) {
    const img = scaleImages[id];
    if (img && img.naturalHeight) return img.naturalWidth / img.naturalHeight;
    return SCALE_IMG_ASPECT[id] || 1;
  }

  function isTinyScaleSpecies(id) {
    return id === "hummingbird" || id === "archaeopteryx";
  }

  function getItemDrawBounds(item, pxPerM) {
    // 严格按 heightM 等比缩放，宽度由图片自身宽高比决定
    const h = Math.max(0.5, item.heightM * pxPerM);
    const w = h * scaleAspect(item.id);
    if (isTinyScaleSpecies(item.id)) {
      // 小个子旁边会出现「放大看」圆圈，给它留出位置
      return { left: w / 2, right: w / 2, minSlot: 92 };
    }
    const minSlot = item.id === "kid" ? 66 : 60;
    return { left: w / 2, right: w / 2, minSlot: minSlot };
  }

  function drawScaleMagnifier(ctx, item, img, cx, groundY, h, w) {
    const bubbleR = 36;
    const bx = cx;
    const topY = groundY - h;
    const by = Math.max(bubbleR + 14, topY - 64 - bubbleR);
    const accent = item.id === "hummingbird" ? "#1d9a78" : "#2d7f6e";
    try {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, topY - 3);
      ctx.lineTo(bx, by + bubbleR);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      const lens = ctx.createRadialGradient(bx - 10, by - 10, 4, bx, by, bubbleR);
      lens.addColorStop(0, "#ffffff");
      lens.addColorStop(0.75, "#f2faf6");
      lens.addColorStop(1, "#dff2ea");
      ctx.fillStyle = lens;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(bx, by, bubbleR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, bubbleR - 2.5, 0, Math.PI * 2);
      ctx.clip();
      const aspect = img.naturalWidth / img.naturalHeight;
      const maxW = bubbleR * 1.62;
      const maxH = bubbleR * 1.34;
      let dw = maxW;
      let dh = dw / aspect;
      if (dh > maxH) { dh = maxH; dw = dh * aspect; }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, bx - dw / 2, by - dh / 2 - 4, dw, dh);
      ctx.restore();

      ctx.fillStyle = accent;
      roundRectPath(ctx, bx - 22, by + bubbleR - 9, 44, 16, 8);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 10px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("放大看", bx, by + bubbleR - 1);
    } finally {
      ctx.restore();
    }
  }

  function drawScaleFigure(ctx, item, cx, groundY, pxPerM) {
    const h = Math.max(0.5, item.heightM * pxPerM);
    const w = h * scaleAspect(item.id);
    const img = scaleImages[item.id];
    try {
      ctx.save();
      if (img) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        drawContactShadow(ctx, cx, groundY, Math.max(6, w * 0.42), Math.max(2, Math.min(7, h * 0.035)), 0.16);
        ctx.drawImage(img, cx - w / 2, groundY - h, w, h);
      }
    } finally {
      ctx.restore();
    }
    if (img && isTinyScaleSpecies(item.id) && h < 50) {
      drawScaleMagnifier(ctx, item, img, cx, groundY, h, w);
    }
  }

  function initDinoScale() {
    const root = document.getElementById("dino-scale");
    if (!root || !window.LIFE_P1) return;
    const P1 = window.LIFE_P1;
    let refId = "kid";
    let selected = ["trex", "triceratops"];

    root.innerHTML =
      '<div class="card p1-card">' +
        '<div class="p1-card-head">' +
          '<div><h2 class="section-title">恐龙身高尺 · 真实体型大比拼</h2><p class="section-sub">选一个熟悉的参照物，再选 1 到 3 种古生物，把它们放在同一把高度尺前比一比真实比例！</p></div>' +
        '</div>' +
        '<div class="scale-controls">' +
          '<div class="scale-group"><span class="sg-lbl">左侧参照物：</span><div class="pill-row" id="scale-refs">' +
            P1.DINO_REFS.map(function (r) {
              return '<button type="button" class="p1-pill' + (r.id === refId ? " on" : "") + '" data-ref="' + r.id + '">' + r.name + '</button>';
            }).join("") +
          '</div></div>' +
          '<div class="scale-group"><span class="sg-lbl">对比物种（最多选3个）：</span><div class="pill-row" id="scale-species">' +
            P1.DINO_SCALE_SPECIES.map(function (s) {
              return '<button type="button" class="p1-pill' + (selected.includes(s.id) ? " on" : "") + '" data-sp="' + s.id + '">' + s.name + '</button>';
            }).join("") +
          '</div></div>' +
        '</div>' +
        '<div class="scale-canvas-wrap"><canvas id="scale-canvas" aria-label="恐龙体型对比画布"></canvas></div>' +
        '<div class="scale-cards" id="scale-cards"></div>' +
      '</div>';

    const canvas = document.getElementById("scale-canvas");
    const cardsEl = document.getElementById("scale-cards");
    loadScaleImages(function () { render(); });

    function drawLabelPill(ctx, cx, y, title, sub, accent, canvasW) {
      try {
        ctx.save();
        ctx.font = "700 12.5px system-ui, -apple-system, 'PingFang SC', sans-serif";
        const tw1 = ctx.measureText(title).width;
        ctx.font = "600 11px system-ui, -apple-system, 'PingFang SC', sans-serif";
        const tw2 = ctx.measureText(sub).width;
        const boxW = Math.max(tw1, tw2) + 18;
        const boxH = 38;
        const bx = clamp(cx - boxW / 2, 58, canvasW - boxW - 10);

        ctx.fillStyle = "rgba(255, 253, 247, 0.94)";
        ctx.strokeStyle = "rgba(180, 170, 146, 0.55)";
        ctx.lineWidth = 1.1;
        roundRectPath(ctx, bx, y, boxW, boxH, 9);
        ctx.fill();
        ctx.stroke();

        // Tiny color dot beside title
        ctx.fillStyle = accent || "#125749";
        ctx.beginPath();
        ctx.arc(bx + 10, y + 13, 3.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#18332c";
        ctx.font = "700 12.5px system-ui, -apple-system, 'PingFang SC', sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(title, bx + 17, y + 13);

        ctx.fillStyle = "#5c6f66";
        ctx.font = "600 11px system-ui, -apple-system, 'PingFang SC', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(sub, bx + boxW / 2, y + 28.5);
      } finally {
        ctx.restore();
      }
    }

    function render() {
      const ref = P1.DINO_REFS.find(function (r) { return r.id === refId; }) || P1.DINO_REFS[0];
      const list = selected.map(function (id) {
        return P1.DINO_SCALE_SPECIES.find(function (s) { return s.id === id; });
      }).filter(Boolean);

      const lw = Math.max(660, Math.min(980, (canvas.parentElement ? canvas.parentElement.clientWidth : 880) || 880));
      const lh = 390;
      const ctx = setupHiDPI(canvas, lw, lh);
      canvas.style.height = lh + "px";

      const groundY = lh - 64;
      const usableH = groundY - 36;
      const usableW = lw - 82; // leave left ruler (58px) + right pad (24px)

      // Determine unified pxPerM fitting both tallest height and combined width
      const maxH = Math.max(ref.heightM, Math.max.apply(null, list.map(function (s) { return s.heightM; })), 1.4);
      let pxPerM = usableH / (maxH * 1.16);

      const items = [Object.assign({ isRef: true }, ref)].concat(list.map(function (sp) {
        return Object.assign({ isRef: false }, sp);
      }));

      // Shrink pxPerM gently if combined horizontal extent exceeds usableW
      for (let pass = 0; pass < 4; pass++) {
        let totalW = 0;
        for (let i = 0; i < items.length; i++) {
          const b = getItemDrawBounds(items[i], pxPerM);
          totalW += Math.max(b.minSlot, b.left + b.right + 16);
        }
        if (totalW > usableW) {
          pxPerM *= (usableW / totalW) * 0.96;
        } else {
          break;
        }
      }
      pxPerM = Math.max(8, pxPerM);

      drawScaleBackdrop(ctx, lw, lh, groundY, maxH * 1.16, pxPerM);

      // Compute proportional slot centers so every figure sits comfortably with zero overlap
      const slots = items.map(function (it) {
        const b = getItemDrawBounds(it, pxPerM);
        return {
          item: it,
          left: b.left,
          right: b.right,
          width: Math.max(b.minSlot, b.left + b.right + 18)
        };
      });
      const totalSlotW = slots.reduce(function (acc, s) { return acc + s.width; }, 0);
      const extraGap = Math.max(0, (usableW - totalSlotW) / (slots.length + 1));
      let cursorX = 64 + extraGap;

      slots.forEach(function (sl) {
        const w = sl.width;
        const naturalW = sl.left + sl.right;
        const pad = Math.max(0, (w - naturalW) / 2);
        const cx = cursorX + pad + sl.left;
        sl.cx = cx;
        cursorX += w + extraGap;
      });

      // Draw figures
      slots.forEach(function (sl) {
        drawScaleFigure(ctx, sl.item, sl.cx, groundY, pxPerM);
      });

      // Draw clean non-overlapping label pills under groundY
      slots.forEach(function (sl) {
        const it = sl.item;
        let sub = "";
        if (it.isRef) {
          sub = it.id === "bus" ? ("长 " + it.lengthM + "m · 高 " + it.heightM + "m") : ("高 " + it.heightM + "m");
        } else if (it.id === "quetzalcoatlus") {
          sub = "翼展 " + it.lengthM + "m · 站高 " + it.heightM + "m";
        } else if (it.id === "hummingbird" || it.id === "archaeopteryx") {
          sub = "体长 " + it.lengthM + "m";
        } else {
          sub = "长 " + it.lengthM + "m · 高 " + it.heightM + "m";
        }
        drawLabelPill(ctx, sl.cx, groundY + 13, it.name, sub, it.color, lw);
      });

      // Render bottom comparison fact cards
      cardsEl.innerHTML = list.map(function (sp) {
        const ratio = (sp.lengthM / Math.max(ref.lengthM, 0.6)).toFixed(1);
        return '<article class="scale-fact-card" style="border-top:4px solid ' + sp.color + '">' +
          '<div class="sf-top"><div><h4>' + sp.name + '</h4><small>' + sp.era + '</small></div>' +
          P1.audio.btn(sp.audio, "听讲解", sp.name + "，" + sp.era + "。" + sp.fact) + '</div>' +
          '<div class="sf-metrics"><span>身长/翼展 <b>' + sp.lengthM + ' 米</b></span><span>高度 <b>' + sp.heightM + ' 米</b></span><span>体重 <b>' + sp.weight + '</b></span></div>' +
          '<p>' + sp.fact + '</p>' +
          '<div class="sf-compare">和「' + ref.name + '」对比：身长约为它的 <b>' + ratio + ' 倍</b></div>' +
        '</article>';
      }).join("");
    }

    document.getElementById("scale-refs").addEventListener("click", function (e) {
      const b = e.target.closest("[data-ref]");
      if (!b) return;
      refId = b.dataset.ref;
      document.querySelectorAll("#scale-refs .p1-pill").forEach(function (x) { x.classList.toggle("on", x === b); });
      render();
    });

    document.getElementById("scale-species").addEventListener("click", function (e) {
      const b = e.target.closest("[data-sp]");
      if (!b) return;
      const id = b.dataset.sp;
      if (selected.includes(id)) {
        if (selected.length === 1) return;
        selected = selected.filter(function (x) { return x !== id; });
      } else {
        if (selected.length >= 3) selected.shift();
        selected.push(id);
      }
      document.querySelectorAll("#scale-species .p1-pill").forEach(function (x) {
        x.classList.toggle("on", selected.includes(x.dataset.sp));
      });
      render();
    });

    window.addEventListener("resize", function () {
      if (!root.hidden) render();
    });
    root.__rerender = render;
    render();
  }


  // ====== 4. 小小考古学家：12种化石盲盒目录 ======
  const FOSSIL_CATALOG = [
    {
      id: "archaeopteryx",
      name: "始祖鸟化石",
      latin: "Archaeopteryx",
      category: "带羽恐龙 · 鸟类祖先",
      badge: "带羽毛的飞翔先锋",
      era: "1.5 亿年前 · 侏罗纪晚期",
      shortEra: "1.5亿年前",
      location: "德国索伦霍芬石灰岩",
      clue: "这块细密的浅黄石灰岩来自 1.5 亿年前的欧洲潟湖，岩层里似乎印着细腻的羽毛纹路和细小骨爪……",
      rockPalette: ["#c9b88f", "#b6a278", "#8f7a53", "#dfd2b0"],
      sandPalette: ["#e5d3a8", "#d4be8e", "#bfa675", "#998157"],
      audio: "p1-fossil-archaeopteryx",
      story: "恭喜你挖出了珍贵的始祖鸟骨架！仔细看它的翅膀边缘还印着清晰的羽毛痕迹，嘴里有小牙齿、尾巴长着长骨节，正是恐龙演化成鸟类的铁证！",
      secret: "索伦霍芬的古代潟湖几乎没有氧气，遗体沉入细腻石灰泥后不易腐烂，连一根根羽毛的细纹都被完美保存了下来。",
      facts: ["体长约 50 厘米，和今天的喜鹊差不多大", "翼尖保留着三根可以攀爬的小爪子", "同时拥有恐龙的牙齿长尾与鸟类的飞羽"]
    },
    {
      id: "triceratops",
      name: "三角龙化石",
      latin: "Triceratops",
      category: "角龙类 · 植食巨兽",
      badge: "三根长角的装甲勇士",
      era: "6800 万年前 · 白垩纪晚期",
      shortEra: "6800万年前",
      location: "北美洲地狱溪组",
      clue: "厚实的红褐色砂岩来自 6800 万年前的北美河谷，隐约露出宽大盾牌般的骨片和粗壮的角状骨骼……",
      rockPalette: ["#b59575", "#9e7d5d", "#785c42", "#cca987"],
      sandPalette: ["#dbb994", "#c8a37b", "#b08a64", "#8a6847"],
      audio: "p1-fossil-triceratops",
      story: "太棒啦！你清扫出了一具威风凛凛的三角龙骨架！它那扇巨大的骨质头盾和眉骨上的两根长角能保护脖子，正面迎战霸王龙也毫不退缩。",
      secret: "科学家在三角龙的颈盾化石上找到过霸王龙的咬痕，而且伤口已经愈合——说明三角龙真的曾在搏斗中逃生！",
      facts: ["单单头骨就长达 2 米以上，占身长近三分之一", "嘴前有坚硬的鹦鹉状喙，擅长剪断坚韧植物", "成群生活的植食恐龙，会围成圈保护小恐龙"]
    },
    {
      id: "trex",
      name: "霸王龙化石",
      latin: "Tyrannosaurus rex",
      category: "兽脚类 · 顶级掠食者",
      badge: "白垩纪终极捕食者",
      era: "6700 万年前 · 白垩纪晚期",
      shortEra: "6700万年前",
      location: "北美洲蒙大拿州",
      clue: "深沉的赭色砂岩来自 6700 万年前的北美森林，岩层里藏着巨大的弧形肋骨和一排锋利锯齿般的影子……",
      rockPalette: ["#a9886e", "#917056", "#6c513c", "#c2a288"],
      sandPalette: ["#d6b08c", "#c29972", "#a8805b", "#825f41"],
      audio: "p1-fossil-trex",
      story: "惊人的考古发现！完整霸王龙骨架重见天日！它粗壮的后腿和布满香蕉大小牙齿的巨型头骨，让它拥有陆地动物中最强悍的咬合力。",
      secret: "霸王龙的牙齿并不是扁平刀片，而是像粗钉子一样圆厚带锯齿，连猎物的粗骨头都能一口咬碎！",
      facts: ["体长约 12 米，光是一颗牙齿就比香蕉还粗", "前肢虽然短小，但每条手臂能提起上百公斤重物", "嗅觉区域占大脑很大比例，隔着几公里就能闻到猎物"]
    },
    {
      id: "stegosaurus",
      name: "剑龙化石",
      latin: "Stegosaurus",
      category: "装甲类 · 植食恐龙",
      badge: "背披骨板的尾刺武士",
      era: "1.5 亿年前 · 侏罗纪晚期",
      shortEra: "1.5亿年前",
      location: "北美洲莫里森组",
      clue: "这块灰褐色的侏罗纪泥岩里，沿着弯曲脊柱排布着一排奇怪的菱形扁平骨片，尾巴末端还藏着四根尖刺……",
      rockPalette: ["#9d967c", "#867f66", "#635d48", "#b8b094"],
      sandPalette: ["#cfc5a3", "#bbb08b", "#a39873", "#7d7456"],
      audio: "p1-fossil-stegosaurus",
      story: "哇！你发掘出了大名鼎鼎的剑龙！它背上交错排列着 17 块巨大的菱形骨板，尾巴末端还长着四根长达一米的锋利尾刺，是天生的防御大师！",
      secret: "剑龙的脑袋小得像一颗核桃，但骨板上布满血管沟槽，既能晒太阳取暖，遇到敌人时还能充血变红吓退对手。",
      facts: ["背上的菱形骨板是左右交错排列，而不是并排的", "尾巴上的四根长刺被古生物学家昵称为「尾刺锤」", "主要吃低矮的蕨类与苏铁植物"]
    },
    {
      id: "brachiosaurus",
      name: "腕龙化石",
      latin: "Brachiosaurus",
      category: "蜥脚类 · 长颈巨人",
      badge: "直插云霄的树冠食客",
      era: "1.54 亿年前 · 侏罗纪晚期",
      shortEra: "1.54亿年前",
      location: "北美洲与坦桑尼亚",
      clue: "厚重的黄褐色砂岩里，一串又粗又长的巨型颈椎骨斜斜向上延伸，前肢骨骼居然比后肢还要长……",
      rockPalette: ["#b4a17e", "#9d8a68", "#756549", "#cbb996"],
      sandPalette: ["#decba6", "#cbb68d", "#b39d74", "#8a7652"],
      audio: "p1-fossil-brachiosaurus",
      story: "了不起的巨型发现！这是高大优雅的腕龙化石！它像史前长颈鹿一样前腿比后腿长，抬起头就能轻松吃到 12 米高大树顶端的嫩叶。",
      secret: "「腕龙」的名字意思就是「手臂蜥蜴」，因为它的前肢长得出奇；它的鼻孔竟然长在头顶高高的骨冠上！",
      facts: ["抬头高度可达 12 到 13 米，相当于四层楼高", "巨型颈椎里藏着许多气囊空腔，帮长脖子减轻重量", "每天要吃掉几百公斤针叶和蕨类植物"]
    },
    {
      id: "pteranodon",
      name: "无齿翼龙化石",
      latin: "Pteranodon",
      category: "翼龙目 · 天空滑翔者",
      badge: "乘风破浪的海洋滑翔机",
      era: "8500 万年前 · 白垩纪晚期",
      shortEra: "8500万年前",
      location: "北美洲堪萨斯白垩岩",
      clue: "细腻的淡灰白色白垩海相岩层中，躺着极轻、极细长的中空骨骼，还有一根向后高高翘起的头冠骨……",
      rockPalette: ["#b8b5a6", "#9f9c8c", "#787566", "#d1cec0"],
      sandPalette: ["#dbd7c5", "#c7c2ad", "#afa994", "#87826f"],
      audio: "p1-fossil-pteranodon",
      story: "太精彩啦！你挖出了白垩纪天空的滑翔冠军——无齿翼龙！它其实不是恐龙，而是恐龙的飞行近亲，靠一根超长的第四手指撑起宽阔皮膜翅膀。",
      secret: "无齿翼龙的骨头薄得像纸片一样中空，展翼超过 6 米，体重却只有二十多公斤，乘着海风就能滑翔上百公里！",
      facts: ["嘴巴像长矛一样细长，一颗牙齿也没有", "头后巨大的骨冠像方向舵，飞行时帮它保持平衡", "经常掠过远古海面，用长喙叼起鱼类"]
    },
    {
      id: "velociraptor",
      name: "迅猛龙化石",
      latin: "Velociraptor",
      category: "兽脚类 · 敏捷猎手",
      badge: "镰刀利爪的沙漠猎手",
      era: "7500 万年前 · 白垩纪晚期",
      shortEra: "7500万年前",
      location: "蒙古戈壁沙漠",
      clue: "来自 7500 万年前红橙色戈壁沙漠砂岩，里面藏着一具轻盈小巧的骨架，脚趾上弯着一把锋利的镰刀骨爪……",
      rockPalette: ["#bf8d68", "#a87652", "#805639", "#d6a783"],
      sandPalette: ["#e3b58f", "#cfa078", "#b88860", "#8f6543"],
      audio: "p1-fossil-velociraptor",
      story: "哇！你发现了蒙古戈壁沙漠里的明星猎手——迅猛龙！真实的迅猛龙其实只有火鸡那么大，前臂上还长着羽毛，奔跑时靠僵直的尾巴急转弯。",
      secret: "科学家在迅猛龙的前臂尺骨上发现了一排「羽茎瘤」，证明这只小猎手其实披着一身酷炫的羽毛！",
      facts: ["真实体长约 1.8 米，身高只到小朋友的膝盖到腰间", "每只脚的第二趾都有一根弯曲锋利的「镰刀爪」", "细长的尾巴像平衡杆，高速追击时稳稳控制方向"]
    },
    {
      id: "parasaurolophus",
      name: "副栉龙化石",
      latin: "Parasaurolophus",
      category: "鸭嘴龙类 · 草原音乐家",
      badge: "头顶号角的远古歌唱家",
      era: "7600 万年前 · 白垩纪晚期",
      shortEra: "7600万年前",
      location: "北美洲恐龙公园组",
      clue: "青灰带褐的河床岩层里，一具优美的骨架头顶向后弯出一根长长的管状骨冠，就像一把远古长号……",
      rockPalette: ["#939c8c", "#7c8675", "#5a6354", "#adb7a6"],
      sandPalette: ["#c7ceb9", "#b2ba9f", "#99a287", "#747d65"],
      audio: "p1-fossil-parasaurolophus",
      story: "好神奇的发现！这是恐龙界的音乐家——副栉龙！它头顶那根长达 1 米多、向后弯曲的骨冠其实是中空的，吹气时能发出低沉悠扬的号角声！",
      secret: "科学家用电脑三维扫描了副栉龙的头冠内部管道，真的还原出了它类似低音号和雾笛的浑厚叫声！",
      facts: ["嘴巴扁扁的像鸭子，后面藏着几百颗磨碎树叶的牙齿", "既能四足慢走，遇到危险也能两条后腿飞奔", "靠头冠发出的声音在森林里和同伴远距离联络"]
    },
    {
      id: "ankylosaurus",
      name: "甲龙化石",
      latin: "Ankylosaurus",
      category: "装甲类 · 活体坦克",
      badge: "自带铁锤的史前坦克",
      era: "6600 万年前 · 白垩纪末期",
      shortEra: "6600万年前",
      location: "北美洲地狱溪组",
      clue: "坚硬的灰褐色砂岩里满是成排的盾形骨甲块，尾巴末端竟然融合成一颗沉甸甸的巨型骨锤……",
      rockPalette: ["#998c7c", "#827566", "#5e5347", "#b3a594"],
      sandPalette: ["#cfc2b0", "#bbaea0", "#a19484", "#7b7062"],
      audio: "p1-fossil-ankylosaurus",
      story: "太酷啦！你挖出了一辆史前「活体坦克」——甲龙！它全身从头到背铺满厚厚的皮内骨甲，就连眼皮上都长着骨板保护，尾巴末端还有一颗大骨锤！",
      secret: "甲龙甩动尾锤的力量巨大，一击就足以打断霸王龙的腿骨，所以连霸王龙也不敢轻易招惹它！",
      facts: ["体长约 6 到 8 米，宽阔低矮，很难被敌人掀翻", "背上的骨板不是粘在骨头上，而是长在厚皮肤里的", "尾锤由好几块大骨头牢牢融合而成，结实无比"]
    },
    {
      id: "mosasaurus",
      name: "沧龙化石",
      latin: "Mosasaurus",
      category: "海生爬行动物 · 海洋霸主",
      badge: "白垩纪深海终极巨兽",
      era: "7000 万年前 · 白垩纪晚期",
      shortEra: "7000万年前",
      location: "欧洲默兹河白垩层",
      clue: "这块灰蓝调的白垩海床岩石里，绵延着波浪般的巨长脊柱、四只船桨般的鳍肢骨骼和布满圆锥牙的巨颚……",
      rockPalette: ["#7e9096", "#687b82", "#495a61", "#98aab0"],
      sandPalette: ["#b8c7c9", "#9fb0b4", "#84979c", "#627479"],
      audio: "p1-fossil-mosasaurus",
      story: "震撼的海洋大发现！这是白垩纪海洋的顶级霸主——沧龙！它并不是恐龙，而是与今天巨蜥、蛇类有亲缘关系的巨型海生爬行动物。",
      secret: "沧龙的口腔顶上还藏着第二排向后弯曲的「翼骨齿」，滑溜溜的大鱼和菊石一旦进嘴就绝对逃不掉！",
      facts: ["体长可达 13 到 17 米，是白垩纪海洋里的巨无霸", "四肢演化成宽阔的船桨鳍，靠强壮尾鳍像鲨鱼一样冲刺", "需要像鲸鱼一样定期浮出水面呼吸空气"]
    },
    {
      id: "ammonite",
      name: "菊石化石",
      latin: "Ammonite",
      category: "头足纲软体动物 · 海洋螺旋",
      badge: "黄金比例的远古海螺",
      era: "1.8 亿年前 · 侏罗纪海洋",
      shortEra: "1.8亿年前",
      location: "远古侏罗纪浅海岩层",
      clue: "深青灰色的海相页岩中，藏着一个散发温润金光的完美螺旋图案，表面刻着精致的放射状肋纹……",
      rockPalette: ["#7a8286", "#636b70", "#454c50", "#959ea3"],
      sandPalette: ["#c4bc9e", "#afa789", "#948c6f", "#706a52"],
      audio: "p1-fossil-ammonite",
      story: "美得像一件天然珠宝！你挖出了一枚保存完好的菊石化石！它其实是乌贼和鹦鹉螺的远古亲戚，在恐龙时代的大海里喷水游动。",
      secret: "菊石外壳内部被分成许多小气室，它只要调节气室里的气体和海水比例，就能像潜水艇一样自由上浮或下潜！",
      facts: ["外壳遵循奇妙的数学对数螺线，越往外越宽", "有些化石经过黄铁矿化后，会泛出迷人的金色光泽", "在地球海洋里繁盛了三亿多年，和恐龙一同在白垩纪末消失"]
    },
    {
      id: "trilobite",
      name: "三叶虫化石",
      latin: "Trilobite",
      category: "节肢动物 · 寒武纪元老",
      badge: "五亿年前的海洋小甲士",
      era: "5 亿年前 · 寒武纪浅海",
      shortEra: "5亿年前",
      location: "寒武纪浅海页岩",
      clue: "这块比恐龙还古老三亿年的深色页岩中，隐约浮现出左右对称、分成三纵叶的精致分节甲壳……",
      rockPalette: ["#6e7378", "#585d63", "#3d4147", "#878d94"],
      sandPalette: ["#b8b3a4", "#a39d8d", "#8a8475", "#686357"],
      audio: "p1-fossil-trilobite",
      story: "穿越五亿年的超级老前辈！你挖出了一只精致的三叶虫化石！早在恐龙出现之前三亿年，它们就成群结队在寒武纪的温暖浅海底爬行觅食。",
      secret: "三叶虫的复眼竟然是由透明的「方解石晶体」构成的，是地球上最早进化出清晰视力的动物之一，遇险时还能像西瓜虫一样卷成球！",
      facts: ["身体纵向分成中叶和左右两片侧叶，因此得名「三叶虫」", "在地球上繁衍生息了近 3 亿年，演化出两万多个种类", "外骨骼每隔一段时间就会蜕壳，所以留下了特别多化石"]
    }
  ];


  // ====== 5A. 化石岩层底板 + 骨骼绘本工具 + 化石 1~6 ======
  // 绘本沉积岩层插画底图（加载完成前退回原 Canvas 岩层绘制）
  let fossilRockImg = null;
  (function loadFossilRock() {
    const img = new Image();
    img.decoding = "async";
    img.onload = function () {
      fossilRockImg = img;
      if (typeof window.__lifeFossilArtReady === "function") window.__lifeFossilArtReady();
    };
    img.src = "./images/storybook/fossil-rock-bg.webp";
  })();

  function drawRockMatrix(ctx, w, h, fossil, glow) {
    if (fossilRockImg) {
      try {
        ctx.save();
        const img = fossilRockImg;
        const iw = img.naturalWidth, ih = img.naturalHeight;
        const scale = Math.max(w / iw, h / ih);
        const sw = w / scale, sh = h / scale;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, w, h);
        // 每块化石的岩层色调略有不同，保留原有的 rockPalette 差异
        const pal = fossil.rockPalette;
        if (pal && pal[1]) {
          ctx.save();
          ctx.globalCompositeOperation = "multiply";
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = pal[1];
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
        // 化石周围微微凹陷的暖色光晕
        const cav = ctx.createRadialGradient(w * 0.5, h * 0.52, Math.min(w, h) * 0.08, w * 0.5, h * 0.52, Math.max(w, h) * 0.5);
        cav.addColorStop(0, glow ? "rgba(255, 245, 206, 0.22)" : "rgba(60, 40, 20, 0.10)");
        cav.addColorStop(0.7, "rgba(60, 40, 20, 0.04)");
        cav.addColorStop(1, "rgba(40, 26, 14, 0.22)");
        ctx.fillStyle = cav;
        ctx.fillRect(0, 0, w, h);
        if (glow) {
          const spot = ctx.createRadialGradient(w * 0.5, h * 0.48, 12, w * 0.5, h * 0.48, w * 0.44);
          spot.addColorStop(0, "rgba(255, 244, 198, 0.26)");
          spot.addColorStop(0.6, "rgba(255, 226, 146, 0.08)");
          spot.addColorStop(1, "rgba(255, 226, 146, 0)");
          ctx.fillStyle = spot;
          ctx.fillRect(0, 0, w, h);
        }
      } finally {
        ctx.restore();
      }
      return;
    }
    try {
      ctx.save();
      const pal = fossil.rockPalette || ["#b8a27c", "#9e8660", "#766042", "#d0bc98"];
      const g = ctx.createLinearGradient(0, 0, w * 0.2, h);
      g.addColorStop(0, pal[3]);
      g.addColorStop(0.28, pal[0]);
      g.addColorStop(0.72, pal[1]);
      g.addColorStop(1, pal[2]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Sedimentary horizontal strata bands
      const rng = makeRng(fossil.id.split("").reduce(function (a, c) { return a * 31 + c.charCodeAt(0); }, 7));
      for (let i = 0; i < 11; i++) {
        const sy = (i + 0.4) * (h / 11);
        ctx.fillStyle = i % 2 === 0 ? "rgba(255, 248, 232, 0.08)" : "rgba(32, 22, 12, 0.09)";
        ctx.beginPath();
        ctx.moveTo(0, sy);
        for (let x = 0; x <= w; x += 48) {
          ctx.lineTo(x, sy + Math.sin(x * 0.015 + i * 1.4) * 5 + (rng() - 0.5) * 3);
        }
        ctx.lineTo(w, sy + h / 12);
        ctx.lineTo(0, sy + h / 12);
        ctx.closePath();
        ctx.fill();
      }

      // Fine mineral grain & tiny fossilized shell flecks
      for (let i = 0; i < 140; i++) {
        const px = rng() * w;
        const py = rng() * h;
        const pr = safeR(0.7 + rng() * 1.8);
        ctx.fillStyle = i % 3 === 0 ? "rgba(255, 247, 226, 0.16)" : "rgba(42, 30, 18, 0.15)";
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle hair-line rock fractures near edges
      ctx.strokeStyle = "rgba(42, 28, 16, 0.18)";
      ctx.lineWidth = 1.1;
      for (let c = 0; c < 4; c++) {
        const sx = (c % 2 === 0 ? 12 + rng() * 55 : w - 12 - rng() * 55);
        const sy = 16 + rng() * (h - 32);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + (rng() - 0.5) * 48, sy + (rng() - 0.5) * 28);
        ctx.lineTo(sx + (rng() - 0.5) * 76, sy + (rng() - 0.5) * 44);
        ctx.stroke();
      }

      // Recessed museum cavity halo behind the fossil
      const cav = ctx.createRadialGradient(w * 0.5, h * 0.52, Math.min(w, h) * 0.08, w * 0.5, h * 0.52, Math.max(w, h) * 0.48);
      cav.addColorStop(0, glow ? "rgba(255, 245, 206, 0.24)" : "rgba(38, 26, 15, 0.22)");
      cav.addColorStop(0.65, "rgba(38, 26, 15, 0.08)");
      cav.addColorStop(1, "rgba(24, 16, 10, 0.26)");
      ctx.fillStyle = cav;
      ctx.fillRect(0, 0, w, h);

      // Warm golden museum spotlight when revealed!
      if (glow) {
        const spot = ctx.createRadialGradient(w * 0.5, h * 0.48, 12, w * 0.5, h * 0.48, w * 0.44);
        spot.addColorStop(0, "rgba(255, 244, 198, 0.28)");
        spot.addColorStop(0.6, "rgba(255, 226, 146, 0.08)");
        spot.addColorStop(1, "rgba(255, 226, 146, 0)");
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, w, h);
      }
    } finally {
      ctx.restore();
    }
  }

  // Bone palette helper (aged mineralized ivory-ochre)
  function boneStyle(ctx, glow) {
    return {
      fill: glow ? "#fcf6e3" : "#efe5ca",
      mid: glow ? "#e7d8b4" : "#d8c7a0",
      stroke: "#6a5337",
      cavity: "#5c452d",
      shadow: "rgba(38, 25, 13, 0.44)"
    };
  }

  function applyBoneShadow(ctx, glow) {
    ctx.shadowColor = glow ? "rgba(255, 236, 170, 0.55)" : "rgba(36, 23, 12, 0.42)";
    ctx.shadowBlur = glow ? 12 : 4;
    ctx.shadowOffsetX = glow ? 0 : 2;
    ctx.shadowOffsetY = glow ? 0 : 2.5;
  }

  function drawBoneBar(ctx, x1, y1, x2, y2, thickness, st) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 0.5) return;
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(ang);
    const r = safeR(thickness * 0.5);
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = Math.max(1, thickness * 0.16);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.quadraticCurveTo(len * 0.5, -r * 0.62, len, -r * 0.88);
    ctx.arc(len, 0, r * 0.92, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.quadraticCurveTo(len * 0.5, r * 0.62, 0, r * 0.85);
    ctx.arc(0, 0, r * 0.92, Math.PI * 0.55, -Math.PI * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle marrow highlight
    ctx.strokeStyle = "rgba(255, 255, 248, 0.55)";
    ctx.lineWidth = Math.max(0.8, thickness * 0.14);
    ctx.beginPath();
    ctx.moveTo(r, -r * 0.25);
    ctx.lineTo(len - r, -r * 0.25);
    ctx.stroke();
    ctx.restore();
  }

  function drawVertebraeCurve(ctx, pts, startW, endW, count, st) {
    if (pts.length < 2) return;
    // Sample polyline evenly
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segs.push({ x1: pts[i - 1][0], y1: pts[i - 1][1], x2: pts[i][0], y2: pts[i][1], d: d });
      total += d;
    }
    if (total < 1) return;
    function sampleAt(t) {
      let target = clamp(t, 0, 1) * total;
      for (let i = 0; i < segs.length; i++) {
        if (target <= segs[i].d || i === segs.length - 1) {
          const u = segs[i].d > 0 ? target / segs[i].d : 0;
          return {
            x: lerp(segs[i].x1, segs[i].x2, u),
            y: lerp(segs[i].y1, segs[i].y2, u),
            ang: Math.atan2(segs[i].y2 - segs[i].y1, segs[i].x2 - segs[i].x1)
          };
        }
        target -= segs[i].d;
      }
      return { x: pts[0][0], y: pts[0][1], ang: 0 };
    }
    // Underlying spine line
    ctx.save();
    ctx.strokeStyle = st.mid;
    ctx.lineWidth = Math.max(1.5, Math.min(startW, endW) * 0.55);
    ctx.lineCap = "round";
    ctx.beginPath();
    pts.forEach(function (p, idx) {
      if (idx === 0) ctx.moveTo(p[0], p[1]);
      else ctx.lineTo(p[0], p[1]);
    });
    ctx.stroke();

    // Individual vertebra blocks with neural spines
    for (let i = 0; i < count; i++) {
      const t = count > 1 ? i / (count - 1) : 0.5;
      const p = sampleAt(t);
      const sz = lerp(startW, endW, t);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.ang);
      ctx.fillStyle = st.fill;
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = Math.max(0.8, sz * 0.14);
      roundRectPath(ctx, -sz * 0.48, -sz * 0.52, sz * 0.96, sz * 0.96, sz * 0.24);
      ctx.fill();
      ctx.stroke();
      // Dorsal neural spine notch
      if (sz > 4.2) {
        ctx.beginPath();
        ctx.moveTo(-sz * 0.18, -sz * 0.52);
        ctx.lineTo(0, -sz * 0.95);
        ctx.lineTo(sz * 0.22, -sz * 0.52);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- Fossil 1: 始祖鸟 (Archaeopteryx) ----
  function drawFossilArchaeopteryx(ctx, cx, cy, s, st) {
    // Subtle limestone feather impressions fanning out from both wings and tail
    ctx.save();
    ctx.strokeStyle = "rgba(86, 68, 42, 0.34)";
    ctx.fillStyle = "rgba(244, 234, 206, 0.24)";
    ctx.lineWidth = 1.6 * s;
    // Left wing feather fan
    for (let i = 0; i < 11; i++) {
      const a = -2.42 + i * 0.145;
      const len = (74 + Math.sin(i * 0.38) * 34) * s;
      const bx = cx - 40 * s - i * 8.5 * s;
      const by = cy - 18 * s + i * 2.5 * s;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + Math.cos(a) * len * 0.55 - 8 * s, by + Math.sin(a) * len * 0.55, bx + Math.cos(a) * len, by + Math.sin(a) * len);
      ctx.stroke();
    }
    // Right wing feather fan
    for (let i = 0; i < 11; i++) {
      const a = -0.72 - i * 0.145;
      const len = (74 + Math.sin(i * 0.38) * 34) * s;
      const bx = cx + 40 * s + i * 8.5 * s;
      const by = cy - 18 * s + i * 2.5 * s;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + Math.cos(a) * len * 0.55 + 8 * s, by + Math.sin(a) * len * 0.55, bx + Math.cos(a) * len, by + Math.sin(a) * len);
      ctx.stroke();
    }
    // Tail feather frond impressions
    for (let i = 0; i < 10; i++) {
      const tx = cx - 8 * s - i * 11 * s;
      const ty = cy + 28 * s + i * 8 * s;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - 24 * s, ty + 14 * s);
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + 18 * s, ty + 22 * s);
      ctx.stroke();
    }
    ctx.restore();

    // Long bony dinosaur-like tail + spine + S-curved neck
    drawVertebraeCurve(ctx, [
      [cx - 118 * s, cy + 106 * s],
      [cx - 56 * s, cy + 62 * s],
      [cx - 4 * s, cy + 20 * s],
      [cx + 6 * s, cy - 28 * s],
      [cx + 34 * s, cy - 68 * s],
      [cx + 62 * s, cy - 84 * s]
    ], 4.2 * s, 8.2 * s, 26, st);

    // Delicate ribcage
    ctx.strokeStyle = st.fill;
    ctx.lineWidth = 3.2 * s;
    for (let i = 0; i < 7; i++) {
      const ry = cy - 18 * s + i * 7.2 * s;
      ctx.beginPath();
      ctx.arc(cx + 2 * s, ry, (18 + Math.sin(i * 0.5) * 6) * s, -0.35, Math.PI + 0.35);
      ctx.stroke();
    }

    // Spread wing arm bones + 3 clawed wing fingers on each wing!
    drawBoneBar(ctx, cx - 8 * s, cy - 22 * s, cx - 64 * s, cy - 52 * s, 7.5 * s, st);
    drawBoneBar(ctx, cx - 64 * s, cy - 52 * s, cx - 134 * s, cy - 30 * s, 6.2 * s, st);
    drawBoneBar(ctx, cx - 134 * s, cy - 30 * s, cx - 188 * s, cy + 6 * s, 4.5 * s, st);
    // 3 clawed fingers (left)
    [[-142, -46], [-152, -38], [-156, -24]].forEach(function (f) {
      drawBoneBar(ctx, cx - 132 * s, cy - 30 * s, cx + f[0] * s, cy + f[1] * s, 2.8 * s, st);
    });

    drawBoneBar(ctx, cx + 10 * s, cy - 22 * s, cx + 68 * s, cy - 52 * s, 7.5 * s, st);
    drawBoneBar(ctx, cx + 68 * s, cy - 52 * s, cx + 136 * s, cy - 28 * s, 6.2 * s, st);
    drawBoneBar(ctx, cx + 136 * s, cy - 28 * s, cx + 190 * s, cy + 8 * s, 4.5 * s, st);
    // 3 clawed fingers (right)
    [[144, -44], [154, -36], [158, -22]].forEach(function (f) {
      drawBoneBar(ctx, cx + 134 * s, cy - 28 * s, cx + f[0] * s, cy + f[1] * s, 2.8 * s, st);
    });

    // Hind legs splayed on slab
    drawBoneBar(ctx, cx - 6 * s, cy + 22 * s, cx - 38 * s, cy + 60 * s, 6.5 * s, st);
    drawBoneBar(ctx, cx - 38 * s, cy + 60 * s, cx - 22 * s, cy + 102 * s, 4.8 * s, st);
    drawBoneBar(ctx, cx + 8 * s, cy + 22 * s, cx + 44 * s, cy + 58 * s, 6.5 * s, st);
    drawBoneBar(ctx, cx + 44 * s, cy + 58 * s, cx + 66 * s, cy + 98 * s, 4.8 * s, st);

    // Toothed Archaeopteryx skull
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 58 * s, cy - 86 * s);
    ctx.quadraticCurveTo(cx + 76 * s, cy - 102 * s, cx + 96 * s, cy - 92 * s);
    ctx.lineTo(cx + 128 * s, cy - 80 * s);
    ctx.lineTo(cx + 96 * s, cy - 72 * s);
    ctx.quadraticCurveTo(cx + 72 * s, cy - 70 * s, cx + 58 * s, cy - 80 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Eye socket
    ctx.fillStyle = st.cavity;
    ctx.beginPath();
    ctx.arc(cx + 84 * s, cy - 86 * s, 6.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- Fossil 2: 三角龙 (Triceratops) ----
  function drawFossilTriceratops(ctx, cx, cy, s, st) {
    // Spine from tail to skull
    drawVertebraeCurve(ctx, [
      [cx - 210 * s, cy + 28 * s],
      [cx - 140 * s, cy + 10 * s],
      [cx - 60 * s, cy - 26 * s],
      [cx + 18 * s, cy - 24 * s],
      [cx + 78 * s, cy - 10 * s]
    ], 5 * s, 11.5 * s, 24, st);

    // Deep curved ribcage
    for (let i = 0; i < 9; i++) {
      const rx = cx - 64 * s + i * 14.5 * s;
      const ry = cy - 22 * s + Math.abs(i - 4) * 2 * s;
      const rlen = (58 - Math.abs(i - 4) * 5) * s;
      ctx.strokeStyle = st.fill;
      ctx.lineWidth = 5 * s;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx - 8 * s, ry + rlen * 0.55, rx + 4 * s, ry + rlen);
      ctx.stroke();
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = 1.1 * s;
      ctx.stroke();
    }

    // Pelvis & shoulder girdle
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.ellipse(cx - 72 * s, cy - 10 * s, 28 * s, 15 * s, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + 46 * s, cy - 2 * s, 14 * s, 28 * s, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sturdy four-legged skeleton
    drawBoneBar(ctx, cx - 80 * s, cy + 2 * s, cx - 96 * s, cy + 54 * s, 11 * s, st);
    drawBoneBar(ctx, cx - 96 * s, cy + 54 * s, cx - 86 * s, cy + 104 * s, 9 * s, st);
    drawBoneBar(ctx, cx - 56 * s, cy + 4 * s, cx - 44 * s, cy + 56 * s, 10 * s, st);
    drawBoneBar(ctx, cx - 44 * s, cy + 56 * s, cx - 50 * s, cy + 104 * s, 8.5 * s, st);
    drawBoneBar(ctx, cx + 38 * s, cy + 16 * s, cx + 22 * s, cy + 62 * s, 10.5 * s, st);
    drawBoneBar(ctx, cx + 22 * s, cy + 62 * s, cx + 28 * s, cy + 104 * s, 8.8 * s, st);
    drawBoneBar(ctx, cx + 56 * s, cy + 16 * s, cx + 70 * s, cy + 62 * s, 10 * s, st);
    drawBoneBar(ctx, cx + 70 * s, cy + 62 * s, cx + 64 * s, cy + 104 * s, 8.5 * s, st);

    // Giant scalloped frill + horned skull + parrot beak
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 76 * s, cy - 16 * s);
    ctx.bezierCurveTo(cx + 62 * s, cy - 72 * s, cx + 98 * s, cy - 108 * s, cx + 134 * s, cy - 86 * s);
    ctx.bezierCurveTo(cx + 150 * s, cy - 72 * s, cx + 150 * s, cy - 38 * s, cx + 132 * s, cy - 12 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Frill relief recesses
    ctx.fillStyle = st.cavity;
    ctx.beginPath();
    ctx.ellipse(cx + 104 * s, cy - 58 * s, 14 * s, 20 * s, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Skull snout & parrot beak
    ctx.fillStyle = st.fill;
    ctx.beginPath();
    ctx.moveTo(cx + 114 * s, cy - 36 * s);
    ctx.lineTo(cx + 188 * s, cy - 12 * s);
    ctx.quadraticCurveTo(cx + 206 * s, cy + 2 * s, cx + 194 * s, cy + 20 * s);
    ctx.lineTo(cx + 124 * s, cy + 16 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Eye & nasal fenestrae
    ctx.fillStyle = st.cavity;
    ctx.beginPath();
    ctx.arc(cx + 138 * s, cy - 14 * s, 9 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 174 * s, cy + 2 * s, 9 * s, 6 * s, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // 3 iconic curved horns!
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1.6 * s;
    // Upper brow horn
    ctx.beginPath();
    ctx.moveTo(cx + 136 * s, cy - 32 * s);
    ctx.quadraticCurveTo(cx + 176 * s, cy - 52 * s, cx + 218 * s, cy - 72 * s);
    ctx.quadraticCurveTo(cx + 180 * s, cy - 36 * s, cx + 140 * s, cy - 20 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Second brow horn
    ctx.beginPath();
    ctx.moveTo(cx + 132 * s, cy - 24 * s);
    ctx.quadraticCurveTo(cx + 172 * s, cy - 38 * s, cx + 212 * s, cy - 52 * s);
    ctx.quadraticCurveTo(cx + 174 * s, cy - 24 * s, cx + 136 * s, cy - 14 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Nasal horn
    ctx.beginPath();
    ctx.moveTo(cx + 178 * s, cy - 12 * s);
    ctx.quadraticCurveTo(cx + 194 * s, cy - 32 * s, cx + 202 * s, cy - 28 * s);
    ctx.quadraticCurveTo(cx + 196 * s, cy - 10 * s, cx + 186 * s, cy - 6 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // ---- Fossil 3: 霸王龙 (Tyrannosaurus rex) ----
  function drawFossilTRex(ctx, cx, cy, s, st) {
    // Sweeping horizontal spine & S-neck
    drawVertebraeCurve(ctx, [
      [cx - 222 * s, cy + 10 * s],
      [cx - 142 * s, cy - 8 * s],
      [cx - 56 * s, cy - 26 * s],
      [cx + 30 * s, cy - 36 * s],
      [cx + 80 * s, cy - 56 * s],
      [cx + 104 * s, cy - 72 * s]
    ], 4.8 * s, 12 * s, 28, st);

    // Deep ribcage
    for (let i = 0; i < 9; i++) {
      const rx = cx - 44 * s + i * 13 * s;
      const ry = cy - 26 * s - i * 1.2 * s;
      const rlen = (54 - Math.abs(i - 4) * 5) * s;
      ctx.strokeStyle = st.fill;
      ctx.lineWidth = 4.6 * s;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx - 10 * s, ry + rlen * 0.55, rx + 5 * s, ry + rlen);
      ctx.stroke();
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = 1.1 * s;
      ctx.stroke();
    }

    // Massive pelvis
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.ellipse(cx - 32 * s, cy - 16 * s, 30 * s, 15 * s, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tiny iconic 2-fingered arms
    drawBoneBar(ctx, cx + 62 * s, cy - 18 * s, cx + 82 * s, cy + 4 * s, 5.2 * s, st);
    drawBoneBar(ctx, cx + 82 * s, cy + 4 * s, cx + 98 * s, cy + 1 * s, 4 * s, st);
    drawBoneBar(ctx, cx + 98 * s, cy + 1 * s, cx + 108 * s, cy - 5 * s, 2.5 * s, st);
    drawBoneBar(ctx, cx + 98 * s, cy + 1 * s, cx + 107 * s, cy + 5 * s, 2.5 * s, st);

    // Powerful hind legs & 3-toed bird feet
    drawBoneBar(ctx, cx - 36 * s, cy - 4 * s, cx - 10 * s, cy + 48 * s, 13 * s, st);
    drawBoneBar(ctx, cx - 10 * s, cy + 48 * s, cx - 36 * s, cy + 98 * s, 10 * s, st);
    drawBoneBar(ctx, cx - 36 * s, cy + 98 * s, cx - 4 * s, cy + 106 * s, 7 * s, st);

    drawBoneBar(ctx, cx - 12 * s, cy - 2 * s, cx + 22 * s, cy + 46 * s, 12.5 * s, st);
    drawBoneBar(ctx, cx + 22 * s, cy + 46 * s, cx + 6 * s, cy + 98 * s, 9.5 * s, st);
    drawBoneBar(ctx, cx + 6 * s, cy + 98 * s, cx + 40 * s, cy + 106 * s, 7 * s, st);

    // Massive sculpted T-Rex skull with fenestrae & serrated teeth!
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 96 * s, cy - 92 * s);
    ctx.quadraticCurveTo(cx + 124 * s, cy - 110 * s, cx + 162 * s, cy - 96 * s);
    ctx.lineTo(cx + 206 * s, cy - 86 * s);
    ctx.quadraticCurveTo(cx + 214 * s, cy - 76 * s, cx + 204 * s, cy - 64 * s);
    ctx.lineTo(cx + 110 * s, cy - 58 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Skull fenestrae (eye orbit, antorbital, nasal)
    ctx.fillStyle = st.cavity;
    roundRectPath(ctx, cx + 110 * s, cy - 94 * s, 20 * s, 22 * s, 5 * s); ctx.fill();
    roundRectPath(ctx, cx + 138 * s, cy - 92 * s, 26 * s, 20 * s, 6 * s); ctx.fill();
    roundRectPath(ctx, cx + 172 * s, cy - 86 * s, 22 * s, 12 * s, 5 * s); ctx.fill();

    // Hinged lower jaw
    ctx.fillStyle = st.fill;
    ctx.beginPath();
    ctx.moveTo(cx + 108 * s, cy - 52 * s);
    ctx.lineTo(cx + 196 * s, cy - 32 * s);
    ctx.lineTo(cx + 192 * s, cy - 20 * s);
    ctx.lineTo(cx + 104 * s, cy - 38 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Banana-sized serrated teeth
    ctx.fillStyle = "#fffdf5";
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1 * s;
    for (let t = 0; t < 7; t++) {
      const tx = cx + (136 + t * 9.5) * s;
      ctx.beginPath();
      ctx.moveTo(tx, cy - 62 * s);
      ctx.lineTo(tx + 3 * s, cy - 49 * s);
      ctx.lineTo(tx + 6 * s, cy - 62 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    for (let t = 0; t < 5; t++) {
      const tx = cx + (142 + t * 9.5) * s;
      ctx.beginPath();
      ctx.moveTo(tx, cy - 41 * s);
      ctx.lineTo(tx + 2.6 * s, cy - 50 * s);
      ctx.lineTo(tx + 5.2 * s, cy - 40 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // ---- Fossil 4: 剑龙 (Stegosaurus) ----
  function drawFossilStegosaurus(ctx, cx, cy, s, st) {
    // Alternating diamond/pentagonal dorsal plates along arched back!
    const plates = [
      [-118, -28, 16, 22, -0.35],
      [-92, -46, 20, 30, -0.22],
      [-62, -62, 24, 38, -0.1],
      [-26, -74, 28, 46, 0.0],
      [12, -72, 26, 42, 0.12],
      [48, -56, 22, 34, 0.25],
      [82, -36, 17, 24, 0.35],
      [110, -18, 13, 18, 0.42]
    ];
    plates.forEach(function (pl, idx) {
      ctx.save();
      ctx.translate(cx + pl[0] * s, cy + pl[1] * s);
      ctx.rotate(pl[4]);
      ctx.fillStyle = idx % 2 === 0 ? st.fill : st.mid;
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(0, -pl[3] * s);
      ctx.lineTo(pl[2] * 0.65 * s, -pl[3] * 0.3 * s);
      ctx.lineTo(pl[2] * 0.42 * s, 10 * s);
      ctx.lineTo(-pl[2] * 0.42 * s, 10 * s);
      ctx.lineTo(-pl[2] * 0.65 * s, -pl[3] * 0.3 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Vascular groove lines inside plate
      ctx.strokeStyle = "rgba(92, 70, 44, 0.35)";
      ctx.lineWidth = 1 * s;
      ctx.beginPath();
      ctx.moveTo(0, 6 * s); ctx.lineTo(0, -pl[3] * 0.72 * s);
      ctx.moveTo(0, 0); ctx.lineTo(-pl[2] * 0.35 * s, -pl[3] * 0.35 * s);
      ctx.moveTo(0, 0); ctx.lineTo(pl[2] * 0.35 * s, -pl[3] * 0.35 * s);
      ctx.stroke();
      ctx.restore();
    });

    // Arched spine
    drawVertebraeCurve(ctx, [
      [cx - 210 * s, cy + 16 * s],
      [cx - 135 * s, cy - 8 * s],
      [cx - 40 * s, cy - 52 * s],
      [cx + 42 * s, cy - 42 * s],
      [cx + 116 * s, cy + 6 * s],
      [cx + 162 * s, cy + 28 * s]
    ], 4.8 * s, 11 * s, 26, st);

    // Four deadly tail spikes (Thagomizer!)
    const spikes = [
      [-178, 8, -212, -26],
      [-192, 12, -226, -16],
      [-186, 14, -224, 34],
      [-202, 18, -236, 40]
    ];
    spikes.forEach(function (sp) {
      ctx.fillStyle = st.fill;
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(cx + sp[0] * s, cy + sp[1] * s - 4 * s);
      ctx.lineTo(cx + sp[2] * s, cy + sp[3] * s);
      ctx.lineTo(cx + sp[0] * s, cy + sp[1] * s + 4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Ribcage
    for (let i = 0; i < 9; i++) {
      const rx = cx - 44 * s + i * 13 * s;
      const ry = cy - 46 * s + Math.abs(i - 3) * 4 * s;
      const rlen = (64 - Math.abs(i - 3) * 6) * s;
      ctx.strokeStyle = st.fill;
      ctx.lineWidth = 4.5 * s;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx - 8 * s, ry + rlen * 0.55, rx + 6 * s, ry + rlen);
      ctx.stroke();
    }

    // Tall hind legs & shorter front legs
    drawBoneBar(ctx, cx - 56 * s, cy - 22 * s, cx - 70 * s, cy + 40 * s, 12 * s, st);
    drawBoneBar(ctx, cx - 70 * s, cy + 40 * s, cx - 60 * s, cy + 104 * s, 9.5 * s, st);
    drawBoneBar(ctx, cx - 32 * s, cy - 20 * s, cx - 22 * s, cy + 42 * s, 11 * s, st);
    drawBoneBar(ctx, cx - 22 * s, cy + 42 * s, cx - 26 * s, cy + 104 * s, 9 * s, st);
    drawBoneBar(ctx, cx + 62 * s, cy + 2 * s, cx + 52 * s, cy + 56 * s, 10 * s, st);
    drawBoneBar(ctx, cx + 52 * s, cy + 56 * s, cx + 58 * s, cy + 104 * s, 8.5 * s, st);
    drawBoneBar(ctx, cx + 82 * s, cy + 6 * s, cx + 92 * s, cy + 58 * s, 9.5 * s, st);
    drawBoneBar(ctx, cx + 92 * s, cy + 58 * s, cx + 86 * s, cy + 104 * s, 8 * s, st);

    // Characteristically tiny low Stegosaurus skull
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 158 * s, cy + 18 * s);
    ctx.lineTo(cx + 206 * s, cy + 30 * s);
    ctx.lineTo(cx + 198 * s, cy + 44 * s);
    ctx.lineTo(cx + 156 * s, cy + 36 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = st.cavity;
    ctx.beginPath();
    ctx.arc(cx + 174 * s, cy + 29 * s, 4.5 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- Fossil 5: 腕龙 (Brachiosaurus) ----
  function drawFossilBrachiosaurus(ctx, cx, cy, s, st) {
    // Sweeping sauropod tail -> sloped back -> towering long neck!
    drawVertebraeCurve(ctx, [
      [cx - 216 * s, cy + 72 * s],
      [cx - 134 * s, cy + 38 * s],
      [cx - 62 * s, cy + 4 * s],
      [cx + 16 * s, cy - 26 * s],
      [cx + 68 * s, cy - 66 * s],
      [cx + 114 * s, cy - 102 * s],
      [cx + 158 * s, cy - 116 * s]
    ], 4.5 * s, 12.5 * s, 32, st);

    // Deep barrel ribcage
    for (let i = 0; i < 9; i++) {
      const rx = cx - 54 * s + i * 11 * s;
      const ry = cy + 2 * s - i * 3.4 * s;
      const rlen = (58 - Math.abs(i - 5) * 4) * s;
      ctx.strokeStyle = st.fill;
      ctx.lineWidth = 4.8 * s;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx - 10 * s, ry + rlen * 0.52, rx + 8 * s, ry + rlen);
      ctx.stroke();
    }

    // Tall forelegs (iconic Brachiosaurus feature: longer than hind legs!)
    drawBoneBar(ctx, cx + 24 * s, cy - 10 * s, cx + 18 * s, cy + 52 * s, 12 * s, st);
    drawBoneBar(ctx, cx + 18 * s, cy + 52 * s, cx + 22 * s, cy + 108 * s, 10 * s, st);
    drawBoneBar(ctx, cx + 44 * s, cy - 6 * s, cx + 52 * s, cy + 54 * s, 11 * s, st);
    drawBoneBar(ctx, cx + 52 * s, cy + 54 * s, cx + 48 * s, cy + 108 * s, 9.5 * s, st);

    // Hind legs (slightly shorter)
    drawBoneBar(ctx, cx - 74 * s, cy + 18 * s, cx - 84 * s, cy + 64 * s, 11 * s, st);
    drawBoneBar(ctx, cx - 84 * s, cy + 64 * s, cx - 76 * s, cy + 108 * s, 9 * s, st);
    drawBoneBar(ctx, cx - 52 * s, cy + 20 * s, cx - 44 * s, cy + 66 * s, 10.5 * s, st);
    drawBoneBar(ctx, cx - 44 * s, cy + 66 * s, cx - 48 * s, cy + 108 * s, 8.8 * s, st);

    // Small domed skull with high nasal crest
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 154 * s, cy - 118 * s);
    ctx.quadraticCurveTo(cx + 174 * s, cy - 138 * s, cx + 188 * s, cy - 122 * s); // high nasal dome
    ctx.lineTo(cx + 210 * s, cy - 114 * s);
    ctx.quadraticCurveTo(cx + 212 * s, cy - 102 * s, cx + 196 * s, cy - 102 * s);
    ctx.lineTo(cx + 156 * s, cy - 104 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = st.cavity;
    ctx.beginPath();
    ctx.arc(cx + 172 * s, cy - 114 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 184 * s, cy - 123 * s, 4.5 * s, 3 * s, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- Fossil 6: 无齿翼龙 (Pteranodon) ----
  function drawFossilPteranodon(ctx, cx, cy, s, st) {
    // Faint chalk membrane impression behind huge wings
    ctx.save();
    ctx.fillStyle = "rgba(248, 242, 224, 0.16)";
    ctx.beginPath();
    ctx.moveTo(cx - 210 * s, cy - 46 * s);
    ctx.quadraticCurveTo(cx - 90 * s, cy - 6 * s, cx - 22 * s, cy + 56 * s);
    ctx.lineTo(cx + 16 * s, cy + 56 * s);
    ctx.quadraticCurveTo(cx + 90 * s, cy - 6 * s, cx + 210 * s, cy - 42 * s);
    ctx.lineTo(cx + 80 * s, cy - 62 * s);
    ctx.lineTo(cx - 80 * s, cy - 62 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Compact torso & ribs + slender hind legs
    drawVertebraeCurve(ctx, [
      [cx - 4 * s, cy + 48 * s],
      [cx - 2 * s, cy + 8 * s],
      [cx + 6 * s, cy - 28 * s],
      [cx + 22 * s, cy - 64 * s]
    ], 5 * s, 8.5 * s, 12, st);

    for (let i = 0; i < 6; i++) {
      const ry = cy - 16 * s + i * 8.5 * s;
      ctx.strokeStyle = st.fill;
      ctx.lineWidth = 3.2 * s;
      ctx.beginPath();
      ctx.arc(cx, ry, (18 + Math.sin(i * 0.6) * 5) * s, -0.2, Math.PI + 0.2);
      ctx.stroke();
    }

    // Slender hind legs
    drawBoneBar(ctx, cx - 10 * s, cy + 44 * s, cx - 26 * s, cy + 86 * s, 5.2 * s, st);
    drawBoneBar(ctx, cx - 26 * s, cy + 86 * s, cx - 18 * s, cy + 114 * s, 4 * s, st);
    drawBoneBar(ctx, cx + 10 * s, cy + 44 * s, cx + 28 * s, cy + 86 * s, 5.2 * s, st);
    drawBoneBar(ctx, cx + 28 * s, cy + 86 * s, cx + 20 * s, cy + 114 * s, 4 * s, st);

    // Massive elongated wing-finger bones spanning entire slab!
    // Left wing
    drawBoneBar(ctx, cx - 8 * s, cy - 20 * s, cx - 58 * s, cy - 58 * s, 8.5 * s, st);
    drawBoneBar(ctx, cx - 58 * s, cy - 58 * s, cx - 122 * s, cy - 68 * s, 7 * s, st);
    drawBoneBar(ctx, cx - 122 * s, cy - 68 * s, cx - 178 * s, cy - 54 * s, 5.2 * s, st);
    drawBoneBar(ctx, cx - 178 * s, cy - 54 * s, cx - 224 * s, cy - 32 * s, 3.6 * s, st);
    // Tiny wing-bend claws (left)
    drawBoneBar(ctx, cx - 118 * s, cy - 68 * s, cx - 128 * s, cy - 82 * s, 2.4 * s, st);

    // Right wing
    drawBoneBar(ctx, cx + 12 * s, cy - 20 * s, cx + 62 * s, cy - 56 * s, 8.5 * s, st);
    drawBoneBar(ctx, cx + 62 * s, cy - 56 * s, cx + 126 * s, cy - 64 * s, 7 * s, st);
    drawBoneBar(ctx, cx + 126 * s, cy - 64 * s, cx + 182 * s, cy - 48 * s, 5.2 * s, st);
    drawBoneBar(ctx, cx + 182 * s, cy - 48 * s, cx + 226 * s, cy - 24 * s, 3.6 * s, st);
    drawBoneBar(ctx, cx + 122 * s, cy - 64 * s, cx + 132 * s, cy - 78 * s, 2.4 * s, st);

    // Iconic Pteranodon skull: sweeping backward head crest + ultra-long toothless spear beak!
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1.9 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 54 * s, cy - 114 * s); // dramatic backward crest tip
    ctx.quadraticCurveTo(cx - 4 * s, cy - 96 * s, cx + 32 * s, cy - 86 * s);
    ctx.lineTo(cx + 152 * s, cy - 92 * s); // ultra-long spear beak tip
    ctx.lineTo(cx + 38 * s, cy - 62 * s); // jaw corner
    ctx.quadraticCurveTo(cx + 8 * s, cy - 66 * s, cx - 54 * s, cy - 114 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Large skull fenestra & orbit
    ctx.fillStyle = st.cavity;
    ctx.beginPath();
    ctx.ellipse(cx + 30 * s, cy - 77 * s, 11 * s, 7 * s, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 58 * s, cy - 80 * s, 15 * s, 5 * s, -0.05, 0, Math.PI * 2);
    ctx.fill();
  }


  // ====== 5B. 化石 7~12 绘本精绘 + 总调度器 ======

  // ---- Fossil 7: 迅猛龙 (Velociraptor) ----
  function drawFossilVelociraptor(ctx, cx, cy, s, st) {
    // Stiffened rod-like balance tail + agile arched spine + S-neck
    drawVertebraeCurve(ctx, [
      [cx - 224 * s, cy - 42 * s],
      [cx - 140 * s, cy - 30 * s],
      [cx - 64 * s, cy - 14 * s],
      [cx + 6 * s, cy - 20 * s],
      [cx + 56 * s, cy - 58 * s],
      [cx + 92 * s, cy - 78 * s]
    ], 3.8 * s, 9 * s, 30, st);

    // Stiffened bony tail rods (ossified tendons)
    ctx.strokeStyle = st.mid;
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 216 * s, cy - 46 * s);
    ctx.lineTo(cx - 72 * s, cy - 20 * s);
    ctx.moveTo(cx - 216 * s, cy - 36 * s);
    ctx.lineTo(cx - 72 * s, cy - 8 * s);
    ctx.stroke();

    // Ribcage
    for (let i = 0; i < 8; i++) {
      const rx = cx - 44 * s + i * 11.5 * s;
      const ry = cy - 16 * s - i * 0.6 * s;
      const rlen = (42 - Math.abs(i - 3.5) * 4) * s;
      ctx.strokeStyle = st.fill;
      ctx.lineWidth = 3.6 * s;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx - 8 * s, ry + rlen * 0.55, rx + 5 * s, ry + rlen);
      ctx.stroke();
    }

    // Long grasping feathered forearms with 3 curved claws
    drawBoneBar(ctx, cx + 38 * s, cy - 10 * s, cx + 62 * s, cy + 16 * s, 6.2 * s, st);
    drawBoneBar(ctx, cx + 62 * s, cy + 16 * s, cx + 92 * s, cy + 8 * s, 5 * s, st);
    [[106, -4], [110, 8], [104, 20]].forEach(function (c) {
      drawBoneBar(ctx, cx + 92 * s, cy + 8 * s, cx + c[0] * s, cy + c[1] * s, 3 * s, st);
    });

    // Agile hind legs with iconic RAISED SICKLE-SHAPED KILLING CLAWS!
    // Back leg
    drawBoneBar(ctx, cx - 36 * s, cy - 4 * s, cx - 10 * s, cy + 40 * s, 9.5 * s, st);
    drawBoneBar(ctx, cx - 10 * s, cy + 40 * s, cx - 40 * s, cy + 88 * s, 7.2 * s, st);
    drawBoneBar(ctx, cx - 40 * s, cy + 88 * s, cx - 10 * s, cy + 98 * s, 5.5 * s, st);
    // Front leaping leg + giant curved sickle claw
    drawBoneBar(ctx, cx - 18 * s, cy - 2 * s, cx + 22 * s, cy + 36 * s, 9.5 * s, st);
    drawBoneBar(ctx, cx + 22 * s, cy + 36 * s, cx + 10 * s, cy + 88 * s, 7.2 * s, st);
    drawBoneBar(ctx, cx + 10 * s, cy + 88 * s, cx + 44 * s, cy + 94 * s, 5.5 * s, st);
    // Sickle killing claw!
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 34 * s, cy + 90 * s);
    ctx.quadraticCurveTo(cx + 58 * s, cy + 72 * s, cx + 68 * s, cy + 98 * s);
    ctx.quadraticCurveTo(cx + 50 * s, cy + 84 * s, cx + 38 * s, cy + 96 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Elongated agile Velociraptor skull with small sharp teeth
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 88 * s, cy - 88 * s);
    ctx.quadraticCurveTo(cx + 114 * s, cy - 96 * s, cx + 178 * s, cy - 76 * s);
    ctx.lineTo(cx + 172 * s, cy - 64 * s);
    ctx.lineTo(cx + 96 * s, cy - 66 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lower jaw
    ctx.beginPath();
    ctx.moveTo(cx + 96 * s, cy - 60 * s);
    ctx.lineTo(cx + 166 * s, cy - 50 * s);
    ctx.lineTo(cx + 164 * s, cy - 42 * s);
    ctx.lineTo(cx + 92 * s, cy - 50 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Fenestrae
    ctx.fillStyle = st.cavity;
    ctx.beginPath();
    ctx.arc(cx + 112 * s, cy - 78 * s, 7.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 138 * s, cy - 75 * s, 12 * s, 5 * s, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- Fossil 8: 副栉龙 (Parasaurolophus) ----
  function drawFossilParasaurolophus(ctx, cx, cy, s, st) {
    // Broad balancing tail + arched spine + graceful neck
    drawVertebraeCurve(ctx, [
      [cx - 222 * s, cy + 20 * s],
      [cx - 134 * s, cy + 8 * s],
      [cx - 48 * s, cy - 20 * s],
      [cx + 32 * s, cy - 18 * s],
      [cx + 88 * s, cy - 46 * s],
      [cx + 118 * s, cy - 72 * s]
    ], 5 * s, 11 * s, 28, st);

    // Tall neural spines along tail (broad hadrosaur tail)
    ctx.strokeStyle = st.mid;
    ctx.lineWidth = 2.6 * s;
    for (let i = 0; i < 12; i++) {
      const tx = cx - 204 * s + i * 13 * s;
      const ty = cy + 16 * s - i * 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(tx, ty - 14 * s);
      ctx.lineTo(tx, ty + 14 * s);
      ctx.stroke();
    }

    // Deep ribcage
    for (let i = 0; i < 9; i++) {
      const rx = cx - 42 * s + i * 12 * s;
      const ry = cy - 18 * s;
      const rlen = (56 - Math.abs(i - 4) * 5) * s;
      ctx.strokeStyle = st.fill;
      ctx.lineWidth = 4.5 * s;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx - 8 * s, ry + rlen * 0.55, rx + 5 * s, ry + rlen);
      ctx.stroke();
    }

    // Slender forelimbs + strong bipedal hind legs
    drawBoneBar(ctx, cx + 52 * s, cy + 4 * s, cx + 68 * s, cy + 46 * s, 7 * s, st);
    drawBoneBar(ctx, cx + 68 * s, cy + 46 * s, cx + 82 * s, cy + 92 * s, 5.8 * s, st);
    drawBoneBar(ctx, cx - 34 * s, cy - 4 * s, cx - 10 * s, cy + 48 * s, 12 * s, st);
    drawBoneBar(ctx, cx - 10 * s, cy + 48 * s, cx - 30 * s, cy + 102 * s, 9.5 * s, st);
    drawBoneBar(ctx, cx - 30 * s, cy + 102 * s, cx - 2 * s, cy + 108 * s, 6.5 * s, st);
    drawBoneBar(ctx, cx - 12 * s, cy - 2 * s, cx + 18 * s, cy + 48 * s, 11.5 * s, st);
    drawBoneBar(ctx, cx + 18 * s, cy + 48 * s, cx + 4 * s, cy + 102 * s, 9 * s, st);
    drawBoneBar(ctx, cx + 4 * s, cy + 102 * s, cx + 32 * s, cy + 108 * s, 6.5 * s, st);

    // ICONIC long backward-curving hollow head crest + duck-billed jaw!
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 30 * s, cy - 118 * s); // dramatic backward tubular crest tip
    ctx.quadraticCurveTo(cx + 88 * s, cy - 114 * s, cx + 136 * s, cy - 86 * s);
    ctx.lineTo(cx + 188 * s, cy - 62 * s); // flared duck bill
    ctx.quadraticCurveTo(cx + 198 * s, cy - 50 * s, cx + 182 * s, cy - 44 * s);
    ctx.lineTo(cx + 122 * s, cy - 52 * s);
    ctx.lineTo(cx + 114 * s, cy - 72 * s);
    ctx.quadraticCurveTo(cx + 82 * s, cy - 98 * s, cx + 28 * s, cy - 108 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Orbit + hollow crest internal tube line
    ctx.fillStyle = st.cavity;
    ctx.beginPath();
    ctx.arc(cx + 134 * s, cy - 68 * s, 7.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(92, 70, 44, 0.42)";
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 42 * s, cy - 112 * s);
    ctx.quadraticCurveTo(cx + 92 * s, cy - 104 * s, cx + 148 * s, cy - 72 * s);
    ctx.stroke();
  }

  // ---- Fossil 9: 甲龙 (Ankylosaurus) ----
  function drawFossilAnkylosaurus(ctx, cx, cy, s, st) {
    // Low sturdy spine leading to heavy fused bone TAIL CLUB!
    drawVertebraeCurve(ctx, [
      [cx - 196 * s, cy + 12 * s],
      [cx - 122 * s, cy + 8 * s],
      [cx - 48 * s, cy - 14 * s],
      [cx + 44 * s, cy - 14 * s],
      [cx + 112 * s, cy + 2 * s]
    ], 6 * s, 11 * s, 22, st);

    // Massive fused bone tail club (left end)
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 2.2 * s;
    ctx.beginPath();
    ctx.ellipse(cx - 208 * s, cy + 12 * s, 26 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Club fusion ridges
    ctx.strokeStyle = "rgba(92, 70, 44, 0.45)";
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 224 * s, cy + 12 * s); ctx.lineTo(cx - 188 * s, cy + 12 * s);
    ctx.moveTo(cx - 208 * s, cy - 4 * s); ctx.lineTo(cx - 208 * s, cy + 28 * s);
    ctx.stroke();

    // Wide armored osteoderm dome (rows of sculpted armor plates & lateral spikes!)
    ctx.fillStyle = st.mid;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.ellipse(cx - 2 * s, cy - 8 * s, 102 * s, 46 * s, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Individual keeled osteoderm armor scutes in 3 neat rows
    for (let row = 0; row < 3; row++) {
      const count = row === 1 ? 7 : 6;
      for (let i = 0; i < count; i++) {
        const px = cx - 76 * s + i * (152 / (count - 1)) * s;
        const py = cy - 42 * s + row * 16 * s + Math.abs(i - (count - 1) / 2) * 3.2 * s;
        ctx.fillStyle = st.fill;
        ctx.strokeStyle = st.stroke;
        ctx.lineWidth = 1.3 * s;
        ctx.beginPath();
        ctx.ellipse(px, py, 12 * s, 7 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Central keel ridge
        ctx.beginPath();
        ctx.moveTo(px - 8 * s, py);
        ctx.lineTo(px + 8 * s, py);
        ctx.stroke();
      }
    }
    // Dorsal & shoulder armor spikes
    [[-82, -32, -98, -50], [-42, -46, -50, -68], [2, -52, 2, -74], [46, -46, 56, -68], [84, -30, 102, -46]].forEach(function (sp) {
      ctx.fillStyle = st.fill;
      ctx.beginPath();
      ctx.moveTo(cx + sp[0] * s - 7 * s, cy + sp[1] * s);
      ctx.lineTo(cx + sp[2] * s, cy + sp[3] * s);
      ctx.lineTo(cx + sp[0] * s + 7 * s, cy + sp[1] * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Rib arches beneath armor & sturdy pillar legs
    for (let i = 0; i < 8; i++) {
      const rx = cx - 64 * s + i * 18 * s;
      ctx.strokeStyle = st.fill;
      ctx.lineWidth = 4.2 * s;
      ctx.beginPath();
      ctx.moveTo(rx, cy - 6 * s);
      ctx.quadraticCurveTo(rx - 4 * s, cy + 20 * s, rx + 4 * s, cy + 40 * s);
      ctx.stroke();
    }
    [[-72, 18, -76, 92], [-44, 22, -42, 92], [38, 22, 34, 92], [68, 18, 72, 92]].forEach(function (lg) {
      drawBoneBar(ctx, cx + lg[0] * s, cy + lg[1] * s, cx + lg[2] * s, cy + lg[3] * s, 11.5 * s, st);
    });

    // Broad triangular horned Ankylosaurus skull
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 106 * s, cy - 18 * s);
    ctx.lineTo(cx + 128 * s, cy - 34 * s); // rear squamosal horn
    ctx.lineTo(cx + 140 * s, cy - 16 * s);
    ctx.lineTo(cx + 196 * s, cy - 2 * s);
    ctx.quadraticCurveTo(cx + 204 * s, cy + 12 * s, cx + 190 * s, cy + 22 * s);
    ctx.lineTo(cx + 114 * s, cy + 22 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = st.cavity;
    ctx.beginPath();
    ctx.arc(cx + 146 * s, cy + 2 * s, 6.5 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- Fossil 10: 沧龙 (Mosasaurus) ----
  function drawFossilMosasaurus(ctx, cx, cy, s, st) {
    // Undulating serpentine marine reptile spine
    drawVertebraeCurve(ctx, [
      [cx - 224 * s, cy + 8 * s],
      [cx - 168 * s, cy - 26 * s],
      [cx - 102 * s, cy + 18 * s],
      [cx - 28 * s, cy - 18 * s],
      [cx + 46 * s, cy + 2 * s],
      [cx + 102 * s, cy - 12 * s]
    ], 4.8 * s, 11 * s, 32, st);

    // Tail fin bone fluke hint
    ctx.fillStyle = st.mid;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 216 * s, cy + 6 * s);
    ctx.lineTo(cx - 246 * s, cy - 22 * s);
    ctx.lineTo(cx - 234 * s, cy + 10 * s);
    ctx.lineTo(cx - 244 * s, cy + 38 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Long ribcage along middle torso
    for (let i = 0; i < 11; i++) {
      const rx = cx - 44 * s + i * 11.5 * s;
      const ry = cy - 12 * s + Math.sin(i * 0.55) * 9 * s;
      const rlen = (46 - Math.abs(i - 5) * 4) * s;
      ctx.strokeStyle = st.fill;
      ctx.lineWidth = 3.8 * s;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx - 8 * s, ry + rlen * 0.5, rx + 6 * s, ry + rlen);
      ctx.stroke();
    }

    // 4 broad articulated paddle flippers (5-finger phalanges!)
    function drawFlipper(fx, fy, ang, scaleF) {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(ang);
      drawBoneBar(ctx, 0, 0, 0, 26 * s * scaleF, 8 * s * scaleF, st);
      for (let d = -2; d <= 2; d++) {
        const dx = d * 7 * s * scaleF;
        const dlen = (40 - Math.abs(d) * 6) * s * scaleF;
        for (let seg = 0; seg < 4; seg++) {
          const sy = (24 + seg * (dlen / 4)) * s * scaleF;
          ctx.fillStyle = st.fill;
          ctx.strokeStyle = st.stroke;
          ctx.lineWidth = 1.1 * s;
          roundRectPath(ctx, dx - 2.6 * s, sy, 5.2 * s, 7.5 * s * scaleF, 2 * s);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawFlipper(cx + 56 * s, cy + 12 * s, 0.35, 1.05);
    drawFlipper(cx + 46 * s, cy - 8 * s, -2.55, 0.85);
    drawFlipper(cx - 58 * s, cy + 12 * s, 0.45, 0.88);
    drawFlipper(cx - 64 * s, cy - 10 * s, -2.45, 0.75);

    // Giant Mosasaurus skull with conical teeth!
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 96 * s, cy - 32 * s);
    ctx.lineTo(cx + 216 * s, cy - 22 * s);
    ctx.lineTo(cx + 212 * s, cy - 8 * s);
    ctx.lineTo(cx + 102 * s, cy - 6 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Hinged lower jaw
    ctx.beginPath();
    ctx.moveTo(cx + 100 * s, cy + 2 * s);
    ctx.lineTo(cx + 210 * s, cy + 18 * s);
    ctx.lineTo(cx + 204 * s, cy + 30 * s);
    ctx.lineTo(cx + 96 * s, cy + 16 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Orbit
    ctx.fillStyle = st.cavity;
    ctx.beginPath();
    ctx.ellipse(cx + 128 * s, cy - 18 * s, 11 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // Conical teeth
    ctx.fillStyle = "#fffdf5";
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1 * s;
    for (let t = 0; t < 8; t++) {
      const tx = cx + (136 + t * 9.5) * s;
      ctx.beginPath();
      ctx.moveTo(tx, cy - 8 * s);
      ctx.lineTo(tx + 2.5 * s, cy + 3 * s);
      ctx.lineTo(tx + 5 * s, cy - 8 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // ---- Fossil 11: 菊石 (Ammonite — golden-mineralized logarithmic spiral) ----
  function drawFossilAmmonite(ctx, cx, cy, s, st) {
    ctx.save();
    ctx.translate(cx, cy + 4 * s);

    // Golden-pyrite mineralized spiral shell body
    const turns = 3.15;
    const steps = 150;
    const a = 5.2 * s;
    const b = 0.175;
    const outerPts = [];
    const innerPts = [];
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * turns * Math.PI * 2;
      const rOut = a * Math.exp(b * theta);
      const rIn = rOut * 0.56;
      outerPts.push([Math.cos(theta) * rOut, Math.sin(theta) * rOut, theta, rOut, rIn]);
      innerPts.push([Math.cos(theta) * rIn, Math.sin(theta) * rIn]);
    }

    // Fill mineralized golden-amber spiral band
    const shGrad = ctx.createRadialGradient(-20 * s, -20 * s, 8 * s, 0, 0, 128 * s);
    shGrad.addColorStop(0, "#fff2c6");
    shGrad.addColorStop(0.45, "#e0b356");
    shGrad.addColorStop(0.82, "#b58230");
    shGrad.addColorStop(1, "#785118");

    ctx.fillStyle = shGrad;
    ctx.strokeStyle = "#523610";
    ctx.lineWidth = 2.2 * s;
    ctx.beginPath();
    outerPts.forEach(function (p, idx) {
      if (idx === 0) ctx.moveTo(p[0], p[1]);
      else ctx.lineTo(p[0], p[1]);
    });
    for (let i = innerPts.length - 1; i >= 0; i--) {
      ctx.lineTo(innerPts[i][0], innerPts[i][1]);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted radial ribs & intricate ammonitic suture chambers!
    for (let i = 14; i < outerPts.length; i += 3) {
      const p = outerPts[i];
      const theta = p[2];
      const rOut = p[3];
      const rIn = p[4];
      const x1 = Math.cos(theta) * rIn;
      const y1 = Math.sin(theta) * rIn;
      const x2 = Math.cos(theta + 0.1) * rOut;
      const y2 = Math.sin(theta + 0.1) * rOut;
      const mx = Math.cos(theta + 0.04) * ((rIn + rOut) * 0.52);
      const my = Math.sin(theta + 0.04) * ((rIn + rOut) * 0.52);

      // Highlight rib
      ctx.strokeStyle = "rgba(255, 246, 206, 0.58)";
      ctx.lineWidth = Math.max(1.2, (rOut - rIn) * 0.085);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.stroke();

      // Dark recessed rib groove
      ctx.strokeStyle = "rgba(82, 52, 16, 0.52)";
      ctx.lineWidth = Math.max(0.9, (rOut - rIn) * 0.045);
      ctx.beginPath();
      ctx.moveTo(x1 + 1.2 * s, y1 + 1.2 * s);
      ctx.quadraticCurveTo(mx + 1.2 * s, my + 1.2 * s, x2 + 1.2 * s, y2 + 1.2 * s);
      ctx.stroke();
    }

    // Center umbilicus spiral core
    ctx.fillStyle = "#5c3f18";
    ctx.beginPath();
    ctx.arc(0, 0, safeR(7.5 * s), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---- Fossil 12: 三叶虫 (Trilobite — three-lobed segmented exoskeleton) ----
  function drawFossilTrilobite(ctx, cx, cy, s, st) {
    ctx.save();
    ctx.translate(cx, cy);
    // Slight museum display angle
    ctx.rotate(-0.18);

    const shellGrad = ctx.createLinearGradient(0, -110 * s, 0, 110 * s);
    shellGrad.addColorStop(0, "#e7d8b5");
    shellGrad.addColorStop(0.5, "#cbb68a");
    shellGrad.addColorStop(1, "#9c8760");

    // 1. Pygidium (tail shield)
    ctx.fillStyle = shellGrad;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.ellipse(0, 74 * s, 52 * s, 34 * s, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Ribbed Thorax (10 articulated three-lobed segments!)
    const segCount = 10;
    for (let i = segCount - 1; i >= 0; i--) {
      const sy = -24 * s + i * 10.5 * s;
      const halfW = (74 - i * 2.4) * s;
      const axialW = (26 - i * 1.1) * s;

      // Left & right pleural lobes
      ctx.fillStyle = i % 2 === 0 ? "#dfd0ab" : "#cdb88d";
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(-halfW, sy + 6 * s);
      ctx.quadraticCurveTo(-halfW - 6 * s, sy + 14 * s, -halfW + 6 * s, sy + 15 * s);
      ctx.lineTo(halfW - 6 * s, sy + 15 * s);
      ctx.quadraticCurveTo(halfW + 6 * s, sy + 14 * s, halfW, sy + 6 * s);
      ctx.lineTo(halfW - 6 * s, sy);
      ctx.lineTo(-halfW + 6 * s, sy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pleural furrow grooves
      ctx.strokeStyle = "rgba(82, 62, 38, 0.45)";
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.moveTo(-halfW + 8 * s, sy + 7 * s); ctx.lineTo(-axialW, sy + 7 * s);
      ctx.moveTo(axialW, sy + 7 * s); ctx.lineTo(halfW - 8 * s, sy + 7 * s);
      ctx.stroke();

      // Central raised axial lobe ring
      ctx.fillStyle = st.fill;
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = 1.6 * s;
      roundRectPath(ctx, -axialW, sy - 1 * s, axialW * 2, 13 * s, 5 * s);
      ctx.fill();
      ctx.stroke();
    }

    // 3. Crescent Cephalon (head shield) with sweeping genal spines!
    ctx.fillStyle = shellGrad;
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 2.1 * s;
    ctx.beginPath();
    ctx.moveTo(-88 * s, 14 * s); // left genal spine tip
    ctx.quadraticCurveTo(-84 * s, -94 * s, 0, -104 * s);
    ctx.quadraticCurveTo(84 * s, -94 * s, 88 * s, 14 * s); // right genal spine tip
    ctx.quadraticCurveTo(72 * s, -16 * s, 52 * s, -22 * s);
    ctx.lineTo(-52 * s, -22 * s);
    ctx.quadraticCurveTo(-72 * s, -16 * s, -88 * s, 14 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Raised Glabella (central head dome) with lobe furrows
    ctx.fillStyle = st.fill;
    ctx.beginPath();
    ctx.ellipse(0, -56 * s, 26 * s, 36 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(92, 70, 44, 0.45)";
    ctx.lineWidth = 1.4 * s;
    [-68, -54, -40].forEach(function (gy) {
      ctx.beginPath();
      ctx.moveTo(-18 * s, gy * s);
      ctx.quadraticCurveTo(0, (gy + 4) * s, 18 * s, gy * s);
      ctx.stroke();
    });

    // Iconic crescent calcite compound eyes!
    ctx.fillStyle = "#5c452d";
    ctx.strokeStyle = st.fill;
    ctx.lineWidth = 2.2 * s;
    ctx.beginPath();
    ctx.arc(-38 * s, -54 * s, 13 * s, 0.65 * Math.PI, 1.45 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(38 * s, -54 * s, 13 * s, -0.45 * Math.PI, 0.35 * Math.PI);
    ctx.stroke();

    // Pygidium axial ribs
    ctx.strokeStyle = "rgba(82, 62, 38, 0.42)";
    ctx.lineWidth = 1.4 * s;
    for (let k = 0; k < 4; k++) {
      const py = 82 * s + k * 6 * s;
      ctx.beginPath();
      ctx.moveTo((-36 + k * 7) * s, py);
      ctx.lineTo((36 - k * 7) * s, py);
      ctx.stroke();
    }

    ctx.restore();
  }

  // 12 种绘本化石透明插画（叠在绘本沉积岩层底图之上）
  const FOSSIL_STORY = {};
  (function loadFossilStoryArt() {
    FOSSIL_CATALOG.forEach(function (f) {
      const img = new Image();
      img.decoding = "async";
      img.onload = function () {
        FOSSIL_STORY[f.id] = img;
        if (typeof window.__lifeFossilArtReady === "function") window.__lifeFossilArtReady();
      };
      img.src = "./images/storybook/fossils/fossil-" + f.id + ".webp";
    });
  })();

  function drawFossilStoryImage(ctx, fossil, w, h, glow) {
    const img = FOSSIL_STORY[fossil.id];
    if (!img) return false;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const scale = Math.min((w * 0.84) / iw, (h * 0.82) / ih);
    const dw = iw * scale, dh = ih * scale;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    // 化石嵌在岩层中的浅浅凹陷阴影
    ctx.shadowColor = glow ? "rgba(255, 236, 170, 0.55)" : "rgba(70, 45, 20, 0.38)";
    ctx.shadowBlur = Math.max(2, Math.min(w, h) * (glow ? 0.06 : 0.025));
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(1, h * 0.006);
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2 + h * 0.01, dw, dh);
    ctx.restore();
    return true;
  }

  // Master fossil artwork dispatcher
  function drawFossilArtwork(ctx, fossil, w, h, glow) {
    try {
      ctx.save();
      drawRockMatrix(ctx, w, h, fossil, glow);
      if (drawFossilStoryImage(ctx, fossil, w, h, glow)) return;
      const cx = w * 0.5;
      const cy = h * 0.51;
      const s = Math.min(w / 540, h / 310);
      const st = boneStyle(ctx, glow);
      applyBoneShadow(ctx, glow);

      switch (fossil.id) {
        case "archaeopteryx": drawFossilArchaeopteryx(ctx, cx, cy, s, st); break;
        case "triceratops": drawFossilTriceratops(ctx, cx, cy, s, st); break;
        case "trex": drawFossilTRex(ctx, cx, cy, s, st); break;
        case "stegosaurus": drawFossilStegosaurus(ctx, cx, cy, s, st); break;
        case "brachiosaurus": drawFossilBrachiosaurus(ctx, cx, cy, s, st); break;
        case "pteranodon": drawFossilPteranodon(ctx, cx, cy, s, st); break;
        case "velociraptor": drawFossilVelociraptor(ctx, cx, cy, s, st); break;
        case "parasaurolophus": drawFossilParasaurolophus(ctx, cx, cy, s, st); break;
        case "ankylosaurus": drawFossilAnkylosaurus(ctx, cx, cy, s, st); break;
        case "mosasaurus": drawFossilMosasaurus(ctx, cx, cy, s, st); break;
        case "ammonite": drawFossilAmmonite(ctx, cx, cy, s, st); break;
        case "trilobite": drawFossilTrilobite(ctx, cx, cy, s, st); break;
        default: drawFossilTRex(ctx, cx, cy, s, st); break;
      }
    } finally {
      ctx.restore();
    }
  }

  // Expose helper for thumbnails & visual verification sheet
  window.__LIFE_FOSSIL_CATALOG = FOSSIL_CATALOG;
  window.__renderFossilPreview = function (canvas, fossilId, glow) {
    const f = FOSSIL_CATALOG.find(function (x) { return x.id === fossilId; }) || FOSSIL_CATALOG[0];
    const lw = canvas.clientWidth || 300;
    const lh = canvas.clientHeight || 180;
    const ctx = setupHiDPI(canvas, lw, lh);
    drawFossilArtwork(ctx, f, lw, lh, !!glow);
  };


  // ====== 6. 小小考古学家：12种化石盲盒发掘 + 化石发现图鉴 ======
  const FOSSIL_STORAGE_KEY = "curiosity_life_fossils_v1";

  function loadDiscoveredFossils() {
    try {
      const raw = window.localStorage.getItem(FOSSIL_STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      const validIds = new Set(FOSSIL_CATALOG.map(function (f) { return f.id; }));
      return arr.filter(function (id) { return validIds.has(id); });
    } catch (e) {
      return [];
    }
  }

  function saveDiscoveredFossils(list) {
    try {
      window.localStorage.setItem(FOSSIL_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      // Ignore storage quota / private mode errors
    }
  }

  function drawSandCover(ctx, w, h, fossil) {
    try {
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      const sp = fossil.sandPalette || ["#dcc398", "#c8ab7c", "#b09162", "#8b6f47"];

      // Base layered sandstone/soil gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, sp[0]);
      bg.addColorStop(0.52, sp[1]);
      bg.addColorStop(1, sp[2]);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const rng = makeRng(fossil.id.length * 997 + 421);

      // Horizontal sedimentary soil strata bands
      for (let i = 0; i < 10; i++) {
        const y0 = (i / 10) * h;
        const bandH = (h / 10) * (0.55 + rng() * 0.6);
        ctx.fillStyle = i % 2 === 0 ? "rgba(255, 246, 224, 0.14)" : "rgba(74, 52, 28, 0.12)";
        ctx.beginPath();
        ctx.moveTo(0, y0);
        for (let x = 0; x <= w; x += 44) {
          ctx.lineTo(x, y0 + Math.sin(x * 0.018 + i * 1.1) * 5.5 + (rng() - 0.5) * 3);
        }
        ctx.lineTo(w, y0 + bandH);
        ctx.lineTo(0, y0 + bandH);
        ctx.closePath();
        ctx.fill();
      }

      // Fine sand grit speckles
      for (let i = 0; i < 520; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const r = safeR(0.7 + rng() * 2.1);
        ctx.fillStyle = i % 3 === 0 ? "rgba(255, 250, 236, 0.28)" : "rgba(78, 56, 32, 0.22)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rounded embedded pebbles with soft highlight & rim shadow
      for (let i = 0; i < 34; i++) {
        const px = 22 + rng() * (w - 44);
        const py = 20 + rng() * (h - 40);
        const rx = safeR(3.5 + rng() * 6.5);
        const ry = safeR(2.5 + rng() * 4.5);
        const ang = (rng() - 0.5) * 1.4;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.fillStyle = i % 2 === 0 ? sp[3] : "rgba(104, 82, 56, 0.55)";
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 248, 232, 0.3)";
        ctx.beginPath();
        ctx.ellipse(-rx * 0.25, -ry * 0.25, safeR(rx * 0.42), safeR(ry * 0.35), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Subtle mystery stamp watermark right in the center of the untouched sand
      ctx.fillStyle = "rgba(86, 60, 32, 0.16)";
      ctx.font = "800 18px system-ui, -apple-system, 'PingFang SC', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("神秘岩层盲盒 · 轻轻刷开沙土", w * 0.5, h * 0.5);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
    } finally {
      ctx.restore();
    }
  }

  function initFossilDig() {
    const root = document.getElementById("dino-fossil");
    if (!root || !window.LIFE_P1) return;
    const P1 = window.LIFE_P1;

    const STAGE_W = 620;
    const STAGE_H = 360;
    const GRID_COLS = 24;
    const GRID_ROWS = 14;

    let discovered = loadDiscoveredFossils();
    let currentFossil = null;
    let viewingAlbumFossil = null; // when user clicks a discovered album slot
    let unlocked = false;
    let newlyUnlocked = false;
    let brushing = false;
    let lastPt = null;
    let clearedCells = new Set();
    let particles = [];
    let fxRaf = 0;

    function pickNextBlindBox(excludeId) {
      const undisc = FOSSIL_CATALOG.filter(function (f) {
        return !discovered.includes(f.id) && f.id !== excludeId;
      });
      if (undisc.length > 0) {
        return undisc[Math.floor(Math.random() * undisc.length)];
      }
      const anyUndisc = FOSSIL_CATALOG.filter(function (f) { return !discovered.includes(f.id); });
      if (anyUndisc.length > 0) return anyUndisc[0];
      // All 12 discovered: pick randomly from all 12 (avoiding immediate repeat)
      const pool = FOSSIL_CATALOG.filter(function (f) { return f.id !== excludeId; });
      return pool[Math.floor(Math.random() * pool.length)] || FOSSIL_CATALOG[0];
    }

    root.innerHTML =
      '<div class="card p1-card">' +
        '<div class="p1-card-head fossil-head-bar">' +
          '<div>' +
            '<h2 class="section-title">小小考古学家 · 化石盲盒发掘</h2>' +
            '<p class="section-sub">每一块神秘岩层里都沉睡着一位远古生命！用手指或鼠标当考古毛刷扫开沙土，清扫达 80% 即可鉴定身份并收入化石图鉴。</p>' +
          '</div>' +
          '<div class="fossil-head-actions">' +
            '<span class="fossil-progress-pill" id="fossil-count-pill">已发现 <b>0</b> / 12 种化石</span>' +
            '<button type="button" class="p1-mini-btn fossil-reset-album-btn" id="fossil-reset-album" title="清空收集记录重新开盲盒">重置图鉴</button>' +
          '</div>' +
        '</div>' +
        '<div class="fossil-complete-banner" id="fossil-complete-banner" hidden>' +
          '<svg class="inline-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8m-4-4v4M6 4h12v5a6 6 0 0 1-12 0V4Zm-3 2h3v3a3 3 0 0 1-3-3Zm15 0h3a3 3 0 0 1-3 3V6Z"/></svg> 太棒啦！全部 12 种远古化石已集齐！你已经成为小小古生物学家，仍可继续开启随机盲盒或点击下方图鉴回看标本。' +
        '</div>' +
        '<div class="fossil-layout">' +
          '<div class="fossil-stage-col">' +
            '<div class="fossil-bar">' +
              '<span id="fossil-status">清扫进度：<b>0%</b></span>' +
              '<div class="fossil-prog"><div id="fossil-prog-fill"></div></div>' +
              '<button type="button" class="p1-mini-btn" id="fossil-resand">重新撒沙</button>' +
            '</div>' +
            '<div class="fossil-canvas-box">' +
              '<canvas id="fossil-base" aria-label="化石岩层底图"></canvas>' +
              '<canvas id="fossil-sand" aria-label="可清扫的沙土岩层"></canvas>' +
              '<canvas id="fossil-fx" aria-hidden="true"></canvas>' +
            '</div>' +
          '</div>' +
          '<div class="fossil-info-col" id="fossil-info"></div>' +
        '</div>' +
        '<div class="fossil-album-section">' +
          '<div class="fossil-album-head">' +
            '<h3>化石发现图鉴（12 件馆藏标本）</h3>' +
            '<span class="fossil-album-hint">点击已点亮的标本可随时查看百科故事或重新发掘</span>' +
          '</div>' +
          '<div class="fossil-album-grid" id="fossil-album-grid"></div>' +
        '</div>' +
      '</div>';

    const baseC = document.getElementById("fossil-base");
    const sandC = document.getElementById("fossil-sand");
    const fxC = document.getElementById("fossil-fx");
    const baseCtx = setupHiDPI(baseC, STAGE_W, STAGE_H);
    const sandCtx = setupHiDPI(sandC, STAGE_W, STAGE_H);
    const fxCtx = setupHiDPI(fxC, STAGE_W, STAGE_H);

    const statusEl = document.getElementById("fossil-status");
    const fillEl = document.getElementById("fossil-prog-fill");
    const infoEl = document.getElementById("fossil-info");
    const countPill = document.getElementById("fossil-count-pill");
    const completeBanner = document.getElementById("fossil-complete-banner");
    const albumGrid = document.getElementById("fossil-album-grid");

    function updateProgressPill() {
      countPill.innerHTML = "已发现 <b>" + discovered.length + "</b> / " + FOSSIL_CATALOG.length + " 种化石";
      completeBanner.hidden = discovered.length < FOSSIL_CATALOG.length;
    }

    function spawnDust(x, y, fossil) {
      const sp = fossil.sandPalette || ["#dcc398", "#c8ab7c", "#b09162", "#8b6f47"];
      for (let i = 0; i < 4; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.6 + Math.random() * 2.2;
        particles.push({
          kind: "dust",
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.7,
          r: safeR(2.2 + Math.random() * 3.8),
          life: 1,
          decay: 0.035 + Math.random() * 0.025,
          color: i % 2 === 0 ? sp[0] : sp[2]
        });
      }
      ensureFxLoop();
    }

    function spawnCelebrationSparkles() {
      const colors = ["#ffd659", "#fff4c2", "#f5a623", "#7ed3a8", "#ffffff"];
      for (let i = 0; i < 56; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * 5.2;
        particles.push({
          kind: "sparkle",
          x: STAGE_W * 0.5 + (Math.random() - 0.5) * 160,
          y: STAGE_H * 0.5 + (Math.random() - 0.5) * 80,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.8,
          r: safeR(2.5 + Math.random() * 4.5),
          life: 1,
          decay: 0.015 + Math.random() * 0.014,
          color: colors[i % colors.length]
        });
      }
      ensureFxLoop();
    }

    function ensureFxLoop() {
      if (fxRaf) return;
      function tick() {
        try {
          fxCtx.save();
          fxCtx.clearRect(0, 0, STAGE_W, STAGE_H);
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.kind === "sparkle" ? 0.08 : 0.03;
            p.life -= p.decay;
            if (p.life <= 0) {
              particles.splice(i, 1);
              continue;
            }
            fxCtx.globalAlpha = clamp(p.life, 0, 1);
            fxCtx.fillStyle = p.color;
            if (p.kind === "sparkle") {
              const rr = safeR(p.r * p.life);
              fxCtx.beginPath();
              fxCtx.moveTo(p.x, p.y - rr * 1.4);
              fxCtx.lineTo(p.x + rr * 0.45, p.y - rr * 0.45);
              fxCtx.lineTo(p.x + rr * 1.4, p.y);
              fxCtx.lineTo(p.x + rr * 0.45, p.y + rr * 0.45);
              fxCtx.lineTo(p.x, p.y + rr * 1.4);
              fxCtx.lineTo(p.x - rr * 0.45, p.y + rr * 0.45);
              fxCtx.lineTo(p.x - rr * 1.4, p.y);
              fxCtx.lineTo(p.x - rr * 0.45, p.y - rr * 0.45);
              fxCtx.closePath();
              fxCtx.fill();
            } else {
              fxCtx.beginPath();
              fxCtx.arc(p.x, p.y, safeR(p.r * (0.6 + p.life * 0.5)), 0, Math.PI * 2);
              fxCtx.fill();
            }
          }
        } finally {
          fxCtx.restore();
        }
        if (particles.length > 0) {
          fxRaf = window.requestAnimationFrame(tick);
        } else {
          fxRaf = 0;
        }
      }
      fxRaf = window.requestAnimationFrame(tick);
    }

    function getClearedPct() {
      const totalZone = (GRID_COLS - 4) * (GRID_ROWS - 4);
      return Math.min(100, Math.round((clearedCells.size / totalZone) * 100));
    }

    function renderInfo() {
      // Case 1: Viewing a discovered fossil from the album
      if (viewingAlbumFossil) {
        const f = viewingAlbumFossil;
        infoEl.innerHTML =
          '<div class="fossil-card unlocked">' +
            '<div class="fc-head-row">' +
              '<span class="fc-badge ok">馆藏标本 · ' + f.category + '</span>' +
              '<span class="fc-stamp collected">已收录</span>' +
            '</div>' +
            '<h3>' + f.name + ' <small class="fc-latin">' + f.latin + '</small></h3>' +
            '<p class="fc-era">' + f.era + ' · ' + f.location + '</p>' +
            '<p class="fc-story">' + f.story + '</p>' +
            '<div class="fc-secret"><b><svg class="inline-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg> 考古小秘密：</b>' + f.secret + '</div>' +
            '<ul class="fc-facts">' + f.facts.map(function (x) { return '<li>' + x + '</li>'; }).join("") + '</ul>' +
            '<div class="fc-actions">' +
              P1.audio.btn(f.audio, "听化石故事", f.name + "，" + f.era + "，" + f.location + "。" + f.story) +
              '<button type="button" class="p1-mini-btn fc-redig-btn" data-redig="' + f.id + '">重新发掘这块化石</button>' +
              '<button type="button" class="fc-next-btn" id="fossil-next-box">开启下一块神秘盲盒 →</button>' +
            '</div>' +
          '</div>';
        return;
      }

      const f = currentFossil;
      if (!f) return;

      // Case 2: Mid-dig mystery card (< 80% cleared — NEVER spoil species name!)
      if (!unlocked) {
        const pct = getClearedPct();
        infoEl.innerHTML =
          '<div class="fossil-card mystery">' +
            '<div class="fc-head-row">' +
              '<span class="fc-badge">盲盒发掘中 · ' + pct + '%</span>' +
            '</div>' +
            '<h3>神秘岩层 · 待鉴定</h3>' +
            '<p class="fc-era">岩层线索：' + f.shortEra + ' 沉积岩</p>' +
            '<div class="fc-clue-box"><b><svg class="inline-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17 7 8l6-3 7 4 1 8-6 3-11-3Z"/></svg> 地质线索：</b>' + f.clue + '</div>' +
            '<p class="fc-story">请继续用小毛刷轻轻清扫左侧岩层，清理面积达到 <b>80%</b> 时，考古鉴定仪会自动识别它的真实身份并收入图鉴！</p>' +
            '<div class="fc-tip"><svg class="inline-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6m-5 3h4M12 3a6 6 0 0 0-3 11.2V16h6v-1.8A6 6 0 0 0 12 3Z"/></svg> 考古小贴士：沿着岩层中央慢慢来回轻扫，就像真正的古生物学家在野外保护化石一样！</div>' +
          '</div>' +
            '<div class="fc-actions">' +
              P1.audio.btn("p1-fossil-mystery", "听讲解", "小小考古学家 · 化石盲盒发掘。每一块神秘岩层里都沉睡着一位远古生命！用手指或鼠标当考古毛刷扫开沙土，清扫达 80% 即可鉴定身份并收入化石图鉴。神秘岩层 · 待鉴定。请继续用小毛刷轻轻清扫左侧岩层，清理面积达到 80% 时，考古鉴定仪会自动识别它的真实身份并收入图鉴！考古小贴士：沿着岩层中央慢慢来回轻扫，就像真正的古生物学家在野外保护化石一样！") +
            '</div>' +
          '</div>';
        return;
      }

      // Case 3: Newly revealed or re-dug fossil (>= 80%)
      const stampHtml = newlyUnlocked
        ? '<span class="fc-stamp new">新发现！</span>'
        : '<span class="fc-stamp collected">已收录</span>';

      infoEl.innerHTML =
        '<div class="fossil-card unlocked">' +
          '<div class="fc-head-row">' +
            '<span class="fc-badge ok">' + f.category + '</span>' +
            stampHtml +
          '</div>' +
          '<h3>' + f.name + ' <small class="fc-latin">' + f.latin + '</small></h3>' +
          '<p class="fc-era">' + f.era + ' · ' + f.location + '</p>' +
          '<p class="fc-story">' + f.story + '</p>' +
          '<div class="fc-secret"><b><svg class="inline-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg> 考古小秘密：</b>' + f.secret + '</div>' +
          '<ul class="fc-facts">' + f.facts.map(function (x) { return '<li>' + x + '</li>'; }).join("") + '</ul>' +
          '<div class="fc-actions">' +
            P1.audio.btn(f.audio, "听化石故事", f.name + "，" + f.era + "，" + f.location + "。" + f.story) +
            '<button type="button" class="fc-next-btn" id="fossil-next-box">开启下一块神秘盲盒 →</button>' +
          '</div>' +
        '</div>';
    }

    function renderAlbum() {
      const activeId = viewingAlbumFossil ? viewingAlbumFossil.id : (unlocked && currentFossil ? currentFossil.id : "");
      albumGrid.innerHTML = FOSSIL_CATALOG.map(function (f, idx) {
        const isFound = discovered.includes(f.id);
        const isSelected = isFound && f.id === activeId;
        if (!isFound) {
          return '<div class="fossil-slot locked" aria-label="未发现的化石编号 ' + (idx + 1) + '">' +
            '<div class="fs-thumb-locked"><span class="fs-q">?</span><span class="fs-no">#' + String(idx + 1).padStart(2, "0") + '</span></div>' +
            '<div class="fs-meta"><span class="fs-name">未发现</span><span class="fs-era">神秘岩层</span></div>' +
          '</div>';
        }
        return '<button type="button" class="fossil-slot found' + (isSelected ? " active" : "") + '" data-slot-id="' + f.id + '">' +
          '<div class="fs-thumb-wrap"><canvas class="fs-thumb-canvas" data-fossil-id="' + f.id + '"></canvas><span class="fs-no">#' + String(idx + 1).padStart(2, "0") + '</span></div>' +
          '<div class="fs-meta"><span class="fs-name">' + f.name.replace(/化石$/, "") + '</span><span class="fs-era">' + f.shortEra + '</span></div>' +
        '</button>';
      }).join("");

      // Render crisp mini canvases for every discovered slot
      albumGrid.querySelectorAll("canvas.fs-thumb-canvas").forEach(function (cv) {
        const fid = cv.dataset.fossilId;
        const f = FOSSIL_CATALOG.find(function (x) { return x.id === fid; });
        if (!f) return;
        const tctx = setupHiDPI(cv, 150, 92);
        drawFossilArtwork(tctx, f, 150, 92, true);
      });
    }

    function startFossilBox(fossil) {
      currentFossil = fossil;
      viewingAlbumFossil = null;
      unlocked = false;
      newlyUnlocked = false;
      lastPt = null;
      clearedCells = new Set();

      drawFossilArtwork(baseCtx, fossil, STAGE_W, STAGE_H, false);
      drawSandCover(sandCtx, STAGE_W, STAGE_H, fossil);
      fxCtx.clearRect(0, 0, STAGE_W, STAGE_H);
      particles = [];

      statusEl.innerHTML = "清扫进度：<b>0%</b>";
      fillEl.style.width = "0%";
      updateProgressPill();
      renderInfo();
      renderAlbum();
    }

    function brushCircle(x, y) {
      const r = 34;
      try {
        sandCtx.save();
        sandCtx.globalCompositeOperation = "destination-out";
        const grad = sandCtx.createRadialGradient(x, y, safeR(r * 0.22), x, y, safeR(r));
        grad.addColorStop(0, "rgba(0,0,0,1)");
        grad.addColorStop(0.75, "rgba(0,0,0,0.85)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        sandCtx.fillStyle = grad;
        sandCtx.beginPath();
        sandCtx.arc(x, y, safeR(r), 0, Math.PI * 2);
        sandCtx.fill();
      } finally {
        sandCtx.restore();
      }

      // Mark cleared grid cells in central fossil zone (cols 2..21, rows 2..11)
      const cw = STAGE_W / GRID_COLS;
      const ch = STAGE_H / GRID_ROWS;
      const cMin = Math.max(2, Math.floor((x - r * 0.72) / cw));
      const cMax = Math.min(GRID_COLS - 3, Math.floor((x + r * 0.72) / cw));
      const rMin = Math.max(2, Math.floor((y - r * 0.72) / ch));
      const rMax = Math.min(GRID_ROWS - 3, Math.floor((y + r * 0.72) / ch));
      for (let c = cMin; c <= cMax; c++) {
        for (let rr = rMin; rr <= rMax; rr++) {
          clearedCells.add(c + "," + rr);
        }
      }
    }

    function brushAt(clientX, clientY) {
      if (unlocked || !currentFossil) return;
      if (viewingAlbumFossil) {
        viewingAlbumFossil = null;
      }
      const rect = sandC.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (clientX - rect.left) * (STAGE_W / rect.width);
      const y = (clientY - rect.top) * (STAGE_H / rect.height);

      // Interpolate between pointer points so fast touch/mouse sweeps stay velvety smooth
      if (lastPt) {
        const dist = Math.hypot(x - lastPt.x, y - lastPt.y);
        const steps = Math.max(1, Math.min(18, Math.ceil(dist / 10)));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          brushCircle(lerp(lastPt.x, x, t), lerp(lastPt.y, y, t));
        }
      } else {
        brushCircle(x, y);
      }
      lastPt = { x: x, y: y };
      spawnDust(x, y, currentFossil);

      const pct = getClearedPct();
      statusEl.innerHTML = "清扫进度：<b>" + pct + "%</b>";
      fillEl.style.width = pct + "%";

      // Update live percentage in mystery card badge without full innerHTML churn
      const mysteryBadge = infoEl.querySelector(".fossil-card.mystery .fc-badge");
      if (mysteryBadge) {
        mysteryBadge.textContent = "盲盒发掘中 · " + pct + "%";
      }

      if (pct >= 80 && !unlocked) {
        unlocked = true;
        sandCtx.clearRect(0, 0, STAGE_W, STAGE_H);
        drawFossilArtwork(baseCtx, currentFossil, STAGE_W, STAGE_H, true);
        spawnCelebrationSparkles();

        if (!discovered.includes(currentFossil.id)) {
          discovered.push(currentFossil.id);
          saveDiscoveredFossils(discovered);
          newlyUnlocked = true;
        } else {
          newlyUnlocked = false;
        }

        statusEl.innerHTML = "清扫进度：<b>100% · 鉴定成功！</b>";
        fillEl.style.width = "100%";
        updateProgressPill();
        renderInfo();
        renderAlbum();
      }
    }

    sandC.addEventListener("pointerdown", function (e) {
      brushing = true;
      lastPt = null;
      try { sandC.setPointerCapture(e.pointerId); } catch (err) {}
      brushAt(e.clientX, e.clientY);
    });
    sandC.addEventListener("pointermove", function (e) {
      if (brushing) brushAt(e.clientX, e.clientY);
    });
    sandC.addEventListener("pointerup", function () { brushing = false; lastPt = null; });
    sandC.addEventListener("pointercancel", function () { brushing = false; lastPt = null; });

    document.getElementById("fossil-resand").addEventListener("click", function () {
      if (currentFossil) startFossilBox(currentFossil);
    });

    infoEl.addEventListener("click", function (e) {
      const nextBtn = e.target.closest("#fossil-next-box");
      if (nextBtn) {
        startFossilBox(pickNextBlindBox(currentFossil ? currentFossil.id : ""));
        return;
      }
      const redigBtn = e.target.closest("[data-redig]");
      if (redigBtn) {
        const target = FOSSIL_CATALOG.find(function (x) { return x.id === redigBtn.dataset.redig; });
        if (target) startFossilBox(target);
      }
    });

    albumGrid.addEventListener("click", function (e) {
      const slot = e.target.closest(".fossil-slot.found[data-slot-id]");
      if (!slot) return;
      const f = FOSSIL_CATALOG.find(function (x) { return x.id === slot.dataset.slotId; });
      if (!f) return;
      viewingAlbumFossil = f;
      // Show this discovered fossil clearly on the main display slab too if current box is already revealed
      if (unlocked) {
        currentFossil = f;
        drawFossilArtwork(baseCtx, f, STAGE_W, STAGE_H, true);
        sandCtx.clearRect(0, 0, STAGE_W, STAGE_H);
      }
      renderInfo();
      renderAlbum();
    });

    document.getElementById("fossil-reset-album").addEventListener("click", function () {
      if (discovered.length === 0) return;
      if (!window.confirm("确定要清空已发现的 " + discovered.length + " 种化石记录，从 0 / 12 重新开始开盲盒吗？")) {
        return;
      }
      discovered = [];
      saveDiscoveredFossils(discovered);
      startFossilBox(pickNextBlindBox(""));
    });

    // 绘本岩层底图加载完成后重绘底板与图鉴缩略图
    window.__lifeFossilArtReady = function () {
      const shown = viewingAlbumFossil || currentFossil;
      if (shown) drawFossilArtwork(baseCtx, shown, STAGE_W, STAGE_H, !!viewingAlbumFossil || unlocked);
      renderAlbum();
    };

    // Launch initial mystery blind box!
    startFossilBox(pickNextBlindBox(""));
  }


  window.initDinoLab = function () {
    initDinoScale();
    initFossilDig();
  };
})();
