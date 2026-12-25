// 细胞保卫战 v3：10 种微距立体细胞图鉴 + 电影级 60fps Retina 2x 三大微观血管/免疫战场引擎
window.BODY_CELLS = (function () {
  const D = window.BODY_DATA;
  const ART = window.BODY_ART;
  const I = window.BODY_ICONS;

  let active = false;
  let subMode = 'gallery'; // gallery | battle
  let selectedCellId = 'rbc';
  let battleIdx = 0;
  let stepIdx = 0;
  let completedSteps = [];
  let feedbackMsg = '';
  let feedbackKind = '';
  let playAudioCb = () => {};
  let rafId = 0;
  let animT = 0;
  let lastTs = 0;

  // v4 绘本级微观战场底图
  const battleImgs = {
    battle_knee: new Image(),
    battle_flu: new Image(),
    battle_parasite: new Image()
  };
  const battleReady = { battle_knee: false, battle_flu: false, battle_parasite: false };
  const battleSrcs = {
    battle_knee: './images/battles/battle-bacteria-bg.webp',
    battle_flu: './images/battles/battle-virus-bg.webp',
    battle_parasite: './images/battles/battle-parasite-bg.webp'
  };
  Object.keys(battleSrcs).forEach(k => {
    battleImgs[k].onload = () => { battleReady[k] = true; };
    battleImgs[k].src = battleSrcs[k];
  });

  // v4 绘本级 10 种细胞角色贴图预加载
  const cellSrcs = {
    rbc: './images/cells/cell-rbc.webp',
    platelet: './images/cells/cell-platelet.webp',
    neuron: './images/cells/cell-neuron.webp',
    neutrophil: './images/cells/cell-neutrophil.webp',
    macrophage: './images/cells/cell-macrophage.webp',
    helper_t: './images/cells/cell-helper-t.webp',
    killer_t: './images/cells/cell-killer-t.webp',
    b_cell: './images/cells/cell-bcell.webp',
    memory_cell: './images/cells/cell-memory.webp',
    eosinophil: './images/cells/cell-eosinophil.webp'
  };
  const cellImgs = {};
  const cellReady = {};
  Object.keys(cellSrcs).forEach(k => {
    const im = new Image();
    im.onload = () => { cellReady[k] = true; };
    im.src = cellSrcs[k];
    cellImgs[k] = im;
  });

  // v5 绘本透明角色贴图（细胞保卫战战场角色统一绘本风）
  const spriteSrcs = {
    rbc: './images/cells/sprite-rbc.webp',
    neutrophil: './images/cells/sprite-neutrophil.webp',
    macrophage: './images/cells/sprite-macrophage.webp',
    eosinophil: './images/cells/sprite-eosinophil.webp',
    virus: './images/cells/sprite-virus.webp',
    antibody: './images/cells/sprite-antibody.webp',
    bacteria: './images/cells/sprite-bacteria.webp',
    parasite: './images/cells/sprite-parasite.webp',
    platelet: './images/cells/sprite-platelet.webp',
    helper_t: './images/cells/sprite-helper-t.webp',
    killer_t: './images/cells/sprite-killer-t.webp',
    b_cell: './images/cells/sprite-bcell.webp',
    memory_cell: './images/cells/sprite-memory.webp'
  };
  const spriteImgs = {};
  const spriteReady = {};
  Object.keys(spriteSrcs).forEach(k => {
    const im = new Image();
    im.onload = () => { spriteReady[k] = true; };
    im.src = spriteSrcs[k];
    spriteImgs[k] = im;
  });
  // 在当前坐标系原点绘制透明贴图；size 为较长边的目标尺寸
  function drawStorySprite(ctx, key, size, rot) {
    const img = spriteImgs[key];
    if (!img || !spriteReady[key] || !img.naturalWidth) return false;
    const k = size / Math.max(img.naturalWidth, img.naturalHeight);
    const w = img.naturalWidth * k, h = img.naturalHeight * k;
    ctx.save();
    if (rot) ctx.rotate(rot);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
    return true;
  }

  function drawCellSprite(ctx, cellId, x, y, r, glowColor, t) {
    const img = cellImgs[cellId];
    if (!img || !cellReady[cellId] || img.naturalWidth === 0) return false;
    const bob = Math.sin((t || 0) * 3.2) * 1.4;
    const rr = r + bob * 0.45;
    ctx.save();
    ctx.translate(x, y);
    // 外层柔和发光光环
    ctx.shadowColor = glowColor || '#fff2c2';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(253, 247, 239, 0.94)';
    ctx.fill();
    ctx.shadowBlur = 0;
    // 圆形裁切绘制绘本细胞肖像
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, rr - 1.5, 0, Math.PI * 2);
    ctx.clip();
    const s = rr * 2.16;
    ctx.drawImage(img, -s * 0.5, -s * 0.5, s, s);
    ctx.restore();
    // 清晰暖亮光圈描边
    ctx.strokeStyle = glowColor || 'rgba(255, 248, 232, 0.9)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return true;
  }

  function drawBattleBackdrop(ctx, battleId, W, H) {
    const img = battleImgs[battleId];
    if (img && battleReady[battleId] && img.naturalWidth > 0) {
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const sc = Math.max(W / iw, H / ih);
      const dw = iw * sc, dh = ih * sc;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      // 柔和暗角让前景细胞更突出
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.22, W * 0.5, H * 0.5, W * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(8,4,14,0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
      return true;
    }
    return false;
  }


  // 三层景深漂流红细胞（远景虚化 -> 中景 -> 近景清晰）
  const bgRBCs = Array.from({ length: 24 }, (_, i) => ({
    layer: i % 3,
    x: (i * 0.083) % 1,
    y: 0.22 + ((i * 0.173) % 0.56),
    r: 6.5 + (i % 3) * 3.8 + (i % 2) * 1.4,
    spd: 0.018 + (i % 3) * 0.016,
    rot: i * 0.9
  }));

  // 血浆微光悬浮颗粒
  const plasmaMotes = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 0.071) % 1,
    y: 0.14 + ((i * 0.29) % 0.72),
    r: 1.2 + (i % 3) * 0.7,
    spd: 0.012 + (i % 4) * 0.008,
    phase: i * 1.3
  }));

  // 嗜酸性粒细胞轰击粒子（第 3 关用）
  const eosGranules = Array.from({ length: 56 }, (_, i) => ({
    src: i % 4,
    phase: (i * 0.17) % 1,
    spread: ((i * 13) % 11 - 5) * 3.4
  }));

  function init(onPlayAudio) {
    playAudioCb = onPlayAudio || (() => {});
    document.querySelectorAll('[data-cmode]').forEach(b => {
      b.addEventListener('click', () => setSubMode(b.dataset.cmode));
    });
    renderGallery();
    renderBattle();
  }

  function setActive(on) {
    active = on;
    if (on && subMode === 'battle') startLoop();
    else stopLoop();
  }

  function startLoop() {
    if (rafId) return;
    lastTs = performance.now();
    rafId = requestAnimationFrame(tickBattle);
  }

  function stopLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }

  function setSubMode(m) {
    subMode = m === 'battle' ? 'battle' : 'gallery';
    document.querySelectorAll('[data-cmode]').forEach(b => b.classList.toggle('on', b.dataset.cmode === subMode));
    const gal = document.getElementById('cells-gallery-view');
    const bat = document.getElementById('cells-battle-view');
    if (gal) gal.hidden = subMode !== 'gallery';
    if (bat) bat.hidden = subMode !== 'battle';
    if (subMode === 'battle' && active) {
      startLoop();
      drawBattleCanvas(0.016);
    } else {
      stopLoop();
    }
  }

  function selectCell(id) {
    if (!D.cells.some(c => c.id === id)) return;
    selectedCellId = id;
    renderGallery();
  }

  function renderGallery() {
    const dailyWrap = document.getElementById('cells-daily-grid');
    const immuneWrap = document.getElementById('cells-immune-grid');
    const detailWrap = document.getElementById('cell-detail-card');
    if (!dailyWrap || !immuneWrap || !detailWrap) return;

    const makeCard = c => {
      const on = c.id === selectedCellId;
      return `<button type="button" class="cell-card ${on ? 'on' : ''}" data-cell="${c.id}" style="--cc:${c.color};--cbg:${c.color}18">
        <span class="cell-art">${ART.renderCellSVG(c.id)}</span>
        <span class="cell-name">${c.name}</span>
        <span class="cell-role">${c.title}</span>
      </button>`;
    };

    dailyWrap.innerHTML = D.cells.filter(c => c.team === 'daily').map(makeCard).join('');
    immuneWrap.innerHTML = D.cells.filter(c => c.team === 'immune').map(makeCard).join('');

    document.querySelectorAll('[data-cell]').forEach(btn => {
      btn.addEventListener('click', () => selectCell(btn.dataset.cell));
    });

    const cur = D.cells.find(c => c.id === selectedCellId) || D.cells[0];
    detailWrap.innerHTML = `
      <div class="cd-head">
        <div class="cd-avatar" style="background:${cur.color}18">${ART.renderCellSVG(cur.id)}</div>
        <div>
          <span class="badge" style="background:${cur.color}1a;color:${cur.color};border:1px solid ${cur.color}44">${cur.teamLabel || (cur.team === 'daily' ? '日常勤务队' : '免疫军团')} · ${cur.badge || ''}</span>
          <h3>${cur.name}</h3>
          <div class="cd-sub">${cur.title}</div>
        </div>
      </div>
      <div class="cd-list">
        <div class="cd-row"><strong>负责目标</strong><p>${cur.target}</p></div>
        <div class="cd-row"><strong>拿手超能力</strong><p>${cur.superpower}</p></div>
        <div class="cd-row fact"><strong>微观小故事</strong><p>${cur.story}</p></div>
      </div>
      ${D.voiceBlockHTML('cell-' + cur.id)}
      <button type="button" class="spk-btn full" id="cell-speak-btn">${I.get('volume')} 听${cur.name}自我介绍</button>
    `;
    document.getElementById('cell-speak-btn')?.addEventListener('click', () => playAudioCb('cell-' + cur.id));
  }

  function selectBattle(idx) {
    battleIdx = Math.max(0, Math.min(D.battles.length - 1, idx));
    stepIdx = 0;
    completedSteps = [];
    feedbackMsg = '';
    feedbackKind = '';
    renderBattle();
  }

  function tickBattle(ts) {
    if (!active || subMode !== 'battle') return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    animT += dt;
    drawBattleCanvas(dt);
    rafId = requestAnimationFrame(tickBattle);
  }

  // ==================== 微观血管与生物角色精绘函数 ====================
  function drawRBC(ctx, x, y, r, rot, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    if (spriteReady.rbc) {
      const bob = Math.sin(animT * 3 + x * 0.05) * 0.08;
      drawStorySprite(ctx, 'rbc', r * 2.7, rot + bob);
      ctx.restore();
      return;
    }
    ctx.rotate(rot);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.25, r * 0.1, 0, 0, r * 1.15);
    g.addColorStop(0, '#ff8e96');
    g.addColorStop(0.55, '#d62839');
    g.addColorStop(1, '#750d1b');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.18, r * 0.78, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(92, 8, 18, 0.58)';
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.54, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 有机起伏 3D 血管内皮细胞壁（绝非僵硬平铺的相同椭圆！）
  function drawOrganicVesselWall(ctx, W, H, isTop, breachX, breachW) {
    const baseY = isTop ? 36 : H - 36;
    const dir = isTop ? 1 : -1;
    // 底层软组织渐变
    const wallGrad = ctx.createLinearGradient(0, isTop ? 0 : H - 56, 0, isTop ? 56 : H);
    wallGrad.addColorStop(0, isTop ? '#4a182c' : 'rgba(138, 42, 68, 0.12)');
    wallGrad.addColorStop(1, isTop ? 'rgba(138, 42, 68, 0.12)' : '#4a182c');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, isTop ? 0 : H - 56, W, 56);

    // 逐个绘制大小、隆起度微调的有机半透明内皮细胞
    let cx = -12;
    let idx = 0;
    while (cx < W + 40) {
      const cw = 54 + ((idx * 17) % 24);
      const mid = cx + cw * 0.5;
      idx++;
      if (breachW > 0 && mid > breachX - breachW * 0.5 && mid < breachX + breachW * 0.5) {
        cx += cw;
        continue;
      }
      const wave = Math.sin(animT * 1.4 + idx * 0.8) * 1.8;
      const bulge = (18 + ((idx * 11) % 8)) * dir;
      const cg = ctx.createRadialGradient(mid - 8, baseY - dir * 8, 4, mid, baseY, cw * 0.72);
      cg.addColorStop(0, 'rgba(248, 152, 168, 0.62)');
      cg.addColorStop(0.65, 'rgba(168, 56, 84, 0.72)');
      cg.addColorStop(1, 'rgba(92, 22, 46, 0.85)');
      ctx.fillStyle = cg;
      ctx.strokeStyle = 'rgba(255, 206, 214, 0.34)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(cx, isTop ? 0 : H);
      ctx.lineTo(cx, baseY + wave);
      ctx.quadraticCurveTo(mid, baseY + bulge + wave, cx + cw, baseY + wave);
      ctx.lineTo(cx + cw, isTop ? 0 : H);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // 内皮细胞扁平细胞核
      ctx.fillStyle = 'rgba(84, 20, 48, 0.55)';
      ctx.beginPath();
      ctx.ellipse(mid, baseY - dir * 7 + wave * 0.5, cw * 0.18, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      cx += cw - 3;
    }
  }

  // 有机中性粒细胞（皱褶半透明膜 + 四叶紫核）
  function drawNeutrophil(ctx, x, y, r, t, reachAngle) {
    if (spriteReady.neutrophil) {
      ctx.save();
      ctx.translate(x, y + Math.sin(t * 3.2) * 1.4);
      // 贴图默认朝上，转向目标方向
      const rot = reachAngle != null ? reachAngle - Math.PI / 2 + Math.sin(t * 2.5) * 0.06 : Math.sin(t * 2) * 0.08;
      drawStorySprite(ctx, 'neutrophil', r * 2.5, rot);
      ctx.restore();
      return;
    }
    if (drawCellSprite(ctx, 'neutrophil', x, y, r, '#9ad4ff', t)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    const pts = 24;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const reach = reachAngle != null ? Math.max(0, Math.cos(a - reachAngle)) * r * 0.32 : 0;
      const rad = r + Math.sin(a * 5 + t * 3.5) * 2.4 + reach;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.3);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
    g.addColorStop(0.55, 'rgba(182, 224, 255, 0.86)');
    g.addColorStop(1, 'rgba(98, 162, 224, 0.9)');
    ctx.fillStyle = g;
    ctx.strokeStyle = 'rgba(230, 246, 255, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.fill(); ctx.stroke();

    // 四叶紫核
    ctx.fillStyle = '#53359c';
    const lobes = [[-0.3, -0.25], [0.28, -0.22], [0.24, 0.28], [-0.28, 0.24]];
    for (const [lx, ly] of lobes) {
      ctx.beginPath(); ctx.arc(lx * r, ly * r, r * 0.24, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 伸展伪足的翡翠巨噬细胞
  function drawMacrophage(ctx, x, y, r, t) {
    if (spriteReady.macrophage) {
      ctx.save();
      ctx.translate(x, y + Math.sin(t * 2.6) * 1.6);
      drawStorySprite(ctx, 'macrophage', r * 2.7, Math.sin(t * 1.3) * 0.08);
      ctx.restore();
      return;
    }
    if (drawCellSprite(ctx, 'macrophage', x, y, r, '#6be6b8', t)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    const pts = 32;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const rad = r + Math.sin(a * 4 + t * 2.4) * (r * 0.22) + Math.cos(a * 3 - t * 1.8) * (r * 0.14);
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r * 1.35);
    g.addColorStop(0, 'rgba(186, 255, 222, 0.92)');
    g.addColorStop(0.55, 'rgba(54, 196, 134, 0.88)');
    g.addColorStop(1, 'rgba(16, 108, 72, 0.92)');
    ctx.fillStyle = g;
    ctx.strokeStyle = 'rgba(204, 255, 232, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.fill(); ctx.stroke();

    // 肾形核
    ctx.fillStyle = 'rgba(14, 82, 54, 0.78)';
    ctx.beginPath(); ctx.ellipse(-r * 0.1, 0, r * 0.34, r * 0.24, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 有机嗜酸性粒细胞（紫双叶核 + 闪耀玫红颗粒！）
  function drawEosinophil(ctx, x, y, r, t) {
    if (spriteReady.eosinophil) {
      ctx.save();
      ctx.translate(x, y);
      drawStorySprite(ctx, 'eosinophil', r * 2.5, Math.sin(t * 2.2) * 0.1);
      ctx.restore();
      return;
    }
    if (drawCellSprite(ctx, 'eosinophil', x, y, r, '#ff85c8', t)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const rad = r + Math.sin(a * 4 + t * 3.8) * 2.5;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r * 1.25);
    g.addColorStop(0, '#ffd8ee');
    g.addColorStop(0.55, '#eb5499');
    g.addColorStop(1, '#8c1a50');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#ffbddf';
    ctx.lineWidth = 1.6;
    ctx.fill(); ctx.stroke();

    // 标志性紫色双叶核
    ctx.strokeStyle = '#4e1975';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-r * 0.3, 0); ctx.lineTo(r * 0.3, 0); ctx.stroke();
    ctx.fillStyle = '#5a1d88';
    ctx.beginPath(); ctx.ellipse(-r * 0.32, 0, r * 0.26, r * 0.32, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.32, 0, r * 0.26, r * 0.32, 0.2, 0, Math.PI * 2); ctx.fill();

    // 闪耀粉红颗粒
    ctx.fillStyle = '#ffb8e2';
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + t * 0.5;
      ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.58, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 3D 棘突冠状病毒
  function drawVirus(ctx, x, y, r, t) {
    ctx.save();
    ctx.translate(x, y);
    if (spriteReady.virus) {
      drawStorySprite(ctx, 'virus', r * 3.1, t * 0.7);
      ctx.restore();
      return;
    }
    ctx.rotate(t * 0.7);
    ctx.strokeStyle = '#ff7ab2';
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85); ctx.lineTo(Math.cos(a) * r * 1.38, Math.sin(a) * r * 1.38); ctx.stroke();
      ctx.fillStyle = '#ffb3d6';
      ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.42, Math.sin(a) * r * 1.42, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
    g.addColorStop(0, '#ff94c2');
    g.addColorStop(0.6, '#b82e76');
    g.addColorStop(1, '#5c103b');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 3D Y 形抗体
  function drawAntibody(ctx, x, y, scale, rot) {
    ctx.save();
    ctx.translate(x, y);
    if (spriteReady.antibody) {
      // 原 Y 形抗体开口朝上；贴图同样开口朝上，保持相同朝向
      drawStorySprite(ctx, 'antibody', 22 * scale, rot);
      ctx.restore();
      return;
    }
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#ffd966';
    ctx.shadowColor = '#ffb830';
    ctx.shadowBlur = 6;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 8); ctx.lineTo(0, 0);
    ctx.moveTo(0, 0); ctx.lineTo(-7, -7);
    ctx.moveTo(0, 0); ctx.lineTo(7, -7);
    ctx.stroke();
    ctx.restore();
  }

  function drawBattleCanvas(dt) {
    const cv = document.getElementById('battle-canvas');
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const W = Math.max(320, Math.round(rect.width || 620));
    const H = Math.max(260, Math.round(rect.height || 360));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const battle = D.battles[battleIdx];
    const done = completedSteps.length;

    // 1. v4 绘本级微观战场底图（加载前以深邃渐变兜底）
    const drewImg = drawBattleBackdrop(ctx, battle.id, W, H);
    if (!drewImg) {
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 24, W * 0.5, H * 0.5, W * 0.72);
      bg.addColorStop(0, '#3a1628'); bg.addColorStop(1, '#140812');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. 轻量悬浮血浆微光颗粒（增加景深呼吸感）
    for (const m of plasmaMotes) {
      m.x = (m.x + dt * m.spd) % 1;
      const a = 0.20 + 0.22 * Math.sin(animT * 2.5 + m.phase);
      ctx.fillStyle = `rgba(255, 232, 218, ${a})`;
      ctx.beginPath(); ctx.arc(m.x * W, m.y * H, m.r, 0, Math.PI * 2); ctx.fill();
    }

    // ==================== 关卡 1：擦破膝盖 · 细菌入侵 ====================
    if (battle.id === 'battle_knee') {
      const bx = W * 0.50;
      const breachX = W * 0.21, breachY = H * 0.25;
      // Step 1 完成：激活星芒血小板在左上角血管破口织出金色纤维蛋白网封口！
      if (done >= 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 224, 118, 0.92)';
        ctx.shadowColor = '#ffb72b';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2.2;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(breachX - 58, breachY - 26 + (i + 3) * 9);
          ctx.quadraticCurveTo(breachX + i * 10, breachY + 12 + Math.sin(animT * 3 + i) * 4, breachX + 58, breachY - 18 + (3 - i) * 9);
          ctx.stroke();
        }
        for (let i = -1; i <= 1; i++) {
          const px = breachX + i * 32, py = breachY - 2 + Math.abs(i) * 8;
          ctx.save();
          ctx.translate(px, py + Math.sin((animT + i) * 3.2) * 1.2);
          const drewPlatelet = drawStorySprite(ctx, 'platelet', 40, Math.sin((animT + i) * 2) * 0.12);
          ctx.restore();
          if (!drewPlatelet && !drawCellSprite(ctx, 'platelet', px, py, 16, '#ffd45e', animT + i)) {
            ctx.fillStyle = '#ffe585';
            ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
          }
        }
        drawRBC(ctx, breachX - 10, breachY + 6, 8.5, 0.4, 0.9);
        drawRBC(ctx, breachX + 18, breachY - 2, 8, -0.5, 0.9);
        ctx.restore();
      }

      // 入侵杆状鞭毛绿菌（Step 2 后被中性粒细胞伪足包裹吞噬）
      const bactCount = done >= 2 ? 2 : 6;
      for (let i = 0; i < bactCount; i++) {
        const rx = bx - 90 + i * 38 + Math.sin(animT * 2.2 + i) * 14;
        const ry = 105 + (i % 3) * 42 + Math.cos(animT * 1.9 + i) * 10;
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(Math.sin(animT * 3 + i) * 0.4);
        if (spriteReady.bacteria) {
          // 贴图竖直、鞭毛朝下，转 90° 让鞭毛朝左（与原绘制一致）
          drawStorySprite(ctx, 'bacteria', 46, Math.PI / 2);
          ctx.restore();
          continue;
        }
        // 摆动鞭毛
        ctx.strokeStyle = 'rgba(138, 245, 118, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.bezierCurveTo(-24, Math.sin(animT * 12 + i) * 8, -32, -Math.sin(animT * 12 + i) * 8, -40, 0);
        ctx.stroke();
        // 立体胶囊菌体
        const bg2 = ctx.createLinearGradient(0, -8, 0, 8);
        bg2.addColorStop(0, '#c2ff8a'); bg2.addColorStop(1, '#3c9e35');
        ctx.fillStyle = bg2;
        ctx.beginPath(); ctx.roundRect(-15, -7, 30, 14, 7); ctx.fill();
        ctx.restore();
      }

      // Step 2 完成：中性粒细胞伸出弯曲伪足围攻吞噬细菌
      if (done >= 2) {
        drawNeutrophil(ctx, bx - 64 + Math.sin(animT * 2) * 10, 152, 26, animT, 0.2);
        drawNeutrophil(ctx, bx + 68 - Math.sin(animT * 2.2) * 10, 168, 25, animT + 1, Math.PI - 0.3);
      }
      // Step 3 完成：翡翠巨噬细胞优雅清扫战场
      if (done >= 3) {
        drawMacrophage(ctx, bx + Math.sin(animT * 1.5) * 46, H * 0.56, 32, animT);
      }
    }

    // ==================== 关卡 2：感冒病毒 · 特种联合作战 ====================
    else if (battle.id === 'battle_flu') {
      // 底部半透明宿主上皮细胞（病毒入侵后发紫，Step 3 杀手 T 清除后恢复健康暖粉）
      const infected = done < 3;
      for (let i = 0; i < 6; i++) {
        const ex = W * 0.14 + i * (W * 0.145);
        const ey = H - 68;
        const sick = infected && (i === 2 || i === 3);
        ctx.fillStyle = sick ? 'rgba(178, 86, 224, 0.72)' : 'rgba(255, 186, 178, 0.45)';
        ctx.strokeStyle = sick ? '#e6a8ff' : 'rgba(255, 220, 214, 0.4)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(ex - 34, ey - 18, 68, 38, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = sick ? '#641e8c' : 'rgba(150, 74, 78, 0.55)';
        ctx.beginPath(); ctx.ellipse(ex, ey + 2, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
      }

      // 飘浮的 3D 棘突病毒
      const vPositions = [[0.24, 0.36], [0.44, 0.44], [0.60, 0.34], [0.74, 0.48], [0.50, 0.62]];
      const vCount = done >= 3 ? 2 : 5;
      for (let i = 0; i < vCount; i++) {
        const vx = W * vPositions[i][0] + Math.sin(animT * 1.8 + i) * 12;
        const vy = H * vPositions[i][1] + Math.cos(animT * 1.5 + i) * 9;
        drawVirus(ctx, vx, vy, 13, animT + i);
        // Step 3：大量 3D Y 形抗体飞扑牢牢锁住病毒棘突！
        if (done >= 3) {
          for (let k = 0; k < 4; k++) {
            const a = k * 1.57 + animT * 1.2;
            drawAntibody(ctx, vx + Math.cos(a) * 20, vy + Math.sin(a) * 20, 0.9, a + Math.PI / 2);
          }
        }
      }

      // Step 1：巨噬细胞报信 + 金色抗原情报光束
      if (done >= 1) {
        drawMacrophage(ctx, W * 0.22, H * 0.58, 28, animT);
      }
      // Step 2：辅助 T 细胞释放金色细胞因子冲击波！
      if (done >= 2) {
        const hx = W * 0.36, hy = H * 0.34;
        const ring = (animT * 0.75) % 1;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 102, ${(1 - ring) * 0.85})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(hx, hy, 24 + ring * 78, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.translate(hx, hy + Math.sin(animT * 3.2) * 1.4);
        const drewHelper = drawStorySprite(ctx, 'helper_t', 66, Math.sin(animT * 1.8) * 0.06);
        ctx.restore();
        if (!drewHelper && !drawCellSprite(ctx, 'helper_t', hx, hy, 25, '#ffd966', animT)) {
          const hg = ctx.createRadialGradient(hx - 6, hy - 6, 4, hx, hy, 24);
          hg.addColorStop(0, '#d8ffe6'); hg.addColorStop(1, '#1d945f');
          ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hx, hy, 22, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Step 3：杀手 T 细胞突触爆裂清除 + B 细胞发射抗体雨
      if (done >= 3) {
        const kx = W * 0.50, ky = H * 0.62;
        ctx.save();
        ctx.translate(kx, ky + Math.sin((animT + 0.5) * 3.2) * 1.4);
        const drewKiller = drawStorySprite(ctx, 'killer_t', 66, Math.sin(animT * 2.1) * 0.06);
        ctx.restore();
        if (!drewKiller && !drawCellSprite(ctx, 'killer_t', kx, ky, 25, '#66e0ff', animT + 0.5)) {
          const kg = ctx.createRadialGradient(kx - 6, ky - 6, 4, kx, ky, 24);
          kg.addColorStop(0, '#bae0ff'); kg.addColorStop(1, '#2052b8');
          ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(kx, ky, 22, 0, Math.PI * 2); ctx.fill();
        }
        // 青色突触爆裂光
        ctx.strokeStyle = '#6cf6ff'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(kx, ky + 30, 12 + Math.sin(animT * 10) * 4, 0, Math.PI * 2); ctx.stroke();
        // B 细胞在右侧发射金色抗体雨
        const bx1 = W * 0.68, by1 = H * 0.58;
        ctx.save();
        ctx.translate(bx1, by1 + Math.sin((animT + 1.2) * 3.2) * 1.4);
        const drewB = drawStorySprite(ctx, 'b_cell', 70, Math.sin(animT * 1.6) * 0.05);
        ctx.restore();
        if (!drewB) drawCellSprite(ctx, 'b_cell', bx1, by1, 24, '#ffbe55', animT + 1.2);
      }
      // Step 4：记忆细胞凝结全息病毒档案晶体！
      if (done >= 4) {
        const mx = W * 0.80, my = H * 0.32;
        ctx.save();
        ctx.strokeStyle = 'rgba(182, 168, 255, 0.82)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(mx, my, 36, 16, -0.35 + animT * 0.4, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.translate(mx, my + Math.sin((animT + 2) * 3.2) * 1.4);
        const drewMemory = drawStorySprite(ctx, 'memory_cell', 64, Math.sin(animT * 1.4) * 0.05);
        ctx.restore();
        if (!drewMemory && !drawCellSprite(ctx, 'memory_cell', mx, my, 24, '#c2b0ff', animT + 2)) {
          const mg = ctx.createRadialGradient(mx - 6, my - 6, 4, mx, my, 24);
          mg.addColorStop(0, '#e8e0ff'); mg.addColorStop(1, '#4d3bb8');
          ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 22, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // ==================== 关卡 3：不干净的食物 · 嗜酸性粒细胞大战巨型寄生虫 ====================
    else {
      const px0 = W * 0.50;
      const py0 = H * 0.50;
      const dissolving = done >= 2;

      // 巨型多节段半透明蠕动寄生虫（正弦波身躯 + 内部纹理 + 强韧角质膜）
      ctx.save();
      ctx.globalAlpha = dissolving ? Math.max(0.35, 0.85 - Math.sin(animT * 6) * 0.15) : 0.96;
      if (spriteReady.parasite) {
        ctx.translate(px0, py0 + Math.sin(animT * 3.8) * 6);
        ctx.rotate(Math.sin(animT * 2.4) * 0.05);
        drawStorySprite(ctx, 'parasite', 290, 0);
      } else {
      const segs = 18;
      for (let i = segs; i >= 0; i--) {
        const k = i / segs;
        const sx = px0 - 118 + k * 236;
        const sy = py0 + Math.sin(k * 5.2 - animT * 3.8) * 26;
        const rad = 12 + Math.sin(k * Math.PI) * 20;
        const sg = ctx.createRadialGradient(sx - rad * 0.3, sy - rad * 0.3, 2, sx, sy, rad * 1.15);
        sg.addColorStop(0, dissolving ? '#ffccf0' : '#d8f09c');
        sg.addColorStop(0.58, dissolving ? '#b85a9e' : '#6c9c44');
        sg.addColorStop(1, dissolving ? '#52184a' : '#2d4d1c');
        ctx.fillStyle = sg;
        ctx.strokeStyle = dissolving ? 'rgba(255, 168, 226, 0.65)' : 'rgba(220, 250, 160, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      }
      ctx.restore();

      // 试图进攻但被弹开的小中性粒细胞（凸显寄生虫太大！）
      if (done < 1) {
        const bounce = Math.abs(Math.sin(animT * 4.5)) * 22;
        drawNeutrophil(ctx, px0 - 135 - bounce, py0 - 24, 16, animT, 0);
        drawNeutrophil(ctx, px0 + 135 + bounce, py0 + 20, 16, animT + 1, Math.PI);
      }

      // Step 1+：嗜酸性粒细胞战队合围 + 满屏玫红细胞毒颗粒轰击寄生虫！
      if (done >= 1) {
        const eosPos = [
          [px0 - 136, py0 - 62], [px0 + 132, py0 - 66],
          [px0 - 122, py0 + 74], [px0 + 126, py0 + 70]
        ];
        eosPos.forEach(([ex, ey], idx) => {
          drawEosinophil(ctx, ex + Math.sin(animT * 2.5 + idx) * 8, ey + Math.cos(animT * 2.2 + idx) * 6, 24, animT + idx);
        });
        // 56 颗发光玫红细胞毒颗粒持续轰击并瓦解寄生虫！
        for (const g of eosGranules) {
          g.phase = (g.phase + dt * 0.85) % 1;
          const [sx, sy] = eosPos[g.src];
          const tx = px0 + g.spread * 3.5;
          const ty = py0 + g.spread * 0.9;
          const gx = sx + (tx - sx) * g.phase;
          const gy = sy + (ty - sy) * g.phase;
          ctx.fillStyle = `rgba(255, 114, 198, ${Math.sin(g.phase * Math.PI)})`;
          ctx.shadowColor = '#ff54b8';
          ctx.shadowBlur = 8;
          ctx.beginPath(); ctx.arc(gx, gy, 3.6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.shadowBlur = 0;
        if (dissolving) {
          // 瓦解冲击波光环
          const rWave = (animT * 0.9) % 1;
          ctx.strokeStyle = `rgba(255, 152, 218, ${(1 - rWave) * 0.8})`;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(px0, py0, 26 + rWave * 95, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }

    // 柔和四角景深暗角
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.28, W * 0.5, H * 0.5, W * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(8,4,14,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  function renderBattle() {
    const tabsEl = document.getElementById('battle-tabs');
    const stageEl = document.getElementById('battle-stage');
    const deckEl = document.getElementById('battle-deck');
    if (!tabsEl || !stageEl || !deckEl) return;

    tabsEl.innerHTML = D.battles.map((b, i) => `
      <button type="button" class="btab ${i === battleIdx ? 'on' : ''}" data-bidx="${i}">
        ${b.title} <span>${b.enemy}</span>
      </button>
    `).join('');
    tabsEl.querySelectorAll('[data-bidx]').forEach(b => {
      b.addEventListener('click', () => selectBattle(Number(b.dataset.bidx)));
    });

    const battle = D.battles[battleIdx];
    const finished = stepIdx >= battle.steps.length;

    stageEl.innerHTML = `
      <div class="battle-head">
        <div>
          <span class="badge">${battle.badge}</span>
          <h3>${battle.title} · ${battle.enemy}</h3>
        </div>
        <button type="button" class="spk-btn sm" id="battle-speak-btn">${I.get('volume')} 听战况</button>
      </div>
      <p class="battle-intro">${battle.intro}</p>
      ${D.voiceBlockHTML(battle.id, 'on-dark compact')}
      <canvas id="battle-canvas" class="battle-canvas" aria-label="${battle.title}微观免疫作战动画"></canvas>
    `;
    document.getElementById('battle-speak-btn')?.addEventListener('click', () => playAudioCb(battle.id));
    drawBattleCanvas(0.016);

    if (finished) {
      deckEl.innerHTML = `
        <div class="battle-win">
          <div class="win-badge">${I.get('trophy')} 本关胜利 · 身体恢复健康</div>
          <h3>免疫军团凯旋！</h3>
          <p>${battle.healthTip}</p>
          <div class="win-actions">
            <button type="button" class="primary-btn" id="battle-replay-btn">${I.get('replay')} 再玩这一关</button>
            ${battleIdx < D.battles.length - 1 ? `<button type="button" class="secondary-btn" id="battle-next-btn">进入下一关 ${I.get('arrowRight')}</button>` : ''}
          </div>
        </div>
      `;
      document.getElementById('battle-replay-btn')?.addEventListener('click', () => selectBattle(battleIdx));
      document.getElementById('battle-next-btn')?.addEventListener('click', () => selectBattle(battleIdx + 1));
    } else {
      const step = battle.steps[stepIdx];
      const choiceBtns = step.choices.map(cid => {
        const c = D.cells.find(x => x.id === cid);
        return `<button type="button" class="deploy-btn" data-deploy="${cid}">
          <span class="deploy-art">${ART.renderCellSVG(cid)}</span>
          <span class="deploy-meta"><strong>${c.name}</strong><small>${c.title}</small></span>
        </button>`;
      }).join('');

      deckEl.innerHTML = `
        <div class="step-progress">作战进度：第 ${stepIdx + 1} / ${battle.steps.length} 步</div>
        <div class="step-prompt">${step.prompt}</div>
        ${feedbackMsg ? `<div class="battle-fb ${feedbackKind}">${I.get(feedbackKind === 'ok' ? 'check' : 'hint')}<span>${feedbackMsg}</span></div>` : ''}
        <div class="deploy-grid">${choiceBtns}</div>
      `;
      deckEl.querySelectorAll('[data-deploy]').forEach(btn => {
        btn.addEventListener('click', () => {
          const picked = btn.dataset.deploy;
          if (picked === step.correct) {
            completedSteps.push(stepIdx);
            feedbackMsg = step.success;
            feedbackKind = 'ok';
            stepIdx++;
          } else {
            feedbackMsg = '再想想：' + step.hint;
            feedbackKind = 'hint';
          }
          renderBattle();
        });
      });
    }
  }

  return {
    init,
    setActive,
    setSubMode,
    selectCell,
    selectBattle,
    getState() { return { subMode, selectedCellId, battleId: D.battles[battleIdx].id }; }
  };
})();
