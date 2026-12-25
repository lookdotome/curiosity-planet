/* 地貌雕刻师：百万年时间机器（冰川刨蚀 / 瀑布后退 / 河湾变牛轭湖）—— 绘本级立体剖面插画 */
(function () {
  const W = 1000, H = 640;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); };
  const fbm = x => noise1(x) * .55 + noise1(x * 2.13 + 7.7) * .28 + noise1(x * 4.31 + 3.1) * .17;
  const rgba = (r, g, b, a) => 'rgba(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ',' + a + ')';

  window.createSculptorLab = function (opts) {
    const canvas = opts.canvas;
    const ctx = canvas.getContext('2d');
    const S = { lab: 'glacier', t: 0, playing: false, active: false, raf: 0, last: 0, clock: 0, stage: -1 };


    const PLATES = {};
    ['glacier', 'waterfall', 'oxbow', 'coast', 'plates', 'karst'].forEach(lab => {
      PLATES[lab] = [1, 2, 3, 4].map(n => {
        const im = new Image();
        im.src = 'images/storybook/sculptor/' + lab + '-' + n + '.webp';
        return im;
      });
    });
    const plateReady = im => im && im.complete && im.naturalWidth > 0;
    function drawPlates(lab, t) {
      const arr = PLATES[lab];
      if (!arr || !arr.every(plateReady)) return false;
      const u = clamp(t, 0, 1) * 3;
      const i = Math.min(2, Math.floor(u));
      const f = u - i;
      ctx.drawImage(arr[i], 0, 0, W, H);
      if (f > 0.001) {
        ctx.save();
        ctx.globalAlpha = f;
        ctx.drawImage(arr[i + 1], 0, 0, W, H);
        ctx.restore();
      }
      return true;
    }
    function drawAtmosphere(lab, t) {
      const st = stageOf(t);
      ctx.save();
      if (lab === 'glacier') {
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        const n = t > .15 && t < .9 ? 46 : 18;
        for (let i = 0; i < n; i++) {
          const x = (hash(i * 3.1) * W + Math.sin(S.clock * .4 + i) * 12) % W;
          const y = (hash(i * 7.7) * H + S.clock * (18 + hash(i) * 16)) % H;
          ctx.globalAlpha = .35 + hash(i * 2) * .45;
          ctx.beginPath(); ctx.arc(x, y, 1.4 + hash(i) * 1.8, 0, Math.PI * 2); ctx.fill();
        }
      } else if (lab === 'waterfall' || lab === 'oxbow' || lab === 'coast') {
        ctx.strokeStyle = 'rgba(255,255,255,.45)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 14; i++) {
          const x = (hash(i * 4.2) * W + S.clock * (12 + i)) % W;
          const y = (lab === 'coast' ? 430 : lab === 'waterfall' ? 500 : 360) + hash(i * 2.4) * 120;
          const w = 16 + Math.sin(S.clock * 2 + i) * 8;
          ctx.globalAlpha = .25 + .25 * Math.sin(S.clock * 2.2 + i);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w * .5, y - 3, x + w, y); ctx.stroke();
        }
      } else if (lab === 'plates') {
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 10; i++) {
          const x = (hash(i * 5.5) * W + S.clock * 8) % W;
          const y = 530 + hash(i) * 90;
          ctx.fillStyle = rgba(255, 190, 80, .12 + .08 * Math.sin(S.clock + i));
          ctx.beginPath(); ctx.ellipse(x, y, 40, 8, 0, 0, Math.PI * 2); ctx.fill();
        }
      } else if (lab === 'karst') {
        if (t < .78) {
          ctx.strokeStyle = 'rgba(150,200,230,.55)';
          ctx.lineWidth = 1.6;
          for (let i = 0; i < 28; i++) {
            const x = 80 + (i * 31) % 840;
            const y = (hash(i * 3) * 180 + S.clock * 180) % 210;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke();
          }
        } else {
          for (let i = 0; i < 16; i++) {
            const x = 430 + hash(i) * 140;
            const y = 280 + ((S.clock * 20 + hash(i * 2) * 180) % 200);
            ctx.fillStyle = rgba(255, 236, 170, .35);
            ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      ctx.restore();
      drawStoryLabels(lab, t, st);
    }
    function drawStoryLabels(lab, t, st) {
      if (lab === 'glacier') {
        if (st === 0) label('V 形河谷', 130, 590, { size: 24 });
        else if (st === 1 || st === 2) label(st === 2 ? '冰川正在退去' : '厚厚的冰川像巨大的推土机', 500, 150, { size: 24, color: '#24527a' });
        if (st >= 2) label('U 形谷', 130, 590, { size: 24 });
        if (st === 3) label('冰碛湖', 500, 470, { size: 22, color: '#1f6a66' });
      } else if (lab === 'waterfall') {
        label('坚硬的岩层', 150, 300, { size: 21, bg: 'rgba(255,250,240,.92)' });
        label('较软的岩层', 150, 400, { size: 21 });
        label('跌水潭', 620, 540, { size: 21, color: '#1d5277' });
        if (st >= 2) label('瀑布原来的位置', 760, 150, { size: 20 });
        if (st >= 3) label('身后留下的峡谷', 700, 430, { size: 22 });
      } else if (lab === 'oxbow') {
        if (st <= 1) label(st === 0 ? '微微弯曲的河流' : '越来越弯的河湾', 500, 120, { size: 23 });
        if (st === 1) label('河湾的“脖子”越来越窄', 500, 250, { size: 21, color: '#7a4a25' });
        if (st === 2) label('洪水来啦！', 500, 120, { size: 24, color: '#1d5277' });
        if (st >= 2) label('截弯取直后的新河道', 500, 500, { size: 21 });
        if (st === 3) label('牛轭湖', 500, 150, { size: 23, color: '#1f5f70' });
      } else if (lab === 'coast') {
        if (st === 0) { label('陡峭的海蚀崖', 300, 120, { size: 23 }); label('海浪日夜拍打崖脚', 760, 400, { size: 20, color: '#1b5878' }); }
        if (st === 1) label('海浪掏出黑漆漆的海蚀洞', 520, 280, { size: 22, color: '#6b3e1f' });
        if (st === 2) label('打通悬崖 → 海蚀拱门！', 560, 120, { size: 23, color: '#2b5f4e' });
        if (st === 3) { label('后退的海岸悬崖', 220, 120, { size: 21 }); label('拱顶坍塌 → 孤立海蚀柱！', 700, 120, { size: 23, color: '#8a4a24' }); }
      } else if (lab === 'plates') {
        label('印度板块 →', 175, 300, { size: 20, color: '#7a3b1e' });
        label('← 亚欧板块', 825, 300, { size: 20, color: '#395246' });
        label('炽热的软流层', 500, 560, { size: 20, bg: 'rgba(255,242,226,.92)', color: '#8f2c14' });
        if (st === 0) label('远古海洋（古特提斯海）', 500, 180, { size: 22, color: '#1b5f80' });
        if (st === 1) label('海底岩层被挤弯、拱起！', 500, 160, { size: 22, color: '#7d4a22' });
        if (st === 2) label('大陆相撞，岩层剧烈褶皱隆起', 500, 90, { size: 22, color: '#5c3d22' });
        if (st === 3) { label('喜马拉雅雪山拔地而起！', 500, 70, { size: 23, color: '#244f6e' }); label('山顶藏着远古海洋化石', 760, 150, { size: 19, color: '#6b4726' }); }
      } else if (lab === 'karst') {
        if (st === 0) { label('石灰岩大山', 220, 120, { size: 21 }); label('微酸雨水顺着裂缝渗入地下', 520, 230, { size: 21, color: '#1b5f7a' }); }
        if (st === 1) label('地下水溶出宽敞溶洞与碧绿暗河', 500, 360, { size: 21, color: '#185c58' });
        if (st === 2) { label('倒挂钟乳石', 360, 390, { size: 20, color: '#6b4d28' }); label('向上生长的石笋', 640, 500, { size: 20, color: '#6b4d28' }); }
        if (st === 3) { label('洞顶塌陷 → 壮观天坑！', 500, 90, { size: 23, color: '#2b5f42' }); label('阳光照进坑底长出地下小森林', 500, 470, { size: 20, color: '#2b5f42' }); }
      }
    }

    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    }
    const stageOf = t => t < .25 ? 0 : t < .55 ? 1 : t < .82 ? 2 : 3;

    function label(text, x, y, opts2) {
      opts2 = opts2 || {};
      ctx.font = (opts2.bold ? '800 ' : '700 ') + (opts2.size || 24) + 'px "PingFang SC","Microsoft YaHei",sans-serif';
      const tw = ctx.measureText(text).width + 26;
      const th = (opts2.size || 24) + 18;
      ctx.save();
      ctx.shadowColor = 'rgba(60,40,20,.18)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
      ctx.fillStyle = opts2.bg || 'rgba(255,253,246,.93)';
      ctx.beginPath(); ctx.roundRect(x - tw / 2, y - th / 2, tw, th, th / 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(190,160,120,.55)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(x - tw / 2, y - th / 2, tw, th, th / 2); ctx.stroke();
      ctx.fillStyle = opts2.color || '#2f3f36';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y + 1);
    }

    // ================= 通用画笔 =================
    function makeGrain() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      const img = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const i = (y * 256 + x) * 4;
        const n = Math.random();
        img.data[i] = img.data[i + 1] = img.data[i + 2] = n < .5 ? 0 : 255;
        img.data[i + 3] = Math.pow(Math.abs(n - .5) * 2, 1.6) * 90;
      }
      g.putImageData(img, 0, 0);
      for (let k = 0; k < 90; k++) {
        const x = Math.random() * 256, y = Math.random() * 256;
        g.strokeStyle = Math.random() < .5 ? 'rgba(30,18,12,.16)' : 'rgba(255,240,215,.14)';
        g.lineWidth = .6 + Math.random() * 1.1;
        g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + (Math.random() - .5) * 16, y + 3 + Math.random() * 8, x + (Math.random() - .5) * 24, y + 8 + Math.random() * 12); g.stroke();
      }
      for (let k = 0; k < 40; k++) {
        g.fillStyle = Math.random() < .5 ? 'rgba(255,236,200,.18)' : 'rgba(25,15,10,.2)';
        g.beginPath(); g.ellipse(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 2.5, 1 + Math.random() * 1.6, Math.random() * 3, 0, Math.PI * 2); g.fill();
      }
      return c;
    }
    let grainPat = null;
    function grainFill(alpha) {
      if (!grainPat) grainPat = ctx.createPattern(makeGrain(), 'repeat');
      ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = grainPat; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore();
    }

    function puffCloud(x, y, s, alpha) {
      const lobes = [[-.95, .12, .62], [-.45, -.22, .8], [.15, -.38, .95], [.72, -.12, .72], [1.15, .14, .5], [-.1, .18, 1.05], [.5, .2, .8]];
      ctx.save(); ctx.globalAlpha *= alpha == null ? 1 : alpha;
      for (const [dx, dy, r] of lobes) {
        const cx = x + dx * 60 * s, cy = y + dy * 40 * s + 10 * s, rr = r * 42 * s;
        const g = ctx.createRadialGradient(cx, cy, rr * .2, cx, cy, rr * 1.15);
        g.addColorStop(0, 'rgba(170,182,214,.5)'); g.addColorStop(1, 'rgba(170,182,214,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rr * 1.15, 0, Math.PI * 2); ctx.fill();
      }
      for (const [dx, dy, r] of lobes) {
        const cx = x + dx * 60 * s, cy = y + dy * 40 * s, rr = r * 40 * s;
        const g = ctx.createRadialGradient(cx - rr * .3, cy - rr * .4, rr * .1, cx, cy, rr * 1.1);
        g.addColorStop(0, 'rgba(255,253,246,.98)'); g.addColorStop(.55, 'rgba(250,246,238,.9)'); g.addColorStop(1, 'rgba(222,224,236,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rr * 1.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    function sun(x, y, r) {
      const g = ctx.createRadialGradient(x, y, r * .2, x, y, r * 4.2);
      g.addColorStop(0, 'rgba(255,240,190,.85)'); g.addColorStop(.25, 'rgba(255,230,170,.32)'); g.addColorStop(1, 'rgba(255,226,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4.2, 0, Math.PI * 2); ctx.fill();
      const c = ctx.createRadialGradient(x - r * .25, y - r * .25, r * .1, x, y, r);
      c.addColorStop(0, '#fffbe8'); c.addColorStop(.7, '#ffe7a0'); c.addColorStop(1, '#ffd27a');
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }

    // 立体雪山：锯齿山脊 + 受光面/背光面 + 雪
    function alpinePeak(px, py, baseY, halfW, opt) {
      opt = opt || {};
      const seed = opt.seed || 1;
      const left = [], right = [];
      const N = 14;
      for (let i = 0; i <= N; i++) {
        const f = i / N;
        const jag = i === 0 || i === N ? 0 : (fbm(i * .9 + seed) - .5) * halfW * .16;
        left.push([lerp(px, px - halfW, Math.pow(f, 1.15)) + jag, lerp(py, baseY, f) + jag * .4]);
        right.push([lerp(px, px + halfW, Math.pow(f, 1.15)) + jag, lerp(py, baseY, f) - jag * .3]);
      }
      // 整体
      ctx.beginPath(); ctx.moveTo(px, py);
      left.forEach(p => ctx.lineTo(p[0], p[1]));
      ctx.lineTo(px + halfW, baseY);
      right.slice().reverse().forEach(p => ctx.lineTo(p[0], p[1]));
      ctx.closePath();
      const body = ctx.createLinearGradient(px - halfW, py, px + halfW, baseY);
      body.addColorStop(0, opt.lit || '#9fb3c6'); body.addColorStop(.5, opt.mid || '#7c90a6'); body.addColorStop(1, opt.dark || '#566a82');
      ctx.fillStyle = body; ctx.fill();
      ctx.save(); ctx.clip();
      // 背光面（右侧）
      ctx.beginPath(); ctx.moveTo(px, py);
      ctx.lineTo(px + halfW * .12, baseY); ctx.lineTo(px + halfW * 1.2, baseY); ctx.lineTo(px + halfW * 1.2, py - 20);
      ctx.closePath();
      const shade = ctx.createLinearGradient(px, py, px + halfW, baseY);
      shade.addColorStop(0, opt.shadeTop || 'rgba(70,90,125,.55)'); shade.addColorStop(1, opt.shadeBot || 'rgba(50,66,100,.7)');
      ctx.fillStyle = shade; ctx.fill();
      // 山脊棱线刻面
      for (let k = 1; k < 5; k++) {
        const f = k / 5;
        ctx.strokeStyle = k % 2 ? 'rgba(255,255,255,.12)' : 'rgba(30,40,70,.14)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px + (k % 2 ? -6 : 4), py + 10);
        ctx.lineTo(px - halfW * f * .9, baseY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px + 4, py + 10); ctx.lineTo(px + halfW * f, baseY); ctx.stroke();
      }
      // 雪
      const snowDepth = opt.snow == null ? .42 : opt.snow;
      const snowY = lerp(py, baseY, snowDepth);
      ctx.beginPath(); ctx.moveTo(px - halfW * 1.2, snowY + 60);
      ctx.lineTo(px - halfW * 1.2, py - 20); ctx.lineTo(px + halfW * 1.2, py - 20); ctx.lineTo(px + halfW * 1.2, snowY + 60);
      for (let x = px + halfW * 1.2; x >= px - halfW * 1.2; x -= 6) {
        const d = Math.abs(x - px) / halfW;
        ctx.lineTo(x, snowY + d * 30 + (fbm(x * .05 + seed) - .5) * 26 - Math.abs(Math.sin(x * .08 + seed)) * 10);
      }
      ctx.closePath();
      const sg = ctx.createLinearGradient(px - halfW * .5, py, px + halfW * .6, snowY);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(.55, '#f1f6fb'); sg.addColorStop(1, '#cfdcea');
      ctx.fillStyle = sg; ctx.fill();
      // 雪的背光
      ctx.save(); ctx.clip();
      ctx.fillStyle = 'rgba(140,165,200,.32)';
      ctx.beginPath(); ctx.moveTo(px + 2, py - 10); ctx.lineTo(px + halfW * 1.3, py - 10); ctx.lineTo(px + halfW * 1.3, baseY); ctx.lineTo(px + halfW * .1, baseY); ctx.closePath(); ctx.fill();
      // 雪沟
      ctx.strokeStyle = 'rgba(120,150,190,.35)'; ctx.lineWidth = 2.5;
      for (let k = 0; k < 5; k++) {
        const sx = px + (k - 2) * halfW * .16;
        ctx.beginPath(); ctx.moveTo(px + (sx - px) * .2, py + 14); ctx.lineTo(sx, snowY + 10 + hash(k + seed) * 20); ctx.stroke();
      }
      ctx.restore();
      grainFill(.35);
      ctx.restore();
      // 轮廓
      ctx.beginPath(); ctx.moveTo(left[left.length - 1][0], baseY);
      left.slice().reverse().forEach(p => ctx.lineTo(p[0], p[1]));
      right.forEach(p => ctx.lineTo(p[0], p[1]));
      ctx.strokeStyle = 'rgba(40,50,75,.45)'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
    }

    function pine(x, y, s, tone) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.fillStyle = 'rgba(30,30,20,.2)'; ctx.beginPath(); ctx.ellipse(4, 2, 16, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4630'; ctx.fillRect(-2.2, -16, 4.4, 17);
      const tiers = [[-14, 20, 20], [-28, 16, 19], [-41, 12, 18], [-53, 7.5, 15]];
      tiers.forEach(([ty, w, h]) => {
        const g = ctx.createLinearGradient(-w, ty, w, ty);
        g.addColorStop(0, tone ? '#5f9a5a' : '#5b9a55'); g.addColorStop(.5, '#33643c'); g.addColorStop(1, '#22462e');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, ty - h);
        ctx.bezierCurveTo(w * .35, ty - h * .55, w * .55, ty - h * .25, w, ty + 2);
        ctx.quadraticCurveTo(w * .6, ty - 2, w * .45, ty + 3);
        ctx.quadraticCurveTo(w * .2, ty - 1, 0, ty + 3);
        ctx.quadraticCurveTo(-w * .2, ty - 1, -w * .45, ty + 3);
        ctx.quadraticCurveTo(-w * .6, ty - 2, -w, ty + 2);
        ctx.bezierCurveTo(-w * .55, ty - h * .25, -w * .35, ty - h * .55, 0, ty - h);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(20,40,24,.35)'; ctx.lineWidth = 1; ctx.stroke();
      });
      ctx.restore();
    }
    function rockChunk(x, y, s, rot, light, dark, moss) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
      const pts = [[-10, 3], [-8, -5], [-2, -9], [6, -7], [10, -1], [8, 5], [0, 7]];
      ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      const g = ctx.createLinearGradient(-8, -9, 8, 7);
      g.addColorStop(0, light || '#b6a28c'); g.addColorStop(1, dark || '#5e4c40');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(45,30,22,.55)'; ctx.lineWidth = 1.4; ctx.stroke();
      if (moss) { ctx.fillStyle = 'rgba(110,150,70,.75)'; ctx.beginPath(); ctx.ellipse(-2, -6, 6, 2.6, -.2, 0, Math.PI * 2); ctx.fill(); }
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
    function flower(x, y, s, col) {
      ctx.strokeStyle = '#4f7f38'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 9 * s); ctx.stroke();
      ctx.fillStyle = col;
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 2.6 * s, y - 9 * s + Math.sin(a) * 2.6 * s, 2.1 * s, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(x, y - 9 * s, 1.6 * s, 0, Math.PI * 2); ctx.fill();
    }

    // ================= 冰川刨蚀 =================
    function glacierScene(t) {
      const sky = ctx.createLinearGradient(0, 0, 0, 380);
      sky.addColorStop(0, '#6fb0de'); sky.addColorStop(.45, '#a9d4ee'); sky.addColorStop(.8, '#e3eef0'); sky.addColorStop(1, '#f6efdc');
      ctx.fillStyle = sky; ctx.fillRect(-200, -200, W + 400, H + 400);
      sun(120, 70, 28);
      puffCloud(330 + Math.sin(S.clock * .05) * 6, 64, .7, .92);
      puffCloud(600, 46, .55, .85);

      // 远山层
      alpinePeak(150, 150, 350, 190, { seed: 2, lit: '#c3d2e2', mid: '#a9bcd0', dark: '#93a8c0', shadeTop: 'rgba(120,140,175,.35)', shadeBot: 'rgba(110,130,165,.45)', snow: .5 });
      alpinePeak(360, 196, 350, 150, { seed: 5, lit: '#bccddd', mid: '#a2b5ca', dark: '#8ea3bb', shadeTop: 'rgba(120,140,175,.35)', shadeBot: 'rgba(110,130,165,.45)', snow: .45 });
      // 角峰：随时间被削得更尖
      const horn = smooth(.5, 1, t);
      const peakTop = lerp(168, 58, horn), halfW = lerp(180, 118, horn);
      alpinePeak(770, peakTop, 350, halfW, { seed: 3.3, snow: lerp(.38, .5, horn) });
      alpinePeak(950, 210, 350, 110, { seed: 7.7, lit: '#b3c5d6', mid: '#9aaec3', dark: '#869bb2', snow: .4 });
      // 山脚薄雾
      const mist = ctx.createLinearGradient(0, 270, 0, 350);
      mist.addColorStop(0, 'rgba(240,246,250,0)'); mist.addColorStop(1, 'rgba(240,246,250,.6)');
      ctx.fillStyle = mist; ctx.fillRect(-200, 270, W + 400, 80);
      if (horn > .3) label('角峰', 770, peakTop - 30, { size: 22 });

      // 山谷横剖面：从 V 形渐变成 U 形
      const widen = smooth(.18, .8, t);
      const rimY = 340, floorY = lerp(520, 540, widen);
      const halfTop = lerp(150, 330, widen);
      const rimEdge = x => (x < 500 - halfTop || x > 500 + halfTop) ? 6 : 0;
      const prof = x => {
        const d = Math.abs(x - 500);
        if (d >= halfTop) return rimY;
        const u = d / halfTop;
        const expo = lerp(1.0, 3.2, widen);
        return floorY - (floorY - rimY) * Math.pow(u, expo);
      };
      const roughProf = x => {
        const d = Math.abs(x - 500);
        const inside = d < halfTop - 6;
        return prof(x) - rimEdge(x) + (inside ? (fbm(x * .06 + 1) - .5) * 5 : (fbm(x * .02 + 4) - .5) * 6);
      };
      const valley = () => {
        ctx.beginPath(); ctx.moveTo(-200, roughProf(0));
        for (let x = -200; x <= W + 200; x += 4) ctx.lineTo(x, roughProf(clamp(x, 0, W)) + (x < 0 || x > W ? 0 : 0));
        ctx.lineTo(W + 200, H + 200); ctx.lineTo(-200, H + 200); ctx.closePath();
      };
      const rock = ctx.createLinearGradient(0, rimY, 0, H);
      rock.addColorStop(0, '#a98a64'); rock.addColorStop(.45, '#8c6b4c'); rock.addColorStop(1, '#63482f');
      valley(); ctx.fillStyle = rock; ctx.fill();
      ctx.save(); valley(); ctx.clip();
      // 倾斜的变质岩条带
      for (let i = -6; i < 22; i++) {
        const x0 = i * 70;
        ctx.beginPath(); ctx.moveTo(x0, rimY - 20);
        ctx.bezierCurveTo(x0 + 40, 440, x0 + 20, 540, x0 + 80, H + 40);
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(60,40,25,.22)' : i % 3 === 1 ? 'rgba(240,214,170,.16)' : 'rgba(120,80,50,.18)';
        ctx.lineWidth = 10 + (i % 3) * 5; ctx.stroke();
      }
      // 水平层理
      for (let y = 370; y < H + 40; y += 34) {
        ctx.beginPath();
        for (let x = -20; x <= W + 20; x += 12) { const yy = y + Math.sin(x * .012 + y) * 4 + (fbm(x * .02 + y) - .5) * 4; x < 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
        ctx.strokeStyle = 'rgba(50,30,18,.16)'; ctx.lineWidth = 2; ctx.stroke();
      }
      // 嵌在岩层里的砾石
      for (let k = 0; k < 40; k++) {
        const x = hash(k * 1.9) * W, y = 380 + hash(k * 3.1 + 2) * (H - 380);
        if (y < prof(x) + 18) continue;
        rockChunk(x, y, .35 + hash(k * 4) * .6, hash(k) * 3, '#c4a783', '#5b4331');
      }
      grainFill(.6);
      // 谷壁内侧的环境光遮蔽
      ctx.strokeStyle = 'rgba(40,25,15,.22)'; ctx.lineWidth = 14;
      ctx.beginPath(); for (let x = -20; x <= W + 20; x += 4) { const y = roughProf(clamp(x, 0, W)) + 8; x < -20 + 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
      ctx.restore();

      // 谷顶草地与植被
      ctx.beginPath();
      for (let x = -200; x <= W + 200; x += 4) { const y = roughProf(clamp(x, 0, W)); x < -199 ? ctx.moveTo(x, y - 12) : ctx.lineTo(x, y - 12); }
      for (let x = W + 200; x >= -200; x -= 4) ctx.lineTo(x, roughProf(clamp(x, 0, W)) + 6);
      ctx.closePath();
      const grass = ctx.createLinearGradient(0, rimY - 16, 0, rimY + 8);
      grass.addColorStop(0, '#9ccc66'); grass.addColorStop(.6, '#6ea64a'); grass.addColorStop(1, '#4e7f38');
      ctx.fillStyle = grass; ctx.fill();
      ctx.save(); ctx.clip(); grainFill(.3); ctx.restore();
      // 谷沿墨线
      ctx.beginPath(); for (let x = -200; x <= W + 200; x += 4) { const y = roughProf(clamp(x, 0, W)); x < -199 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.strokeStyle = 'rgba(45,30,20,.5)'; ctx.lineWidth = 2.2; ctx.stroke();

      const leftRim = 500 - halfTop, rightRim = 500 + halfTop;
      // 谷沿松树
      const pines = [[30, .9], [70, 1.15], [112, .75], [W - 36, 1.05], [W - 80, .8]];
      for (const [x, s] of pines) if (x < leftRim - 20 || x > rightRim + 20) pine(x, roughProf(x) - 8, s);
      for (let k = 0; k < 26; k++) {
        const x = hash(k * 2.7 + 3) * W;
        if (x > leftRim - 14 && x < rightRim + 14) continue;
        tuft(x, roughProf(x) - 10, .8 + hash(k) * .5);
        if (hash(k * 5) > .65) flower(x + 6, roughProf(x) - 10, .8, hash(k * 8) > .5 ? '#f5a3c0' : '#fff0a0');
      }

      // 早期：V 形谷底的小河
      if (t < .22) {
        const a = 1 - smooth(.12, .22, t);
        ctx.save(); ctx.globalAlpha = a;
        const cx = 500, top = floorY - 16;
        const wg = ctx.createLinearGradient(cx - 30, 0, cx + 30, 0);
        wg.addColorStop(0, '#2f7fb4'); wg.addColorStop(.5, '#7cc6ea'); wg.addColorStop(1, '#2f7fb4');
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.moveTo(cx - 34, top); ctx.quadraticCurveTo(cx, top - 5, cx + 34, top); ctx.lineTo(cx + 22, floorY + 4); ctx.quadraticCurveTo(cx, floorY + 8, cx - 22, floorY + 4); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) { const yy = top + 4 + i * 6; const sh = (S.clock * 20 + i * 9) % 18 - 9; ctx.beginPath(); ctx.moveTo(cx - 14 + sh, yy); ctx.lineTo(cx + 8 + sh, yy); ctx.stroke(); }
        ctx.restore();
        if (a > .5) label('V 形河谷里的小河', 500, floorY - 70, { size: 22 });
      }

      // 冰川：出现 → 充满谷地 → 退去
      const appear = smooth(.08, .3, t), retreat = smooth(.74, .96, t);
      const iceAmt = appear * (1 - retreat);
      if (iceAmt > .01) {
        ctx.save();
        ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(W + 200, -200); ctx.lineTo(W + 200, roughProf(W));
        for (let x = W + 200; x >= -200; x -= 4) ctx.lineTo(x, roughProf(clamp(x, 0, W)));
        ctx.closePath(); ctx.clip();
        const iceTop = lerp(floorY - 20, rimY - 26, iceAmt) + retreat * 60;
        const topAt = x => iceTop + Math.sin(x * .016 + S.clock * .4) * 5 + Math.sin(x * .043) * 3 + (fbm(x * .03) - .5) * 6;
        ctx.globalAlpha = clamp(iceAmt * 1.5, 0, .96);
        ctx.beginPath(); ctx.moveTo(-200, topAt(0));
        for (let x = -200; x <= W + 200; x += 8) ctx.lineTo(x, topAt(clamp(x, -200, W + 200)));
        ctx.lineTo(W + 200, H + 200); ctx.lineTo(-200, H + 200); ctx.closePath();
        const ig = ctx.createLinearGradient(0, iceTop - 10, 0, floorY + 20);
        ig.addColorStop(0, '#f2fbff'); ig.addColorStop(.18, '#cdeefa'); ig.addColorStop(.5, '#8fd0ee'); ig.addColorStop(.8, '#4f9fd6'); ig.addColorStop(1, '#2f74ad');
        ctx.fillStyle = ig; ctx.fill();
        ctx.save(); ctx.clip();
        // 冰内的蓝色深裂纹带（斜向流线）
        for (let i = 0; i < 7; i++) {
          const y = iceTop + 60 + i * 26;
          ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,.28)' : 'rgba(30,90,150,.22)'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(140 + i * 20, y); ctx.bezierCurveTo(360, y + 16, 640, y + 14, 860 - i * 20, y - 4); ctx.stroke();
        }
        // 冰裂隙：深蓝色锯齿裂缝，带亮边
        for (let i = 0; i < 11; i++) {
          const x = 90 + i * 82 + ((S.clock * 6) % 40);
          const depth = 50 + (i % 3) * 26;
          const lean = (i % 2 ? 1 : -1) * 18;
          ctx.beginPath(); ctx.moveTo(x, topAt(x) + 4);
          ctx.lineTo(x + lean * .5, topAt(x) + depth * .45);
          ctx.lineTo(x + lean * .3 - 5, topAt(x) + depth * .7);
          ctx.lineTo(x + lean, topAt(x) + depth);
          ctx.strokeStyle = 'rgba(24,78,136,.6)'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();
          ctx.save(); ctx.translate(3, 0);
          ctx.strokeStyle = 'rgba(235,250,255,.7)'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.restore();
        }
        // 冰面雪盖
        ctx.beginPath(); ctx.moveTo(-200, topAt(-200) - 2);
        for (let x = -200; x <= W + 200; x += 8) ctx.lineTo(x, topAt(x) - 2);
        for (let x = W + 200; x >= -200; x -= 10) ctx.lineTo(x, topAt(x) + 14 + (fbm(x * .04 + 2) - .5) * 8);
        ctx.closePath();
        const sn = ctx.createLinearGradient(0, iceTop - 8, 0, iceTop + 20);
        sn.addColorStop(0, 'rgba(255,255,255,.98)'); sn.addColorStop(1, 'rgba(226,242,252,.75)');
        ctx.fillStyle = sn; ctx.fill();
        // 冰晶闪光
        for (let k = 0; k < 22; k++) {
          const x = hash(k * 3.7) * W, y = topAt(x) + 20 + hash(k * 1.3 + 4) * (floorY - iceTop - 20);
          const tw = .4 + .6 * Math.abs(Math.sin(S.clock * 1.5 + k));
          ctx.fillStyle = rgba(255, 255, 255, .75 * tw);
          const r = 2 + hash(k) * 2.5;
          ctx.beginPath(); ctx.moveTo(x, y - r * 2); ctx.lineTo(x + r * .6, y); ctx.lineTo(x, y + r * 2); ctx.lineTo(x - r * .6, y); ctx.closePath(); ctx.fill();
        }
        // 冰碛：冰川底部和内部夹带的石块，被拖着走
        for (let i = 0; i < 18; i++) {
          const x = 60 + ((i * 57 + S.clock * 7) % 880);
          const bottom = prof(x);
          const y = i % 3 === 0 ? bottom - 8 - hash(i) * 6 : bottom - 22 - hash(i * 2) * 50;
          if (y < iceTop + 20) continue;
          rockChunk(x, y, .55 + hash(i * 3) * .6, hash(i) * 3 + S.clock * .05, '#9c9088', '#4a423e');
        }
        // 底部冰碛层（暗色碎石带）
        ctx.beginPath();
        for (let x = -20; x <= W + 20; x += 6) { const y = prof(clamp(x, 0, W)) - 16 - (fbm(x * .05) - .5) * 6; x < -19 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        for (let x = W + 20; x >= -20; x -= 6) ctx.lineTo(x, prof(clamp(x, 0, W)) + 10);
        ctx.closePath(); ctx.fillStyle = 'rgba(70,62,58,.55)'; ctx.fill();
        grainFill(.25);
        ctx.restore();
        // 冰面边缘亮线
        ctx.beginPath(); for (let x = -200; x <= W + 200; x += 8) { const y = topAt(x); x < -199 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.restore();
        if (iceAmt > .35) label(retreat > .05 ? '冰川正在退去' : '厚厚的冰川像巨大的推土机', 500, iceTop + 80, { size: 24, color: '#24527a' });
      }

      // 冰川退去后：谷底露出草甸、磨光的岩石与冰碛（带一点纵深）
      const exposed = smooth(.78, .96, t);
      if (exposed > 0) {
        ctx.save(); ctx.globalAlpha = exposed;
        ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(W + 200, -200);
        for (let x = W + 200; x >= -200; x -= 4) ctx.lineTo(x, roughProf(clamp(x, 0, W)));
        ctx.closePath(); ctx.clip();
        const backY = floorY - 118;
        ctx.beginPath();
        ctx.moveTo(500 - halfTop - 20, rimY - 6);
        for (let x = 500 - halfTop - 20; x <= 500 + halfTop + 20; x += 6) {
          const u = (x - 500) / halfTop;
          ctx.lineTo(x, rimY + 4 - 10 * (1 - u * u) + (fbm(x * .012 + 2) - .5) * 14 + Math.sin(x * .02) * 3);
        }
        ctx.lineTo(500 + halfTop + 20, floorY + 20);
        ctx.lineTo(500 - halfTop - 20, floorY + 20);
        ctx.closePath();
        const fg = ctx.createLinearGradient(0, backY - 10, 0, floorY + 10);
        fg.addColorStop(0, '#b9d98a'); fg.addColorStop(.35, '#93bf62'); fg.addColorStop(1, '#6f9a48');
        ctx.fillStyle = fg; ctx.fill();
        ctx.save(); ctx.clip(); grainFill(.28);
        for (let k = 0; k < 160; k++) {
          const x = 500 - halfTop + hash(k * 1.3 + 9) * halfTop * 2;
          const y = rimY + 10 + hash(k * 2.9 + 4) * (floorY - rimY - 10);
          const sz = 2 + (y - rimY) / (floorY - rimY) * 4;
          ctx.fillStyle = hash(k * 3.7) > .5 ? 'rgba(210,232,140,.35)' : 'rgba(60,110,40,.22)';
          ctx.beginPath(); ctx.ellipse(x, y, sz * 1.8, sz * .7, 0, 0, Math.PI * 2); ctx.fill();
        }
        for (let k = 0; k < 26; k++) {
          const x = 500 - halfTop + 10 + hash(k * 3.3) * (halfTop * 2 - 20);
          const y = backY + 6 + hash(k * 1.7) * 70;
          rockChunk(x, y, .28 + hash(k * 2) * .3, hash(k) * 3, '#b3ab9c', '#5e584e', false);
        }
        for (let k = 0; k < 16; k++) {
          const x = 500 - halfTop + 30 + hash(k * 5.1) * (halfTop * 2 - 60);
          const y = backY + 80 + hash(k * 2.3) * 50;
          if (Math.abs(x - 500) < 210 && y > floorY - 40) continue;
          rockChunk(x, y, .45 + hash(k) * .35, hash(k * 4) * 3, '#aaa294', '#565048', true);
        }
        for (let k = 0; k < 18; k++) {
          const x = 500 - halfTop + 20 + hash(k * 7.7) * (halfTop * 2 - 40);
          const y = backY + 20 + hash(k * 3.1) * 60;
          if (Math.abs(x - 500) < 200 && y > floorY - 50) continue;
          flower(x, y, .8, ['#f6d34a', '#f28bb0', '#ffffff', '#b58be0'][k % 4]);
        }
        ctx.restore();
        ctx.restore();
      }

      // 冰碛湖
      const lake = smooth(.82, 1, t);
      if (lake > 0) {
        ctx.save(); ctx.globalAlpha = lake;
        const lx0 = lerp(440, 300, lake), lx1 = lerp(560, 700, lake);
        const ly = floorY - 44;
        ctx.beginPath();
        ctx.moveTo(lx0, ly + 4);
        ctx.bezierCurveTo(lx0 + 60, ly - 14, lx1 - 60, ly - 14, lx1, ly + 4);
        ctx.bezierCurveTo(lx1 + 12, floorY + 6, lx1 - 40, floorY + 8, (lx0 + lx1) / 2, floorY + 8);
        ctx.bezierCurveTo(lx0 + 40, floorY + 8, lx0 - 12, floorY + 6, lx0, ly + 4);
        ctx.closePath();
        const lg = ctx.createLinearGradient(0, ly - 12, 0, floorY + 8);
        lg.addColorStop(0, '#7fe0cf'); lg.addColorStop(.5, '#3fb6ad'); lg.addColorStop(1, '#217e82');
        ctx.fillStyle = lg; ctx.fill();
        ctx.save(); ctx.clip();
        // 角峰倒影
        ctx.globalAlpha = lake * .38;
        ctx.save(); ctx.translate(0, ly * 2 + 6); ctx.scale(1, -1);
        alpinePeak(500 + (770 - 500) * .0 + 0, peakTop + 0, 350, halfW * .7, { seed: 3.3, snow: .5 });
        ctx.restore();
        ctx.globalAlpha = lake;
        // 波光
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const x = lx0 + 40 + i * (lx1 - lx0 - 80) / 5 + Math.sin(S.clock * 1.2 + i) * 6;
          const y = ly + 8 + (i % 3) * 8;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22 + (i % 2) * 10, y); ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(230,255,250,.8)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(lx0, ly + 4); ctx.bezierCurveTo(lx0 + 60, ly - 14, lx1 - 60, ly - 14, lx1, ly + 4); ctx.stroke();
        // 湖岸苔藓石与野花
        for (let i = 0; i < 7; i++) {
          const x = lx0 - 30 + i * 14 + hash(i) * 6;
          rockChunk(x, floorY - 4 + hash(i * 2) * 4, .6 + hash(i) * .4, hash(i) * 3, '#a9a294', '#565048', true);
        }
        for (let i = 0; i < 6; i++) {
          const x = lx1 + 18 + i * 13;
          rockChunk(x, floorY - 2 + hash(i + 9) * 4, .55 + hash(i + 3) * .4, hash(i + 1) * 3, '#a9a294', '#565048', true);
        }
        for (let i = 0; i < 8; i++) {
          const x = 150 + i * 22 + hash(i * 4) * 10;
          if (x > leftRim - 30) flower(x, prof(x) - 12, .9, i % 2 ? '#f6b3d0' : '#ffe27a');
        }
        ctx.restore();
        if (lake > .6) label('冰碛湖', 500, floorY - 78, { size: 22, color: '#1f6a66' });
      }
      const st = stageOf(t);
      if (st >= 2 && widen > .6) label('U 形谷', 130, 590, { size: 24 });
      else if (st === 0) label('V 形河谷', 130, 590, { size: 24 });
    }

    // ================= 瀑布后退 =================
    function waterfallScene(t) {
      const sky = ctx.createLinearGradient(0, 0, 0, 280);
      sky.addColorStop(0, '#6fb2e0'); sky.addColorStop(.5, '#b3dcf0'); sky.addColorStop(1, '#f8f0dc');
      ctx.fillStyle = sky; ctx.fillRect(-200, -200, W + 400, H + 400);
      sun(880, 64, 26);
      puffCloud(200, 70, .75, .92); puffCloud(560, 46, .55, .85);
      // 远山
      ctx.beginPath(); ctx.moveTo(-10, 250);
      for (let x = -10; x <= W + 10; x += 8) ctx.lineTo(x, 190 - (fbm(x * .005 + 2) - .3) * 70 - Math.pow(Math.abs(Math.sin(x * .007 + 1)), 1.5) * 30);
      ctx.lineTo(W + 10, 260); ctx.closePath(); ctx.fillStyle = 'rgba(150,176,196,.55)'; ctx.fill();

      const retreat = smooth(.15, .95, t);
      const topY = 262, botY = 520;
      const lipX = lerp(720, 400, retreat);
      const carve = smooth(.3, .6, t);
      const under = 46 * carve * (t < .62 ? 1 : .45);

      // ---------- 上游台地顶面：森林与草地（斜俯视带） ----------
      // 台地顶面画在 topY 以上的一条带，表现地面
      ctx.save();
      ctx.beginPath(); ctx.rect(-200, 150, W + 400, topY - 150 + 2); ctx.clip();
      const meadow = ctx.createLinearGradient(0, 160, 0, topY);
      meadow.addColorStop(0, '#8fbf62'); meadow.addColorStop(1, '#6aa347');
      ctx.fillStyle = meadow; ctx.fillRect(-200, 150, W + 400, topY - 148);
      grainFill(.3);
      ctx.restore();
      // 远处树林带
      for (let i = 0; i < 22; i++) {
        const x = -10 + i * 48 + hash(i) * 16;
        const y = 176 + hash(i * 3) * 8;
        if (x > lipX - 30 && x < lipX + 60) continue;
        // 阔叶树团
        const r = 18 + hash(i * 2) * 10;
        ctx.fillStyle = 'rgba(40,60,30,.18)'; ctx.beginPath(); ctx.ellipse(x + 6, y + r * .8, r * .9, r * .25, 0, 0, Math.PI * 2); ctx.fill();
        for (const [dx, dy, rr] of [[-.4, .1, .7], [.35, .15, .65], [0, -.3, .8]]) {
          const g = ctx.createRadialGradient(x + dx * r - rr * r * .3, y + dy * r - rr * r * .4, 1, x + dx * r, y + dy * r, rr * r * 1.1);
          g.addColorStop(0, i % 3 ? '#8cc25e' : '#a3cf6a'); g.addColorStop(1, '#3f7538');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, Math.PI * 2); ctx.fill();
        }
      }
      for (let k = 0; k < 30; k++) {
        const x = hash(k * 3.3) * W, y = 214 + hash(k * 1.7) * 26;
        if (x > lipX - 10 && x < lipX + 70) continue;
        tuft(x, y, .8, '#4f8436');
      }

      // ---------- 上游河流（俯视带状，流向瀑布） ----------
      const riverTop = topY - 44, riverBot = topY + 2;
      ctx.beginPath();
      ctx.moveTo(-200, riverTop + 6);
      for (let x = -200; x <= lipX + 4; x += 10) ctx.lineTo(x, riverTop + Math.sin(x * .02) * 3);
      ctx.lineTo(lipX + 4, riverBot);
      for (let x = lipX + 4; x >= -200; x -= 10) ctx.lineTo(x, riverBot - 2 + Math.sin(x * .017 + 2) * 2);
      ctx.closePath();
      const rw = ctx.createLinearGradient(0, riverTop, 0, riverBot);
      rw.addColorStop(0, '#3f8fc4'); rw.addColorStop(.5, '#6fbede'); rw.addColorStop(1, '#4a9ccb');
      ctx.fillStyle = rw; ctx.fill();
      ctx.save(); ctx.clip();
      // 水流亮纹
      ctx.strokeStyle = 'rgba(235,250,255,.55)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const x = ((i * 61 + S.clock * 60) % (lipX + 220)) - 200;
        const y = riverTop + 8 + hash(i) * 30;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y - 2, x + 28, y); ctx.stroke();
      }
      // 靠近唇口的白色急流
      const fg = ctx.createLinearGradient(lipX - 120, 0, lipX, 0);
      fg.addColorStop(0, 'rgba(255,255,255,0)'); fg.addColorStop(1, 'rgba(255,255,255,.75)');
      ctx.fillStyle = fg; ctx.fillRect(lipX - 120, riverTop, 124, riverBot - riverTop);
      ctx.restore();
      // 河岸
      ctx.beginPath(); for (let x = -200; x <= lipX + 4; x += 10) { const y = riverTop + Math.sin(x * .02) * 3; x < -199 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.strokeStyle = 'rgba(70,100,50,.5)'; ctx.lineWidth = 3; ctx.stroke();

      // ---------- 岩体剖面 ----------
      const cliffX = x => x; 
      ctx.beginPath();
      ctx.moveTo(-200, topY); ctx.lineTo(lipX, topY);
      // 悬崖面：硬岩唇向外突出，下面软岩被掏空
      ctx.lineTo(lipX + 6, topY + 40);
      ctx.bezierCurveTo(lipX - 4, topY + 70, lipX - under * .9, topY + 120, lipX - under, botY - 70);
      ctx.quadraticCurveTo(lipX - under - 4, botY - 10, lipX - under * .5, botY + 4);
      ctx.lineTo(W + 200, botY + 4);
      ctx.lineTo(W + 200, H + 200); ctx.lineTo(-200, H + 200); ctx.closePath();
      const rock = ctx.createLinearGradient(0, topY, 0, H);
      rock.addColorStop(0, '#c9a273'); rock.addColorStop(.4, '#b98a5e'); rock.addColorStop(1, '#8a5e3e');
      ctx.fillStyle = rock; ctx.fill();
      ctx.save(); ctx.clip();
      // 软岩（页岩/泥岩）：细密的暖赭色薄层
      for (let y = topY + 52; y < H + 40; y += 11) {
        ctx.beginPath();
        for (let x = -20; x <= W + 20; x += 12) { const yy = y + Math.sin(x * .01 + y * .3) * 2.5 + (fbm(x * .02 + y) - .5) * 2; x < -19 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
        ctx.strokeStyle = ((y / 11) | 0) % 3 === 0 ? 'rgba(90,50,28,.28)' : ((y / 11) | 0) % 3 === 1 ? 'rgba(255,226,180,.22)' : 'rgba(150,80,46,.2)';
        ctx.lineWidth = ((y / 11) | 0) % 3 === 0 ? 2.4 : 4;
        ctx.stroke();
      }
      // 掏空处的阴影
      const cav = ctx.createRadialGradient(lipX - under * .6, botY - 50, 10, lipX - under * .6, botY - 50, 130);
      cav.addColorStop(0, 'rgba(40,20,10,.45)'); cav.addColorStop(1, 'rgba(40,20,10,0)');
      ctx.fillStyle = cav; ctx.fillRect(lipX - 200, topY, 300, botY - topY + 20);
      grainFill(.55);
      ctx.restore();

      // 硬岩盖层：块状灰岩/砂岩，竖直节理
      ctx.save();
      ctx.beginPath(); ctx.rect(-200, topY - 2, lipX + 208, 50); ctx.clip();
      ctx.beginPath(); ctx.moveTo(-200, topY);
      ctx.lineTo(lipX + 2, topY);
      ctx.lineTo(lipX + 8, topY + 22);
      ctx.lineTo(lipX + 2, topY + 46);
      ctx.lineTo(-200, topY + 48); ctx.closePath();
      const cap = ctx.createLinearGradient(0, topY, 0, topY + 48);
      cap.addColorStop(0, '#b9ab95'); cap.addColorStop(.5, '#9a8b76'); cap.addColorStop(1, '#75685a');
      ctx.fillStyle = cap; ctx.fill();
      ctx.save(); ctx.clip();
      // 块状节理
      for (let x = -10; x < lipX; x += 46 + (hash(x) * 14)) {
        ctx.strokeStyle = 'rgba(50,40,32,.45)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, topY + 2); ctx.lineTo(x + 4 + hash(x * 2) * 6, topY + 46); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,245,225,.25)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(x + 3, topY + 2); ctx.lineTo(x + 7 + hash(x * 2) * 6, topY + 46); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(50,40,32,.3)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-200, topY + 24); ctx.lineTo(lipX, topY + 23); ctx.stroke();
      grainFill(.6);
      ctx.restore();
      ctx.strokeStyle = 'rgba(40,30,24,.6)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-200, topY + 47); ctx.lineTo(lipX + 2, topY + 46); ctx.stroke();
      ctx.restore();
      // 盖层顶上的草皮边
      ctx.fillStyle = '#6aa347'; ctx.fillRect(-200, topY - 5, lipX + 202, 7);
      // 悬崖边垂下的草皮与藤蔓
      for (let x = -10; x < lipX - 6; x += 14) {
        const len = 6 + hash(x * .37) * 12;
        ctx.fillStyle = hash(x) > .5 ? '#5f9a40' : '#6faa48';
        ctx.beginPath(); ctx.moveTo(x, topY + 1); ctx.quadraticCurveTo(x + 4, topY + len, x + 8, topY + 1); ctx.closePath(); ctx.fill();
      }
      // 下游峡谷：后退后露出的两侧谷壁（远处右壁 + 前景左壁），表现峡谷深度
      if (retreat > .08) {
        const wallA = clamp(retreat * 1.4, 0, 1);
        // 远处谷壁：从原瀑布位置向右延伸，顶部是台地
        ctx.save(); ctx.globalAlpha = wallA;
        const wx0 = 720;
        ctx.beginPath(); ctx.moveTo(wx0, topY - 2);
        for (let x = wx0; x <= W + 200; x += 8) ctx.lineTo(x, topY + 40 + (fbm(x * .02 + 1) - .5) * 10 + (x - wx0) * .02);
        ctx.lineTo(W + 200, botY - 20); ctx.lineTo(wx0 + 30, botY - 20);
        ctx.quadraticCurveTo(wx0 - 6, topY + 150, wx0, topY - 2);
        ctx.closePath();
        const wg = ctx.createLinearGradient(0, topY, 0, botY);
        wg.addColorStop(0, '#b39a78'); wg.addColorStop(.2, '#9c7654'); wg.addColorStop(1, '#74543a');
        ctx.fillStyle = wg; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = '#a89a86'; ctx.fillRect(wx0 - 20, topY - 4, W, 40);
        for (let y = topY + 46; y < botY; y += 12) {
          ctx.strokeStyle = ((y / 12) | 0) % 2 ? 'rgba(90,50,28,.22)' : 'rgba(255,226,180,.2)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(wx0 - 20, y); ctx.lineTo(W + 200, y + 4); ctx.stroke();
        }
        grainFill(.5);
        const sh = ctx.createLinearGradient(wx0, 0, wx0 + 160, 0);
        sh.addColorStop(0, 'rgba(40,25,15,.35)'); sh.addColorStop(1, 'rgba(40,25,15,0)');
        ctx.fillStyle = sh; ctx.fillRect(wx0 - 20, topY, 200, botY - topY);
        ctx.restore();
        // 谷壁顶上的草与树
        ctx.fillStyle = '#6aa347';
        ctx.beginPath(); ctx.moveTo(wx0, topY - 6); ctx.lineTo(W + 200, topY - 6); ctx.lineTo(W + 200, topY + 6); ctx.lineTo(wx0, topY + 4); ctx.closePath(); ctx.fill();
        for (const [x, sc] of [[800, .55], [860, .7], [930, .5], [975, .62]]) pine(x, topY - 2, sc);
        ctx.restore();
      }

      // ---------- 下游：峡谷与河流 ----------
      // 后退后，右侧原位置留下峡谷：表现为下游河面更宽、远处谷壁
      const downTop = botY - 18;
      ctx.beginPath();
      ctx.moveTo(lipX - under - 60, downTop + 2);
      for (let x = lipX - under - 60; x <= W + 200; x += 10) ctx.lineTo(x, downTop + Math.sin(x * .02 + 1) * 2);
      ctx.lineTo(W + 200, botY + 16); ctx.lineTo(lipX - under - 60, botY + 16); ctx.closePath();
      const dw = ctx.createLinearGradient(0, downTop, 0, botY + 16);
      dw.addColorStop(0, '#5aa6cf'); dw.addColorStop(1, '#2f78a8');
      ctx.fillStyle = dw; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(235,250,255,.5)'; ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        const x = lipX + ((i * 53 + S.clock * 50) % 700);
        const y = downTop + 8 + hash(i * 2) * 18;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12, y - 2, x + 24, y); ctx.stroke();
      }
      ctx.restore();
      // 下游河岸前景（底部一条岩石/草地岸）
      ctx.beginPath(); ctx.moveTo(-200, H + 200); ctx.lineTo(-200, botY + 14);
      for (let x = -200; x <= W + 200; x += 10) ctx.lineTo(x, botY + 12 + Math.sin(x * .015) * 3 + (fbm(x * .03) - .5) * 4);
      ctx.lineTo(W + 200, H + 200); ctx.closePath();
      // 左岸只在上游岩体下方：整个底部是近景河岸
      const bank = ctx.createLinearGradient(0, botY + 10, 0, H);
      bank.addColorStop(0, '#8fbf62'); bank.addColorStop(.25, '#a8895f'); bank.addColorStop(1, '#7a5a3c');
      ctx.fillStyle = bank; ctx.fill();
      ctx.save(); ctx.clip(); grainFill(.5); ctx.restore();

      // ---------- 跌水潭 ----------
      const poolX = lipX + 26, poolRx = 80 + under;
      ctx.beginPath(); ctx.ellipse(poolX, botY - 2, poolRx, 20 + carve * 6, 0, 0, Math.PI * 2);
      const pg = ctx.createRadialGradient(poolX, botY - 4, 4, poolX, botY, poolRx);
      pg.addColorStop(0, '#bfe9f2'); pg.addColorStop(.35, '#4f9fc8'); pg.addColorStop(1, '#23618c');
      ctx.fillStyle = pg; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const rr = 18 + i * 18 + ((S.clock * 18) % 18);
        ctx.globalAlpha = clamp(1 - rr / 80, 0, 1) * .8;
        ctx.beginPath(); ctx.ellipse(lipX + 30, botY - 2, rr * 1.6, rr * .35, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();

      // ---------- 瀑布 ----------
      const fallW0 = 34, fallW1 = 52;
      ctx.beginPath();
      ctx.moveTo(lipX - 22, topY - 8);
      ctx.bezierCurveTo(lipX + 34, topY + 30, lipX + 50, topY + 120, lipX + 46, botY - 6);
      ctx.lineTo(lipX + 46 - fallW1, botY - 6);
      ctx.bezierCurveTo(lipX + 6, topY + 130, lipX - 2, topY + 60, lipX - 22 - fallW0, topY - 8);
      ctx.closePath();
      const flow = ctx.createLinearGradient(lipX - 30, 0, lipX + 50, 0);
      flow.addColorStop(0, 'rgba(150,205,235,.9)'); flow.addColorStop(.35, 'rgba(240,252,255,.98)'); flow.addColorStop(.7, 'rgba(255,255,255,.98)'); flow.addColorStop(1, 'rgba(140,200,232,.9)');
      ctx.fillStyle = flow; ctx.fill();
      ctx.save(); ctx.clip();
      // 竖直泡沫条纹
      for (let i = 0; i < 12; i++) {
        const fx = lipX - 48 + i * 8.5;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(90,160,205,.45)' : 'rgba(255,255,255,.85)';
        ctx.lineWidth = i % 3 === 0 ? 2 : 3;
        ctx.beginPath();
        for (let y = topY - 10; y <= botY; y += 10) {
          const k = (y - topY) / (botY - topY);
          const xx = fx + k * 26 + Math.sin(y * .05 + i) * 1.5;
          y === topY - 10 ? ctx.moveTo(xx, y) : ctx.lineTo(xx, y);
        }
        ctx.stroke();
      }
      // 向下流动的泡沫段
      for (let i = 0; i < 14; i++) {
        const p = ((S.clock * .9 + i / 14) % 1);
        const y = lerp(topY - 6, botY - 4, p);
        const x = lipX - 40 + hash(i) * 70 + p * 26;
        ctx.strokeStyle = rgba(255, 255, 255, .9 - p * .2); ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y + 18 + p * 10); ctx.stroke();
      }
      ctx.restore();
      // 底部白色水花
      for (let i = 0; i < 9; i++) {
        const p = (S.clock * .8 + i / 9) % 1;
        const x = lipX + 10 + (hash(i) - .5) * 90 * (.5 + p);
        const y = botY - 4 - Math.sin(p * Math.PI) * (26 + hash(i * 2) * 20);
        ctx.fillStyle = rgba(255, 255, 255, (1 - p) * .9);
        ctx.beginPath(); ctx.ellipse(x, y, 5 + p * 6, 4 + p * 4, 0, 0, Math.PI * 2); ctx.fill();
      }

      // ---------- 水雾 ----------
      for (let i = 0; i < 12; i++) {
        const p = (S.clock * .35 + i / 12) % 1;
        const x = lipX + 24 + Math.sin(i * 2.1 + p * 3) * (30 + p * 70);
        const y = botY - 10 - p * 120;
        const r = 18 + p * 46;
        const mg = ctx.createRadialGradient(x, y, 1, x, y, r);
        mg.addColorStop(0, rgba(255, 255, 255, (1 - p) * .55)); mg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      // 水雾里的小彩虹
      ctx.save();
      ctx.globalAlpha = .55;
      const cols = ['rgba(240,90,90,.7)', 'rgba(245,170,70,.7)', 'rgba(250,230,100,.7)', 'rgba(110,200,110,.7)', 'rgba(90,160,230,.7)', 'rgba(150,110,210,.7)'];
      cols.forEach((c, i) => {
        ctx.strokeStyle = c; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(lipX + 40, botY - 6, 110 - i * 4.5, Math.PI * 1.08, Math.PI * 1.62); ctx.stroke();
      });
      ctx.restore();

      // ---------- 崩落的硬岩块 ----------
      const fallen = smooth(.35, 1, t);
      const nb = Math.round(fallen * 9);
      for (let i = 0; i < nb; i++) {
        const x = lipX + 60 + i * 34 + hash(i * 3) * 14;
        if (x > W - 10) continue;
        const y = botY + 2 + hash(i * 5) * 8;
        ctx.save(); ctx.translate(x, y); ctx.rotate((hash(i) - .5) * .6); ctx.scale(1.3 + hash(i * 2) * .6, 1.1);
        ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(-11, -9); ctx.lineTo(-2, -14); ctx.lineTo(12, -10); ctx.lineTo(15, 2); ctx.lineTo(6, 8); ctx.closePath();
        const bg = ctx.createLinearGradient(-10, -14, 10, 8);
        bg.addColorStop(0, '#c2b49e'); bg.addColorStop(1, '#6e6256');
        ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = 'rgba(40,30,24,.6)'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.restore();
      }
      if (t > .45 && t < .8) {
        const fall = ((S.clock * .6) % 1);
        ctx.save(); ctx.translate(lipX + 16, topY + 44 + fall * 190); ctx.rotate(fall * 2.4);
        ctx.beginPath(); ctx.moveTo(-16, 4); ctx.lineTo(-12, -10); ctx.lineTo(4, -14); ctx.lineTo(16, -4); ctx.lineTo(12, 10); ctx.lineTo(-6, 11); ctx.closePath();
        ctx.fillStyle = '#8d8070'; ctx.fill(); ctx.strokeStyle = 'rgba(40,30,24,.6)'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.restore();
      }

      // 标注
      label('坚硬的岩层', Math.max(110, lipX / 2), topY + 24, { size: 21, bg: 'rgba(255,250,240,.92)' });
      label('较软的岩层', Math.max(110, lipX / 2), topY + 124, { size: 21 });
      label('跌水潭', poolX + 10, botY + 52, { size: 21, color: '#1d5277' });
      if (retreat > .2) {
        ctx.strokeStyle = 'rgba(120,80,40,.6)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(720, topY - 60); ctx.lineTo(720, botY); ctx.stroke();
        ctx.setLineDash([]);
        label('瀑布原来的位置', 720, topY - 84, { size: 20 });
        ctx.strokeStyle = '#b8613a'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(700, 128); ctx.lineTo(lipX + 20, 128); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(lipX + 20, 128); ctx.lineTo(lipX + 38, 118); ctx.lineTo(lipX + 38, 138); ctx.closePath(); ctx.fillStyle = '#b8613a'; ctx.fill();
        label('后退方向', (700 + lipX) / 2, 98, { size: 20, color: '#8a3f22' });
      }
      if (retreat > .6) label('身后留下的峡谷', lerp(lipX, 720, .55) + 60, botY - 70, { size: 22 });
      ctx.fillStyle = '#23577f';
      ctx.font = '700 22px "PingFang SC","Microsoft YaHei",sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('上游 →', 20, topY - 62);
      ctx.fillStyle = '#eaf6ff';
      ctx.textAlign = 'right'; ctx.fillText('下游 →', W - 70, botY - 44 > H - 30 ? H - 30 : botY + 60);
    }

    // ================= 河湾变牛轭湖 =================
    function oxbowScene(t) {
      // 斜俯视河谷：远处丘陵 + 冲积平原
      const sky = ctx.createLinearGradient(0, 0, 0, 150);
      sky.addColorStop(0, '#8cc4e6'); sky.addColorStop(1, '#e6f0e0');
      ctx.fillStyle = sky; ctx.fillRect(-200, -200, W + 400, 360);
      puffCloud(180, 40, .55, .9); puffCloud(820, 34, .5, .85);
      // 远山丘陵
      ctx.beginPath(); ctx.moveTo(-10, 120);
      for (let x = -10; x <= W + 10; x += 8) ctx.lineTo(x, 86 - (fbm(x * .004 + 3) - .3) * 50 - Math.sin(x * .009) * 10);
      ctx.lineTo(W + 10, 130); ctx.closePath(); ctx.fillStyle = 'rgba(140,170,190,.6)'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-10, 140);
      for (let x = -10; x <= W + 10; x += 8) ctx.lineTo(x, 112 - (fbm(x * .006 + 7) - .3) * 40);
      ctx.lineTo(W + 10, 150); ctx.closePath();
      const hill = ctx.createLinearGradient(0, 70, 0, 150);
      hill.addColorStop(0, '#8fb56a'); hill.addColorStop(1, '#6d9a50');
      ctx.fillStyle = hill; ctx.fill();
      // 丘陵上的小树丛
      for (let i = 0; i < 40; i++) {
        const x = hash(i * 2.1) * W, y = 104 + hash(i * 3.7) * 30;
        ctx.fillStyle = i % 2 ? '#4f7f3c' : '#5d8f44';
        ctx.beginPath(); ctx.ellipse(x, y, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
      }

      // 平原
      const plain = ctx.createLinearGradient(0, 130, 0, H);
      plain.addColorStop(0, '#a9cc74'); plain.addColorStop(.5, '#93bd62'); plain.addColorStop(1, '#7aa94f');
      ctx.fillStyle = plain; ctx.fillRect(-200, 134, W + 400, H + 200);
      ctx.save(); ctx.beginPath(); ctx.rect(-200, 134, W + 400, H + 200); ctx.clip();
      // 田野色块与草地纹理
      for (let i = 0; i < 18; i++) {
        const x = hash(i * 1.3) * W, y = 150 + hash(i * 2.9) * (H - 150);
        ctx.fillStyle = i % 2 ? 'rgba(255,240,170,.08)' : 'rgba(50,90,30,.07)';
        ctx.beginPath(); ctx.ellipse(x, y, 90 + hash(i) * 60, 26 + hash(i * 4) * 16, (hash(i * 5) - .5) * .3, 0, Math.PI * 2); ctx.fill();
      }
      grainFill(.35);
      ctx.restore();

      const bend = smooth(0, .56, t);
      const flood = smooth(.5, .6, t) * (1 - smooth(.7, .8, t));
      const cutoff = smooth(.62, .72, t);
      const seal = smooth(.72, .95, t);
      const y0 = 440;
      const gap = lerp(170, 62, bend);
      const R = lerp(70, 200, bend);
      const L = 500 - gap, Rr = 500 + gap;
      const top = y0 - R * 1.55;
      // 沿路径采样并加自然扰动，让河岸不再是规整的几何弧线
      const bez = (p0, p1, p2, p3, u) => {
        const v = 1 - u;
        return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
                v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]];
      };
      const wob = (x, y, k) => (fbm(x * .009 + y * .007 + k) - .5) * 14 + Math.sin(x * .031 + y * .017 + k) * 3;
      const trace = (pts, k, move) => {
        pts.forEach((p, i) => {
          const q = pts[Math.min(pts.length - 1, i + 1)], r = pts[Math.max(0, i - 1)];
          let tx = q[0] - r[0], ty = q[1] - r[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
          const edge = Math.min(1, Math.max(0, (p[0] + 40) / 80), Math.max(0, (W + 40 - p[0]) / 80));
          const d = wob(p[0], p[1], k) * edge;
          const x = p[0] - ty * d, y = p[1] + tx * d;
          (i === 0 && move) ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
      };
      const loopPts = [];
      for (let i = 0; i <= 40; i++) { const u = i / 40;
        loopPts.push(u < .5 ? bez([L, y0], [L - R * 1.25, y0 - R * .1], [L - R * 1.15, top], [500, top], u * 2)
                            : bez([500, top], [Rr + R * 1.15, top], [Rr + R * 1.25, y0 - R * .1], [Rr, y0], (u - .5) * 2)); }
      const linePts = (x0, x1) => { const a = []; for (let x = x0; x <= x1; x += 12) a.push([x, y0 + Math.sin(x * .006) * 6]); return a; };
      const loop = () => trace(loopPts, 1, true);
      const full = () => { trace(linePts(-200, L), 2, true); trace(loopPts, 1, false); trace(linePts(Rr, W + 200), 2, false); };
      const straight = () => trace(linePts(-200, W + 200), 3, true);
      const stroke = (fn, w, style) => { ctx.strokeStyle = style; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); fn(); ctx.stroke(); };

      // 内侧凸岸的沙滩（point bar）：在河湾内侧
      if (bend > .2) {
        ctx.save(); ctx.globalAlpha = bend * .9;
        const pg = ctx.createRadialGradient(500, top + R * .55, 10, 500, top + R * .6, R * .8);
        pg.addColorStop(0, '#efdcae'); pg.addColorStop(1, '#d9bf85');
        ctx.fillStyle = pg;
        ctx.beginPath();
        for (let k = 0; k <= 48; k++) {
          const a = k / 48 * Math.PI * 2;
          const w = 1 + (fbm(k * .3 + 5) - .5) * .22;
          const px = 500 + Math.cos(a) * R * .62 * w, py = top + R * .5 + Math.sin(a) * R * .46 * w + (Math.sin(a) < 0 ? -R * .12 : 0);
          k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.strokeStyle = 'rgba(170,140,90,.35)'; ctx.lineWidth = 1.5;
        for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(500, top + R * .1, R * (.3 + k * .1), R * (.25 + k * .1), 0, .3, Math.PI - .3); ctx.stroke(); }
        ctx.restore();
        ctx.save(); ctx.clip(); grainFill(.35); ctx.restore();
        ctx.restore();
      }

      const bankW = 92, waterW = 62;
      const bankGrad = () => {
        const g = ctx.createLinearGradient(0, top - 60, 0, y0 + 60);
        g.addColorStop(0, '#e3cc95'); g.addColorStop(1, '#cdb37c');
        return g;
      };
      const waterGrad = (ox) => {
        const g = ctx.createLinearGradient(0, top - 40, 0, y0 + 40);
        if (ox) { g.addColorStop(0, '#4f9a9e'); g.addColorStop(.5, '#6fb7b0'); g.addColorStop(1, '#3d8388'); }
        else { g.addColorStop(0, '#2f7fb0'); g.addColorStop(.45, '#62b3d6'); g.addColorStop(1, '#2b6f9e'); }
        return g;
      };
      // 河岸阴影
      const bankShadow = fn => { ctx.save(); ctx.translate(0, 6); stroke(fn, bankW + 8, 'rgba(50,60,30,.18)'); ctx.restore(); };

      const drawRiver = (fn, ox) => {
        bankShadow(fn);
        stroke(fn, bankW, bankGrad());
        // 外侧陡岸：深色泥岸边线
        stroke(fn, waterW + 10, ox ? '#7d8a62' : '#8a6a45');
        stroke(fn, waterW, waterGrad(ox));
        // 水深渐变：中间深色细带
        stroke(fn, waterW * .45, ox ? 'rgba(30,90,95,.25)' : 'rgba(20,70,110,.22)');
      };

      if (cutoff < .5) {
        drawRiver(full, false);
      } else {
        drawRiver(loop, seal > .5);
        drawRiver(straight, false);
        if (seal > 0) {
          // 泥沙淤塞河湾两端
          for (const x of [L, Rr]) {
            ctx.save(); ctx.globalAlpha = seal;
            const sg = ctx.createRadialGradient(x - 10, y0 - 40, 4, x, y0 - 26, 60);
            sg.addColorStop(0, '#efe0b4'); sg.addColorStop(.7, '#d9c089'); sg.addColorStop(1, '#bfa46e');
            ctx.fillStyle = sg;
            ctx.beginPath();
            const rx = 50 + 16 * seal, ry = 40;
            for (let k = 0; k <= 28; k++) {
              const a = k / 28 * Math.PI * 2;
              const w = 1 + (fbm(k * .35 + x * .01) - .5) * .28;
              const px = x + Math.cos(a) * rx * w, py = y0 - 26 + Math.sin(a) * ry * w;
              k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
            }
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(120,95,55,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
            ctx.save(); ctx.clip();
            // 沙洲上的细纹与刚长出的小草
            ctx.strokeStyle = 'rgba(150,120,70,.3)'; ctx.lineWidth = 1.2;
            for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x - 4, y0 - 26, rx * (.35 + k * .18), ry * (.35 + k * .18), 0, 0, Math.PI * 2); ctx.stroke(); }
            for (let k = 0; k < 5; k++) tuft(x - 26 + hash(k * 3.1 + x) * 52, y0 - 40 + hash(k * 1.9 + x) * 26, .45, '#7f9e4a');
            ctx.restore();
            ctx.save(); ctx.clip(); grainFill(.4); ctx.restore();
            ctx.restore();
          }
        }
      }

      // 洪水：河水漫出，冲断河颈
      if (flood > .02) {
        ctx.save(); ctx.globalAlpha = flood * .55;
        const fg = ctx.createRadialGradient(500, y0 - 30, 20, 500, y0 - 30, 260);
        fg.addColorStop(0, 'rgba(120,170,190,.8)'); fg.addColorStop(1, 'rgba(120,170,190,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(500, y0 - 20, 300, 150, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // 冲开的缺口：泥水急流
        ctx.save(); ctx.globalAlpha = flood;
        const bg = ctx.createLinearGradient(0, y0 - 40, 0, y0 + 20);
        bg.addColorStop(0, '#9a8a62'); bg.addColorStop(.5, '#7fb0c4'); bg.addColorStop(1, '#9a8a62');
        stroke(() => { ctx.moveTo(L + 4, y0 - 4); ctx.lineTo(Rr - 4, y0 - 4); }, 50 * flood + 10, bg);
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3;
        for (let i = 0; i < 5; i++) {
          const x = L + 10 + ((i * 23 + S.clock * 90) % Math.max(20, Rr - L - 20));
          ctx.beginPath(); ctx.moveTo(x, y0 - 8); ctx.lineTo(x + 12, y0 - 4); ctx.stroke();
        }
        ctx.restore();
      }

      // 水流高光（沿河流动）
      ctx.save();
      ctx.lineCap = 'round';
      const shimmer = (fn, ox) => {
        ctx.save();
        ctx.setLineDash([26, 38]);
        ctx.lineDashOffset = -S.clock * (ox ? 8 : 70);
        stroke(fn, 6, ox ? 'rgba(255,255,255,.35)' : 'rgba(240,252,255,.6)');
        ctx.restore();
      };
      if (cutoff < .5) shimmer(full, false);
      else { shimmer(straight, false); shimmer(loop, true); }
      ctx.restore();

      // 牛轭湖边的芦苇与睡莲
      if (seal > .4) {
        ctx.save(); ctx.globalAlpha = smooth(.4, .9, seal);
        for (let i = 0; i < 26; i++) {
          const f = i / 25;
          // 沿河湾外侧分布
          const a = Math.PI * (1 + f);
          const cx = 500 + Math.cos(a) * (gap + R * 1.05) * 1.02;
          const cy = y0 - 20 + Math.sin(a) * (R * 1.25) - R * .2;
          void cx; void cy;
        }
        // 用路径采样：沿 loop 外侧
        const reeds = [];
        for (let i = 0; i <= 30; i++) {
          const u = i / 30;
          const p = u < .5
            ? bez([L, y0], [L - R * 1.25, y0 - R * .1], [L - R * 1.15, top], [500, top], u * 2)
            : bez([500, top], [Rr + R * 1.15, top], [Rr + R * 1.25, y0 - R * .1], [Rr, y0], (u - .5) * 2);
          reeds.push(p);
        }
        reeds.forEach((p, i) => {
          if (i % 1) return;
          const out = 40 + (hash(i) - .5) * 6;
          const dx = p[0] - 500, dy = p[1] - (y0 - R * .6);
          const len = Math.hypot(dx, dy) || 1;
          const x = p[0] + dx / len * out, y = p[1] + dy / len * out * .8;
          ctx.strokeStyle = i % 3 ? '#6f9a45' : '#8a9a48'; ctx.lineWidth = 2; ctx.lineCap = 'round';
          const sway = Math.sin(S.clock * 1.4 + i) * 2;
          ctx.beginPath();
          ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 3 + sway, y - 10, x - 5 + sway, y - 18);
          ctx.moveTo(x, y); ctx.lineTo(x + sway * .5, y - 21);
          ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3 + sway, y - 9, x + 6 + sway, y - 16);
          ctx.stroke();
          if (i % 4 === 0) { ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.ellipse(x + sway * .5, y - 22, 2, 5, 0, 0, Math.PI * 2); ctx.fill(); }
        });
        // 睡莲
        for (let i = 0; i < 7; i++) {
          const u = .18 + i * .1;
          const p = u < .5
            ? bez([L, y0], [L - R * 1.25, y0 - R * .1], [L - R * 1.15, top], [500, top], u * 2)
            : bez([500, top], [Rr + R * 1.15, top], [Rr + R * 1.25, y0 - R * .1], [Rr, y0], (u - .5) * 2);
          const x = p[0] + (hash(i * 3) - .5) * 20, y = p[1] + (hash(i * 7) - .5) * 14;
          ctx.fillStyle = '#5faa55'; ctx.beginPath(); ctx.ellipse(x, y, 9, 5.5, 0, .35, Math.PI * 2); ctx.fill();
          if (i % 2) { ctx.fillStyle = '#f8c6dc'; ctx.beginPath(); ctx.arc(x + 2, y - 2, 3, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.restore();
      }

      // 树丛（成簇的立体树冠）
      const cluster = (x, y, s) => {
        ctx.fillStyle = 'rgba(30,50,20,.18)'; ctx.beginPath(); ctx.ellipse(x + 10 * s, y + 12 * s, 34 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
        for (const [dx, dy, r] of [[-18, 4, 16], [16, 6, 15], [0, -8, 20], [-6, 8, 15], [10, -2, 14]]) {
          const g = ctx.createRadialGradient(x + (dx - r * .35) * s, y + (dy - r * .45) * s, 1, x + dx * s, y + dy * s, r * s * 1.15);
          g.addColorStop(0, '#a4d26e'); g.addColorStop(.55, '#6aa64c'); g.addColorStop(1, '#3d7334');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
        }
      };
      const trees = [[80, 200, 1.1], [150, 600, .9], [910, 190, 1], [860, 600, 1.15], [940, 560, .8], [50, 560, .8], [250, 170, .7]];
      for (const [x, y, s] of trees) {
        // 避开河道
        if (Math.abs(y - y0) < 70) continue;
        cluster(x, y, s);
      }
      // 草丛小花
      for (let k = 0; k < 40; k++) {
        const x = hash(k * 4.3 + 1) * W, y = 160 + hash(k * 2.3 + 5) * (H - 170);
        if (Math.abs(y - y0) < 60) continue;
        if (y > top - 50 && y < y0 && x > 200 && x < 800 && bend > .3) continue;
        tuft(x, y, .7 + hash(k) * .4, '#5d8f3a');
      }

      if (flood > .3) label('洪水来啦！', 500, y0 + 96, { size: 24, color: '#1d5277' });
      if (cutoff < .5) {
        label(bend < .3 ? '微微弯曲的河流' : '越来越弯的河湾', 500, Math.max(170, top - 78), { size: 23 });
        if (bend > .45) label('河湾的“脖子”越来越窄', 500, y0 - 10, { size: 21, color: '#7a4a25' });
      } else {
        label(seal > .6 ? '牛轭湖' : '被丢下的旧河湾', 500, Math.max(170, top - 78), { size: 23, color: '#1f5f70' });
        label('截弯取直后的新河道', 500, y0 + 80, { size: 21 });
      }
      ctx.save();
      ctx.fillStyle = 'rgba(255,253,246,.9)';
      ctx.beginPath(); ctx.roundRect(120, 150, 214, 38, 19); ctx.fill();
      ctx.fillStyle = 'rgba(40,70,40,.85)';
      ctx.font = '700 22px "PingFang SC","Microsoft YaHei",sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('俯瞰草原上的河流', 136, 170);
      ctx.restore();
    }


    // ================= 4. 海蚀四步变身（海蚀崖 → 海蚀洞 → 海蚀拱门 → 海蚀柱） =================
    function coastScene(t) {
      const caveP = smooth(.14, .44, t);
      const archP = smooth(.44, .74, t);
      const stackP = smooth(.76, .95, t);
      const collapseFlash = smooth(.74, .82, t) * (1 - smooth(.82, .94, t));

      // 晴朗暖海天空
      const sky = ctx.createLinearGradient(0, 0, 0, 440);
      sky.addColorStop(0, '#6db5e4'); sky.addColorStop(.52, '#b4dcf2'); sky.addColorStop(.86, '#f2e8d4'); sky.addColorStop(1, '#f8e6c8');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 440);
      sun(840, 108, 34);
      puffCloud(210 + Math.sin(S.clock * .12) * 14, 96, 1.05, .92);
      puffCloud(590 - Math.sin(S.clock * .09) * 12, 82, .85, .85);

      // 远海海平线
      const seaY = 415;
      const farSea = ctx.createLinearGradient(0, seaY, 0, H);
      farSea.addColorStop(0, '#3a92b4'); farSea.addColorStop(.32, '#287a9c'); farSea.addColorStop(.7, '#1d5d7a'); farSea.addColorStop(1, '#14445c');
      ctx.fillStyle = farSea; ctx.fillRect(0, seaY, W, H - seaY);

      // 海面阳光碎金反光
      ctx.save();
      for (let i = 0; i < 16; i++) {
        const sy = seaY + 12 + i * 9;
        const sw = 90 + Math.sin(S.clock * 2.1 + i * 1.4) * 28;
        ctx.fillStyle = 'rgba(255,244,205,' + (0.26 - i * 0.013) + ')';
        ctx.beginPath(); ctx.ellipse(835 + Math.sin(S.clock * 1.5 + i) * 16, sy, sw * (1 - i * 0.03), 2.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // 远方海鸥
      ctx.save();
      ctx.strokeStyle = 'rgba(255,252,245,.88)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const bx = ((i * 210 + S.clock * (22 + i * 5)) % (W + 120)) - 60;
        const by = 110 + i * 24 + Math.sin(S.clock * 2.5 + i * 2) * 8;
        const flap = Math.sin(S.clock * 6 + i * 1.7) * 6;
        ctx.beginPath();
        ctx.moveTo(bx - 12, by + flap); ctx.quadraticCurveTo(bx - 5, by - 6, bx, by);
        ctx.quadraticCurveTo(bx + 5, by - 6, bx + 12, by + flap);
        ctx.stroke();
      }
      ctx.restore();

      // 绘制带水平岩层纹理的暖赭色海岬悬崖函数
      function drawCliffPoly(pts, seed) {
        ctx.save();
        ctx.beginPath();
        pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.closePath();
        const cg = ctx.createLinearGradient(0, 150, 0, 500);
        cg.addColorStop(0, '#c8955f'); cg.addColorStop(.32, '#b47a49'); cg.addColorStop(.68, '#8d5b36'); cg.addColorStop(1, '#5e3d26');
        ctx.fillStyle = cg; ctx.fill();
        ctx.clip();
        // 水平沉积岩层色带
        const bands = [
          [190, 26, 'rgba(232,196,142,.42)'], [235, 18, 'rgba(130,78,42,.38)'],
          [275, 28, 'rgba(218,166,112,.36)'], [325, 22, 'rgba(105,62,34,.42)'],
          [370, 24, 'rgba(195,142,88,.34)'], [415, 30, 'rgba(72,44,26,.48)']
        ];
        for (const [by, bh, col] of bands) {
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.moveTo(0, by);
          for (let x = 0; x <= W; x += 28) ctx.lineTo(x, by + (fbm(x * .018 + seed + by * .02) - .5) * 14);
          ctx.lineTo(W, by + bh); ctx.lineTo(0, by + bh); ctx.closePath(); ctx.fill();
        }
        // 竖向岩石节理裂隙
        ctx.strokeStyle = 'rgba(55,32,18,.32)'; ctx.lineWidth = 1.6;
        for (let k = 0; k < 18; k++) {
          const rx = 30 + k * 42 + hash(k * 3.1 + seed) * 18;
          ctx.beginPath(); ctx.moveTo(rx, 175 + hash(k) * 40);
          ctx.lineTo(rx + (hash(k * 7) - .5) * 16, 470); ctx.stroke();
        }
        grainFill(.42);
        ctx.restore();
      }

      // 主陆地海蚀崖（左侧连陆，随海浪侵蚀略微后退）
      const mainEdge = lerp(740, 415, stackP);
      const archBridgeDrop = stackP; // 拱顶坍塌进度

      // 如果未完全坍塌，画完整海岬 + 挖洞/拱门；坍塌后分别画主悬崖与孤立海蚀柱
      if (archBridgeDrop < 0.02) {
        // 整体海岬轮廓
        const headland = [
          [-10, 520], [-10, 172], [180, 166], [360, 174], [520, 178],
          [660, 186], [735, 205], [752, 265], [744, 345], [762, 435], [770, 520]
        ];
        drawCliffPoly(headland, 11);

        // 崖顶青绿草甸
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-10, 172); ctx.lineTo(180, 166); ctx.lineTo(360, 174); ctx.lineTo(520, 178); ctx.lineTo(660, 186); ctx.lineTo(735, 205);
        ctx.lineTo(730, 224); ctx.lineTo(650, 204); ctx.lineTo(510, 198); ctx.lineTo(350, 196); ctx.lineTo(180, 188); ctx.lineTo(-10, 194);
        ctx.closePath();
        const gg = ctx.createLinearGradient(0, 160, 0, 215);
        gg.addColorStop(0, '#78ab4e'); gg.addColorStop(1, '#4c7c34');
        ctx.fillStyle = gg; ctx.fill();
        for (let k = 0; k < 24; k++) tuft(20 + k * 29, 172 + (k > 16 ? (k - 16) * 3.5 : 0), .7 + hash(k * 5) * .35, '#598d3c');
        ctx.restore();

        // 阶段 1→2：海蚀洞（深暗洞穴）→ 阶段 2→3：打通成海蚀拱门（透出明亮天空和远海！）
        if (caveP > 0.02) {
          const cx = 535, cy = 445;
          const rx = lerp(24, 96, Math.max(caveP * .7, archP));
          const ry = lerp(34, 152, Math.max(caveP * .68, archP));

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(cx - rx, cy + 40);
          ctx.lineTo(cx - rx, cy - ry * .25);
          ctx.bezierCurveTo(cx - rx, cy - ry * 1.08, cx + rx, cy - ry * 1.08, cx + rx, cy - ry * .25);
          ctx.lineTo(cx + rx, cy + 40);
          ctx.closePath();

          if (archP < 0.08) {
            // 纯海蚀洞：暗影深邃
            const dg = ctx.createRadialGradient(cx, cy - ry * .3, 8, cx, cy - ry * .2, rx * 1.2);
            dg.addColorStop(0, '#121820'); dg.addColorStop(.65, '#25262b'); dg.addColorStop(1, '#4b3626');
            ctx.fillStyle = dg; ctx.fill();
          } else {
            // 打通成海蚀拱门：先画暗洞，再按 archP 混合透出的天空与远海！
            ctx.clip();
            ctx.fillStyle = '#262426'; ctx.fillRect(cx - rx - 10, cy - ry - 20, rx * 2 + 20, ry + 80);
            ctx.globalAlpha = archP;
            const throughSky = ctx.createLinearGradient(0, cy - ry, 0, seaY);
            throughSky.addColorStop(0, '#a6d6f0'); throughSky.addColorStop(1, '#f4e6cc');
            ctx.fillStyle = throughSky; ctx.fillRect(cx - rx - 10, cy - ry - 20, rx * 2 + 20, seaY - (cy - ry - 20));
            ctx.fillStyle = '#2f86a8'; ctx.fillRect(cx - rx - 10, seaY, rx * 2 + 20, 120);
            // 拱洞内壁立体阴影厚度
            ctx.globalAlpha = 1;
            ctx.strokeStyle = 'rgba(58,36,20,.65)'; ctx.lineWidth = 14;
            ctx.stroke();
          }
          ctx.restore();

          // 拱门快坍塌前的顶部裂纹
          if (archP > .65) {
            ctx.save();
            ctx.strokeStyle = 'rgba(40,22,12,' + ((archP - .65) * 2.4) + ')';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(cx - 12, 182); ctx.lineTo(cx - 2, 228); ctx.lineTo(cx + 10, 265); ctx.lineTo(cx + 4, 292); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx + 26, 188); ctx.lineTo(cx + 16, 232); ctx.stroke();
            ctx.restore();
          }
        }
      } else {
        // 阶段 4：拱顶坍塌！左侧主悬崖 + 右侧孤立雄伟的海蚀柱
        const leftCliff = [
          [-10, 520], [-10, 172], [180, 166], [350, 174], [428, 182],
          [442, 245], [430, 340], [448, 435], [455, 520]
        ];
        drawCliffPoly(leftCliff, 11);
        // 左侧草顶
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-10, 172); ctx.lineTo(180, 166); ctx.lineTo(350, 174); ctx.lineTo(428, 182);
        ctx.lineTo(424, 200); ctx.lineTo(345, 194); ctx.lineTo(180, 188); ctx.lineTo(-10, 194); ctx.closePath();
        ctx.fillStyle = '#62943e'; ctx.fill();
        for (let k = 0; k < 15; k++) tuft(20 + k * 28, 172, .75, '#55873a');
        ctx.restore();

        // 孤立海蚀柱（十二使徒岩风格！）
        const stackPts = [
          [635, 520], [642, 420], [636, 330], [646, 248], [662, 196],
          [715, 192], [738, 212], [748, 285], [740, 365], [755, 440], [762, 520]
        ];
        drawCliffPoly(stackPts, 29);
        // 海蚀柱顶小簇海草
        ctx.save();
        ctx.beginPath(); ctx.moveTo(662, 196); ctx.lineTo(715, 192); ctx.lineTo(738, 212); ctx.lineTo(730, 222); ctx.lineTo(664, 210); ctx.closePath();
        ctx.fillStyle = '#6a9d44'; ctx.fill();
        tuft(680, 194, .65, '#55873a'); tuft(708, 194, .55, '#55873a');
        ctx.restore();

        // 坍塌瞬间坠落碎石与巨浪飞溅
        if (collapseFlash > 0.02) {
          ctx.save();
          for (let i = 0; i < 14; i++) {
            const rx = 465 + hash(i * 5.3) * 155;
            const ry = lerp(220, 445, clamp(stackP * 2.2 - hash(i * 2.1) * .4, 0, 1));
            const rr = 8 + hash(i * 7.1) * 14;
            ctx.fillStyle = i % 2 ? '#9c673b' : '#7a4d2c';
            ctx.beginPath(); ctx.ellipse(rx, ry, rr, rr * .7, hash(i) * 3, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = collapseFlash * .85;
          for (let i = 0; i < 10; i++) {
            const sx = 470 + i * 18, sy = 415 - Math.sin(i * .7) * 55 * collapseFlash;
            ctx.fillStyle = '#f8fdff';
            ctx.beginPath(); ctx.arc(sx, sy, 12 + hash(i * 4) * 14, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        // 水面残余礁石
        ctx.fillStyle = '#6a4830';
        ctx.beginPath(); ctx.ellipse(535, 442, 46, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8b6140';
        ctx.beginPath(); ctx.ellipse(522, 437, 26, 9, -.1, 0, Math.PI * 2); ctx.fill();
      }

      // 翻涌海浪与白色泡沫（前景动态层）
      for (let layer = 0; layer < 4; layer++) {
        const wy = 438 + layer * 46;
        const speed = (1.6 + layer * .45) * S.clock;
        ctx.save();
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 18) {
          const y = wy + Math.sin(x * .018 + speed + layer * 1.3) * (8 + layer * 2.5) + Math.cos(x * .035 - speed * .8) * 3.5;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.closePath();
        const wg = ctx.createLinearGradient(0, wy - 10, 0, wy + 75);
        wg.addColorStop(0, layer === 0 ? 'rgba(66,158,184,.88)' : layer === 1 ? 'rgba(46,134,165,.92)' : layer === 2 ? 'rgba(34,110,142,.95)' : 'rgba(24,86,116,.98)');
        wg.addColorStop(1, 'rgba(18,68,96,.98)');
        ctx.fillStyle = wg; ctx.fill();

        // 白色浪花边
        ctx.strokeStyle = 'rgba(246,253,255,' + (0.65 - layer * 0.1) + ')';
        ctx.lineWidth = 4 - layer * .5;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 18) {
          const y = wy + Math.sin(x * .018 + speed + layer * 1.3) * (8 + layer * 2.5) + Math.cos(x * .035 - speed * .8) * 3.5;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 撞击崖脚的水花粒子
      ctx.save();
      const splashX = stackP > .05 ? 635 : 748;
      for (let i = 0; i < 12; i++) {
        const ph = (S.clock * 1.8 + i * .27) % 1;
        const sx = splashX + (hash(i * 3.7) - .3) * 55 * ph;
        const sy = 432 - Math.sin(ph * Math.PI) * (35 + hash(i * 9.1) * 36);
        ctx.fillStyle = 'rgba(255,255,255,' + ((1 - ph) * .85) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, 3.5 + (1 - ph) * 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // 绘本标签
      if (t < .25) {
        label('陡峭的海蚀崖', 360, 134, { size: 23 });
        label('海浪日夜拍打崖脚', 780, 385, { size: 20, color: '#1b5878' });
      } else if (t < .55) {
        label('海浪掏出黑漆漆的海蚀洞', 535, 295, { size: 22, color: '#6b3e1f' });
      } else if (t < .82) {
        label('打通悬崖 → 海蚀拱门！', 535, 134, { size: 23, color: '#2b5f4e' });
      } else {
        label('后退的海岸悬崖', 235, 134, { size: 21 });
        label('拱顶坍塌 → 孤立海蚀柱！', 695, 142, { size: 23, color: '#8a4a24' });
      }
    }

    // ================= 5. 板块碰撞造山（古特提斯海 → 褶皱隆起 → 喜马拉雅雪山） =================
    function platesScene(t) {
      const squeeze = smooth(.05, .96, t);
      const seaFade = 1 - smooth(.25, .62, t);
      const uplift = smooth(.18, 1.0, t);
      const snowP = smooth(.55, .95, t);

      // 高原天空
      const sky = ctx.createLinearGradient(0, 0, 0, 340);
      sky.addColorStop(0, lerp(110, 74, uplift) > 0 ? '#5ea4dc' : '#5ea4dc');
      sky.addColorStop(.55, '#b6dcf5'); sky.addColorStop(1, '#f4ebd8');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 380);
      sun(155, 86, 30);
      puffCloud(260 + Math.sin(S.clock * .12) * 18, 92, .95, .88);
      puffCloud(760 - Math.sin(S.clock * .1) * 16, 84, 1.05, .9);

      // 底部软流层（炽热橙红地幔）
      const mantleY = 505;
      const mg = ctx.createLinearGradient(0, mantleY - 15, 0, H);
      mg.addColorStop(0, '#c84b28'); mg.addColorStop(.35, '#e0642d'); mg.addColorStop(.75, '#b8371c'); mg.addColorStop(1, '#7c1f12');
      ctx.fillStyle = mg; ctx.fillRect(0, mantleY - 15, W, H - mantleY + 15);
      // 软流层缓慢对流波纹
      ctx.save();
      ctx.strokeStyle = 'rgba(255,210,120,.26)'; ctx.lineWidth = 4;
      for (let k = 0; k < 5; k++) {
        const y = mantleY + 18 + k * 24;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 24) {
          const yy = y + Math.sin(x * .016 + S.clock * 1.1 + k) * 6;
          x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
        }
        ctx.stroke();
      }
      ctx.restore();

      // 古特提斯海（随两板块靠近逐渐变窄消失）
      const leftEdge = lerp(310, 485, squeeze);
      const rightEdge = lerp(690, 515, squeeze);
      if (seaFade > 0.02) {
        ctx.save(); ctx.globalAlpha = seaFade;
        const sg = ctx.createLinearGradient(0, 290, 0, 395);
        sg.addColorStop(0, '#4ea6cc'); sg.addColorStop(1, '#1e5f80');
        ctx.fillStyle = sg;
        ctx.fillRect(leftEdge - 30, 296, (rightEdge - leftEdge) + 60, 110);
        // 海面微光
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.5;
        for (let x = leftEdge; x < rightEdge; x += 38) {
          const wy = 300 + Math.sin(S.clock * 2.2 + x * .05) * 2.5;
          ctx.beginPath(); ctx.moveTo(x, wy); ctx.lineTo(x + 22, wy); ctx.stroke();
        }
        ctx.restore();
      }

      // 岩石圈左右大陆板块基底
      function drawPlate(x1, x2, topY, c1, c2) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x1, mantleY); ctx.lineTo(x1, topY); ctx.lineTo(x2, topY); ctx.lineTo(x2, mantleY);
        ctx.closePath();
        const pg = ctx.createLinearGradient(0, topY, 0, mantleY);
        pg.addColorStop(0, c1); pg.addColorStop(1, c2);
        ctx.fillStyle = pg; ctx.fill();
        ctx.clip(); grainFill(.36);
        ctx.restore();
      }
      drawPlate(-10, leftEdge + 35, 316, '#8f7b66', '#5e5044');
      drawPlate(rightEdge - 35, W + 10, 316, '#7e8073', '#4f524a');

      // 中央碰撞造山褶皱带：多色沉积岩层随挤压拱起、折叠成高耸山脉！
      const foldBands = [
        { base: 398, amp: 85,  col: '#6e5c52' },
        { base: 374, amp: 122, col: '#9c7858' },
        { base: 350, amp: 158, col: '#c79a66' },
        { base: 326, amp: 192, col: '#8a998c' },
        { base: 304, amp: 224, col: '#b8aa96' }
      ];
      const cx = 500;
      const halfSpan = lerp(240, 320, uplift);

      // 计算任意 x 处最顶层山脊高度（带三座主峰褶皱）
      function ridgeY(x, amp) {
        const d = (x - cx) / halfSpan;
        if (Math.abs(d) >= 1) return 316;
        const env = Math.cos(d * Math.PI * .5);
        const env2 = env * env;
        const fold = Math.sin(d * Math.PI * 3.5 + .4) * .22 + Math.cos(d * Math.PI * 2.0) * .35 + .65;
        const jag = (fbm(x * .038 + 3.2) - .5) * 28 * uplift;
        return 316 - env2 * fold * amp * uplift + jag * env;
      }

      // 自下而上绘制弯曲折叠的沉积岩层剖面
      for (let b = foldBands.length - 1; b >= 0; b--) {
        const band = foldBands[b];
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx - halfSpan, mantleY);
        for (let x = cx - halfSpan; x <= cx + halfSpan; x += 8) {
          const d = (x - cx) / halfSpan;
          const env = Math.cos(d * Math.PI * .5);
          const env2 = env * env;
          const fold = Math.sin(d * Math.PI * 3.5 + .4 + b * .12) * .22 + Math.cos(d * Math.PI * 2.0) * .35 + .65;
          const y = lerp(band.base, band.base - env2 * fold * band.amp, uplift) + (fbm(x * .038 + b) - .5) * 14 * uplift * env;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(cx + halfSpan, mantleY);
        ctx.closePath();
        ctx.fillStyle = band.col; ctx.fill();
        ctx.strokeStyle = 'rgba(48,34,24,.32)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.clip(); grainFill(.32);
        ctx.restore();
      }

      // 喜马拉雅雪顶覆盖（当山脉隆起足够高时出现白雪）
      if (snowP > 0.02) {
        const snowLine = lerp(245, 212, snowP);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx - halfSpan, snowLine + 10);
        for (let x = cx - halfSpan; x <= cx + halfSpan; x += 6) {
          const y = ridgeY(x, 224);
          ctx.lineTo(x, Math.min(y, snowLine + 10 + (fbm(x * .06) - .5) * 18));
        }
        ctx.lineTo(cx + halfSpan, snowLine + 10);
        ctx.closePath();
        const sg = ctx.createLinearGradient(0, 90, 0, snowLine + 12);
        sg.addColorStop(0, '#ffffff'); sg.addColorStop(.65, '#eef5fb'); sg.addColorStop(1, '#cde0ee');
        ctx.fillStyle = sg; ctx.fill();
        ctx.restore();
      }

      // 两侧绿色高原草地边
      ctx.fillStyle = '#6c9c4a';
      ctx.fillRect(0, 310, Math.max(0, cx - halfSpan + 10), 14);
      ctx.fillRect(Math.min(W, cx + halfSpan - 10), 310, W, 14);

      // 动态推力箭头（印度板块 → ← 亚欧板块）
      function pushArrow(x, y, dir) {
        const pulse = Math.sin(S.clock * 3.5) * 6 * dir;
        ctx.save();
        ctx.translate(x + pulse, y);
        ctx.fillStyle = 'rgba(255,244,214,.92)';
        ctx.strokeStyle = '#a83e20'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-36 * dir, -10); ctx.lineTo(12 * dir, -10); ctx.lineTo(12 * dir, -20);
        ctx.lineTo(38 * dir, 0); ctx.lineTo(12 * dir, 20); ctx.lineTo(12 * dir, 10); ctx.lineTo(-36 * dir, 10);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      pushArrow(155, 430, 1);
      pushArrow(845, 430, -1);

      // 绘本标签
      label('印度板块 →', 175, 372, { size: 20, color: '#7a3b1e' });
      label('← 亚欧板块', 825, 372, { size: 20, color: '#395246' });
      label('炽热的软流层', 500, 585, { size: 20, bg: 'rgba(255,242,226,.92)', color: '#8f2c14' });
      if (t < .25) {
        label('远古海洋（古特提斯海）', 500, 260, { size: 22, color: '#1b5f80' });
      } else if (t < .55) {
        label('海底岩层被挤弯、拱起！', 500, 215, { size: 22, color: '#7d4a22' });
      } else if (t < .82) {
        label('大陆相撞，岩层剧烈褶皱隆起', 500, 128, { size: 22, color: '#5c3d22' });
      } else {
        label('喜马拉雅雪山拔地而起！', 500, 96, { size: 23, color: '#244f6e' });
        label('山顶藏着远古海洋化石', 725, 168, { size: 19, color: '#6b4726' });
      }
    }

    // ================= 6. 喀斯特溶洞与天坑（雨水渗入 → 溶洞暗河 → 钟乳石石笋 → 塌陷成天坑） =================
    function karstScene(t) {
      const caveP = smooth(.12, .52, t);
      const stalP = smooth(.45, .80, t);
      const collapseP = smooth(.76, .96, t);

      // 温润江南/西南天空
      const sky = ctx.createLinearGradient(0, 0, 0, 240);
      sky.addColorStop(0, collapseP > .2 ? '#72b8e2' : '#7ba4bd');
      sky.addColorStop(1, collapseP > .2 ? '#eaf4e6' : '#d2e2e6');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 280);

      // 前期雨云 + 降雨，后期放晴出太阳！
      if (collapseP > .15) {
        ctx.save(); ctx.globalAlpha = collapseP;
        sun(680, 74, 30);
        ctx.restore();
      }
      if (collapseP < .75) {
        ctx.save(); ctx.globalAlpha = 1 - collapseP * 1.25;
        puffCloud(340, 62, 1.1, .9); puffCloud(560, 56, 1.2, .92); puffCloud(740, 68, .9, .85);
        // 细雨丝
        ctx.strokeStyle = 'rgba(130,192,226,.72)'; ctx.lineWidth = 2;
        for (let i = 0; i < 36; i++) {
          const rx = 200 + (i * 29) % 620;
          const ry = 85 + ((S.clock * 260 + hash(i * 4.3) * 180) % 130);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 16); ctx.stroke();
        }
        ctx.restore();
      }

      // 完整石灰岩剖面山体轮廓
      function hillY(x) {
        const d = (x - 500) / 520;
        return 198 - Math.cos(clamp(d, -1, 1) * Math.PI * .5) * 38 + (fbm(x * .02 + 5) - .5) * 14;
      }

      // 绘制石灰岩地层（灰白暖岩 + 水平层理 + 竖直裂隙）
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 14) ctx.lineTo(x, hillY(x));
      ctx.lineTo(W, H); ctx.closePath();
      const lg = ctx.createLinearGradient(0, 160, 0, H);
      lg.addColorStop(0, '#c8c4b8'); lg.addColorStop(.3, '#b4afa2'); lg.addColorStop(.7, '#948f84'); lg.addColorStop(1, '#706c64');
      ctx.fillStyle = lg; ctx.fill();
      ctx.clip();
      // 石灰岩砖块感水平层理与竖向裂隙
      ctx.strokeStyle = 'rgba(72,68,62,.28)'; ctx.lineWidth = 1.6;
      for (let y = 215; y < H; y += 34) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 30) {
          const yy = y + (fbm(x * .02 + y * .03) - .5) * 8;
          x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
        }
        ctx.stroke();
      }
      for (let k = 0; k < 22; k++) {
        const fx = 40 + k * 44 + (hash(k * 7) - .5) * 16;
        ctx.beginPath(); ctx.moveTo(fx, 185); ctx.lineTo(fx + (hash(k * 3) - .5) * 18, H); ctx.stroke();
      }
      grainFill(.38);
      ctx.restore();

      // 青翠山顶植被表土（若已塌陷天坑，则中间断开）
      const pitL = 375, pitR = 625;
      function drawCap(x1, x2) {
        ctx.save();
        ctx.beginPath();
        for (let x = x1; x <= x2; x += 12) { const y = hillY(x); x === x1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        for (let x = x2; x >= x1; x -= 12) ctx.lineTo(x, hillY(x) + 22);
        ctx.closePath();
        ctx.fillStyle = '#5d9344'; ctx.fill();
        for (let x = x1 + 14; x < x2 - 10; x += 28) {
          const y = hillY(x);
          const r = 13 + hash(x * 1.7) * 9;
          ctx.fillStyle = '#3f7232';
          ctx.beginPath(); ctx.arc(x + 3, y - r * .55, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#67a148';
          ctx.beginPath(); ctx.arc(x - 4, y - r * .82, r * .78, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#8ec262';
          ctx.beginPath(); ctx.arc(x - 7, y - r * .98, r * .42, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      if (collapseP < 0.08) {
        drawCap(0, W);
      } else {
        drawCap(0, pitL + 6);
        drawCap(pitR - 6, W);
      }

      // 阶段 1：雨水沿岩石裂隙向地下渗流（发光蓝线）
      if (t < .65) {
        ctx.save(); ctx.globalAlpha = 1 - smooth(.42, .65, t);
        ctx.strokeStyle = '#3da3c4'; ctx.lineWidth = 3; ctx.setLineDash([7, 7]);
        ctx.lineDashOffset = -S.clock * 48;
        for (const fx of [390, 465, 535, 610]) {
          ctx.beginPath(); ctx.moveTo(fx, hillY(fx) + 12);
          ctx.quadraticCurveTo(fx + 10, 275, fx - 6, 370); ctx.stroke();
        }
        ctx.restore();
      }

      // 地下溶洞空腔 + 塌陷后直通天空的天坑
      if (caveP > 0.02) {
        const rx = lerp(55, 255, caveP);
        const ry = lerp(35, 132, caveP);
        const cy = 445;

        ctx.save();
        ctx.beginPath();
        if (collapseP < 0.08) {
          // 封闭溶洞
          for (let a = 0; a <= 36; a++) {
            const ang = (a / 36) * Math.PI * 2;
            const wob = 1 + (fbm(a * .4 + 2.1) - .5) * .12;
            const px = 500 + Math.cos(ang) * rx * wob;
            const py = cy + Math.sin(ang) * ry * wob;
            a ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
          }
          ctx.closePath();
        } else {
          // 洞顶塌陷！形成直通地表的巨大天坑
          const openY = lerp(310, 130, collapseP);
          ctx.moveTo(pitL, openY);
          ctx.lineTo(pitL - 12, 340);
          ctx.quadraticCurveTo(235, 420, 255, 545);
          ctx.lineTo(745, 545);
          ctx.quadraticCurveTo(765, 420, pitR + 12, 340);
          ctx.lineTo(pitR, openY);
          ctx.closePath();
        }

        // 洞内背景
        const bg = ctx.createLinearGradient(0, 160, 0, 560);
        if (collapseP < 0.08) {
          bg.addColorStop(0, '#2a3038'); bg.addColorStop(.55, '#1e2830'); bg.addColorStop(1, '#16242c');
        } else {
          bg.addColorStop(0, '#cbe7f6'); bg.addColorStop(.32, '#82b6cc'); bg.addColorStop(.62, '#35484e'); bg.addColorStop(1, '#1e3438');
        }
        ctx.fillStyle = bg; ctx.fill();
        ctx.clip();

        // 洞底碧绿地下暗河
        const riverY = 515;
        const rg = ctx.createLinearGradient(0, riverY, 0, 585);
        rg.addColorStop(0, '#36a8a2'); rg.addColorStop(.5, '#207f82'); rg.addColorStop(1, '#135058');
        ctx.fillStyle = rg; ctx.fillRect(200, riverY, 600, 90);
        ctx.strokeStyle = 'rgba(215,252,248,.55)'; ctx.lineWidth = 2.5;
        for (let k = 0; k < 6; k++) {
          const rx2 = 280 + ((k * 78 + S.clock * 42) % 440);
          ctx.beginPath(); ctx.moveTo(rx2, riverY + 12 + (k % 3) * 14); ctx.lineTo(rx2 + 34, riverY + 12 + (k % 3) * 14); ctx.stroke();
        }

        // 阶段 3：钟乳石（倒挂）与石笋（向上）
        if (stalP > 0.02) {
          const stScale = stalP * (1 - collapseP * .55);
          // 两侧保留的溶洞钟乳石
          const stalX = collapseP > .1 ? [290, 328, 672, 710] : [310, 368, 430, 495, 558, 622, 682];
          for (let i = 0; i < stalX.length; i++) {
            const sx = stalX[i];
            const len = (36 + hash(i * 6.3) * 44) * stScale;
            const topY = collapseP > .1 ? 355 : 332 + Math.abs(sx - 500) * .12;
            const sg = ctx.createLinearGradient(sx - 10, topY, sx + 10, topY + len);
            sg.addColorStop(0, '#e8d7b8'); sg.addColorStop(.5, '#cfb387'); sg.addColorStop(1, '#a6875c');
            ctx.fillStyle = sg;
            ctx.beginPath(); ctx.moveTo(sx - 11, topY); ctx.lineTo(sx + 11, topY); ctx.lineTo(sx, topY + len); ctx.closePath(); ctx.fill();
            // 晶莹水滴下落
            const dp = (S.clock * 1.4 + i * .33) % 1;
            ctx.fillStyle = 'rgba(180,240,255,.85)';
            ctx.beginPath(); ctx.arc(sx, topY + len + dp * (riverY - topY - len), 3, 0, Math.PI * 2); ctx.fill();
          }
          // 洞底石笋
          for (const sx of [320, 415, 585, 675]) {
            const len = (30 + hash(sx) * 38) * stalP;
            ctx.fillStyle = '#c8ab7e';
            ctx.beginPath(); ctx.moveTo(sx - 13, riverY + 6); ctx.lineTo(sx + 13, riverY + 6); ctx.lineTo(sx, riverY + 6 - len); ctx.closePath(); ctx.fill();
          }
        }

        // 阶段 4：天坑塌陷碎石堆 + 丁达尔金色阳光光束 + 坑底小森林！
        if (collapseP > 0.08) {
          // 丁达尔阳光光束
          ctx.save(); ctx.globalAlpha = collapseP * .36;
          const beam = ctx.createLinearGradient(580, 150, 440, 520);
          beam.addColorStop(0, '#fff7cc'); beam.addColorStop(1, 'rgba(255,247,204,0)');
          ctx.fillStyle = beam;
          ctx.beginPath(); ctx.moveTo(435, 150); ctx.lineTo(615, 150); ctx.lineTo(540, 520); ctx.lineTo(320, 520); ctx.closePath(); ctx.fill();
          ctx.restore();

          // 坑底塌落巨石与茂密地下小森林
          ctx.fillStyle = '#8b867a';
          ctx.beginPath(); ctx.ellipse(500, 526, 115, 28, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#706c62';
          ctx.beginPath(); ctx.ellipse(460, 520, 52, 20, -.12, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(545, 522, 48, 18, .1, 0, Math.PI * 2); ctx.fill();
          // 坑底青翠小树与蕨类
          for (const [tx, ty, r] of [[448, 498, 18], [486, 490, 22], [528, 494, 20], [562, 502, 16]]) {
            ctx.fillStyle = '#4f8e42'; ctx.beginPath(); ctx.arc(tx, ty, r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#78bc58'; ctx.beginPath(); ctx.arc(tx - 4, ty - 5, r * .68, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();
      }

      // 绘本标签
      if (t < .25) {
        label('石灰岩大山', 240, 142, { size: 21 });
        label('微酸雨水顺着裂缝渗入地下', 500, 258, { size: 21, color: '#1b5f7a' });
      } else if (t < .55) {
        label('地下水溶出宽敞溶洞与碧绿暗河', 500, 392, { size: 21, color: '#185c58' });
      } else if (t < .82) {
        label('倒挂钟乳石', 360, 336, { size: 20, color: '#6b4d28' });
        label('向上生长的石笋', 630, 488, { size: 20, color: '#6b4d28' });
      } else {
        label('洞顶塌陷 → 壮观天坑！', 500, 118, { size: 23, color: '#2b5f42' });
        label('阳光照进坑底长出地下小森林', 500, 456, { size: 20, color: '#2b5f42' });
      }
    }

    function render() {
      resize();
      const cw = canvas.width, ch = canvas.height;
      const scale = Math.max(cw / W, ch / H); // 填满，略裁切
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#eef3e6'; ctx.fillRect(0, 0, cw, ch);
      const ox = (cw - W * scale) / 2, oy = (ch - H * scale) / 2;
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      ctx.save();
      ctx.beginPath(); ctx.rect(-ox / scale - 2, -oy / scale - 2, cw / scale + 4, ch / scale + 4); ctx.clip();
      if (drawPlates(S.lab, S.t)) {
        drawAtmosphere(S.lab, S.t);
      } else if (S.lab === 'glacier') glacierScene(S.t);
      else if (S.lab === 'waterfall') waterfallScene(S.t);
      else if (S.lab === 'oxbow') oxbowScene(S.t);
      else if (S.lab === 'coast') coastScene(S.t);
      else if (S.lab === 'plates') platesScene(S.t);
      else karstScene(S.t);
      ctx.restore();
    }

    function emit() {
      const st = stageOf(S.t);
      if (st !== S.stage) { S.stage = st; if (opts.onStage) opts.onStage(st, S.lab); }
      if (opts.onTime) opts.onTime(S.t);
    }

    function loop(ts) {
      if (!S.active) return;
      const dt = Math.min(.05, (ts - (S.last || ts)) / 1000);
      S.last = ts; S.clock += dt;
      if (S.playing) {
        S.t = clamp(S.t + dt / 24, 0, 1);
        if (S.t >= 1) { S.playing = false; if (opts.onPlayChange) opts.onPlayChange(false); }
        if (opts.onTick) opts.onTick(S.t);
        emit();
      }
      render();
      S.raf = requestAnimationFrame(loop);
    }

    return {
      setActive(on) { S.active = on; cancelAnimationFrame(S.raf); if (on) { S.last = 0; S.raf = requestAnimationFrame(loop); } else { S.playing = false; } },
      setLab(lab) { S.lab = lab; S.t = 0; S.playing = false; S.stage = -1; emit(); render(); },
      setTime(t) { S.t = clamp(t, 0, 1); emit(); render(); },
      play() { if (S.t >= 1) S.t = 0; S.playing = true; S.stage = -1; emit(); },
      pause() { S.playing = false; },
      isPlaying() { return S.playing; },
      getState() { return { lab: S.lab, t: S.t, stage: stageOf(S.t) }; },
      resize() { resize(); render(); }
    };
  };
})();
