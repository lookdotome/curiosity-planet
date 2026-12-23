(function() {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const DATA = window.PHYSICS_DATA;

  let currentTab = 'gravity';
  const audio = new Audio();
  let playingKey = '';

  const readBtn = $('#read-toggle');

  function syncVoiceUI() {
    const playing = !!playingKey;
    readBtn.classList.toggle('playing', playing);
    readBtn.querySelector('span').textContent = playing ? '停一下' : '听讲解';
    $$('.mini-spk').forEach(b => {
      const k = b.getAttribute('data-speak') || (b.id === 'q-speak-btn' ? currentQuizKey() : '');
      b.classList.toggle('playing', playing && playingKey === k);
    });
  }

  function stopAudio() {
    audio.pause();
    audio.currentTime = 0;
    playingKey = '';
    syncVoiceUI();
  }
  audio.addEventListener('ended', stopAudio);
  audio.addEventListener('error', stopAudio);

  function playKey(key) {
    if (!key) return false;
    if (playingKey === key) {
      stopAudio();
      return true;
    }
    stopAudio();
    playingKey = key;
    audio.src = './audio/' + key + '.m4a';
    syncVoiceUI();
    audio.play().catch(() => stopAudio());
    return true;
  }

  function fillIntro(prefix, info) {
    $('#' + prefix + '-info-title').textContent = info.title;
    $('#' + prefix + '-info-lead').textContent = info.lead;
    $('#' + prefix + '-info-facts').innerHTML = info.facts.map(f => '<li>' + f + '</li>').join('');
    const btn = $('#panel-' + (prefix === 'g' ? 'gravity' : prefix === 'm' ? 'magnet' : 'optics') + ' .mini-spk');
    if (btn) btn.setAttribute('data-speak', info.audio);
  }

  // Init 3 physics modules
  const gravityMod = window.createGravityModule({
    canvas: $('#canvas-gravity'),
    planetsEl: $('#g-planets'),
    vacuumEl: $('#g-vacuum'),
    dropBtn: $('#g-drop-btn'),
    resetBtn: $('#g-reset-btn'),
    hoopResetBtn: $('#g-hoop-reset'),
    controlsDrop: $('#g-controls-drop'),
    controlsHoop: $('#g-controls-hoop'),
    scoreEl: $('#g-score'),
    streakEl: $('#g-streak'),
    hoopHintEl: $('#g-hoop-hint'),
    bannerEl: $('#g-banner'),
    telemetryEl: $('#g-telemetry'),
    onModeChange: m => fillIntro('g', DATA.intros.gravity[m])
  });

  const magnetMod = window.createMagnetModule({
    canvas: $('#canvas-magnet'),
    fieldEl: $('#m-field'),
    flipBtn: $('#m-flip-btn'),
    resetBtn: $('#m-reset-btn'),
    controlsBench: $('#m-controls-bench'),
    controlsMaze: $('#m-controls-maze'),
    levelsEl: $('#m-levels'),
    mazeStatusEl: $('#m-maze-status'),
    mazeResetBtn: $('#m-maze-reset'),
    mazeNextBtn: $('#m-maze-next'),
    bannerEl: $('#m-banner'),
    telemetryEl: $('#m-telemetry'),
    onModeChange: m => fillIntro('m', DATA.intros.magnet[m])
  });

  const opticsMod = window.createOpticsModule({
    canvas: $('#canvas-optics'),
    levelsEl: $('#o-levels'),
    controlsBeam: $('#o-controls-beam'),
    controlsRgb: $('#o-controls-rgb'),
    rotateBox: $('#o-rotate-box'),
    selLabelEl: $('#o-sel-label'),
    angleEl: $('#o-angle'),
    rotLeftBtn: $('#o-rot-left'),
    rotRightBtn: $('#o-rot-right'),
    sandboxTools: $('#o-sandbox-tools'),
    beamResetBtn: $('#o-beam-reset'),
    beamNextBtn: $('#o-beam-next'),
    rgbMergeBtn: $('#o-rgb-merge'),
    rgbSplitBtn: $('#o-rgb-split'),
    bannerEl: $('#o-banner'),
    telemetryEl: $('#o-telemetry'),
    onModeChange: m => fillIntro('o', DATA.intros.optics[m])
  });

  fillIntro('g', DATA.intros.gravity.drop);
  fillIntro('m', DATA.intros.magnet.bench);
  fillIntro('o', DATA.intros.optics.beam);

  // Mode buttons
  $$('[data-gmode]').forEach(btn => btn.addEventListener('click', () => {
    $$('[data-gmode]').forEach(b => b.classList.toggle('on', b === btn));
    gravityMod.setMode(btn.getAttribute('data-gmode'));
  }));
  $$('[data-mmode]').forEach(btn => btn.addEventListener('click', () => {
    $$('[data-mmode]').forEach(b => b.classList.toggle('on', b === btn));
    magnetMod.setMode(btn.getAttribute('data-mmode'));
  }));
  $$('[data-omode]').forEach(btn => btn.addEventListener('click', () => {
    $$('[data-omode]').forEach(b => b.classList.toggle('on', b === btn));
    opticsMod.setMode(btn.getAttribute('data-omode'));
  }));

  // --- QUIZ ---
  let qCat = 'all', qIdx = 0, qCorrect = 0;
  const answered = new Set();

  function qList() {
    return qCat === 'all' ? DATA.quizzes : DATA.quizzes.filter(q => q.cat === qCat);
  }
  function currentQuizKey() {
    const item = qList()[qIdx];
    return item ? item.id : 'q1';
  }
  function renderQuiz() {
    const list = qList();
    if (qIdx >= list.length) qIdx = 0;
    const item = list[qIdx];
    $('#q-progress').textContent = '第 ' + (qIdx + 1) + ' / ' + list.length + ' 题';
    $('#q-correct').textContent = String(qCorrect);
    const tag = $('#q-tag');
    tag.textContent = item.catName;
    tag.className = 'topic-tag ' + item.cat;
    $('#q-question').textContent = item.q;
    const exp = $('#q-explain');
    exp.hidden = true;
    exp.textContent = '';

    const box = $('#q-options');
    box.innerHTML = '';
    item.options.forEach((opt, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'q-opt';
      b.textContent = (i === 0 ? 'A. ' : 'B. ') + opt;
      b.onclick = () => {
        const right = i === item.answer;
        $$('.q-opt').forEach((ob, oi) => {
          ob.classList.remove('correct', 'wrong');
          if (oi === item.answer && right) ob.classList.add('correct');
        });
        b.classList.add(right ? 'correct' : 'wrong');
        if (right && !answered.has(item.id)) {
          answered.add(item.id);
          qCorrect++;
          $('#q-correct').textContent = String(qCorrect);
        }
        exp.hidden = false;
        exp.textContent = right ? item.explain : '再想想哦，回实验台试一试，或者选另一个答案看看！';
        playKey(right ? item.id + '-ok' : 'retry');
      };
      box.appendChild(b);
    });
  }

  $$('[data-qcat]').forEach(btn => btn.addEventListener('click', () => {
    $$('[data-qcat]').forEach(b => b.classList.toggle('on', b === btn));
    qCat = btn.getAttribute('data-qcat');
    qIdx = 0;
    renderQuiz();
  }));
  $('#q-prev').addEventListener('click', () => {
    const n = qList().length;
    qIdx = (qIdx - 1 + n) % n;
    stopAudio();
    renderQuiz();
  });
  $('#q-next').addEventListener('click', () => {
    const n = qList().length;
    qIdx = (qIdx + 1) % n;
    stopAudio();
    renderQuiz();
  });
  $('#q-speak-btn').addEventListener('click', () => playKey(currentQuizKey()));

  // --- TABS ---
  function showTab(tab) {
    if (!['gravity', 'magnet', 'optics', 'quiz'].includes(tab)) tab = 'gravity';
    currentTab = tab;
    stopAudio();
    $$('.tab').forEach(b => b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === tab)));
    $$('.panel').forEach(p => p.classList.toggle('active', p.getAttribute('data-panel') === tab));
    gravityMod.setActive(tab === 'gravity');
    magnetMod.setActive(tab === 'magnet');
    opticsMod.setActive(tab === 'optics');
    if (tab === 'quiz') renderQuiz();
  }

  $$('.tab').forEach(btn => btn.addEventListener('click', () => showTab(btn.getAttribute('data-tab'))));

  function currentAudioKey() {
    if (currentTab === 'gravity') return DATA.intros.gravity[gravityMod.getMode()].audio;
    if (currentTab === 'magnet') return DATA.intros.magnet[magnetMod.getMode()].audio;
    if (currentTab === 'optics') return DATA.intros.optics[opticsMod.getMode()].audio;
    return currentQuizKey();
  }

  readBtn.addEventListener('click', () => playKey(currentAudioKey()));
  $$('.mini-spk[data-speak]').forEach(btn => btn.addEventListener('click', () => {
    playKey(btn.getAttribute('data-speak'));
  }));

  window.addEventListener('resize', () => {
    if (currentTab === 'gravity') gravityMod.resize();
    if (currentTab === 'magnet') magnetMod.resize();
    if (currentTab === 'optics') opticsMod.resize();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAudio(); });

  // Curiosity Planet Bridge
  const tabNames = { gravity: '重力实验', magnet: '磁力探索', optics: '光学迷宫', quiz: '物理问答' };
  window.planet = {
    read() { return playKey(currentAudioKey()); },
    stop: stopAudio,
    voiceLabel() { return playingKey ? '停一下' : '听一听'; },
    state() {
      const mode = currentTab === 'gravity' ? gravityMod.getMode()
                 : currentTab === 'magnet'  ? magnetMod.getMode()
                 : currentTab === 'optics'  ? opticsMod.getMode()
                 : qCat;
      return { page: currentTab, mode, title: '物理馆 · ' + tabNames[currentTab] };
    },
    open(place) {
      if (!place || !place.page) return;
      showTab(place.page);
      if (place.page === 'gravity' && (place.mode === 'drop' || place.mode === 'hoop')) {
        $$('[data-gmode]').forEach(b => b.classList.toggle('on', b.getAttribute('data-gmode') === place.mode));
        gravityMod.setMode(place.mode);
      } else if (place.page === 'magnet' && (place.mode === 'bench' || place.mode === 'maze')) {
        $$('[data-mmode]').forEach(b => b.classList.toggle('on', b.getAttribute('data-mmode') === place.mode));
        magnetMod.setMode(place.mode);
      } else if (place.page === 'optics' && (place.mode === 'beam' || place.mode === 'rgb')) {
        $$('[data-omode]').forEach(b => b.classList.toggle('on', b.getAttribute('data-omode') === place.mode));
        opticsMod.setMode(place.mode);
      }
    }
  };

  renderQuiz();
  showTab('gravity');
})();
