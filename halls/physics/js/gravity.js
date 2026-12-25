window.createGravityModule = function(opts) {
  const { canvas, planetsEl, vacuumEl, dropBtn, resetBtn, hoopResetBtn,
          controlsDrop, controlsHoop, scoreEl, streakEl, hoopHintEl,
          bannerEl, telemetryEl, onModeChange } = opts;
  const ctx = canvas.getContext('2d');
  const planets = window.PHYSICS_DATA.planets;

  let mode = 'drop'; // 'drop' | 'hoop'
  let planet = planets[0];
  let vacuum = false;
  let W = 640, H = 420;
  let active = true;
  let lastT = performance.now();
  let bannerTimer = 0;

  // --- DROP EXPERIMENT STATE ---
  const dropTemplates = [
    { id: 'iron',    name: '铁球', mass: 5.0,  drag: 0.04, r: 18, bounce: 0.18, xFrac: 0.20 },
    { id: 'apple',   name: '苹果', mass: 0.22, drag: 0.12, r: 16, bounce: 0.25, xFrac: 0.40 },
    { id: 'feather', name: '羽毛', mass: 0.02, drag: 1.45, r: 17, bounce: 0.05, xFrac: 0.60 },
    { id: 'ball',    name: '篮球', mass: 0.62, drag: 0.20, r: 21, bounce: 0.72, xFrac: 0.80 }
  ];
  let bodies = [];
  let dropRunning = false;
  let dropClock = 0;
  let dragBody = null;
  let vacBannerShown = false;

  // --- HOOP GAME STATE ---
  let score = 0, streak = 0;
  let hoopBall = { x: 110, y: 280, vx: 0, vy: 0, r: 18, flying: false, scored: false, trail: [] };
  let aiming = false, aimPt = { x: 110, y: 280 };
  let particles = [];
  let netSwing = 0;

  function showBanner(msg, ms = 3200) {
    bannerEl.textContent = msg;
    bannerEl.hidden = false;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => { bannerEl.hidden = true; }, ms);
  }

  function groundY() { return H - 54; }
  function topBarY() { return 66; }

  function initDrop() {
    dropRunning = false;
    dropClock = 0;
    vacBannerShown = false;
    bannerEl.hidden = true;
    bodies = dropTemplates.map(t => ({
      ...t,
      x: W * t.xFrac,
      y: topBarY() + 26 - t.r,
      vx: 0, vy: 0,
      landed: false,
      landTime: null,
      trail: [],
      phase: Math.random() * Math.PI * 2
    }));
    updateTelemetry();
  }

  function resetHoopBall() {
    hoopBall = {
      x: Math.max(85, W * 0.16),
      y: groundY() - 95,
      vx: 0, vy: 0, r: 18,
      flying: false, scored: false, trail: []
    };
    aiming = false;
    updateTelemetry();
  }

  const MAX_PULL = 132;
  const RIM_TIP = 4.5;

  function hoopGeom() {
    const rimY = Math.max(108, H * 0.34);
    const boardX = W - Math.max(56, W * 0.095);
    const rimW = Math.max(108, Math.min(132, W * 0.17));
    return {
      boardX,
      boardTop: rimY - 62,
      boardBot: rimY + 34,
      rimL: boardX - rimW - 6,
      rimR: boardX - 6,
      rimY,
      rimW
    };
  }

  function launchVelocity(dx, dy, pull) {
    const power = Math.max(0, Math.min(1, pull / MAX_PULL));
    const speed = hoopLaunchSpeed(power);
    return { vx: (dx / pull) * speed, vy: (dy / pull) * speed, power, speed };
  }

  function simulateLandingX(speed, angDeg, gPx) {
    const G = hoopGeom();
    const a = angDeg * Math.PI / 180;
    let x = hoopBall.x, y = hoopBall.y;
    let vx = speed * Math.cos(a), vy = -speed * Math.sin(a);
    const dt = 1 / 180;
    for (let i = 0; i < 2400; i++) {
      const prevY = y;
      vy += gPx * dt;
      x += vx * dt;
      y += vy * dt;
      if (prevY <= G.rimY && y > G.rimY && vy > 0) return x;
      if (y > groundY() + 8 && vy > 0) return null;
      if (x > W + 36 || x < -40) return null;
    }
    return null;
  }

  function angleWindow(speed, gPx) {
    const G = hoopGeom();
    let best = 0, run = 0;
    let prev = false;
    for (let ang = 16; ang <= 82; ang += 1) {
      const x = simulateLandingX(speed, ang, gPx);
      const hit = x != null && x >= G.rimL + 6 && x <= G.rimR - 6;
      if (hit) {
        run = prev ? run + 1 : 1;
        if (run > best) best = run;
      } else run = 0;
      prev = hit;
    }
    return best;
  }

  let bandCache = { key: '', lo: 420, hi: 560 };
  function comfortableBand() {
    const key = [W.toFixed(0), H.toFixed(0), planet.id, hoopBall.x.toFixed(0), hoopBall.y.toFixed(0)].join('|');
    if (bandCache.key === key) return bandCache;
    const gPx = planet.g * 42;
    let lo = null, hi = null;
    if (gPx <= 0) {
      lo = 260; hi = 520;
    } else {
      for (let sp = 70; sp <= 1900; sp += 5) {
        if (angleWindow(sp, gPx) >= 12) {
          if (lo == null) lo = sp;
          hi = sp;
        }
      }
      if (lo == null) {
        for (let sp = 70; sp <= 1900; sp += 5) {
          if (angleWindow(sp, gPx) >= 6) {
            if (lo == null) lo = sp;
            hi = sp;
          }
        }
      }
      if (lo == null) { lo = 360; hi = 520; }
    }
    bandCache = { key, lo, hi };
    return bandCache;
  }

  function hoopLaunchSpeed(power) {
    const p = Math.max(0, Math.min(1, power));
    if (planet.g === 0) return 220 + p * 480;
    const { lo, hi } = comfortableBand();
    // 木星更沉：舒适进球段落在更满的拉力上，但仍落在 75%–85% 能稳稳投进的范围。
    const pLo = planet.id === 'jupiter' ? 0.62 : 0.54;
    const pHi = planet.id === 'jupiter' ? 0.86 : 0.84;
    let speed;
    if (p <= pLo) {
      const t = pLo <= 0 ? 1 : p / pLo;
      speed = lo * (0.42 + 0.58 * t);
    } else if (p <= pHi) {
      speed = lo + (hi - lo) * ((p - pLo) / (pHi - pLo));
    } else {
      speed = hi + Math.max(70, (hi - lo) * 1.35) * ((p - pHi) / (1 - pHi));
    }
    return speed;
  }

  // Build planet pills
  function renderPlanets() {
    planetsEl.innerHTML = '';
    planets.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill-btn' + (p.id === planet.id ? ' on' : '');
      b.textContent = p.name;
      b.onclick = () => {
        planet = p;
        renderPlanets();
        if (mode === 'drop') initDrop();
        else {
          resetHoopBall();
          hoopHintEl.textContent = planet.tip;
        }
        updateTelemetry();
      };
      planetsEl.appendChild(b);
    });
  }

  function setMode(m) {
    mode = m;
    controlsDrop.hidden = m !== 'drop';
    controlsHoop.hidden = m !== 'hoop';
    renderPlanets();
    bannerEl.hidden = true;
    if (m === 'drop') initDrop();
    else {
      resetHoopBall();
      hoopHintEl.textContent = planet.tip;
    }
    onModeChange && onModeChange(m);
  }

  function updateTelemetry() {
    if (mode === 'drop') {
      const items = bodies.map(b => {
        const tStr = b.landTime !== null ? b.landTime.toFixed(2) + ' 秒' : (dropRunning ? dropClock.toFixed(2) + ' 秒' : '待松手');
        return '<div class="live-item">' + b.name + '<b>' + tStr + '</b></div>';
      }).join('');
      telemetryEl.innerHTML =
        '<div class="live-title">当前星球：' + planet.name + '（' + planet.label + '）· ' + (vacuum ? '真空舱' : '有空气') + '</div>' +
        '<div class="live-grid">' + items + '</div>';
    } else {
      telemetryEl.innerHTML =
        '<div class="live-title">当前星球：' + planet.name + '（' + planet.label + '）</div>' +
        '<div>' + planet.tip + '</div>';
    }
  }

  function startDrop() {
    if (dropRunning && bodies.every(b => b.landed)) initDrop();
    dropRunning = true;
    dropClock = 0;
    vacBannerShown = false;
    bodies.forEach(b => {
      b.landed = false;
      b.landTime = null;
      b.trail = [];
      if (planet.g === 0) {
        b.vx = (Math.random() - 0.5) * 32;
        b.vy = (Math.random() - 0.5) * 26;
      } else {
        b.vx = 0; b.vy = 0;
      }
    });
    if (planet.g === 0) showBanner('太空失重啦！物体轻轻漂浮在空中，可以戳戳它们！');
    updateTelemetry();
  }

  // Pointer handling
  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  canvas.addEventListener('pointerdown', e => {
    const pt = getPt(e);
    canvas.setPointerCapture(e.pointerId);
    if (mode === 'drop') {
      for (const b of bodies) {
        if (Math.hypot(pt.x - b.x, pt.y - b.y) <= b.r + 16) {
          if (planet.g === 0 && dropRunning) {
            b.vx = (Math.random() - 0.5) * 110;
            b.vy = (Math.random() - 0.5) * 110;
          } else if (!dropRunning) {
            dragBody = b;
          }
          return;
        }
      }
    } else if (mode === 'hoop' && !hoopBall.flying) {
      if (Math.hypot(pt.x - hoopBall.x, pt.y - hoopBall.y) <= 75) {
        aiming = true;
        aimPt = pt;
      }
    }
  });

  canvas.addEventListener('pointermove', e => {
    const pt = getPt(e);
    if (mode === 'drop' && dragBody) {
      dragBody.y = Math.max(topBarY() + dragBody.r + 4, Math.min(groundY() - dragBody.r - 10, pt.y));
    } else if (mode === 'hoop' && aiming) {
      aimPt = pt;
    }
  });

  canvas.addEventListener('pointerup', () => {
    if (dragBody) dragBody = null;
    if (mode === 'hoop' && aiming) {
      aiming = false;
      const dx = hoopBall.x - aimPt.x;
      const dy = hoopBall.y - aimPt.y;
      const pull = Math.hypot(dx, dy);
      if (pull > 12) {
        const shot = launchVelocity(dx, dy, pull);
        hoopBall.vx = shot.vx;
        hoopBall.vy = shot.vy;
        hoopBall.flying = true;
        hoopBall.scored = false;
        hoopBall.trail = [];
      }
    }
  });

  vacuumEl.addEventListener('change', () => {
    vacuum = vacuumEl.checked;
    initDrop();
  });
  dropBtn.addEventListener('click', startDrop);
  resetBtn.addEventListener('click', initDrop);
  hoopResetBtn.addEventListener('click', resetHoopBall);

  // Physics step
  function step(dt) {
    const pxPerMeter = 42;
    const gPx = planet.g * pxPerMeter;
    const gy = groundY();

    if (mode === 'drop' && dropRunning) {
      dropClock += dt;
      let allLanded = true;
      for (const b of bodies) {
        if (planet.g === 0) {
          allLanded = false;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.x < b.r + 16 || b.x > W - b.r - 16) { b.vx *= -0.9; b.x = Math.max(b.r + 16, Math.min(W - b.r - 16, b.x)); }
          if (b.y < topBarY() + b.r || b.y > gy - b.r) { b.vy *= -0.9; b.y = Math.max(topBarY() + b.r, Math.min(gy - b.r, b.y)); }
          continue;
        }
        if (b.landed) continue;
        const vM = b.vy / pxPerMeter;
        const dragAcc = vacuum ? 0 : (b.drag * vM * Math.abs(vM)) / b.mass;
        const aM = Math.max(0.05, planet.g - dragAcc);
        b.vy += aM * pxPerMeter * dt;
        b.y += b.vy * dt;
        if (!vacuum && b.id === 'feather') {
          b.phase += dt * 4.5;
          b.x = W * b.xFrac + Math.sin(b.phase) * 14;
        }
        if (b.trail.length === 0 || Math.hypot(b.x - b.trail[b.trail.length - 1].x, b.y - b.trail[b.trail.length - 1].y) > 10) {
          b.trail.push({ x: b.x, y: b.y });
        }
        if (b.y >= gy - b.r) {
          b.y = gy - b.r;
          if (b.landTime === null) b.landTime = dropClock;
          if (Math.abs(b.vy) > 55 && b.bounce > 0.2) {
            b.vy = -b.vy * b.bounce;
          } else {
            b.vy = 0;
            b.landed = true;
          }
        }
        if (!b.landed) allLanded = false;
      }
      if (vacuum && planet.g > 0 && !vacBannerShown && bodies.every(b => b.landTime !== null)) {
        vacBannerShown = true;
        showBanner('太神奇啦！真空里没有空气阻力，铁球和羽毛同时落地！', 4500);
      }
      updateTelemetry();
    }

    if (mode === 'hoop') {
      netSwing *= Math.pow(0.08, dt);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      if (hoopBall.flying) {
        const prevY = hoopBall.y;
        hoopBall.vy += gPx * dt;
        hoopBall.x += hoopBall.vx * dt;
        hoopBall.y += hoopBall.vy * dt;
        if (hoopBall.trail.length === 0 || Math.hypot(hoopBall.x - hoopBall.trail[hoopBall.trail.length - 1].x, hoopBall.y - hoopBall.trail[hoopBall.trail.length - 1].y) > 9) {
          hoopBall.trail.push({ x: hoopBall.x, y: hoopBall.y });
          if (hoopBall.trail.length > 42) hoopBall.trail.shift();
        }
        const hg = hoopGeom();
        // Backboard collision: soft rebound that drops back toward the hoop
        if (hoopBall.x + hoopBall.r > hg.boardX && hoopBall.x - hoopBall.r < hg.boardX + 12 &&
            hoopBall.y > hg.boardTop && hoopBall.y < hg.boardBot && hoopBall.vx > 0) {
          hoopBall.x = hg.boardX - hoopBall.r;
          hoopBall.vx = -Math.abs(hoopBall.vx) * 0.38;
          if (hoopBall.vy < 40) hoopBall.vy = Math.max(hoopBall.vy * 0.35, 30);
        }
        // Rim endpoints: small tips, gentle bounce biased into the hoop
        const rimCenter = (hg.rimL + hg.rimR) / 2;
        for (const rx of [hg.rimL, hg.rimR]) {
          const dx = hoopBall.x - rx, dy = hoopBall.y - hg.rimY;
          const d = Math.hypot(dx, dy);
          const hitR = hoopBall.r + RIM_TIP;
          if (d < hitR && d > 0.1) {
            const nx = dx / d, ny = dy / d;
            hoopBall.x = rx + nx * (hitR + 0.4);
            hoopBall.y = hg.rimY + ny * (hitR + 0.4);
            const vn = hoopBall.vx * nx + hoopBall.vy * ny;
            if (vn < 0) {
              const rest = 0.28;
              hoopBall.vx -= (1 + rest) * vn * nx;
              hoopBall.vy -= (1 + rest) * vn * ny;
            }
            hoopBall.vx += (rimCenter - hoopBall.x) * 1.8;
            if (hoopBall.y < hg.rimY + 8) hoopBall.vy += 26;
          }
        }
        // Score check: downward crossing through the rim opening, including fast frames
        const crossedDown = hoopBall.vy > 0 && ((prevY <= hg.rimY && hoopBall.y > hg.rimY) || (prevY < hg.rimY + 2 && hoopBall.y >= hg.rimY - 1 && prevY < hoopBall.y));
        const crossedSpace = planet.g === 0 && ((prevY - hg.rimY) * (hoopBall.y - hg.rimY) <= 0) && prevY !== hoopBall.y;
        const insideMouth = hoopBall.x > hg.rimL + 1 && hoopBall.x < hg.rimR - 1;
        if (!hoopBall.scored && insideMouth && (crossedDown || crossedSpace)) {
          hoopBall.scored = true;
          score++; streak++;
          scoreEl.textContent = String(score);
          streakEl.textContent = String(streak);
          netSwing = 12;
          showBanner('漂亮！在' + planet.name + '上空心入网！', 2200);
          for (let i = 0; i < 20; i++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 70 + Math.random() * 140;
            particles.push({
              x: (hg.rimL + hg.rimR) / 2, y: hg.rimY + 12,
              vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
              color: ['#ff8a80', '#ffd166', '#6ad296', '#74c0fc'][i % 4],
              life: 0.9 + Math.random() * 0.4
            });
          }
        }
        // Ground & wall bounds
        if (hoopBall.y >= gy - hoopBall.r) {
          hoopBall.y = gy - hoopBall.r;
          hoopBall.vy = -hoopBall.vy * 0.56;
          hoopBall.vx *= 0.82;
          if (Math.abs(hoopBall.vy) < 30 && Math.abs(hoopBall.vx) < 25) {
            if (!hoopBall.scored) { streak = 0; streakEl.textContent = '0'; }
            setTimeout(resetHoopBall, 450);
            hoopBall.flying = false;
          }
        }
        if (hoopBall.x > W + 40 || hoopBall.x < -40 || hoopBall.y < -80) {
          if (!hoopBall.scored) { streak = 0; streakEl.textContent = '0'; }
          resetHoopBall();
        }
        if (planet.g === 0 && hoopBall.flying && Math.hypot(hoopBall.vx, hoopBall.vy) < 8) {
          resetHoopBall();
        }
      }
    }
  }

  // v5 绘本星球背景：地平线按图片高度的 87.5% 绘制，运行时对齐 groundY()
  const bgImgs = {};
  const bgReady = {};
  ['earth', 'moon', 'mars', 'jupiter', 'space'].forEach(id => {
    const im = new Image();
    im.onload = () => { bgReady[id] = true; };
    im.src = 'images/gravity-' + id + '.webp';
    bgImgs[id] = im;
  });
  const BG_HORIZON = 0.875;

  function drawStoryBackdrop() {
    const img = bgImgs[planet.id];
    if (!img || !bgReady[planet.id] || !img.naturalWidth) return false;
    const gy = groundY();
    const iw = img.naturalWidth, ih = img.naturalHeight;
    // 等比缩放：同时覆盖宽度、地平线以上与以下区域
    const k = Math.max(W / iw, gy / (ih * BG_HORIZON), (H - gy) / (ih * (1 - BG_HORIZON)));
    const dw = iw * k, dh = ih * k;
    const dx = (W - dw) / 2;
    const dy = gy - dh * BG_HORIZON;
    ctx.drawImage(img, dx, dy, dw, dh);
    return true;
  }

  // Drawing helpers
  function drawBackground() {
    const drewStory = drawStoryBackdrop();
    if (!drewStory) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, planet.skyTop);
    grad.addColorStop(1, planet.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (planet.dark) {
      ctx.fillStyle = 'rgba(255,250,230,0.65)';
      for (let i = 0; i < 32; i++) {
        const sx = (i * 197 + 43) % W;
        const sy = (i * 131 + 29) % (groundY() - 20);
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) * 0.7 + 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const gy = groundY();
    ctx.fillStyle = planet.ground;
    ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = planet.groundLine;
    ctx.fillRect(0, gy, W, 4);

    if (planet.id === 'moon') {
      ctx.fillStyle = 'rgba(90,100,118,0.28)';
      for (const [cx, rx] of [[0.18, 28], [0.52, 36], [0.82, 22]]) {
        ctx.beginPath(); ctx.ellipse(W * cx, gy + 26, rx, 9, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    }

    // Planet gravity watermark badge
    ctx.fillStyle = planet.dark ? 'rgba(255,255,255,0.14)' : 'rgba(18,47,80,0.08)';
    ctx.beginPath(); ctx.roundRect(14, 12, 146, 30, 15); ctx.fill();
    ctx.fillStyle = planet.dark ? '#eef6ff' : '#122f50';
    ctx.font = '700 13px ui-rounded, "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(planet.name + ' · ' + planet.label, 26, 31);
  }

  function drawDropObject(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    if (b.id === 'iron') {
      const g = ctx.createRadialGradient(-6, -6, 2, 0, 0, b.r);
      g.addColorStop(0, '#94a3b8');
      g.addColorStop(0.55, '#475569');
      g.addColorStop(1, '#1e293b');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
    } else if (b.id === 'apple') {
      ctx.fillStyle = '#e04f5f';
      ctx.beginPath(); ctx.arc(0, 2, b.r - 1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,220,0.45)';
      ctx.beginPath(); ctx.ellipse(-5, -3, 3.5, 5.5, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(2, -19, 6, -20); ctx.stroke();
      ctx.fillStyle = '#48a868';
      ctx.beginPath(); ctx.ellipse(7, -15, 6, 3.5, -0.4, 0, Math.PI * 2); ctx.fill();
    } else if (b.id === 'feather') {
      ctx.rotate(Math.sin(b.phase) * 0.25);
      ctx.fillStyle = '#fff9ec';
      ctx.strokeStyle = '#d6b47c';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 8.5, -0.18, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-21, 3); ctx.lineTo(20, -3); ctx.stroke();
    } else if (b.id === 'ball') {
      const g = ctx.createRadialGradient(-6, -6, 3, 0, 0, b.r);
      g.addColorStop(0, '#ffb266');
      g.addColorStop(1, '#d96b27');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6c3412'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-b.r, 0); ctx.lineTo(b.r, 0); ctx.moveTo(0, -b.r); ctx.lineTo(0, b.r); ctx.stroke();
    }
    ctx.restore();

    // Name tag below ground
    ctx.fillStyle = planet.id === 'space' ? '#f1f5f9' : '#122f50';
    ctx.font = '700 13px ui-rounded, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.name, b.x, groundY() + 26);
    if (b.landTime !== null) {
      ctx.fillStyle = planet.id === 'space' ? '#ffda78' : '#8c3b19';
      ctx.font = '700 12px ui-rounded, "PingFang SC", sans-serif';
      ctx.fillText(b.landTime.toFixed(2) + 's', b.x, groundY() + 43);
    }
  }

  function drawDropMode() {
    if (vacuum) {
      ctx.save();
      ctx.strokeStyle = planet.dark ? 'rgba(150,220,255,0.5)' : 'rgba(56,132,196,0.45)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 6]);
      ctx.strokeRect(18, 48, W - 36, groundY() - 50);
      ctx.restore();
      ctx.fillStyle = planet.dark ? '#a5e3ff' : '#1f5f99';
      ctx.font = '700 12px ui-rounded, "PingFang SC", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('真空玻璃舱 · 无空气阻力', W - 26, 31);
    }
    // Release rail
    ctx.strokeStyle = planet.dark ? 'rgba(255,255,255,0.28)' : 'rgba(18,47,80,0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(W * 0.12, topBarY()); ctx.lineTo(W * 0.88, topBarY()); ctx.stroke();

    for (const b of bodies) {
      if (b.trail.length > 1) {
        ctx.strokeStyle = planet.dark ? 'rgba(255,220,140,0.35)' : 'rgba(18,47,80,0.18)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        b.trail.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.stroke();
        ctx.setLineDash([]);
      }
      drawDropObject(b);
    }
  }

  function drawHoopMode() {
    const hg = hoopGeom();
    const gy = groundY();

    // Pole & backboard
    ctx.fillStyle = '#64748b';
    ctx.fillRect(hg.boardX + 10, hg.boardTop + 30, 10, gy - (hg.boardTop + 30));
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(hg.boardX, hg.boardTop, 12, hg.boardBot - hg.boardTop, 4); ctx.fill(); ctx.stroke();

    // Net
    ctx.strokeStyle = planet.dark ? 'rgba(255,255,255,0.68)' : 'rgba(71,85,105,0.55)';
    ctx.lineWidth = 2;
    const netBot = hg.rimY + 46;
    for (let i = 0; i <= 4; i++) {
      const t = i / 4;
      const topX = hg.rimL + (hg.rimR - hg.rimL) * t;
      const botX = hg.rimL + 10 + (hg.rimR - hg.rimL - 20) * t + netSwing * (0.5 - t);
      ctx.beginPath(); ctx.moveTo(topX, hg.rimY); ctx.lineTo(botX, netBot); ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(hg.rimL + 5, hg.rimY + 22); ctx.lineTo(hg.rimR - 5 + netSwing * 0.4, hg.rimY + 22);
    ctx.moveTo(hg.rimL + 10, netBot); ctx.lineTo(hg.rimR - 10 + netSwing * 0.6, netBot);
    ctx.stroke();

    // Rim
    ctx.strokeStyle = '#e0533c';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hg.rimL, hg.rimY); ctx.lineTo(hg.rimR, hg.rimY); ctx.stroke();

    // Launch pad
    ctx.fillStyle = planet.dark ? 'rgba(255,255,255,0.18)' : 'rgba(18,47,80,0.12)';
    ctx.beginPath(); ctx.ellipse(Math.max(85, W * 0.16), gy - 2, 34, 8, 0, 0, Math.PI * 2); ctx.fill();

    // Aim trajectory preview
    if (aiming && !hoopBall.flying) {
      const dx = hoopBall.x - aimPt.x, dy = hoopBall.y - aimPt.y;
      const pull = Math.hypot(dx, dy);
      if (pull > 14) {
        const shot = launchVelocity(dx, dy, pull);
        const gPx = planet.g * 42;
        ctx.strokeStyle = '#e0533c';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(hoopBall.x, hoopBall.y); ctx.lineTo(aimPt.x, aimPt.y); ctx.stroke();

        const hgAim = hoopGeom();
        let px = hoopBall.x, py = hoopBall.y, pvx = shot.vx, pvy = shot.vy;
        const pdt = 1 / 120;
        let drawn = 0;
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = planet.dark ? 'rgba(255,226,140,0.9)' : 'rgba(196,78,52,0.82)';
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let i = 0; i < 420; i++) {
          pvy += gPx * pdt;
          px += pvx * pdt;
          py += pvy * pdt;
          if (i % 3 === 0) ctx.lineTo(px, py);
          drawn++;
          const passedHoop = px >= hgAim.rimL - 8 && py > hgAim.rimY + 6 && pvy > 0;
          if (passedHoop || py > gy - 4 || px > W + 8 || px < -8 || py < -30) break;
        }
        ctx.stroke();
        ctx.restore();
        void drawn;
      }
    }

    // Ball trail
    if (hoopBall.trail.length > 1) {
      ctx.strokeStyle = planet.dark ? 'rgba(255,218,120,0.45)' : 'rgba(217,107,39,0.32)';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      hoopBall.trail.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Basketball
    drawDropObject({ id: 'ball', name: '', x: hoopBall.x, y: hoopBall.y, r: hoopBall.r, landTime: null });

    // Particles
    for (const p of particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    const dt = Math.min(0.032, (now - lastT) / 1000);
    lastT = now;
    if (active) {
      step(dt);
      drawBackground();
      if (mode === 'drop') drawDropMode();
      else drawHoopMode();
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
    if (mode === 'drop' && !dropRunning) initDrop();
    if (mode === 'hoop' && !hoopBall.flying) resetHoopBall();
  }

  renderPlanets();
  resize();
  initDrop();
  requestAnimationFrame(loop);

  return {
    resize,
    setActive(v) { active = v; if (v) resize(); },
    setMode,
    getMode: () => mode
  };
};
