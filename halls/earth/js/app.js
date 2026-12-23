(function () {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const D = window.EARTH_DATA;
  const CREDITS = window.EARTH_CREDITS || {};
  const STAR = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 2l3.1 6.3 7 1-5.1 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5.1-5 7-1z\"/></svg>";
  const catOf = id => D.categories.find(c => c.id === id) || D.categories[0];
  const lfById = id => D.landforms.find(l => l.id === id);
  const imgOf = key => './images/' + (key === 'niagara' || key === 'kilauea' ? 'extra/' : 'landforms/') + key + '.webp';

  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('earth:' + k) || 'null'); return v == null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('earth:' + k, JSON.stringify(v)); } catch {} }
  };

  // ---------- 语音（纯预生成 MP3，零机械合成音） ----------
  const audio = new Audio();
  let playingKey = '';
  const readBtn = $('#read-toggle');
  function syncVoiceUI() {
    const playing = !!playingKey;
    readBtn.classList.toggle('playing', playing);
    readBtn.querySelector('span').textContent = playing ? '停一下' : '听讲解';
    $$('.mini-spk, .btn').forEach(b => {
      const k = b.getAttribute('data-key');
      if (b.classList.contains('mini-spk') || b.id === 'd-listen' || b.id === 'p-listen' || b.id === 'm-listen' || b.classList.contains('cmp-spk')) {
        b.classList.toggle('playing', playing && !!k && playingKey === k);
      }
    });
    if ($('#d-listen')) $('#d-listen').querySelector('span').textContent = playing && playingKey === $('#d-listen').getAttribute('data-key') ? '停一下' : '听一听';
    if ($('#m-listen')) $('#m-listen').querySelector('span').textContent = playing && playingKey === $('#m-listen').getAttribute('data-key') ? '停一下' : '听故事';
  }
  function stopAudio() { audio.pause(); audio.currentTime = 0; playingKey = ''; syncVoiceUI(); }
  audio.addEventListener('ended', stopAudio);
  audio.addEventListener('error', stopAudio);
  function playKey(key) {
    if (!key) return false;
    if (playingKey === key) { stopAudio(); return true; }
    stopAudio();
    playingKey = key;
    audio.src = './audio/' + key + '.m4a';
    syncVoiceUI();
    audio.play().catch(() => stopAudio());
    return true;
  }

  // ================= 1. 地貌大观（图鉴 + 一对一比一比） =================
  let lfMode = 'gallery', curCat = 'all', query = '', detailId = null;
  let stars = store.get('stars', []);
  const pills = $('#cat-pills');

  function setLfMode(m) {
    lfMode = m === 'compare' ? 'compare' : 'gallery';
    $$('[data-lfmode]').forEach(b => b.classList.toggle('on', b.dataset.lfmode === lfMode));
    $('#lf-gallery-view').hidden = lfMode !== 'gallery';
    $('#lf-compare-view').hidden = lfMode !== 'compare';
    pills.hidden = lfMode !== 'gallery';
    $('#lf-search-wrap').hidden = lfMode !== 'gallery';
    $('#lf-scroll').scrollTop = 0;
  }
  $$('[data-lfmode]').forEach(b => b.onclick = () => { stopAudio(); setLfMode(b.dataset.lfmode); });

  function renderPills() {
    const all = [{ id: 'all', name: '全部地貌', color: '#6b7f5a' }].concat(D.categories);
    pills.innerHTML = '';
    all.forEach(c => {
      const n = c.id === 'all' ? D.landforms.length : D.landforms.filter(l => l.cat === c.id).length;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pill' + (curCat === c.id ? ' on' : '');
      b.style.setProperty('--c', c.color);
      b.innerHTML = '<i></i>' + c.name + ' <small>(' + n + ')</small>';
      b.setAttribute('data-cat', c.id);
      b.onclick = () => { curCat = c.id; renderPills(); renderGrid(); };
      pills.appendChild(b);
    });
  }
  function visibleLandforms() {
    const q = query.trim().toLowerCase();
    return D.landforms.filter(l => (curCat === 'all' || l.cat === curCat) &&
      (!q || (l.name + l.sub + catOf(l.cat).name + l.where + l.form).toLowerCase().includes(q)));
  }
  function renderGrid() {
    const grid = $('#lf-grid');
    const list = visibleLandforms();
    grid.innerHTML = '';
    list.forEach(l => {
      const c = catOf(l.cat);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lf-card'; b.setAttribute('data-id', l.id);
      b.innerHTML = '<div class="ph"><img src="' + imgOf(l.id) + '" alt="' + l.name + '" draggable="false">' +
        '<span class="badge" style="--c:' + c.color + '">' + c.name + '</span>' +
        (stars.includes(l.id) ? '<span class="star-mark">' + STAR + '</span>' : '') +
        '</div><div class="txt"><h3>' + l.name + '</h3><p>' + l.sub + '</p></div>';
      b.onclick = () => openDetail(l.id);
      grid.appendChild(b);
    });
    $('#lf-empty').hidden = list.length > 0;
  }
  function renderComparisons() {
    const box = $('#cmp-list');
    box.innerHTML = '';
    (D.comparisons || []).forEach(c => {
      const card = document.createElement('article');
      card.className = 'cmp-card';
      const sideHTML = s => '<div class="cmp-side">' +
        '<div class="cmp-ph"><img src="' + imgOf(s.id) + '" alt="' + s.name + '" draggable="false">' +
        '<span class="badge" style="--c:' + s.color + '">' + s.force + '</span></div>' +
        '<div class="cmp-side-body"><h4>' + s.name + '</h4><ul>' + s.points.map(p => '<li>' + p + '</li>').join('') + '</ul></div></div>';
      card.innerHTML =
        '<div class="cmp-head"><div><h3>' + c.title + '</h3><p>' + c.subtitle + '</p></div>' +
        '<button type="button" class="btn primary cmp-spk" data-key="' + c.id + '"><span>听对比讲解</span></button></div>' +
        '<div class="cmp-grid">' + sideHTML(c.left) + '<div class="cmp-vs">VS</div>' + sideHTML(c.right) + '</div>' +
        '<p class="cmp-summary">💡 ' + c.summary + '</p>';
      card.querySelector('.cmp-spk').onclick = () => playKey(c.id);
      box.appendChild(card);
    });
  }
  $('#lf-search').addEventListener('input', e => { query = e.target.value; renderGrid(); });

  function openDetail(id) {
    const l = lfById(id); if (!l) return;
    detailId = id;
    const c = catOf(l.cat);
    $('#d-img').src = imgOf(l.id); $('#d-img').alt = l.name;
    $('#d-badge').textContent = c.name; $('#d-badge').style.setProperty('--c', c.color);
    $('#d-name').textContent = l.name; $('#d-sub').textContent = l.sub;
    $('#d-form').textContent = l.form; $('#d-fact').textContent = l.fact; $('#d-where').textContent = l.where;
    const cr = CREDITS[l.id];
    $('#d-credit').textContent = cr ? '摄影：' + cr.artist + ' · Wikimedia Commons · ' + cr.license : '';
    $('#d-listen').setAttribute('data-key', 'lf-' + l.id);
    updateStarBtn();
    $('#lf-modal').hidden = false;
    stopAudio();
    syncVoiceUI();
  }
  function closeDetail() { $('#lf-modal').hidden = true; detailId = null; stopAudio(); }
  function updateStarBtn() {
    const on = stars.includes(detailId);
    $('#d-star').setAttribute('aria-pressed', String(on));
    $('#d-star').querySelector('span').textContent = on ? '已收藏' : '收藏';
  }
  function stepDetail(dir) {
    const list = visibleLandforms();
    const pool = list.some(l => l.id === detailId) ? list : D.landforms;
    const i = pool.findIndex(l => l.id === detailId);
    openDetail(pool[(i + dir + pool.length) % pool.length].id);
  }
  $('#d-close').onclick = closeDetail;
  $('#lf-modal').addEventListener('click', e => { if (e.target.id === 'lf-modal') closeDetail(); });
  $('#d-prev').onclick = () => stepDetail(-1);
  $('#d-next').onclick = () => stepDetail(1);
  $('#d-listen').onclick = () => playKey('lf-' + detailId);
  $('#d-star').onclick = () => {
    if (!detailId) return;
    stars = stars.includes(detailId) ? stars.filter(x => x !== detailId) : [detailId].concat(stars);
    store.set('stars', stars);
    updateStarBtn(); renderGrid();
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#lf-modal').hidden) closeDetail(); if (!$('#pc-modal').hidden) closePostcard(); }
  });

  // ================= 2. 火山实验室 =================
  const volcano = window.createVolcanoLab({
    canvas: $('#canvas-volcano'),
    onStatus: msg => { $('#v-status').textContent = msg; },
    onHotspot: id => {
      const box = $('#v-hotspot');
      if (!id) { box.innerHTML = '<strong>点一点图上的标签</strong><p>岩浆房、火山通道、火山口、熔岩流、火山灰云，点一下就能听讲解。</p>'; return; }
      const p = D.volcano.parts[id];
      const name = id === 'ash' && volcano.getState().type === 'submarine' ? '蒸汽气泡' : p.name;
      const text = id === 'ash' && volcano.getState().type === 'submarine' ? '海底火山喷发时，火热的熔岩遇到海水，会冒出大量蒸汽和气泡，咕嘟咕嘟往海面上跑。' : p.text;
      box.innerHTML = '<strong>' + name + '</strong><p>' + text + '</p>';
      playKey('vp-' + id);
    }
  });
  function refreshVolcanoSide() {
    const st = volcano.getState();
    const t = D.volcano.types[st.type];
    $('#v-type-name').textContent = t.name;
    $('#v-type-example').textContent = t.example;
    $('#v-type-text').textContent = t.text;
    $('#v-type-spk').setAttribute('data-key', 'vt-' + st.type);
    $$('#v-visc button').forEach(b => b.classList.toggle('on', +b.dataset.val === st.visc));
    $$('#v-press button').forEach(b => b.classList.toggle('on', +b.dataset.val === st.press));
    $$('[data-vtype]').forEach(b => b.classList.toggle('on', b.dataset.vtype === st.type));
  }
  $$('[data-vtype]').forEach(b => b.onclick = () => { stopAudio(); volcano.setType(b.dataset.vtype); refreshVolcanoSide(); });
  $$('#v-visc button').forEach(b => b.onclick = () => { volcano.setVisc(+b.dataset.val); refreshVolcanoSide(); });
  $$('#v-press button').forEach(b => b.onclick = () => { volcano.setPress(+b.dataset.val); refreshVolcanoSide(); });
  $('#v-erupt').onclick = () => volcano.erupt();
  $('#v-reset').onclick = () => { volcano.reset(); refreshVolcanoSide(); };
  $('#v-type-spk').onclick = () => playKey('vt-' + volcano.getState().type);

  // ================= 3. 地貌雕刻师（6 组时间演化实验） =================
  const YEARS = ['0 年', '30 万年', '60 万年', '100 万年'];
  const STAGE_T = [0, 0.36, 0.68, 0.98];
  const slider = $('#s-time');
  const sculptor = window.createSculptorLab({
    canvas: $('#canvas-sculptor'),
    onStage: (st, lab) => renderMilestones(st, lab),
    onTime: t => { slider.value = String(Math.round(t * 1000)); $('#s-years').textContent = fmtYears(t); },
    onTick: t => { slider.value = String(Math.round(t * 1000)); },
    onPlayChange: () => updatePlayBtn()
  });
  function fmtYears(t) {
    const y = Math.round(t * 100);
    return y === 0 ? '0 年' : y >= 100 ? '100 万年' : y + ' 万年';
  }
  function renderMilestones(st, lab) {
    const info = D.sculptor[lab];
    $('#s-lab-name').textContent = info.name;
    const ol = $('#s-milestones');
    ol.innerHTML = info.stages.map((s, i) => '<li data-st="' + i + '" class="' + (i === st ? 'on' : i < st ? 'past' : '') + '"><b>' + YEARS[i] + '</b><p>' + s + '</p></li>').join('');
    ol.querySelectorAll('li').forEach(li => {
      li.onclick = () => {
        const i = +li.dataset.st;
        sculptor.pause(); updatePlayBtn();
        sculptor.setTime(STAGE_T[i]);
      };
    });
    $('#s-spk').setAttribute('data-key', 'sc-' + lab + '-' + st);
  }
  function updatePlayBtn() { $('#s-play').textContent = sculptor.isPlaying() ? '❚❚ 暂停' : '▶ 自动播放'; }
  $$('[data-slab]').forEach(b => b.onclick = () => {
    stopAudio();
    $$('[data-slab]').forEach(x => x.classList.toggle('on', x === b));
    sculptor.setLab(b.dataset.slab);
    updatePlayBtn();
  });
  slider.addEventListener('input', () => { sculptor.pause(); updatePlayBtn(); sculptor.setTime(+slider.value / 1000); });
  $('#s-play').onclick = () => { if (sculptor.isPlaying()) sculptor.pause(); else sculptor.play(); updatePlayBtn(); };
  $('#s-spk').onclick = () => { const s = sculptor.getState(); playKey('sc-' + s.lab + '-' + s.stage); };
  $('#s-ticks').innerHTML = ['0 年', '25 万年', '50 万年', '75 万年', '100 万年'].map((y, i) => '<span style="left:' + (i * 25) + '%">' + y + '</span>').join('');

  // ================= 4. 地球探险家（探索地图 + 猜猜乐 + 明信片集） =================
  let emode = 'map';
  let collected = store.get('postcards', []);
  let pcOpen = null;
  let activePin = null;

  function unlockPostcard(pcId) {
    if (!pcId) return;
    if (!collected.includes(pcId)) {
      collected = collected.concat(pcId);
      store.set('postcards', collected);
      renderPostcards();
    }
  }

  // 4A. 交互探索地图
  const earthMap = window.createEarthMap({
    stage: $('#map-stage'),
    pinsLayer: $('#map-pins'),
    getCollected: () => collected,
    onSelect: (pin, userClicked) => {
      activePin = pin;
      const c = catOf(pin.force);
      $('#m-img').src = imgOf(pin.img); $('#m-img').alt = pin.name;
      $('#m-force').textContent = pin.forceName; $('#m-force').style.setProperty('--c', c.color);
      $('#m-place').textContent = pin.place;
      $('#m-name').textContent = pin.name;
      $('#m-story').textContent = pin.story;
      $('#m-listen').setAttribute('data-key', pin.pcId);
      if (userClicked) {
        unlockPostcard(pin.pcId);
        playKey(pin.pcId);
      }
      const unlocked = collected.includes(pin.pcId);
      $('#m-stamp').textContent = unlocked ? '已点亮明信片 ★' : '点图钉点亮明信片';
      updateExplorerStat();
    }
  });
  $$('[data-mregion]').forEach(b => b.onclick = () => {
    stopAudio();
    $$('[data-mregion]').forEach(x => x.classList.toggle('on', x === b));
    earthMap.setRegion(b.dataset.mregion);
  });
  $('#m-listen').onclick = () => {
    if (!activePin) return;
    unlockPostcard(activePin.pcId);
    earthMap.render();
    playKey(activePin.pcId);
  };
  $('#m-open-pc').onclick = () => { if (activePin && activePin.pcId) openPostcard(activePin.pcId); };

  // 4B. 猜猜乐
  let qOrder = [], qPos = 0, qScore = 0, streak = 0, best = store.get('best', 0), answered = false;
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function currentQ() { return D.quiz[qOrder[qPos]]; }
  function startQuiz(keepScore) {
    qOrder = shuffle(D.quiz.map((_, i) => i)); qPos = 0;
    if (!keepScore) { qScore = 0; streak = 0; }
    renderQuiz();
  }
  function renderQuiz() {
    const q = currentQ();
    answered = false;
    $('#q-img').src = imgOf(q.img); $('#q-img').alt = '猜猜这是什么地貌';
    $('#q-clue').textContent = q.clue;
    $('#q-progress').textContent = '第 ' + (qPos + 1) + ' / ' + qOrder.length + ' 题';
    const box = $('#q-options'); box.innerHTML = '';
    q.options.forEach((opt, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'q-opt'; b.textContent = String.fromCharCode(65 + i) + '. ' + opt;
      b.onclick = () => answer(i, b);
      box.appendChild(b);
    });
    $('#q-explain').hidden = true;
    $('#q-next').disabled = true;
    updateQuizStats(); updateExplorerStat();
  }
  function updateQuizStats() {
    $('#q-score').textContent = String(qScore);
    $('#q-streak').textContent = String(streak);
    $('#q-best').textContent = String(best);
  }
  function celebrate(text) {
    const pop = $('#stars-pop');
    pop.innerHTML = '<div class="burst">★ ' + text + ' ★</div>';
    pop.hidden = false;
    setTimeout(() => { pop.hidden = true; }, 1700);
  }
  function answer(i, btn) {
    if (answered) return;
    const q = currentQ();
    const right = i === q.answer;
    if (right) {
      answered = true;
      btn.classList.add('correct');
      $$('.q-opt').forEach(b => b.disabled = true);
      qScore++; streak++;
      if (streak > best) { best = streak; store.set('best', best); }
      $('#q-explain').textContent = '答对啦！' + q.explain;
      $('#q-explain').hidden = false;
      $('#q-next').disabled = false;
      if (streak >= 3 && streak % 3 === 0) { celebrate('连对 ' + streak + ' 题，太棒了！'); playKey('quiz-streak'); }
      else playKey('quiz-ok');
    } else {
      btn.classList.add('wrong');
      btn.disabled = true;
      streak = 0;
      $('#q-explain').textContent = '再仔细看看照片和提示，还有机会哦！';
      $('#q-explain').hidden = false;
      playKey('quiz-retry');
    }
    updateQuizStats(); updateExplorerStat();
  }
  $('#q-next').onclick = () => {
    stopAudio();
    qPos++;
    if (qPos >= qOrder.length) { celebrate('全部答完，你是地貌小专家！'); startQuiz(true); return; }
    renderQuiz();
  };
  $('#q-spk').onclick = () => playKey(currentQ().id);

  // 4C. 明信片
  function renderPostcards() {
    const grid = $('#pc-grid'); grid.innerHTML = '';
    D.postcards.forEach(p => {
      const got = collected.includes(p.id);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pc' + (got ? '' : ' locked'); b.setAttribute('data-id', p.id);
      b.innerHTML = '<div class="ph"><img src="' + imgOf(p.img) + '" alt="' + p.name + '" draggable="false"><span class="stamp">已收藏</span></div>' +
        '<div class="nm">' + p.name + '</div><div class="pl">' + p.place + (got ? '' : ' · 点一点收集') + '</div>';
      b.onclick = () => openPostcard(p.id);
      grid.appendChild(b);
    });
    updateExplorerStat();
  }
  function openPostcard(id) {
    const p = D.postcards.find(x => x.id === id); if (!p) return;
    pcOpen = id;
    unlockPostcard(id);
    $('#p-img').src = imgOf(p.img); $('#p-img').alt = p.name;
    $('#p-place').textContent = p.place; $('#p-name').textContent = p.name; $('#p-text').textContent = p.text;
    $('#p-stamp').classList.remove('off');
    $('#p-collect').textContent = '已盖章收藏';
    $('#p-listen').setAttribute('data-key', p.id);
    $('#pc-modal').hidden = false;
    renderPostcards();
    earthMap.render();
    playKey(p.id);
  }
  function closePostcard() { $('#pc-modal').hidden = true; pcOpen = null; stopAudio(); }
  $('#p-close').onclick = closePostcard;
  $('#pc-modal').addEventListener('click', e => { if (e.target.id === 'pc-modal') closePostcard(); });
  $('#p-listen').onclick = () => playKey(pcOpen);
  $('#p-collect').onclick = () => {};

  function updateExplorerStat() {
    if (emode === 'quiz') $('#e-stat').textContent = '连对 ' + streak + ' 题 · 最佳 ' + best;
    else $('#e-stat').textContent = '已收集 ' + collected.length + ' / ' + D.postcards.length + ' 张明信片';
  }
  function setEmode(m) {
    emode = (m === 'quiz' || m === 'postcards') ? m : 'map';
    $$('[data-emode]').forEach(b => b.classList.toggle('on', b.dataset.emode === emode));
    $('#emode-map').hidden = emode !== 'map';
    $('#emode-quiz').hidden = emode !== 'quiz';
    $('#emode-postcards').hidden = emode !== 'postcards';
    if (emode === 'map') earthMap.render();
    updateExplorerStat();
  }
  $$('[data-emode]').forEach(b => b.onclick = () => { stopAudio(); setEmode(b.dataset.emode); });

  // ================= 标签页 =================
  let currentTab = 'landforms';
  const TABS = ['landforms', 'volcano', 'sculptor', 'explorer'];
  const tabNames = { landforms: '地貌大观', volcano: '火山实验室', sculptor: '地貌雕刻师', explorer: '地球探险家' };
  function showTab(tab) {
    if (!TABS.includes(tab)) tab = 'landforms';
    currentTab = tab;
    stopAudio();
    $$('.tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $$('.panel').forEach(p => p.classList.toggle('active', p.dataset.panel === tab));
    volcano.setActive(tab === 'volcano');
    sculptor.setActive(tab === 'sculptor');
    if (tab !== 'landforms') { $('#lf-modal').hidden = true; detailId = null; }
    if (tab !== 'explorer') { $('#pc-modal').hidden = true; pcOpen = null; }
    if (tab === 'explorer' && emode === 'map') earthMap.render();
    requestAnimationFrame(() => { volcano.resize(); sculptor.resize(); });
  }
  $$('.tab').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));

  function currentAudioKey() {
    if (currentTab === 'landforms') {
      if (detailId) return 'lf-' + detailId;
      return lfMode === 'compare' ? 'cmp-valley' : 'intro-landforms';
    }
    if (currentTab === 'volcano') { const sel = volcano.getState().selected; return sel ? 'vp-' + sel : 'vt-' + volcano.getState().type; }
    if (currentTab === 'sculptor') { const s = sculptor.getState(); return 'sc-' + s.lab + '-' + s.stage; }
    if (pcOpen) return pcOpen;
    if (emode === 'map' && activePin) return activePin.pcId;
    return emode === 'quiz' ? currentQ().id : 'intro-explorer';
  }
  readBtn.addEventListener('click', () => playKey(currentAudioKey()));
  window.addEventListener('resize', () => { volcano.resize(); sculptor.resize(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAudio(); });

  // 好奇星球主壳桥接
  window.planet = {
    read() { return playKey(currentAudioKey()); },
    stop: stopAudio,
    voiceLabel() { return playingKey ? '停一下' : '听一听'; },
    state() {
      let title = '地球馆 · ' + tabNames[currentTab];
      const s = { page: currentTab, title };
      if (currentTab === 'landforms' && detailId) { s.landform = detailId; s.title = '地球馆 · ' + lfById(detailId).name; }
      if (currentTab === 'volcano') s.mode = volcano.getState().type;
      if (currentTab === 'sculptor') s.mode = sculptor.getState().lab;
      if (currentTab === 'explorer') { s.mode = emode; if (pcOpen) { s.postcard = pcOpen; s.title = '地球馆 · ' + D.postcards.find(p => p.id === pcOpen).name; } }
      return s;
    },
    open(place) {
      if (!place || !place.page) return;
      showTab(place.page);
      if (place.page === 'landforms') {
        if (place.landform && lfById(place.landform)) openDetail(place.landform);
      } else if (place.page === 'volcano' && place.mode) {
        volcano.setType(place.mode); refreshVolcanoSide();
      } else if (place.page === 'sculptor' && place.mode) {
        $$('[data-slab]').forEach(x => x.classList.toggle('on', x.dataset.slab === place.mode));
        sculptor.setLab(place.mode); updatePlayBtn();
      } else if (place.page === 'explorer') {
        if (place.mode) setEmode(place.mode);
        if (place.postcard) openPostcard(place.postcard);
      }
    }
  };

  // 初始化
  renderPills(); renderGrid(); renderComparisons();
  refreshVolcanoSide();
  renderMilestones(0, 'glacier');
  startQuiz(false); renderPostcards();
  setEmode('map');
})();
