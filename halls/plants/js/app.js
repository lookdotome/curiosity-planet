/* 植物馆主控制器：5大栏目、已有配音播放、绘本实验室与 window.planet 桥接 */
(function(){
  "use strict";

  const byId = id => document.getElementById(id);
  const IMG = window.__IMG || {};
  const CREDIT = window.__CREDIT || {};
  if(typeof PLANT_PHOTOS !== "undefined"){
    for(const [k, [meta, src]] of Object.entries(PLANT_PHOTOS)){
      IMG[k] = src;
      CREDIT[k] = meta;
    }
  }

  function imgOnly(key, alt){
    const src = IMG[key];
    return src ? '<img src="' + src + '" alt="' + (alt || key) + '" />' : '';
  }
  function imgTag(key, alt){
    if(!IMG[key]) return '<div class="photo"></div>';
    return '<button type="button" class="photo" data-photo="' + key + '" aria-label="放大查看' + alt + '">' + imgOnly(key, alt) + '</button>' +
      '<div class="photo-cap">' + (CREDIT[key]?.credit || "Wikimedia Commons") + '</div>';
  }

  /* ========== Gentle Audio Toast & Player (NO speechSynthesis) ========== */
  let toastTimer = null;
  function showToast(msg){
    const el = byId("audio-toast");
    if(!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  const clipAudio = new Audio();
  let currentBtn = null;

  function stopClip(){
    clipAudio.pause();
    clipAudio.currentTime = 0;
    if(currentBtn){ currentBtn.classList.remove("playing"); currentBtn = null; }
  }

  function playId(id, label, btn){
    Reader.stop();
    if(currentBtn === btn && !clipAudio.paused){ stopClip(); return; }
    stopClip();
    const url = "./audio/" + id + ".m4a";
    clipAudio.src = url;
    clipAudio.playbackRate = Reader.rate;
    if(btn){ btn.classList.add("playing"); currentBtn = btn; }
    clipAudio.onended = () => { if(currentBtn){ currentBtn.classList.remove("playing"); currentBtn = null; } };
    clipAudio.onerror = () => {
      if(currentBtn){ currentBtn.classList.remove("playing"); currentBtn = null; }
      showToast("语音加载失败，请稍后重试");
    };
    clipAudio.play().catch(() => {
      if(currentBtn){ currentBtn.classList.remove("playing"); currentBtn = null; }
      showToast("语音加载失败，请稍后重试");
    });
  }

  window.PLANTS_AUDIO = {
    playId,
    stop: stopClip,
    btn(id, label, _fallbackText){
      return '<button type="button" class="p1-speak-btn" data-clip="' + id + '">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>' +
        '<span>' + (label || "听讲解") + '</span></button>';
    }
  };

  /* Compatibility shim for preserved plant-lab.js */
  window.LIFE_P1 = {
    miniPlantSvg: window.miniPlantSvg || (() => ""),
    extraFlowerSVG: window.extraFlowerSVG || (() => ""),
    audio: {
      play(id, _txt, btn){ playId(id, "", btn); },
      stop: stopClip,
      btn: window.PLANTS_AUDIO.btn
    }
  };

  document.addEventListener("click", e => {
    const b = e.target.closest("button[data-clip]");
    if(b) playId(b.dataset.clip, "", b);
  });

  /* ========== Reader Bar (uses migrated VOICE_TRACKS .m4a) ========== */
  const tracks = typeof VOICE_TRACKS !== "undefined" ? VOICE_TRACKS : {};
  const Reader = {
    speaker: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
    audio: new Audio(),
    queue: [],
    idx: 0,
    rate: 1,
    auto: false,
    paused: false,
    activeEl: null,
    init(){
      const toggle = byId("read-toggle");
      const again = byId("read-again");
      const rateBtn = byId("read-rate");
      const autoBtn = byId("read-auto");
      const setToggle = state => {
        toggle.innerHTML = state === "playing"
          ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>暂停'
          : state === "paused"
          ? '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>继续'
          : '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>听本页';
      };
      this.setToggle = setToggle;
      setToggle("idle");

      this.audio.onended = () => {
        if(this.activeEl) this.activeEl.classList.remove("speaking");
        this.idx++;
        if(this.idx < this.queue.length) this.playCurrent();
        else { setToggle("idle"); byId("read-message").textContent = "听完啦，点任意卡片可再听"; }
      };
      this.audio.onerror = () => {
        setToggle("idle");
        showToast("语音加载失败，请稍后重试");
      };

      toggle.onclick = () => {
        if(!this.audio.paused){
          this.audio.pause();
          this.paused = true;
          setToggle("paused");
          byId("read-message").textContent = "已暂停";
        } else if(this.paused && this.audio.src){
          this.audio.play().catch(()=>{});
          this.paused = false;
          setToggle("playing");
          byId("read-message").textContent = "正在朗读...";
        } else {
          // 顶部「听一听」：朗读当前板块 / 子模式正在展示的内容所对应的已有配音
          const parts = currentSectionParts();
          if(parts.length) this.read(parts);
          else showToast(noAudioHint());
        }
      };
      again.onclick = () => {
        if(this.queue.length){ this.idx = 0; this.playCurrent(); }
      };
      rateBtn.onclick = () => {
        this.rate = this.rate === 1 ? 0.85 : 1;
        this.audio.playbackRate = this.rate;
        rateBtn.setAttribute("aria-pressed", String(this.rate < 1));
        rateBtn.querySelector("span").textContent = this.rate < 1 ? "正常速" : "慢一点";
      };
      autoBtn.onclick = () => {
        this.auto = !this.auto;
        autoBtn.setAttribute("aria-pressed", String(this.auto));
      };
    },
    read(parts){
      stopClip();
      this.stop();
      this.queue = parts.filter(p => p && p.text);
      this.idx = 0;
      if(!this.queue.length) return;
      this.playCurrent();
    },
    playCurrent(){
      const item = this.queue[this.idx];
      if(!item) return;
      const src = item.src || tracks[item.text];
      if(!src){
        // 这一句没有对应的配音文件：跳过，继续读下一句
        this.idx++;
        if(this.idx < this.queue.length) this.playCurrent();
        else this.setToggle("idle");
        return;
      }
      if(this.activeEl) this.activeEl.classList.remove("speaking");
      if(item.el){
        this.activeEl = item.el;
        item.el.classList.add("speaking");
        if(item.follow) item.el.scrollIntoView({ behavior:"smooth", block:"nearest" });
      }
      this.audio.src = src;
      this.audio.playbackRate = this.rate;
      this.paused = false;
      this.setToggle("playing");
      byId("read-message").textContent = "正在朗读：" + item.text.slice(0, 14) + "...";
      this.audio.play().catch(e => { if(e && e.name !== "AbortError"){ this.setToggle("idle"); showToast("语音加载失败，请稍后重试"); } });
    },
    stop(){
      this.audio.pause();
      this.paused = false;
      if(this.activeEl){ this.activeEl.classList.remove("speaking"); this.activeEl = null; }
      if(this.setToggle) this.setToggle("idle");
    }
  };

  /* ========== 顶部「听一听」：按当前板块挑选已有配音 ========== */
  const clipPart = (id, el) => ({ el: el || null, text: id, src: "./audio/" + id + ".m4a" });
  const normText = s => (s || "").replace(/[\s。，、！？「」“”：:（）()]/g, "");
  const normTracks = new Map(Object.keys(tracks).map(k => [normText(k), k]));
  function activeMode(switchId){
    const on = byId(switchId)?.querySelector("button[data-mode].on");
    return on ? on.dataset.mode : "";
  }
  function entryParts(scope){
    return [...(scope || document).querySelectorAll(".plant-entry")].map(el => ({
      el, follow: true, text: (el.querySelector("h4")?.textContent || "") + "。" + (el.querySelector("p")?.textContent || "")
    })).filter(p => tracks[p.text]);
  }
  function currentSectionParts(){
    const active = document.querySelector(".panel.active");
    const page = active ? active.id.slice(6) : "catalog";
    if(page === "catalog"){
      if(!byId("catalog-kinship-wrap")?.hidden){
        const blurb = document.querySelector("#kinship-exhibit .kinship-blurb");
        const key = blurb && normTracks.get(normText(blurb.textContent));
        if(key) return [{ el: blurb, text: key }];
        // 这组对比没有专门的对比配音时，朗读两种植物各自的介绍
        return [...document.querySelectorAll("#kinship-exhibit .kinship-box")].map(box => {
          const name = box.querySelector("h3")?.textContent || "", note = box.querySelector("p")?.textContent || "";
          const k = tracks[name + "。" + note] ? name + "。" + note : (tracks[note] ? note : "");
          return { el: box, text: k };
        }).filter(p => p.text);
      }
      const detail = byId("fam-detail");
      if(byId("fam-list")?.hidden) return entryParts(detail); // 搜索结果
      const fam = FAMILIES.find(f => f.id === activeFamId);
      if(fam && fam.audio) return [clipPart(fam.audio, detail?.querySelector(".fam-head"))];
      return entryParts(detail);
    }
    if(page === "factory"){
      const m = activeMode("factory-mode");
      if(m === "diary") return [clipPart("seed-diary", byId("factory-diary"))];
      if(m === "flower") return [clipPart("flower-pollen", byId("factory-flower"))];
      if(m === "photo") return [clipPart("p1-photo-intro", byId("plant-photo"))];
      if(m === "seed"){
        const b = byId("plant-seed")?.querySelector(".p1-speak-btn[data-clip]");
        return b ? [clipPart(b.dataset.clip, byId("plant-seed"))] : [];
      }
      return [];
    }
    if(page === "wonders"){
      const m = activeMode("wonders-mode");
      if(m === "carnivorous") return [clipPart("wonder-venus", byId("wonders-carnivorous"))];
      if(m === "defense") return [clipPart("wonder-mimosa", byId("wonders-defense"))];
      if(m === "fungi") return [clipPart("fungi-wood-wide-web", byId("wonders-fungi")), clipPart("fungi-safety", byId("wonders-fungi"))];
      return [];
    }
    if(page === "table"){
      // 餐桌上的植物：朗读页面标题、玩法说明，以及下方提示框当前显示的文字（与屏幕文字一致）
      const parts = [];
      const title = document.querySelector("#panel-table .section-title");
      const sub = document.querySelector("#panel-table .section-sub");
      for(const el of [title, sub]){
        const k = el && normTracks.get(normText(el.textContent));
        if(k) parts.push({ el, text: k });
      }
      const reveal = byId("table-reveal");
      const rk = reveal && normTracks.get(normText(reveal.textContent));
      if(rk) parts.push({ el: reveal, text: rk, follow: true });
      return parts;
    }
    if(page === "quiz"){
      const q = document.querySelector("#quiz-body .quiz-q");
      if(!q) return [];
      const key = normTracks.get(normText(q.textContent));
      if(!key) return [];
      const parts = [{ el: q, text: key }];
      document.querySelectorAll("#quiz-body .quiz-opt").forEach(o => {
        const k = normTracks.get(normText(o.textContent));
        if(k) parts.push({ el: o, text: k });
      });
      const why = document.querySelector("#quiz-fb .quiz-why");
      if(why){
        // 解析前面显示着「答对啦！」或「差一点点：」，先读这句，再读解析正文
        const raw = why.textContent.trim();
        const prefix = ["答对啦！", "差一点点："].find(p => raw.startsWith(p)) || "";
        if(prefix){
          const pk = normTracks.get(normText(prefix));
          if(pk) parts.push({ el: why, text: pk });
        }
        const k = normTracks.get(normText(prefix ? raw.slice(prefix.length) : raw));
        if(k) parts.push({ el: why, text: k });
      }
      return parts;
    }
    return [];
  }
  function noAudioHint(){
    return "语音加载失败，请稍后重试";
  }

  // 餐桌上的植物：点提示框里的文字，就播报提示框当前显示的那段话
  document.addEventListener("click", e => {
    const reveal = e.target.closest("#table-reveal");
    if(!reveal || e.target.closest("button")) return;
    const k = normTracks.get(normText(reveal.textContent));
    if(!k) return;
    if(reveal.classList.contains("speaking") && !Reader.audio.paused){ Reader.stop(); return; }
    Reader.read([{ el: reveal, text: k }]);
  });

  /* ========== Lightbox Photo Viewer ========== */
  function initViewer(){
    const dlg = byId("viewer");
    document.addEventListener("click", e => {
      const btn = e.target.closest("[data-photo]");
      if(!btn) return;
      const k = btn.dataset.photo;
      if(!IMG[k]) return;
      dlg.querySelector("img").src = IMG[k];
      dlg.querySelector("img").alt = btn.getAttribute("aria-label") || k;
      const c = CREDIT[k];
      dlg.querySelector("p").textContent = c ? ((c.credit || "") + (c.license ? " · " + c.license : "")) : "Wikimedia Commons";
      dlg.showModal();
    });
    dlg.addEventListener("click", e => { if(e.target === dlg) dlg.close(); });
  }

  /* ========== TAB 1: 植物图鉴 (分科图鉴 + 场景筛选 + 亲缘对比) ========== */
  const FAMILIES = window.PLANT_FAMILIES || [];
  const PLANT_BANK = window.PLANT_BANK || {};
  const SPECIES = window.PLANT_SPECIES || {};
  const COMPARE_BLURBS = window.PLANT_COMPARE_BLURBS || {};
  const RANKS = ["界","门","纲","目","科","属","种"];

  const allPlants = [];
  for(const f of FAMILIES){
    const arr = PLANT_BANK[f.id] || [];
    for(const item of arr){
      const [name, note, pic] = Array.isArray(item) ? item : [item.name, item.note, item.pic];
      allPlants.push({ name, note, pic, f });
    }
  }

  let currentScene = "all";
  let activeFamId = FAMILIES[0] ? FAMILIES[0].id : "";

  function renderPlants(plants, title){
    const index = byId("plant-index");
    if(!index) return;
    index.innerHTML = '<header><h3></h3><button type="button" id="listen-plants" ' + (plants.length ? '' : 'disabled') + '>连续听介绍</button></header>' +
      '<div class="plant-entries"></div><button type="button" class="back-family">回到顶部</button>';
    index.querySelector("h3").textContent = title + " · " + plants.length + " 条";
    const entries = index.querySelector(".plant-entries");
    if(!plants.length){
      entries.textContent = "没找到匹配的植物，试试更短的名字吧！";
      return;
    }
    const parts = plants.map(({ name, note, pic, f }) => {
      const el = document.createElement("article");
      el.className = "plant-entry";
      const thumb = pic && pic.startsWith("svg:")
        ? '<div class="plant-svg-thumb">' + window.LIFE_P1.miniPlantSvg(pic.slice(4)) + '</div>'
        : (pic && IMG[pic]
          ? '<button type="button" class="plant-thumb" data-photo="' + pic + '" aria-label="放大' + name + '">' + imgOnly(pic, name) +
            '<span class="expand"><svg width="14" height="14" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></span></button>'
          : '');
      el.innerHTML = '<div class="plant-name">' + thumb + '<h4>' + name + '</h4><small>' + f.cn + '</small>' +
        '<button type="button" class="listen-part" aria-label="听' + name + '的介绍">' + Reader.speaker + '</button></div>' +
        '<p>' + note + '</p>';
      entries.append(el);
      const part = { el, text: name + "。" + note };
      el.querySelector(".listen-part").onclick = el.querySelector("p").onclick = () => Reader.read([part]);
      return part;
    });
    byId("listen-plants").onclick = () => Reader.read(parts.map(p => ({ ...p, follow: true })));
    index.querySelector(".back-family").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderFamList(){
    const list = byId("fam-list");
    const visible = currentScene === "all" ? FAMILIES : FAMILIES.filter(f => (f.scenes || []).includes(currentScene));
    list.innerHTML = visible.map(f => {
      const count = (PLANT_BANK[f.id] || []).length;
      const tag = f.id === "fungi" ? '<span class="fam-tag">真菌界</span>' : '';
      return '<button type="button" class="fam-btn ' + (f.id === activeFamId ? 'on' : '') + '" data-id="' + f.id + '">' +
        '<span class="cn">' + f.cn + tag + '</span>' +
        '<span class="ln">' + f.ln + ' · ' + count + ' 种</span>' +
        '</button>';
    }).join("");
    list.querySelectorAll(".fam-btn").forEach(b => b.onclick = () => showFamily(b.dataset.id));
    if(!visible.some(f => f.id === activeFamId) && visible.length){
      showFamily(visible[0].id);
    }
  }

  function showFamily(id){
    const f = FAMILIES.find(x => x.id === id) || FAMILIES[0];
    if(!f) return;
    activeFamId = f.id;
    byId("plant-search").value = "";
    document.querySelector(".plant-layout").classList.remove("searching");
    byId("fam-list").hidden = false;
    byId("plant-count").textContent = FAMILIES.length + " 个类群 · " + allPlants.length + " 条植物与真菌介绍";
    document.querySelectorAll(".fam-btn").forEach(b => b.classList.toggle("on", b.dataset.id === f.id));

    const el = byId("fam-detail");
    const steps = (f.steps || []).map((s, i) => '<div class="step"><div class="n">' + (i + 1) + '</div><div class="t"><b>' + s[0] + '</b>　' + s[1] + '</div></div>').join("");
    const names = {
      oilseed:"油菜", broccoli:"西兰花", rose:"蔷薇属", apple_fruit:"苹果", sunflower:"向日葵", dandelion:"蒲公英",
      pea:"豌豆", wisteria:"紫藤", rice:"水稻", wheat:"小麦", lily:"百合", tulip:"郁金香",
      Lemon:"柠檬", Mandarin_orange:"橘子", Celery:"芹菜", Fennel:"茴香",
      Watermelon:"西瓜", Cucumber:"黄瓜", Tomato:"番茄", Potato:"土豆", Pine:"松树", Ginkgo:"银杏", Shiitake:"香菇", Yeast:"酵母菌"
    };
    const gal = f.svgGallery
      ? f.svgGallery.map(g => '<div class="svg-specimen-card"><h4>' + g.name + '</h4>' + window.LIFE_P1.miniPlantSvg(g.key) + '</div>').join("")
      : (f.imgs || []).map(k => '<div><h4>' + (names[k] || k) + '</h4>' + imgTag(k, names[k] || k) + '</div>').join("");
    const fungiNotice = f.id === "fungi"
      ? '<div class="fungi-banner">特别提醒：蘑菇和酵母菌属于「真菌界」，它们没有叶绿素、靠孢子繁殖，并不是植物哦！</div>'
      : '';
    const famSpk = f.audio ? window.PLANTS_AUDIO.btn(f.audio, "听本类群讲解") : '';
    const fSvg = window.flowerSVG ? window.flowerSVG(f.svg) : '';

    el.innerHTML =
      '<div>' +
        fungiNotice +
        '<div class="fam-head"><h3>' + f.cn + '</h3><div class="ln">' + f.ln + '</div>' + famSpk + '</div>' +
        '<button type="button" class="jump-plants">认识这组的 ' + (PLANT_BANK[f.id] || []).length + ' 种代表成员</button>' +
        fSvg +
        '<div class="steps">' + steps + '</div>' +
        '<div class="relatives">' + f.relatives + '</div>' +
      '</div>' +
      '<div><div class="gallery">' + gal + '</div></div>' +
      '<section class="plant-index" id="plant-index"></section>';

    renderPlants(allPlants.filter(p => p.f.id === f.id), f.cn + "代表成员");
    el.querySelector(".jump-plants").onclick = () => byId("plant-index").scrollIntoView({ behavior:"smooth" });
  }

  function initKinship(){
    const selA = byId("cmp-a");
    const selB = byId("cmp-b");
    const keys = Object.keys(SPECIES);
    const opts = keys.map(k => '<option value="' + k + '">' + SPECIES[k].name + '（' + SPECIES[k].taxa[4] + '）</option>').join("");
    selA.innerHTML = opts;
    selB.innerHTML = opts;
    selA.value = "apple";
    selB.value = "strawberry";

    function renderCompare(){
      const aKey = selA.value, bKey = selB.value;
      const A = SPECIES[aKey], B = SPECIES[bKey];
      if(!A || !B) return;
      const pairKey = [aKey, bKey].sort().join("|");
      const pairKeyRev = aKey + "|" + bKey;
      const blurb = COMPARE_BLURBS[pairKey] || COMPARE_BLURBS[pairKeyRev] ||
        (A.taxa[4] === B.taxa[4]
          ? A.name + "和" + B.name + "同属「" + A.taxa[4] + "」，它们是非常亲近的植物家族亲戚！"
          : A.name + "属于" + A.taxa[4] + "，" + B.name + "属于" + B.taxa[4] + "，观察下表看看它们从哪一级阶梯开始分家！");

      byId("kinship-exhibit").innerHTML =
        '<div class="kinship-grid">' +
          '<div class="kinship-box">' + imgTag(A.img, A.name) + '<div><h3>' + A.name + '</h3><div class="sc">' + A.sc + '</div><p>' + A.note + '</p></div></div>' +
          '<div class="kinship-box">' + imgTag(B.img, B.name) + '<div><h3>' + B.name + '</h3><div class="sc">' + B.sc + '</div><p>' + B.note + '</p></div></div>' +
        '</div>' +
        '<div class="kinship-blurb">' + blurb + '</div>';

      byId("ladder").innerHTML = RANKS.map((rk, i) => {
        const same = A.taxa[i] === B.taxa[i];
        return '<div class="ladder-row ' + (same ? 'same' : 'diff') + '">' +
          '<div class="rk">' + rk + '</div>' +
          '<div class="val">' + A.taxa[i] + '</div>' +
          '<div class="val">' + B.taxa[i] + '</div>' +
        '</div>';
      }).join("");
    }

    selA.onchange = selB.onchange = renderCompare;
    byId("pair-shortcuts").onclick = e => {
      const btn = e.target.closest("button[data-pair]");
      if(!btn) return;
      const [a, b] = btn.dataset.pair.split("|");
      if(SPECIES[a] && SPECIES[b]){
        selA.value = a; selB.value = b;
        renderCompare();
      }
    };
    renderCompare();
  }

  function initCatalog(){
    renderFamList();
    showFamily(activeFamId);
    initKinship();

    byId("scene-pills").onclick = e => {
      const btn = e.target.closest("button[data-scene]");
      if(!btn) return;
      currentScene = btn.dataset.scene;
      document.querySelectorAll(".scene-pill").forEach(b => b.classList.toggle("on", b === btn));
      renderFamList();
    };

    byId("plant-search").oninput = e => {
      const term = e.target.value.trim().replace("伞形花科", "伞形科").replace("桔子", "橘子");
      if(!term){ showFamily(activeFamId); return; }
      const matches = allPlants.filter(p => [p.name, p.note, p.f.cn].some(s => s && s.includes(term)))
        .sort((a, b) => Number(b.name.includes(term)) - Number(a.name.includes(term)));
      byId("fam-list").hidden = true;
      document.querySelector(".plant-layout").classList.add("searching");
      byId("fam-detail").innerHTML = '<section class="plant-index" id="plant-index"></section>';
      byId("plant-count").textContent = "找到 " + matches.length + " 条介绍";
      renderPlants(matches, "搜索结果");
    };

    byId("catalog-mode").onclick = e => {
      const btn = e.target.closest("button[data-mode]");
      if(!btn) return;
      const m = btn.dataset.mode;
      for(const b of byId("catalog-mode").children){
        const on = b === btn;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", String(on));
      }
      byId("catalog-families-wrap").hidden = m !== "families";
      byId("scene-pills").hidden = m !== "families";
      byId("catalog-kinship-wrap").hidden = m !== "kinship";
    };
  }

  /* ========== TAB 2: 植物小工厂 ========== */
  function initFactory(){
    const pm = byId("factory-mode");
    const panels = {
      diary: byId("factory-diary"),
      flower: byId("factory-flower"),
      photo: byId("plant-photo"),
      seed: byId("plant-seed")
    };
    function openMode(m){
      for(const b of pm.children){
        const on = b.dataset.mode === m;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", String(on));
      }
      for(const [k, el] of Object.entries(panels)) el.hidden = k !== m;
      if(m === "diary") window.PLANT_INTERACTIVE.initSeedDiary(panels.diary);
      if(m === "flower") window.PLANT_INTERACTIVE.initFlowerTheater(panels.flower);
      if(m === "photo" && window.initPhotosynthesis) window.initPhotosynthesis();
      if(m === "seed" && window.initSeedTravel) window.initSeedTravel();
    }
    pm.onclick = e => {
      const b = e.target.closest("button[data-mode]");
      if(b) openMode(b.dataset.mode);
    };
    openMode("diary");
  }

  /* ========== TAB 3: 奇妙植物园 ========== */
  function initWondersTab(){
    const wm = byId("wonders-mode");
    const roots = {
      carnivorous: byId("wonders-carnivorous"),
      defense: byId("wonders-defense"),
      fungi: byId("wonders-fungi")
    };
    window.PLANT_INTERACTIVE.initWonders(roots);
    wm.onclick = e => {
      const b = e.target.closest("button[data-mode]");
      if(!b) return;
      const m = b.dataset.mode;
      for(const btn of wm.children){
        const on = btn === b;
        btn.classList.toggle("on", on);
        btn.setAttribute("aria-pressed", String(on));
      }
      for(const [k, el] of Object.entries(roots)) el.hidden = k !== m;
    };
  }

  /* ========== TAB 5: 植物小博士问答 ========== */
  function initQuiz(){
    const ALL_Q = window.PLANT_QUIZ || [];
    let filter = "all";
    let round = [];
    let idx = 0;
    let score = 0;
    let wrong = [];
    let reviewMode = false;

    const BADGES = [
      { need: 3, name: "发芽小能手" },
      { need: 8, name: "花园观察员" },
      { need: 15, name: "森林探索家" },
      { need: 22, name: "植物小博士" }
    ];

    function getPool(){
      return filter === "all" ? ALL_Q : ALL_Q.filter(q => q.f === filter);
    }

    function renderBadges(){
      byId("score-num").textContent = String(score);
      byId("score-total").textContent = String(ALL_Q.length);
      byId("badges").innerHTML = BADGES.map(b =>
        '<span class="badge ' + (score >= b.need ? 'got' : '') + '">' + b.name + '（' + b.need + '题）</span>'
      ).join("");
      byId("review").hidden = wrong.length === 0;
    }

    function startRound(list){
      round = (list || getPool()).slice();
      idx = 0;
      renderQ();
      renderBadges();
    }

    function renderQ(){
      const body = byId("quiz-body");
      if(idx >= round.length){
        body.innerHTML = '<h3 class="quiz-q">本轮挑战完成！</h3>' +
          '<p class="section-sub">你已经累计答对 <strong>' + score + '</strong> 题，继续探索植物馆的更多秘密吧！</p>' +
          '<button type="button" class="quiz-next" id="quiz-again">再来一轮</button>';
        body.querySelector("#quiz-again").onclick = () => { reviewMode = false; startRound(); };
        byId("progress").textContent = "本轮已完成 " + round.length + " / " + round.length + " 题";
        return;
      }
      const q = round[idx];
      byId("progress").textContent = (reviewMode ? "错题回看 · " : "") + "第 " + (idx + 1) + " / " + round.length + " 题";
      const pic = q.art
        ? '<img class="quiz-pic" src="' + q.art + '" alt="题目配图">'
        : (q.img && IMG[q.img] ? '<img class="quiz-pic" src="' + IMG[q.img] + '" alt="题目配图">' : '');

      body.innerHTML =
        '<h3 class="quiz-q">' + q.q + '</h3>' +
        pic +
        '<div class="quiz-opts">' +
          q.options.map((opt, i) => '<button type="button" class="quiz-opt" data-i="' + i + '">' + opt + '</button>').join("") +
        '</div>' +
        '<div id="quiz-fb"></div>';

      body.querySelectorAll(".quiz-opt").forEach(btn => {
        btn.onclick = () => {
          const chosen = Number(btn.dataset.i);
          body.querySelectorAll(".quiz-opt").forEach((b, i) => {
            b.disabled = true;
            if(i === q.answer) b.classList.add("right");
            else if(i === chosen) b.classList.add("wrong");
          });
          const ok = chosen === q.answer;
          if(ok) score++;
          else if(!wrong.includes(q)) wrong.push(q);
          renderBadges();
          byId("quiz-fb").innerHTML =
            '<div class="quiz-why"><strong>' + (ok ? '答对啦！' : '差一点点：') + '</strong> ' + q.why + '</div>' +
            '<button type="button" class="quiz-next" id="q-next">' + (idx + 1 < round.length ? '下一题' : '查看成绩') + '</button>';
          byId("q-next").onclick = () => { idx++; renderQ(); };
        };
      });
    }

    byId("quiz-filters").onclick = e => {
      const b = e.target.closest("button[data-f]");
      if(!b) return;
      filter = b.dataset.f;
      reviewMode = false;
      byId("quiz-filters").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      startRound();
    };
    byId("review").onclick = () => { if(wrong.length){ reviewMode = true; startRound(wrong); } };
    byId("restart").onclick = () => { score = 0; wrong = []; reviewMode = false; startRound(); };
    startRound();
  }

  /* ========== Main Tabs Navigation & window.planet Bridge ========== */
  const TAB_IDS = ["catalog", "factory", "wonders", "table", "quiz"];
  function switchTab(id){
    if(!TAB_IDS.includes(id)) id = "catalog";
    TAB_IDS.forEach(t => {
      const tab = byId("tab-" + t);
      const panel = byId("panel-" + t);
      const on = t === id;
      if(tab) tab.setAttribute("aria-selected", String(on));
      if(panel) panel.classList.toggle("active", on);
    });
    if(id === "table") window.PLANT_INTERACTIVE.initTableParts(byId("table-parts-root"));
  }

  function initTabs(){
    TAB_IDS.forEach(id => {
      const tab = byId("tab-" + id);
      if(tab) tab.onclick = () => switchTab(id);
    });
  }

  window.planet = {
    voiceLabel(){
      const text = (byId("read-toggle")?.textContent || "");
      return text.includes("暂停") ? "停一下" : text.includes("继续") ? "继续听" : "听一听";
    },
    read(){ byId("read-toggle")?.click(); return true; },
    stop(){ stopClip(); Reader.stop(); },
    state(){
      const active = document.querySelector(".panel.active");
      const page = active ? active.id.slice(6) : "catalog";
      const tab = byId("tab-" + page);
      return { page, title: tab ? tab.textContent.trim() : "植物馆", family: activeFamId, y: window.scrollY };
    },
    open(s){
      if(!s) return;
      if(s.page) switchTab(s.page);
      if(s.family) showFamily(s.family);
      if(typeof s.y === "number") window.scrollTo(0, s.y);
    }
  };

  /* Boot */
  Reader.init();
  initViewer();
  initTabs();
  initCatalog();
  initFactory();
  initWondersTab();
  initQuiz();
})();
