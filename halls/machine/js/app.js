/* 机械馆主控制器：五大互动栏目、豆包 3.0 语音播放与 window.planet 协议 */
(function () {
  "use strict";

  const D = window.MACHINE_DATA;
  const SVGS = window.MACHINE_VEHICLE_SVGS || {};
  const byId = (id) => document.getElementById(id);
  const SVG_NS = "http://www.w3.org/2000/svg";

  const SPK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10H4z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>';
  const QUIZ_IMAGES = {
    q1: "./images/simple/lever.webp",
    q2: "./images/simple/ramp.webp",
    q3: "./images/gears/clockwork.webp",
    q4: "./images/gears/clockwork.webp",
    q5: "./images/simple/pulley.webp",
    q6: "./images/vehicles/train.webp",
    q7: "./images/vehicles/submarine.webp",
    q8: "./images/bridges/truss.webp"
  };

  /* ========== Toast & Audio Engine (NO speechSynthesis) ========== */
  let toastTimer = null;
  function showToast(msg) {
    const el = byId("audio-toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  const RATES = [1, 0.85, 1.2];
  let rateIdx = 0;

  const AudioEngine = {
    audio: new Audio(),
    queue: [],
    idx: 0,
    paused: false,
    playing: false,
    activeBtn: null,
    token: 0,

    init() {
      const toggle = byId("read-toggle");
      const stopBtn = byId("read-stop");
      const rateBtn = byId("read-rate");

      this.audio.onended = () => {
        this.idx++;
        if (this.idx < this.queue.length) {
          this.playCurrent();
        } else {
          this.clearState("听完啦，点任意按钮可再听");
        }
      };

      this.audio.onerror = () => {
        if (!this.audio.getAttribute("src")) return;
        this.clearState("点任意「听讲解」或实验结论，听团子姐姐讲原理");
        showToast("语音加载失败，请稍后重试");
      };

      toggle.onclick = () => {
        if (this.playing && !this.audio.paused) {
          this.audio.pause();
          this.paused = true;
          this.playing = false;
          this.syncUI("已暂停");
        } else if (this.paused && this.audio.src) {
          this.audio.play().then(() => {
            this.paused = false;
            this.playing = true;
            this.syncUI("正在朗读...");
          }).catch(() => showToast("语音加载失败，请稍后重试"));
        } else {
          const ids = getCurrentPageClips();
          if (ids.length) this.playQueue(ids, null);
        }
      };

      stopBtn.onclick = () => this.stop();

      rateBtn.onclick = () => {
        rateIdx = (rateIdx + 1) % RATES.length;
        const r = RATES[rateIdx];
        this.audio.playbackRate = r;
        rateBtn.textContent = r + "× 语速";
      };

      document.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-clip]");
        if (!btn) return;
        const id = btn.dataset.clip;
        if (!id) return;
        if (this.activeBtn === btn && this.playing) {
          this.stop();
          return;
        }
        this.playQueue([id], btn);
      });
    },

    playQueue(ids, btn) {
      this.stop();
      if (!ids || !ids.length) return;
      this.queue = ids.slice();
      this.idx = 0;
      this.activeBtn = btn || null;
      if (this.activeBtn) this.activeBtn.classList.add("playing");
      this.playCurrent();
    },

    playCurrent() {
      const id = this.queue[this.idx];
      if (!id) {
        this.clearState("听完啦，点任意按钮可再听");
        return;
      }
      const myToken = ++this.token;
      this.playing = true;
      this.paused = false;
      this.syncUI("正在朗读...");
      this.audio.src = "./audio/" + id + ".m4a";
      this.audio.playbackRate = RATES[rateIdx];
      const p = this.audio.play();
      if (p && typeof p.catch === "function") {
        p.catch((err) => {
          if (myToken !== this.token) return;
          if (err && err.name === "AbortError") return;
          this.clearState("点任意「听讲解」或实验结论，听团子姐姐讲原理");
          showToast("语音加载失败，请稍后重试");
        });
      }
    },

    stop() {
      this.token++;
      this.audio.pause();
      try { this.audio.currentTime = 0; } catch (_) {}
      this.clearState("点任意「听讲解」或实验结论，听团子姐姐讲原理");
    },

    clearState(msg) {
      this.queue = [];
      this.idx = 0;
      this.playing = false;
      this.paused = false;
      if (this.activeBtn) {
        this.activeBtn.classList.remove("playing");
        this.activeBtn = null;
      }
      this.syncUI(msg);
    },

    syncUI(msg) {
      const toggle = byId("read-toggle");
      const stopBtn = byId("read-stop");
      const msgEl = byId("read-message");
      if (toggle) {
        const label = toggle.querySelector(".read-label");
        const text = this.playing ? "暂停" : this.paused ? "继续" : "听讲解";
        if (label) label.textContent = text;
        else toggle.textContent = text;
        toggle.classList.toggle("playing", this.playing);
      }
      if (stopBtn) stopBtn.hidden = !(this.playing || this.paused);
      if (msgEl && msg) msgEl.textContent = msg;
    },
  };

  /* ========== TAB 1: 简单机械工坊 ========== */
  let currentSimpleExp = "lever";
  let leverFulcrum = 2; // 1..5
  let leverWeights = 2; // 1..6
  let leverClipId = D.lever.intro.id;

  let pulleyMode = "fixed";
  let pulleyPull = 0; // 0..100
  let pulleyAnim = null;

  let rampSlope = "gentle";
  let rampPush = 0; // 0..100
  let rampAnim = null;

  function renderLever() {
    const svg = byId("lever-svg");
    const fulcrumXs = [225, 295, 380, 465, 535];
    const fx = fulcrumXs[leverFulcrum - 1];
    const rockX = 160;
    const weightX = 600;
    const rockMass = 4;
    const leftArm = fx - rockX;
    const rightArm = weightX - fx;
    const ratio = (rightArm / leftArm).toFixed(1);
    const leftTorque = rockMass * leftArm;
    const rightTorque = leverWeights * rightArm;
    const diff = rightTorque - leftTorque;
    const deg = Math.max(-16, Math.min(16, diff / 95));
    const lifted = diff > 15;
    const balanced = Math.abs(diff) <= 15;

    const fulcrumNames = ["最靠近石头（最省力）", "靠近石头（省力）", "正中间（等臂）", "靠近砝码（费力）", "最靠近砝码（最费力）"];
    byId("lever-fulcrum-label").textContent = fulcrumNames[leverFulcrum - 1];
    byId("lever-weight-label").textContent = leverWeights + " 个砝码";
    byId("lever-ratio-badge").textContent = "省力倍数 " + ratio + "×";
    byId("lever-minus").disabled = leverWeights <= 1;
    byId("lever-plus").disabled = leverWeights >= 6;

    let item;
    if (lifted) {
      item = leverFulcrum <= 2 ? D.lever.lifted_easy : leverFulcrum === 3 ? D.lever.lifted_equal : D.lever.lifted_hard;
    } else if (balanced) {
      item = D.lever.balanced;
    } else {
      item = D.lever.not_yet;
    }
    leverClipId = item.id;
    byId("lever-text").textContent = item.text;
    byId("lever-speak").dataset.clip = item.id;
    const dot = byId("lever-dot");
    dot.className = "status-dot " + (lifted ? "good" : balanced ? "" : "warn");

    const beamY = 212;
    let weightsSvg = "";
    for (let i = 0; i < leverWeights; i++) {
      const wy = beamY - 22 - i * 19;
      weightsSvg +=
        '<rect x="' + (weightX - 24) + '" y="' + wy + '" width="48" height="17" rx="5" fill="#f59d31" stroke="#5c2b0e" stroke-width="2"/>' +
        '<text x="' + weightX + '" y="' + (wy + 13) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#5c2b0e">1</text>';
    }

    const sparkle = lifted
      ? '<g fill="#2ea87e"><text x="155" y="95" font-size="22" font-weight="800">撬起来啦！</text></g>'
      : "";

    svg.innerHTML =
      '<rect x="0" y="278" width="760" height="62" fill="#f5e3d0" opacity="0.18"/>' +
      '<line x1="0" y1="278" x2="760" y2="278" stroke="#d8b899" stroke-width="3" opacity="0.55"/>' +
      // Fulcrum triangle
      '<polygon points="' + fx + ',220 ' + (fx - 34) + ',278 ' + (fx + 34) + ',278" fill="#2b547e" stroke="#1b3957" stroke-width="3"/>' +
      '<circle cx="' + fx + '" cy="220" r="7" fill="#ffb47d" stroke="#5c2b0e" stroke-width="2"/>' +
      '<text x="' + fx + '" y="305" text-anchor="middle" font-size="14" font-weight="700" fill="#2b547e">支点</text>' +
      // Tilting group around (fx, beamY)
      '<g transform="rotate(' + deg.toFixed(2) + ' ' + fx + ' ' + beamY + ')">' +
        '<rect x="115" y="' + (beamY - 8) + '" width="530" height="16" rx="8" fill="#d98a4e" stroke="#5c2b0e" stroke-width="2.5"/>' +
        // Big rock on left
        '<path d="M122,' + (beamY - 8) + ' C116,' + (beamY - 58) + ' 146,' + (beamY - 76) + ' 176,' + (beamY - 70) +
          ' C206,' + (beamY - 64) + ' 212,' + (beamY - 32) + ' 204,' + (beamY - 8) + ' Z" fill="#8b9aa8" stroke="#475461" stroke-width="2.5"/>' +
        '<text x="163" y="' + (beamY - 30) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">大石头 4</text>' +
        weightsSvg +
      '</g>' +
      // Arm length guides
      '<line x1="' + rockX + '" y1="322" x2="' + fx + '" y2="322" stroke="#e85d4a" stroke-width="3"/>' +
      '<line x1="' + fx + '" y1="322" x2="' + weightX + '" y2="322" stroke="#2ea87e" stroke-width="3"/>' +
      '<text x="' + ((rockX + fx) / 2) + '" y="317" text-anchor="middle" font-size="12" font-weight="700" fill="#e85d4a">重臂</text>' +
      '<text x="' + ((fx + weightX) / 2) + '" y="317" text-anchor="middle" font-size="12" font-weight="700" fill="#2ea87e">力臂</text>' +
      sparkle;
  }

  function renderPulley() {
    const svg = byId("pulley-svg");
    const m = D.pulley[pulleyMode];
    const p = pulleyPull / 100; // 0..1
    const rise = p * 125; // box rises up to 125px
    const rot = p * 360 * (pulleyMode === "fixed" ? 1 : pulleyMode === "movable" ? 2 : 3);
    const boxY = 258 - rise;

    byId("pulley-pull-label").textContent = "拉绳 " + pulleyPull + "%";
    byId("pulley-force-text").textContent = m.forceLabel;
    byId("pulley-rope-text").textContent = m.ropeLabel;
    const fBar = byId("pulley-force-bar");
    fBar.style.width = m.forcePct + "%";
    fBar.className = "meter-fill " + (m.forcePct >= 90 ? "warn" : "");
    byId("pulley-rope-bar").style.width = (pulleyMode === "fixed" ? 34 : pulleyMode === "movable" ? 67 : 100) + "%";
    byId("pulley-text").textContent = m.text;
    byId("pulley-speak").dataset.clip = m.id;

    const wheel = (cx, cy, r, angle, color) =>
      '<g transform="translate(' + cx + ',' + cy + ') rotate(' + angle.toFixed(1) + ')">' +
        '<circle r="' + r + '" fill="' + color + '" stroke="#5c2b0e" stroke-width="3"/>' +
        '<circle r="' + (r * 0.42).toFixed(1) + '" fill="#fffaf5" stroke="#5c2b0e" stroke-width="2"/>' +
        '<line x1="-' + r + '" y1="0" x2="' + r + '" y2="0" stroke="#5c2b0e" stroke-width="2"/>' +
        '<line x1="0" y1="-' + r + '" x2="0" y2="' + r + '" stroke="#5c2b0e" stroke-width="2"/>' +
      '</g>';

    let mechSvg = "";
    if (pulleyMode === "fixed") {
      const handY = 120 + p * 125;
      mechSvg =
        // Rope
        '<path d="M295,' + boxY + ' L295,86 A26,26 0 0 1 347,86 L347,' + handY + '" fill="none" stroke="#8b542f" stroke-width="5" stroke-linecap="round"/>' +
        wheel(321, 86, 26, rot, "#f59d31") +
        '<rect x="315" y="42" width="12" height="44" fill="#2b547e"/>' +
        // Cargo box
        '<rect x="263" y="' + boxY + '" width="64" height="52" rx="10" fill="#ffb47d" stroke="#5c2b0e" stroke-width="3"/>' +
        '<text x="295" y="' + (boxY + 32) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#5c2b0e">重物</text>' +
        // Pull handle
        '<circle cx="347" cy="' + handY + '" r="14" fill="#e85d4a" stroke="#5c2b0e" stroke-width="2.5"/>' +
        '<text x="372" y="' + (handY + 5) + '" font-size="14" font-weight="700" fill="#e85d4a">↓ 向下拉（100% 力）</text>';
    } else if (pulleyMode === "movable") {
      const wheelY = boxY - 34;
      const handY = Math.max(66, 200 - p * 125);
      mechSvg =
        '<path d="M295,46 L295,' + wheelY + ' A26,26 0 0 0 347,' + wheelY + ' L347,' + handY + '" fill="none" stroke="#8b542f" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="295" cy="46" r="6" fill="#2b547e"/>' +
        wheel(321, wheelY, 26, -rot, "#3b82c4") +
        '<line x1="321" y1="' + wheelY + '" x2="321" y2="' + boxY + '" stroke="#2b547e" stroke-width="5"/>' +
        '<rect x="289" y="' + boxY + '" width="64" height="52" rx="10" fill="#ffb47d" stroke="#5c2b0e" stroke-width="3"/>' +
        '<text x="321" y="' + (boxY + 32) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#5c2b0e">重物</text>' +
        '<circle cx="347" cy="' + handY + '" r="14" fill="#2ea87e" stroke="#5c2b0e" stroke-width="2.5"/>' +
        '<text x="372" y="' + (handY + 5) + '" font-size="14" font-weight="700" fill="#2ea87e">↑ 向上拉（省一半力）</text>';
    } else {
      const wheelY = boxY - 34;
      const handY = 105 + p * 140;
      mechSvg =
        '<path d="M275,46 L275,' + wheelY + ' A24,24 0 0 0 323,' + wheelY + ' L323,88 A24,24 0 0 1 371,88 L371,' + handY + '" fill="none" stroke="#8b542f" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="341" y="42" width="12" height="46" fill="#2b547e"/>' +
        wheel(347, 88, 24, rot, "#f59d31") +
        wheel(299, wheelY, 24, -rot, "#34a88e") +
        '<line x1="299" y1="' + wheelY + '" x2="299" y2="' + boxY + '" stroke="#2b547e" stroke-width="5"/>' +
        '<rect x="267" y="' + boxY + '" width="64" height="52" rx="10" fill="#ffb47d" stroke="#5c2b0e" stroke-width="3"/>' +
        '<text x="299" y="' + (boxY + 32) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#5c2b0e">重物</text>' +
        '<circle cx="371" cy="' + handY + '" r="14" fill="#2ea87e" stroke="#5c2b0e" stroke-width="2.5"/>' +
        '<text x="396" y="' + (handY + 5) + '" font-size="14" font-weight="700" fill="#2ea87e">↓ 向下拉（最省力！）</text>';
    }

    svg.innerHTML =
      '<rect x="0" y="310" width="760" height="40" fill="#f5e3d0" opacity="0.16"/>' +
      '<line x1="0" y1="310" x2="760" y2="310" stroke="#d8b899" stroke-width="3" opacity="0.5"/>' +
      // Gantry frame
      '<rect x="190" y="28" width="380" height="18" rx="8" fill="#2b547e"/>' +
      '<rect x="204" y="42" width="16" height="268" fill="#4f7499"/>' +
      '<rect x="540" y="42" width="16" height="268" fill="#4f7499"/>' +
      mechSvg;
  }

  function renderRamp() {
    const svg = byId("ramp-svg");
    const r = D.ramp[rampSlope];
    const p = rampPush / 100;
    const topX = 560, topY = 130, groundY = 285;
    const baseLen = rampSlope === "gentle" ? 450 : rampSlope === "medium" ? 290 : 185;
    const startX = topX - baseLen;
    const angleDeg = -Math.atan2(groundY - topY, baseLen) * 180 / Math.PI;
    const cx = startX + (topX - startX) * p;
    const cy = groundY - (groundY - topY) * p;

    byId("ramp-push-label").textContent = rampPush >= 98 ? "到达坡顶啦！" : "上坡进度 " + rampPush + "%";
    byId("ramp-force-text").textContent = r.forceLabel;
    byId("ramp-len-text").textContent = r.lenLabel;
    const fBar = byId("ramp-force-bar");
    fBar.style.width = r.forcePct + "%";
    fBar.className = "meter-fill " + (r.forcePct >= 80 ? "warn" : "");
    byId("ramp-len-bar").style.width = r.lenPct + "%";
    byId("ramp-text").textContent = r.text;
    byId("ramp-speak").dataset.clip = r.id;

    const arrowColor = r.forcePct >= 80 ? "#e85d4a" : "#2ea87e";

    svg.innerHTML =
      '<rect x="0" y="' + groundY + '" width="760" height="55" fill="#f5e3d0" opacity="0.16"/>' +
      '<line x1="0" y1="' + groundY + '" x2="760" y2="' + groundY + '" stroke="#d8b899" stroke-width="3" opacity="0.5"/>' +
      // High platform on right
      '<rect x="' + topX + '" y="' + topY + '" width="170" height="' + (groundY - topY) + '" rx="6" fill="#2b547e" stroke="#1b3957" stroke-width="2.5"/>' +
      '<text x="' + (topX + 85) + '" y="' + (topY + 85) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">货车平台</text>' +
      // Ramp triangle
      '<polygon points="' + startX + ',' + groundY + ' ' + topX + ',' + groundY + ' ' + topX + ',' + topY + '" fill="#ffdfb8" stroke="#5c2b0e" stroke-width="3"/>' +
      '<text x="' + ((startX + topX) / 2 + 15) + '" y="' + (groundY - 22) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#5c2b0e">' + r.name + ' · 坡度 ' + r.angle + '°</text>' +
      // Moving crate
      '<g transform="translate(' + cx.toFixed(1) + ',' + cy.toFixed(1) + ') rotate(' + angleDeg.toFixed(2) + ')">' +
        '<rect x="-26" y="-44" width="52" height="44" rx="8" fill="#f59d31" stroke="#5c2b0e" stroke-width="3"/>' +
        '<line x1="-26" y1="-22" x2="26" y2="-22" stroke="#5c2b0e" stroke-width="2"/>' +
        '<text x="0" y="-27" text-anchor="middle" font-size="12" font-weight="800" fill="#5c2b0e">木箱</text>' +
        '<path d="M-58,-22 L-30,-22" stroke="' + arrowColor + '" stroke-width="5" stroke-linecap="round"/>' +
        '<polygon points="-28,-22 -38,-28 -38,-16" fill="' + arrowColor + '"/>' +
      '</g>';
  }

  function initSimple() {
    byId("simple-intro-text").textContent = D.intros.simple.text;

    byId("simple-subtabs").onclick = (e) => {
      const btn = e.target.closest(".subtab");
      if (!btn) return;
      currentSimpleExp = btn.dataset.exp;
      byId("simple-subtabs").querySelectorAll(".subtab").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", String(on));
      });
      ["lever", "pulley", "ramp"].forEach((k) => {
        byId("exp-" + k).classList.toggle("active", k === currentSimpleExp);
      });
    };

    // Lever controls
    byId("lever-fulcrum").oninput = (e) => {
      leverFulcrum = Number(e.target.value);
      renderLever();
    };
    byId("lever-minus").onclick = () => {
      if (leverWeights > 1) { leverWeights--; renderLever(); }
    };
    byId("lever-plus").onclick = () => {
      if (leverWeights < 6) { leverWeights++; renderLever(); }
    };

    // Pulley controls
    byId("pulley-modes").onclick = (e) => {
      const b = e.target.closest(".pill");
      if (!b) return;
      pulleyMode = b.dataset.mode;
      byId("pulley-modes").querySelectorAll(".pill").forEach((x) => x.classList.toggle("active", x === b));
      renderPulley();
    };
    byId("pulley-pull").oninput = (e) => {
      cancelAnimationFrame(pulleyAnim);
      pulleyPull = Number(e.target.value);
      renderPulley();
    };
    byId("pulley-auto").onclick = () => {
      cancelAnimationFrame(pulleyAnim);
      const step = () => {
        pulleyPull = Math.min(100, pulleyPull + 2.5);
        byId("pulley-pull").value = String(Math.round(pulleyPull));
        renderPulley();
        if (pulleyPull < 100) pulleyAnim = requestAnimationFrame(step);
      };
      if (pulleyPull >= 100) pulleyPull = 0;
      pulleyAnim = requestAnimationFrame(step);
    };
    byId("pulley-reset").onclick = () => {
      cancelAnimationFrame(pulleyAnim);
      pulleyPull = 0;
      byId("pulley-pull").value = "0";
      renderPulley();
    };

    // Ramp controls
    byId("ramp-modes").onclick = (e) => {
      const b = e.target.closest(".pill");
      if (!b) return;
      rampSlope = b.dataset.slope;
      byId("ramp-modes").querySelectorAll(".pill").forEach((x) => x.classList.toggle("active", x === b));
      renderRamp();
    };
    byId("ramp-push").oninput = (e) => {
      cancelAnimationFrame(rampAnim);
      rampPush = Number(e.target.value);
      renderRamp();
    };
    byId("ramp-auto").onclick = () => {
      cancelAnimationFrame(rampAnim);
      const step = () => {
        rampPush = Math.min(100, rampPush + 2.5);
        byId("ramp-push").value = String(Math.round(rampPush));
        renderRamp();
        if (rampPush < 100) rampAnim = requestAnimationFrame(step);
      };
      if (rampPush >= 100) rampPush = 0;
      rampAnim = requestAnimationFrame(step);
    };
    byId("ramp-reset").onclick = () => {
      cancelAnimationFrame(rampAnim);
      rampPush = 0;
      byId("ramp-push").value = "0";
      renderRamp();
    };

    renderLever();
    renderPulley();
    renderRamp();
  }

  /* ========== TAB 2: 齿轮实验室 ========== */
  let gearTeeth = [18, 9];
  let activeGearPreset = "fast";
  let gearAngle = 0; // degrees of gear 0
  let gearAuto = false;
  let gearRaf = null;
  let gearClipId = "gear_fast";

  const GEAR_COLORS = ["#f59d31", "#3b82c4", "#34a88e"];
  const GEAR_NAMES = ["主动轮", "中间/从动轮", "第三轮"];
  const GEAR_MOD = 9.5; // pitch diameter = teeth * GEAR_MOD -> pitch radius = teeth * 4.75

  function makeGearPath(teeth, rPitch) {
    const addendum = 7;
    const dedendum = 8;
    const rOut = rPitch + addendum;
    const rIn = Math.max(14, rPitch - dedendum);
    const step = (Math.PI * 2) / teeth;
    let d = "";
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.21;
      const a2 = a0 + step * 0.33;
      const a3 = a0 + step * 0.67;
      const a4 = a0 + step * 0.79;
      const pt = (r, a) => (r * Math.cos(a)).toFixed(1) + "," + (r * Math.sin(a)).toFixed(1);
      d += (i === 0 ? "M" : "L") + pt(rIn, a0) + " L" + pt(rIn, a1) + " L" + pt(rOut, a2) + " L" + pt(rOut, a3) + " L" + pt(rIn, a4) + " ";
    }
    return d + "Z";
  }

  function gearLayout() {
    const rs = gearTeeth.map((t) => t * (GEAR_MOD / 2));
    const totalW = rs[0] + rs[rs.length - 1] + rs.slice(0, -1).reduce((s, r, i) => s + r + rs[i + 1], 0);
    let x = 380 - totalW / 2 + rs[0];
    const cy = 182;
    return gearTeeth.map((t, i) => {
      if (i > 0) x += rs[i - 1] + rs[i];
      return { teeth: t, r: rs[i], cx: x, cy, color: GEAR_COLORS[i] };
    });
  }

  function updateGearText() {
    const preset = D.gear.presets.find((p) => p.key === activeGearPreset);
    let clipId, text;
    if (preset) {
      clipId = preset.clipId;
      text = preset.text;
    } else if (gearTeeth.length === 3) {
      clipId = "gear_three";
      text = D.gear.presets.find((p) => p.key === "three").text;
    } else if (gearTeeth[0] > gearTeeth[1]) {
      clipId = D.gear.custom.fast.id;
      text = D.gear.custom.fast.text;
    } else if (gearTeeth[0] < gearTeeth[1]) {
      clipId = D.gear.custom.slow.id;
      text = D.gear.custom.slow.text;
    } else {
      clipId = D.gear.custom.same.id;
      text = D.gear.custom.same.text;
    }
    gearClipId = clipId;
    byId("gear-text").textContent = text;
    byId("gear-speak").dataset.clip = clipId;
    const ratio = (gearTeeth[0] / gearTeeth[gearTeeth.length - 1]).toFixed(2).replace(/.00$/, ".0");
    byId("gear-ratio-label").textContent = "转速比 1 : " + ratio;
  }

  function renderGears() {
    const svg = byId("gear-svg");
    const layout = gearLayout();
    let html = '<rect x="0" y="0" width="760" height="360" fill="none"/>';

    const phases = [0];
    for (let i = 1; i < layout.length; i++) {
      const prev = layout[i - 1];
      const curr = layout[i];
      const stepDeg = 360 / curr.teeth;
      const raw = (180 * (curr.teeth - 1) - phases[i - 1] * prev.teeth) / curr.teeth;
      phases.push(((raw % stepDeg) + stepDeg) % stepDeg);
    }

    layout.forEach((g, i) => {
      const dir = i % 2 === 0 ? 1 : -1;
      const ratio = gearTeeth[0] / g.teeth;
      const ang = gearAngle * ratio * dir + phases[i];
      const path = makeGearPath(g.teeth, g.r);

      html +=
        '<g class="gear-wheel" data-gi="' + i + '" transform="translate(' + g.cx.toFixed(1) + ',' + g.cy + ') rotate(' + ang.toFixed(2) + ')">' +
          '<path d="' + path + '" fill="' + g.color + '" stroke="#5c2b0e" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<circle r="' + (g.r * 0.42).toFixed(1) + '" fill="#fffaf5" stroke="#5c2b0e" stroke-width="2.5"/>' +
          '<circle r="7" fill="#5c2b0e"/>' +
          '<line x1="0" y1="-' + (g.r * 0.72).toFixed(1) + '" x2="0" y2="-' + (g.r * 0.42).toFixed(1) + '" stroke="#fffaf5" stroke-width="4" stroke-linecap="round"/>' +
          (i === 0
            ? '<g class="crank-handle" style="cursor:grab">' +
                '<line x1="0" y1="0" x2="' + (g.r * 0.65).toFixed(1) + '" y2="0" stroke="#5c2b0e" stroke-width="7" stroke-linecap="round"/>' +
                '<circle cx="' + (g.r * 0.65).toFixed(1) + '" cy="0" r="14" fill="#e85d4a" stroke="#fff" stroke-width="3"/>' +
              '</g>'
            : "") +
        '</g>' +
        '<text x="' + g.cx.toFixed(1) + '" y="' + (g.cy + g.r + 30) + '" text-anchor="middle" font-size="14" font-weight="800" fill="' + g.color + '">' +
          g.teeth + '齿 · ' + (dir > 0 ? '顺时针 ↻' : '逆时针 ↺') +
        '</text>';
    });

    svg.innerHTML = html;
  }

  function renderGearPickers() {
    const box = byId("gear-pickers");
    byId("gear-count-toggle").textContent = gearTeeth.length === 2 ? "切换为 3 齿轮" : "切换为 2 齿轮";
    const sizes = [
      { label: "大(18)", t: 18 },
      { label: "中(12)", t: 12 },
      { label: "小(8)", t: 8 },
    ];
    box.innerHTML = gearTeeth.map((t, i) =>
      '<div class="gear-picker-row">' +
        '<span><i class="gear-dot" style="background:' + GEAR_COLORS[i] + '"></i>' + GEAR_NAMES[i] + '</span>' +
        '<div class="size-btns">' +
          sizes.map((s) =>
            '<button type="button" class="size-btn' + (t === s.t ? ' active' : '') + '" data-gi="' + i + '" data-t="' + s.t + '">' + s.label + '</button>'
          ).join("") +
        '</div>' +
      '</div>'
    ).join("");
  }

  function initGear() {
    byId("gear-intro-text").textContent = D.intros.gear.text;

    const presetBox = byId("gear-presets");
    presetBox.innerHTML = D.gear.presets.map((p) =>
      '<button type="button" class="pill' + (p.key === activeGearPreset ? ' active' : '') + '" data-preset="' + p.key + '">' + p.name + '</button>'
    ).join("");

    presetBox.onclick = (e) => {
      const b = e.target.closest(".pill");
      if (!b) return;
      const p = D.gear.presets.find((x) => x.key === b.dataset.preset);
      if (!p) return;
      activeGearPreset = p.key;
      gearTeeth = p.gears.slice();
      presetBox.querySelectorAll(".pill").forEach((x) => x.classList.toggle("active", x === b));
      renderGearPickers();
      updateGearText();
      renderGears();
    };

    byId("gear-pickers").onclick = (e) => {
      const b = e.target.closest(".size-btn");
      if (!b) return;
      gearTeeth[Number(b.dataset.gi)] = Number(b.dataset.t);
      activeGearPreset = "";
      presetBox.querySelectorAll(".pill").forEach((x) => x.classList.remove("active"));
      renderGearPickers();
      updateGearText();
      renderGears();
    };

    byId("gear-count-toggle").onclick = () => {
      gearTeeth = gearTeeth.length === 2 ? [16, 12, 8] : [18, 9];
      activeGearPreset = gearTeeth.length === 3 ? "three" : "fast";
      presetBox.querySelectorAll(".pill").forEach((x) => x.classList.toggle("active", x.dataset.preset === activeGearPreset));
      renderGearPickers();
      updateGearText();
      renderGears();
    };

    byId("gear-crank-btn").onclick = () => {
      const target = gearAngle + 180;
      const spin = () => {
        gearAngle = Math.min(target, gearAngle + 6);
        renderGears();
        if (gearAngle < target) requestAnimationFrame(spin);
      };
      requestAnimationFrame(spin);
    };

    const autoBtn = byId("gear-auto-btn");
    autoBtn.onclick = () => {
      gearAuto = !gearAuto;
      autoBtn.classList.toggle("active", gearAuto);
      autoBtn.textContent = gearAuto ? "暂停转动" : "自动转动";
      if (gearAuto) {
        const tick = () => {
          if (!gearAuto) return;
          gearAngle = (gearAngle + 1.4) % 36000;
          renderGears();
          gearRaf = requestAnimationFrame(tick);
        };
        gearRaf = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(gearRaf);
      }
    };

    // Pointer drag on SVG crank
    const svg = byId("gear-svg");
    let dragging = false;
    let lastA = 0;
    const pointerAngle = (e) => {
      const rect = svg.getBoundingClientRect();
      const layout = gearLayout();
      const g0 = layout[0];
      const sx = (e.clientX - rect.left) * (760 / rect.width);
      const sy = (e.clientY - rect.top) * (360 / rect.height);
      return Math.atan2(sy - g0.cy, sx - g0.cx) * 180 / Math.PI;
    };
    svg.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastA = pointerAngle(e);
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const cur = pointerAngle(e);
      let delta = cur - lastA;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      gearAngle += delta;
      lastA = cur;
      renderGears();
    });
    const endDrag = () => { dragging = false; };
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);

    renderGearPickers();
    updateGearText();
    renderGears();
  }

  /* ========== TAB 3: 交通大揭秘 ========== */
  let activeVehKey = "train";
  let activePartKey = "nose";

  function selectVehiclePart(partKey, autoPlay) {
    const veh = D.vehicles.find((v) => v.key === activeVehKey);
    if (!veh) return;
    const part = veh.parts.find((p) => p.key === partKey) || veh.parts[0];
    activePartKey = part.key;

    const wrap = byId("vehicle-svg-wrap");
    wrap.querySelectorAll("[data-part]").forEach((el) => {
      el.classList.toggle("part-active", el.getAttribute("data-part") === part.key);
    });
    byId("vehicle-part-list").querySelectorAll(".part-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.partKey === part.key);
    });

    byId("veh-part-name").textContent = part.label;
    byId("veh-part-text").textContent = part.text;
    const spk = byId("veh-part-speak");
    spk.dataset.clip = part.clipId;
    if (autoPlay) AudioEngine.playQueue([part.clipId], spk);
  }

  function renderVehicle(key) {
    const veh = D.vehicles.find((v) => v.key === key) || D.vehicles[0];
    activeVehKey = veh.key;
    byId("vehicle-tabs").querySelectorAll(".pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.veh === veh.key);
    });
    byId("veh-title").textContent = veh.name + " · " + veh.badge;
    byId("veh-intro-text").textContent = veh.introText;
    const cover = byId("vehicle-cover");
    const coverCap = byId("vehicle-cover-caption");
    if (cover) {
      cover.src = "./images/vehicles/" + veh.key + ".webp";
      cover.alt = veh.name + "绘本图";
    }
    if (coverCap) coverCap.textContent = veh.name;
    byId("veh-intro-speak").dataset.clip = veh.introId;

    const wrap = byId("vehicle-svg-wrap");
    wrap.innerHTML = SVGS[veh.key] || "";
    wrap.style.backgroundImage = veh.key === "submarine" ? 'url("./images/scenes/submarine-bg.webp")' : 'url("./images/scenes/vehicles-bg.webp")';
    const svgEl = wrap.querySelector("svg");
    if (svgEl) {
      svgEl.querySelectorAll("rect").forEach((rect) => {
        const w = rect.getAttribute("width");
        const h = Number(rect.getAttribute("height") || 0);
        const y = Number(rect.getAttribute("y") || 0);
        const full = w === "800" && !rect.getAttribute("x") && h >= 400;
        const band = w === "800" && Number(rect.getAttribute("x") || 0) === 0 && y >= 350;
        if (full || band) rect.setAttribute("fill", "none");
      });
    }
    wrap.querySelectorAll("[data-part]").forEach((el) => {
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.addEventListener("click", () => selectVehiclePart(el.getAttribute("data-part"), true));
    });

    const list = byId("vehicle-part-list");
    list.innerHTML = veh.parts.map((p) =>
      '<button type="button" class="part-btn" data-part-key="' + p.key + '">' + p.label + '</button>'
    ).join("");
    list.onclick = (e) => {
      const b = e.target.closest(".part-btn");
      if (b) selectVehiclePart(b.dataset.partKey, true);
    };

    selectVehiclePart(veh.parts[0].key, false);
  }

  function initVehicles() {
    byId("vehicles-intro-text").textContent = D.intros.vehicles.text;
    const tabs = byId("vehicle-tabs");
    tabs.innerHTML = D.vehicles.map((v) =>
      '<button type="button" class="pill" data-veh="' + v.key + '">' + v.name + '</button>'
    ).join("");
    tabs.onclick = (e) => {
      const b = e.target.closest(".pill");
      if (b) renderVehicle(b.dataset.veh);
    };
    renderVehicle("train");
  }

  /* ========== TAB 4: 造桥测承重 ========== */
  let bridgeType = "beam";
  let bridgeCar = "light";
  let carProgress = 0; // 0..1
  let bridgeRaf = null;
  let bridgeClipId = "bridge_beam_light";

  function currentBridgeResult() {
    return D.bridge.results[bridgeType + "_" + bridgeCar];
  }

  function drawBridgeScene(prog) {
    const svg = byId("bridge-svg");
    const res = currentBridgeResult();
    const tObj = D.bridge.types.find((t) => t.key === bridgeType);
    const spanStart = 120, spanEnd = 640, deckY = 198;
    const carX = 45 + prog * 655;
    const onSpan = carX >= spanStart && carX <= spanEnd;
    const spanFrac = onSpan ? (carX - spanStart) / (spanEnd - spanStart) : 0;
    const bend = onSpan ? res.bend * Math.sin(Math.PI * spanFrac) : 0;
    const deckColor = bend >= 28 ? "#e85d4a" : bend >= 12 ? "#f59d31" : "#2ea87e";

    // Car Y follows quadratic curve of deck
    const carYOffset = onSpan ? 4 * spanFrac * (1 - spanFrac) * bend : 0;
    const carY = deckY + carYOffset;

    byId("bridge-bend-val").textContent = Math.round(bend) + " mm";
    const statusEl = byId("bridge-status-val");
    if (!onSpan && prog === 0) {
      statusEl.textContent = "等待发车";
      statusEl.className = "";
    } else if (res.status === "warn") {
      statusEl.textContent = "明显下弯（吃力）";
      statusEl.className = "warn";
    } else if (res.status === "mid") {
      statusEl.textContent = "轻微弯曲";
      statusEl.className = "";
    } else {
      statusEl.textContent = "稳稳承重！";
      statusEl.className = "good";
    }
    byId("bridge-trait-val").textContent = tObj.sub;
    const bridgeArt = byId("bridge-art");
    if (bridgeArt) {
      bridgeArt.src = "./images/bridges/" + bridgeType + ".webp";
      bridgeArt.alt = tObj.name + "绘本图";
      const cap = bridgeArt.parentElement && bridgeArt.parentElement.querySelector("figcaption");
      if (cap) cap.textContent = tObj.name;
    }

    let structSvg = "";
    if (bridgeType === "arch") {
      structSvg =
        '<path d="M120,285 Q380,' + (175 + bend * 0.4).toFixed(1) + ' 640,285" fill="none" stroke="#2b547e" stroke-width="18" stroke-linecap="round"/>' +
        '<path d="M190,234 L190,' + (deckY + bend * 0.4).toFixed(1) + ' M280,206 L280,' + (deckY + bend * 0.8).toFixed(1) +
        ' M480,206 L480,' + (deckY + bend * 0.8).toFixed(1) + ' M570,234 L570,' + (deckY + bend * 0.4).toFixed(1) + '" stroke="#5c7fa3" stroke-width="6"/>' +
        // Arch thrust arrows when on span
        (onSpan ? '<path d="M235,235 L155,270 M525,235 L605,270" stroke="#2ea87e" stroke-width="4" stroke-dasharray="6 4"/>' : "");
    } else if (bridgeType === "truss") {
      const pts = [120, 224, 328, 432, 536, 640];
      const topY = 122 + bend * 0.35;
      let lines = '<line x1="172" y1="' + topY.toFixed(1) + '" x2="588" y2="' + topY.toFixed(1) + '" stroke="#2b547e" stroke-width="7"/>';
      for (let i = 0; i < pts.length - 1; i++) {
        const x1 = pts[i], x2 = pts[i + 1], xm = (x1 + x2) / 2;
        const y1 = deckY + (i === 0 ? 0 : bend * Math.sin(Math.PI * (i / 5)));
        const y2 = deckY + (i + 1 === 5 ? 0 : bend * Math.sin(Math.PI * ((i + 1) / 5)));
        lines += '<line x1="' + x1 + '" y1="' + y1.toFixed(1) + '" x2="' + xm + '" y2="' + topY.toFixed(1) + '" stroke="#2b547e" stroke-width="6"/>';
        lines += '<line x1="' + xm + '" y1="' + topY.toFixed(1) + '" x2="' + x2 + '" y2="' + y2.toFixed(1) + '" stroke="#2b547e" stroke-width="6"/>';
      }
      structSvg = lines;
    }

    // Vehicle drawing
    let carSvg = "";
    if (bridgeCar === "light") {
      carSvg =
        '<g transform="translate(' + carX.toFixed(1) + ',' + carY.toFixed(1) + ')">' +
          '<rect x="-26" y="-26" width="52" height="18" rx="6" fill="#3b82c4" stroke="#1b3957" stroke-width="2"/>' +
          '<path d="M-16,-26 L-8,-38 L10,-38 L18,-26 Z" fill="#aedfff" stroke="#1b3957" stroke-width="2"/>' +
          '<circle cx="-14" cy="-6" r="7" fill="#333"/><circle cx="14" cy="-6" r="7" fill="#333"/>' +
        '</g>';
    } else if (bridgeCar === "mid") {
      carSvg =
        '<g transform="translate(' + carX.toFixed(1) + ',' + carY.toFixed(1) + ')">' +
          '<rect x="-42" y="-42" width="84" height="34" rx="8" fill="#f59d31" stroke="#5c2b0e" stroke-width="2.5"/>' +
          '<rect x="-34" y="-35" width="18" height="13" rx="3" fill="#fffaf5"/>' +
          '<rect x="-10" y="-35" width="18" height="13" rx="3" fill="#fffaf5"/>' +
          '<rect x="14" y="-35" width="18" height="13" rx="3" fill="#fffaf5"/>' +
          '<circle cx="-24" cy="-6" r="8" fill="#333"/><circle cx="24" cy="-6" r="8" fill="#333"/>' +
        '</g>';
    } else {
      carSvg =
        '<g transform="translate(' + carX.toFixed(1) + ',' + carY.toFixed(1) + ')">' +
          '<rect x="-54" y="-50" width="74" height="42" rx="6" fill="#e85d4a" stroke="#5c2b0e" stroke-width="2.5"/>' +
          '<rect x="20" y="-38" width="28" height="30" rx="6" fill="#ffb47d" stroke="#5c2b0e" stroke-width="2.5"/>' +
          '<rect x="28" y="-33" width="14" height="12" rx="2" fill="#fffaf5"/>' +
          '<text x="-17" y="-24" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">重型卡车</text>' +
          '<circle cx="-36" cy="-6" r="9" fill="#333"/><circle cx="-10" cy="-6" r="9" fill="#333"/><circle cx="32" cy="-6" r="9" fill="#333"/>' +
        '</g>';
    }

    const loadArrow = onSpan
      ? '<g stroke="#e85d4a" stroke-width="4" fill="#e85d4a">' +
          '<line x1="' + carX.toFixed(1) + '" y1="' + (carY + 14).toFixed(1) + '" x2="' + carX.toFixed(1) + '" y2="' + (carY + 46).toFixed(1) + '"/>' +
          '<polygon points="' + carX.toFixed(1) + ',' + (carY + 52).toFixed(1) + ' ' + (carX - 7).toFixed(1) + ',' + (carY + 41).toFixed(1) + ' ' + (carX + 7).toFixed(1) + ',' + (carY + 41).toFixed(1) + '"/>' +
        '</g>'
      : "";

    svg.innerHTML =
      // River water
      '<rect x="0" y="295" width="760" height="65" fill="#c7eef8" opacity="0.12"/>' +
      '<path d="M20,320 Q80,310 140,320 T260,320 T380,320 T500,320 T620,320 T740,320" fill="none" stroke="#6cc8e0" stroke-width="3"/>' +
      // Left & Right banks / piers
      '<rect x="0" y="198" width="124" height="162" fill="#d9b48f" opacity="0.08" stroke="#8b542f" stroke-width="2.5" stroke-opacity="0.25"/>' +
      '<rect x="636" y="198" width="124" height="162" fill="#d9b48f" opacity="0.08" stroke="#8b542f" stroke-width="2.5" stroke-opacity="0.25"/>' +
      (bridgeType === "beam"
        ? '<rect x="292" y="' + (deckY + 8) + '" width="34" height="118" rx="5" fill="#cbb79a" stroke="#7a6248" stroke-width="2.5"/>' +
          '<rect x="434" y="' + (deckY + 8) + '" width="34" height="118" rx="5" fill="#cbb79a" stroke="#7a6248" stroke-width="2.5"/>' +
          '<rect x="282" y="308" width="54" height="14" rx="4" fill="#b7a48a" stroke="#7a6248" stroke-width="2"/>' +
          '<rect x="424" y="308" width="54" height="14" rx="4" fill="#b7a48a" stroke="#7a6248" stroke-width="2"/>'
        : "") +
      structSvg +
      // Bridge deck
      '<path d="M112,' + deckY + ' Q380,' + (deckY + bend * 2).toFixed(1) + ' 648,' + deckY + '" fill="none" stroke="#8a6844" stroke-width="26" stroke-linecap="round"/>' +
      '<path d="M120,' + deckY + ' Q380,' + (deckY + bend * 2).toFixed(1) + ' 640,' + deckY + '" fill="none" stroke="' + deckColor + '" stroke-width="14" stroke-linecap="round"/>' +
      carSvg +
      loadArrow;
  }

  function updateBridgeInfo() {
    const res = currentBridgeResult();
    bridgeClipId = res.id;
    byId("bridge-text").textContent = res.text;
    byId("bridge-speak").dataset.clip = res.id;
    byId("bridge-dot").className = "status-dot " + (res.status === "warn" ? "warn" : res.status === "good" ? "good" : "");
  }

  function initBridge() {
    byId("bridge-intro-text").textContent = D.intros.bridge.text;

    const typeBox = byId("bridge-type-pills");
    typeBox.innerHTML = D.bridge.types.map((t) =>
      '<button type="button" class="pill' + (t.key === bridgeType ? ' active' : '') + '" data-bt="' + t.key + '">' + t.name + '</button>'
    ).join("");
    typeBox.onclick = (e) => {
      const b = e.target.closest(".pill");
      if (!b) return;
      cancelAnimationFrame(bridgeRaf);
      bridgeType = b.dataset.bt;
      carProgress = 0;
      typeBox.querySelectorAll(".pill").forEach((x) => x.classList.toggle("active", x === b));
      updateBridgeInfo();
      drawBridgeScene(0);
    };

    const carBox = byId("bridge-car-pills");
    carBox.innerHTML = D.bridge.cars.map((c) =>
      '<button type="button" class="pill' + (c.key === bridgeCar ? ' active' : '') + '" data-bc="' + c.key + '">' + c.name + '</button>'
    ).join("");
    carBox.onclick = (e) => {
      const b = e.target.closest(".pill");
      if (!b) return;
      cancelAnimationFrame(bridgeRaf);
      bridgeCar = b.dataset.bc;
      carProgress = 0;
      carBox.querySelectorAll(".pill").forEach((x) => x.classList.toggle("active", x === b));
      updateBridgeInfo();
      drawBridgeScene(0);
    };

    byId("bridge-go").onclick = () => {
      cancelAnimationFrame(bridgeRaf);
      carProgress = 0;
      updateBridgeInfo();
      const step = () => {
        carProgress = Math.min(1, carProgress + 0.014);
        drawBridgeScene(carProgress);
        if (carProgress < 1) {
          bridgeRaf = requestAnimationFrame(step);
        } else {
          AudioEngine.playQueue([bridgeClipId], byId("bridge-speak"));
        }
      };
      bridgeRaf = requestAnimationFrame(step);
    };

    updateBridgeInfo();
    drawBridgeScene(0);
  }

  /* ========== TAB 5: 机械小博士 ========== */
  let quizIdx = 0;
  let quizScore = 0;

  function renderQuiz() {
    const body = byId("quiz-body");
    const qs = D.quiz.questions;
    byId("quiz-score").textContent = "已答对 " + quizScore + " 题";

    if (quizIdx >= qs.length) {
      byId("quiz-progress").textContent = "闯关完成！";
      const finish = quizScore >= 6 ? D.quiz.finishHigh : D.quiz.finishMid;
      body.innerHTML =
        '<div class="quiz-done">' +
          '<h3>你答对了 ' + quizScore + ' / ' + qs.length + ' 题！</h3>' +
          '<p>' + finish.text + '</p>' +
          '<div class="btn-row" style="justify-content:center">' +
            '<button type="button" class="speak-pill" data-clip="' + finish.id + '">听夸奖</button>' +
            '<button type="button" class="btn-primary" id="quiz-again">再玩一次</button>' +
          '</div>' +
        '</div>';
      byId("quiz-again").onclick = () => { quizIdx = 0; quizScore = 0; renderQuiz(); };
      AudioEngine.playQueue([finish.id], null);
      return;
    }

    const q = qs[quizIdx];
    byId("quiz-progress").textContent = "第 " + (quizIdx + 1) + " / " + qs.length + " 题";
    body.innerHTML =
      '<span class="quiz-tag">' + q.tag + '</span>' +
      '<div class="quiz-stem">' +
        '<img class="quiz-thumb" src="' + (QUIZ_IMAGES[q.id] || QUIZ_IMAGES.q1) + '" alt="' + q.tag + '配图">' +
        '<div class="quiz-q-row">' +
          '<h3 class="quiz-q">' + q.q + '</h3>' +
          '<button type="button" class="speak-pill" data-clip="' + q.id + '_q">听题目</button>' +
        '</div>' +
      '</div>' +
      '<div class="quiz-opts">' +
        q.options.map((opt, i) =>
          '<div class="quiz-opt-row">' +
            '<button type="button" class="quiz-opt" data-opt="' + i + '">' + String.fromCharCode(65 + i) + '. ' + opt + '</button>' +
            '<button type="button" class="quiz-opt-spk" data-clip="' + q.id + '_opt' + i + '" aria-label="听选项' + (i + 1) + '">' + SPK_ICON + '</button>' +
          '</div>'
        ).join("") +
      '</div>' +
      '<div id="quiz-fb"></div>';

    body.querySelectorAll(".quiz-opt").forEach((btn) => {
      btn.onclick = () => {
        const chosen = Number(btn.dataset.opt);
        const ok = chosen === q.answer;
        if (ok) quizScore++;
        byId("quiz-score").textContent = "已答对 " + quizScore + " 题";
        body.querySelectorAll(".quiz-opt").forEach((b, i) => {
          b.disabled = true;
          if (i === q.answer) b.classList.add("right");
          else if (i === chosen) b.classList.add("wrong");
        });
        const prefix = ok ? D.quiz.right : D.quiz.wrong;
        const fb = byId("quiz-fb");
        fb.innerHTML =
          '<div class="quiz-why ' + (ok ? 'good' : 'warn') + '"><strong>' + prefix.text + '</strong> ' + q.why + '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="speak-pill" data-clip="' + q.id + '_why">再听解析</button>' +
            '<button type="button" class="btn-primary" id="quiz-next">' + (quizIdx + 1 < qs.length ? '下一题' : '看成绩') + '</button>' +
          '</div>';
        byId("quiz-next").onclick = () => { quizIdx++; renderQuiz(); };
        AudioEngine.playQueue([prefix.id, q.id + "_why"], null);
      };
    });
  }

  function initQuiz() {
    byId("quiz-intro-text").textContent = D.intros.quiz.text;
    byId("quiz-restart").onclick = () => {
      quizIdx = 0;
      quizScore = 0;
      renderQuiz();
    };
    renderQuiz();
  }

  /* ========== Main Tabs & Page Reading ========== */
  const TAB_IDS = ["simple", "gear", "vehicles", "bridge", "quiz"];

  function getActiveTab() {
    const p = document.querySelector(".panel.active");
    return p ? p.id.slice(6) : "simple";
  }

  function getCurrentPageClips() {
    const tab = getActiveTab();
    if (tab === "simple") {
      if (currentSimpleExp === "lever") return [D.intros.simple.id, leverClipId];
      if (currentSimpleExp === "pulley") return [D.intros.simple.id, D.pulley[pulleyMode].id];
      return [D.intros.simple.id, D.ramp[rampSlope].id];
    }
    if (tab === "gear") return [D.intros.gear.id, gearClipId];
    if (tab === "vehicles") {
      const v = D.vehicles.find((x) => x.key === activeVehKey);
      const pt = v ? v.parts.find((x) => x.key === activePartKey) : null;
      return v ? [D.intros.vehicles.id, v.introId, ...(pt ? [pt.clipId] : [])] : [D.intros.vehicles.id];
    }
    if (tab === "bridge") return [D.intros.bridge.id, bridgeClipId];
    if (tab === "quiz") {
      const q = D.quiz.questions[quizIdx];
      return q ? [D.intros.quiz.id, q.id + "_q"] : [D.intros.quiz.id];
    }
    return [];
  }

  function switchTab(id) {
    if (!TAB_IDS.includes(id)) id = "simple";
    AudioEngine.stop();
    TAB_IDS.forEach((t) => {
      const tab = byId("tab-" + t);
      const panel = byId("panel-" + t);
      const on = t === id;
      if (tab) tab.setAttribute("aria-selected", String(on));
      if (panel) panel.classList.toggle("active", on);
    });
  }

  function initTabs() {
    TAB_IDS.forEach((id) => {
      const tab = byId("tab-" + id);
      if (tab) tab.onclick = () => switchTab(id);
    });
  }

  /* ========== window.planet Protocol ========== */
  window.planet = {
    open(s) {
      if (!s || typeof s !== "object") return;
      if (s.page) switchTab(s.page);
      if (typeof s.y === "number") window.scrollTo(0, s.y);
    },
    state() {
      const page = getActiveTab();
      const tab = byId("tab-" + page);
      return {
        page,
        title: tab ? (tab.querySelector("span:last-child") || tab).textContent.trim() : "机械馆",
        y: window.scrollY,
      };
    },
    read() {
      const btn = byId("read-toggle");
      if (btn) btn.click();
      return true;
    },
    stop() {
      AudioEngine.stop();
    },
    voiceLabel() {
      return AudioEngine.playing ? "停一下" : AudioEngine.paused ? "继续听" : "听一听";
    },
  };

  /* Boot */
  AudioEngine.init();
  initTabs();
  initSimple();
  initGear();
  initVehicles();
  initBridge();
  initQuiz();
})();
