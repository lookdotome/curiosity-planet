window.createOpticsModule = function(opts) {
  const { canvas, levelsEl, controlsBeam, controlsRgb, rotateBox, selLabelEl,
          angleEl, rotLeftBtn, rotRightBtn, sandboxTools, beamResetBtn, beamNextBtn,
          rgbMergeBtn, rgbSplitBtn, bannerEl, telemetryEl, onModeChange } = opts;
  const ctx = canvas.getContext('2d');
  const levels = window.PHYSICS_DATA.opticsLevels;

  const RAINBOW = [
    { color: '#ff6b6b', n: 1.44 },
    { color: '#ffa94d', n: 1.47 },
    { color: '#ffe066', n: 1.50 },
    { color: '#69db7c', n: 1.53 },
    { color: '#4dabf7', n: 1.56 },
    { color: '#5c7cfa', n: 1.59 },
    { color: '#b197fc', n: 1.62 }
  ];

  let mode = 'beam'; // 'beam' | 'rgb'
  let levelIdx = 0;
  let W = 640, H = 420;
  let active = false;
  let bannerTimer = 0;

  // --- BEAM STATE ---
  let elements = [];
  let selectedIdx = 0;
  let dragMode = null; // 'move' | 'rotate'
  let dragOffset = { x: 0, y: 0 };
  let levelSolved = false;

  // --- RGB STATE ---
  let rgbLights = [
    { name: '红光', color: '#ff2b2b', on: true, x: 0.42, y: 0.44, r: 96 },
    { name: '绿光', color: '#20e854', on: true, x: 0.58, y: 0.44, r: 96 },
    { name: '蓝光', color: '#2c7eff', on: true, x: 0.50, y: 0.59, r: 96 }
  ];
  let dragRgb = -1;

  function showBanner(msg, ms = 3200) {
    bannerEl.textContent = msg;
    bannerEl.hidden = false;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => { bannerEl.hidden = true; }, ms);
  }

  function loadLevel(idx) {
    levelIdx = idx;
    const lv = levels[idx];
    elements = lv.elements.map(e => ({
      ...e,
      px: e.x * W,
      py: e.y * H
    }));
    selectedIdx = elements.length ? 0 : -1;
    levelSolved = false;
    beamNextBtn.hidden = true;
    sandboxTools.hidden = !lv.sandbox;
    bannerEl.hidden = true;
    renderLevelPills();
    syncAngleUI();
    updateTelemetry();
    draw();
  }

  function renderLevelPills() {
    levelsEl.innerHTML = '';
    levels.forEach((lv, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill-btn' + (i === levelIdx ? ' on' : '');
      b.textContent = lv.name;
      b.onclick = () => loadLevel(i);
      levelsEl.appendChild(b);
    });
  }

  function syncAngleUI() {
    const el = elements[selectedIdx];
    if (!el) {
      selLabelEl.textContent = '点选镜子或棱镜';
      return;
    }
    const nm = el.type === 'mirror' ? '平面镜' : el.type === 'prism' ? '三棱镜' : '凸透镜';
    selLabelEl.textContent = nm + ' ' + Math.round(el.angle) + '°';
    angleEl.value = String(Math.round(el.angle));
  }

  function updateTelemetry() {
    if (mode === 'beam') {
      const lv = levels[levelIdx];
      telemetryEl.innerHTML =
        '<div class="live-title">' + lv.name + (levelSolved ? ' · 已点亮！' : '') + '</div>' +
        '<div>' + lv.hint + '</div>';
    } else {
      const activeNames = rgbLights.filter(l => l.on).map(l => l.name).join(' + ') || '未开启灯光';
      telemetryEl.innerHTML =
        '<div class="live-title">暗房调色台 · ' + activeNames + '</div>' +
        '<div>拖动三个光斑叠在一起，看看红、绿、蓝如何混合出黄、青、品红和纯白光！</div>';
    }
  }

  function setMode(m) {
    mode = m;
    controlsBeam.hidden = m !== 'beam';
    controlsRgb.hidden = m !== 'rgb';
    levelsEl.hidden = m !== 'beam';
    bannerEl.hidden = true;
    if (m === 'beam') loadLevel(levelIdx);
    else { updateTelemetry(); draw(); }
    onModeChange && onModeChange(m);
  }

  // --- GEOMETRY HELPERS ---
  function mirrorSeg(el) {
    const a = (el.angle * Math.PI) / 180;
    const dx = Math.cos(a) * el.len * 0.5;
    const dy = Math.sin(a) * el.len * 0.5;
    return { x1: el.px - dx, y1: el.py - dy, x2: el.px + dx, y2: el.py + dy };
  }

  function lensSeg(el) {
    const a = ((el.angle + 90) * Math.PI) / 180;
    const dx = Math.cos(a) * el.len * 0.5;
    const dy = Math.sin(a) * el.len * 0.5;
    return { x1: el.px - dx, y1: el.py - dy, x2: el.px + dx, y2: el.py + dy };
  }

  function prismVerts(el) {
    const a0 = (el.angle * Math.PI) / 180 - Math.PI / 2;
    const r = el.size * 0.62;
    const pts = [];
    for (let i = 0; i < 3; i++) {
      const a = a0 + i * (Math.PI * 2 / 3);
      pts.push({ x: el.px + Math.cos(a) * r, y: el.py + Math.sin(a) * r });
    }
    return pts;
  }

  function rotHandleOf(el) {
    const dist = el.type === 'prism' ? el.size * 0.85 : (el.len * 0.5 + 24);
    const a = ((el.type === 'lens' ? el.angle + 90 : el.angle) * Math.PI) / 180;
    return { x: el.px + Math.cos(a) * dist, y: el.py + Math.sin(a) * dist };
  }

  function raySegHit(ox, oy, dx, dy, x1, y1, x2, y2) {
    const sx = x2 - x1, sy = y2 - y1;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-6) return null;
    const t = ((x1 - ox) * sy - (y1 - oy) * sx) / denom;
    const u = ((x1 - ox) * dy - (y1 - oy) * dx) / denom;
    if (t > 1.5 && u >= 0 && u <= 1) {
      const len = Math.hypot(sx, sy);
      let nx = -sy / len, ny = sx / len;
      if (nx * dx + ny * dy > 0) { nx = -nx; ny = -ny; }
      return { t, x: ox + dx * t, y: oy + dy * t, nx, ny, u };
    }
    return null;
  }

  function rayCircleHit(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx, fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const t = (-b - Math.sqrt(disc)) / 2;
    return t > 1.5 ? t : null;
  }

  function refractVec(dx, dy, nx, ny, eta) {
    const cosI = -(nx * dx + ny * dy);
    const sinT2 = eta * eta * (1 - cosI * cosI);
    if (sinT2 > 0.98) {
      // Total internal reflection fallback
      return { dx: dx + 2 * cosI * nx, dy: dy + 2 * cosI * ny, tir: true };
    }
    const cosT = Math.sqrt(1 - sinT2);
    return {
      dx: eta * dx + (eta * cosI - cosT) * nx,
      dy: eta * dy + (eta * cosI - cosT) * ny,
      tir: false
    };
  }

  function traceAll() {
    const lv = levels[levelIdx];
    const segments = [];
    const targetHits = lv.targets.map(() => ({ total: 0, rainbow: new Set() }));

    function traceRay(ox, oy, dx, dy, color, white, depth, rainbowIdx) {
      if (depth > 8) return;
      let best = { t: 1600, kind: 'none' };

      // Check opaque blocks
      for (const b of lv.blocks) {
        const rx = b.x * W, ry = b.y * H, rw = b.w * W, rh = b.h * H;
        const edges = [
          [rx, ry, rx + rw, ry], [rx + rw, ry, rx + rw, ry + rh],
          [rx + rw, ry + rh, rx, ry + rh], [rx, ry + rh, rx, ry]
        ];
        for (const [x1, y1, x2, y2] of edges) {
          const h = raySegHit(ox, oy, dx, dy, x1, y1, x2, y2);
          if (h && h.t < best.t) best = { ...h, kind: 'block' };
        }
      }

      // Check optical elements
      for (const el of elements) {
        if (el.type === 'mirror') {
          const s = mirrorSeg(el);
          const h = raySegHit(ox, oy, dx, dy, s.x1, s.y1, s.x2, s.y2);
          if (h && h.t < best.t) best = { ...h, kind: 'mirror', el };
        } else if (el.type === 'lens') {
          const s = lensSeg(el);
          const h = raySegHit(ox, oy, dx, dy, s.x1, s.y1, s.x2, s.y2);
          if (h && h.t < best.t) best = { ...h, kind: 'lens', el };
        } else if (el.type === 'prism') {
          const pts = prismVerts(el);
          for (let i = 0; i < 3; i++) {
            const p1 = pts[i], p2 = pts[(i + 1) % 3];
            const h = raySegHit(ox, oy, dx, dy, p1.x, p1.y, p2.x, p2.y);
            if (h && h.t < best.t) best = { ...h, kind: 'prism', el, edgeIdx: i, pts };
          }
        }
      }

      const ex = ox + dx * best.t;
      const ey = oy + dy * best.t;
      segments.push({ x1: ox, y1: oy, x2: ex, y2: ey, color, width: white ? 4.2 : 3.2 });

      // Check targets along this segment
      lv.targets.forEach((tg, ti) => {
        const hitT = rayCircleHit(ox, oy, dx, dy, tg.x * W, tg.y * H, tg.r);
        if (hitT !== null && hitT <= best.t) {
          targetHits[ti].total++;
          if (rainbowIdx >= 0) targetHits[ti].rainbow.add(rainbowIdx);
        }
      });

      if (best.kind === 'mirror') {
        const dot = dx * best.nx + dy * best.ny;
        const rdx = dx - 2 * dot * best.nx;
        const rdy = dy - 2 * dot * best.ny;
        traceRay(ex, ey, rdx, rdy, color, white, depth + 1, rainbowIdx);
      } else if (best.kind === 'lens') {
        // Thin convex lens bends ray toward focal point along lens axis
        const axisAngle = (best.el.angle * Math.PI) / 180;
        let ax = Math.cos(axisAngle), ay = Math.sin(axisAngle);
        if (ax * dx + ay * dy < 0) { ax = -ax; ay = -ay; }
        const f = best.el.focal || 180;
        const fx = best.el.px + ax * f;
        const fy = best.el.py + ay * f;
        const ndx = fx - ex, ndy = fy - ey;
        const nlen = Math.hypot(ndx, ndy) || 1;
        traceRay(ex, ey, ndx / nlen, ndy / nlen, color, white, depth + 1, rainbowIdx);
      } else if (best.kind === 'prism') {
        const bands = white ? RAINBOW.map((b, idx) => ({ ...b, idx })) : [{ color, n: 1.51, idx: rainbowIdx }];
        for (const band of bands) {
          const r1 = refractVec(dx, dy, best.nx, best.ny, 1 / band.n);
          // Find exit edge on same prism
          let exitHit = null;
          for (let i = 0; i < 3; i++) {
            if (i === best.edgeIdx) continue;
            const p1 = best.pts[i], p2 = best.pts[(i + 1) % 3];
            const h = raySegHit(ex, ey, r1.dx, r1.dy, p1.x, p1.y, p2.x, p2.y);
            if (h && (!exitHit || h.t < exitHit.t)) exitHit = h;
          }
          if (exitHit) {
            segments.push({ x1: ex, y1: ey, x2: exitHit.x, y2: exitHit.y, color: band.color, width: 2.4 });
            const r2 = refractVec(r1.dx, r1.dy, exitHit.nx, exitHit.ny, band.n);
            const l2 = Math.hypot(r2.dx, r2.dy) || 1;
            traceRay(exitHit.x, exitHit.y, r2.dx / l2, r2.dy / l2, band.color, false, depth + 1, band.idx);
          }
        }
      }
    }

    for (const s of lv.sources) {
      const a = (s.angle * Math.PI) / 180;
      traceRay(s.x * W + 24, s.y * H, Math.cos(a), Math.sin(a), s.color, s.white, 0, -1);
    }

    // Evaluate targets
    let allLit = lv.targets.length > 0;
    const litFlags = lv.targets.map((tg, i) => {
      const h = targetHits[i];
      const ok = tg.need === 'rainbow' ? h.rainbow.size >= 3 : tg.need === 'focus' ? h.total >= 2 : h.total >= 1;
      if (!ok) allLit = false;
      return ok;
    });

    if (allLit && !levelSolved) {
      levelSolved = true;
      if (levelIdx < levels.length - 1) beamNextBtn.hidden = false;
      showBanner('太棒啦！宝石灯被光束成功点亮！', 3400);
      updateTelemetry();
    }

    return { segments, litFlags };
  }

  function drawBeamMode() {
    const lv = levels[levelIdx];
    ctx.fillStyle = '#142034';
    ctx.fillRect(0, 0, W, H);

    // Subtle bench grid
    ctx.strokeStyle = 'rgba(148, 178, 214, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 40; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 40; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    const { segments, litFlags } = traceAll();

    // Draw light beams with soft additive glow
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const seg of segments) {
      ctx.strokeStyle = seg.color;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = seg.width * 3.1;
      ctx.beginPath(); ctx.moveTo(seg.x1, seg.y1); ctx.lineTo(seg.x2, seg.y2); ctx.stroke();
      ctx.globalAlpha = 0.92;
      ctx.lineWidth = seg.width;
      ctx.beginPath(); ctx.moveTo(seg.x1, seg.y1); ctx.lineTo(seg.x2, seg.y2); ctx.stroke();
    }
    ctx.restore();

    // Draw opaque blocks
    for (const b of lv.blocks) {
      ctx.fillStyle = '#334866';
      ctx.strokeStyle = '#627d9e';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(b.x * W, b.y * H, b.w * W, b.h * H, 8); ctx.fill(); ctx.stroke();
    }

    // Draw flashlight sources
    for (const s of lv.sources) {
      const sx = s.x * W, sy = s.y * H;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-24, -14, 44, 28, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.roundRect(18, -11, 8, 22, 3); ctx.fill();
      ctx.restore();
    }

    // Draw targets
    lv.targets.forEach((tg, i) => {
      const tx = tg.x * W, ty = tg.y * H, lit = litFlags[i];
      ctx.save();
      ctx.translate(tx, ty);
      if (lit) {
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, tg.r * 2.2);
        g.addColorStop(0, 'rgba(255,244,170,0.85)');
        g.addColorStop(1, 'rgba(255,244,170,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, tg.r * 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lit ? '#ffe680' : '#263854';
      ctx.strokeStyle = lit ? '#ffffff' : '#7b98bd';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -tg.r); ctx.lineTo(tg.r * 0.82, 0); ctx.lineTo(0, tg.r); ctx.lineTo(-tg.r * 0.82, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lit ? '#fff8d6' : '#9fb6d4';
      ctx.font = '700 12px ui-rounded, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lit ? '已点亮！' : tg.label, 0, tg.r + 17);
      ctx.restore();
    });

    // Draw optical elements
    elements.forEach((el, idx) => {
      const sel = idx === selectedIdx;
      if (el.type === 'mirror') {
        const s = mirrorSeg(el);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = sel ? '#ffbab8' : '#64748b';
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
        ctx.restore();
      } else if (el.type === 'prism') {
        const pts = prismVerts(el);
        ctx.save();
        ctx.fillStyle = 'rgba(186, 230, 253, 0.24)';
        ctx.strokeStyle = sel ? '#ffbab8' : '#bae6fd';
        ctx.lineWidth = sel ? 3 : 2.2;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y); ctx.lineTo(pts[2].x, pts[2].y);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (el.type === 'lens') {
        const s = lensSeg(el);
        const a = (el.angle * Math.PI) / 180;
        const cx1 = el.px + Math.cos(a) * 18, cy1 = el.py + Math.sin(a) * 18;
        const cx2 = el.px - Math.cos(a) * 18, cy2 = el.py - Math.sin(a) * 18;
        ctx.save();
        ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.strokeStyle = sel ? '#ffbab8' : '#93c5fd';
        ctx.lineWidth = sel ? 3 : 2.2;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.quadraticCurveTo(cx1, cy1, s.x2, s.y2);
        ctx.quadraticCurveTo(cx2, cy2, s.x1, s.y1);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Rotation handle for selected element
      if (sel) {
        const h = rotHandleOf(el);
        ctx.save();
        ctx.strokeStyle = 'rgba(255,186,184,0.55)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(el.px, el.py); ctx.lineTo(h.x, h.y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#ffbab8';
        ctx.strokeStyle = '#142034';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(h.x, h.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#142034';
        ctx.font = '800 12px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('↻', h.x, h.y + 0.5);
        ctx.restore();
      }
    });
  }

  function drawRgbMode() {
    ctx.fillStyle = '#0c1424';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of rgbLights) {
      if (!l.on) continue;
      const lx = l.x * W, ly = l.y * H;
      const g = ctx.createRadialGradient(lx, ly, l.r * 0.62, lx, ly, l.r);
      g.addColorStop(0, l.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(lx, ly, l.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Draw subtle center handles & overlap labels
    const pts = rgbLights.map(l => ({ x: l.x * W, y: l.y * H, on: l.on, r: l.r, name: l.name }));
    pts.forEach(p => {
      if (!p.on) return;
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 13px ui-rounded, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.name, p.x, p.y + p.r + 16);
    });

    function drawMixLabel(x, y, text) {
      ctx.font = '800 13px ui-rounded, "PingFang SC", sans-serif';
      ctx.fillStyle = 'rgba(12,20,36,0.68)';
      const w = ctx.measureText(text).width + 16;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - 12, w, 24, 12); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y);
    }

    const dRG = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    const dRB = Math.hypot(pts[0].x - pts[2].x, pts[0].y - pts[2].y);
    const dGB = Math.hypot(pts[1].x - pts[2].x, pts[1].y - pts[2].y);
    const triple = pts[0].on && pts[1].on && pts[2].on && dRG < 130 && dRB < 130 && dGB < 130;
    if (triple) {
      drawMixLabel((pts[0].x + pts[1].x + pts[2].x) / 3, (pts[0].y + pts[1].y + pts[2].y) / 3, '纯白光');
    } else {
      if (pts[0].on && pts[1].on && dRG < 155) drawMixLabel((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2, '黄光');
      if (pts[0].on && pts[2].on && dRB < 155) drawMixLabel((pts[0].x + pts[2].x) / 2, (pts[0].y + pts[2].y) / 2, '品红');
      if (pts[1].on && pts[2].on && dGB < 155) drawMixLabel((pts[1].x + pts[2].x) / 2, (pts[1].y + pts[2].y) / 2, '青光');
    }
  }

  function draw() {
    if (!active) return;
    if (mode === 'beam') drawBeamMode();
    else drawRgbMode();
  }

  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  canvas.addEventListener('pointerdown', e => {
    const pt = getPt(e);
    canvas.setPointerCapture(e.pointerId);
    if (mode === 'beam') {
      // Check rotation handle first
      if (selectedIdx >= 0 && elements[selectedIdx]) {
        const h = rotHandleOf(elements[selectedIdx]);
        if (Math.hypot(pt.x - h.x, pt.y - h.y) <= 22) {
          dragMode = 'rotate';
          return;
        }
      }
      // Check elements
      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (Math.hypot(pt.x - el.px, pt.y - el.py) <= 58) {
          selectedIdx = i;
          dragMode = 'move';
          dragOffset = { x: el.px - pt.x, y: el.py - pt.y };
          syncAngleUI();
          draw();
          return;
        }
      }
    } else {
      for (let i = rgbLights.length - 1; i >= 0; i--) {
        const l = rgbLights[i];
        if (!l.on) continue;
        if (Math.hypot(pt.x - l.x * W, pt.y - l.y * H) <= l.r * 0.85) {
          dragRgb = i;
          return;
        }
      }
    }
  });

  canvas.addEventListener('pointermove', e => {
    const pt = getPt(e);
    if (mode === 'beam' && dragMode && elements[selectedIdx]) {
      const el = elements[selectedIdx];
      if (dragMode === 'move') {
        el.px = Math.max(40, Math.min(W - 40, pt.x + dragOffset.x));
        el.py = Math.max(40, Math.min(H - 40, pt.y + dragOffset.y));
      } else if (dragMode === 'rotate') {
        let deg = (Math.atan2(pt.y - el.py, pt.x - el.px) * 180) / Math.PI;
        if (el.type === 'lens') deg -= 90;
        el.angle = Math.max(-180, Math.min(180, deg));
        syncAngleUI();
      }
      draw();
    } else if (mode === 'rgb' && dragRgb >= 0) {
      rgbLights[dragRgb].x = Math.max(0.12, Math.min(0.88, pt.x / W));
      rgbLights[dragRgb].y = Math.max(0.16, Math.min(0.84, pt.y / H));
      draw();
    }
  });

  canvas.addEventListener('pointerup', () => {
    dragMode = null;
    dragRgb = -1;
  });

  angleEl.addEventListener('input', () => {
    if (elements[selectedIdx]) {
      elements[selectedIdx].angle = Number(angleEl.value);
      syncAngleUI();
      draw();
    }
  });
  rotLeftBtn.addEventListener('click', () => {
    if (!elements[selectedIdx]) return;
    elements[selectedIdx].angle = Math.max(-180, elements[selectedIdx].angle - 10);
    syncAngleUI(); draw();
  });
  rotRightBtn.addEventListener('click', () => {
    if (!elements[selectedIdx]) return;
    elements[selectedIdx].angle = Math.min(180, elements[selectedIdx].angle + 10);
    syncAngleUI(); draw();
  });
  beamResetBtn.addEventListener('click', () => loadLevel(levelIdx));
  beamNextBtn.addEventListener('click', () => loadLevel((levelIdx + 1) % levels.length));

  sandboxTools.querySelectorAll('[data-add-opt]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-add-opt');
      const baseEl = t === 'mirror' ? { type: 'mirror', angle: -40, len: 105 }
                   : t === 'prism'  ? { type: 'prism', angle: 0, size: 76 }
                   : { type: 'lens', angle: 0, len: 145, focal: 180 };
      elements.push({ ...baseEl, px: W * (0.45 + Math.random() * 0.2), py: H * (0.35 + Math.random() * 0.3) });
      selectedIdx = elements.length - 1;
      syncAngleUI();
      draw();
    });
  });

  document.querySelectorAll('[data-rgb]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-rgb'));
      rgbLights[idx].on = !rgbLights[idx].on;
      btn.classList.toggle('on', rgbLights[idx].on);
      updateTelemetry();
      draw();
    });
  });
  rgbMergeBtn.addEventListener('click', () => {
    rgbLights[0].x = 0.46; rgbLights[0].y = 0.46; rgbLights[0].on = true;
    rgbLights[1].x = 0.54; rgbLights[1].y = 0.46; rgbLights[1].on = true;
    rgbLights[2].x = 0.50; rgbLights[2].y = 0.55; rgbLights[2].on = true;
    document.querySelectorAll('[data-rgb]').forEach(b => b.classList.add('on'));
    updateTelemetry(); draw();
  });
  rgbSplitBtn.addEventListener('click', () => {
    rgbLights[0].x = 0.26; rgbLights[0].y = 0.50; rgbLights[0].on = true;
    rgbLights[1].x = 0.50; rgbLights[1].y = 0.50; rgbLights[1].on = true;
    rgbLights[2].x = 0.74; rgbLights[2].y = 0.50; rgbLights[2].on = true;
    document.querySelectorAll('[data-rgb]').forEach(b => b.classList.add('on'));
    updateTelemetry(); draw();
  });

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === 'beam') loadLevel(levelIdx);
    else draw();
  }

  return {
    resize,
    setActive(v) { active = v; if (v) { resize(); draw(); } },
    setMode,
    getMode: () => mode
  };
};
