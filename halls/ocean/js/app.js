// 海洋馆主控逻辑、音频管理（纯 HTML5 Audio，零 speechSynthesis）与 window.planet 协议
(function () {
  const D = window.OCEAN_DATA;
  const S = window.OCEAN_SVG;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // 注入所有静态图标
  $$(".ico-slot[data-ico]").forEach((el) => {
    el.innerHTML = S.ICONS[el.dataset.ico] || "";
  });

  // ================= Toast =================
  let toastTimer = null;
  function showToast(msg) {
    const el = $("#ocean-toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  // ================= 豆包 3.0 音频播放管理 =================
  const audio = new Audio();
  audio.preload = "none";
  let playingKey = null;

  function syncVoiceUI() {
    const readBtn = $("#read-toggle");
    const isPlaying = Boolean(playingKey);
    readBtn.classList.toggle("playing", isPlaying);
    readBtn.querySelector(".ico-slot").innerHTML = isPlaying ? S.ICONS.stop : S.ICONS.volume;
    readBtn.querySelector(".read-label").textContent = isPlaying ? "停一下" : "听讲解";

    $$("[data-voice-key]").forEach((btn) => {
      const on = btn.dataset.voiceKey === playingKey;
      btn.classList.toggle("playing", on);
    });
  }

  function stopAudio() {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    playingKey = null;
    syncVoiceUI();
  }

  function playKey(key) {
    if (!key) return false;
    if (playingKey === key) {
      stopAudio();
      return true;
    }
    playingKey = key;
    syncVoiceUI();
    audio.src = "./audio/" + key + ".m4a";
    const p = audio.play();
    if (p && typeof p.catch === "function") {
      p.catch((err) => {
        if (err && err.name === "AbortError") return;
        playingKey = null;
        syncVoiceUI();
        showToast("语音加载失败，请稍后重试");
      });
    }
    return true;
  }

  audio.addEventListener("ended", () => {
    playingKey = null;
    syncVoiceUI();
  });
  audio.addEventListener("error", () => {
    if (!playingKey) return;
    playingKey = null;
    syncVoiceUI();
    showToast("语音加载失败，请稍后重试");
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAudio();
  });

  // ================= 状态与 Tab 切换 =================
  const TAB_NAMES = {
    dive: "深潜探秘",
    tide: "潮汐与洋流",
    reef: "珊瑚礁家园",
    quiz: "海洋小博士"
  };

  let currentTab = "dive";
  let currentDepth = 0;
  let selectedItemId = D.ZONES[0].items[0].id;
  let moonDeg = 0;
  let currentOceanFlow = "warm";
  let selectedSymId = D.SYMBIOSIS[0].id;
  let cleanedIds = new Set();
  let selectedTrashId = null;
  let quizIdx = 0;
  let quizAnswers = {};

  function getZoneByDepth(depth) {
    for (let i = D.ZONES.length - 1; i >= 0; i--) {
      if (depth >= D.ZONES[i].min) return D.ZONES[i];
    }
    return D.ZONES[0];
  }

  function currentAudioKey() {
    if (currentTab === "dive") {
      const z = getZoneByDepth(currentDepth);
      const it = z.items.find((x) => x.id === selectedItemId);
      return it ? it.audioKey : z.audioKey;
    }
    if (currentTab === "tide") return D.TIDE_INFO.intro.audioKey;
    if (currentTab === "reef") {
      const sym = D.SYMBIOSIS.find((x) => x.id === selectedSymId);
      return sym ? sym.audioKey : D.REEF_GAME.introKey;
    }
    const q = D.QUIZ.questions[quizIdx];
    return q ? "quiz-" + q.id + "-stem" : D.QUIZ.doneKey;
  }

  function showTab(tab) {
    if (!TAB_NAMES[tab]) tab = "dive";
    if (currentTab !== tab) stopAudio();
    currentTab = tab;
    $$(".tab").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
    $$(".panel").forEach((p) => p.classList.toggle("active", p.dataset.panel === tab));
  }

  $$(".tab").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));
  $("#read-toggle").addEventListener("click", () => {
    if (playingKey) stopAudio();
    else playKey(currentAudioKey());
  });

  // ================= Tab 1: 深潜探秘 =================
  function renderZonePills() {
    const wrap = $("#zone-pills");
    wrap.innerHTML = D.ZONES.map((z) =>
      '<button type="button" class="zone-pill" data-zone="' + z.id + '">' + z.name + " · " + z.range + "</button>"
    ).join("");
    $$(".zone-pill", wrap).forEach((btn) => {
      btn.addEventListener("click", () => {
        const z = D.ZONES.find((x) => x.id === btn.dataset.zone);
        if (!z) return;
        const mid = z.id === "sunlight" ? 40 : Math.round((z.min + z.max) / 2);
        setDepth(mid);
      });
    });
  }

  function renderCreatureDetail(zone) {
    const it = zone.items.find((x) => x.id === selectedItemId) || zone.items[0];
    selectedItemId = it.id;
    $$(".creature-btn").forEach((b) => b.classList.toggle("on", b.dataset.item === it.id));
    const detail = $("#creature-detail");
    detail.innerHTML =
      '<div class="creature-detail-head">' +
        '<div><strong>' + it.name + '</strong> <span class="badge">' + it.depth + '</span></div>' +
        '<button type="button" class="spk" data-voice-key="' + it.audioKey + '">' + S.ICONS.volume + '听介绍</button>' +
      '</div>' +
      '<p class="story-text">' + it.text + '</p>';
    detail.querySelector(".spk").addEventListener("click", () => playKey(it.audioKey));
    detail.querySelector(".story-text").addEventListener("click", () => playKey(it.audioKey));
    syncVoiceUI();
  }

  let lastZoneId = null;
  function setDepth(depth) {
    currentDepth = Math.max(0, Math.min(11000, Math.round(depth)));
    const slider = $("#depth-slider");
    if (Number(slider.value) !== currentDepth) slider.value = String(currentDepth);

    const z = getZoneByDepth(currentDepth);
    const atm = (1 + currentDepth / 10).toFixed(currentDepth < 100 ? 1 : 0);
    $("#hud-depth").textContent = currentDepth + " 米";
    $("#hud-pressure").textContent = atm + " 个大气压";
    $("#hud-temp").textContent = z.temp;
    $("#hud-zone").textContent = z.name;
    $("#dive-light-tag").textContent = z.light;

    // 潜水器位置 10% -> 88%
    const ratio = currentDepth / 11000;
    $("#sub-wrap").style.top = (10 + ratio * 78).toFixed(1) + "%";
    $("#sun-rays").style.opacity = String(Math.max(0, 1 - currentDepth / 700));
    $("#bio-glow").style.opacity = String(currentDepth > 800 ? Math.min(1, (currentDepth - 800) / 1600) : 0);
    $("#sub-beam").setAttribute("opacity", currentDepth > 350 ? "1" : "0");

    if (lastZoneId !== z.id) {
      lastZoneId = z.id;
      $$(".zone-pill").forEach((b) => b.classList.toggle("on", b.dataset.zone === z.id));
      $("#zone-range-badge").textContent = z.range;
      $("#zone-title").textContent = z.name;
      $("#zone-summary").textContent = z.summary;
      const zSpk = $("#zone-spk");
      zSpk.dataset.voiceKey = z.audioKey;

      const list = $("#creature-list");
      list.innerHTML = z.items.map((it) =>
        '<button type="button" class="creature-btn" data-item="' + it.id + '">' +
          S.creatureSvg(it.id) +
          '<span class="c-name">' + it.name + '</span>' +
          '<span class="c-tag">' + it.tag + '</span>' +
        '</button>'
      ).join("");
      $$(".creature-btn", list).forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedItemId = btn.dataset.item;
          renderCreatureDetail(z);
          const item = z.items.find((x) => x.id === selectedItemId);
          if (item) playKey(item.audioKey);
        });
      });
      if (!z.items.some((x) => x.id === selectedItemId)) {
        selectedItemId = z.items[0].id;
      }
      renderCreatureDetail(z);
    }
  }

  $("#depth-slider").addEventListener("input", (e) => setDepth(Number(e.target.value)));
  $("#zone-spk").addEventListener("click", () => playKey(getZoneByDepth(currentDepth).audioKey));
  $("#zone-summary").addEventListener("click", () => playKey(getZoneByDepth(currentDepth).audioKey));

  // 允许直接在深潜画面上拖动控制深度（iPad 触控防误滚）
  const diveScene = $("#dive-scene");
  let draggingDive = false;
  function updateDepthFromPointer(clientY) {
    const rect = diveScene.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    setDepth(frac * 11000);
  }
  diveScene.addEventListener("pointerdown", (e) => {
    draggingDive = true;
    diveScene.setPointerCapture(e.pointerId);
    updateDepthFromPointer(e.clientY);
  });
  diveScene.addEventListener("pointermove", (e) => {
    if (!draggingDive) return;
    updateDepthFromPointer(e.clientY);
  });
  diveScene.addEventListener("pointerup", () => { draggingDive = false; });
  diveScene.addEventListener("pointercancel", () => { draggingDive = false; });

  // ================= Tab 2: 潮汐与洋流 =================
  function setMoonAngle(deg) {
    moonDeg = ((deg % 360) + 360) % 360;
    const rad = (moonDeg * Math.PI) / 180;
    const mx = 210 + Math.cos(rad) * 128;
    const my = 165 - Math.sin(rad) * 128;
    $("#moon-handle").setAttribute("transform", "translate(" + mx.toFixed(1) + "," + my.toFixed(1) + ")");
    $("#bulge-group").setAttribute("transform", "rotate(" + (-moonDeg).toFixed(1) + " 210 165)");
    const setPos = (id, r, a) => {
      const el = $(id);
      if (!el) return;
      el.setAttribute("x", (210 + Math.cos(a) * r).toFixed(1));
      el.setAttribute("y", (165 - Math.sin(a) * r + 4).toFixed(1));
    };
    setPos("#lbl-high-1", 72, rad);
    setPos("#lbl-high-2", 72, rad + Math.PI);
    setPos("#lbl-low-1", 74, rad + Math.PI / 2);
    setPos("#lbl-low-2", 74, rad - Math.PI / 2);

    // 匹配最近角度说明
    let nearest = D.TIDE_INFO.angles[0];
    let minDiff = 999;
    for (const a of D.TIDE_INFO.angles) {
      let diff = Math.abs(moonDeg - a.deg);
      if (diff > 180) diff = 360 - diff;
      if (diff < minDiff) { minDiff = diff; nearest = a; }
    }
    $$(".angle-btn").forEach((b) => b.classList.toggle("on", Number(b.dataset.deg) === nearest.deg));
    $("#angle-status").textContent = "月亮角度 " + Math.round(moonDeg) + "° · " + nearest.desc;
  }

  function initTide() {
    $("#tide-intro-text").textContent = D.TIDE_INFO.intro.text;
    const introSpk = $("#tide-intro-spk");
    introSpk.dataset.voiceKey = D.TIDE_INFO.intro.audioKey;
    introSpk.addEventListener("click", () => playKey(D.TIDE_INFO.intro.audioKey));
    $("#tide-intro-text").addEventListener("click", () => playKey(D.TIDE_INFO.intro.audioKey));

    const bar = $("#angle-bar");
    bar.innerHTML = D.TIDE_INFO.angles.map((a) =>
      '<button type="button" class="angle-btn" data-deg="' + a.deg + '">' + a.label + '</button>'
    ).join("");
    $$(".angle-btn", bar).forEach((b) => b.addEventListener("click", () => setMoonAngle(Number(b.dataset.deg))));

    function fillMini(el, info) {
      el.innerHTML =
        '<div class="mini-card-head"><h4>' + info.title + '</h4>' +
        '<button type="button" class="spk" data-voice-key="' + info.audioKey + '">' + S.ICONS.volume + '听</button></div>' +
        '<p>' + info.text + '</p>';
      el.querySelector(".spk").addEventListener("click", () => playKey(info.audioKey));
      el.querySelector("p").addEventListener("click", () => playKey(info.audioKey));
    }
    fillMini($("#tide-high-card"), D.TIDE_INFO.high);
    fillMini($("#tide-low-card"), D.TIDE_INFO.low);

    // 拖动月亮
    const svg = $("#tide-svg");
    let draggingMoon = false;
    function updateMoonFromEvent(e) {
      const rect = svg.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 420;
      const y = ((e.clientY - rect.top) / rect.height) * 330;
      const deg = (Math.atan2(165 - y, x - 210) * 180) / Math.PI;
      setMoonAngle(deg);
    }
    svg.addEventListener("pointerdown", (e) => {
      draggingMoon = true;
      svg.setPointerCapture(e.pointerId);
      updateMoonFromEvent(e);
    });
    svg.addEventListener("pointermove", (e) => {
      if (!draggingMoon) return;
      updateMoonFromEvent(e);
    });
    svg.addEventListener("pointerup", () => { draggingMoon = false; });
    svg.addEventListener("pointercancel", () => { draggingMoon = false; });

    // 洋流切换
    const seg = $("#current-seg");
    seg.innerHTML = D.CURRENTS.map((c) =>
      '<button type="button" class="seg-btn" data-cur="' + c.id + '">' + c.name + '</button>'
    ).join("");
    $$(".seg-btn", seg).forEach((b) => {
      b.addEventListener("click", () => {
        setCurrentFlow(b.dataset.cur);
        const cur = D.CURRENTS.find((x) => x.id === b.dataset.cur);
        if (cur) playKey(cur.audioKey);
      });
    });

    setMoonAngle(0);
    setCurrentFlow("warm");
  }

  function setCurrentFlow(id) {
    const c = D.CURRENTS.find((x) => x.id === id) || D.CURRENTS[0];
    currentOceanFlow = c.id;
    $$("#current-seg .seg-btn").forEach((b) => b.classList.toggle("on", b.dataset.cur === c.id));

    const showWarm = c.id === "warm" || c.id === "mix";
    const showCold = c.id === "cold" || c.id === "mix";
    const showFish = c.id === "mix";
    $("#current-stage").innerHTML =
      '<svg viewBox="0 0 420 220" aria-label="' + c.name + '示意图">' +
        '<rect width="420" height="220" fill="#dff6fa"/>' +
        '<path d="M0 30 Q60 12 96 52 Q86 98 48 118 Q18 134 0 118 Z" fill="#8fd694"/>' +
        '<path d="M420 82 Q360 72 332 118 Q340 166 392 184 L420 192 Z" fill="#8fd694"/>' +
        '<line x1="0" y1="188" x2="420" y2="188" stroke="#f59d31" stroke-width="2" stroke-dasharray="5 5"/>' +
        '<text x="14" y="206" font-size="12" font-weight="700" fill="#b45309">炎热赤道（温暖海水）</text>' +
        '<text x="312" y="22" font-size="12" font-weight="700" fill="#1d6fa5">寒冷高纬度</text>' +
        (showWarm
          ? '<path class="flow-arrow" d="M110 184 C130 130 175 110 210 92 C245 74 285 60 320 44" fill="none" stroke="#ff6b4a" stroke-width="9" stroke-linecap="round"/>' +
            '<text x="128" y="152" font-size="13" font-weight="800" fill="#d94526">暖流 ↑</text>'
          : '') +
        (showCold
          ? '<path class="flow-arrow" d="M292 26 C265 62 240 82 210 98 C180 114 146 138 124 166" fill="none" stroke="#2589d8" stroke-width="9" stroke-linecap="round"/>' +
            '<text x="256" y="66" font-size="13" font-weight="800" fill="#135d99">寒流 ↓</text>'
          : '') +
        (showFish
          ? '<circle cx="210" cy="95" r="28" fill="#8f65e8" opacity=".2"/>' +
            '<ellipse cx="204" cy="92" rx="11" ry="6" fill="#ffd166"/><polygon points="215,92 223,87 223,97" fill="#ffd166"/>' +
            '<ellipse cx="216" cy="105" rx="9" ry="5" fill="#ff789c"/><polygon points="207,105 200,101 200,109" fill="#ff789c"/>' +
            '<text x="210" y="138" font-size="12.5" font-weight="800" fill="#5e35b1" text-anchor="middle">大渔场！</text>'
          : '') +
      '</svg>';

    const det = $("#current-detail");
    det.innerHTML =
      '<div class="card-head"><div><span class="badge">' + c.badge + '</span><h3>' + c.title + '</h3></div>' +
      '<button type="button" class="spk" data-voice-key="' + c.audioKey + '">' + S.ICONS.volume + '听讲解</button></div>' +
      '<p class="story-text">' + c.text + '</p>';
    det.querySelector(".spk").addEventListener("click", () => playKey(c.audioKey));
    det.querySelector(".story-text").addEventListener("click", () => playKey(c.audioKey));
    syncVoiceUI();
  }

  // ================= Tab 3: 珊瑚礁家园 =================
  function renderSymbiosis() {
    const grid = $("#sym-grid");
    grid.innerHTML = D.SYMBIOSIS.map((s) =>
      '<button type="button" class="sym-btn" data-sym="' + s.id + '">' +
        S.symbiosisSvg(s.id) +
        '<strong>' + s.name + '</strong>' +
        '<span>' + s.role + '</span>' +
      '</button>'
    ).join("");
    $$(".sym-btn", grid).forEach((b) => {
      b.addEventListener("click", () => {
        selectSymbiosis(b.dataset.sym);
        const s = D.SYMBIOSIS.find((x) => x.id === b.dataset.sym);
        if (s) playKey(s.audioKey);
      });
    });
    selectSymbiosis(selectedSymId);
  }

  function selectSymbiosis(id) {
    const s = D.SYMBIOSIS.find((x) => x.id === id) || D.SYMBIOSIS[0];
    selectedSymId = s.id;
    $$(".sym-btn").forEach((b) => b.classList.toggle("on", b.dataset.sym === s.id));
    const det = $("#sym-detail");
    det.innerHTML =
      '<div class="card-head"><div><span class="badge">' + s.role + '</span><h3>' + s.name + '</h3></div>' +
      '<button type="button" class="spk" data-voice-key="' + s.audioKey + '">' + S.ICONS.volume + '听讲解</button></div>' +
      '<p class="story-text">' + s.text + '</p>';
    det.querySelector(".spk").addEventListener("click", () => playKey(s.audioKey));
    det.querySelector(".story-text").addEventListener("click", () => playKey(s.audioKey));
    syncVoiceUI();
  }

  function updateCleanupVisuals() {
    const total = D.TRASH_ITEMS.length;
    const count = cleanedIds.size;
    $("#cleanup-count").textContent = "已清理 " + count + " / " + total + " 件";
    $("#cleanup-progress-fill").style.width = ((count / total) * 100).toFixed(0) + "%";

    const ratio = count / total;
    const brightness = (0.72 + ratio * 0.34).toFixed(2);
    const saturate = (0.45 + ratio * 0.8).toFixed(2);
    $("#reef-bg").style.filter = "brightness(" + brightness + ") saturate(" + saturate + ")";
    $("#reef-fish-group").setAttribute("opacity", (0.2 + ratio * 0.8).toFixed(2));

    const banner = $("#cleanup-banner");
    if (count === total) {
      banner.hidden = false;
      $("#cleanup-banner-text").textContent = D.REEF_GAME.doneText;
    } else {
      banner.hidden = true;
    }
  }

  function cleanTrash(id) {
    if (cleanedIds.has(id)) return;
    cleanedIds.add(id);
    selectedTrashId = null;
    const el = $('.trash-item[data-trash="' + id + '"]');
    if (el) el.remove();
    updateCleanupVisuals();
    if (cleanedIds.size === D.TRASH_ITEMS.length) {
      playKey(D.REEF_GAME.doneKey);
    } else {
      playKey(D.REEF_GAME.cleanKey);
    }
  }

  function renderTrashGame() {
    cleanedIds = new Set();
    selectedTrashId = null;
    const layer = $("#trash-layer");
    layer.innerHTML = "";
    const stage = $("#reef-stage");
    const bin = $("#recycle-bin");

    for (const item of D.TRASH_ITEMS) {
      const el = document.createElement("div");
      el.className = "trash-item";
      el.dataset.trash = item.id;
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("aria-label", item.name + "，拖进回收篮");
      el.style.left = item.x + "%";
      el.style.top = item.y + "%";
      el.innerHTML = S.trashSvg(item.id) + "<span>" + item.name + "</span>";

      let startX = 0, startY = 0, origLeft = 0, origTop = 0, moved = false, dragging = false;
      el.addEventListener("pointerdown", (e) => {
        dragging = true;
        moved = false;
        el.setPointerCapture(e.pointerId);
        const sRect = stage.getBoundingClientRect();
        const eRect = el.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origLeft = eRect.left - sRect.left;
        origTop = eRect.top - sRect.top;
        el.classList.add("dragging");
      });
      el.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) > 6) moved = true;
        const sRect = stage.getBoundingClientRect();
        const nx = Math.max(0, Math.min(sRect.width - el.offsetWidth, origLeft + dx));
        const ny = Math.max(0, Math.min(sRect.height - el.offsetHeight, origTop + dy));
        el.style.left = nx + "px";
        el.style.top = ny + "px";

        const bRect = bin.getBoundingClientRect();
        const over = e.clientX >= bRect.left - 18 && e.clientX <= bRect.right + 18 && e.clientY >= bRect.top - 18 && e.clientY <= bRect.bottom + 18;
        bin.classList.toggle("hover", over);
      });
      el.addEventListener("pointerup", (e) => {
        if (!dragging) return;
        dragging = false;
        el.classList.remove("dragging");
        bin.classList.remove("hover");
        const bRect = bin.getBoundingClientRect();
        const eRect = el.getBoundingClientRect();
        const overlap = !(eRect.right < bRect.left - 12 || eRect.left > bRect.right + 12 || eRect.bottom < bRect.top - 12 || eRect.top > bRect.bottom + 12);
        if (overlap) {
          cleanTrash(item.id);
        } else if (!moved) {
          // 点按选中模式：点一下垃圾再点回收篮
          selectedTrashId = selectedTrashId === item.id ? null : item.id;
          $$(".trash-item").forEach((t) => t.classList.toggle("selected", t.dataset.trash === selectedTrashId));
        }
      });
      el.addEventListener("pointercancel", () => {
        dragging = false;
        el.classList.remove("dragging");
        bin.classList.remove("hover");
      });
      layer.appendChild(el);
    }
    updateCleanupVisuals();
  }

  function initReef() {
    $("#reef-game-desc").textContent = D.REEF_GAME.introText;
    const gSpk = $("#reef-game-spk");
    gSpk.dataset.voiceKey = D.REEF_GAME.introKey;
    gSpk.addEventListener("click", () => playKey(D.REEF_GAME.introKey));
    $("#reef-game-desc").addEventListener("click", () => playKey(D.REEF_GAME.introKey));
    $("#cleanup-done-spk").dataset.voiceKey = D.REEF_GAME.doneKey;
    $("#cleanup-done-spk").addEventListener("click", () => playKey(D.REEF_GAME.doneKey));
    $("#reef-reset-btn").addEventListener("click", () => {
      stopAudio();
      renderTrashGame();
    });
    $("#recycle-bin").addEventListener("click", () => {
      if (selectedTrashId) cleanTrash(selectedTrashId);
    });
    renderSymbiosis();
    renderTrashGame();
  }

  // ================= Tab 4: 海洋小博士 =================
  function renderQuiz() {
    const qs = D.QUIZ.questions;
    const score = qs.reduce((acc, q, idx) => acc + (quizAnswers[idx] === q.answer ? 1 : 0), 0);
    $("#quiz-score-pill").textContent = "得分 " + score + " / " + qs.length;

    const dots = $("#quiz-dots");
    dots.innerHTML = qs.map((q, idx) => {
      let cls = "q-dot";
      if (idx === quizIdx) cls += " cur";
      if (quizAnswers[idx] !== undefined) cls += quizAnswers[idx] === q.answer ? " ok" : " bad";
      return '<button type="button" class="' + cls + '" data-qidx="' + idx + '">' + (idx + 1) + '</button>';
    }).join("");
    $$(".q-dot", dots).forEach((b) => {
      b.addEventListener("click", () => {
        quizIdx = Number(b.dataset.qidx);
        renderQuiz();
      });
    });

    const body = $("#quiz-body");
    if (quizIdx >= qs.length) {
      body.innerHTML =
        '<div class="quiz-finish">' +
          '<h3>闯关完成！你答对了 ' + score + ' / ' + qs.length + ' 题</h3>' +
          '<p>' + D.QUIZ.doneText + '</p>' +
          '<div class="quiz-finish-actions">' +
            '<button type="button" class="spk" data-voice-key="' + D.QUIZ.doneKey + '">' + S.ICONS.volume + '听表扬</button>' +
            '<button type="button" class="primary-btn" id="quiz-restart">再闯一次</button>' +
          '</div>' +
        '</div>';
      body.querySelector(".spk").addEventListener("click", () => playKey(D.QUIZ.doneKey));
      $("#quiz-restart").addEventListener("click", () => {
        quizAnswers = {};
        quizIdx = 0;
        renderQuiz();
      });
      syncVoiceUI();
      return;
    }

    const q = qs[quizIdx];
    const picked = quizAnswers[quizIdx];
    const stemKey = "quiz-" + q.id + "-stem";
    const letters = ["A", "B", "C", "D"];

    let html =
      '<div class="q-stem-box">' +
        '<p class="q-stem-text">第 ' + (quizIdx + 1) + ' 题：' + q.stem + '</p>' +
        '<button type="button" class="spk" data-voice-key="' + stemKey + '">' + S.ICONS.volume + '读题</button>' +
      '</div>' +
      '<div class="q-options">' +
        q.options.map((opt, i) => {
          const optKey = "quiz-" + q.id + "-opt-" + i;
          let cls = "q-opt-btn";
          if (picked !== undefined) {
            if (i === q.answer) cls += " correct";
            else if (i === picked) cls += " wrong";
          }
          return '<div class="q-opt-row">' +
            '<button type="button" class="' + cls + '" data-opt="' + i + '" ' + (picked !== undefined ? 'disabled' : '') + '>' +
              '<span class="q-opt-letter">' + letters[i] + '</span><span>' + opt + '</span>' +
            '</button>' +
            '<button type="button" class="spk" data-voice-key="' + optKey + '" aria-label="听选项' + letters[i] + '">' + S.ICONS.volume + '</button>' +
          '</div>';
        }).join("") +
      '</div>';

    if (picked !== undefined) {
      const ok = picked === q.answer;
      const fbKey = "quiz-" + q.id + (ok ? "-right" : "-wrong");
      const fbText = (ok ? "答对啦！" : "差一点点：") + q.explain;
      html +=
        '<div class="q-feedback ' + (ok ? "ok" : "bad") + '">' +
          '<p>' + fbText + '</p>' +
          '<button type="button" class="spk" data-voice-key="' + fbKey + '">' + S.ICONS.volume + '听解析</button>' +
        '</div>';
    }

    html +=
      '<div class="quiz-nav">' +
        '<button type="button" class="ghost-btn" id="quiz-prev" ' + (quizIdx === 0 ? 'disabled' : '') + '>上一题</button>' +
        '<button type="button" class="primary-btn" id="quiz-next">' + (quizIdx === qs.length - 1 ? "查看成绩" : "下一题") + '</button>' +
      '</div>';

    body.innerHTML = html;
    body.querySelector(".q-stem-text").addEventListener("click", () => playKey(stemKey));
    $$(".spk[data-voice-key]", body).forEach((b) => {
      b.addEventListener("click", () => playKey(b.dataset.voiceKey));
    });
    $$(".q-opt-btn", body).forEach((b) => {
      b.addEventListener("click", () => {
        const idx = Number(b.dataset.opt);
        quizAnswers[quizIdx] = idx;
        renderQuiz();
        const ok = idx === q.answer;
        playKey("quiz-" + q.id + (ok ? "-right" : "-wrong"));
      });
    });
    $("#quiz-prev").addEventListener("click", () => {
      if (quizIdx > 0) { quizIdx--; renderQuiz(); }
    });
    $("#quiz-next").addEventListener("click", () => {
      quizIdx++;
      renderQuiz();
      if (quizIdx >= qs.length) playKey(D.QUIZ.doneKey);
    });
    syncVoiceUI();
  }

  function initQuiz() {
    $("#quiz-intro-copy").textContent = D.QUIZ.introText;
    const spk = $("#quiz-intro-spk");
    spk.dataset.voiceKey = D.QUIZ.introKey;
    spk.addEventListener("click", () => playKey(D.QUIZ.introKey));
    $("#quiz-intro-copy").addEventListener("click", () => playKey(D.QUIZ.introKey));
    renderQuiz();
  }

  // ================= 好奇星球主壳桥接 =================
  window.planet = {
    read() {
      if (playingKey) { stopAudio(); return true; }
      return playKey(currentAudioKey());
    },
    stop: stopAudio,
    voiceLabel() {
      return playingKey ? "停一下" : "听一听";
    },
    state() {
      const s = {
        page: currentTab,
        title: "海洋馆 · " + TAB_NAMES[currentTab],
        y: window.scrollY
      };
      if (currentTab === "dive") {
        s.depth = currentDepth;
        s.item = selectedItemId;
      } else if (currentTab === "tide") {
        s.deg = Math.round(moonDeg);
        s.current = currentOceanFlow;
      } else if (currentTab === "reef") {
        s.sym = selectedSymId;
      } else if (currentTab === "quiz") {
        s.qIdx = quizIdx;
      }
      return s;
    },
    open(s) {
      if (!s || typeof s !== "object") return;
      if (s.page) showTab(s.page);
      if (currentTab === "dive") {
        if (typeof s.depth === "number" && isFinite(s.depth)) setDepth(s.depth);
        if (s.item) {
          selectedItemId = s.item;
          renderCreatureDetail(getZoneByDepth(currentDepth));
        }
      } else if (currentTab === "tide") {
        if (typeof s.deg === "number" && isFinite(s.deg)) setMoonAngle(s.deg);
        if (s.current) setCurrentFlow(s.current);
      } else if (currentTab === "reef") {
        if (s.sym) selectSymbiosis(s.sym);
      } else if (currentTab === "quiz") {
        if (typeof s.qIdx === "number" && isFinite(s.qIdx) && s.qIdx >= 0 && s.qIdx <= D.QUIZ.questions.length) {
          quizIdx = s.qIdx;
          renderQuiz();
        }
      }
      const y = typeof s.y === "number" && isFinite(s.y) ? s.y : 0;
      requestAnimationFrame(() => window.scrollTo(0, y));
    }
  };

  // ================= 初始化 =================
  renderZonePills();
  setDepth(0);
  initTide();
  initReef();
  initQuiz();
})();
