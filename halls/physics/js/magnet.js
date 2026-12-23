window.createMagnetModule = function(opts) {
  const { canvas, fieldEl, flipBtn, resetBtn, controlsBench, controlsMaze,
          levelsEl, mazeStatusEl, mazeResetBtn, mazeNextBtn,
          bannerEl, telemetryEl, onModeChange } = opts;
  const ctx = canvas.getContext('2d');
  const levels = window.PHYSICS_DATA.mazeLevels;

  let mode = 'bench'; // 'bench' | 'maze'
  let showField = true;
  let W = 640, H = 420;
  let active = false;
  let lastT = performance.now();
  let bannerTimer = 0;

  // --- BENCH STATE ---
  let magnet = { x: 320, y: 210, w: 128, h: 36, flipped: false };
  let draggingMagnet = false;
  let dragOffset = { x: 0, y: 0 };
  let items = [];
  let floatTags = [];
  let lastFeedback = '拖动中间的大磁铁，靠近不同物品试试看！';

  // --- MAZE STATE ---
  let levelIdx = 0;
  let mazeBall = { x: 80, y: 200, vx: 0, vy: 0, r: 13 };
  let mazeMag = { x: 80, y: 260, dragging: false };
  let mazeWon = false;

  function showBanner(msg, ms = 2600) {
    bannerEl.textContent = msg;
    bannerEl.hidden = false;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => { bannerEl.hidden = true; }, ms);
  }

  function addTag(x, y, text, color) {
    if (floatTags.some(t => t.text === text && t.life > 0.7)) return;
    floatTags.push({ x, y, text, color: color || '#122f50', life: 1.4 });
    lastFeedback = text;
    updateTelemetry();
  }

  function initBench() {
    magnet = { x: W * 0.48, y: H * 0.50, w: 128, h: 36, flipped: false };
    items = [
      { id: 'clip',    name: '回形针',   kind: 'metal',   x: W * 0.17, y: H * 0.24, vx: 0, vy: 0, r: 16, stuck: null },
      { id: 'nail',    name: '小铁钉',   kind: 'metal',   x: W * 0.80, y: H * 0.24, vx: 0, vy: 0, r: 16, stuck: null },
      { id: 'steel',   name: '小钢珠',   kind: 'metal',   x: W * 0.20, y: H * 0.76, vx: 0, vy: 0, r: 14, stuck: null },
      { id: 'wood',    name: '小木块',   kind: 'non',     x: W * 0.82, y: H * 0.76, vx: 0, vy: 0, r: 18, msg: '木头不会被磁铁吸住哦' },
      { id: 'plastic', name: '塑料积木', kind: 'non',     x: W * 0.50, y: H * 0.15, vx: 0, vy: 0, r: 17, msg: '塑料不会被磁铁吸住哦' },
      { id: 'copper',  name: '铜钥匙',   kind: 'non',     x: W * 0.50, y: H * 0.86, vx: 0, vy: 0, r: 17, msg: '铜不是铁磁性金属，不会吸住' },
      { id: 'mini',    name: '小磁铁',   kind: 'magnet',  x: W * 0.80, y: H * 0.50, vx: 0, vy: 0, w: 72, h: 24, r: 22 }
    ];
    floatTags = [];
    lastFeedback = '拖动中间的大磁铁，靠近桌面上的物品试试看！';
    updateTelemetry();
  }

  function polesOf(m) {
    const half = (m.w || 128) * 0.36;
    const sign = m.flipped ? -1 : 1;
    return {
      nx: m.x - half * sign, ny: m.y,
      sx: m.x + half * sign, sy: m.y
    };
  }

  function fieldAt(x, y) {
    const p = polesOf(magnet);
    const dxN = x - p.nx, dyN = y - p.ny;
    const rN2 = dxN * dxN + dyN * dyN + 180;
    const rN3 = rN2 * Math.sqrt(rN2);
    const dxS = x - p.sx, dyS = y - p.sy;
    const rS2 = dxS * dxS + dyS * dyS + 180;
    const rS3 = rS2 * Math.sqrt(rS2);
    return {
      bx: dxN / rN3 - dxS / rS3,
      by: dyN / rN3 - dyS / rS3
    };
  }

  function initMaze(idx) {
    levelIdx = idx;
    const lv = levels[idx];
    mazeBall = { x: W * lv.start.x, y: H * lv.start.y, vx: 0, vy: 0, r: 13 };
    mazeMag = { x: W * lv.start.x, y: Math.min(H - 36, H * lv.start.y + 46), dragging: false };
    mazeWon = false;
    mazeStatusEl.textContent = lv.name;
    mazeNextBtn.hidden = true;
    bannerEl.hidden = true;
    renderMazePills();
    updateTelemetry();
  }

  function renderMazePills() {
    levelsEl.innerHTML = '';
    levels.forEach((lv, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill-btn' + (i === levelIdx ? ' on' : '');
      b.textContent = '第 ' + (i + 1) + ' 关';
      b.onclick = () => initMaze(i);
      levelsEl.appendChild(b);
    });
  }

  function updateTelemetry() {
    if (mode === 'bench') {
      const stuckCount = items.filter(it => it.stuck).length;
      telemetryEl.innerHTML =
        '<div class="live-title">探索记录 · 已吸住 ' + stuckCount + ' / 3 件铁制品</div>' +
        '<div>' + lastFeedback + '</div>';
    } else {
      const lv = levels[levelIdx];
      telemetryEl.innerHTML =
        '<div class="live-title">' + lv.name + '</div>' +
        '<div>' + (mazeWon ? '太棒啦！小钢珠已经顺利到达星星终点！' : '拖动磁铁靠近小钢珠，沿着通道把它引向金色星星。') + '</div>';
    }
  }

  function setMode(m) {
    mode = m;
    controlsBench.hidden = m !== 'bench';
    controlsMaze.hidden = m !== 'maze';
    levelsEl.hidden = m !== 'maze';
    bannerEl.hidden = true;
    if (m === 'bench') initBench();
    else initMaze(levelIdx);
    onModeChange && onModeChange(m);
  }

  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  canvas.addEventListener('pointerdown', e => {
    const pt = getPt(e);
    canvas.setPointerCapture(e.pointerId);
    if (mode === 'bench') {
      if (Math.abs(pt.x - magnet.x) <= magnet.w / 2 + 18 && Math.abs(pt.y - magnet.y) <= magnet.h / 2 + 18) {
        draggingMagnet = true;
        dragOffset = { x: magnet.x - pt.x, y: magnet.y - pt.y };
      }
    } else {
      mazeMag.dragging = true;
      mazeMag.x = Math.max(24, Math.min(W - 24, pt.x));
      mazeMag.y = Math.max(24, Math.min(H - 24, pt.y));
    }
  });

  canvas.addEventListener('pointermove', e => {
    const pt = getPt(e);
    if (mode === 'bench' && draggingMagnet) {
      magnet.x = Math.max(magnet.w / 2 + 10, Math.min(W - magnet.w / 2 - 10, pt.x + dragOffset.x));
      magnet.y = Math.max(magnet.h / 2 + 10, Math.min(H - magnet.h / 2 - 10, pt.y + dragOffset.y));
    } else if (mode === 'maze' && mazeMag.dragging) {
      mazeMag.x = Math.max(20, Math.min(W - 20, pt.x));
      mazeMag.y = Math.max(20, Math.min(H - 20, pt.y));
    }
  });

  canvas.addEventListener('pointerup', () => {
    draggingMagnet = false;
    mazeMag.dragging = false;
  });

  fieldEl.addEventListener('change', () => { showField = fieldEl.checked; });
  flipBtn.addEventListener('click', () => {
    magnet.flipped = !magnet.flipped;
    addTag(magnet.x, magnet.y - 34, '已翻转 N / S 极！', '#9c3844');
  });
  resetBtn.addEventListener('click', initBench);
  mazeResetBtn.addEventListener('click', () => initMaze(levelIdx));
  mazeNextBtn.addEventListener('click', () => initMaze((levelIdx + 1) % levels.length));

  function stepBench(dt) {
    const p = polesOf(magnet);
    for (let i = floatTags.length - 1; i >= 0; i--) {
      floatTags[i].y -= 20 * dt;
      floatTags[i].life -= dt;
      if (floatTags[i].life <= 0) floatTags.splice(i, 1);
    }

    for (const it of items) {
      if (it.kind === 'metal') {
        if (it.stuck) {
          const px = it.stuck === 'N' ? p.nx : p.sx;
          const py = it.stuck === 'N' ? p.ny : p.sy;
          it.x = px + it.offX;
          it.y = py + it.offY;
          continue;
        }
        const dN = Math.hypot(p.nx - it.x, p.ny - it.y);
        const dS = Math.hypot(p.sx - it.x, p.sy - it.y);
        const nearN = dN < dS;
        const tx = nearN ? p.nx : p.sx;
        const ty = nearN ? p.ny : p.sy;
        const dist = Math.min(dN, dS);
        if (dist < 175) {
          const f = 22000 / Math.max(400, dist * dist);
          it.vx += ((tx - it.x) / Math.max(1, dist)) * f * 18 * dt;
          it.vy += ((ty - it.y) / Math.max(1, dist)) * f * 18 * dt;
        }
        it.vx *= Math.pow(0.12, dt);
        it.vy *= Math.pow(0.12, dt);
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        if (dist < 30) {
          it.stuck = nearN ? 'N' : 'S';
          const ang = Math.atan2(it.y - ty, it.x - tx);
          it.offX = Math.cos(ang) * 24;
          it.offY = Math.sin(ang) * 24;
          addTag(it.x, it.y - 20, it.name + '被磁铁吸住啦！', '#1d578c');
        }
      } else if (it.kind === 'non') {
        const d = Math.hypot(magnet.x - it.x, magnet.y - it.y);
        if (d < 92) addTag(it.x, it.y - 24, it.msg, '#6c8198');
      } else if (it.kind === 'magnet') {
        // Dipole-dipole force between big magnet and mini magnet (mini has N on left, S on right)
        const mp = polesOf(it);
        const pairs = [
          [p.nx, p.ny, mp.nx, mp.ny, +1], // N-N repel
          [p.sx, p.sy, mp.sx, mp.sy, +1], // S-S repel
          [p.nx, p.ny, mp.sx, mp.sy, -1], // N-S attract
          [p.sx, p.sy, mp.nx, mp.ny, -1]  // S-N attract
        ];
        let fx = 0, fy = 0;
        let repel = 0, attract = 0;
        for (const [ax, ay, bx, by, sign] of pairs) {
          const dx = bx - ax, dy = by - ay;
          const d = Math.hypot(dx, dy);
          if (d < 190 && d > 1) {
            const mag = (34000 / Math.max(900, d * d)) * sign;
            fx += (dx / d) * mag;
            fy += (dy / d) * mag;
            if (sign > 0 && d < 110) repel += 1 / d;
            if (sign < 0 && d < 110) attract += 1 / d;
          }
        }
        it.vx = (it.vx + fx * dt) * Math.pow(0.06, dt);
        it.vy = (it.vy + fy * dt) * Math.pow(0.06, dt);
        it.x = Math.max(it.w / 2 + 12, Math.min(W - it.w / 2 - 12, it.x + it.vx * dt));
        it.y = Math.max(it.h / 2 + 12, Math.min(H - it.h / 2 - 12, it.y + it.vy * dt));
        // Prevent overlapping big magnet box
        const ox = (magnet.w + it.w) / 2 + 4 - Math.abs(it.x - magnet.x);
        const oy = (magnet.h + it.h) / 2 + 4 - Math.abs(it.y - magnet.y);
        if (ox > 0 && oy > 0) {
          if (ox < oy) it.x += it.x >= magnet.x ? ox : -ox;
          else it.y += it.y >= magnet.y ? oy : -oy;
          it.vx *= 0.2; it.vy *= 0.2;
        }
        if (repel > attract * 1.25 && repel > 0.011) addTag(it.x, it.y - 24, '同极相斥！推开啦！', '#d1495b');
        else if (attract > repel * 1.25 && attract > 0.012) addTag(it.x, it.y - 24, '异极相吸！吸在一起啦！', '#1d578c');
      }
    }
  }

  function collideRoundedWall(ball, rx, ry, rw, rh, radius) {
    const cr = Math.min(10, rw * 0.45, rh * 0.45);
    const ix = rx + cr, iy = ry + cr, iw = Math.max(0, rw - cr * 2), ih = Math.max(0, rh - cr * 2);
    const cx = Math.max(ix, Math.min(ball.x, ix + iw));
    const cy = Math.max(iy, Math.min(ball.y, iy + ih));
    let ddx = ball.x - cx, ddy = ball.y - cy;
    let d = Math.hypot(ddx, ddy);
    const limit = radius + cr;
    if (d >= limit) return false;
    if (d < 0.001) {
      // Center is inside the inner rectangle: push out along the shallowest side.
      const left = ball.x - rx, right = rx + rw - ball.x, top = ball.y - ry, bot = ry + rh - ball.y;
      const m = Math.min(left, right, top, bot);
      if (m === left) { ddx = -1; ddy = 0; }
      else if (m === right) { ddx = 1; ddy = 0; }
      else if (m === top) { ddx = 0; ddy = -1; }
      else { ddx = 0; ddy = 1; }
      d = 1;
      ball.x = cx + ddx * (limit + 0.2);
      ball.y = cy + ddy * (limit + 0.2);
    } else {
      const push = limit - d;
      ball.x += (ddx / d) * push;
      ball.y += (ddy / d) * push;
    }
    const nx = ddx / d, ny = ddy / d;
    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      ball.vx -= vn * nx;
      ball.vy -= vn * ny;
    }
    return true;
  }

  function stepMaze(dt) {
    if (mazeWon) return;
    const lv = levels[levelIdx];
    const dx = mazeMag.x - mazeBall.x;
    const dy = mazeMag.y - mazeBall.y;
    const dist = Math.hypot(dx, dy);
    const range = Math.hypot(W, H) * 0.98;
    const hitR = Math.max(9.5, mazeBall.r - 2.5);
    if (dist > 1.2 && dist < range) {
      // 远距离也能明显拉动；靠近后目标速度随距离下降，跟手但不抖动。
      const targetSpeed = Math.min(680, 120 + dist * 7.4);
      const tvx = (dx / dist) * targetSpeed;
      const tvy = (dy / dist) * targetSpeed;
      const blend = 1 - Math.exp(-16 * dt);
      mazeBall.vx += (tvx - mazeBall.vx) * blend;
      mazeBall.vy += (tvy - mazeBall.vy) * blend;
    } else {
      mazeBall.vx *= Math.pow(0.02, dt);
      mazeBall.vy *= Math.pow(0.02, dt);
    }
    const sp = Math.hypot(mazeBall.vx, mazeBall.vy);
    if (sp > 760) {
      mazeBall.vx *= 760 / sp;
      mazeBall.vy *= 760 / sp;
    }
    mazeBall.x += mazeBall.vx * dt;
    mazeBall.y += mazeBall.vy * dt;

    const pad = 14;
    if (mazeBall.x < pad + hitR) { mazeBall.x = pad + hitR; if (mazeBall.vx < 0) mazeBall.vx = 0; }
    if (mazeBall.x > W - pad - hitR) { mazeBall.x = W - pad - hitR; if (mazeBall.vx > 0) mazeBall.vx = 0; }
    if (mazeBall.y < pad + hitR) { mazeBall.y = pad + hitR; if (mazeBall.vy < 0) mazeBall.vy = 0; }
    if (mazeBall.y > H - pad - hitR) { mazeBall.y = H - pad - hitR; if (mazeBall.vy > 0) mazeBall.vy = 0; }

    for (let pass = 0; pass < 2; pass++) {
      for (const w of lv.walls) {
        collideRoundedWall(mazeBall, w.x * W, w.y * H, w.w * W, w.h * H, hitR);
      }
    }

    // 贴墙时如果磁力方向沿着通道，补一点切向滑动，避免卡在直角墙角。
    if (dist > 8) {
      let touching = false;
      for (const w of lv.walls) {
        const rx = w.x * W, ry = w.y * H, rw = w.w * W, rh = w.h * H;
        const cx = Math.max(rx, Math.min(mazeBall.x, rx + rw));
        const cy = Math.max(ry, Math.min(mazeBall.y, ry + rh));
        if (Math.hypot(mazeBall.x - cx, mazeBall.y - cy) < hitR + 3.5) { touching = true; break; }
      }
      if (touching) {
        const tx = dx / dist, ty = dy / dist;
        const along = mazeBall.vx * tx + mazeBall.vy * ty;
        if (along < 90) {
          mazeBall.vx += tx * 220 * dt;
          mazeBall.vy += ty * 220 * dt;
        }
      }
    }

    const gx = lv.goal.x * W, gy = lv.goal.y * H;
    if (Math.hypot(mazeBall.x - gx, mazeBall.y - gy) < mazeBall.r + 22) {
      mazeWon = true;
      mazeNextBtn.hidden = false;
      showBanner('恭喜过关！磁力隔着木板带钢珠找到了星星！', 4000);
      updateTelemetry();
    }
  }

  function drawBarMagnet(m, isSmall) {
    ctx.save();
    ctx.translate(m.x, m.y);
    const hw = m.w / 2, hh = m.h / 2;
    ctx.shadowColor = 'rgba(18,47,80,0.16)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;

    const leftColor = m.flipped ? '#2e6f9e' : '#d1495b';
    const rightColor = m.flipped ? '#d1495b' : '#2e6f9e';
    const leftText = m.flipped ? 'S' : 'N';
    const rightText = m.flipped ? 'N' : 'S';

    ctx.fillStyle = leftColor;
    ctx.beginPath(); ctx.roundRect(-hw, -hh, hw, m.h, [8, 0, 0, 8]); ctx.fill();
    ctx.fillStyle = rightColor;
    ctx.beginPath(); ctx.roundRect(0, -hh, hw, m.h, [0, 8, 8, 0]); ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = isSmall ? 1.8 : 2.2;
    ctx.beginPath(); ctx.roundRect(-hw, -hh, m.w, m.h, 8); ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = (isSmall ? '800 13px' : '800 17px') + ' ui-rounded, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(leftText, -hw / 2, 1);
    ctx.fillText(rightText, hw / 2, 1);
    ctx.restore();
  }

  function drawFieldAndCompasses() {
    const p = polesOf(magnet);
    // Subtle dipole loops
    ctx.save();
    ctx.strokeStyle = 'rgba(46, 111, 158, 0.16)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 6]);
    for (const h of [54, 102, 156]) {
      ctx.beginPath();
      ctx.moveTo(p.nx, p.ny);
      ctx.bezierCurveTo(p.nx, p.ny - h, p.sx, p.sy - h, p.sx, p.sy);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.nx, p.ny);
      ctx.bezierCurveTo(p.nx, p.ny + h, p.sx, p.sy + h, p.sx, p.sy);
      ctx.stroke();
    }
    ctx.restore();

    // Mini compass needle grid
    const stepX = 56, stepY = 52;
    for (let y = 32; y < H - 20; y += stepY) {
      for (let x = 34; x < W - 20; x += stepX) {
        if (Math.abs(x - magnet.x) < magnet.w / 2 + 24 && Math.abs(y - magnet.y) < magnet.h / 2 + 22) continue;
        const f = fieldAt(x, y);
        const ang = Math.atan2(f.by, f.bx);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.fillStyle = 'rgba(209, 73, 91, 0.62)';
        ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(0, -3.2); ctx.lineTo(0, 3.2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(46, 111, 158, 0.45)';
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(0, -3.2); ctx.lineTo(0, 3.2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawBenchItem(it) {
    if (it.kind === 'magnet') {
      drawBarMagnet(it, true);
      ctx.fillStyle = '#48617a';
      ctx.font = '700 11px ui-rounded, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.name, it.x, it.y + it.h / 2 + 14);
      return;
    }
    ctx.save();
    ctx.translate(it.x, it.y);
    if (it.id === 'clip') {
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.roundRect(-12, -7, 24, 14, 7); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-7, -3.5, 16, 7, 3.5); ctx.stroke();
    } else if (it.id === 'nail') {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-16, -2.5, 28, 5);
      ctx.fillRect(-18, -7, 5, 14);
      ctx.beginPath(); ctx.moveTo(12, -2.5); ctx.lineTo(19, 0); ctx.lineTo(12, 2.5); ctx.fill();
    } else if (it.id === 'steel') {
      const g = ctx.createRadialGradient(-4, -4, 2, 0, 0, it.r);
      g.addColorStop(0, '#e2e8f0'); g.addColorStop(0.6, '#94a3b8'); g.addColorStop(1, '#475569');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, it.r, 0, Math.PI * 2); ctx.fill();
    } else if (it.id === 'wood') {
      ctx.fillStyle = '#d4a373'; ctx.strokeStyle = '#9c6644'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-17, -13, 34, 26, 5); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(156,102,68,0.4)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(12, -4); ctx.moveTo(-10, 5); ctx.lineTo(10, 5); ctx.stroke();
    } else if (it.id === 'plastic') {
      ctx.fillStyle = '#6ad296'; ctx.strokeStyle = '#2c8a56'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-17, -11, 34, 22, 5); ctx.fill(); ctx.stroke();
      ctx.fillRect(-11, -15, 8, 5); ctx.fillRect(3, -15, 8, 5);
    } else if (it.id === 'copper') {
      ctx.strokeStyle = '#c97a2b'; ctx.fillStyle = '#e8a855'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-9, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbf8f3'; ctx.beginPath(); ctx.arc(-9, 0, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(17, 0); ctx.moveTo(11, 0); ctx.lineTo(11, 6); ctx.moveTo(16, 0); ctx.lineTo(16, 5); ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#48617a';
    ctx.font = '700 11px ui-rounded, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(it.name, it.x, it.y + it.r + 14);
  }

  function drawBench() {
    ctx.fillStyle = '#fbf8f3';
    ctx.fillRect(0, 0, W, H);
    if (showField) drawFieldAndCompasses();
    for (const it of items) drawBenchItem(it);
    drawBarMagnet(magnet, false);

    for (const t of floatTags) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, t.life);
      ctx.font = '700 13px ui-rounded, "PingFang SC", sans-serif';
      const tw = ctx.measureText(t.text).width + 20;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(t.x - tw / 2, t.y - 14, tw, 26, 13); ctx.fill(); ctx.stroke();
      ctx.fillStyle = t.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.text, t.x, t.y - 1);
      ctx.restore();
    }
  }

  function drawStar(cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#ffcb47';
    ctx.strokeStyle = '#c97a16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawMaze() {
    const lv = levels[levelIdx];
    ctx.fillStyle = '#f6f2ea';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#d9cbb7';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);

    // Walls
    for (const w of lv.walls) {
      ctx.fillStyle = '#c89b6d';
      ctx.strokeStyle = '#8c5e35';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(w.x * W, w.y * H, w.w * W, w.h * H, 8);
      ctx.fill(); ctx.stroke();
    }

    // Goal star
    const gx = lv.goal.x * W, gy = lv.goal.y * H;
    ctx.fillStyle = 'rgba(255, 203, 71, 0.22)';
    ctx.beginPath(); ctx.arc(gx, gy, 26, 0, Math.PI * 2); ctx.fill();
    drawStar(gx, gy, 17);

    // Magnetic pull line
    const d = Math.hypot(mazeMag.x - mazeBall.x, mazeMag.y - mazeBall.y);
    if (d < 190) {
      ctx.strokeStyle = 'rgba(209, 73, 91, ' + (0.45 * (1 - d / 190)) + ')';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(mazeMag.x, mazeMag.y); ctx.lineTo(mazeBall.x, mazeBall.y); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Steel ball
    const g = ctx.createRadialGradient(mazeBall.x - 4, mazeBall.y - 4, 2, mazeBall.x, mazeBall.y, mazeBall.r);
    g.addColorStop(0, '#f1f5f9'); g.addColorStop(0.55, '#94a3b8'); g.addColorStop(1, '#334155');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(mazeBall.x, mazeBall.y, mazeBall.r, 0, Math.PI * 2); ctx.fill();

    // Magnet handle
    ctx.save();
    ctx.translate(mazeMag.x, mazeMag.y);
    ctx.fillStyle = 'rgba(209,73,91,0.16)';
    ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d1495b';
    ctx.beginPath(); ctx.arc(0, 0, 17, Math.PI / 2, -Math.PI / 2); ctx.fill();
    ctx.fillStyle = '#2e6f9e';
    ctx.beginPath(); ctx.arc(0, 0, 17, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '800 11px ui-rounded, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('N', -7, 0.5); ctx.fillText('S', 7, 0.5);
    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.032, (now - lastT) / 1000);
    lastT = now;
    if (active) {
      if (mode === 'bench') { stepBench(dt); drawBench(); }
      else { stepMaze(dt); drawMaze(); }
    }
    requestAnimationFrame(loop);
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === 'bench') initBench();
    else initMaze(levelIdx);
  }

  initBench();
  requestAnimationFrame(loop);

  return {
    resize,
    setActive(v) { active = v; if (v) resize(); },
    setMode,
    getMode: () => mode
  };
};
