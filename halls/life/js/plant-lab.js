/* 生命馆第一期：光合作用小工厂 + 种子旅行记模块 */
(function () {
  "use strict";

  // ====== 1. 光合作用小工厂 ======
  function initPhotosynthesis() {
    const root = document.getElementById("plant-photo");
    if (!root || !window.LIFE_P1) return;
    const P1 = window.LIFE_P1;

    root.innerHTML =
      '<div class="card p1-card">' +
        '<div class="p1-card-head">' +
          '<div><h2 class="section-title">光合作用小工厂</h2><p class="section-sub">拖动下面的滑块调节阳光、水分和二氧化碳，看看叶片里的叶绿体怎么制造养分并冒出氧气泡泡！</p></div>' +
          P1.audio.btn("p1-photo-intro", "听原理解说", "每一片绿叶都是一座神奇的太阳能小工厂！叶片里的叶绿体吸收阳光的能量，把根部送来的水和空气里的二氧化碳，合成植物生长需要的葡萄糖养分，同时咕嘟咕嘟放出我们呼吸离不开的氧气！") +
        '</div>' +
        '<div class="photo-layout">' +
          '<div class="photo-stage">' +
            '<canvas id="photo-canvas" width="660" height="360"></canvas>' +
            '<div class="photo-status" id="photo-status"></div>' +
          '</div>' +
          '<div class="photo-controls">' +
            '<div class="slider-box"><div class="sl-head"><label for="sl-sun">阳光亮度</label><b id="val-sun">80%</b></div><input type="range" id="sl-sun" min="0" max="100" value="80"></div>' +
            '<div class="slider-box"><div class="sl-head"><label for="sl-water">水分供给</label><b id="val-water">75%</b></div><input type="range" id="sl-water" min="0" max="100" value="75"></div>' +
            '<div class="slider-box"><div class="sl-head"><label for="sl-co2">二氧化碳 (CO₂)</label><b id="val-co2">70%</b></div><input type="range" id="sl-co2" min="0" max="100" value="70"></div>' +
            '<div class="photo-meter">' +
              '<div class="pm-row"><span>氧气产出 (O₂)</span><b id="out-o2">高</b></div>' +
              '<div class="pm-bar"><div id="bar-o2"></div></div>' +
              '<div class="pm-row"><span>葡萄糖养分</span><b id="out-glu">高</b></div>' +
              '<div class="pm-bar glu"><div id="bar-glu"></div></div>' +
            '</div>' +
            '<div class="photo-formula">阳光能量 + 水 + 二氧化碳 <b>→</b> 葡萄糖（养分）+ 氧气（O₂）</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const canvas = document.getElementById("photo-canvas");
    const ctx = canvas.getContext("2d");
    const slSun = document.getElementById("sl-sun");
    const slWater = document.getElementById("sl-water");
    const slCo2 = document.getElementById("sl-co2");
    const statusEl = document.getElementById("photo-status");

    const bubbles = [];
    const waterDrops = [];
    const co2Dots = [];
    const sugars = [];
    let tick = 0;

    function getState() {
      const sun = Number(slSun.value);
      const water = Number(slWater.value);
      const co2 = Number(slCo2.value);
      const rate = Math.round(Math.min(sun, water, co2) * 0.7 + ((sun + water + co2) / 3) * 0.3);
      const eff = (sun < 8 || water < 8 || co2 < 8) ? 0 : rate;
      return { sun: sun, water: water, co2: co2, eff: eff };
    }

    function updateReadout() {
      const s = getState();
      document.getElementById("val-sun").textContent = s.sun + "%";
      document.getElementById("val-water").textContent = s.water + "%";
      document.getElementById("val-co2").textContent = s.co2 + "%";
      document.getElementById("bar-o2").style.width = s.eff + "%";
      document.getElementById("bar-glu").style.width = s.eff + "%";
      const lvl = s.eff === 0 ? "停工" : s.eff < 35 ? "较慢" : s.eff < 70 ? "平稳" : "旺盛";
      document.getElementById("out-o2").textContent = lvl + " (" + s.eff + "%)";
      document.getElementById("out-glu").textContent = lvl + " (" + s.eff + "%)";

      if (s.sun < 8) statusEl.textContent = "天黑没有阳光啦！叶绿体失去能量，光合作用工厂暂停工作。";
      else if (s.water < 8) statusEl.textContent = "土壤太干缺水啦！叶片卷起、气孔关闭，工厂停工等待浇水。";
      else if (s.co2 < 8) statusEl.textContent = "缺少二氧化碳原料！叶绿体凑不齐原料，无法合成葡萄糖。";
      else if (s.eff < 45) statusEl.textContent = "小工厂正在慢速运转，可以试着把偏低的一项调高一点！";
      else statusEl.textContent = "光合作用小工厂全速运转！叶绿体咕嘟咕嘟冒出氧气泡泡，并源源不断制造葡萄糖！";
    }

    [slSun, slWater, slCo2].forEach(function (sl) { sl.addEventListener("input", updateReadout); });
    updateReadout();

    function loop() {
      requestAnimationFrame(loop);
      if (root.hidden || !document.getElementById("panel-plant").classList.contains("active")) return;
      tick++;
      const s = getState();
      const w = canvas.width, h = canvas.height;

      // Sky gradient shifts with sunlight
      const bright = 0.25 + (s.sun / 100) * 0.75;
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "rgb(" + Math.round(45 + 175 * bright) + "," + Math.round(70 + 168 * bright) + "," + Math.round(92 + 150 * bright) + ")");
      sky.addColorStop(0.75, "rgb(" + Math.round(180 + 60 * bright) + "," + Math.round(212 + 34 * bright) + "," + Math.round(195 + 40 * bright) + ")");
      sky.addColorStop(0.75, "#7d5d3b");
      sky.addColorStop(1, "#5c4125");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Sun & rays
      if (s.sun > 4) {
        const sr = 22 + s.sun * 0.22;
        ctx.save();
        ctx.fillStyle = "rgba(255, 214, 79, " + (0.25 + s.sun / 140) + ")";
        ctx.beginPath(); ctx.arc(82, 66, sr + 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffd038";
        ctx.beginPath(); ctx.arc(82, 66, sr, 0, Math.PI * 2); ctx.fill();
        // Rays to leaf
        ctx.strokeStyle = "rgba(255, 232, 128, " + (s.sun / 180) + ")";
        ctx.lineWidth = 4;
        for (let r = 0; r < 4; r++) {
          ctx.beginPath();
          ctx.moveTo(110 + r * 14, 82 + r * 8);
          ctx.lineTo(240 + r * 55, 145 + (r % 2) * 20);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Soil moisture tint
      if (s.water > 10) {
        ctx.fillStyle = "rgba(56, 138, 184, " + (s.water / 320) + ")";
        ctx.fillRect(0, h * 0.75, w, h * 0.25);
      }

      // Stem & roots
      ctx.strokeStyle = "#3a7a42";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(190, h * 0.77);
      ctx.quadraticCurveTo(198, 220, 240, 195);
      ctx.stroke();
      ctx.strokeStyle = "#b89668";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(190, h * 0.77); ctx.lineTo(155, h * 0.92);
      ctx.moveTo(190, h * 0.77); ctx.lineTo(195, h * 0.95);
      ctx.moveTo(190, h * 0.77); ctx.lineTo(232, h * 0.91);
      ctx.stroke();

      // Giant translucent leaf factory
      const leafGreen = s.water < 15 ? "#8b9e56" : "#2e854d";
      ctx.save();
      ctx.fillStyle = leafGreen;
      ctx.strokeStyle = "#144729";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(225, 198);
      ctx.bezierCurveTo(255, 96, 465, 94, 545, 178);
      ctx.bezierCurveTo(475, 258, 275, 260, 225, 198);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Central vein
      ctx.strokeStyle = "#8fd496";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(232, 196);
      ctx.quadraticCurveTo(375, 180, 520, 178);
      ctx.stroke();

      // Chloroplasts pulsing with efficiency
      const spots = [[310,160],[365,148],[425,156],[470,174],[335,208],[400,210],[455,202]];
      spots.forEach(function (pt, idx) {
        const pulse = s.eff > 0 ? Math.sin(tick * 0.08 + idx) * (s.eff / 40) : 0;
        ctx.fillStyle = s.eff > 0 ? "#69d96e" : "#4e7a56";
        ctx.beginPath();
        ctx.ellipse(pt[0], pt[1], 16 + pulse, 9 + pulse * 0.5, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#195c31";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
      ctx.restore();

      // Spawn water droplets rising up stem
      if (s.water > 10 && tick % Math.max(6, Math.round(32 - s.water * 0.24)) === 0) {
        waterDrops.push({ t: 0 });
      }
      for (let i = waterDrops.length - 1; i >= 0; i--) {
        waterDrops[i].t += 0.018;
        const t = waterDrops[i].t;
        if (t > 1) { waterDrops.splice(i, 1); continue; }
        const wx = 190 + t * 80;
        const wy = h * 0.88 - t * 140;
        ctx.fillStyle = "#4fb4e8";
        ctx.beginPath(); ctx.arc(wx, wy, 5, 0, Math.PI * 2); ctx.fill();
      }

      // Spawn CO2 entering from right
      if (s.co2 > 10 && tick % Math.max(7, Math.round(34 - s.co2 * 0.24)) === 0) {
        co2Dots.push({ x: w - 16, y: 150 + Math.random() * 90 });
      }
      for (let i = co2Dots.length - 1; i >= 0; i--) {
        co2Dots[i].x -= 1.8;
        if (co2Dots[i].x < 430) { co2Dots.splice(i, 1); continue; }
        ctx.fillStyle = "#6c7f85";
        ctx.beginPath(); ctx.arc(co2Dots[i].x, co2Dots[i].y, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 8px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("CO₂", co2Dots[i].x, co2Dots[i].y + 3);
      }

      // Spawn O2 bubbles & glucose when active
      if (s.eff > 5 && tick % Math.max(5, Math.round(36 - s.eff * 0.28)) === 0) {
        bubbles.push({ x: 295 + Math.random() * 190, y: 148 + Math.random() * 25, r: 8 + Math.random() * 5, vy: 0.9 + s.eff / 90 });
        if (Math.random() < 0.55) {
          sugars.push({ x: 320 + Math.random() * 140, y: 215, vx: -0.7 - Math.random() * 0.4, life: 1 });
        }
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.y -= b.vy;
        b.x += Math.sin(tick * 0.06 + i) * 0.4;
        if (b.y < 16) { bubbles.splice(i, 1); continue; }
        ctx.fillStyle = "rgba(182, 240, 255, 0.85)";
        ctx.strokeStyle = "#197e9c";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0f4759";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("O₂", b.x, b.y + 3);
      }
      for (let i = sugars.length - 1; i >= 0; i--) {
        const g = sugars[i];
        g.x += g.vx; g.y += 0.2; g.life -= 0.014;
        if (g.life <= 0) { sugars.splice(i, 1); continue; }
        ctx.fillStyle = "rgba(245, 184, 46, " + g.life + ")";
        ctx.beginPath(); ctx.arc(g.x, g.y, 6, 0, Math.PI * 2); ctx.fill();
      }

      // Labels
      ctx.fillStyle = "#142f29";
      ctx.font = "bold 13px -apple-system, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("叶绿体工厂", 345, 134);
      ctx.fillStyle = "#fff";
      ctx.fillText("根部吸水 ↑", 90, h - 18);
    }
    requestAnimationFrame(loop);
  }

  // ====== 2. 种子旅行记 ======
  const SEED_MODES = [
    {
      id: "dandelion", name: "蒲公英 · 乘风飞翔", btn: "吹一阵清风", audio: "p1-seed-dandelion",
      desc: "蒲公英每一粒瘦果顶端都撑着一顶绒毛「小降落伞」（冠毛），微风轻轻一吹，就能飘到几公里外的草地安家！"
    },
    {
      id: "coconut", name: "椰子 · 漂洋过海", btn: "推入海浪", audio: "p1-seed-coconut",
      desc: "椰子穿着防水又轻飘飘的纤维救生衣，里面还装着椰汁补给！掉进海里能随洋流漂流几千公里，冲上新海岛后立刻发芽！"
    },
    {
      id: "cocklebur", name: "苍耳 · 搭动物顺风车", btn: "小狗跑过来", audio: "p1-seed-cocklebur",
      desc: "苍耳果实浑身长满弯弯的小倒钩，只要毛茸茸的小狗或小狐狸擦身而过，就紧紧粘在毛上免费搭车去远方（魔术贴就是受它启发发明的哦）！"
    },
    {
      id: "balsam", name: "凤仙花 · 果荚弹射", btn: "轻碰成熟果荚", audio: "p1-seed-balsam",
      desc: "凤仙花又叫「急性子」！果实成熟后像绷紧的小弹簧，轻轻一碰就「啪」地卷曲炸开，把种子远远弹射到四面八方！"
    }
  ];

  function initSeedTravel() {
    const root = document.getElementById("plant-seed");
    if (!root || !window.LIFE_P1) return;
    const P1 = window.LIFE_P1;
    let modeIdx = 0;

    root.innerHTML =
      '<div class="card p1-card">' +
        '<div class="p1-card-head">' +
          '<div><h2 class="section-title">种子旅行记 · 4 种奇妙出发方式</h2><p class="section-sub">植物不会走路，却发明了风力、水流、搭顺风车和弹射器！选一个场景，点按钮或直接点击画布看看吧。</p></div>' +
          '<div class="pill-row" id="seed-tabs">' +
            SEED_MODES.map(function (m, i) {
              return '<button type="button" class="p1-pill' + (i === 0 ? " on" : "") + '" data-si="' + i + '">' + m.name + '</button>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="seed-stage">' +
          '<canvas id="seed-canvas" width="860" height="400"></canvas>' +
          '<div class="seed-bar">' +
            '<div class="seed-actions">' +
              '<button type="button" class="p1-btn primary" id="seed-trigger">吹一阵清风</button>' +
              '<button type="button" class="p1-btn ghost" id="seed-reset">重置场景</button>' +
              '<span id="seed-spk-slot"></span>' +
            '</div>' +
            '<p class="seed-desc" id="seed-desc"></p>' +
          '</div>' +
        '</div>' +
      '</div>';

    // ====== 绘本渲染公共工具 ======
    const W = 860, H = 400;

    function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
    function easeOutBack(t) {
      t = clamp(t, 0, 1);
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
    function seededRng(seed) {
      let a = seed >>> 0;
      return function () {
        a |= 0; a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function drawSunHalo(ctx, x, y, r, warmColor) {
      const g = ctx.createRadialGradient(x, y, r * 0.12, x, y, r * 3.4);
      g.addColorStop(0, "rgba(255, 253, 232, 0.98)");
      g.addColorStop(0.24, warmColor || "rgba(255, 236, 174, 0.65)");
      g.addColorStop(0.58, "rgba(255, 232, 170, 0.16)");
      g.addColorStop(1, "rgba(255, 232, 170, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, Math.PI * 2); ctx.fill();

      const core = ctx.createRadialGradient(x - r * 0.15, y - r * 0.15, 2, x, y, r);
      core.addColorStop(0, "#fffef6");
      core.addColorStop(0.75, "#fff1b8");
      core.addColorStop(1, "rgba(255, 232, 152, 0.85)");
      ctx.fillStyle = core;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }

    function drawCloud(ctx, x, y, scale, tintTop, tintBottom, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha == null ? 0.92 : alpha;

      const puffs = [
        [-42, 8, 22], [-18, -4, 30], [16, -8, 34], [46, 4, 24], [8, 12, 26]
      ];
      // Soft underside shadow
      ctx.fillStyle = tintBottom || "rgba(182, 206, 226, 0.55)";
      ctx.beginPath();
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        ctx.moveTo(p[0] + p[2], p[1] + 5);
        ctx.arc(p[0], p[1] + 5, p[2] * 0.96, 0, Math.PI * 2);
      }
      ctx.fill();

      // Main luminous cloud body
      const g = ctx.createLinearGradient(0, -40, 0, 32);
      g.addColorStop(0, tintTop || "#fffdf7");
      g.addColorStop(0.68, "#f7fbff");
      g.addColorStop(1, tintBottom || "#dce9f5");
      ctx.fillStyle = g;
      ctx.beginPath();
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        ctx.moveTo(p[0] + p[2], p[1]);
        ctx.arc(p[0], p[1], p[2], 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
    }

    function drawGrassTuft(ctx, x, y, h, sway, colorDark, colorLight) {
      ctx.save();
      ctx.translate(x, y);
      const blades = [
        { dx: -5, ang: -0.32, bh: h * 0.82 },
        { dx: -2, ang: -0.12, bh: h * 1.0 },
        { dx: 1, ang: 0.08, bh: h * 0.92 },
        { dx: 4, ang: 0.28, bh: h * 0.74 }
      ];
      for (let i = 0; i < blades.length; i++) {
        const b = blades[i];
        const tipX = b.dx + Math.sin(b.ang) * b.bh + sway * (b.bh / 22);
        const tipY = -Math.cos(b.ang) * b.bh;
        const cpX = b.dx + (tipX - b.dx) * 0.42;
        const cpY = tipY * 0.52;
        ctx.fillStyle = i % 2 === 0 ? (colorDark || "#3d7a36") : (colorLight || "#5da147");
        ctx.beginPath();
        ctx.moveTo(b.dx - 1.5, 0);
        ctx.quadraticCurveTo(cpX - 0.8, cpY, tipX, tipY);
        ctx.quadraticCurveTo(cpX + 1.0, cpY, b.dx + 1.5, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function drawWildflower(ctx, x, y, r, petalColor, centerColor, sway) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = "#48853c";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(sway * 0.3, -r * 1.5, sway * 0.6, -r * 2.9);
      ctx.stroke();

      ctx.translate(sway * 0.6, -r * 2.9);
      ctx.fillStyle = petalColor || "#fff7d6";
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, r * 0.55, r * 0.36, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = centerColor || "#f4b938";
      ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function drawSprout(ctx, x, y, progress, scale) {
      if (progress <= 0) return;
      const p = easeOutBack(clamp(progress, 0, 1));
      const s = (scale || 1) * p;
      ctx.save();
      ctx.translate(x, y);
      // Soft fresh-life glow
      if (progress < 1.2) {
        const gAlpha = Math.max(0, 0.35 * (1 - Math.abs(progress - 0.5)));
        const glow = ctx.createRadialGradient(0, -10 * s, 1, 0, -10 * s, 18 * s);
        glow.addColorStop(0, "rgba(180, 245, 130, " + gAlpha + ")");
        glow.addColorStop(1, "rgba(180, 245, 130, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(0, -10 * s, 18 * s, 0, Math.PI * 2); ctx.fill();
      }
      // Tender stem
      ctx.strokeStyle = "#4d9936";
      ctx.lineWidth = Math.max(1.5, 2.4 * s);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-2 * s, -9 * s, 0, -16 * s);
      ctx.stroke();

      // Left cotyledon leaf
      ctx.save();
      ctx.translate(0, -15 * s);
      ctx.rotate(-0.62);
      const lg = ctx.createLinearGradient(0, 0, -14 * s, -6 * s);
      lg.addColorStop(0, "#59ad3d");
      lg.addColorStop(1, "#9ce063");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-5 * s, -5 * s, -13 * s, -4 * s, -15 * s, 0);
      ctx.bezierCurveTo(-11 * s, 5 * s, -4 * s, 4 * s, 0, 0);
      ctx.fill();
      ctx.restore();

      // Right cotyledon leaf
      ctx.save();
      ctx.translate(0, -15 * s);
      ctx.rotate(0.56);
      const rg = ctx.createLinearGradient(0, 0, 14 * s, -6 * s);
      rg.addColorStop(0, "#4f9f35");
      rg.addColorStop(1, "#8ed656");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(5 * s, -5 * s, 13 * s, -4 * s, 15 * s, 0);
      ctx.bezierCurveTo(11 * s, 5 * s, 4 * s, 4 * s, 0, 0);
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }

    function drawBookVignette(ctx) {
      const vg = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.34, W * 0.5, H * 0.5, W * 0.65);
      vg.addColorStop(0, "rgba(255,250,240,0)");
      vg.addColorStop(1, "rgba(62,48,28,0.09)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }

    function drawHintPill(ctx, text, alpha) {
      if (alpha <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "600 12.5px -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif";
      const tw = ctx.measureText(text).width;
      const pw = tw + 24, ph = 28;
      const px = W - pw - 16, py = H - ph - 14;
      ctx.fillStyle = "rgba(255, 252, 244, 0.86)";
      ctx.strokeStyle = "rgba(110, 92, 62, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#3f3829";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, px + pw * 0.5, py + ph * 0.5 + 0.5);
      ctx.restore();
    }

    // ====== 场景 1：蒲公英 · 乘风飞翔 ======
    function createDandelionScene() {
      const rng = seededRng(104729);
      const grassTufts = [];
      for (let i = 0; i < 42; i++) {
        const gx = 16 + (i / 41) * (W - 32) + (rng() - 0.5) * 18;
        const gy = hillY(gx) + 4 + rng() * 34;
        grassTufts.push({
          x: gx, y: gy,
          h: 12 + rng() * 16,
          phase: rng() * Math.PI * 2,
          c1: rng() > 0.5 ? "#3d7a36" : "#356e31",
          c2: rng() > 0.5 ? "#63a849" : "#74b756"
        });
      }
      const flowers = [];
      for (let i = 0; i < 16; i++) {
        const fx = 55 + rng() * (W - 105);
        if (Math.abs(fx - 180) < 55) continue;
        flowers.push({
          x: fx, y: hillY(fx) + 8 + rng() * 28,
          r: 3.4 + rng() * 2.4,
          petal: rng() > 0.35 ? "#ffdf5e" : "#fff9e6",
          center: rng() > 0.35 ? "#e0911f" : "#f2b830",
          phase: rng() * 6.28
        });
      }
      const motes = [];
      for (let i = 0; i < 24; i++) {
        motes.push({
          x: rng() * W, y: 35 + rng() * 255,
          r: 1.2 + rng() * 2.0,
          vx: 8 + rng() * 16,
          phase: rng() * 6.28,
          alpha: 0.25 + rng() * 0.45
        });
      }

      function hillY(x) {
        return 320 + Math.sin(x * 0.0075 + 0.6) * 14 + Math.cos(x * 0.015) * 6;
      }

      let active = false;
      let elapsed = 0;
      let stemBend = 0;
      let stemVel = 0;
      let seeds = [];
      let windRibbons = [];

      function buildSeeds() {
        const sRng = seededRng(202612);
        seeds = [];
        // 42 seeds arranged in 3 concentric spherical dome rings
        const rings = [
          { count: 18, rad: 35, delayBase: 0.14 },
          { count: 14, rad: 25, delayBase: 0.55 },
          { count: 10, rad: 14, delayBase: 1.05 }
        ];
        let idx = 0;
        for (let r = 0; r < rings.length; r++) {
          const rg = rings[r];
          for (let i = 0; i < rg.count; i++) {
            const ang = (i / rg.count) * Math.PI * 2 + r * 0.33 + (sRng() - 0.5) * 0.12;
            const windBias = (Math.cos(ang) + 1) * 0.5; // right-side & top seeds detach slightly earlier
            const stubborn = (idx === 38 || idx === 40 || idx === 41);
            seeds.push({
              ang: ang,
              rad: rg.rad + (sRng() - 0.5) * 3,
              state: "attached", // attached | flying | landed
              detachAt: stubborn ? 99 : rg.delayBase + (1 - windBias) * 0.72 + sRng() * 0.38,
              x: 0, y: 0, vx: 0, vy: 0,
              rot: ang + Math.PI * 0.5,
              rotVel: 0,
              phase: sRng() * Math.PI * 2,
              liftAmp: 18 + sRng() * 24,
              drag: 0.96 + sRng() * 0.025,
              scale: 0.86 + sRng() * 0.24,
              targetGroundY: 0,
              bounceCount: 0,
              landTime: 0,
              sproutProgress: 0,
              canSprout: sRng() > 0.32
            });
            idx++;
          }
        }
        windRibbons = [];
        for (let i = 0; i < 7; i++) {
          windRibbons.push({
            x: -240 - i * 115,
            y: 78 + i * 33 + (sRng() - 0.5) * 18,
            len: 130 + sRng() * 90,
            speed: 310 + sRng() * 110,
            amp: 12 + sRng() * 14,
            curl: sRng() > 0.45,
            alpha: 0.28 + sRng() * 0.26,
            width: 1.6 + sRng() * 1.4
          });
        }
      }

      function reset() {
        active = false;
        elapsed = 0;
        stemBend = 0;
        stemVel = 0;
        buildSeeds();
      }

      function trigger() {
        if (active && elapsed > 3.2) {
          reset();
        }
        active = true;
        elapsed = 0;
        stemVel = 1.9;
      }

      function getHeadPos(idleT) {
        const baseX = 182, baseY = hillY(182) + 8;
        const idleSway = Math.sin(idleT * 1.55) * 0.045 + Math.sin(idleT * 0.7) * 0.02;
        const bend = idleSway + stemBend;
        const stemLen = 152;
        const hx = baseX + Math.sin(bend) * stemLen;
        const hy = baseY - Math.cos(bend) * stemLen;
        const cpx = baseX + Math.sin(bend * 0.45) * stemLen * 0.55;
        const cpy = baseY - stemLen * 0.52;
        return { baseX: baseX, baseY: baseY, hx: hx, hy: hy, cpx: cpx, cpy: cpy, bend: bend };
      }

      function update(dt, idleT) {
        // Spring-damper for elastic hollow stem
        let gustForce = 0;
        if (active) {
          elapsed += dt;
          if (elapsed < 2.2) {
            gustForce = Math.sin(clamp(elapsed / 2.2, 0, 1) * Math.PI) * 0.34 +
                        Math.sin(elapsed * 7.5) * 0.045;
          }
        }
        const targetBend = gustForce;
        const kSpring = 26, damping = 4.6;
        stemVel += ((targetBend - stemBend) * kSpring - stemVel * damping) * dt;
        stemBend += stemVel * dt;

        // Floating pollen motes
        const windBoost = active && elapsed < 3.4 ? 120 * Math.sin(clamp(elapsed / 3.4, 0, 1) * Math.PI) : 0;
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          m.x += (m.vx + windBoost) * dt;
          m.y += Math.sin(idleT * 1.8 + m.phase) * 9 * dt;
          if (m.x > W + 12) { m.x = -10; m.y = 40 + (i * 23) % 240; }
        }

        if (!active) return;

        // Update wind ribbons
        for (let i = 0; i < windRibbons.length; i++) {
          const r = windRibbons[i];
          r.x += r.speed * dt;
          if (elapsed < 2.8 && r.x > W + 180) {
            r.x = -r.len - 60;
          }
        }

        const head = getHeadPos(idleT);
        const gustStrength = elapsed < 3.0 ? Math.sin(clamp(elapsed / 3.0, 0, 1) * Math.PI) : 0.08;

        for (let i = 0; i < seeds.length; i++) {
          const s = seeds[i];
          if (s.state === "attached") {
            if (elapsed >= s.detachAt) {
              s.state = "flying";
              const a = s.ang + head.bend * 0.8;
              s.x = head.hx + Math.cos(a) * (s.rad * 0.72);
              s.y = head.hy + Math.sin(a) * (s.rad * 0.72);
              s.vx = 115 + Math.cos(a) * 28 + Math.random() * 70;
              s.vy = -52 + Math.sin(a) * 26 - Math.random() * 32;
              s.rot = (Math.random() - 0.5) * 0.5;
              s.targetGroundY = hillY(clamp(s.x + 260, 320, W - 24)) + 4 + (i % 7) * 5.2;
            }
          } else if (s.state === "flying") {
            const windX = 110 * gustStrength + 32;
            s.vx += (windX - s.vx) * 1.15 * dt;
            const updraft = Math.sin(elapsed * 2.9 + s.phase) * s.liftAmp + Math.cos(elapsed * 1.6 + s.phase) * 12;
            const gravity = 28;
            s.vy += (gravity + updraft - s.vy * 1.8) * dt;
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            if (s.y < 26) { s.y = 26; s.vy = Math.abs(s.vy) * 0.4; }

            // Pendulum sway coupled to horizontal drift
            const targetRot = clamp(s.vx * 0.0032 + Math.sin(elapsed * 4.2 + s.phase) * 0.22, -0.68, 0.72);
            s.rot = lerp(s.rot, targetRot, Math.min(1, dt * 6));

            const gy = hillY(clamp(s.x, 0, W)) + 6 + (i % 6) * 5.5;
            if (s.y >= gy && s.x > 290) {
              if (s.bounceCount === 0 && s.vy > 18) {
                s.y = gy;
                s.vy = -s.vy * 0.26;
                s.vx *= 0.45;
                s.bounceCount = 1;
              } else {
                s.y = gy;
                s.vx = 0; s.vy = 0;
                s.rot *= 0.35;
                s.state = "landed";
                s.landTime = elapsed;
              }
            }
          } else if (s.state === "landed" && s.canSprout) {
            const since = elapsed - s.landTime;
            if (since > 0.45) {
              s.sproutProgress = clamp((since - 0.45) / 0.85, 0, 1.3);
            }
          }
        }
      }

      function drawRuncinateLeaf(ctx, ox, oy, len, angle, flip, sway) {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(angle + sway * 0.05);
        if (flip) ctx.scale(1, -1);

        const g = ctx.createLinearGradient(0, 0, len, 0);
        g.addColorStop(0, "#2f6b2c");
        g.addColorStop(0.55, "#4d8f3b");
        g.addColorStop(1, "#72b34c");
        ctx.fillStyle = g;
        ctx.strokeStyle = "#265524";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        // Upper serrated runcinate edge (backward-pointing teeth)
        ctx.quadraticCurveTo(len * 0.18, -11, len * 0.26, -6);
        ctx.lineTo(len * 0.22, -14);
        ctx.quadraticCurveTo(len * 0.38, -16, len * 0.46, -8);
        ctx.lineTo(len * 0.44, -18);
        ctx.quadraticCurveTo(len * 0.62, -19, len * 0.72, -10);
        ctx.lineTo(len * 0.71, -16);
        ctx.quadraticCurveTo(len * 0.88, -14, len, -2);
        // Rounded tip & lower serrated edge
        ctx.quadraticCurveTo(len * 0.88, 12, len * 0.71, 13);
        ctx.lineTo(len * 0.72, 7);
        ctx.quadraticCurveTo(len * 0.56, 15, len * 0.43, 14);
        ctx.lineTo(len * 0.46, 6);
        ctx.quadraticCurveTo(len * 0.28, 13, len * 0.18, 9);
        ctx.quadraticCurveTo(len * 0.08, 5, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Pale central midrib
        ctx.strokeStyle = "rgba(210, 240, 175, 0.7)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.quadraticCurveTo(len * 0.5, -1, len * 0.92, -1);
        ctx.stroke();
        ctx.restore();
      }

      function drawParachute(ctx, x, y, rot, scale, alpha) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(scale, scale);
        ctx.globalAlpha = alpha == null ? 1 : alpha;

        // Soft airy umbrella halo behind filaments
        const halo = ctx.createRadialGradient(0, -23, 1, 0, -23, 16);
        halo.addColorStop(0, "rgba(255, 255, 255, 0.78)");
        halo.addColorStop(0.65, "rgba(245, 250, 255, 0.26)");
        halo.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(0, -23, 16, 0, Math.PI * 2); ctx.fill();

        // Slender stipe / beak (果喙)
        ctx.strokeStyle = "rgba(130, 114, 88, 0.85)";
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(0, -20);
        ctx.stroke();

        // Silky radial pappus umbrella filaments (9 delicate silver-white strands)
        ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
        ctx.lineWidth = 0.95;
        for (let k = -4; k <= 4; k++) {
          const frac = k / 4;
          const ex = frac * 13.5;
          const ey = -28 + Math.abs(frac) * 5.2;
          ctx.beginPath();
          ctx.moveTo(0, -19.5);
          ctx.quadraticCurveTo(ex * 0.45, -24.5, ex, ey);
          ctx.stroke();
        }
        // Tiny glistening crown knot
        ctx.fillStyle = "#efe8d4";
        ctx.beginPath(); ctx.arc(0, -19.5, 1.3, 0, Math.PI * 2); ctx.fill();

        // Ribbed brown teardrop achene (瘦果)
        const ag = ctx.createLinearGradient(-2.5, -2, 2.5, 6);
        ag.addColorStop(0, "#9b7244");
        ag.addColorStop(0.5, "#6b4926");
        ag.addColorStop(1, "#4a3118");
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.moveTo(0, -3.2);
        ctx.bezierCurveTo(3.1, -0.5, 2.6, 5.2, 0, 6.8);
        ctx.bezierCurveTo(-2.6, 5.2, -3.1, -0.5, 0, -3.2);
        ctx.fill();

        ctx.restore();
      }

      function drawSmallYellowBloom(ctx, bx, by, sway) {
        ctx.save();
        ctx.strokeStyle = "#4d8a3c";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx - 22, by - 36, bx - 38 + sway * 5, by - 62);
        ctx.stroke();

        const fx = bx - 38 + sway * 5, fy = by - 62;
        ctx.translate(fx, fy);
        // Green involucre cup
        ctx.fillStyle = "#437d35";
        ctx.beginPath(); ctx.arc(0, 4, 7, 0, Math.PI); ctx.fill();
        // Layered golden dandelion petals
        for (let ring = 0; ring < 2; ring++) {
          const cnt = ring === 0 ? 16 : 10;
          const rLen = ring === 0 ? 13 : 8.5;
          ctx.fillStyle = ring === 0 ? "#f5be2e" : "#ffe05c";
          for (let i = 0; i < cnt; i++) {
            const a = (i / cnt) * Math.PI * 2 + ring * 0.2;
            ctx.beginPath();
            ctx.ellipse(Math.cos(a) * rLen * 0.65, Math.sin(a) * rLen * 0.48 - 1, rLen * 0.45, 2.4, a, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.fillStyle = "#e09a19";
        ctx.beginPath(); ctx.arc(0, -1, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      function draw(ctx, idleT) {
        const sway = Math.sin(idleT * 1.6) * 3.5 + stemBend * 22;

        // 1. Warm spring morning sky gradient
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#99d4f2");
        sky.addColorStop(0.45, "#d2edfa");
        sky.addColorStop(0.82, "#fbf5df");
        sky.addColorStop(1, "#f2ebd2");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // Soft sun & warm halo
        drawSunHalo(ctx, 118, 72, 26, "rgba(255, 240, 184, 0.7)");

        // Drifting painterly clouds
        const c1x = ((idleT * 7 + 260) % (W + 220)) - 110;
        const c2x = ((idleT * 4.8 + 640) % (W + 240)) - 120;
        const c3x = ((idleT * 9.5 + 480) % (W + 200)) - 100;
        drawCloud(ctx, c1x, 78, 0.92, "#fffef8", "#d7e8f5", 0.92);
        drawCloud(ctx, c2x, 108, 0.72, "#fffef8", "#dbeaf6", 0.84);
        drawCloud(ctx, c3x, 56, 0.56, "#fffef9", "#e0eef8", 0.78);

        // 2. Far misty hills
        const farG = ctx.createLinearGradient(0, 220, 0, 340);
        farG.addColorStop(0, "#b1d2b0");
        farG.addColorStop(1, "#90ba8c");
        ctx.fillStyle = farG;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 20) {
          const y = 262 + Math.sin(x * 0.0055 + 1.1) * 24 + Math.cos(x * 0.011) * 9;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, 262 + Math.sin(W * 0.0055 + 1.1) * 24 + Math.cos(W * 0.011) * 9);
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        // 3. Mid rolling sunlit meadow
        const midG = ctx.createLinearGradient(0, 255, 0, 360);
        midG.addColorStop(0, "#85bc6d");
        midG.addColorStop(1, "#629c4e");
        ctx.fillStyle = midG;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 16) {
          const y = 290 + Math.sin(x * 0.0068 - 0.5) * 18 + Math.sin(x * 0.017) * 5;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, 290 + Math.sin(W * 0.0068 - 0.5) * 18 + Math.sin(W * 0.017) * 5);
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        // 4. Foreground lush grass slope
        const fgG = ctx.createLinearGradient(0, 305, 0, H);
        fgG.addColorStop(0, "#68ab4d");
        fgG.addColorStop(0.58, "#4b893b");
        fgG.addColorStop(1, "#35662a");
        ctx.fillStyle = fgG;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 12) {
          ctx.lineTo(x, hillY(x));
        }
        ctx.lineTo(W, hillY(W));
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        // Subtle sunlit meadow rim highlight
        ctx.strokeStyle = "rgba(218, 245, 168, 0.42)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 14) {
          if (x === 0) ctx.moveTo(x, hillY(x) + 1);
          else ctx.lineTo(x, hillY(x) + 1);
        }
        ctx.lineTo(W, hillY(W) + 1);
        ctx.stroke();

        // Background grass tufts & tiny wildflowers
        for (let i = 0; i < grassTufts.length; i++) {
          const g = grassTufts[i];
          const sw = Math.sin(idleT * 2.1 + g.phase) * 2.8 + stemBend * 18;
          drawGrassTuft(ctx, g.x, g.y, g.h, sw, g.c1, g.c2);
        }
        for (let i = 0; i < flowers.length; i++) {
          const f = flowers[i];
          const sw = Math.sin(idleT * 2.2 + f.phase) * 2.5 + stemBend * 12;
          drawWildflower(ctx, f.x, f.y, f.r, f.petal, f.center, sw);
        }

        // 5. Hero Dandelion Plant
        const head = getHeadPos(idleT);
        // Ground shadow under rosette
        ctx.fillStyle = "rgba(32, 62, 24, 0.24)";
        ctx.beginPath(); ctx.ellipse(head.baseX, head.baseY + 5, 58, 12, 0, 0, Math.PI * 2); ctx.fill();

        // Side small yellow dandelion bloom + closed bud
        drawSmallYellowBloom(ctx, head.baseX - 6, head.baseY, sway * 0.25);
        // Small side bud on right
        ctx.save();
        ctx.strokeStyle = "#457e36"; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(head.baseX + 8, head.baseY);
        ctx.quadraticCurveTo(head.baseX + 28, head.baseY - 26, head.baseX + 38 + sway * 0.6, head.baseY - 46);
        ctx.stroke();
        ctx.translate(head.baseX + 38 + sway * 0.6, head.baseY - 46);
        ctx.rotate(0.45);
        ctx.fillStyle = "#3e7830";
        ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f2c63d";
        ctx.beginPath(); ctx.ellipse(0, -6.5, 3.2, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Basal rosette of runcinate serrated leaves
        drawRuncinateLeaf(ctx, head.baseX - 4, head.baseY + 2, 74, -2.72, false, sway * 0.15);
        drawRuncinateLeaf(ctx, head.baseX + 4, head.baseY + 2, 76, -0.42, true, sway * 0.15);
        drawRuncinateLeaf(ctx, head.baseX - 2, head.baseY + 4, 64, -2.28, false, sway * 0.2);
        drawRuncinateLeaf(ctx, head.baseX + 3, head.baseY + 4, 66, -0.82, true, sway * 0.2);
        drawRuncinateLeaf(ctx, head.baseX - 1, head.baseY + 6, 56, -2.98, true, sway * 0.1);
        drawRuncinateLeaf(ctx, head.baseX + 2, head.baseY + 6, 58, -0.14, false, sway * 0.1);

        // Elastic hollow stem (cylindrical shaded curve)
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = "#33682e";
        ctx.lineWidth = 7.4;
        ctx.beginPath();
        ctx.moveTo(head.baseX, head.baseY + 2);
        ctx.quadraticCurveTo(head.cpx, head.cpy, head.hx, head.hy + 6);
        ctx.stroke();

        ctx.strokeStyle = "#69a64c";
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(head.baseX - 0.8, head.baseY + 2);
        ctx.quadraticCurveTo(head.cpx - 0.8, head.cpy, head.hx - 0.8, head.hy + 6);
        ctx.stroke();

        ctx.strokeStyle = "rgba(218, 245, 178, 0.55)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(head.baseX - 2, head.baseY);
        ctx.quadraticCurveTo(head.cpx - 2, head.cpy, head.hx - 2, head.hy + 6);
        ctx.stroke();
        ctx.restore();

        // Reflexed green bracts & textured dome receptacle
        ctx.save();
        ctx.translate(head.hx, head.hy);
        ctx.rotate(head.bend * 0.7);
        for (let b = -3; b <= 3; b++) {
          ctx.fillStyle = b % 2 === 0 ? "#437d35" : "#569641";
          ctx.beginPath();
          ctx.moveTo(b * 2.2, 4);
          ctx.quadraticCurveTo(b * 5.2, 12, b * 6.5, 18 - Math.abs(b) * 1.4);
          ctx.quadraticCurveTo(b * 3.0, 13, b * 1.2, 6);
          ctx.fill();
        }
        const recG = ctx.createRadialGradient(-2, -3, 1, 0, 0, 11);
        recG.addColorStop(0, "#d4cfa0");
        recG.addColorStop(0.65, "#9c9466");
        recG.addColorStop(1, "#6b6640");
        ctx.fillStyle = recG;
        ctx.beginPath(); ctx.arc(0, 0, 10.5, 0, Math.PI * 2); ctx.fill();
        // Tiny pitted seed sockets
        ctx.fillStyle = "rgba(82, 68, 42, 0.45)";
        for (let p = 0; p < 12; p++) {
          const pa = (p / 12) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(Math.cos(pa) * 6, Math.sin(pa) * 6, 1.1, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();

        // Soft luminous puffball aura when most seeds are still attached
        let attachedCount = 0;
        for (let i = 0; i < seeds.length; i++) if (seeds[i].state === "attached") attachedCount++;
        if (attachedCount > 6) {
          const puffAlpha = (attachedCount / seeds.length) * 0.42;
          const pg = ctx.createRadialGradient(head.hx, head.hy, 8, head.hx, head.hy, 56);
          pg.addColorStop(0, "rgba(255, 255, 252, " + puffAlpha + ")");
          pg.addColorStop(0.65, "rgba(250, 252, 255, " + (puffAlpha * 0.55) + ")");
          pg.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.arc(head.hx, head.hy, 56, 0, Math.PI * 2); ctx.fill();
        }

        // Attached seeds on receptacle
        for (let i = 0; i < seeds.length; i++) {
          const s = seeds[i];
          if (s.state !== "attached") continue;
          const a = s.ang + head.bend * 0.7 + Math.sin(idleT * 2.4 + s.phase) * 0.03;
          const sx = head.hx + Math.cos(a) * (s.rad * 0.34);
          const sy = head.hy + Math.sin(a) * (s.rad * 0.34);
          drawParachute(ctx, sx, sy, a + Math.PI * 0.5, s.scale * 0.92, 0.95);
        }

        // 6. Flowing translucent wind ribbons when active
        if (active && elapsed < 3.6) {
          const fade = elapsed < 0.3 ? elapsed / 0.3 : elapsed > 2.6 ? clamp(1 - (elapsed - 2.6), 0, 1) : 1;
          ctx.save();
          ctx.lineCap = "round";
          for (let i = 0; i < windRibbons.length; i++) {
            const r = windRibbons[i];
            const rg = ctx.createLinearGradient(r.x, r.y, r.x + r.len, r.y);
            rg.addColorStop(0, "rgba(255, 255, 255, 0)");
            rg.addColorStop(0.35, "rgba(255, 255, 255, " + (r.alpha * fade) + ")");
            rg.addColorStop(0.8, "rgba(232, 248, 255, " + (r.alpha * fade * 0.9) + ")");
            rg.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.strokeStyle = rg;
            ctx.lineWidth = r.width;
            ctx.beginPath();
            ctx.moveTo(r.x, r.y);
            ctx.bezierCurveTo(
              r.x + r.len * 0.35, r.y - r.amp,
              r.x + r.len * 0.7, r.y + r.amp,
              r.x + r.len, r.y - r.amp * 0.35
            );
            if (r.curl) {
              ctx.quadraticCurveTo(r.x + r.len + 18, r.y - r.amp - 10, r.x + r.len + 6, r.y - r.amp * 0.9 - 14);
              ctx.quadraticCurveTo(r.x + r.len - 8, r.y - r.amp * 0.8 - 10, r.x + r.len + 2, r.y - r.amp * 0.3);
            }
            ctx.stroke();
          }
          ctx.restore();
        }

        // 7. Flying & landed seeds + newly sprouted seedlings
        for (let i = 0; i < seeds.length; i++) {
          const s = seeds[i];
          if (s.state === "flying") {
            drawParachute(ctx, s.x, s.y, s.rot, s.scale, 0.96);
          } else if (s.state === "landed") {
            const pFade = clamp(1 - s.sproutProgress * 0.65, 0.35, 1);
            drawParachute(ctx, s.x, s.y, s.rot, s.scale * 0.86, pFade);
            if (s.canSprout && s.sproutProgress > 0) {
              drawSprout(ctx, s.x + 2, s.y + 4, s.sproutProgress, 0.88);
            }
          }
        }

        // Floating golden pollen sparkles
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          ctx.fillStyle = "rgba(255, 250, 224, " + m.alpha + ")";
          ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
        }

        drawBookVignette(ctx);
        drawHintPill(ctx, active ? (elapsed > 3.8 ? "轻点画面再吹一阵风" : "") : "轻点画面或按钮 · 吹一阵清风", active ? (elapsed > 3.8 ? 0.9 : 0) : 0.92);
      }

      reset();
      return { reset: reset, trigger: trigger, update: update, draw: draw };
    }

    // ====== 场景 2：椰子 · 漂洋过海 ======
    function createCoconutScene() {
      const rng = seededRng(55123);
      const birds = [
        { x: 310, y: 72, s: 0.9, ph: 0.4, spd: 14 },
        { x: 342, y: 84, s: 0.68, ph: 1.9, spd: 12 },
        { x: 560, y: 64, s: 0.76, ph: 3.1, spd: 15 }
      ];
      const shimmers = [];
      for (let i = 0; i < 28; i++) {
        shimmers.push({
          x: 200 + rng() * 430,
          y: 256 + rng() * 112,
          w: 14 + rng() * 28,
          ph: rng() * 6.28
        });
      }

      // Exact ocean wave surface function shared by water & coconut physics
      function waveY(x, t) {
        return 268 +
          Math.sin(x * 0.022 - t * 2.5) * 8.5 +
          Math.sin(x * 0.041 - t * 1.7 + 1.2) * 3.8 +
          Math.cos(x * 0.013 - t * 1.1) * 3.2;
      }
      function waveSlope(x, t) {
        const dx = 3;
        return Math.atan2(waveY(x + dx, t) - waveY(x - dx, t), dx * 2);
      }

      let active = false;
      let elapsed = 0;
      let phase = "idle"; // idle | falling | floating | landing | sprouted
      let coco = { x: 162, y: 128, vx: 0, vy: 0, rot: 0.15, vrot: 0, submerge: 0 };
      let splashes = [];
      let ripples = [];
      let wake = [];
      let sproutProgress = 0;
      let palmRecoil = 0;
      let palmRecoilVel = 0;

      function reset() {
        active = false;
        elapsed = 0;
        phase = "idle";
        coco = { x: 160, y: 142, vx: 0, vy: 0, rot: 0.18, vrot: 0, submerge: 0 };
        splashes = [];
        ripples = [];
        wake = [];
        sproutProgress = 0;
        palmRecoil = 0;
        palmRecoilVel = 0;
      }

      function trigger() {
        if (active && phase === "sprouted") reset();
        if (active && phase !== "idle") return;
        active = true;
        elapsed = 0;
        phase = "falling";
        coco.x = 160;
        coco.y = 142;
        coco.vx = 56;
        coco.vy = -12;
        coco.rot = 0.18;
        coco.vrot = 2.4;
        palmRecoilVel = -1.6;
      }

      function spawnSplash(sx, sy) {
        for (let i = 0; i < 20; i++) {
          const ang = -Math.PI * (0.14 + Math.random() * 0.72);
          const spd = 95 + Math.random() * 145;
          splashes.push({
            x: sx + (Math.random() - 0.5) * 14,
            y: sy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 20,
            r: 2.2 + Math.random() * 3.6,
            life: 1
          });
        }
        for (let r = 0; r < 3; r++) {
          ripples.push({ x: sx, y: sy + 3, rx: 10 + r * 6, ry: 3 + r * 1.5, life: 1 - r * 0.16 });
        }
      }

      function update(dt, idleT) {
        // Gliding seabirds
        for (let i = 0; i < birds.length; i++) {
          birds[i].x += birds[i].spd * dt;
          if (birds[i].x > W + 40) birds[i].x = -40;
        }

        // Palm recoil spring
        palmRecoilVel += (-palmRecoil * 24 - palmRecoilVel * 4.5) * dt;
        palmRecoil += palmRecoilVel * dt;

        // Update splashes & ripples
        for (let i = splashes.length - 1; i >= 0; i--) {
          const p = splashes[i];
          p.vy += 460 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt * 1.35;
          if (p.life <= 0) splashes.splice(i, 1);
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.rx += 58 * dt;
          rp.ry += 14 * dt;
          rp.life -= dt * 0.85;
          if (rp.life <= 0) ripples.splice(i, 1);
        }
        for (let i = wake.length - 1; i >= 0; i--) {
          wake[i].life -= dt * 1.1;
          wake[i].r += 16 * dt;
          if (wake[i].life <= 0) wake.splice(i, 1);
        }

        if (!active) return;
        elapsed += dt;

        if (phase === "falling") {
          coco.vy += 620 * dt;
          coco.x += coco.vx * dt;
          coco.y += coco.vy * dt;
          coco.rot += coco.vrot * dt;
          const wy = waveY(coco.x, idleT);
          if (coco.y >= wy) {
            coco.y = wy;
            spawnSplash(coco.x, wy);
            phase = "floating";
            coco.submerge = 16; // dips slightly into water then buoyantly pops up
            coco.vy = 0;
            coco.vx = 132;
          }
        } else if (phase === "floating") {
          coco.submerge *= Math.pow(0.06, dt);
          const wy = waveY(coco.x, idleT);
          const slope = waveSlope(coco.x, idleT);
          // Slight wave-driven speed modulation
          const speed = 128 + Math.sin(idleT * 2.8) * 18;
          coco.x += speed * dt;
          coco.y = lerp(coco.y, wy + 2 + coco.submerge, Math.min(1, dt * 10));
          coco.rot = lerp(coco.rot, slope * 0.95 + Math.sin(idleT * 3.8) * 0.1, Math.min(1, dt * 8));

          if (Math.random() < dt * 20) {
            wake.push({ x: coco.x - 16, y: coco.y + 6, r: 4, life: 0.75 });
          }

          if (coco.x >= 650) {
            phase = "landing";
            coco.vx = 96;
          }
        } else if (phase === "landing") {
          coco.vx *= Math.pow(0.18, dt);
          coco.x += coco.vx * dt;
          const sandY = rightBeachY(coco.x) - 10;
          coco.y = lerp(coco.y, sandY, Math.min(1, dt * 9));
          coco.rot += (coco.vx / 22) * dt;
          if (coco.x >= 728 || coco.vx < 10) {
            phase = "sprouted";
            coco.vx = 0;
          }
        } else if (phase === "sprouted") {
          sproutProgress = clamp(sproutProgress + dt * 0.95, 0, 1.3);
        }
      }

      function rightBeachY(x) {
        const t = clamp((x - 620) / 240, 0, 1);
        return 308 - Math.sin(t * Math.PI * 0.62) * 58;
      }

      function drawFibrousCoconut(ctx, x, y, rot, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(scale || 1, scale || 1);

        // Main fibrous husk oval
        const cg = ctx.createRadialGradient(-6, -6, 2, 0, 0, 22);
        cg.addColorStop(0, "#b5763a");
        cg.addColorStop(0.5, "#834d22");
        cg.addColorStop(1, "#4e2a10");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(0, 0, 19, 15.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Fibrous longitudinal husk ridges
        ctx.strokeStyle = "rgba(56, 28, 10, 0.42)";
        ctx.lineWidth = 1.2;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(-16, i * 2.4);
          ctx.quadraticCurveTo(0, i * 5.2, 16, i * 2.0);
          ctx.stroke();
        }
        // Warm sunlit rim highlight
        ctx.strokeStyle = "rgba(255, 222, 168, 0.45)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(-2, -2, 13.5, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();

        // Cap/stem scar on left end
        ctx.fillStyle = "#5d4423";
        ctx.beginPath(); ctx.ellipse(-16.5, 0, 3.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      function drawPalmFrond(ctx, ox, oy, angle, len, droop, flip, sway) {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(angle + sway);

        const ex = Math.cos(0) * len;
        const ey = droop;
        const cpx = len * 0.52;
        const cpy = -len * 0.24;

        // Draw 18 tapered leaflets along the curved rachis
        const count = 18;
        for (let i = 2; i <= count; i++) {
          const t = i / count;
          const mt = 1 - t;
          const px = mt * mt * 0 + 2 * mt * t * cpx + t * t * ex;
          const py = mt * mt * 0 + 2 * mt * t * cpy + t * t * ey;
          const leafLen = Math.sin(t * Math.PI) * 32 + 9;
          const dir = flip ? -1 : 1;
          const lx = px + dir * leafLen * 0.36;
          const ly = py + leafLen * 0.92;

          ctx.fillStyle = i % 2 === 0 ? "#2f7a38" : "#449646";
          ctx.beginPath();
          ctx.moveTo(px - 2.2, py);
          ctx.quadraticCurveTo(px + dir * leafLen * 0.24, py + leafLen * 0.42, lx, ly);
          ctx.quadraticCurveTo(px - dir * 1.5, py + leafLen * 0.45, px + 2.2, py);
          ctx.closePath();
          ctx.fill();
        }

        // Golden-green central rachis spine
        ctx.strokeStyle = "#8ab84e";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(cpx, cpy, ex, ey);
        ctx.stroke();
        ctx.restore();
      }

      function drawCoconutSprout(ctx, x, y, prog) {
        if (prog <= 0) return;
        const p = easeOutBack(clamp(prog, 0, 1));
        ctx.save();
        ctx.translate(x, y - 10);
        // Sunlit growth halo
        if (prog < 1.2) {
          const g = ctx.createRadialGradient(0, -24 * p, 2, 0, -24 * p, 34 * p);
          g.addColorStop(0, "rgba(215, 255, 165, 0.45)");
          g.addColorStop(1, "rgba(215, 255, 165, 0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(0, -24 * p, 34 * p, 0, Math.PI * 2); ctx.fill();
        }
        // Central palm shoot stalk
        ctx.strokeStyle = "#3f8c35";
        ctx.lineWidth = 4.2 * p;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-2 * p, -18 * p, 0, -34 * p);
        ctx.stroke();

        // 4 vibrant unfurling young coconut palm blades
        const blades = [
          { ang: -0.95, len: 34, c: "#4ba63f" },
          { ang: -0.45, len: 42, c: "#67c24e" },
          { ang: 0.42, len: 44, c: "#5cb846" },
          { ang: 0.92, len: 33, c: "#3f9438" }
        ];
        for (let i = 0; i < blades.length; i++) {
          const b = blades[i];
          ctx.save();
          ctx.translate(0, -20 * p);
          ctx.rotate(b.ang * p);
          ctx.fillStyle = b.c;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(6 * p, -b.len * 0.55 * p, 0, -b.len * p);
          ctx.quadraticCurveTo(-6 * p, -b.len * 0.55 * p, 0, 0);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      function draw(ctx, idleT) {
        const breeze = Math.sin(idleT * 1.65) * 0.045;

        // 1. Tropical warm sunrise/daylight sky
        const sky = ctx.createLinearGradient(0, 0, 0, 275);
        sky.addColorStop(0, "#5db3e3");
        sky.addColorStop(0.45, "#a6dff4");
        sky.addColorStop(0.82, "#fbe8c0");
        sky.addColorStop(1, "#ffd79e");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, 280);

        // Radiant tropical sun low above horizon
        drawSunHalo(ctx, 435, 198, 28, "rgba(255, 224, 150, 0.72)");

        // Tropical cumulus clouds
        drawCloud(ctx, ((idleT * 5 + 230) % (W + 220)) - 110, 76, 0.85, "#fffcf3", "#d4e6f2", 0.9);
        drawCloud(ctx, ((idleT * 3.5 + 620) % (W + 220)) - 110, 96, 0.74, "#fffaf0", "#e4dfdc", 0.85);

        // Gliding seabirds
        ctx.strokeStyle = "rgba(74, 96, 118, 0.65)";
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        for (let i = 0; i < birds.length; i++) {
          const b = birds[i];
          const flap = Math.sin(idleT * 5.2 + b.ph) * 4 * b.s;
          ctx.beginPath();
          ctx.moveTo(b.x - 10 * b.s, b.y + flap);
          ctx.quadraticCurveTo(b.x - 4 * b.s, b.y - 4 * b.s, b.x, b.y);
          ctx.quadraticCurveTo(b.x + 4 * b.s, b.y - 4 * b.s, b.x + 10 * b.s, b.y + flap);
          ctx.stroke();
        }

        // Distant hazy volcanic island silhouette on horizon
        ctx.fillStyle = "rgba(116, 162, 180, 0.55)";
        ctx.beginPath();
        ctx.moveTo(475, 250);
        ctx.quadraticCurveTo(518, 214, 548, 225);
        ctx.quadraticCurveTo(575, 206, 615, 250);
        ctx.closePath();
        ctx.fill();

        // 2. Back Ocean Layer (deep teal)
        const seaBack = ctx.createLinearGradient(0, 245, 0, H);
        seaBack.addColorStop(0, "#1c80a3");
        seaBack.addColorStop(0.5, "#156a8a");
        seaBack.addColorStop(1, "#0f4e6a");
        ctx.fillStyle = seaBack;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 14) {
          const y = 252 + Math.sin(x * 0.018 - idleT * 1.6 + 2) * 5;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, 252 + Math.sin(W * 0.018 - idleT * 1.6 + 2) * 5);
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        // Golden sun shimmer reflections on water
        for (let i = 0; i < shimmers.length; i++) {
          const sh = shimmers[i];
          const distSun = Math.abs(sh.x - 435);
          const a = clamp(0.42 - distSun / 420, 0.06, 0.42) * (0.65 + 0.35 * Math.sin(idleT * 3.4 + sh.ph));
          ctx.fillStyle = "rgba(255, 238, 178, " + a + ")";
          ctx.beginPath();
          ctx.roundRect(sh.x, sh.y, sh.w, 2.6, 1.3);
          ctx.fill();
        }

        // 3. Left Home Beach & Right Destination Island
        // Left sand beach
        const leftSand = ctx.createLinearGradient(0, 245, 0, H);
        leftSand.addColorStop(0, "#f5db9f");
        leftSand.addColorStop(0.6, "#e3bc75");
        leftSand.addColorStop(1, "#c79a52");
        ctx.fillStyle = leftSand;
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.lineTo(0, 242);
        ctx.quadraticCurveTo(95, 246, 168, 286);
        ctx.quadraticCurveTo(212, 312, 235, H);
        ctx.closePath();
        ctx.fill();

        // Right destination sandy island
        const rightSand = ctx.createLinearGradient(640, 245, 860, H);
        rightSand.addColorStop(0, "#f7dfa6");
        rightSand.addColorStop(0.55, "#e6c079");
        rightSand.addColorStop(1, "#ca9d54");
        ctx.fillStyle = rightSand;
        ctx.beginPath();
        ctx.moveTo(620, H);
        for (let x = 620; x <= W; x += 12) {
          ctx.lineTo(x, rightBeachY(x));
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        // Lush tropical bush silhouette on far-right island ridge
        ctx.fillStyle = "#3f8c45";
        ctx.beginPath();
        ctx.arc(822, 242, 34, 0, Math.PI * 2);
        ctx.arc(854, 248, 30, 0, Math.PI * 2);
        ctx.arc(796, 250, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#5aad52";
        ctx.beginPath();
        ctx.arc(816, 236, 20, 0, Math.PI * 2);
        ctx.arc(845, 240, 18, 0, Math.PI * 2);
        ctx.fill();

        // 4. Curved Coconut Palm Tree on Left Beach
        const crownX = 148 + palmRecoil * 14 + breeze * 60;
        const crownY = 122 + Math.abs(palmRecoil) * 4;
        ctx.save();
        // Palm trunk shadow on sand
        ctx.fillStyle = "rgba(128, 86, 36, 0.25)";
        ctx.beginPath(); ctx.ellipse(76, 276, 42, 9, 0.1, 0, Math.PI * 2); ctx.fill();

        // Tapered ringed palm trunk (segmented quads along curve)
        const segs = 14;
        for (let s = 0; s < segs; s++) {
          const t0 = s / segs, t1 = (s + 1) / segs;
          function trunkPt(t) {
            const mt = 1 - t;
            return {
              x: mt * mt * 66 + 2 * mt * t * 92 + t * t * crownX,
              y: mt * mt * 276 + 2 * mt * t * 172 + t * t * crownY,
              w: lerp(15, 7.5, t)
            };
          }
          const p0 = trunkPt(t0), p1 = trunkPt(t1);
          const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.PI * 0.5;
          const dx0 = Math.cos(ang) * p0.w, dy0 = Math.sin(ang) * p0.w;
          const dx1 = Math.cos(ang) * p1.w, dy1 = Math.sin(ang) * p1.w;
          const tg = ctx.createLinearGradient(p0.x - dx0, p0.y, p0.x + dx0, p0.y);
          tg.addColorStop(0, "#634323");
          tg.addColorStop(0.55, "#8e653a");
          tg.addColorStop(1, "#b88954");
          ctx.fillStyle = tg;
          ctx.beginPath();
          ctx.moveTo(p0.x - dx0, p0.y - dy0);
          ctx.lineTo(p0.x + dx0, p0.y + dy0);
          ctx.lineTo(p1.x + dx1, p1.y + dy1);
          ctx.lineTo(p1.x - dx1, p1.y - dy1);
          ctx.closePath();
          ctx.fill();
          // Bark ring scar
          ctx.strokeStyle = "rgba(62, 38, 16, 0.45)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(p1.x - dx1, p1.y - dy1);
          ctx.lineTo(p1.x + dx1, p1.y + dy1);
          ctx.stroke();
        }

        // Back palm fronds
        drawPalmFrond(ctx, crownX, crownY, -2.65, 118, 42, true, breeze * 0.8);
        drawPalmFrond(ctx, crownX, crownY, -0.45, 124, 48, false, breeze * 1.1);
        drawPalmFrond(ctx, crownX, crownY, -1.95, 108, 28, true, breeze * 0.9);
        drawPalmFrond(ctx, crownX, crownY, -1.15, 112, 30, false, breeze * 1.0);

        // Hanging coconut cluster under crown
        drawFibrousCoconut(ctx, crownX - 10, crownY + 14, -0.25, 0.72);
        drawFibrousCoconut(ctx, crownX + 4, crownY + 19, 0.1, 0.76);
        drawFibrousCoconut(ctx, crownX - 18, crownY + 24, -0.4, 0.68);
        if (phase === "idle") {
          drawFibrousCoconut(ctx, coco.x + breeze * 55, coco.y, coco.rot, 0.88);
        }

        // Front palm fronds
        drawPalmFrond(ctx, crownX, crownY, -2.95, 105, 52, true, breeze * 1.2);
        drawPalmFrond(ctx, crownX, crownY, -0.08, 118, 56, false, breeze * 1.3);
        ctx.restore();

        // 5. Mid Ocean Layer (turquoise wave surface where coconut floats)
        const seaMid = ctx.createLinearGradient(0, 260, 0, H);
        seaMid.addColorStop(0, "rgba(38, 162, 192, 0.92)");
        seaMid.addColorStop(0.55, "rgba(24, 126, 158, 0.96)");
        seaMid.addColorStop(1, "rgba(15, 86, 118, 1)");
        ctx.fillStyle = seaMid;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 10) {
          ctx.lineTo(x, waveY(x, idleT));
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        // Frothy white wave crest highlight along mid wave
        ctx.strokeStyle = "rgba(235, 250, 255, 0.62)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 10) {
          const y = waveY(x, idleT);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Wake foam behind floating coconut
        for (let i = 0; i < wake.length; i++) {
          const wk = wake[i];
          ctx.strokeStyle = "rgba(240, 252, 255, " + (wk.life * 0.65) + ")";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(wk.x, wk.y, wk.r * 1.6, wk.r * 0.45, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Expanding surface splash ripples
        for (let i = 0; i < ripples.length; i++) {
          const rp = ripples[i];
          ctx.strokeStyle = "rgba(245, 253, 255, " + (rp.life * 0.78) + ")";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.rx, rp.ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Hero Coconut (when falling, floating, landing, or sprouted)
        if (phase !== "idle") {
          if (phase === "sprouted") {
            drawCoconutSprout(ctx, coco.x, coco.y, sproutProgress);
          }
          drawFibrousCoconut(ctx, coco.x, coco.y, coco.rot, 0.96);
        }

        // Splash droplets
        for (let i = 0; i < splashes.length; i++) {
          const p = splashes[i];
          ctx.fillStyle = "rgba(242, 252, 255, " + clamp(p.life, 0, 1) + ")";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }

        // 6. Front translucent wave swell (gives true depth around coconut!)
        const seaFront = ctx.createLinearGradient(0, 310, 0, H);
        seaFront.addColorStop(0, "rgba(48, 178, 204, 0.56)");
        seaFront.addColorStop(1, "rgba(18, 98, 130, 0.85)");
        ctx.fillStyle = seaFront;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 12) {
          const y = 326 + Math.sin(x * 0.025 - idleT * 3.1 + 1.8) * 7.5 + Math.cos(x * 0.045 - idleT * 2.0) * 3;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, 326 + Math.sin(W * 0.025 - idleT * 3.1 + 1.8) * 7.5 + Math.cos(W * 0.045 - idleT * 2.0) * 3);
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        // Soft wave-crest sparkles on front swell
        ctx.strokeStyle = "rgba(235, 252, 255, 0.42)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 12) {
          const y = 326 + Math.sin(x * 0.025 - idleT * 3.1 + 1.8) * 7.5 + Math.cos(x * 0.045 - idleT * 2.0) * 3;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.lineTo(W, 326 + Math.sin(W * 0.025 - idleT * 3.1 + 1.8) * 7.5 + Math.cos(W * 0.045 - idleT * 2.0) * 3);
        ctx.stroke();

        // Beach grass tufts on left & right dunes
        drawGrassTuft(ctx, 32, 254, 20, breeze * 40, "#3b7d3b", "#64ab4f");
        drawGrassTuft(ctx, 56, 260, 16, breeze * 36, "#3b7d3b", "#64ab4f");
        drawGrassTuft(ctx, 790, 262, 18, breeze * 36, "#3b7d3b", "#64ab4f");
        drawGrassTuft(ctx, 822, 268, 22, breeze * 40, "#3b7d3b", "#64ab4f");

        drawBookVignette(ctx);
        drawHintPill(ctx, phase === "sprouted" ? "轻点画面再漂一次" : (phase === "idle" ? "轻点画面或按钮 · 推入海浪" : ""), (phase === "idle" || phase === "sprouted") ? 0.92 : 0);
      }

      reset();
      return { reset: reset, trigger: trigger, update: update, draw: draw };
    }

    // ====== 场景 3：苍耳 · 搭动物顺风车 ======
    function createCockleburScene() {
      const rng = seededRng(88421);
      const autumnLeaves = [];
      for (let i = 0; i < 18; i++) {
        autumnLeaves.push({
          x: 30 + rng() * (W - 60),
          y: 300 + rng() * 82,
          rot: rng() * Math.PI * 2,
          c: rng() > 0.5 ? "#d98236" : (rng() > 0.5 ? "#e3ae42" : "#b85c32")
        });
      }

      // 4 hero burrs that attach to the Shiba Inu puppy + 6 static bush burrs
      const staticBurrs = [
        { ox: -36, oy: -66 }, { ox: -18, oy: -82 }, { ox: 12, oy: -76 },
        { ox: -42, oy: -38 }, { ox: 34, oy: -48 }, { ox: 26, oy: -68 }
      ];
      const dogSlots = [
        { dx: -16, dy: -22 }, // upper back
        { dx: -2, dy: -20 },  // mid back
        { dx: -28, dy: -16 }, // hind flank
        { dx: -38, dy: -32 }  // curled tail
      ];

      let active = false;
      let elapsed = 0;
      let phase = "idle"; // idle | running | shaking | sprouted
      let dog = { x: 76, y: 312, runCycle: 0, shakeTime: 0 };
      let bushSway = 0;
      let bushVel = 0;
      let burrs = [];
      let dusts = [];
      let snapFlash = 0;

      function reset() {
        active = false;
        elapsed = 0;
        phase = "idle";
        dog = { x: 76, y: 312, runCycle: 0, shakeTime: 0 };
        bushSway = 0;
        bushVel = 0;
        dusts = [];
        snapFlash = 0;
        burrs = [
          { x: 204, y: 268, vx: 0, vy: 0, rot: 0.2, state: "bush", slot: 0, sprout: 0, bounces: 0 },
          { x: 222, y: 256, vx: 0, vy: 0, rot: -0.3, state: "bush", slot: 1, sprout: 0, bounces: 0 },
          { x: 238, y: 274, vx: 0, vy: 0, rot: 0.5, state: "bush", slot: 2, sprout: 0, bounces: 0 },
          { x: 214, y: 286, vx: 0, vy: 0, rot: -0.1, state: "bush", slot: 3, sprout: 0, bounces: 0 }
        ];
      }

      function trigger() {
        if (active && phase === "sprouted") reset();
        if (active && phase !== "idle") return;
        active = true;
        elapsed = 0;
        phase = "running";
      }

      function update(dt, idleT) {
        // Spring-damper for cocklebur bush
        bushVel += (-bushSway * 34 - bushVel * 5.2) * dt;
        bushSway += bushVel * dt;
        if (snapFlash > 0) snapFlash = Math.max(0, snapFlash - dt * 2.2);

        // Dust puffs
        for (let i = dusts.length - 1; i >= 0; i--) {
          const d = dusts[i];
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.r += 14 * dt;
          d.life -= dt * 1.6;
          if (d.life <= 0) dusts.splice(i, 1);
        }

        if (!active) return;
        elapsed += dt;

        if (phase === "running") {
          const speed = 195;
          dog.x += speed * dt;
          dog.runCycle += dt * 13.5;

          // Kick up trail dust behind paws
          if (Math.random() < dt * 16) {
            dusts.push({
              x: dog.x - 24 + (Math.random() - 0.5) * 12,
              y: dog.y + 12,
              vx: -28 - Math.random() * 24,
              vy: -14 - Math.random() * 14,
              r: 3 + Math.random() * 3,
              life: 0.7
            });
          }

          // Brush past cocklebur bush around x = 218
          if (dog.x >= 198 && dog.x <= 242 && burrs[0].state === "bush") {
            bushVel = 4.6;
            snapFlash = 1.0;
            for (let i = 0; i < burrs.length; i++) {
              burrs[i].state = "attached";
            }
          }

          // Attach burrs smoothly to Shiba's back & tail
          const bob = -Math.abs(Math.sin(dog.runCycle)) * 7;
          for (let i = 0; i < burrs.length; i++) {
            if (burrs[i].state === "attached") {
              const sl = dogSlots[burrs[i].slot];
              burrs[i].x = dog.x + sl.dx;
              burrs[i].y = dog.y + bob + sl.dy;
              burrs[i].rot = Math.sin(dog.runCycle + i) * 0.18;
            }
          }

          if (dog.x >= 638) {
            phase = "shaking";
            dog.shakeTime = 0;
          }
        } else if (phase === "shaking") {
          dog.shakeTime += dt;
          const sh = Math.sin(dog.shakeTime * 34) * 5;
          // At 0.42s into shake, fling the burrs off!
          if (dog.shakeTime >= 0.36 && burrs[0].state === "attached") {
            for (let i = 0; i < burrs.length; i++) {
              const b = burrs[i];
              b.state = "falling";
              const dir = i % 2 === 0 ? -1 : 1;
              b.vx = dir * (58 + i * 24) + (Math.random() - 0.5) * 30;
              b.vy = -135 - Math.random() * 65;
            }
          }
          for (let i = 0; i < burrs.length; i++) {
            const b = burrs[i];
            if (b.state === "attached") {
              const sl = dogSlots[b.slot];
              b.x = dog.x + sl.dx + sh;
              b.y = dog.y + sl.dy;
            } else if (b.state === "falling") {
              b.vy += 520 * dt;
              b.x += b.vx * dt;
              b.y += b.vy * dt;
              b.rot += (b.vx > 0 ? 6 : -6) * dt;
              const gy = 330 + (i % 3) * 8;
              if (b.y >= gy) {
                b.y = gy;
                if (b.bounces < 2) {
                  b.vy = -Math.abs(b.vy) * 0.36;
                  b.vx *= 0.55;
                  b.bounces++;
                } else {
                  b.vx = 0; b.vy = 0;
                  b.state = "landed";
                }
              }
            }
          }
          if (dog.shakeTime >= 1.25) {
            phase = "sprouted";
          }
        } else if (phase === "sprouted") {
          for (let i = 0; i < burrs.length; i++) {
            const b = burrs[i];
            if (b.state === "falling") {
              b.vy += 520 * dt;
              b.x += b.vx * dt;
              b.y += b.vy * dt;
              const gy = 330 + (i % 3) * 8;
              if (b.y >= gy) { b.y = gy; b.state = "landed"; }
            } else if (b.state === "landed") {
              b.sprout = clamp(b.sprout + dt * 0.9, 0, 1.3);
            }
          }
        }
      }

      function drawHookedBurr(ctx, x, y, rot, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(scale || 1, scale || 1);

        // 16 tiny outward-radiating J-hooked spines!
        ctx.strokeStyle = "#6e5c2c";
        ctx.lineWidth = 1.15;
        ctx.lineCap = "round";
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          const bx = Math.cos(a) * 6.5, by = Math.sin(a) * 5.0;
          const tx = Math.cos(a) * 11.2, ty = Math.sin(a) * 9.5;
          // Hook curl at tip
          const hx = tx + Math.cos(a + 1.55) * 2.6;
          const hy = ty + Math.sin(a + 1.55) * 2.6;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(tx, ty);
          ctx.quadraticCurveTo(tx + Math.cos(a + 0.6) * 2.2, ty + Math.sin(a + 0.6) * 2.2, hx, hy);
          ctx.stroke();
        }

        // Textured olive-tan oval fruit body
        const bg = ctx.createRadialGradient(-2, -2, 1, 0, 0, 8);
        bg.addColorStop(0, "#b8a156");
        bg.addColorStop(0.65, "#877234");
        bg.addColorStop(1, "#5c4c1f");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.ellipse(0, 0, 7.6, 5.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      function drawCockleburLeaf(ctx, x, y, ang, sc) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.scale(sc, sc);
        const lg = ctx.createLinearGradient(0, 0, 0, -34);
        lg.addColorStop(0, "#2f6b31");
        lg.addColorStop(0.6, "#4f913d");
        lg.addColorStop(1, "#72b04d");
        ctx.fillStyle = lg;
        ctx.strokeStyle = "#245427";
        ctx.lineWidth = 1;
        // 3-lobed palmate serrated cocklebur leaf
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-14, -4, -18, -14);
        ctx.lineTo(-13, -15);
        ctx.quadraticCurveTo(-16, -24, -8, -26);
        ctx.lineTo(-6, -22);
        ctx.quadraticCurveTo(0, -36, 0, -36);
        ctx.quadraticCurveTo(5, -26, 6, -22);
        ctx.lineTo(9, -26);
        ctx.quadraticCurveTo(16, -23, 13, -15);
        ctx.lineTo(18, -14);
        ctx.quadraticCurveTo(13, -3, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Crisp botanical leaf veins
        ctx.strokeStyle = "rgba(210, 238, 170, 0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -1); ctx.lineTo(0, -31);
        ctx.moveTo(0, -8); ctx.lineTo(-12, -16);
        ctx.moveTo(0, -8); ctx.lineTo(12, -16);
        ctx.moveTo(0, -16); ctx.lineTo(-7, -23);
        ctx.moveTo(0, -16); ctx.lineTo(7, -23);
        ctx.stroke();
        ctx.restore();
      }

      function drawCockleburBush(ctx, bx, by, idleT) {
        const sw = Math.sin(idleT * 1.5) * 0.03 + bushSway * 0.14;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(sw);

        // Ground shadow
        ctx.fillStyle = "rgba(42, 58, 28, 0.22)";
        ctx.beginPath(); ctx.ellipse(0, 6, 56, 11, 0, 0, Math.PI * 2); ctx.fill();

        // Woody branching stems
        ctx.strokeStyle = "#5c4d32";
        ctx.lineCap = "round";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(0, 2); ctx.quadraticCurveTo(-8, -32, -32, -62);
        ctx.moveTo(0, 2); ctx.quadraticCurveTo(4, -38, 8, -82);
        ctx.moveTo(0, 2); ctx.quadraticCurveTo(18, -28, 38, -54);
        ctx.stroke();

        // Layered serrated leaves
        drawCockleburLeaf(ctx, -32, -52, -0.75, 1.05);
        drawCockleburLeaf(ctx, 32, -48, 0.72, 1.0);
        drawCockleburLeaf(ctx, -18, -72, -0.35, 1.12);
        drawCockleburLeaf(ctx, 18, -72, 0.38, 1.08);
        drawCockleburLeaf(ctx, 0, -82, 0.02, 1.18);
        drawCockleburLeaf(ctx, -38, -26, -1.05, 0.92);
        drawCockleburLeaf(ctx, 38, -26, 1.02, 0.92);
        drawCockleburLeaf(ctx, -8, -42, -0.2, 1.0);
        drawCockleburLeaf(ctx, 14, -38, 0.28, 0.95);

        // Static decorative bush burrs
        for (let i = 0; i < staticBurrs.length; i++) {
          drawHookedBurr(ctx, staticBurrs[i].ox, staticBurrs[i].oy, i * 0.6, 0.88);
        }
        ctx.restore();
      }

      function drawShibaLeg(ctx, hipX, hipY, upperAng, lowerAng, isFar) {
        ctx.save();
        ctx.translate(hipX, hipY);
        const coat = isFar ? "#b96d2b" : "#de8c3e";
        const pawCol = isFar ? "#e6d8c0" : "#fff7e8";
        // Upper leg
        ctx.rotate(upperAng);
        ctx.fillStyle = coat;
        ctx.beginPath();
        ctx.roundRect(-6.5, -4, 13, 22, 6);
        ctx.fill();
        // Lower leg
        ctx.translate(0, 16);
        ctx.rotate(lowerAng);
        ctx.fillStyle = coat;
        ctx.beginPath();
        ctx.roundRect(-4.8, -2, 9.6, 17, 4.5);
        ctx.fill();
        // Cream sock & cute paw
        ctx.fillStyle = pawCol;
        ctx.beginPath();
        ctx.ellipse(2.5, 14.5, 7, 4.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      function drawShibaPuppy(ctx, x, y, idleT) {
        const isRunning = phase === "running";
        const isShaking = phase === "shaking";
        const bob = isRunning ? -Math.abs(Math.sin(dog.runCycle)) * 7.5 : Math.sin(idleT * 3.2) * 1.3;
        const bodyTilt = isRunning ? Math.cos(dog.runCycle) * 0.08 : 0;
        const shakeX = isShaking ? Math.sin(dog.shakeTime * 36) * 4.5 : 0;
        const shakeTilt = isShaking ? Math.sin(dog.shakeTime * 36) * 0.08 : 0;

        ctx.save();
        ctx.translate(x + shakeX, y + bob);

        // Soft ground contact shadow
        ctx.fillStyle = "rgba(62, 52, 34, 0.2)";
        ctx.beginPath();
        ctx.ellipse(0, 26 - bob, isRunning ? 38 : 34, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(bodyTilt + shakeTilt);

        // Articulated gallop angles
        const fA = isRunning ? Math.sin(dog.runCycle) * 0.65 : 0.08;
        const fB = isRunning ? Math.sin(dog.runCycle + 0.7) * 0.65 : -0.05;
        const bA = isRunning ? Math.sin(dog.runCycle + Math.PI) * 0.62 : -0.1;
        const bB = isRunning ? Math.sin(dog.runCycle + Math.PI + 0.7) * 0.62 : 0.05;

        // 1. Far legs
        drawShibaLeg(ctx, -20, -2, bB, isRunning ? Math.max(0, -bB) * 0.6 : 0.1, true);
        drawShibaLeg(ctx, 18, -2, fB, isRunning ? Math.max(0, fB) * 0.5 : -0.05, true);

        // 2. Fluffy curled Shiba tail (wagging happily!)
        const tailWag = Math.sin(idleT * (isRunning ? 14 : 7)) * 0.18 + (isShaking ? Math.sin(dog.shakeTime * 40) * 0.35 : 0);
        ctx.save();
        ctx.translate(-30, -14);
        ctx.rotate(-0.35 + tailWag);
        ctx.fillStyle = "#de8c3e";
        ctx.beginPath();
        ctx.arc(-8, -10, 13, 0.2, Math.PI * 1.65);
        ctx.arc(-4, -10, 6.5, Math.PI * 1.65, 0.2, true);
        ctx.closePath();
        ctx.fill();
        // Cream fluffy tail tip
        ctx.fillStyle = "#fff5e2";
        ctx.beginPath(); ctx.arc(-4, -19, 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // 3. Plump sculpted torso (cinnamon back + cream urajiro belly/chest)
        const bodyG = ctx.createLinearGradient(0, -26, 0, 14);
        bodyG.addColorStop(0, "#e89b4c");
        bodyG.addColorStop(0.58, "#d98234");
        bodyG.addColorStop(1, "#c46e26");
        ctx.fillStyle = bodyG;
        ctx.beginPath();
        ctx.ellipse(-2, -8, 34, 18.5, -0.04, 0, Math.PI * 2);
        ctx.fill();

        // Cream chest fluff & belly urajiro
        ctx.fillStyle = "#fff5e4";
        ctx.beginPath();
        ctx.ellipse(16, -2, 18, 13, 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-4, 4, 22, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // 4. Near legs
        drawShibaLeg(ctx, -24, -1, bA, isRunning ? Math.max(0, -bA) * 0.65 : 0.08, false);
        drawShibaLeg(ctx, 14, -1, fA, isRunning ? Math.max(0, fA) * 0.55 : -0.04, false);

        // 5. Red leather collar + gleaming golden jingle bell
        ctx.save();
        ctx.translate(22, -16);
        ctx.rotate(0.45);
        ctx.strokeStyle = "#c9382e";
        ctx.lineWidth = 5.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-10, -8);
        ctx.quadraticCurveTo(2, 3, 12, 8);
        ctx.stroke();
        // Golden bell
        const bellG = ctx.createRadialGradient(9, 11, 1, 10, 12, 5.5);
        bellG.addColorStop(0, "#fff4b0");
        bellG.addColorStop(0.5, "#f2bf38");
        bellG.addColorStop(1, "#b57d14");
        ctx.fillStyle = bellG;
        ctx.beginPath(); ctx.arc(10, 12, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // 6. Expressive 3D Shiba Inu Head
        ctx.save();
        ctx.translate(30, -25);
        ctx.rotate(isShaking ? Math.sin(dog.shakeTime * 38) * 0.22 : (isRunning ? 0.08 : -0.04));

        // Back ear (far)
        ctx.fillStyle = "#c9742c";
        ctx.beginPath();
        ctx.moveTo(2, -14); ctx.lineTo(11, -31); ctx.lineTo(16, -11); ctx.closePath();
        ctx.fill();

        // Main fluffy head silhouette
        const headG = ctx.createRadialGradient(-4, -8, 3, 0, 0, 22);
        headG.addColorStop(0, "#f0a95b");
        headG.addColorStop(0.7, "#db8538");
        headG.addColorStop(1, "#c46d25");
        ctx.fillStyle = headG;
        ctx.beginPath();
        ctx.ellipse(0, -1, 20.5, 17.5, -0.08, 0, Math.PI * 2);
        ctx.fill();

        // Cream cheeks & muzzle urajiro mask
        ctx.fillStyle = "#fff7e8";
        ctx.beginPath();
        ctx.ellipse(8, 4.5, 14.5, 10.5, 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-3, 5, 11, 8.5, -0.15, 0, Math.PI * 2);
        ctx.fill();

        // Sculpted snout
        ctx.fillStyle = "#fff7e8";
        ctx.beginPath();
        ctx.ellipse(19, 2.5, 9.5, 6.8, 0.08, 0, Math.PI * 2);
        ctx.fill();

        // Cute pink happy tongue when running/idle
        ctx.fillStyle = "#ef7d88";
        ctx.beginPath();
        ctx.ellipse(19, 9.5, 4.2, 5.2, 0.25, 0, Math.PI * 2);
        ctx.fill();
        // Happy curved smile line
        ctx.strokeStyle = "#4d2f1a";
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(11, 6.5);
        ctx.quadraticCurveTo(17, 10.5, 24, 6.5);
        ctx.stroke();

        // Glossy dark nose with tiny highlight
        ctx.fillStyle = "#2b1c14";
        ctx.beginPath(); ctx.ellipse(27, 0.2, 4.2, 3.1, -0.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath(); ctx.arc(26.2, -0.9, 1.1, 0, Math.PI * 2); ctx.fill();

        // Bright glossy dark eye + catchlight + Shiba cream eyebrow dot
        ctx.fillStyle = "#fff5e0";
        ctx.beginPath(); ctx.ellipse(9.5, -9.5, 3.2, 2.0, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#221712";
        ctx.beginPath(); ctx.arc(11.2, -3.2, 3.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(12.2, -4.4, 1.2, 0, Math.PI * 2); ctx.fill();

        // Near upright triangular ear with soft pink inner ear
        ctx.fillStyle = "#de8a3c";
        ctx.beginPath();
        ctx.moveTo(-12, -10); ctx.lineTo(-9, -32); ctx.lineTo(3, -15); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#f4b9b4";
        ctx.beginPath();
        ctx.moveTo(-9.5, -13); ctx.lineTo(-8.2, -26); ctx.lineTo(-1, -15.5); ctx.closePath();
        ctx.fill();

        ctx.restore(); // end head

        // Cute curved shake motion arcs when shaking off burrs!
        if (isShaking) {
          ctx.strokeStyle = "rgba(255, 250, 232, 0.85)";
          ctx.lineWidth = 2.2;
          ctx.lineCap = "round";
          for (let side = -1; side <= 1; side += 2) {
            for (let k = 0; k < 2; k++) {
              const r = 46 + k * 10;
              ctx.beginPath();
              ctx.arc(0, -14, r, side > 0 ? -0.55 : Math.PI - 0.55, side > 0 ? 0.35 : Math.PI + 0.35);
              ctx.stroke();
            }
          }
        }

        ctx.restore();
      }

      function drawMagnifierInset(ctx) {
        const cx = 768, cy = 84, r = 54;
        ctx.save();
        // Drop shadow
        ctx.fillStyle = "rgba(48, 38, 22, 0.22)";
        ctx.beginPath(); ctx.arc(cx + 3, cy + 5, r + 4, 0, Math.PI * 2); ctx.fill();

        // Wooden handle extending lower-right
        ctx.save();
        ctx.translate(cx + r * 0.72, cy + r * 0.72);
        ctx.rotate(Math.PI * 0.25);
        const hg = ctx.createLinearGradient(0, -5, 0, 5);
        hg.addColorStop(0, "#8f5c34"); hg.addColorStop(0.5, "#6b4020"); hg.addColorStop(1, "#4a2a12");
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.roundRect(-2, -5.5, 30, 11, 5); ctx.fill();
        ctx.restore();

        // Clip inside lens
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();

        // Warm creamy botanical close-up backdrop
        const bg = ctx.createRadialGradient(cx - 12, cy - 12, 5, cx, cy, r);
        bg.addColorStop(0, "#fffdf5");
        bg.addColorStop(1, "#f2e6cc");
        ctx.fillStyle = bg;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

        // Enlarged golden Shiba fur strands curving across bottom-right
        for (let i = 0; i < 11; i++) {
          ctx.strokeStyle = i % 2 === 0 ? "#d9893c" : "#eab068";
          ctx.lineWidth = 3.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(cx - 46 + i * 8, cy + 54);
          ctx.quadraticCurveTo(cx - 14 + i * 7, cy + 16 - (i % 3) * 6, cx + 26 + i * 5, cy - 8 + i * 3);
          ctx.stroke();
        }

        // Enlarged cocklebur edge + giant detailed J-hooks snagging fur strands!
        ctx.fillStyle = "#8a7536";
        ctx.beginPath(); ctx.arc(cx - 32, cy - 18, 34, 0, Math.PI * 2); ctx.fill();

        const hookAngles = [-0.25, 0.08, 0.42, 0.76, 1.08];
        ctx.strokeStyle = "#5c4a1d";
        ctx.lineWidth = 3.0;
        ctx.lineCap = "round";
        for (let i = 0; i < hookAngles.length; i++) {
          const a = hookAngles[i];
          const sx = cx - 32 + Math.cos(a) * 30;
          const sy = cy - 18 + Math.sin(a) * 30;
          const tx = cx - 32 + Math.cos(a) * 56;
          const ty = cy - 18 + Math.sin(a) * 56;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(tx, ty);
          // Distinct curled J-hook gripping fur!
          ctx.arc(tx + Math.cos(a + 1.5) * 6.5, ty + Math.sin(a + 1.5) * 6.5, 6.5, a - 1.5, a + 1.6);
          ctx.stroke();
        }

        // Glass reflection arc
        ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(cx, cy, r - 8, -Math.PI * 0.85, -Math.PI * 0.35); ctx.stroke();
        ctx.restore();

        // Brass loupe bezel ring
        const rimG = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
        rimG.addColorStop(0, "#f2d68a");
        rimG.addColorStop(0.5, "#b88a35");
        rimG.addColorStop(1, "#7d591a");
        ctx.strokeStyle = rimG;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

        // Subtle highlight pulse when burrs attach
        if (snapFlash > 0) {
          ctx.strokeStyle = "rgba(255, 238, 150, " + snapFlash + ")";
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx, cy, r + 5 + (1 - snapFlash) * 10, 0, Math.PI * 2); ctx.stroke();
        }

        // Neat storybook caption pill under loupe
        ctx.fillStyle = "rgba(255, 250, 238, 0.9)";
        ctx.beginPath(); ctx.roundRect(cx - 46, cy + r + 7, 92, 20, 10); ctx.fill();
        ctx.fillStyle = "#594626";
        ctx.font = "600 11px -apple-system, 'PingFang SC', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("倒钩勾住绒毛", cx, cy + r + 17.5);
        ctx.restore();
      }

      function draw(ctx, idleT) {
        // 1. Crisp autumn woodland sky
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#b8dcf0");
        sky.addColorStop(0.45, "#e7f0dc");
        sky.addColorStop(0.85, "#faecd0");
        sky.addColorStop(1, "#f4e1bc");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // Warm slanting autumn sunbeams
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const bx = 90 + i * 165;
          const beam = ctx.createLinearGradient(bx, 0, bx + 120, 320);
          beam.addColorStop(0, "rgba(255, 245, 205, 0.24)");
          beam.addColorStop(1, "rgba(255, 245, 205, 0)");
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(bx, 0); ctx.lineTo(bx + 68, 0);
          ctx.lineTo(bx + 190, 340); ctx.lineTo(bx + 90, 340);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // 2. Organic distant autumn woodland ridge
        const ridgeG = ctx.createLinearGradient(0, 175, 0, 275);
        ridgeG.addColorStop(0, "rgba(176, 184, 130, 0.55)");
        ridgeG.addColorStop(1, "rgba(146, 168, 108, 0.72)");
        ctx.fillStyle = ridgeG;
        ctx.beginPath();
        ctx.moveTo(0, 280);
        for (let x = 0; x <= W; x += 20) {
          const y = 222 + Math.sin(x * 0.014 + 0.4) * 22 + Math.cos(x * 0.031) * 12;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, 222 + Math.sin(W * 0.014 + 0.4) * 22 + Math.cos(W * 0.031) * 12);
        ctx.lineTo(W, 280); ctx.closePath(); ctx.fill();

        const trees = [
          { x: 58, y: 230, r: 42, c: "#c9ae66" }, { x: 132, y: 238, r: 34, c: "#9db070" },
          { x: 268, y: 224, r: 46, c: "#d4985a" }, { x: 356, y: 236, r: 38, c: "#8ea668" },
          { x: 468, y: 222, r: 44, c: "#c4a862" }, { x: 558, y: 234, r: 40, c: "#a6b576" },
          { x: 642, y: 228, r: 36, c: "#d29e60" }, { x: 785, y: 234, r: 44, c: "#96ab6b" }
        ];
        for (let i = 0; i < trees.length; i++) {
          const tr = trees[i];
          ctx.fillStyle = "rgba(128, 108, 82, 0.25)";
          ctx.fillRect(tr.x - 3.5, tr.y + 8, 7, 54);
          ctx.fillStyle = tr.c;
          ctx.globalAlpha = 0.52;
          ctx.beginPath();
          ctx.arc(tr.x, tr.y - 4, tr.r, 0, Math.PI * 2);
          ctx.arc(tr.x - tr.r * 0.55, tr.y + 10, tr.r * 0.65, 0, Math.PI * 2);
          ctx.arc(tr.x + tr.r * 0.58, tr.y + 12, tr.r * 0.62, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        // 3. Woodland Meadow & Winding Dirt Path
        const meadowG = ctx.createLinearGradient(0, 258, 0, H);
        meadowG.addColorStop(0, "#9bc06c");
        meadowG.addColorStop(0.5, "#78a653");
        meadowG.addColorStop(1, "#558039");
        ctx.fillStyle = meadowG;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 18) {
          ctx.lineTo(x, 264 + Math.sin(x * 0.008) * 10);
        }
        ctx.lineTo(W, 264 + Math.sin(W * 0.008) * 10);
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        // Warm sunlit dirt trail running horizontally across meadow
        const trailG = ctx.createLinearGradient(0, 300, 0, 372);
        trailG.addColorStop(0, "#dfc596");
        trailG.addColorStop(0.55, "#cfb07c");
        trailG.addColorStop(1, "#b89560");
        ctx.fillStyle = trailG;
        ctx.beginPath();
        ctx.moveTo(0, 306);
        ctx.bezierCurveTo(240, 294, 540, 316, W, 302);
        ctx.lineTo(W, 358);
        ctx.bezierCurveTo(560, 372, 260, 346, 0, 362);
        ctx.closePath();
        ctx.fill();

        // Scattered fallen autumn leaves
        for (let i = 0; i < autumnLeaves.length; i++) {
          const lf = autumnLeaves[i];
          ctx.save();
          ctx.translate(lf.x, lf.y);
          ctx.rotate(lf.rot);
          ctx.fillStyle = lf.c;
          ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        // Grass tufts along trail borders
        for (let x = 24; x < W; x += 62) {
          const sw = Math.sin(idleT * 1.9 + x) * 2.2;
          drawGrassTuft(ctx, x, 298 + Math.sin(x * 0.02) * 5, 14, sw, "#4c7d34", "#72ab48");
          drawGrassTuft(ctx, x + 28, 372 + Math.cos(x * 0.02) * 6, 16, sw, "#3f6e2b", "#659e40");
        }

        // 4. Hero Cocklebur Bush
        drawCockleburBush(ctx, 218, 312, idleT);

        // Trail dust puffs behind puppy
        for (let i = 0; i < dusts.length; i++) {
          const d = dusts[i];
          ctx.fillStyle = "rgba(232, 212, 178, " + clamp(d.life * 0.65, 0, 1) + ")";
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
        }

        // 5. Adorable Fluffy Shiba Inu Puppy
        drawShibaPuppy(ctx, dog.x, dog.y, idleT);

        // 6. Hero Cocklebur Seeds (on bush, riding on puppy's fur, flying off, or sprouting!)
        for (let i = 0; i < burrs.length; i++) {
          const b = burrs[i];
          if (b.state === "landed" && b.sprout > 0) {
            drawSprout(ctx, b.x + 2, b.y + 3, b.sprout, 0.92);
          }
          drawHookedBurr(ctx, b.x, b.y, b.rot, b.state === "attached" ? 0.72 : 0.88);
        }

        // Subtle "啪!" pop label right when burrs attach
        if (snapFlash > 0.15) {
          ctx.save();
          ctx.globalAlpha = snapFlash;
          ctx.fillStyle = "#b85d19";
          ctx.font = "bold 18px -apple-system, 'PingFang SC', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("啪！粘上毛啦", 242, 212 - (1 - snapFlash) * 18);
          ctx.restore();
        }

        // 7. Brass-rimmed Magnifying Glass Close-up Inset
        drawMagnifierInset(ctx);

        drawBookVignette(ctx);
        drawHintPill(ctx, phase === "sprouted" ? "轻点画面让小柴再跑一次" : (phase === "idle" ? "轻点画面或按钮 · 小狗跑过来" : ""), (phase === "idle" || phase === "sprouted") ? 0.92 : 0);
      }

      reset();
      return { reset: reset, trigger: trigger, update: update, draw: draw };
    }

    // ====== 场景 4：凤仙花 · 果荚弹射 ======
    function createBalsamScene() {
      const rng = seededRng(314159);
      const bokehs = [];
      for (let i = 0; i < 16; i++) {
        bokehs.push({
          x: 40 + rng() * (W - 80),
          y: 30 + rng() * 210,
          r: 14 + rng() * 34,
          alpha: 0.08 + rng() * 0.14,
          ph: rng() * 6.28
        });
      }
      const pebbles = [];
      for (let i = 0; i < 26; i++) {
        pebbles.push({
          x: 24 + rng() * (W - 48),
          y: 342 + rng() * 48,
          rx: 3 + rng() * 5,
          ry: 1.8 + rng() * 2.5,
          c: rng() > 0.5 ? "#8b7054" : "#6b533b"
        });
      }

      const POD_X = 338, POD_Y = 194;
      let active = false;
      let elapsed = 0;
      let phase = "idle"; // idle | tension | burst | done
      let stemRecoil = 0;
      let stemVel = 0;
      let valveCurl = 0; // 0 -> 1 tight inward spiral
      let seeds = [];
      let dustSpecks = [];
      let shockR = 0;
      let shockAlpha = 0;
      let touchR = 0;
      let touchAlpha = 0;

      function reset() {
        active = false;
        elapsed = 0;
        phase = "idle";
        stemRecoil = 0;
        stemVel = 0;
        valveCurl = 0;
        seeds = [];
        dustSpecks = [];
        shockR = 0;
        shockAlpha = 0;
        touchR = 0;
        touchAlpha = 0;
      }

      function trigger() {
        if (active && phase === "done") reset();
        if (active && phase !== "idle") return;
        active = true;
        elapsed = 0;
        phase = "tension";
        touchR = 6;
        touchAlpha = 0.95;
      }

      function explodePod() {
        phase = "burst";
        stemVel = -5.2;
        shockR = 8;
        shockAlpha = 0.92;
        seeds = [];
        // 16 plump dark-brown seeds launching across wide parabolic arcs
        const angles = [
          -2.65, -2.42, -2.18, -1.95, -1.72, -1.48, -1.25, -1.05,
          -0.88, -0.72, -0.58, -0.45, -0.34, -0.24, -0.15, -2.82
        ];
        for (let i = 0; i < angles.length; i++) {
          const ang = angles[i] + (Math.random() - 0.5) * 0.1;
          const spd = 250 + Math.random() * 290;
          seeds.push({
            x: POD_X + (Math.random() - 0.5) * 10,
            y: POD_Y + (Math.random() - 0.5) * 8,
            px: POD_X, py: POD_Y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 55,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 16,
            r: 4.3 + Math.random() * 1.3,
            groundY: 334 + (i % 6) * 6.5,
            bounces: 0,
            settled: false,
            settleTime: 0,
            sprout: 0,
            canSprout: i % 3 !== 2
          });
        }
      }

      function update(dt) {
        // Stem recoil spring
        stemVel += (-stemRecoil * 48 - stemVel * 5.8) * dt;
        stemRecoil += stemVel * dt;

        // Soil dust specks
        for (let i = dustSpecks.length - 1; i >= 0; i--) {
          const d = dustSpecks[i];
          d.vy += 260 * dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.life -= dt * 2.2;
          if (d.life <= 0) dustSpecks.splice(i, 1);
        }

        if (!active) return;
        elapsed += dt;

        if (touchAlpha > 0) {
          touchR += 110 * dt;
          touchAlpha = Math.max(0, touchAlpha - dt * 2.8);
        }

        if (phase === "tension") {
          if (elapsed >= 0.16) {
            explodePod();
          }
        } else if (phase === "burst" || phase === "done") {
          valveCurl = clamp(valveCurl + dt * 5.5, 0, 1);
          if (shockAlpha > 0) {
            shockR += 150 * dt;
            shockAlpha = Math.max(0, shockAlpha - dt * 1.15);
          }

          let allSettled = true;
          for (let i = 0; i < seeds.length; i++) {
            const s = seeds[i];
            if (!s.settled) {
              allSettled = false;
              s.px = s.x; s.py = s.y;
              s.vy += 580 * dt;
              s.x += s.vx * dt;
              s.y += s.vy * dt;
              s.rot += s.vrot * dt;

              // Keep within canvas bounds nicely
              if (s.x < 24) { s.x = 24; s.vx = Math.abs(s.vx) * 0.45; }
              if (s.x > W - 24) { s.x = W - 24; s.vx = -Math.abs(s.vx) * 0.45; }

              if (s.y >= s.groundY) {
                s.y = s.groundY;
                if (s.bounces < 2 && Math.abs(s.vy) > 55) {
                  // Kick up tiny soil dust specks
                  for (let k = 0; k < 3; k++) {
                    dustSpecks.push({
                      x: s.x, y: s.groundY,
                      vx: (Math.random() - 0.5) * 60,
                      vy: -30 - Math.random() * 45,
                      r: 1.5 + Math.random() * 1.5,
                      life: 0.75
                    });
                  }
                  s.vy = -Math.abs(s.vy) * 0.36;
                  s.vx *= 0.56;
                  s.vrot *= 0.6;
                  s.bounces++;
                } else {
                  s.vy = 0;
                  s.vx *= Math.pow(0.05, dt);
                  s.x += s.vx * dt;
                  if (Math.abs(s.vx) < 8) {
                    s.vx = 0; s.vrot = 0;
                    s.settled = true;
                    s.settleTime = elapsed;
                  }
                }
              }
            } else if (s.canSprout && elapsed - s.settleTime > 0.35) {
              s.sprout = clamp((elapsed - s.settleTime - 0.35) / 0.85, 0, 1.3);
            }
          }
          if (allSettled && elapsed > 2.2) {
            phase = "done";
          }
        }
      }

      function drawBalsamLeaf(ctx, x, y, ang, len, flip) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        if (flip) ctx.scale(1, -1);

        const g = ctx.createLinearGradient(0, 0, len, 0);
        g.addColorStop(0, "#2d6e34");
        g.addColorStop(0.55, "#4a9442");
        g.addColorStop(1, "#72b856");
        ctx.fillStyle = g;
        ctx.strokeStyle = "#235428";
        ctx.lineWidth = 1;

        // Serrated lanceolate leaf
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(len * 0.25, -len * 0.26, len * 0.68, -len * 0.24, len, 0);
        ctx.bezierCurveTo(len * 0.68, len * 0.24, len * 0.25, len * 0.26, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Central midrib & feathering lateral veins
        ctx.strokeStyle = "rgba(210, 242, 178, 0.62)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(3, 0); ctx.lineTo(len * 0.92, 0);
        for (let v = 1; v <= 4; v++) {
          const vx = len * (v * 0.18);
          ctx.moveTo(vx, 0); ctx.lineTo(vx + 8, -len * 0.12);
          ctx.moveTo(vx, 0); ctx.lineTo(vx + 8, len * 0.12);
        }
        ctx.stroke();
        ctx.restore();
      }

      function drawBalsamFlower(ctx, x, y, scale, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot || 0);
        ctx.scale(scale, scale);

        // Outer ruffled rose petals
        const outerCols = ["#e46489", "#eb7698", "#df5980", "#ee82a2", "#e36085"];
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 - 0.3;
          ctx.save();
          ctx.rotate(a);
          const pg = ctx.createRadialGradient(0, -10, 2, 0, -12, 18);
          pg.addColorStop(0, "#ffd8e4");
          pg.addColorStop(0.55, outerCols[i]);
          pg.addColorStop(1, "#c43d67");
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(-13, -8, -14, -24, 0, -25);
          ctx.bezierCurveTo(14, -24, 13, -8, 0, 0);
          ctx.fill();
          ctx.restore();
        }
        // Inner smaller pale-pink ruffled petals
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + 0.32;
          ctx.save();
          ctx.rotate(a);
          ctx.fillStyle = "rgba(255, 214, 228, 0.85)";
          ctx.beginPath();
          ctx.ellipse(0, -9, 5.5, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Deep rose throat & golden stamen center
        ctx.fillStyle = "#b02b54";
        ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffe57a";
        ctx.beginPath(); ctx.arc(0, 0, 2.3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      function drawSpindlePod(ctx, x, y, ang, scale, highlightPulse) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.scale(scale, scale);

        // Plump spindle-shaped green seed pod (5-valve capsule)
        const pg = ctx.createLinearGradient(0, -13, 0, 14);
        pg.addColorStop(0, "#9be068");
        pg.addColorStop(0.45, "#60b03e");
        pg.addColorStop(1, "#337024");
        ctx.fillStyle = pg;
        ctx.strokeStyle = "#24541a";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.bezierCurveTo(-16, -15, 16, -15, 26, 0);
        ctx.bezierCurveTo(16, 15, -16, 15, -26, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Longitudinal valve sutures (the 5 spring-loaded seams!)
        ctx.strokeStyle = "rgba(32, 78, 22, 0.55)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-23, 0); ctx.quadraticCurveTo(0, -8, 23, 0);
        ctx.moveTo(-23, 0); ctx.quadraticCurveTo(0, 0, 23, 0);
        ctx.moveTo(-23, 0); ctx.quadraticCurveTo(0, 8, 23, 0);
        ctx.stroke();

        // Glossy sunlit tension highlight
        ctx.strokeStyle = "rgba(236, 255, 198, " + (0.65 + (highlightPulse || 0) * 0.3) + ")";
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-12, -7.5);
        ctx.quadraticCurveTo(0, -10.5, 12, -7.5);
        ctx.stroke();
        ctx.restore();
      }

      // Draw 5 green pod valves genuinely coiling inward into tight botanical spirals!
      function drawCurledValves(ctx, x, y, curl) {
        const p = easeOutBack(clamp(curl, 0, 1));
        const dirs = [-2.4, -1.35, -0.35, 0.72, 1.88];
        ctx.save();
        ctx.translate(x, y);
        for (let v = 0; v < 5; v++) {
          ctx.save();
          ctx.rotate(dirs[v]);
          // Outer peeled ribbon curving into an inward spiral
          const grad = ctx.createLinearGradient(0, 0, 28, 0);
          grad.addColorStop(0, "#4c9636");
          grad.addColorStop(1, "#8bd459");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 4.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          const steps = 26;
          const maxTheta = p * Math.PI * 2.55;
          for (let s = 0; s <= steps; s++) {
            const frac = s / steps;
            const theta = frac * maxTheta;
            const rad = lerp(18, 3.2, frac) * (0.4 + 0.6 * p);
            const sx = 12 + frac * 22 * (1 - p * 0.32) + Math.cos(theta) * rad * 0.85;
            const sy = Math.sin(theta) * rad * 0.85;
            if (s === 0) ctx.moveTo(0, 0);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
          // Inner pale highlight along coiled valve
          ctx.strokeStyle = "rgba(225, 252, 185, 0.6)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
        }
        // Central pale seed column remnant
        ctx.fillStyle = "#c8e0a4";
        ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      function draw(ctx, idleT) {
        const breeze = Math.sin(idleT * 1.6) * 0.028;

        // 1. Warm sunlit cottage garden sky
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#cbeaf6");
        sky.addColorStop(0.45, "#eff4dc");
        sky.addColorStop(0.82, "#fbf1d6");
        sky.addColorStop(1, "#f4e6c4");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // Soft garden sunlight bokeh circles
        for (let i = 0; i < bokehs.length; i++) {
          const bk = bokehs[i];
          const a = bk.alpha * (0.75 + 0.25 * Math.sin(idleT * 1.4 + bk.ph));
          ctx.fillStyle = "rgba(255, 252, 224, " + a + ")";
          ctx.beginPath(); ctx.arc(bk.x, bk.y, bk.r, 0, Math.PI * 2); ctx.fill();
        }

        // 2. Softly out-of-focus warm cedar garden picket fence
        ctx.save();
        ctx.fillStyle = "rgba(214, 186, 150, 0.55)";
        ctx.fillRect(0, 212, W, 14);
        ctx.fillRect(0, 282, W, 14);
        for (let px = 12; px < W; px += 48) {
          const pg = ctx.createLinearGradient(px, 160, px + 34, 160);
          pg.addColorStop(0, "rgba(226, 200, 166, 0.62)");
          pg.addColorStop(0.7, "rgba(210, 180, 144, 0.58)");
          pg.addColorStop(1, "rgba(186, 154, 118, 0.55)");
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.moveTo(px, 326);
          ctx.lineTo(px, 174);
          ctx.lineTo(px + 17, 154);
          ctx.lineTo(px + 34, 174);
          ctx.lineTo(px + 34, 326);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Organic blurred sunlit garden foliage backdrop
        const bushPts = [36, 118, 195, 290, 392, 478, 565, 650, 742, 825];
        ctx.fillStyle = "rgba(122, 174, 98, 0.32)";
        ctx.beginPath();
        ctx.moveTo(0, 326);
        for (let i = 0; i < bushPts.length; i++) {
          const bx = bushPts[i];
          const br = 44 + ((i * 19) % 26);
          ctx.arc(bx, 316 - (i % 2) * 8, br, Math.PI, 0);
        }
        ctx.lineTo(W, 326); ctx.closePath(); ctx.fill();

        // 3. Rich Garden Soil Bed & Grass Rim
        const grassRim = ctx.createLinearGradient(0, 314, 0, 344);
        grassRim.addColorStop(0, "#7ab858");
        grassRim.addColorStop(1, "#558c3b");
        ctx.fillStyle = grassRim;
        ctx.fillRect(0, 318, W, 22);

        const soilG = ctx.createLinearGradient(0, 332, 0, H);
        soilG.addColorStop(0, "#785739");
        soilG.addColorStop(0.5, "#5e4128");
        soilG.addColorStop(1, "#452e1b");
        ctx.fillStyle = soilG;
        ctx.beginPath();
        ctx.moveTo(0, 334);
        for (let x = 0; x <= W; x += 24) {
          ctx.lineTo(x, 332 + Math.sin(x * 0.025) * 3.5);
        }
        ctx.lineTo(W, 332 + Math.sin(W * 0.025) * 3.5);
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        ctx.fill();

        // Pebbles in garden soil
        for (let i = 0; i < pebbles.length; i++) {
          const pb = pebbles[i];
          ctx.fillStyle = pb.c;
          ctx.beginPath(); ctx.ellipse(pb.x, pb.y, pb.rx, pb.ry, 0.1, 0, Math.PI * 2); ctx.fill();
        }

        // Soft grass tufts along soil edge
        for (let gx = 20; gx < W; gx += 75) {
          drawGrassTuft(ctx, gx, 332, 15, Math.sin(idleT * 2 + gx) * 2.2, "#468036", "#6eb04d");
        }

        // 4. Hero Garden Balsam Plant (凤仙花)
        const baseX = 296, baseY = 336;
        const swayAng = breeze + stemRecoil * 0.055;
        ctx.save();
        ctx.translate(baseX, baseY);
        ctx.rotate(swayAng);

        // Ground shadow under plant
        ctx.fillStyle = "rgba(42, 26, 12, 0.28)";
        ctx.beginPath(); ctx.ellipse(0, 4, 48, 9, 0, 0, Math.PI * 2); ctx.fill();

        // Fleshy main stem & side branches with rosy node tints
        ctx.lineCap = "round";
        ctx.strokeStyle = "#347233";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-8, -110, 4, -225);
        ctx.stroke();

        ctx.strokeStyle = "#6db356";
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(-1, 0);
        ctx.quadraticCurveTo(-9, -110, 3, -225);
        ctx.stroke();

        // Side branches
        ctx.strokeStyle = "#488c42";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-3, -125); ctx.quadraticCurveTo(-48, -155, -72, -184);
        ctx.moveTo(-1, -148); ctx.quadraticCurveTo(32, -154, 46, -144); // branch holding hero ripe pod!
        ctx.moveTo(1, -178); ctx.quadraticCurveTo(42, -206, 66, -224);
        ctx.stroke();

        // Subtle reddish-rose Impatiens node rings
        ctx.fillStyle = "rgba(196, 88, 110, 0.45)";
        ctx.beginPath(); ctx.ellipse(-3, -125, 5.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-1, -148, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(1, -178, 4.8, 2.5, 0, 0, Math.PI * 2); ctx.fill();

        // Serrated lanceolate leaves
        drawBalsamLeaf(ctx, -4, -68, -2.55, 68, false);
        drawBalsamLeaf(ctx, 2, -78, -0.58, 66, true);
        drawBalsamLeaf(ctx, -6, -122, -2.72, 74, false);
        drawBalsamLeaf(ctx, 3, -126, -0.38, 64, true);
        drawBalsamLeaf(ctx, -48, -168, -2.35, 56, false);
        drawBalsamLeaf(ctx, 26, -196, -0.55, 54, true);
        drawBalsamLeaf(ctx, -2, -210, -2.1, 48, false);
        drawBalsamLeaf(ctx, 6, -215, -0.95, 46, true);

        // 2 companion smaller unripe pods
        drawSpindlePod(ctx, -38, -150, 0.65, 0.72, 0);
        drawSpindlePod(ctx, 48, -208, -0.35, 0.68, 0);

        // 4 layered ruffled pink/magenta balsam flowers
        drawBalsamFlower(ctx, -70, -186, 0.92, -0.2);
        drawBalsamFlower(ctx, 4, -228, 1.05, 0.1);
        drawBalsamFlower(ctx, 68, -226, 0.88, 0.25);
        drawBalsamFlower(ctx, -18, -166, 0.84, -0.15);

        // Hero Ripe Seed Pod (at local offset ~ (42, -142) => world (338, 194))
        const podLocalX = 42, podLocalY = -142;
        if (phase === "idle" || phase === "tension") {
          const jitterX = phase === "tension" ? (Math.random() - 0.5) * 5.5 : 0;
          const jitterY = phase === "tension" ? (Math.random() - 0.5) * 5.5 : 0;
          const pulse = phase === "idle" ? (0.5 + 0.5 * Math.sin(idleT * 4.2)) : 1.0;
          const sc = phase === "tension" ? 1.18 : 1.08 + pulse * 0.03;
          drawSpindlePod(ctx, podLocalX + jitterX, podLocalY + jitterY, 0.22, sc, pulse);
        } else {
          drawCurledValves(ctx, podLocalX, podLocalY, valveCurl);
        }

        ctx.restore(); // end plant transform

        // Touch ripple when clicking/triggering
        if (touchAlpha > 0) {
          ctx.strokeStyle = "rgba(255, 245, 190, " + touchAlpha + ")";
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(POD_X, POD_Y, touchR, 0, Math.PI * 2); ctx.stroke();
        }

        // Burst shockwave ring, starburst & expressive "啪！" callout
        if (shockAlpha > 0) {
          ctx.save();
          ctx.strokeStyle = "rgba(255, 242, 180, " + shockAlpha + ")";
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(POD_X, POD_Y, shockR, 0, Math.PI * 2); ctx.stroke();

          // Delicate starburst rays
          ctx.strokeStyle = "rgba(255, 214, 112, " + (shockAlpha * 0.9) + ")";
          ctx.lineWidth = 2;
          ctx.lineCap = "round";
          for (let r = 0; r < 10; r++) {
            const a = (r / 10) * Math.PI * 2 + 0.2;
            const r1 = shockR * 0.45, r2 = shockR * 0.92;
            ctx.beginPath();
            ctx.moveTo(POD_X + Math.cos(a) * r1, POD_Y + Math.sin(a) * r1);
            ctx.lineTo(POD_X + Math.cos(a) * r2, POD_Y + Math.sin(a) * r2);
            ctx.stroke();
          }

          // Pop callout "啪！"
          const popScale = easeOutBack(clamp((1 - shockAlpha) * 2.4, 0, 1));
          ctx.translate(POD_X + 6, POD_Y - 46 - (1 - shockAlpha) * 18);
          ctx.scale(popScale, popScale);
          ctx.globalAlpha = clamp(shockAlpha * 1.25, 0, 1);
          ctx.font = "900 26px -apple-system, 'PingFang SC', sans-serif";
          ctx.textAlign = "center";
          ctx.lineWidth = 5;
          ctx.strokeStyle = "rgba(255, 252, 240, 0.95)";
          ctx.strokeText("啪！", 0, 0);
          ctx.fillStyle = "#d96b1f";
          ctx.fillText("啪！", 0, 0);
          ctx.restore();
        }

        // Soil dust specks
        for (let i = 0; i < dustSpecks.length; i++) {
          const d = dustSpecks[i];
          ctx.fillStyle = "rgba(116, 84, 52, " + clamp(d.life, 0, 1) + ")";
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
        }

        // 5. Flying, bouncing, settled dark-brown ribbed seeds & sprouting seedlings
        for (let i = 0; i < seeds.length; i++) {
          const s = seeds[i];
          // Subtle launch motion streak while fast in air
          if (!s.settled && s.bounces === 0 && elapsed < 0.7) {
            ctx.strokeStyle = "rgba(255, 244, 210, 0.48)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(s.px, s.py);
            ctx.lineTo(s.x, s.y);
            ctx.stroke();
          }

          if (s.settled && s.canSprout && s.sprout > 0) {
            drawSprout(ctx, s.x, s.y + 1, s.sprout, 0.88);
          }

          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot);
          const sg = ctx.createRadialGradient(-1.5, -1.5, 0.8, 0, 0, s.r);
          sg.addColorStop(0, "#8f5f34");
          sg.addColorStop(0.55, "#59371b");
          sg.addColorStop(1, "#331d0c");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.ellipse(0, 0, s.r * 1.12, s.r * 0.88, 0, 0, Math.PI * 2);
          ctx.fill();
          // Tiny specular highlight dot
          ctx.fillStyle = "rgba(255, 232, 198, 0.4)";
          ctx.beginPath(); ctx.arc(-1.4, -1.4, 1.1, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        drawBookVignette(ctx);
        drawHintPill(ctx, phase === "done" ? "轻点画面再弹一次" : (phase === "idle" ? "轻点成熟果荚或按钮 · 弹射种子" : ""), (phase === "idle" || phase === "done") ? 0.92 : 0);
      }

      reset();
      return { reset: reset, trigger: trigger, update: update, draw: draw };
    }

    // ====== 主控制器：HiDPI 画布 + dt 物理循环 + 点击触发 ======
    const scenes = [
      createDandelionScene(),
      createCoconutScene(),
      createCockleburScene(),
      createBalsamScene()
    ];

    const canvas = document.getElementById("seed-canvas");
    const ctx = canvas.getContext("2d");
    const triggerBtn = document.getElementById("seed-trigger");
    const descEl = document.getElementById("seed-desc");
    const spkSlot = document.getElementById("seed-spk-slot");

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.cursor = "pointer";

    function setMode(i) {
      modeIdx = i;
      const m = SEED_MODES[i];
      scenes[i].reset();
      triggerBtn.textContent = m.btn;
      descEl.textContent = m.desc;
      spkSlot.innerHTML = P1.audio.btn(m.audio, "听种子故事", m.name + "。" + m.desc);
      document.querySelectorAll("#seed-tabs .p1-pill").forEach(function (b, bi) { b.classList.toggle("on", bi === i); });
    }

    function trigger() {
      scenes[modeIdx].trigger();
    }

    document.getElementById("seed-tabs").addEventListener("click", function (e) {
      const b = e.target.closest("[data-si]");
      if (b) setMode(Number(b.dataset.si));
    });
    triggerBtn.addEventListener("click", trigger);
    canvas.addEventListener("click", trigger);
    document.getElementById("seed-reset").addEventListener("click", function () { setMode(modeIdx); });

    setMode(0);

    let lastTs = 0;
    let idleTime = 0;

    function draw(ts) {
      requestAnimationFrame(draw);
      if (root.hidden || !document.getElementById("panel-plant").classList.contains("active")) {
        lastTs = ts;
        return;
      }
      const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 1 / 60;
      lastTs = ts;
      idleTime += dt;

      const scene = scenes[modeIdx];
      scene.update(dt, idleTime);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      scene.draw(ctx, idleTime);
    }
    requestAnimationFrame(draw);
  }


  window.initPlantLab = function () {
    initPhotosynthesis();
    initSeedTravel();
  };
})();

