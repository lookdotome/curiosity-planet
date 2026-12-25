// 人体馆 v3 主控制器与好奇星球主壳桥接（零系统 Emoji，零 speechSynthesis）
(function () {
  const D = window.BODY_DATA;
  const I = window.BODY_ICONS;
  const ART = window.BODY_ART;
  const LAB = window.BODY_LAB;
  const CELLS = window.BODY_CELLS;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // 注入所有静态 HTML 图标槽（彻底消除系统 Emoji）
  $$('[data-ico]').forEach(slot => {
    slot.innerHTML = I.get(slot.dataset.ico);
  });

  // ================= 音频与非阻塞 Toast（严禁使用 speechSynthesis） =================
  const audio = new Audio();
  let playingKey = null;
  let toastTimer = 0;
  const readBtn = $('#read-toggle');

  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function updateReadBtn() {
    if (!readBtn) return;
    readBtn.classList.toggle('playing', !!playingKey);
    readBtn.innerHTML = playingKey
      ? `${I.get('stop')}<span>停一下</span>`
      : `${I.get('volume')}<span>听讲解</span>`;
  }

  // ================= 语音文字：卡片内「语音讲解」文字块，播放时高亮 =================

  function syncVoiceUI() {
    $$('[data-voice-key]').forEach(el => {
      const on = !!playingKey && el.dataset.voiceKey === playingKey;
      el.classList.toggle('playing', on);
      el.setAttribute('aria-pressed', String(on));
      const hint = el.querySelector('.vt-hint');
      if (hint) hint.textContent = on ? '正在播放 · 再点暂停' : '点文字就能听';
    });
  }

  function stopAudio() {
    audio.pause();
    audio.currentTime = 0;
    playingKey = null;
    updateReadBtn();
    syncVoiceUI();
  }

  audio.addEventListener('ended', stopAudio);
  audio.addEventListener('error', () => {
    stopAudio();
    showToast('语音加载失败，请稍后重试');
  });

  function playKey(key) {
    if (!key) return false;
    if (playingKey === key) {
      stopAudio();
      return true;
    }
    stopAudio();
    playingKey = key;
    updateReadBtn();
    syncVoiceUI();
    audio.src = './audio/' + key + '.m4a';
    audio.play().catch(() => {
      stopAudio();
      showToast('语音加载失败，请稍后重试');
    });
    return true;
  }

  // ================= Tab 1: 人体透视镜 =================
  let anatomySub = 'xray';
  let multiLayer = false;
  let activeSystems = new Set(['circulatory']);
  let selectedOrganId = 'heart';

  function setAnatomySub(sub) {
    anatomySub = sub === 'compare' ? 'compare' : 'xray';
    $$('[data-amode]').forEach(b => b.classList.toggle('on', b.dataset.amode === anatomySub));
    $('#anatomy-xray-view').hidden = anatomySub !== 'xray';
    $('#anatomy-compare-view').hidden = anatomySub !== 'compare';
    const mb = $('#multi-layer-btn'); if (mb) mb.hidden = anatomySub !== 'xray';
  }

  function toggleSystem(sysId) {
    if (multiLayer) {
      if (activeSystems.has(sysId)) {
        if (activeSystems.size > 1) activeSystems.delete(sysId);
      } else {
        activeSystems.add(sysId);
      }
    } else {
      activeSystems = new Set([sysId]);
    }
    const cur = D.organs.find(o => o.id === selectedOrganId);
    if (!cur || !activeSystems.has(cur.system)) {
      const first = D.organs.find(o => activeSystems.has(o.system));
      if (first) selectedOrganId = first.id;
    }
    renderAnatomy();
  }

  function selectOrgan(organId) {
    const o = D.organs.find(x => x.id === organId);
    if (!o) return;
    selectedOrganId = o.id;
    if (!activeSystems.has(o.system)) {
      if (multiLayer) activeSystems.add(o.system);
      else activeSystems = new Set([o.system]);
    }
    renderAnatomy();
  }

  function renderAnatomy() {
    const sysWrap = $('#system-pills');
    if (sysWrap) {
      sysWrap.innerHTML = D.systems.map(s => {
        const on = activeSystems.has(s.id);
        return `<button type="button" class="sys-btn ${on ? 'on' : ''}" data-sys="${s.id}" style="--sc:${s.color};--sbg:${s.bg}">
          <span class="dot" style="background:${s.color}"></span>${s.short}
        </button>`;
      }).join('');
      sysWrap.querySelectorAll('[data-sys]').forEach(b => {
        b.addEventListener('click', () => toggleSystem(b.dataset.sys));
      });
    }

    const multiBtn = $('#multi-layer-btn');
    if (multiBtn) {
      multiBtn.classList.toggle('on', multiLayer);
      multiBtn.setAttribute('aria-pressed', String(multiLayer));
      multiBtn.innerHTML = multiLayer
        ? `${I.get('layers')}叠加透视：开（可多选）`
        : `${I.get('focus')}单层聚焦（点此叠加）`;
    }

    const stage = $('#body-svg-stage');
    if (stage) {
      stage.innerHTML = ART.renderBodySVG(activeSystems, selectedOrganId, D.organs);
      stage.querySelectorAll('[data-organ]').forEach(pin => {
        pin.addEventListener('click', () => selectOrgan(pin.dataset.organ));
        pin.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectOrgan(pin.dataset.organ); }
        });
      });
    }

    const visibleOrgans = D.organs.filter(o => activeSystems.has(o.system));
    const organBar = $('#organ-chips');
    if (organBar) {
      organBar.innerHTML = visibleOrgans.map(o => `
        <button type="button" class="chip ${o.id === selectedOrganId ? 'on' : ''}" data-ochip="${o.id}">${o.name}</button>
      `).join('');
      organBar.querySelectorAll('[data-ochip]').forEach(b => {
        b.addEventListener('click', () => selectOrgan(b.dataset.ochip));
      });
    }

    const organ = D.organs.find(o => o.id === selectedOrganId) || D.organs[0];
    const sys = D.systems.find(s => s.id === organ.system) || D.systems[0];
    const card = $('#organ-detail-card');
    if (card) {
      card.innerHTML = `
        <div class="od-head">
          <div>
            <span class="badge" style="background:${sys.bg};color:${sys.color};border:1px solid ${sys.color}44">${sys.name}</span>
            <h3>${organ.name}</h3>
          </div>
          <button type="button" class="spk-btn" id="organ-speak-btn">${I.get('volume')} 听讲解</button>
        </div>
        <div class="od-grid">
          <div class="od-item"><strong>${I.get('pin')} 住在哪里</strong><p>${organ.location}</p></div>
          <div class="od-item"><strong>${I.get('wrench')} 每天干什么</strong><p>${organ.role}</p></div>
          <div class="od-item metaphor"><strong>${I.get('sparkle')} 趣味比喻</strong><p>${organ.metaphor}</p></div>
          <div class="od-item fact"><strong>${I.get('bulb')} 冷知识</strong><p>${organ.fact}</p></div>
        </div>
        ${D.voiceBlockHTML('org-' + organ.id)}
        <div class="sys-banner" style="background:${sys.bg};border-color:${sys.color}55">
          <strong>${sys.name}：</strong>${sys.desc}
        </div>
      `;
      syncVoiceUI();
      $('#organ-speak-btn')?.addEventListener('click', () => playKey('org-' + organ.id));
    }
  }

  function renderComparisons() {
    const grid = $('#compare-grid');
    if (!grid) return;
    grid.innerHTML = D.comparisons.map(c => `
      <article class="cmp-card">
        <div class="cmp-top">
          <span class="badge">${c.badge}</span>
          <button type="button" class="spk-btn sm" data-cmp-spk="${c.id}">${I.get('volume')} 听讲解</button>
        </div>
        <div class="cmp-art">${ART.renderComparisonSVG(c.id)}</div>
        <h3>${c.title}</h3>
        <div class="cmp-metric">${c.metric}</div>
        <p>${c.desc}</p>
        ${D.voiceBlockHTML(c.id, 'compact')}
      </article>
    `).join('');
    grid.querySelectorAll('[data-cmp-spk]').forEach(b => {
      b.addEventListener('click', () => playKey(b.dataset.cmpSpk));
    });
  }

  // ================= Tab 4: 人体小侦探（趣味问答 + 小小医生） =================
  let detSub = 'quiz';
  let qIdx = 0;
  let qScore = 0;
  let qAnswered = false;
  let qPicked = -1;

  let docIdx = 0;
  let docSolved = 0;
  let docAnswered = false;
  let docPicked = '';

  function setDetSub(sub) {
    detSub = sub === 'doctor' ? 'doctor' : 'quiz';
    $$('[data-dmode]').forEach(b => b.classList.toggle('on', b.dataset.dmode === detSub));
    $('#det-quiz-view').hidden = detSub !== 'quiz';
    $('#det-doctor-view').hidden = detSub !== 'doctor';
  }

  function renderQuiz() {
    const wrap = $('#det-quiz-view');
    if (!wrap) return;
    const list = D.quizQuestions;
    const q = list[qIdx];
    const letters = ['A', 'B', 'C'];
    wrap.innerHTML = `
      <div class="card quiz-card">
        <div class="quiz-top">
          <span>第 ${qIdx + 1} / ${list.length} 题 · 已答对 ${qScore} 题</span>
          <button type="button" class="spk-btn sm" id="quiz-speak-btn">${I.get('volume')} 听题目解析</button>
        </div>
        <h3 class="quiz-q">${q.q}</h3>
        <div class="quiz-opts">
          ${q.options.map((opt, idx) => {
            let cls = '';
            if (qAnswered) {
              if (idx === q.answer) cls = 'correct';
              else if (idx === qPicked) cls = 'wrong';
            }
            return `<button type="button" class="qopt ${cls}" data-qopt="${idx}" ${qAnswered ? 'disabled' : ''}>
              <span class="qletter">${letters[idx]}</span><span>${opt}</span>
            </button>`;
          }).join('')}
        </div>
        ${qAnswered ? `<div class="quiz-exp"><strong>科学小解答：</strong>${q.explain}</div>` : ''}
        ${qAnswered ? D.voiceBlockHTML('quiz-' + q.id) : ''}
        <div class="quiz-nav">
          <button type="button" class="secondary-btn" id="quiz-prev" ${qIdx === 0 ? 'disabled' : ''}>上一题</button>
          <button type="button" class="primary-btn" id="quiz-next">${qIdx === list.length - 1 ? '重新挑战' : '下一题'}</button>
        </div>
      </div>
    `;
    syncVoiceUI();
    $('#quiz-speak-btn')?.addEventListener('click', () => playKey('quiz-' + q.id));
    wrap.querySelectorAll('[data-qopt]').forEach(b => {
      b.addEventListener('click', () => {
        if (qAnswered) return;
        qPicked = Number(b.dataset.qopt);
        qAnswered = true;
        if (qPicked === q.answer) qScore++;
        renderQuiz();
      });
    });
    $('#quiz-prev')?.addEventListener('click', () => { if (qIdx > 0) { qIdx--; qAnswered = false; qPicked = -1; renderQuiz(); } });
    $('#quiz-next')?.addEventListener('click', () => {
      if (qIdx === list.length - 1) { qIdx = 0; qScore = 0; }
      else qIdx++;
      qAnswered = false; qPicked = -1; renderQuiz();
    });
  }

  // 小小医生：病例答案字段为 answer（兼容旧的 organId）；细胞类答案（血小板、嗜酸性粒细胞等）
  // 在人体图两侧空白处补上对应的细胞圆点，保证每个病例都能点到正确答案。
  const DOCTOR_CELL_SPOTS = [{ x: 44, y: 150 }, { x: 336, y: 150 }, { x: 44, y: 300 }, { x: 336, y: 300 }];
  function doctorPins(item) {
    const pins = D.organs.slice();
    const ids = (item.choices || []).concat([item.organId || item.answer]);
    let slot = 0;
    ids.forEach(id => {
      if (!id || pins.some(p => p.id === id)) return;
      const cell = (D.cells || []).find(c => c.id === id);
      if (!cell) return;
      pins.push({ id: cell.id, name: cell.name, pin: DOCTOR_CELL_SPOTS[slot % DOCTOR_CELL_SPOTS.length] });
      slot++;
    });
    return pins;
  }

  function renderDoctor() {
    const wrap = $('#det-doctor-view');
    if (!wrap) return;
    const list = D.doctorCases;
    const item = list[docIdx];
    const answerId = item.organId || item.answer;
    const targetOrgan = D.organs.find(o => o.id === answerId) || (D.cells || []).find(c => c.id === answerId);
    const isCorrect = docPicked === answerId;
    wrap.innerHTML = `
      <div class="doc-grid">
        <div class="card doc-case">
          <div class="quiz-top">
            <span>病例 ${docIdx + 1} / ${list.length} · 已确诊 ${docSolved} 例</span>
            <button type="button" class="spk-btn sm" id="doc-speak-btn">${I.get('volume')} 听病例</button>
          </div>
          <p class="doc-symptom">“${item.symptom}”</p>
          <div class="doc-hint">请直接在右侧人体图上，点击负责这个症状的器官圆点！</div>
          ${docAnswered ? `
            <div class="doc-fb ${isCorrect ? 'ok' : 'wrong'}">
              ${isCorrect ? '诊断准确！' : '差一点点，正确答案是「' + (targetOrgan?.name || '') + '」。'}${item.explain}
            </div>
          ` : ''}
          ${docAnswered ? D.voiceBlockHTML('doc-' + item.id) : ''}
          <div class="quiz-nav">
            <button type="button" class="secondary-btn" id="doc-prev" ${docIdx === 0 ? 'disabled' : ''}>上一病例</button>
            <button type="button" class="primary-btn" id="doc-next">${docIdx === list.length - 1 ? '重新接诊' : '下一病例'}</button>
          </div>
        </div>
        <div class="card doc-body-card">
          ${ART.renderDoctorSVG(doctorPins(item), docPicked, answerId, docAnswered)}
        </div>
      </div>
    `;
    syncVoiceUI();
    $('#doc-speak-btn')?.addEventListener('click', () => playKey('doc-' + item.id));
    wrap.querySelectorAll('[data-doc-organ]').forEach(pin => {
      pin.addEventListener('click', () => {
        if (docAnswered) return;
        docPicked = pin.dataset.docOrgan;
        docAnswered = true;
        if (docPicked === answerId) docSolved++;
        renderDoctor();
      });
    });
    $('#doc-prev')?.addEventListener('click', () => { if (docIdx > 0) { docIdx--; docAnswered = false; docPicked = ''; renderDoctor(); } });
    $('#doc-next')?.addEventListener('click', () => {
      if (docIdx === list.length - 1) { docIdx = 0; docSolved = 0; }
      else docIdx++;
      docAnswered = false; docPicked = ''; renderDoctor();
    });
  }

  // ================= 顶层 Tab 切换 =================
  let currentTab = 'anatomy';
  const tabNames = { anatomy: '人体透视镜', lab: '器官实验室', cells: '细胞保卫战', detective: '人体小侦探' };

  function showTab(tab) {
    if (!tabNames[tab]) tab = 'anatomy';
    currentTab = tab;
    $$('.tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $$('.panel').forEach(p => p.classList.toggle('active', p.dataset.panel === tab));
    LAB.setActive(tab === 'lab');
    CELLS.setActive(tab === 'cells');
  }

  function currentAudioKey() {
    if (currentTab === 'anatomy') {
      return anatomySub === 'compare' ? 'intro-compare' : ('org-' + selectedOrganId);
    }
    if (currentTab === 'lab') {
      const m = LAB.getState().mode;
      if (m === 'digestion') return LAB.getState().digStation;
      return 'intro-lab-' + m;
    }
    if (currentTab === 'cells') {
      const cs = CELLS.getState();
      return cs.subMode === 'battle' ? cs.battleId : ('cell-' + cs.selectedCellId);
    }
    return detSub === 'doctor' ? ('doc-' + (D.doctorCases[docIdx]?.id || 'doc1')) : ('quiz-' + (D.quizQuestions[qIdx]?.id || 'q1'));
  }

  $$('.tab').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
  $$('[data-amode]').forEach(b => b.addEventListener('click', () => setAnatomySub(b.dataset.amode)));
  $$('[data-dmode]').forEach(b => b.addEventListener('click', () => setDetSub(b.dataset.dmode)));
  $('#multi-layer-btn')?.addEventListener('click', () => {
    multiLayer = !multiLayer;
    if (!multiLayer && activeSystems.size > 1) {
      const cur = D.organs.find(o => o.id === selectedOrganId);
      activeSystems = new Set([cur ? cur.system : 'circulatory']);
    }
    renderAnatomy();
  });
  readBtn?.addEventListener('click', () => playKey(currentAudioKey()));
  // 点击卡片里的「语音讲解」文字块：播放 / 暂停对应语音
  document.addEventListener('click', e => {
    const blk = e.target.closest && e.target.closest('.voice-text[data-voice-key]');
    if (blk) playKey(blk.dataset.voiceKey);
  });
  // 卡片被重新渲染后，补上正在播放的高亮状态
  const voiceObserver = new MutationObserver(() => {
    if (!playingKey) return;
    const stale = $$('[data-voice-key]').some(el => el.classList.contains('playing') !== (el.dataset.voiceKey === playingKey));
    if (stale) syncVoiceUI();
  });
  voiceObserver.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', () => LAB.resize());
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAudio(); });

  // ================= 好奇星球主壳桥接 =================
  window.planet = {
    read() { return playKey(currentAudioKey()); },
    stop: stopAudio,
    voiceLabel() { return playingKey ? '停一下' : '听一听'; },
    state() {
      const s = { page: currentTab, title: '人体馆 · ' + tabNames[currentTab] };
      if (currentTab === 'anatomy') {
        s.mode = anatomySub;
        if (anatomySub === 'xray') {
          const o = D.organs.find(x => x.id === selectedOrganId);
          s.organ = selectedOrganId;
          if (o) s.title = '人体馆 · ' + o.name;
        }
      } else if (currentTab === 'lab') {
        s.mode = LAB.getState().mode;
      } else if (currentTab === 'cells') {
        const cs = CELLS.getState();
        s.mode = cs.subMode;
        if (cs.subMode === 'gallery') s.cell = cs.selectedCellId;
      } else if (currentTab === 'detective') {
        s.mode = detSub;
      }
      s.y = window.scrollY;
      return s;
    },
    // 主壳通过 open(s) 直达子页 / 恢复收藏与「继续探索」记录；与 restore 共用同一套定位逻辑。
    open(s) {
      if (!s || typeof s !== 'object') return;
      this.restore(s);
      const y = typeof s.y === 'number' && isFinite(s.y) ? s.y : 0;
      requestAnimationFrame(() => window.scrollTo(0, y));
    },
    restore(s) {
      if (!s || typeof s !== 'object') return;
      if (s.page) showTab(s.page);
      if (s.page === 'anatomy') {
        if (s.mode) setAnatomySub(s.mode);
        if (s.organ) selectOrgan(s.organ);
      } else if (s.page === 'lab' && s.mode) {
        LAB.setMode(s.mode);
      } else if (s.page === 'cells') {
        if (s.mode) CELLS.setSubMode(s.mode);
        if (s.cell) CELLS.selectCell(s.cell);
      } else if (s.page === 'detective' && s.mode) {
        setDetSub(s.mode);
      }
    }
  };

  // 初始化所有板块
  renderAnatomy();
  renderComparisons();
  LAB.init(playKey);
  CELLS.init(playKey);
  renderQuiz();
  renderDoctor();
  showTab('anatomy');
})();
