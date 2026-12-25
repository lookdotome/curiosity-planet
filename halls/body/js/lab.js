// 器官实验室 v3 总控器：调度四大 60fps Retina 2x 独立解剖引擎 + Web Audio 心跳声合成
window.BODY_LAB = (function () {
  const D = window.BODY_DATA;
  const I = window.BODY_ICONS;
  let active = false;
  let mode = 'heart'; // heart | lungs | digestion | reflex
  let rafId = 0;
  let lastTs = 0;
  let globalT = 0;
  let playAudioCb = () => {};

  // ---- 心跳状态 ----
  const ACT = {
    sleep: { bpm: 65, desc: '熟睡时身体需氧量少，心跳平稳舒缓，让心肌趁机好好休息。' },
    walk:  { bpm: 90, desc: '散步时肌肉轻轻活动，心跳节奏轻快均匀，稳稳把氧气送往全身。' },
    run:   { bpm: 150, desc: '全力奔跑时肌肉需要海量氧气！心脏立刻加速强力泵血，红细胞飞速循环。' }
  };
  let activity = 'walk';
  let bpm = 90;
  let beatPhase = 0;
  let soundOn = false;
  let audioCtx = null;

  // ---- 呼吸状态 ----
  let lungFill = 0.25;
  let holdingInhale = false;
  let autoBreath = true;

  // ---- 消化状态 ----
  let foodId = 'apple';
  let digProgress = 12;
  let digPlaying = true;

  // ---- 反射弧状态 ----
  let reflexScene = 'cup';
  let reflexT = 0.35;
  let reflexRunning = true;

  function playLubDub() {
    if (!soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const thump = (t, f0, f1, gain) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f0, t);
        o.frequency.exponentialRampToValueAtTime(f1, t + 0.11);
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(gain, t + 0.018);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        o.connect(g).connect(audioCtx.destination);
        o.start(t); o.stop(t + 0.15);
      };
      thump(now, 88, 38, 0.28);
      thump(now + 0.19, 108, 48, 0.20);
    } catch (_) {}
  }

  function prepCanvas(id) {
    const cv = document.getElementById(id);
    if (!cv) return null;
    const rect = cv.getBoundingClientRect();
    const W = Math.max(320, Math.round(rect.width || 660));
    const H = Math.max(280, Math.round(rect.height || 430));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, W, H };
  }

  function updateHeartUI() {
    bpm = ACT[activity].bpm;
    const num = document.getElementById('heart-bpm');
    if (num) num.textContent = String(bpm);
    const desc = document.getElementById('heart-desc');
    if (desc) desc.textContent = ACT[activity].desc;
    document.querySelectorAll('[data-act]').forEach(b => b.classList.toggle('on', b.dataset.act === activity));
    const sndBtn = document.getElementById('heart-sound-btn');
    if (sndBtn) {
      sndBtn.setAttribute('aria-pressed', String(soundOn));
      sndBtn.innerHTML = (soundOn ? I.get('volume') : I.get('volumeOff')) + (soundOn ? '心跳声：开' : '心跳声：关');
    }
  }

  function updateLungUI() {
    const autoBtn = document.getElementById('lung-auto-btn');
    if (autoBtn) {
      autoBtn.classList.toggle('on', autoBreath);
      autoBtn.innerHTML = I.get('wind') + (autoBreath ? '自动深呼吸：开' : '自动深呼吸：关');
    }
    const st = document.getElementById('lung-status');
    if (st) {
      if (holdingInhale) st.textContent = '正在吸气：膈肌向下拉平、肋骨外扩，新鲜氧气涌入肺泡！';
      else if (autoBreath) st.textContent = '自动深呼吸演示中：观察膈肌上下起伏与右侧红细胞变红！';
      else st.textContent = '按住右侧「按住吸气」按钮，亲手拉动呼吸风箱！';
    }
  }

  function currentDigStation() {
    const list = D.digestionStations;
    if (digProgress < 14) return list[0];
    if (digProgress < 32) return list[1];
    if (digProgress < 52) return list[2];
    if (digProgress < 76) return list[3];
    if (digProgress < 92) return list[4];
    return list[5];
  }

  function syncDigestionText() {
    const f = D.foods.find(x => x.id === foodId) || D.foods[0];
    const tip = document.getElementById('dig-food-tip');
    if (tip) tip.textContent = f.tip;
    document.querySelectorAll('[data-food]').forEach(b => b.classList.toggle('on', b.dataset.food === foodId));
    const st = currentDigStation();
    const nm = document.getElementById('dig-st-name');
    const ds = document.getElementById('dig-st-desc');
    if (nm) nm.textContent = st.name;
    if (ds) ds.textContent = st.desc;
    const vs = document.getElementById('dig-voice-slot');
    if (vs && vs.dataset.key !== st.id) {
      vs.dataset.key = st.id;
      vs.innerHTML = D.voiceBlockHTML(st.id, 'compact');
    }
    const sl = document.getElementById('dig-slider');
    if (sl && Math.abs(Number(sl.value) - digProgress) > 1.2) sl.value = String(Math.round(digProgress));
    const pb = document.getElementById('dig-play-btn');
    if (pb) pb.innerHTML = (digPlaying ? I.get('pause') : I.get('play')) + (digPlaying ? '暂停' : '出发！');
  }

  function syncReflexText() {
    document.querySelectorAll('[data-reflex]').forEach(b => b.classList.toggle('on', b.dataset.reflex === reflexScene));
    const st = document.getElementById('reflex-status');
    if (!st) return;
    if (reflexT < 0.28) st.textContent = '1. 感受器触发！青色感觉神经信号正以极速冲向脊髓…';
    else if (reflexT < 0.54) st.textContent = '2. 脊髓瞬间抄近路！金色运动指令直达肌肉，身体立刻缩回！';
    else if (reflexT < 0.82) st.textContent = '3. 肢体已经完成保护动作，紫红信号仍在继续向大脑汇报…';
    else st.textContent = '4. 大脑终于收到报告才觉得“烫/弹”——这就是脊髓反射比思考更快的原因！';
  }

  function init(onPlayAudio) {
    playAudioCb = onPlayAudio || (() => {});
    document.querySelectorAll('[data-lab]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.lab)));
    document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => { activity = b.dataset.act; updateHeartUI(); }));
    document.getElementById('heart-sound-btn')?.addEventListener('click', () => { soundOn = !soundOn; updateHeartUI(); });

    const holdBtn = document.getElementById('lung-hold-btn');
    if (holdBtn) {
      const startHold = e => { e.preventDefault(); autoBreath = false; holdingInhale = true; holdBtn.classList.add('holding'); updateLungUI(); };
      const endHold = () => { holdingInhale = false; holdBtn.classList.remove('holding'); updateLungUI(); };
      holdBtn.addEventListener('pointerdown', startHold);
      window.addEventListener('pointerup', endHold);
      window.addEventListener('pointercancel', endHold);
    }
    document.getElementById('lung-auto-btn')?.addEventListener('click', () => { autoBreath = !autoBreath; updateLungUI(); });

    document.querySelectorAll('[data-food]').forEach(b => b.addEventListener('click', () => {
      foodId = b.dataset.food; digProgress = 2; digPlaying = true; syncDigestionText();
    }));
    document.getElementById('dig-play-btn')?.addEventListener('click', () => {
      if (digProgress >= 99) digProgress = 0;
      digPlaying = !digPlaying; syncDigestionText();
    });
    document.getElementById('dig-slider')?.addEventListener('input', e => {
      digPlaying = false; digProgress = Number(e.target.value); syncDigestionText();
    });
    document.getElementById('dig-speak-btn')?.addEventListener('click', () => playAudioCb(currentDigStation().id));

    document.querySelectorAll('[data-reflex]').forEach(b => b.addEventListener('click', () => {
      reflexScene = b.dataset.reflex; reflexT = 0.01; reflexRunning = true; syncReflexText();
    }));
    document.getElementById('reflex-trigger-btn')?.addEventListener('click', () => {
      reflexT = 0.01; reflexRunning = true; syncReflexText();
    });

    updateHeartUI();
    updateLungUI();
    syncDigestionText();
    syncReflexText();
  }

  function setMode(m) {
    if (!['heart', 'lungs', 'digestion', 'reflex'].includes(m)) m = 'heart';
    mode = m;
    document.querySelectorAll('[data-lab]').forEach(b => b.classList.toggle('on', b.dataset.lab === mode));
    document.querySelectorAll('.lab-stage').forEach(s => { s.hidden = s.dataset.stage !== mode; });
    if (mode !== 'heart') { soundOn = false; updateHeartUI(); }
  }

  function setActive(on) {
    active = on;
    if (on) {
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(tick);
    } else if (rafId) {
      cancelAnimationFrame(rafId); rafId = 0;
    }
  }

  function tick(ts) {
    if (!active) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    globalT += dt;

    if (mode === 'heart') {
      const prev = beatPhase;
      beatPhase = (beatPhase + dt * (bpm / 60)) % 1;
      if (prev > beatPhase) playLubDub();
      const cv = prepCanvas('heart-canvas');
      if (cv) window.BODY_LAB_HEART.draw(cv.ctx, cv.W, cv.H, dt, { bpm, beatPhase, globalT });
    } else if (mode === 'lungs') {
      let inhaling = holdingInhale;
      if (autoBreath) {
        const wave = Math.sin(globalT * 1.45);
        lungFill = 0.5 + wave * 0.45;
        inhaling = Math.cos(globalT * 1.45) > 0;
      } else {
        lungFill += ((holdingInhale ? 1 : 0.08) - lungFill) * Math.min(1, dt * 4.2);
      }
      const cv = prepCanvas('lungs-canvas');
      if (cv) window.BODY_LAB_LUNGS.draw(cv.ctx, cv.W, cv.H, dt, { lungFill, inhaling, globalT });
    } else if (mode === 'digestion') {
      if (digPlaying) {
        digProgress += dt * 7.8;
        if (digProgress >= 100) digProgress = 0;
        syncDigestionText();
      }
      const cv = prepCanvas('digestion-canvas');
      if (cv) window.BODY_LAB_DIGESTION.draw(cv.ctx, cv.W, cv.H, dt, { digProgress, foodId, globalT });
    } else if (mode === 'reflex') {
      if (reflexRunning) {
        reflexT += dt * 0.34;
        if (reflexT >= 1.28) reflexT = 0.01;
        syncReflexText();
      }
      const cv = prepCanvas('reflex-canvas');
      if (cv) window.BODY_LAB_REFLEX.draw(cv.ctx, cv.W, cv.H, dt, { reflexScene, reflexT: Math.min(1, reflexT), globalT });
    }

    rafId = requestAnimationFrame(tick);
  }

  return {
    init,
    setMode,
    setActive,
    resize() {},
    getState() { return { mode, activity, foodId, digStation: currentDigStation().id }; }
  };
})();
