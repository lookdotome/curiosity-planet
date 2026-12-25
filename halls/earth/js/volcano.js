/* 火山实验室：火山喷发剖面模拟器（高清 Canvas 剖面动画 + 可点击部位标签） */
(function () {
  const W = 1000, H = 660;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const rnd = (a, b) => a + Math.random() * (b - a);

  window.createVolcanoLab = function (opts) {
    const canvas = opts.canvas;
    const ctx = canvas.getContext('2d');
    const S = {
      type: 'shield', visc: 0, press: 1,
      erupting: false, t: 0, clock: 0,
      bombs: [], flows: [], ash: [], bubbles: [], splashes: [], layers: [],
      island: 0, selected: null, shake: 0, active: false, raf: 0, last: 0
    };


    // 绘本插画底图
    const ART = {};
    ['shield', 'strato', 'submarine'].forEach(k => {
      const im = new Image();
      im.src = 'images/storybook/volcano-' + k + '.webp';
      ART[k] = im;
    });
    const artReady = k => ART[k] && ART[k].complete && ART[k].naturalWidth > 0;

    // 插画中的山坡轮廓（逻辑坐标 1000×660）
    const SLOPES = {
      shield: [[0, 330], [227, 285], [318, 266], [386, 248], [455, 214], [500, 206], [545, 217], [614, 247], [682, 267], [780, 300], [1000, 330]],
      strato: [[0, 420], [205, 316], [273, 260], [364, 174], [455, 111], [500, 78], [545, 70], [591, 122], [682, 211], [773, 280], [900, 370], [1000, 410]],
      submarine: [[0, 390], [250, 362], [341, 331], [432, 294], [500, 286], [568, 292], [659, 330], [750, 381], [1000, 400]]
    };
    function slopeY(x, type) {
      const pts = SLOPES[type];
      if (x <= pts[0][0]) return pts[0][1];
      for (let i = 1; i < pts.length; i++) {
        if (x <= pts[i][0]) {
          const a = pts[i - 1], b = pts[i];
          return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
        }
      }
      return pts[pts.length - 1][1];
    }

    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    }

    // ---------- 几何：不同火山类型的外形 ----------
    function geom() {
      if (artReady(S.type)) {
        if (S.type === 'shield') return { cx: 500, base: 340, top: 204, half: 430, craterHalf: 46, sea: null, chamberY: 555 };
        if (S.type === 'strato') return { cx: 500, base: 410, top: 72, half: 360, craterHalf: 36, sea: null, chamberY: 572 };
        return { cx: 500, base: 400, top: 286 - 150 * S.island, half: 280, craterHalf: 34, sea: 204, chamberY: 616 };
      }
      if (S.type === 'shield') return { cx: 500, base: 470, top: 262, half: 420, craterHalf: 58, sea: null, chamberY: 585 };
      if (S.type === 'strato') return { cx: 500, base: 470, top: 150, half: 330, craterHalf: 46, sea: null, chamberY: 590 };
      return { cx: 500, base: 520, top: 520 - 90 - 190 * S.island, half: 300, craterHalf: 40, sea: 300, chamberY: 610 };
    }
    // 山体外轮廓高度：返回 x 处的地表 y
    function surfaceY(x, g) {
      if (artReady(S.type)) {
        let y = slopeY(x, S.type);
        if (S.type === 'submarine' && S.island > 0) {
          const rise = 150 * S.island;
          const d = Math.abs(x - g.cx);
          const k = clamp(1 - d / 180, 0, 1);
          y -= rise * k * k;
        }
        return y;
      }
      const d = Math.abs(x - g.cx);
      if (d <= g.craterHalf) return g.top + 26 * (1 - (d / g.craterHalf) * (d / g.craterHalf)) * 0 + 22;
      if (d >= g.half) return g.base;
      const t = (d - g.craterHalf) / (g.half - g.craterHalf);
      const curve = S.type === 'strato' ? Math.pow(t, .82) : Math.pow(t, 1.25);
      return lerp(g.top, g.base, curve);
    }
    function mountainPath(g) {
      ctx.beginPath();
      ctx.moveTo(g.cx - g.half - 40, g.base);
      for (let x = g.cx - g.half; x <= g.cx + g.half; x += 6) ctx.lineTo(x, surfaceY(x, g));
      ctx.lineTo(g.cx + g.half + 40, g.base);
    }

    // ---------- 状态 ----------
    function reset(keepType) {
      S.erupting = false; S.t = 0;
      S.bombs = []; S.flows = []; S.ash = []; S.bubbles = []; S.splashes = []; S.layers = [];
      S.island = 0; S.shake = 0; S.selected = null;
      if (opts.onStatus) opts.onStatus('准备好了，按下「触发喷发」！');
      if (opts.onHotspot) opts.onHotspot(null);
    }
    function setType(type) {
      if (!window.EARTH_DATA.volcano.types[type]) return;
      S.type = type;
      const d = window.EARTH_DATA.volcano.types[type];
      S.visc = d.visc; S.press = d.press;
      reset();
    }
    function erupt() {
      if (S.erupting) { S.t = 0; }
      S.erupting = true; S.t = 0;
      S.shake = S.press >= 2 ? 1 : .5;
      if (opts.onStatus) opts.onStatus(S.type === 'submarine' ? '海底火山喷发中，咕嘟咕嘟冒泡泡！' : '喷发中！看岩浆怎么冲出火山口');
    }

    // ---------- 粒子 ----------
    function spawn(dt, g) {
      const power = .55 + S.press * .35;
      const craterY = g.top + 22;
      if (S.type === 'submarine') {
        if (Math.random() < dt * (18 + S.press * 14)) S.bubbles.push({ x: g.cx + rnd(-26, 26), y: craterY, r: rnd(3, 9), vy: rnd(-90, -50), drift: rnd(-14, 14), life: 0 });
        if (Math.random() < dt * (10 + S.press * 8)) S.bombs.push({ x: g.cx + rnd(-14, 14), y: craterY, vx: rnd(-70, 70) * power, vy: rnd(-220, -120) * power, r: rnd(4, 9), life: 0, cool: 0, sub: true });
        return;
      }
      const thick = S.visc;
      // 熔岩河 / 熔岩流：沿山坡流下
      const flowRate = thick === 0 ? 9 : thick === 1 ? 5 : 2.2;
      if (Math.random() < dt * flowRate * power * 1.6) {
        const side = Math.random() < .5 ? -1 : 1;
        S.flows.push({ side, d: g.craterHalf * .7, speed: (thick === 0 ? 95 : thick === 1 ? 55 : 26) * rnd(.8, 1.2), w: thick === 0 ? rnd(9, 15) : rnd(12, 20), cool: 0, age: 0 });
      }
      // 火山弹
      const bombRate = thick === 2 || S.press === 2 ? 16 : 7;
      if (Math.random() < dt * bombRate * power) {
        S.bombs.push({ x: g.cx + rnd(-12, 12), y: craterY, vx: rnd(-160, 160) * power, vy: rnd(-520, -280) * power * (thick === 2 ? 1.15 : 1), r: rnd(4, 10), life: 0, cool: 0 });
      }
      // 火山灰：稠岩浆 + 高气压 → 壮观灰柱；稀岩浆灰很少
      const ashRate = (thick === 2 ? 60 : thick === 1 ? 26 : 6) * (.4 + S.press * .45);
      if (Math.random() < dt * ashRate) {
        S.ash.push({ x: g.cx + rnd(-16, 16), y: craterY - 6, vx: rnd(-46, 46), vy: rnd(-230, -120) * power * (thick === 2 ? 1.25 : .9), r: rnd(10, 22), life: 0, max: rnd(3.2, 5.2), tone: Math.random() });
      }
    }

    function update(dt) {
      S.clock += dt;
      const g = geom();
      if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 1.4);
      if (S.erupting) {
        S.t += dt;
        if (S.t > .6) spawn(dt, g);
        if (S.type === 'submarine' && S.t > 1) S.island = clamp(S.island + dt * (.1 + S.press * .03), 0, 1);
        if (S.t > 11) {
          S.erupting = false;
          const msg = S.type === 'submarine' ? (S.island >= .98 ? '新海岛长出海面啦！按「重置」再看一次。' : '喷发停了，火山又长高了一些。再按一次「触发喷发」！') : '喷发结束了，熔岩慢慢冷却成深色的岩石。';
          if (opts.onStatus) opts.onStatus(msg);
        }
      }
      // 火山弹
      for (const b of S.bombs) {
        b.life += dt;
        b.vy += (b.sub ? 160 : 620) * dt;
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.cool = clamp(b.life / 2.2, 0, 1);
        const ground = surfaceY(b.x, g);
        if (b.vy > 0 && b.y >= ground - 2) { b.dead = true; if (S.layers.length < 90) S.layers.push({ x: b.x, y: ground, r: b.r * .8 }); }
        if (b.sub && b.y > g.sea - 4 && b.vy < 0) b.vy *= .6;
      }
      S.bombs = S.bombs.filter(b => !b.dead && b.y < H + 20);
      // 熔岩流
      for (const f of S.flows) {
        f.age += dt;
        const gg = geom();
        f.d += f.speed * dt * (S.erupting ? 1 : .35);
        const x = gg.cx + f.side * f.d;
        if (f.d > gg.half + 30 || x < 10 || x > W - 10) f.dead = true;
        if (!S.erupting) f.cool = clamp(f.cool + dt * .25, 0, 1);
      }
      S.flows = S.flows.filter(f => !f.dead);
      // 火山灰
      for (const a of S.ash) {
        a.life += dt;
        a.vy += 26 * dt;
        a.x += (a.vx * (1 + a.life * .9) + Math.sin(a.life * 1.3 + a.tone * 6) * 22 + 26) * dt;
        a.y += a.vy * dt;
        a.r += dt * 15;
      }
      S.ash = S.ash.filter(a => a.life < a.max);
      // 气泡
      for (const b of S.bubbles) {
        b.life += dt;
        b.y += b.vy * dt; b.x += (b.drift + Math.sin(b.life * 5) * 12) * dt;
        if (b.y < g.sea + 4) b.dead = true;
      }
      S.bubbles = S.bubbles.filter(b => !b.dead);
    }


    // ======================================================================
    //  绘制：绘本级剖面插画（程序化岩石纹理、体积云、有机山体与岩浆）
    // ======================================================================
    const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); };
    const fbm = x => noise1(x) * .55 + noise1(x * 2.13 + 7.7) * .28 + noise1(x * 4.31 + 3.1) * .17;
    const rgba = (r, g, b, a) => 'rgba(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ',' + a + ')';

    // 程序化颗粒纹理（离屏，平铺）
    function makeGrain(kind) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      const img = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const i = (y * 256 + x) * 4;
        const n = Math.random();
        // 细颗粒 + 少量大颗粒
        const v = n < .5 ? 0 : 255;
        const a = Math.pow(Math.abs(n - .5) * 2, 1.6) * (kind === 'fine' ? 70 : 95);
        img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = a;
      }
      g.putImageData(img, 0, 0);
      // 细裂纹与矿物斑点
      for (let k = 0; k < 90; k++) {
        const x = Math.random() * 256, y = Math.random() * 256;
        g.strokeStyle = Math.random() < .5 ? 'rgba(30,18,12,.16)' : 'rgba(255,240,215,.14)';
        g.lineWidth = .6 + Math.random() * 1.1;
        g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + rnd(-8, 8), y + rnd(3, 10), x + rnd(-12, 12), y + rnd(8, 20)); g.stroke();
      }
      for (let k = 0; k < 40; k++) {
        g.fillStyle = Math.random() < .5 ? 'rgba(255,236,200,.18)' : 'rgba(25,15,10,.2)';
        g.beginPath(); g.ellipse(Math.random() * 256, Math.random() * 256, rnd(1.5, 4), rnd(1, 2.6), Math.random() * 3, 0, Math.PI * 2); g.fill();
      }
      return c;
    }
    let grainPat = null, grainFine = null;
    function patterns() {
      if (!grainPat) { grainPat = ctx.createPattern(makeGrain('coarse'), 'repeat'); grainFine = ctx.createPattern(makeGrain('fine'), 'repeat'); }
    }
    function grainFill(alpha, fine) {
      patterns();
      ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = fine ? grainFine : grainPat; ctx.fillRect(-20, -20, W + 40, H + 40); ctx.restore();
    }

    // 柔和体积云：多层软团，顶部暖光、底部冷紫蓝
    function puffCloud(x, y, s, opt) {
      opt = opt || {};
      const lobes = [[-.95, .12, .62], [-.45, -.22, .8], [.15, -.38, .95], [.72, -.12, .72], [1.15, .14, .5], [-.1, .18, 1.05], [.5, .2, .8]];
      ctx.save();
      ctx.globalAlpha *= opt.alpha == null ? 1 : opt.alpha;
      // 底部阴影
      for (const [dx, dy, r] of lobes) {
        const cx = x + dx * 60 * s, cy = y + dy * 40 * s + 10 * s, rr = r * 42 * s;
        const g = ctx.createRadialGradient(cx, cy, rr * .2, cx, cy, rr * 1.15);
        g.addColorStop(0, opt.under || 'rgba(176,184,214,.55)'); g.addColorStop(1, 'rgba(176,184,214,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rr * 1.15, 0, Math.PI * 2); ctx.fill();
      }
      // 主体
      for (const [dx, dy, r] of lobes) {
        const cx = x + dx * 60 * s, cy = y + dy * 40 * s, rr = r * 40 * s;
        const g = ctx.createRadialGradient(cx - rr * .3, cy - rr * .4, rr * .1, cx, cy, rr * 1.1);
        g.addColorStop(0, opt.top || 'rgba(255,253,246,.98)'); g.addColorStop(.55, opt.mid || 'rgba(250,246,238,.9)'); g.addColorStop(1, opt.edge || 'rgba(222,224,236,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rr * 1.1, 0, Math.PI * 2); ctx.fill();
      }
      // 顶部高光
      for (const [dx, dy, r] of lobes.slice(1, 4)) {
        const cx = x + dx * 60 * s - 6 * s, cy = y + dy * 40 * s - 12 * s, rr = r * 24 * s;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
        g.addColorStop(0, 'rgba(255,255,250,.75)'); g.addColorStop(1, 'rgba(255,255,250,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function sun(x, y, r, warm) {
      const g = ctx.createRadialGradient(x, y, r * .2, x, y, r * 4.2);
      g.addColorStop(0, warm ? 'rgba(255,226,160,.85)' : 'rgba(255,244,210,.8)');
      g.addColorStop(.25, 'rgba(255,226,170,.35)'); g.addColorStop(1, 'rgba(255,226,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4.2, 0, Math.PI * 2); ctx.fill();
      const c = ctx.createRadialGradient(x - r * .25, y - r * .25, r * .1, x, y, r);
      c.addColorStop(0, '#fffbe8'); c.addColorStop(.7, '#ffe7a0'); c.addColorStop(1, '#ffd27a');
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    function rays(x, y, n, len, spread, alpha) {
      ctx.save();
      for (let i = 0; i < n; i++) {
        const a = Math.PI * .5 + (i - (n - 1) / 2) * spread + Math.sin(S.clock * .2 + i) * .02;
        const w = .035 + (i % 2) * .02;
        const g = ctx.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len);
        g.addColorStop(0, 'rgba(255,246,210,' + alpha + ')'); g.addColorStop(1, 'rgba(255,246,210,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a - w) * len, y + Math.sin(a - w) * len);
        ctx.lineTo(x + Math.cos(a + w) * len, y + Math.sin(a + w) * len);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    // 远山：有机山脊 + 大气透视
    function ridge(baseY, amp, seed, color, snow, jag) {
      const pts = [];
      for (let x = -10; x <= W + 10; x += 6) {
        const n = fbm(x * .0045 + seed) - .5;
        const peak = Math.pow(Math.abs(Math.sin(x * .0062 + seed * 2)), jag || 1.4);
        pts.push([x, baseY - amp * (.35 + .65 * peak) * (.6 + n) - n * amp * .3]);
      }
      ctx.beginPath(); ctx.moveTo(-10, H);
      pts.forEach(p => ctx.lineTo(p[0], p[1]));
      ctx.lineTo(W + 10, H); ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
      if (snow) {
        ctx.save(); ctx.clip();
        for (let i = 1; i < pts.length - 1; i++) {
          const [x, y] = pts[i];
          if (y < pts[i - 1][1] && y <= pts[i + 1][1] && y < baseY - amp * .55) {
            const d = amp * .22;
            ctx.fillStyle = snow;
            ctx.beginPath(); ctx.moveTo(x, y - 1);
            ctx.lineTo(x - d * .9, y + d * .8); ctx.lineTo(x - d * .4, y + d * .55); ctx.lineTo(x - d * .1, y + d * .95);
            ctx.lineTo(x + d * .3, y + d * .6); ctx.lineTo(x + d * .8, y + d * .9); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(120,140,175,.25)';
            ctx.beginPath(); ctx.moveTo(x, y - 1); ctx.lineTo(x + d * .3, y + d * .6); ctx.lineTo(x + d * .8, y + d * .9); ctx.lineTo(x + d * .2, y + d * .3); ctx.closePath(); ctx.fill();
          }
        }
        ctx.restore();
      }
      return pts;
    }

    // 松树（层叠针叶，带受光面）
    function pine(x, y, s, tone) {
      tone = tone || 0;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.fillStyle = 'rgba(40,30,20,.18)';
      ctx.beginPath(); ctx.ellipse(4, 2, 16, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4630'; ctx.fillRect(-2.2, -16, 4.4, 17);
      const tiers = [[0, -14, 20, 20], [0, -28, 16, 19], [0, -41, 12, 18], [0, -53, 7.5, 15]];
      tiers.forEach(([tx, ty, w, h], i) => {
        const g = ctx.createLinearGradient(-w, ty, w, ty);
        const dark = tone ? ['#2f5a3a', '#244a31'] : ['#35693f', '#274f33'];
        g.addColorStop(0, tone ? '#4f8a52' : '#5b9a55'); g.addColorStop(.5, dark[0]); g.addColorStop(1, dark[1]);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, ty - h);
        ctx.bezierCurveTo(w * .35, ty - h * .55, w * .55, ty - h * .25, w, ty + 2);
        ctx.quadraticCurveTo(w * .6, ty - 2, w * .45, ty + 3);
        ctx.quadraticCurveTo(w * .2, ty - 1, 0, ty + 3);
        ctx.quadraticCurveTo(-w * .2, ty - 1, -w * .45, ty + 3);
        ctx.quadraticCurveTo(-w * .6, ty - 2, -w, ty + 2);
        ctx.bezierCurveTo(-w * .55, ty - h * .25, -w * .35, ty - h * .55, 0, ty - h);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(28,48,28,.35)'; ctx.lineWidth = 1; ctx.stroke();
      });
      ctx.restore();
    }
    function bush(x, y, s, c1, c2) {
      ctx.save();
      for (const [dx, dy, r] of [[-8, 0, 9], [0, -5, 12], [9, 0, 9], [2, 2, 10]]) {
        const g = ctx.createRadialGradient(x + dx * s - 3 * s, y + dy * s - 4 * s, 1, x + dx * s, y + dy * s, r * s * 1.2);
        g.addColorStop(0, c1 || '#8fc26a'); g.addColorStop(1, c2 || '#4d7f3c');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    function tuft(x, y, s, color) {
      ctx.strokeStyle = color || '#5f8f3e'; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 3 * s, y - 6 * s, x - 6 * s, y - 10 * s);
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 1 * s, y - 8 * s, x - 1 * s, y - 13 * s);
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 2 * s, y - 7 * s, x + 4 * s, y - 11 * s);
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4 * s, y - 5 * s, x + 7 * s, y - 7 * s);
      ctx.stroke();
    }
    function rockChunk(x, y, s, rot, light, dark) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
      const pts = [[-10, 3], [-8, -5], [-2, -9], [6, -7], [10, -1], [8, 5], [0, 7]];
      ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      const g = ctx.createLinearGradient(-8, -9, 8, 7);
      g.addColorStop(0, light || '#b6a28c'); g.addColorStop(1, dark || '#5e4c40');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(45,30,22,.55)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
    }

    // ---------- 天空与远景 ----------
    function drawSky(g) {
      const grd = ctx.createLinearGradient(0, 0, 0, H);
      if (S.type === 'submarine') {
        grd.addColorStop(0, '#8fd0ee'); grd.addColorStop(.28, '#c8ecf6'); grd.addColorStop(.46, '#fdf3dc'); grd.addColorStop(.47, '#6fc0dc'); grd.addColorStop(.7, '#2f86b4'); grd.addColorStop(1, '#123f68');
      } else if (S.erupting && S.visc >= 1) {
        grd.addColorStop(0, '#6f86ad'); grd.addColorStop(.35, '#c9a9a4'); grd.addColorStop(.7, '#f6d2a8'); grd.addColorStop(1, '#f3dfbf');
      } else {
        grd.addColorStop(0, '#6fb2e0'); grd.addColorStop(.38, '#a9d6ee'); grd.addColorStop(.72, '#e8f0ea'); grd.addColorStop(1, '#fbefd6');
      }
      ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
      if (S.type === 'submarine') {
        sun(820, 70, 30, true);
        rays(820, 60, 5, 260, .16, .22);
        puffCloud(170, 80, .9, {}); puffCloud(470, 52, .6, { alpha: .9 });
        return;
      }
      const erupt = S.erupting && S.visc >= 1;
      sun(erupt ? 880 : 120, erupt ? 120 : 86, 32, true);
      if (!erupt) rays(120, 86, 6, 520, .13, .16);
      // 远处薄云
      puffCloud(300 + Math.sin(S.clock * .05) * 8, 78, .75, { alpha: .92 });
      puffCloud(700, 60, .95, {});
      puffCloud(900, 150, .55, { alpha: .8 });
      puffCloud(40, 170, .5, { alpha: .75 });
      // 远山（大气透视）
      const base = g.base;
      ridge(base - 30, 150, 2.3, 'rgba(168,188,214,.55)', 'rgba(245,248,255,.55)', 1.6);
      ridge(base - 10, 110, 8.1, 'rgba(140,166,168,.6)', null, 1.2);
      ridge(base + 2, 70, 4.4, 'rgba(120,150,120,.55)', null, 1.1);
      // 地平线薄雾
      const haze = ctx.createLinearGradient(0, base - 90, 0, base + 10);
      haze.addColorStop(0, 'rgba(255,246,228,0)'); haze.addColorStop(1, 'rgba(255,244,224,.55)');
      ctx.fillStyle = haze; ctx.fillRect(0, base - 90, W, 100);
    }

    // ---------- 地下岩层剖面 ----------
    function strataPath(y, amp, seed) {
      ctx.beginPath();
      for (let x = -10; x <= W + 10; x += 10) {
        const yy = y + Math.sin(x * .008 + seed) * amp + Math.sin(x * .021 + seed * 2.3) * amp * .45 + (fbm(x * .01 + seed) - .5) * amp * .8;
        x < 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
      }
    }
    function drawGround(g) {
      const top = g.base;
      const sub = S.type === 'submarine';
      // 地层配色（自上而下）
      const bands = sub
        ? [[top, '#6f6a60'], [top + 34, '#565a5a'], [top + 78, '#454a4e'], [top + 126, '#383c42']]
        : [[top, '#8a6a48'], [top + 26, '#a57c52'], [top + 62, '#8d6242'], [top + 104, '#74503a'], [top + 146, '#5c3f31']];
      for (let i = 0; i < bands.length; i++) {
        const [y, col] = bands[i];
        ctx.save();
        ctx.beginPath();
        if (i === 0) { ctx.moveTo(-10, y); ctx.lineTo(W + 10, y); }
        else { strataPath(y, 7, i * 3.1); }
        ctx.lineTo(W + 10, H + 10); ctx.lineTo(-10, H + 10); ctx.closePath();
        const lg = ctx.createLinearGradient(0, y, 0, y + 90);
        lg.addColorStop(0, col); lg.addColorStop(1, bands[Math.min(i + 1, bands.length - 1)][1]);
        ctx.fillStyle = lg; ctx.fill();
        ctx.clip();
        grainFill(.55);
        // 层内斜交层理
        ctx.strokeStyle = 'rgba(40,24,16,.09)'; ctx.lineWidth = 2;
        for (let k = 0; k < 14; k++) {
          const x0 = k * 80 + i * 23;
          ctx.beginPath(); ctx.moveTo(x0, y + 8); ctx.lineTo(x0 + 40, y + 50); ctx.stroke();
        }
        ctx.restore();
        if (i > 0) {
          // 层界：暗线 + 上方亮边（环境光遮蔽）
          strataPath(y, 7, i * 3.1);
          ctx.strokeStyle = 'rgba(35,20,12,.45)'; ctx.lineWidth = 2.2; ctx.stroke();
          ctx.save(); ctx.translate(0, -2.5); strataPath(y, 7, i * 3.1); ctx.strokeStyle = 'rgba(255,230,190,.22)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
        }
      }
      // 埋藏的卵石、砾岩透镜体、小化石
      for (let k = 0; k < 46; k++) {
        const x = hash(k * 1.7 + 2) * W, y = top + 30 + hash(k * 2.9 + 5) * (H - top - 40);
        const s = .35 + hash(k * 3.3) * .7;
        rockChunk(x, y, s, hash(k) * 3, sub ? '#8d8a82' : '#c2a27e', sub ? '#3a3c40' : '#5a3f2d');
      }
      // 根须（陆地）
      if (!sub) {
        ctx.strokeStyle = 'rgba(60,38,22,.45)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        for (let k = 0; k < 16; k++) {
          const x = 20 + hash(k * 4.1 + 9) * (W - 40);
          if (Math.abs(x - g.cx) < g.half * .9) continue;
          ctx.beginPath(); ctx.moveTo(x, top + 2);
          ctx.quadraticCurveTo(x + 4, top + 18, x - 3, top + 30 + hash(k) * 14);
          ctx.moveTo(x + 1, top + 14); ctx.lineTo(x + 9, top + 24);
          ctx.stroke();
        }
      }
      // 岩浆房照亮周围岩层的暖光
      const hot = S.erupting ? 1 : .45 + .08 * Math.sin(S.clock * 1.7);
      const glow = ctx.createRadialGradient(g.cx, g.chamberY, 40, g.cx, g.chamberY, 330);
      glow.addColorStop(0, rgba(255, 140, 50, .42 * hot)); glow.addColorStop(.5, rgba(230, 80, 30, .16 * hot)); glow.addColorStop(1, 'rgba(200,60,20,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, top, W, H - top);
      // 被岩浆照亮的岩缝
      ctx.save();
      ctx.lineCap = 'round';
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + .3;
        const rx = 170 + hash(k) * 30, ry = 64 + hash(k + 3) * 20;
        const x0 = g.cx + Math.cos(a) * rx, y0 = g.chamberY + Math.sin(a) * ry;
        if (y0 < top + 8) continue;
        ctx.strokeStyle = rgba(255, 150, 60, .35 * hot);
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + Math.cos(a + .3) * 26, y0 + Math.sin(a + .3) * 18);
        ctx.lineTo(x0 + Math.cos(a - .1) * 48, y0 + Math.sin(a - .1) * 30);
        ctx.stroke();
      }
      ctx.restore();

      // 地表
      if (!sub) {
        // 起伏的草地
        ctx.beginPath(); ctx.moveTo(-10, top + 14);
        for (let x = -10; x <= W + 10; x += 8) ctx.lineTo(x, top - 6 + Math.sin(x * .013) * 2.5 + Math.sin(x * .037) * 1.5);
        ctx.lineTo(W + 10, top + 16); ctx.closePath();
        const gg = ctx.createLinearGradient(0, top - 10, 0, top + 16);
        gg.addColorStop(0, '#9ccb66'); gg.addColorStop(.5, '#6fa64a'); gg.addColorStop(1, '#4f7f38');
        ctx.fillStyle = gg; ctx.fill();
        ctx.save(); ctx.clip(); grainFill(.35, true); ctx.restore();
        // 草丛、小花、碎石、树
        for (let k = 0; k < 40; k++) {
          const x = hash(k * 5.3 + 1) * W;
          const d = Math.abs(x - g.cx);
          if (d < g.half - 10) continue;
          tuft(x, top - 4, .8 + hash(k) * .6, hash(k * 2) > .5 ? '#5b8f3a' : '#77a94a');
          if (hash(k * 7) > .7) { ctx.fillStyle = hash(k * 9) > .5 ? '#fff1a8' : '#f7b6c8'; ctx.beginPath(); ctx.arc(x + 3, top - 14, 2.4, 0, Math.PI * 2); ctx.fill(); }
        }
        const trees = S.type === 'strato' ? [[40, 1.25], [88, .9], [940, 1.2], [975, .85], [905, .7]] : [[36, 1.1], [80, .8], [950, 1.15], [912, .75]];
        for (const [x, s] of trees) pine(x, top - 4, s, S.type === 'strato' ? 1 : 0);
        for (const [x, s] of [[130, .8], [870, .75]]) if (Math.abs(x - g.cx) > g.half - 20) bush(x, top - 6, s);
        rockChunk(160, top - 2, .9, .2); rockChunk(845, top - 1, .7, -.3);
      } else {
        // 海底沉积与沙波
        ctx.beginPath(); ctx.moveTo(-10, top + 10);
        for (let x = -10; x <= W + 10; x += 8) ctx.lineTo(x, top - 3 + Math.sin(x * .03) * 2.2 + Math.sin(x * .011) * 2);
        ctx.lineTo(W + 10, top + 12); ctx.closePath();
        const sg = ctx.createLinearGradient(0, top - 6, 0, top + 12);
        sg.addColorStop(0, '#b9ad8e'); sg.addColorStop(1, '#7d7562');
        ctx.fillStyle = sg; ctx.fill();
        ctx.save(); ctx.clip(); grainFill(.5, true); ctx.restore();
      }
    }

    // ---------- 山体外形 ----------
    function roughAt(x, g) {
      const d = Math.abs(x - g.cx);
      if (d <= g.craterHalf + 4 || d >= g.half - 4) return 0;
      const edge = Math.min(1, (d - g.craterHalf - 4) / 30, (g.half - 4 - d) / 30);
      if (S.type === 'strato') return ((fbm(x * .035 + 1.3) - .5) * 9 + (noise1(x * .11) - .5) * 3.5) * edge;
      if (S.type === 'shield') return ((fbm(x * .02 + 4.2) - .5) * 4) * edge;
      return ((fbm(x * .03 + 2.2) - .5) * 10 + (noise1(x * .09) - .5) * 4) * edge;
    }
    function surf(x, g) { return surfaceY(x, g) + roughAt(x, g); }
    function conePath(g, extend) {
      const e = extend == null ? 40 : extend;
      ctx.beginPath();
      ctx.moveTo(g.cx - g.half - e, g.base + 2);
      for (let x = g.cx - g.half; x <= g.cx + g.half; x += 4) ctx.lineTo(x, surf(x, g));
      ctx.lineTo(g.cx + g.half + e, g.base + 2);
      ctx.closePath();
    }

    function drawShieldBody(g) {
      conePath(g); 
      const body = ctx.createLinearGradient(0, g.top, 0, g.base);
      body.addColorStop(0, '#6b5a50'); body.addColorStop(.45, '#57473f'); body.addColorStop(1, '#3e322c');
      ctx.fillStyle = body; ctx.fill();
      ctx.save(); conePath(g); ctx.clip();
      // 左上受光
      const lit = ctx.createLinearGradient(g.cx - g.half, g.top, g.cx + g.half, g.base);
      lit.addColorStop(0, 'rgba(255,214,160,.28)'); lit.addColorStop(.45, 'rgba(255,214,160,0)'); lit.addColorStop(1, 'rgba(20,10,8,.35)');
      ctx.fillStyle = lit; ctx.fillRect(0, 0, W, H);
      // 层层叠叠的玄武岩熔岩流层（沿坡面平行的薄层）
      for (let i = 1; i < 16; i++) {
        const f = i / 16;
        ctx.beginPath();
        for (let x = g.cx - g.half - 40; x <= g.cx + g.half + 40; x += 6) {
          const y = lerp(surf(x, g), g.base + 30, 0) + (g.base + 20 - surf(x, g)) * f + Math.sin(x * .03 + i) * 2;
          x === g.cx - g.half - 40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(20,12,10,.38)' : i % 3 === 1 ? 'rgba(225,190,150,.13)' : 'rgba(150,90,60,.18)';
        ctx.lineWidth = i % 3 === 0 ? 3 : 5;
        ctx.stroke();
      }
      // 绳状熔岩纹理（pahoehoe）
      ctx.strokeStyle = 'rgba(20,12,10,.22)'; ctx.lineWidth = 1.5;
      for (let k = 0; k < 26; k++) {
        const x0 = g.cx - g.half + hash(k) * g.half * 2, y0 = lerp(g.top + 40, g.base, hash(k + 7));
        ctx.beginPath();
        for (let j = 0; j <= 8; j++) { const x = x0 + j * 7, y = y0 + Math.sin(j * 1.3 + k) * 3; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
      }
      grainFill(.6);
      grainFill(.3, true);
      ctx.restore();
      outlineCone(g);
    }

    function drawStratoBody(g) {
      conePath(g);
      const body = ctx.createLinearGradient(0, g.top, 0, g.base);
      body.addColorStop(0, '#7a685e'); body.addColorStop(.5, '#65534a'); body.addColorStop(1, '#4a3a33');
      ctx.fillStyle = body; ctx.fill();
      ctx.save(); conePath(g); ctx.clip();
      // 层状火山：熔岩层与火山灰层交替，顺着山坡倾斜
      for (let i = 1; i < 22; i++) {
        const f = i / 22;
        const thick = 6 + hash(i * 1.9) * 10;
        ctx.beginPath();
        for (let x = g.cx - g.half - 40; x <= g.cx + g.half + 40; x += 6) {
          const y = surf(x, g) + (g.base + 30 - surf(x, g)) * f + Math.sin(x * .025 + i * 1.7) * 2.5;
          x === g.cx - g.half - 40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        const kind = i % 3;
        ctx.strokeStyle = kind === 0 ? 'rgba(214,176,132,.32)' : kind === 1 ? 'rgba(30,18,14,.42)' : 'rgba(160,96,66,.3)';
        ctx.lineWidth = thick * .55;
        ctx.stroke();
        // 层界暗线
        ctx.strokeStyle = 'rgba(25,14,10,.25)'; ctx.lineWidth = 1.2; ctx.stroke();
      }
      // 光照：左侧暖亮、右侧冷暗
      const lit = ctx.createLinearGradient(g.cx - g.half * .8, g.top, g.cx + g.half * .9, g.base);
      lit.addColorStop(0, 'rgba(255,222,176,.26)'); lit.addColorStop(.5, 'rgba(255,222,176,0)'); lit.addColorStop(1, 'rgba(18,14,30,.38)');
      ctx.fillStyle = lit; ctx.fillRect(0, 0, W, H);
      // 岩脊（从山顶向下放射的沟壑）
      for (let k = 0; k < 14; k++) {
        const side = k < 7 ? -1 : 1;
        const t = .18 + ((k % 7) / 7) * .78;
        const xTop = g.cx + side * lerp(g.craterHalf, g.half, t * .35), xBot = g.cx + side * lerp(g.craterHalf, g.half, t);
        const yTop = surf(xTop, g) + 10, yBot = surf(xBot, g) + 4;
        ctx.beginPath(); ctx.moveTo(xTop, yTop);
        ctx.quadraticCurveTo((xTop + xBot) / 2 + side * 6, (yTop + yBot) / 2, xBot, yBot);
        ctx.strokeStyle = side < 0 ? 'rgba(255,226,190,.16)' : 'rgba(15,8,6,.34)';
        ctx.lineWidth = 3 + hash(k) * 3; ctx.lineCap = 'round'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xTop + side * 5, yTop + 2);
        ctx.quadraticCurveTo((xTop + xBot) / 2 + side * 12, (yTop + yBot) / 2, xBot + side * 7, yBot);
        ctx.strokeStyle = side < 0 ? 'rgba(15,8,6,.22)' : 'rgba(255,226,190,.1)'; ctx.lineWidth = 2; ctx.stroke();
      }
      grainFill(.6);
      grainFill(.35, true);
      // 雪顶：不规则雪线，带阴影
      const snowLine = g.top + 96;
      ctx.beginPath(); ctx.moveTo(g.cx - 200, snowLine + 40);
      for (let x = g.cx - 200; x <= g.cx + 200; x += 4) ctx.lineTo(x, surf(x, g) - 2);
      for (let x = g.cx + 200; x >= g.cx - 200; x -= 5) {
        const jag = snowLine + (fbm(x * .05 + 3) - .5) * 34 + Math.abs(Math.sin(x * .09)) * 14;
        ctx.lineTo(x, jag);
      }
      ctx.closePath();
      const sg = ctx.createLinearGradient(g.cx - 120, g.top, g.cx + 140, snowLine);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(.55, '#eef5fb'); sg.addColorStop(1, '#c3d4e6');
      ctx.fillStyle = sg; ctx.fill();
      ctx.save(); ctx.clip();
      // 雪面上露出的岩石与雪沟阴影
      for (let k = 0; k < 9; k++) {
        const side = k % 2 ? -1 : 1;
        const x = g.cx + side * (20 + k * 13);
        ctx.strokeStyle = 'rgba(120,150,185,.35)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x * .3 + g.cx * .7, surf(x, g) + 20); ctx.lineTo(x, snowLine + 20 + hash(k) * 14); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(150,175,205,.28)';
      ctx.beginPath(); ctx.rect(g.cx + 6, g.top - 10, 220, 200); ctx.fill();
      grainFill(.2, true);
      ctx.restore();
      ctx.restore();
      outlineCone(g);
    }

    function drawSubBody(g) {
      conePath(g, 30);
      const body = ctx.createLinearGradient(0, g.top, 0, g.base);
      body.addColorStop(0, '#4f4a46'); body.addColorStop(.5, '#3d3a38'); body.addColorStop(1, '#2a2929');
      ctx.fillStyle = body; ctx.fill();
      ctx.save(); conePath(g, 30); ctx.clip();
      // 枕状熔岩：一个个圆鼓鼓的熔岩枕
      for (let row = 0; row < 12; row++) {
        const f = row / 12;
        for (let k = 0; k < 22; k++) {
          const x = g.cx - g.half - 20 + k * 30 + (row % 2) * 15 + (hash(row * 30 + k) - .5) * 6;
          const y = surf(x, g) + (g.base + 10 - surf(x, g)) * f + 14 + (hash(k + row) - .5) * 5;
          const rx = 15 + hash(k * 3 + row) * 4, ry = 9 + hash(k + row * 2) * 3;
          const pg = ctx.createRadialGradient(x - rx * .35, y - ry * .45, 1, x, y, rx * 1.1);
          pg.addColorStop(0, '#7a716a'); pg.addColorStop(.55, '#4a4440'); pg.addColorStop(1, '#232120');
          ctx.fillStyle = pg; ctx.beginPath();
          const rot = (hash(k) - .5) * .5, cr = Math.cos(rot), sr = Math.sin(rot);
          for (let q = 0; q <= 18; q++) {
            const a = q / 18 * Math.PI * 2;
            const w = 1 + Math.sin(a * 3 + k * 1.7 + row) * .12 + Math.sin(a * 5 + k) * .07 + (hash(q * .7 + k * 3 + row) - .5) * .1;
            const ex = Math.cos(a) * rx * w * (1 + .12 * Math.cos(a * 2 + k)), ey = Math.sin(a) * ry * w * (Math.sin(a) > 0 ? 1.08 : .92);
            const px = x + ex * cr - ey * sr, py = y + ex * sr + ey * cr;
            q ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
          }
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(10,8,8,.45)'; ctx.lineWidth = 1.3; ctx.stroke();
        }
      }
      const lit = ctx.createLinearGradient(0, g.top - 40, 0, g.base);
      lit.addColorStop(0, 'rgba(170,220,240,.22)'); lit.addColorStop(1, 'rgba(0,10,30,.35)');
      ctx.fillStyle = lit; ctx.fillRect(0, 0, W, H);
      grainFill(.5);
      ctx.restore();
      outlineCone(g, 'rgba(12,14,18,.7)');
      // 山顶露出海面后长出绿意与沙滩
      if (g.top < g.sea - 6) {
        const emerge = clamp((g.sea - g.top) / 60, 0, 1);
        ctx.save(); conePath(g, 30); ctx.clip();
        ctx.globalAlpha = emerge;
        // 沙滩
        ctx.fillStyle = '#e6d09c'; ctx.fillRect(0, g.sea - 22, W, 30);
        ctx.fillStyle = 'rgba(255,245,215,.6)'; ctx.fillRect(0, g.sea - 22, W, 3);
        // 绿坡：只覆盖海面以上、顺着山坡
        ctx.beginPath();
        for (let x = g.cx - 220; x <= g.cx + 220; x += 4) { const y = surf(x, g) - 1; x === g.cx - 220 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        for (let x = g.cx + 220; x >= g.cx - 220; x -= 4) {
          const y = surf(x, g) - 1;
          ctx.lineTo(x, y > g.sea - 20 ? y : Math.min(g.sea - 20, y + 34 + (fbm(x * .05 + 2) - .5) * 12));
        }
        ctx.closePath();
        ctx.save(); ctx.clip(); ctx.rect(0, 0, W, g.sea - 18); 
        const vg = ctx.createLinearGradient(0, g.top, 0, g.sea);
        vg.addColorStop(0, '#93c763'); vg.addColorStop(1, '#4f8a3e');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
        grainFill(.25, true);
        ctx.restore();
        ctx.restore();
        if (emerge > .6) {
          for (const [dx, sc] of [[-92, .5], [-70, .38], [88, .46]]) {
            const x = g.cx + dx, y = surf(x, g);
            if (y < g.sea - 22) pine(x, y + 2, sc);
          }
          bush(g.cx + 64, surf(g.cx + 64, g) + 2, .45);
        }
      }
    }

    function outlineCone(g, color) {
      ctx.beginPath();
      let started = false;
      for (let x = g.cx - g.half; x <= g.cx + g.half; x += 4) { const y = surf(x, g); started ? ctx.lineTo(x, y) : ctx.moveTo(x, y); started = true; }
      ctx.strokeStyle = color || 'rgba(38,22,16,.6)'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
      // 轮廓内侧受光边
      ctx.save(); ctx.translate(-1.5, -2);
      ctx.beginPath(); started = false;
      for (let x = g.cx - g.half; x <= g.cx; x += 4) { const y = surf(x, g); started ? ctx.lineTo(x, y) : ctx.moveTo(x, y); started = true; }
      ctx.strokeStyle = 'rgba(255,228,190,.22)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }

    // ---------- 内部：岩浆房、火山通道、火山口 ----------
    function chamberPath(g, grow) {
      const k = grow || 0;
      const rx = 156 + k, ry = 52 + k;
      ctx.beginPath();
      const n = 48;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const wob = 1 + Math.sin(a * 3 + .7) * .06 + Math.sin(a * 5 + 2.1) * .04 + Math.sin(a * 7 + .3) * .025;
        const x = g.cx + Math.cos(a) * rx * wob;
        const y = g.chamberY + Math.sin(a) * ry * wob + (Math.sin(a) > 0 ? 4 : 0);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
    }
    function conduitEdges(g) {
      const chTop = g.top + 18, chBot = g.chamberY - 34;
      const left = [], right = [];
      for (let y = chTop; y <= chBot; y += 6) {
        const f = (y - chTop) / (chBot - chTop);
        const w = lerp(15, 30, f);
        const sway = Math.sin(f * 7 + .4) * 5 + Math.sin(f * 15) * 2;
        left.push([g.cx - w + sway + (noise1(y * .05) - .5) * 4, y]);
        right.push([g.cx + w + sway + (noise1(y * .05 + 9) - .5) * 4, y]);
      }
      return { left, right, chTop, chBot };
    }
    function drawInterior(g) {
      const hot = S.erupting ? 1 : .4 + .1 * Math.sin(S.clock * 1.8);
      // 岩浆房外围烤热的岩壁光晕
      ctx.save();
      const halo = ctx.createRadialGradient(g.cx, g.chamberY, 60, g.cx, g.chamberY, 250);
      halo.addColorStop(0, rgba(255, 120, 40, .5 * hot + .1)); halo.addColorStop(1, 'rgba(255,90,30,0)');
      ctx.fillStyle = halo; ctx.fillRect(0, g.base - 20, W, H);
      // 岩壁外壳（暗色烘烤边）
      chamberPath(g, 12); ctx.fillStyle = '#2a1712'; ctx.fill();
      chamberPath(g, 5); ctx.fillStyle = '#5a2416'; ctx.fill();
      // 岩浆本体
      chamberPath(g, 0);
      const mg = ctx.createRadialGradient(g.cx - 20, g.chamberY - 10, 8, g.cx, g.chamberY, 170);
      mg.addColorStop(0, '#fff6c8'); mg.addColorStop(.22, '#ffd45a'); mg.addColorStop(.5, '#ff8a26'); mg.addColorStop(.8, '#e2471a'); mg.addColorStop(1, '#8e2412');
      ctx.fillStyle = mg; ctx.fill();
      ctx.save(); chamberPath(g, 0); ctx.clip();
      // 对流：翻滚的亮流与暗色冷却壳块
      const spd = S.erupting ? 1.2 : .45;
      for (let i = 0; i < 7; i++) {
        const ph = S.clock * spd * .6 + i * .9;
        const x = g.cx + Math.sin(ph) * (110 - i * 8);
        const y = g.chamberY + Math.cos(ph * 1.3 + i) * 22;
        const rg = ctx.createRadialGradient(x, y, 2, x, y, 34);
        rg.addColorStop(0, 'rgba(255,250,210,.75)'); rg.addColorStop(.5, 'rgba(255,190,70,.35)'); rg.addColorStop(1, 'rgba(255,150,40,0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 9; i++) {
        const ph = -S.clock * spd * .35 + i * .7;
        const x = g.cx + Math.cos(ph) * (60 + (i % 4) * 24);
        const y = g.chamberY + 26 + Math.sin(ph * .8 + i) * 10;
        ctx.save(); ctx.translate(x, y); ctx.rotate(ph * .4);
        ctx.fillStyle = 'rgba(90,22,12,.55)';
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-6, -7); ctx.lineTo(8, -5); ctx.lineTo(15, 2); ctx.lineTo(4, 7); ctx.lineTo(-9, 5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,160,60,.5)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.restore();
      }
      // 气泡上浮
      const nb = 4 + S.press * 4;
      for (let i = 0; i < nb; i++) {
        const p = (S.clock * (.18 + S.press * .06) + i / nb) % 1;
        const x = g.cx - 120 + hash(i * 3.1) * 240 + Math.sin(p * 9 + i) * 4;
        const y = g.chamberY + 40 - p * 80;
        const r = 2.5 + hash(i) * 3.5 + p * 2;
        ctx.strokeStyle = 'rgba(255,245,200,.8)'; ctx.lineWidth = 1.6;
        ctx.fillStyle = 'rgba(255,230,150,.35)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      grainFill(.18, true);
      ctx.restore();
      chamberPath(g, 0); ctx.strokeStyle = 'rgba(255,190,110,.55)'; ctx.lineWidth = 2; ctx.stroke();

      // 火山通道
      const { left, right, chTop } = conduitEdges(g);
      const trace = (arr, rev) => { const a = rev ? arr.slice().reverse() : arr; a.forEach((p, i) => (i || !rev) && !(i === 0 && !rev) ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
      const conduitShape = (extra) => {
        ctx.beginPath();
        left.forEach((p, i) => i ? ctx.lineTo(p[0] - extra, p[1]) : ctx.moveTo(p[0] - extra, p[1]));
        right.slice().reverse().forEach(p => ctx.lineTo(p[0] + extra, p[1]));
        ctx.closePath();
      };
      conduitShape(9); ctx.fillStyle = '#2a1712'; ctx.fill();
      conduitShape(0);
      const cg = ctx.createLinearGradient(0, chTop, 0, g.chamberY);
      cg.addColorStop(0, S.erupting ? '#fff0a8' : '#ffb04a'); cg.addColorStop(.5, '#ff7a24'); cg.addColorStop(1, '#ff9a30');
      ctx.fillStyle = cg; ctx.fill();
      ctx.save(); conduitShape(0); ctx.clip();
      // 上升的岩浆流纹与气泡
      for (let i = 0; i < 9; i++) {
        const p = ((S.clock * (S.erupting ? .55 : .18) + i / 9) % 1);
        const y = lerp(g.chamberY - 20, chTop - 4, p);
        const x = g.cx + Math.sin(i * 2.3 + p * 4) * 8;
        const bg = ctx.createRadialGradient(x, y, 0, x, y, 7);
        bg.addColorStop(0, 'rgba(255,252,220,.95)'); bg.addColorStop(1, 'rgba(255,220,120,0)');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(x, y, 5, 8 + p * 4, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // 侧向岩脉
      for (const side of [-1, 1]) {
        const y0 = lerp(chTop, g.chamberY - 40, side < 0 ? .55 : .7);
        ctx.strokeStyle = 'rgba(40,20,14,.8)'; ctx.lineWidth = 11; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(g.cx + side * 22, y0); ctx.quadraticCurveTo(g.cx + side * 60, y0 - 10, g.cx + side * 96, y0 - 34); ctx.stroke();
        ctx.strokeStyle = rgba(255, 130, 40, .55 + .35 * hot); ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(g.cx + side * 22, y0); ctx.quadraticCurveTo(g.cx + side * 60, y0 - 10, g.cx + side * 96, y0 - 34); ctx.stroke();
      }

      // 火山口
      const cr = g.craterHalf;
      ctx.beginPath();
      ctx.moveTo(g.cx - cr - 8, surf(g.cx - cr - 8, g) - 2);
      ctx.quadraticCurveTo(g.cx - cr * .6, g.top + 34, g.cx, g.top + 36);
      ctx.quadraticCurveTo(g.cx + cr * .6, g.top + 34, g.cx + cr + 8, surf(g.cx + cr + 8, g) - 2);
      ctx.quadraticCurveTo(g.cx + cr * .5, g.top + 12, g.cx, g.top + 10);
      ctx.quadraticCurveTo(g.cx - cr * .5, g.top + 12, g.cx - cr - 8, surf(g.cx - cr - 8, g) - 2);
      ctx.closePath();
      ctx.fillStyle = '#2c1a14'; ctx.fill();
      ctx.strokeStyle = 'rgba(30,16,12,.7)'; ctx.lineWidth = 2; ctx.stroke();
      if (S.erupting || S.flows.length) {
        const lg = ctx.createRadialGradient(g.cx, g.top + 26, 2, g.cx, g.top + 24, cr);
        lg.addColorStop(0, '#fffbd8'); lg.addColorStop(.35, '#ffd25a'); lg.addColorStop(.7, '#ff7a22'); lg.addColorStop(1, 'rgba(200,50,16,.4)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.ellipse(g.cx, g.top + 25, cr * .82, 9, 0, 0, Math.PI * 2); ctx.fill();
        // 翻涌的岩浆泡
        if (S.erupting) for (let i = 0; i < 4; i++) {
          const p = (S.clock * .9 + i / 4) % 1;
          ctx.strokeStyle = rgba(255, 240, 180, (1 - p) * .8); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(g.cx + (i - 1.5) * cr * .35, g.top + 24, 4 + p * 10, 2 + p * 4, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }

    // ---------- 熔岩流 ----------
    function drawFlows(g) {
      if (S.type === 'submarine') { drawPillowFlows(g); return; }
      // 先画冷却后留下的深色熔岩层
      for (const f of S.flows) drawOneFlow(g, f, true);
      for (const f of S.flows) drawOneFlow(g, f, false);
      // 落下冷却的火山弹碎块
      for (const l of S.layers) rockChunk(l.x, l.y - 2, l.r / 9, l.x, '#5a4a42', '#241c1a');
    }
    function drawOneFlow(g, f, crustPass) {
      const pts = [];
      for (let d = g.craterHalf * .55; d <= f.d; d += 6) {
        const x = g.cx + f.side * d;
        pts.push([x, surf(x, g)]);
      }
      if (pts.length < 2) return;
      const cool = f.cool;
      const head = pts[pts.length - 1];
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const trace = off => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] + off) : ctx.moveTo(p[0], p[1] + off)); };
      if (crustPass) {
        // 深色结壳边缘 + 地面投影
        ctx.save(); ctx.globalAlpha = .35; ctx.strokeStyle = '#1a100c'; ctx.lineWidth = f.w + 12; trace(5); ctx.stroke(); ctx.restore();
        ctx.strokeStyle = cool > .6 ? '#2c2320' : '#4a2218'; ctx.lineWidth = f.w + 7; trace(1); ctx.stroke();
        return;
      }
      const grd = ctx.createLinearGradient(pts[0][0], 0, head[0] + f.side * 2, 0);
      if (cool > .6) { grd.addColorStop(0, '#4e3d37'); grd.addColorStop(1, '#2f2523'); }
      else { grd.addColorStop(0, '#fff0a0'); grd.addColorStop(.25, '#ffb43a'); grd.addColorStop(.7, '#ff6a1e'); grd.addColorStop(1, '#d83c14'); }
      ctx.strokeStyle = grd; ctx.lineWidth = f.w; trace(-1); ctx.stroke();
      if (cool <= .6) {
        // 白热核心
        ctx.strokeStyle = 'rgba(255,244,190,.85)'; ctx.lineWidth = f.w * .36; trace(-2); ctx.stroke();
        // 结壳裂纹：横向暗纹，缝里透出亮光
        for (let i = 2; i < pts.length - 1; i += 3) {
          const p = pts[i];
          const k = i / pts.length;
          ctx.strokeStyle = rgba(60, 20, 12, .55 * (0.4 + k));
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(p[0] - f.side * 2, p[1] - f.w * .45); ctx.lineTo(p[0] + f.side * 3, p[1] + f.w * .3); ctx.stroke();
        }
        // 流动前沿：鼓起的亮头
        const hg = ctx.createRadialGradient(head[0] - f.side * 3, head[1] - 4, 1, head[0], head[1], f.w * .9);
        hg.addColorStop(0, '#fff6c0'); hg.addColorStop(.5, '#ffae34'); hg.addColorStop(1, 'rgba(190,50,16,.85)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(head[0], head[1] - 1, f.w * .8, f.w * .62, 0, 0, Math.PI * 2); ctx.fill();
        // 热浪火花
        for (let i = 0; i < 3; i++) {
          const j = Math.floor(hash(i + Math.floor(S.clock * 6) + f.d) * (pts.length - 1));
          const p = pts[j];
          const rise = ((S.clock * 40 + i * 17) % 26);
          ctx.fillStyle = rgba(255, 210, 110, .8 * (1 - rise / 26));
          ctx.beginPath(); ctx.arc(p[0] + Math.sin(rise * .3 + i) * 3, p[1] - f.w * .5 - rise, 1.6, 0, Math.PI * 2); ctx.fill();
        }
        // 熔岩上方热辉光
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const gl = ctx.createRadialGradient(head[0], head[1], 2, head[0], head[1], f.w * 3);
        gl.addColorStop(0, 'rgba(255,150,50,.28)'); gl.addColorStop(1, 'rgba(255,120,40,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(head[0], head[1], f.w * 3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    function drawPillowFlows(g) {
      for (const f of S.flows) {
        const n = Math.floor((f.d - g.craterHalf * .5) / 14);
        for (let i = 0; i <= n; i++) {
          const d = g.craterHalf * .5 + i * 14;
          const x = g.cx + f.side * d, y = surf(x, g) - 6;
          const cool = clamp(f.cool + i / Math.max(1, n) * .3 - .1, 0, 1);
          const pg = ctx.createRadialGradient(x - 4, y - 5, 1, x, y, 14);
          if (cool > .6) { pg.addColorStop(0, '#6a625c'); pg.addColorStop(1, '#262322'); }
          else { pg.addColorStop(0, '#ffe08a'); pg.addColorStop(.45, '#ff7a26'); pg.addColorStop(1, '#5a2218'); }
          ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(x, y, 13, 9, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    }


    function drawLavaRivers(g) {
      if (S.type === 'submarine') return;
      const on = S.erupting ? clamp((S.t - .8) / 1.5, 0, 1) : clamp(1 - (S.clock - (S.endClock || S.clock)) / 3, 0, 1);
      if (on <= .01) return;
      const reach = S.visc === 0 ? 1 : S.visc === 1 ? .8 : .55;
      for (const side of [-1, 1]) {
        const pts = [];
        const dEnd = lerp(g.craterHalf * .8, g.half + 10, clamp((S.erupting ? S.t - .6 : 8) / 5, .15, 1) * reach);
        for (let d = g.craterHalf * .7; d <= dEnd; d += 5) {
          const x = g.cx + side * d;
          const wob = Math.sin(d * .035 + side) * 3;
          pts.push([x + wob * .3, surf(x, g)]);
        }
        if (pts.length < 3) continue;
        const wBase = (S.visc === 0 ? 15 : S.visc === 1 ? 19 : 24);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const trace = (off) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] + off) : ctx.moveTo(p[0], p[1] + off)); };
        ctx.save(); ctx.globalAlpha = on;
        // 结壳暗边
        ctx.strokeStyle = 'rgba(30,14,10,.55)'; ctx.lineWidth = wBase + 12; trace(3); ctx.stroke();
        ctx.strokeStyle = '#4a2016'; ctx.lineWidth = wBase + 6; trace(0); ctx.stroke();
        const grd = ctx.createLinearGradient(pts[0][0], 0, pts[pts.length - 1][0], 0);
        grd.addColorStop(0, '#fff2a8'); grd.addColorStop(.3, '#ffb43a'); grd.addColorStop(.75, '#ff6a1e'); grd.addColorStop(1, '#e04a18');
        ctx.strokeStyle = grd; ctx.lineWidth = wBase; trace(-2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,246,196,.9)'; ctx.lineWidth = wBase * .34; trace(-3); ctx.stroke();
        // 流动的亮波纹
        for (let i = 1; i < pts.length - 1; i += 2) {
          const p = pts[i];
          const ph = (i * .5 - S.clock * 3.2) % 3;
          if (ph < 0 || ph > 1) continue;
          ctx.fillStyle = 'rgba(255,250,210,.75)';
          ctx.beginPath(); ctx.ellipse(p[0], p[1] - 3, 5, 2.2, side * .35, 0, Math.PI * 2); ctx.fill();
        }
        // 冷却结壳横纹
        for (let i = 3; i < pts.length - 1; i += 4) {
          const p = pts[i], k = i / pts.length;
          ctx.strokeStyle = rgba(70, 24, 14, .35 + k * .4); ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(p[0] - side * 1, p[1] - wBase * .5); ctx.lineTo(p[0] + side * 4, p[1] + wBase * .25); ctx.stroke();
        }
        // 前沿
        const head = pts[pts.length - 1];
        const hg = ctx.createRadialGradient(head[0], head[1] - 4, 1, head[0], head[1], wBase);
        hg.addColorStop(0, '#fff6c0'); hg.addColorStop(.5, '#ffae34'); hg.addColorStop(1, 'rgba(170,44,14,.9)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(head[0], head[1] - 2, wBase * .85, wBase * .62, 0, 0, Math.PI * 2); ctx.fill();
        // 上升热气
        for (let i = 0; i < 5; i++) {
          const p = pts[Math.floor((i + .5) / 5 * (pts.length - 1))];
          const rise = (S.clock * 30 + i * 13) % 34;
          ctx.strokeStyle = rgba(255, 240, 220, .28 * (1 - rise / 34)); ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(p[0], p[1] - wBase * .5 - rise); ctx.quadraticCurveTo(p[0] + 6, p[1] - wBase * .5 - rise - 8, p[0] - 2, p[1] - wBase * .5 - rise - 16); ctx.stroke();
        }
        ctx.restore();
      }
    }

    // ---------- 火山灰云：体积感花椰菜状烟团 ----------
    let ashSprite = null, ashWarm = null;
    function makeAshSprite(warm) {
      const c = document.createElement('canvas'); c.width = 128; c.height = 128;
      const g = c.getContext('2d');
      const lobes = [[64, 70, 40], [44, 60, 28], [84, 58, 30], [64, 44, 30], [50, 82, 26], [80, 82, 26], [34, 74, 20], [94, 74, 20]];
      for (const [x, y, r] of lobes) {
        const rg = g.createRadialGradient(x - r * .25, y - r * .35, r * .1, x, y, r);
        if (warm) { rg.addColorStop(0, 'rgba(255,190,120,.95)'); rg.addColorStop(.5, 'rgba(200,110,70,.6)'); rg.addColorStop(1, 'rgba(120,70,60,0)'); }
        else { rg.addColorStop(0, 'rgba(176,168,162,.96)'); rg.addColorStop(.45, 'rgba(128,120,116,.8)'); rg.addColorStop(.8, 'rgba(86,78,76,.45)'); rg.addColorStop(1, 'rgba(70,62,60,0)'); }
        g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      // 底部暗影
      const sh = g.createRadialGradient(64, 92, 4, 64, 92, 46);
      sh.addColorStop(0, warm ? 'rgba(120,50,30,.35)' : 'rgba(40,34,34,.4)'); sh.addColorStop(1, 'rgba(40,34,34,0)');
      g.fillStyle = sh; g.beginPath(); g.arc(64, 92, 46, 0, Math.PI * 2); g.fill();
      return c;
    }

    function drawPlumeColumn(g) {
      if (S.type === 'submarine' || !S.erupting) return;
      const strength = clamp((S.t - .7) / 2.2, 0, 1) * (S.visc === 2 ? 1 : S.visc === 1 ? .8 : .45) * (.7 + S.press * .15);
      if (strength <= .02) return;
      const topY = g.top + 10;
      const height = (S.visc === 2 ? 200 : S.visc === 1 ? 190 : 130) * strength + 30;
      const drift = 26;
      // 烟柱主体：沿高度堆叠越来越大的花椰菜团
      const N = 16;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < N; i++) {
          const f = i / (N - 1);
          const y = topY - f * height;
          const spread = 18 + Math.pow(f, 1.3) * (S.visc === 2 ? 120 : 90);
          const x = g.cx + f * f * drift * 2 + Math.sin(S.clock * .8 + i * 1.7) * (4 + f * 10);
          const size = (46 + f * 110) * (.8 + .2 * strength);
          const wob = Math.sin(i * 2.3 + S.clock * .6) * spread * .35;
          ctx.save();
          ctx.globalAlpha = (.92 - f * .25) * strength;
          ctx.translate(x + wob * (pass ? -1 : .6), y + (pass ? 6 : 0));
          ctx.rotate(i * .9 + S.clock * .05);
          if (pass === 1 && f < .55) {
            ctx.globalAlpha *= (1 - f / .55) * .8;
            ctx.drawImage(ashWarm, -size / 2, -size / 2 + size * .1, size, size);
          } else if (pass === 0) {
            ctx.drawImage(ashSprite, -size / 2, -size / 2, size, size);
          }
          ctx.restore();
        }
      }
      // 顶部伞状扩散
      for (let k = 0; k < 5; k++) {
        const x = g.cx + drift * 2 + (k - 2) * (34 + 10 * strength) + Math.sin(S.clock * .5 + k) * 6;
        const y = topY - height - 6 + Math.abs(k - 2) * 12;
        const size = 110 + strength * 50 - Math.abs(k - 2) * 10;
        ctx.save(); ctx.globalAlpha = .8 * strength; ctx.translate(x, y); ctx.rotate(k);
        ctx.drawImage(ashSprite, -size / 2, -size / 2, size, size); ctx.restore();
      }
    }

    function drawAsh(g) {
      if (S.type === 'submarine') return;
      if (!ashSprite) { ashSprite = makeAshSprite(false); ashWarm = makeAshSprite(true); }
      drawPlumeColumn(g);
      const list = S.ash.slice().sort((a, b) => a.life - b.life);
      for (const a of list) {
        const k = a.life / a.max;
        const alpha = Math.min(1, a.life * 4) * (1 - k * k) * .9;
        const size = a.r * (2.6 + k * 1.6);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(a.x, a.y); ctx.rotate(a.tone * 6.28 + a.life * .15);
        ctx.drawImage(ashSprite, -size / 2, -size / 2, size, size);
        // 靠近火山口的烟团被火光从下方照亮
        const near = clamp(1 - (g.top - a.y) / 190, 0, 1) * (S.erupting ? 1 : .3);
        if (near > .02) { ctx.globalAlpha = alpha * near * .75; ctx.drawImage(ashWarm, -size / 2, -size / 2 + size * .08, size, size); }
        ctx.restore();
      }
      // 火山口喷出的火光柱
      if (S.erupting && S.t > .5) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const hgt = 60 + S.press * 40 + (S.visc === 2 ? 40 : 0);
        const fg = ctx.createRadialGradient(g.cx, g.top + 10, 4, g.cx, g.top + 10, hgt);
        fg.addColorStop(0, 'rgba(255,230,150,.85)'); fg.addColorStop(.3, 'rgba(255,140,50,.5)'); fg.addColorStop(1, 'rgba(255,90,30,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(g.cx, g.top - hgt * .25, hgt * .45, hgt, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // 喷泉状熔岩喷射
        if (S.visc <= 1) {
          for (let i = 0; i < 9; i++) {
            const p = (S.clock * 1.3 + i / 9) % 1;
            const vx = (i - 4) * 9;
            const x = g.cx + vx * p * 2.2, y = g.top + 20 - Math.sin(p * Math.PI) * (70 + S.press * 30);
            ctx.fillStyle = rgba(255, 190 - p * 60, 70, (1 - p) * .9);
            ctx.beginPath(); ctx.ellipse(x, y, 3, 6, vx * .01, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }

    // ---------- 火山弹：发光拖尾 ----------
    function drawBombs() {
      for (const b of S.bombs) {
        const c = b.cool;
        const sp = Math.hypot(b.vx, b.vy) || 1;
        const tx = -b.vx / sp, ty = -b.vy / sp;
        if (b.sub) {
          // 水下喷出的熔岩团，迅速冷却成黑色
          const pg = ctx.createRadialGradient(b.x - b.r * .3, b.y - b.r * .3, 1, b.x, b.y, b.r * 1.2);
          if (c > .45) { pg.addColorStop(0, '#6e655e'); pg.addColorStop(1, '#24201f'); }
          else { pg.addColorStop(0, '#ffe39a'); pg.addColorStop(.5, '#ff7d28'); pg.addColorStop(1, '#7a2a18'); }
          ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r * 1.1, b.r * .9, 0, 0, Math.PI * 2); ctx.fill();
          continue;
        }
        if (c < .85) {
          const len = b.r * (4 + (1 - c) * 4);
          const tg = ctx.createLinearGradient(b.x, b.y, b.x + tx * len, b.y + ty * len);
          tg.addColorStop(0, rgba(255, 210, 110, .85 * (1 - c))); tg.addColorStop(.4, rgba(255, 120, 40, .5 * (1 - c))); tg.addColorStop(1, 'rgba(255,80,20,0)');
          ctx.fillStyle = tg;
          ctx.beginPath();
          ctx.moveTo(b.x - ty * b.r * .8, b.y + tx * b.r * .8);
          ctx.quadraticCurveTo(b.x + tx * len * .5 - ty * b.r * .3, b.y + ty * len * .5 + tx * b.r * .3, b.x + tx * len, b.y + ty * len);
          ctx.quadraticCurveTo(b.x + tx * len * .5 + ty * b.r * .3, b.y + ty * len * .5 - tx * b.r * .3, b.x + ty * b.r * .8, b.y - tx * b.r * .8);
          ctx.closePath(); ctx.fill();
        }
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx) + b.life * 3);
        const bg = ctx.createRadialGradient(-b.r * .2, -b.r * .2, 1, 0, 0, b.r * 1.3);
        bg.addColorStop(0, c < .6 ? '#fff4c0' : '#7a5a4c');
        bg.addColorStop(.45, c < .6 ? '#ffb23a' : '#4a3630');
        bg.addColorStop(1, c < .6 ? '#c8401a' : '#221a18');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(-b.r * 1.3, 0); ctx.quadraticCurveTo(-b.r * .4, -b.r * .95, b.r * .6, -b.r * .7);
        ctx.quadraticCurveTo(b.r * 1.2, 0, b.r * .5, b.r * .75); ctx.quadraticCurveTo(-b.r * .5, b.r, -b.r * 1.3, 0);
        ctx.fill();
        ctx.restore();
        if (c < .5) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const gl = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, b.r * 3.2);
          gl.addColorStop(0, 'rgba(255,170,60,.45)'); gl.addColorStop(1, 'rgba(255,120,30,0)');
          ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
    }

    // ---------- 海底：海水、光柱、鱼、波浪 ----------
    function waveY(x, g, k) { return g.sea + Math.sin(x * .018 + S.clock * 1.8 + (k || 0)) * 5 + Math.sin(x * .041 - S.clock * 2.6) * 2.2; }
    function drawWaterBack(g) {
      if (S.type !== 'submarine') return;
      // 水体体积光柱
      ctx.save();
      ctx.beginPath(); ctx.rect(0, g.sea, W, H - g.sea); ctx.clip();
      for (let i = 0; i < 7; i++) {
        const x0 = 60 + i * 140 + Math.sin(S.clock * .3 + i) * 18;
        const lg = ctx.createLinearGradient(0, g.sea, 0, g.sea + 330);
        lg.addColorStop(0, 'rgba(220,250,255,.26)'); lg.addColorStop(1, 'rgba(220,250,255,0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.moveTo(x0, g.sea); ctx.lineTo(x0 + 40, g.sea); ctx.lineTo(x0 + 120, g.sea + 340); ctx.lineTo(x0 + 30, g.sea + 340); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    function fish(x, y, s, dir, col) {
      ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-18, -6); ctx.lineTo(-16, 0); ctx.lineTo(-18, 6); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    function drawSea(g) {
      if (S.type !== 'submarine') return;
      // 海水薄纱（让水下景物带蓝色）
      ctx.save();
      ctx.beginPath(); ctx.moveTo(0, waveY(0, g));
      for (let x = 0; x <= W; x += 8) ctx.lineTo(x, waveY(x, g));
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
      const wg = ctx.createLinearGradient(0, g.sea, 0, H);
      wg.addColorStop(0, 'rgba(70,170,210,.22)'); wg.addColorStop(.5, 'rgba(20,90,140,.3)'); wg.addColorStop(1, 'rgba(6,40,80,.42)');
      ctx.fillStyle = wg; ctx.fill();
      ctx.clip();
      // 游动的小鱼群
      for (let i = 0; i < 9; i++) {
        const dir = i % 2 ? 1 : -1;
        const span = W + 80;
        const x = ((hash(i * 2.2) * span + S.clock * (18 + hash(i) * 14) * dir) % span + span) % span - 40;
        const y = g.sea + 50 + hash(i * 3.7) * 150 + Math.sin(S.clock * 1.5 + i) * 4;
        if (Math.abs(x - g.cx) < 120 && y > g.top - 20) continue;
        fish(x, y, .7 + hash(i * 5) * .5, dir, 'rgba(16,44,72,.45)');
      }
      // 海底水草
      for (const [x, s] of [[70, 1], [120, .7], [880, 1.1], [930, .8], [40, .6]]) {
        ctx.strokeStyle = 'rgba(40,110,80,.7)'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath(); ctx.moveTo(x + k * 6, g.base);
          ctx.quadraticCurveTo(x + k * 10 + Math.sin(S.clock * 1.2 + x) * 10, g.base - 30 * s, x + k * 14 + Math.sin(S.clock * 1.2 + x) * 16, g.base - 58 * s);
          ctx.stroke();
        }
      }
      ctx.restore();
      // 海面：波光
      ctx.beginPath();
      for (let x = 0; x <= W; x += 6) { const y = waveY(x, g); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath();
      for (let x = 0; x <= W; x += 6) { const y = waveY(x, g, 1.3) + 9; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = 'rgba(210,240,255,.35)'; ctx.lineWidth = 2; ctx.stroke();
      // 海岛周围拍岸的白浪
      if (g.top < g.sea + 10) {
        for (const side of [-1, 1]) {
          // 找到山体与海面交点
          let xi = null;
          for (let d = 0; d < g.half; d += 3) { const x = g.cx + side * d; if (surf(x, g) >= g.sea) { xi = x; break; } }
          if (xi == null) continue;
          for (let k = 0; k < 4; k++) {
            const p = (S.clock * .6 + k / 4) % 1;
            const x = xi + side * p * 40;
            ctx.fillStyle = rgba(255, 255, 255, (1 - p) * .8);
            ctx.beginPath(); ctx.ellipse(x, waveY(x, g) + 1, 14 * (1 - p * .5), 4, 0, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }
    function drawBubbles(g) {
      if (S.type !== 'submarine') return;
      for (const b of S.bubbles) {
        const bg = ctx.createRadialGradient(b.x - b.r * .35, b.y - b.r * .35, .5, b.x, b.y, b.r);
        bg.addColorStop(0, 'rgba(255,255,255,.95)'); bg.addColorStop(.5, 'rgba(210,240,255,.35)'); bg.addColorStop(1, 'rgba(180,225,250,.15)');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(240,252,255,.85)'; ctx.lineWidth = 1.6; ctx.stroke();
      }
      // 海面升起的蒸汽云：白色体积蒸汽团
      {
        const steamOn = S.erupting ? clamp((S.t - .5) / 1.5, 0, 1) : 0;
        const islandUp = clamp((g.sea - g.top) / 80, 0, 1);
        const strength = Math.max(steamOn, islandUp * .9);
        if (strength > .02) {
          const baseY = Math.min(g.sea, g.top + 10);
          // 蒸汽背后的淡蓝灰衬底，让白云在浅色天空上也看得清
          ctx.save();
          const bk = ctx.createRadialGradient(g.cx + 20, baseY - 90, 10, g.cx + 20, baseY - 90, 170);
          bk.addColorStop(0, rgba(110, 150, 190, .32 * strength)); bk.addColorStop(1, 'rgba(110,150,190,0)');
          ctx.fillStyle = bk; ctx.beginPath(); ctx.ellipse(g.cx + 20, baseY - 90, 190, 140, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          for (let i = 0; i < 14; i++) {
            const p = (S.clock * .22 + i / 14) % 1;
            const x = g.cx + Math.sin(i * 2.4 + p * 3.2) * (18 + p * 80) + p * 34;
            const y = baseY - 6 - p * 190;
            const size = 70 + p * 170;
            ctx.save(); ctx.globalAlpha = (1 - p * p) * 1 * strength * Math.min(1, p * 5 + .35);
            const sg = ctx.createRadialGradient(x - size * .12, y - size * .16, 2, x, y, size * .5);
            sg.addColorStop(0, 'rgba(255,255,255,1)'); sg.addColorStop(.6, 'rgba(250,253,255,.92)'); sg.addColorStop(.85, 'rgba(226,238,248,.55)'); sg.addColorStop(1, 'rgba(210,226,240,0)');
            ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, size * .5, 0, Math.PI * 2); ctx.fill();
            for (let k = 0; k < 3; k++) {
              const a = k * 2.1 + i;
              const lx = x + Math.cos(a) * size * .22, ly = y + Math.sin(a) * size * .16 - size * .05;
              const lg = ctx.createRadialGradient(lx - 4, ly - 6, 1, lx, ly, size * .3);
              lg.addColorStop(0, 'rgba(255,255,255,.95)'); lg.addColorStop(.75, 'rgba(246,251,255,.6)'); lg.addColorStop(1, 'rgba(220,234,246,0)');
              ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, size * .3, 0, Math.PI * 2); ctx.fill();
            }
            const ug = ctx.createRadialGradient(x, y + size * .2, 2, x, y + size * .2, size * .4);
            ug.addColorStop(0, 'rgba(120,156,196,.5)'); ug.addColorStop(1, 'rgba(120,156,196,0)');
            ctx.fillStyle = ug; ctx.beginPath(); ctx.arc(x, y + size * .2, size * .4, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
          // 蒸汽底部被火山口照亮的暖光
          if (S.erupting && g.top < g.sea) {
            const wg = ctx.createRadialGradient(g.cx, g.top + 10, 2, g.cx, g.top + 10, 70);
            wg.addColorStop(0, 'rgba(255,190,110,.55)'); wg.addColorStop(1, 'rgba(255,150,60,0)');
            ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(g.cx, g.top + 10, 70, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      // 水下火山口热液辉光
      if (S.erupting && g.top > g.sea) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const gl = ctx.createRadialGradient(g.cx, g.top + 16, 2, g.cx, g.top + 16, 90);
        gl.addColorStop(0, 'rgba(255,170,70,.6)'); gl.addColorStop(1, 'rgba(255,100,30,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(g.cx, g.top + 16, 90, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // ---------- 标签热点 ----------
    function hotspots(g) {
      const list = [];
      list.push({ id: 'chamber', x: g.cx, y: g.chamberY, lx: g.cx + 250, ly: g.chamberY + 6 });
      list.push({ id: 'conduit', x: g.cx + 16, y: lerp(g.top + 30, g.chamberY - 50, .5), lx: g.cx + 250, ly: lerp(g.top + 30, g.chamberY - 50, .55) });
      list.push({ id: 'crater', x: g.cx, y: g.top + 18, lx: g.cx - 230, ly: Math.max(40, g.top - 40) });
      if (S.type === 'submarine') {
        list.push({ id: 'lava', x: g.cx + 90, y: surfaceY(g.cx + 90, g), lx: g.cx + 300, ly: Math.max(g.sea + 60, surfaceY(g.cx + 90, g) - 60) });
        list.push({ id: 'ash', x: g.cx + 30, y: Math.max(40, Math.min(g.sea - 40, g.top - 90)), lx: g.cx - 250, ly: g.sea - 120 });
      } else {
        const fx = g.cx + (g.half * .55);
        list.push({ id: 'lava', x: fx, y: surfaceY(fx, g), lx: Math.min(W - 90, fx + 150), ly: surfaceY(fx, g) - 80 });
        list.push({ id: 'ash', x: g.cx + 40, y: Math.max(50, g.top - 110), lx: g.cx + 240, ly: Math.max(50, g.top - 120) });
      }
      return list;
    }
    const labelName = id => id === 'ash' && S.type === 'submarine' ? '蒸汽气泡' : window.EARTH_DATA.volcano.parts[id].name;

    function drawHotspots(g) {
      ctx.font = '700 24px "PingFang SC","Microsoft YaHei",sans-serif';
      ctx.textBaseline = 'middle';
      for (const h of hotspots(g)) {
        const on = S.selected === h.id;
        const text = labelName(h.id);
        const tw = ctx.measureText(text).width + 30;
        const th = 42;
        ctx.strokeStyle = on ? '#d8643a' : 'rgba(60,50,40,.55)';
        ctx.lineWidth = on ? 4 : 2.5;
        ctx.setLineDash(on ? [] : [7, 6]);
        ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.lx, h.ly); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = on ? '#d8643a' : '#fff8e8';
        ctx.beginPath(); ctx.arc(h.x, h.y, on ? 11 : 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = on ? '#fff' : '#8a5a35'; ctx.lineWidth = 3; ctx.stroke();
        const x0 = h.lx - tw / 2, y0 = h.ly - th / 2;
        ctx.fillStyle = on ? '#d8643a' : 'rgba(255,253,246,.95)';
        ctx.strokeStyle = on ? '#a8461f' : '#c9b48f'; ctx.lineWidth = 2.5;
        roundRect(x0, y0, tw, th, 21); ctx.fill(); ctx.stroke();
        ctx.fillStyle = on ? '#fff' : '#3b2e24';
        ctx.textAlign = 'center';
        ctx.fillText(text, h.lx, h.ly + 1);
      }
    }
    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }


    function drawStoryGlow(g) {
      const pulse = .55 + .45 * Math.sin(S.clock * 2.1);
      const hot = S.erupting ? 1 : .45 + .2 * pulse;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const halo = ctx.createRadialGradient(g.cx, g.chamberY, 20, g.cx, g.chamberY, 210);
      halo.addColorStop(0, rgba(255, 170, 60, .28 * hot));
      halo.addColorStop(1, 'rgba(255, 110, 30, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.ellipse(g.cx, g.chamberY, 230, 120, 0, 0, Math.PI * 2); ctx.fill();
      // 岩浆柱随气压上升
      const rise = clamp((S.press + 1) / 3, .25, 1) * (S.erupting ? 1 : .55);
      const topY = lerp(g.chamberY - 30, g.top + 8, rise);
      const col = ctx.createLinearGradient(0, g.chamberY, 0, topY);
      col.addColorStop(0, rgba(255, 190, 70, .0));
      col.addColorStop(.35, rgba(255, 150, 40, .22 * hot));
      col.addColorStop(1, rgba(255, 230, 140, .55 * hot));
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(g.cx - 7, g.chamberY - 10);
      ctx.lineTo(g.cx - 5, topY);
      ctx.lineTo(g.cx + 5, topY);
      ctx.lineTo(g.cx + 7, g.chamberY - 10);
      ctx.closePath(); ctx.fill();
      for (let i = 0; i < 5; i++) {
        const p = (S.clock * (.25 + S.press * .08) + i / 5) % 1;
        const y = lerp(g.chamberY - 16, topY, p);
        ctx.fillStyle = rgba(255, 246, 200, .75 * (1 - p * .3));
        ctx.beginPath(); ctx.ellipse(g.cx + Math.sin(p * 8 + i) * 2, y, 3.2, 6, 0, 0, Math.PI * 2); ctx.fill();
      }
      const cr = ctx.createRadialGradient(g.cx, g.top + 6, 2, g.cx, g.top + 6, 70);
      cr.addColorStop(0, rgba(255, 210, 90, (S.erupting ? .55 : .22) * hot));
      cr.addColorStop(1, 'rgba(255, 120, 30, 0)');
      ctx.fillStyle = cr;
      ctx.beginPath(); ctx.arc(g.cx, g.top + 6, 70, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function drawIslandGrowth(g) {
      if (S.island <= .02) return;
      const top = g.top;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(g.cx - 170, slopeY(g.cx - 170, 'submarine') + 4);
      for (let x = g.cx - 160; x <= g.cx + 160; x += 6) ctx.lineTo(x, surfaceY(x, g));
      ctx.lineTo(g.cx + 170, slopeY(g.cx + 170, 'submarine') + 4);
      ctx.closePath();
      const ig = ctx.createLinearGradient(0, top, 0, 400);
      ig.addColorStop(0, '#6d655c');
      ig.addColorStop(1, '#3a342e');
      ctx.fillStyle = ig; ctx.fill();
      if (top < g.sea - 4) {
        ctx.save(); ctx.clip();
        ctx.fillStyle = '#e7d3a0'; ctx.fillRect(g.cx - 180, g.sea - 16, 360, 22);
        ctx.fillStyle = '#6fae52'; ctx.fillRect(g.cx - 180, top - 2, 360, Math.max(0, g.sea - 18 - top));
        ctx.restore();
        const glow = ctx.createRadialGradient(g.cx, top, 4, g.cx, g.sea, 120);
        glow.addColorStop(0, 'rgba(255, 210, 120, .35)');
        glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(g.cx, Math.min(g.sea, top + 20), 120, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function drawSeaShimmer(g) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const y = g.sea + 2 + Math.sin(S.clock * 1.6 + i) * 1.5;
        const x = 40 + i * 120 + Math.sin(S.clock * .7 + i) * 10;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 46, y); ctx.stroke();
      }
      ctx.restore();
    }

    function drawMountain(g) {
      if (S.type === 'shield') drawShieldBody(g);
      else if (S.type === 'strato') drawStratoBody(g);
      else drawSubBody(g);
    }

    function render() {
      resize();
      const cw = canvas.width, ch = canvas.height;
      const scale = Math.min(cw / W, ch / H);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = S.type === 'submarine' ? '#123f68' : '#5c3f31'; ctx.fillRect(0, 0, cw, ch);
      const ox = (cw - W * scale) / 2, oy = (ch - H * scale) / 2;
      ctx.fillStyle = S.type === 'submarine' ? '#8fd0ee' : (S.erupting && S.visc >= 1 ? '#6f86ad' : '#6fb2e0'); ctx.fillRect(0, 0, cw, Math.max(0, oy + 2));
      const sx = S.shake ? Math.sin(S.clock * 60) * 5 * S.shake : 0;
      ctx.setTransform(scale, 0, 0, scale, ox + sx * scale, oy);
      const g = geom();
      ctx.save();
      ctx.beginPath(); ctx.rect(-ox / scale - 2, -oy / scale - 2, cw / scale + 4, ch / scale + 4); ctx.clip();
      if (artReady(S.type)) {
        ctx.drawImage(ART[S.type], 0, 0, W, H);
        drawStoryGlow(g);
        if (S.type === 'submarine') drawIslandGrowth(g);
        if (S.type !== 'submarine') drawAsh(g);
        drawLavaRivers(g);
        drawFlows(g);
        drawBombs();
        if (S.type === 'submarine') drawSeaShimmer(g);
        drawBubbles(g);
      } else {
        drawSky(g);
        if (S.type !== 'submarine') drawAsh(g);
        drawGround(g);
        drawWaterBack(g);
        drawMountain(g);
        drawInterior(g);
        drawLavaRivers(g);
        drawFlows(g);
        drawBombs();
        drawSea(g);
        drawBubbles(g);
      }
      ctx.restore();
      drawHotspots(g);
      if (S.type === 'submarine' && S.island >= .98) {
        ctx.font = '800 30px "PingFang SC","Microsoft YaHei",sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(255,253,246,.92)';
        roundRect(W / 2 - 170, 40, 340, 54, 27); ctx.fill();
        ctx.fillStyle = '#2f6b45'; ctx.fillText('新的火山岛长出海面啦！', W / 2, 68);
      }
    }

    function loop(ts) {
      if (!S.active) return;
      const dt = Math.min(.05, (ts - (S.last || ts)) / 1000);
      S.last = ts;
      update(dt);
      render();
      S.raf = requestAnimationFrame(loop);
    }

    canvas.addEventListener('pointerdown', ev => {
      const r = canvas.getBoundingClientRect();
      const cw = canvas.width, ch = canvas.height;
      const scale = Math.min(cw / W, ch / H);
      const px = (ev.clientX - r.left) * (cw / r.width), py = (ev.clientY - r.top) * (ch / r.height);
      const x = (px - (cw - W * scale) / 2) / scale, y = (py - (ch - H * scale) / 2) / scale;
      const g = geom();
      let hit = null;
      for (const h of hotspots(g)) {
        if (Math.hypot(x - h.lx, y - h.ly) < 70 || Math.hypot(x - h.x, y - h.y) < 34) { hit = h.id; break; }
      }
      if (!hit) {
        // 点在部位本身附近也算
        if (Math.hypot((x - g.cx) / 150, (y - g.chamberY) / 48) < 1) hit = 'chamber';
      }
      S.selected = hit;
      if (opts.onHotspot) opts.onHotspot(hit);
    });

    return {
      setActive(on) { S.active = on; cancelAnimationFrame(S.raf); if (on) { S.last = 0; S.raf = requestAnimationFrame(loop); } },
      setType, erupt, reset,
      setVisc(v) { S.visc = v; }, setPress(v) { S.press = v; },
      getState() { return { type: S.type, visc: S.visc, press: S.press, erupting: S.erupting, island: S.island, selected: S.selected }; },
      resize() { resize(); render(); }
    };
  };
})();
