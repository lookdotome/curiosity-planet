/* 动物馆 · 超能力实验室（感官大揭秘 + 动物之最比一比 + 神奇变态发育） */
(function () {
  "use strict";

  const HEART_SVG = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

  function setupHiDPI(canvas, lw, lh) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(lw * dpr), ph = Math.round(lh * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  // ========== 1. 动物感官大揭秘 ==========
  const SENSES = [
    {
      id: "bee",
      name: "蜜蜂 · 紫外线视角",
      shortName: "蜜蜂紫外线",
      img: "./images/storybook/senses-bee-uv.webp",
      audio: "ani-sense-bee",
      humanFilter: "sepia(0.45) hue-rotate(-35deg) saturate(0.7) brightness(1.06) contrast(0.92)",
      humanCaption: "人眼看到：一朵普通的小花，看不见隐藏的紫外线导航圈。",
      animalCaption: "蜜蜂看到：花瓣中央闪耀着明亮的紫外线「着陆靶心」，精准指向花蜜！",
      organ: "复眼（能看见紫外线，却看不清红色）",
      science: "许多花朵在花瓣上悄悄画了只有紫外线才显形的「蜜导」图案。人眼完全看不见，但在蜜蜂眼里，它们就像机场跑道的发光指示灯，指引蜜蜂直奔花心采蜜！",
      compare: "人眼可见光谱约 380–700 纳米；蜜蜂能看到更短的 300 纳米紫外线。",
      fx: "uv",
      cx: 0.52, cy: 0.56
    },
    {
      id: "snake",
      name: "响尾蛇 · 红外热成像",
      shortName: "响尾蛇热成像",
      img: "./images/storybook/senses-snake-ir.webp",
      audio: "ani-sense-snake",
      humanFilter: "brightness(0.24) saturate(0.25) contrast(1.15)",
      humanCaption: "人眼看到：漆黑的夜晚林地，几乎分辨不出躲在石头旁的小老鼠。",
      animalCaption: "响尾蛇「看到」：小老鼠的体温在冷色夜幕中像温暖的小火炉一样发光！",
      organ: "颊窝（眼睛和鼻孔之间的红外热感应小孔）",
      science: "响尾蛇和蝮蛇脸上有两个神奇的小凹坑叫「颊窝」，能感应千分之几度的温度变化！就算伸手不见五指，温血小老鼠的体温也会在它脑海里拼出一幅发光的热成像图。",
      compare: "人眼在全黑中几乎失明；响尾蛇能在 1 米外锁定温血猎物的精确位置。",
      fx: "ir",
      cx: 0.59, cy: 0.59
    },
    {
      id: "bat",
      name: "蝙蝠 · 超声波回声定位",
      shortName: "蝙蝠回声定位",
      img: "./images/storybook/senses-bat-sonar.webp",
      audio: "ani-sense-bat",
      humanFilter: "brightness(0.26) saturate(0.35) contrast(1.1)",
      humanCaption: "人眼看到：幽暗的洞穴里很难看清飞舞的小飞蛾，也听不见超声波。",
      animalCaption: "蝙蝠「听见」：超声波碰到飞蛾弹回，在脑海里瞬间画出立体地图！",
      organ: "喉部发声 + 超大灵敏耳朵",
      science: "蝙蝠飞行时每秒发出几十次人耳听不见的超声波。声波撞到洞壁或飞蛾会弹回来，蝙蝠根据回声的时间差和强弱，就能知道飞蛾有多大、往哪边飞、距离几厘米！",
      compare: "人类能听到的最高频率约 20 kHz；蝙蝠的超声波高达 20–120 kHz。",
      fx: "sonar",
      cx: 0.48, cy: 0.49, tx: 0.74, ty: 0.51
    },
    {
      id: "owl",
      name: "猫头鹰 · 超级夜视眼",
      shortName: "猫头鹰夜视",
      img: "./images/storybook/senses-owl-night.webp",
      audio: "ani-sense-owl",
      humanFilter: "brightness(0.32) saturate(0.4) contrast(1.08)",
      humanCaption: "人眼看到：月光下的森林一片昏暗，蕨草丛里的小老鼠模模糊糊。",
      animalCaption: "猫头鹰看到：超大瞳孔把微弱星月光放大几十倍，连老鼠胡须都清清楚楚！",
      organ: "管状超大眼球 + 密集视杆细胞",
      science: "猫头鹰的眼睛大得占满眼眶，视网膜上挤满了对微光超级敏感的「视杆细胞」。只要有一点点月光或星光，它就能像戴了夜视仪一样看清林地上的动静！",
      compare: "猫头鹰的夜视能力大约是人类的 10 到 100 倍，脖子还能转 270 度。",
      fx: "night",
      cx: 0.31, cy: 0.25, tx: 0.69, ty: 0.74
    }
  ];

  function initSensesLab() {
    const root = document.getElementById("super-senses");
    if (!root || !window.LIFE_P1) return;
    const P1 = window.LIFE_P1;

    let activeIdx = 0;
    let visionMode = "animal"; // "animal" | "human"

    root.innerHTML =
      '<div class="card p1-card">' +
        '<div class="p1-card-head">' +
          '<div><h2 class="section-title">动物感官大揭秘</h2><p class="section-sub">切换「人眼看到」和「动物看到」，亲眼感受动物神奇的感官超能力！</p></div>' +
        '</div>' +
        '<div class="p1-pill-row" id="sense-pills">' +
          SENSES.map(function (s, i) {
            return '<button type="button" class="p1-pill' + (i === 0 ? ' on' : '') + '" data-i="' + i + '">' + s.shortName + '</button>';
          }).join("") +
        '</div>' +
        '<div class="sense-layout">' +
          '<div class="sense-stage-wrap">' +
            '<div class="sense-stage">' +
              '<img id="sense-img" src="' + SENSES[0].img + '" alt="' + SENSES[0].name + '" />' +
              '<canvas id="sense-fx" width="640" height="360" aria-hidden="true"></canvas>' +
              '<div class="sense-mode-toggle" id="sense-mode-toggle" role="group" aria-label="视角切换">' +
                '<button type="button" data-v="human">人眼看到</button>' +
                '<button type="button" class="on" data-v="animal">动物看到</button>' +
              '</div>' +
              '<div class="sense-cap" id="sense-cap"></div>' +
            '</div>' +
          '</div>' +
          '<div class="sense-info" id="sense-info"></div>' +
        '</div>' +
      '</div>';

    const imgEl = document.getElementById("sense-img");
    const fxCanvas = document.getElementById("sense-fx");
    const capEl = document.getElementById("sense-cap");
    const infoEl = document.getElementById("sense-info");

    function renderSense() {
      const s = SENSES[activeIdx];
      imgEl.src = s.img;
      imgEl.alt = s.name;
      imgEl.style.filter = visionMode === "human" ? s.humanFilter : "none";
      capEl.textContent = visionMode === "human" ? s.humanCaption : s.animalCaption;
      capEl.classList.toggle("human", visionMode === "human");
      document.querySelectorAll("#sense-mode-toggle button").forEach(function (b) {
        b.classList.toggle("on", b.dataset.v === visionMode);
      });
      infoEl.innerHTML =
        '<div class="sense-badge">' + (visionMode === "animal" ? "动物超能力视角" : "人类普通视角") + '</div>' +
        '<h3>' + s.name + '</h3>' +
        '<div class="sense-kv"><span>秘密武器</span><b>' + s.organ + '</b></div>' +
        '<p class="sense-story">' + s.science + '</p>' +
        '<div class="sense-cmp"><strong>和人眼比一比：</strong>' + s.compare + '</div>' +
        '<div class="sense-foot">' + P1.audio.btn(s.audio, "听感官解密") + '</div>';
    }

    document.getElementById("sense-pills").addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-i]");
      if (!btn) return;
      activeIdx = Number(btn.dataset.i);
      visionMode = "animal";
      document.querySelectorAll("#sense-pills .p1-pill").forEach(function (b, bi) {
        b.classList.toggle("on", bi === activeIdx);
      });
      renderSense();
    });

    document.getElementById("sense-mode-toggle").addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-v]");
      if (!btn) return;
      visionMode = btn.dataset.v;
      renderSense();
    });

    function drawFx(t) {
      const LW = 640, LH = 360;
      const ctx = setupHiDPI(fxCanvas, LW, LH);
      ctx.clearRect(0, 0, LW, LH);
      if (visionMode !== "animal") return;
      const s = SENSES[activeIdx];
      const cx = s.cx * LW, cy = s.cy * LH;
      ctx.save();
      if (s.fx === "uv") {
        for (let i = 0; i < 3; i++) {
          const phase = (t * 0.55 + i / 3) % 1;
          const r = 24 + phase * 82;
          ctx.strokeStyle = "rgba(130, 235, 255, " + ((1 - phase) * 0.55).toFixed(3) + ")";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (s.fx === "ir") {
        const pulse = 1 + Math.sin(t * 3.2) * 0.08;
        const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 86 * pulse);
        grad.addColorStop(0, "rgba(255, 210, 90, 0.28)");
        grad.addColorStop(0.5, "rgba(255, 95, 35, 0.16)");
        grad.addColorStop(1, "rgba(255, 60, 20, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, 86 * pulse, 0, Math.PI * 2);
        ctx.fill();
      } else if (s.fx === "sonar") {
        const tx = s.tx * LW, ty = s.ty * LH;
        for (let i = 0; i < 4; i++) {
          const p = (t * 0.7 + i * 0.25) % 1;
          const r = 18 + p * 140;
          ctx.strokeStyle = "rgba(115, 240, 255, " + ((1 - p) * 0.65).toFixed(3) + ")";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(cx, cy, r, -0.55, 0.55);
          ctx.stroke();
        }
        // Echo wave returning from moth
        for (let i = 0; i < 2; i++) {
          const p = (t * 0.7 + 0.35 + i * 0.5) % 1;
          const r = 14 + p * 95;
          ctx.strokeStyle = "rgba(255, 232, 130, " + ((1 - p) * 0.55).toFixed(3) + ")";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(tx, ty, r, Math.PI - 0.55, Math.PI + 0.55);
          ctx.stroke();
        }
      } else if (s.fx === "night") {
        const tx = s.tx * LW, ty = s.ty * LH;
        const pulse = 1 + Math.sin(t * 2.6) * 0.07;
        ctx.strokeStyle = "rgba(255, 224, 128, 0.52)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -t * 22;
        ctx.beginPath();
        ctx.arc(tx, ty, 44 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    renderSense();
    function loop(now) {
      requestAnimationFrame(loop);
      const panel = document.getElementById("panel-super");
      if (root.hidden || (panel && !panel.classList.contains("active"))) return;
      drawFx(now * 0.001);
    }
    requestAnimationFrame(loop);
  }

  // ========== 2. 动物之最比一比 ==========
  const SPEED_DATA = [
    { id: "peregrine", name: "游隼（俯冲）", val: 320, unit: "km/h", color: "#16594a", note: "地球最快动物！从高空收拢翅膀俯冲，比高铁还要快。" },
    { id: "cheetah", name: "猎豹（冲刺）", val: 110, unit: "km/h", color: "#d97724", note: "陆地短跑冠军，3 秒钟就能加速到高速公路汽车的速度！" },
    { id: "sailfish", name: "旗鱼（冲刺）", val: 100, unit: "km/h", color: "#1d6fa3", note: "海洋里的银色箭矢，尖尖的长吻能切开水流。" },
    { id: "kid", name: "奔跑的小朋友", val: 18, unit: "km/h", color: "#6a8e3f", note: "操场上全力百米冲刺的你，已经跑得比很多小动物快啦！" },
    { id: "sloth", name: "三趾树懒", val: 0.24, unit: "km/h", color: "#8c7258", note: "慢生活大师！靠慢动作省能量，顺便躲过老鹰锐利的眼睛。" }
  ];

  const SIZE_DATA = [
    { id: "bluewhale", name: "蓝鲸", val: 30, unit: "米", color: "#1a659e", note: "地球历史上已知最重的动物！体长约 30 米，相当于 25 个一年级小朋友首尾相连。" },
    { id: "trex", name: "霸王龙", val: 12, unit: "米", color: "#a14a2b", note: "从鼻尖到尾尖约 12 米，光是一颗大脑袋就有 1.5 米长！" },
    { id: "elephant", name: "非洲象", val: 3.5, unit: "米（肩高）", color: "#5d736e", note: "当今陆地上最大的动物，一对大耳朵像两把降温扇子。" },
    { id: "kid", name: "一年级小朋友", val: 1.2, unit: "米", color: "#d97724", note: "我们的标准身高尺！拿自己来比，一下子就能想象出巨兽有多大。" },
    { id: "hummingbird", name: "吸蜜蜂鸟", val: 0.06, unit: "米（6厘米）", color: "#16594a", note: "世界上最小的鸟，体重只有 2 克，比一枚硬币还要轻！" }
  ];

  const HEART_DATA = [
    { id: "hummingbird", name: "蜂鸟", bpm: 1200, color: "#d94e4e", note: "每秒振翅 50 次以上，心脏每分钟狂跳高达 1200 次，像一台微型超跑发动机！" },
    { id: "mouse", name: "小老鼠", bpm: 500, color: "#d97724", note: "体型越小散热越快，小老鼠的心脏每分钟要跳 500 次左右。" },
    { id: "kid", name: "小朋友", bpm: 90, color: "#16594a", note: "安静休息时每分钟大约跳 85–95 次，跑完步会加快到 140 次以上。" },
    { id: "elephant", name: "非洲象", bpm: 30, color: "#5d736e", note: "大象的心脏重达 15 公斤，每跳一下就能把大量血液送往全身，每分钟只要跳约 30 次。" },
    { id: "bluewhale", name: "蓝鲸", bpm: 8, color: "#1a659e", note: "深潜时每分钟只跳 4–8 次！心脏足有一辆小轿车那么大。" }
  ];

  function initRecordsLab() {
    const root = document.getElementById("super-records");
    if (!root || !window.LIFE_P1) return;
    const P1 = window.LIFE_P1;

    let subTab = "speed";
    let racing = false;
    let raceStart = 0;
    let selectedSize = 0;
    let selectedHeart = 0;

    root.innerHTML =
      '<div class="card p1-card">' +
        '<div class="p1-card-head">' +
          '<div><h2 class="section-title">世界动物之最比一比</h2><p class="section-sub">从每小时 320 公里的俯冲到每分钟 8 次的深海心跳，把动物奇迹变成看得见的动画！</p></div>' +
          P1.audio.btn("ani-records-intro", "听动物之最") +
        '</div>' +
        '<div class="p1-pill-row" id="rec-pills">' +
          '<button type="button" class="p1-pill on" data-sub="speed">速度大比拼</button>' +
          '<button type="button" class="p1-pill" data-sub="size">体型大比拼</button>' +
          '<button type="button" class="p1-pill" data-sub="heart">心跳大比拼</button>' +
        '</div>' +
        '<div id="rec-body"></div>' +
      '</div>';

    const bodyEl = document.getElementById("rec-body");

    function renderSpeed() {
      bodyEl.innerHTML =
        '<div class="rec-toolbar">' +
          '<button type="button" class="p1-btn primary" id="race-start-btn">' + (racing ? '重新起跑' : '开始起跑！') + '</button>' +
          '<span class="rec-hint">赛道按真实速度比例缩小展示（树懒因为太慢，放大了微小挪动以便观察）</span>' +
        '</div>' +
        '<div class="race-list">' +
          SPEED_DATA.map(function (item) {
            return '<div class="race-row">' +
              '<div class="race-meta"><strong>' + item.name + '</strong><span class="race-val" style="color:' + item.color + '">' + item.val + ' ' + item.unit + '</span></div>' +
              '<div class="race-track"><div class="race-fill" id="race-fill-' + item.id + '" style="background:' + item.color + ';width:' + (racing ? '0%' : Math.max(4, Math.round((item.val / 320) * 100)) + '%') + '"></div></div>' +
              '<p class="race-note">' + item.note + '</p>' +
            '</div>';
          }).join("") +
        '</div>';

      document.getElementById("race-start-btn").addEventListener("click", function () {
        racing = true;
        raceStart = performance.now();
        this.textContent = "重新起跑";
      });
    }

    function renderSize() {
      const sel = SIZE_DATA[selectedSize];
      const ratio = (sel.val / 1.2);
      const ratioText = sel.id === "kid"
        ? "一年级小朋友是我们的「1 倍标准尺」！"
        : ratio >= 1
          ? sel.name + "大约相当于 " + ratio.toFixed(1).replace(/\.0$/, "") + " 个小朋友首尾相连！"
          : "1 个小朋友的身高，大约能排下 " + Math.round(1.2 / sel.val) + " 只" + sel.name + "！";

      bodyEl.innerHTML =
        '<div class="size-banner"><strong>比例换算：</strong>' + ratioText + '</div>' +
        '<div class="size-bars">' +
          SIZE_DATA.map(function (item, idx) {
            const pct = Math.max(2.5, (item.val / 30) * 100);
            return '<button type="button" class="size-row' + (idx === selectedSize ? ' on' : '') + '" data-si="' + idx + '">' +
              '<div class="size-row-head"><strong>' + item.name + '</strong><span style="color:' + item.color + '">' + item.val + ' ' + item.unit + '</span></div>' +
              '<div class="size-track"><div class="size-fill" style="width:' + pct.toFixed(1) + '%;background:' + item.color + '"></div></div>' +
              '<p class="size-note">' + item.note + '</p>' +
            '</button>';
          }).join("") +
        '</div>';

      bodyEl.querySelectorAll(".size-row").forEach(function (btn) {
        btn.addEventListener("click", function () {
          selectedSize = Number(btn.dataset.si);
          renderSize();
        });
      });
    }

    function renderHeart() {
      const sel = HEART_DATA[selectedHeart];
      bodyEl.innerHTML =
        '<div class="heart-grid">' +
          HEART_DATA.map(function (item, idx) {
            return '<button type="button" class="heart-card' + (idx === selectedHeart ? ' on' : '') + '" data-hi="' + idx + '">' +
              '<div class="heart-ico" id="heart-ico-' + item.id + '" style="color:' + item.color + '">' + HEART_SVG + '</div>' +
              '<strong>' + item.name + '</strong>' +
              '<div class="heart-bpm" style="color:' + item.color + '">' + item.bpm + ' <small>次/分</small></div>' +
            '</button>';
          }).join("") +
        '</div>' +
        '<div class="heart-ecg-wrap">' +
          '<div class="heart-ecg-head"><strong>实时心电波形 · ' + sel.name + '（' + sel.bpm + ' 次/分）</strong><span>点上方动物切换波形</span></div>' +
          '<canvas id="heart-ecg" width="700" height="110" aria-label="动物心跳波形"></canvas>' +
          '<p class="heart-note">' + sel.note + '</p>' +
        '</div>';

      bodyEl.querySelectorAll(".heart-card").forEach(function (btn) {
        btn.addEventListener("click", function () {
          selectedHeart = Number(btn.dataset.hi);
          renderHeart();
        });
      });
    }

    function renderSub() {
      racing = false;
      if (subTab === "speed") renderSpeed();
      else if (subTab === "size") renderSize();
      else renderHeart();
    }

    document.getElementById("rec-pills").addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-sub]");
      if (!btn) return;
      subTab = btn.dataset.sub;
      document.querySelectorAll("#rec-pills .p1-pill").forEach(function (b) {
        b.classList.toggle("on", b === btn);
      });
      renderSub();
    });

    renderSub();

    function recLoop(now) {
      requestAnimationFrame(recLoop);
      const panel = document.getElementById("panel-super");
      if (root.hidden || (panel && !panel.classList.contains("active"))) return;
      const t = now * 0.001;

      if (subTab === "speed" && racing) {
        const elapsed = (now - raceStart) / 1000; // 4.5s for fastest to cross 100%
        SPEED_DATA.forEach(function (item) {
          const el = document.getElementById("race-fill-" + item.id);
          if (!el) return;
          const speedPctPerSec = (item.val / 320) * 26;
          const pct = Math.min(100, Math.max(1.5, elapsed * Math.max(speedPctPerSec, 0.35)));
          el.style.width = pct.toFixed(1) + "%";
        });
      } else if (subTab === "heart") {
        // Pulse all 5 hearts proportionally
        HEART_DATA.forEach(function (item) {
          const el = document.getElementById("heart-ico-" + item.id);
          if (!el) return;
          // Visual frequency capped cleanly so 1200bpm looks excitedly rapid without strobing
          const hz = Math.min(5.5, Math.max(0.14, item.bpm / 60));
          const phase = (t * hz) % 1;
          const beat = phase < 0.16 ? 1 + Math.sin((phase / 0.16) * Math.PI) * 0.28 : 1;
          el.style.transform = "scale(" + beat.toFixed(3) + ")";
        });

        // Draw animated ECG for selected animal
        const ecg = document.getElementById("heart-ecg");
        if (ecg) {
          const LW = 700, LH = 110;
          const ctx = setupHiDPI(ecg, LW, LH);
          ctx.fillStyle = "#fcfaf4";
          ctx.fillRect(0, 0, LW, LH);
          // Grid
          ctx.strokeStyle = "rgba(22,89,74,0.08)";
          ctx.lineWidth = 1;
          for (let gx = 0; gx < LW; gx += 35) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, LH); ctx.stroke();
          }
          for (let gy = 22; gy < LH; gy += 22) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(LW, gy); ctx.stroke();
          }
          const sel = HEART_DATA[selectedHeart];
          const periodPx = Math.max(32, Math.min(340, 14000 / sel.bpm));
          const shift = (t * 95) % periodPx;
          ctx.strokeStyle = sel.color;
          ctx.lineWidth = 2.6;
          ctx.lineJoin = "round";
          ctx.beginPath();
          for (let x = 0; x <= LW; x += 2) {
            const u = ((x + shift) % periodPx) / periodPx;
            let y = LH * 0.56;
            if (u > 0.14 && u < 0.20) y -= 8 * Math.sin(((u - 0.14) / 0.06) * Math.PI);
            else if (u >= 0.26 && u < 0.30) y += 10 * Math.sin(((u - 0.26) / 0.04) * Math.PI);
            else if (u >= 0.30 && u < 0.36) y -= 42 * Math.sin(((u - 0.30) / 0.06) * Math.PI);
            else if (u >= 0.36 && u < 0.40) y += 14 * Math.sin(((u - 0.36) / 0.04) * Math.PI);
            else if (u >= 0.50 && u < 0.62) y -= 12 * Math.sin(((u - 0.50) / 0.12) * Math.PI);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(recLoop);
  }

  // ========== 3. 神奇变态发育 ==========
  const META_SETS = {
    butterfly: {
      title: "蝴蝶变身记（完全变态发育）",
      img: "./images/storybook/meta-butterfly.webp",
      audio: "ani-meta-butterfly",
      stages: [
        { step: "第 1 阶段", name: "小小的卵", x: 14, y: 38, time: "约 3–5 天", diet: "靠卵里的营养长大", story: "蝴蝶妈妈把一颗颗像小珍珠一样的卵产在嫩叶背面。这样刚孵出来的小宝宝，睁眼就有最新鲜的叶子吃！" },
        { step: "第 2 阶段", name: "贪吃的毛毛虫", x: 36, y: 49, time: "约 2 周", diet: "疯狂啃食树叶", story: "毛毛虫是超级大胃王！它每天不停地吃叶子，身体越长越大，还会脱掉 4–5 次变紧的旧「外衣」。" },
        { step: "第 3 阶段", name: "神秘的蝶蛹", x: 62, y: 44, time: "约 1–2 周", diet: "不吃不喝安静变身", story: "吃饱喝足的毛毛虫倒挂在树枝上结成美丽的绿金色蝶蛹。外表看起来静悄悄，里面正在重组出翅膀、复眼和长吸管！" },
        { step: "第 4 阶段", name: "展翅的蝴蝶", x: 85, y: 48, time: "数周至数月", diet: "用卷曲吸管吸花蜜", story: "蝶蛹裂开，蝴蝶钻出来把皱巴巴的翅膀充血撑平晒干，终于飞向花丛，开启全新的天空旅程！" }
      ]
    },
    frog: {
      title: "青蛙变身记（两栖动物变态发育）",
      img: "./images/storybook/meta-frog.webp",
      audio: "ani-meta-frog",
      stages: [
        { step: "第 1 阶段", name: "果冻般的卵团", x: 15, y: 55, time: "约 1–2 周", diet: "吸收卵黄营养", story: "春天池塘里漂着一团团透明果冻一样的青蛙卵，黑黑的小圆点就是正在发育的小生命，果冻层能保暖又防小鱼偷吃。" },
        { step: "第 2 阶段", name: "游水的小蝌蚪", x: 38, y: 59, time: "约 4–6 周", diet: "啃食水草和藻类", story: "刚孵出的小蝌蚪像一条圆脑袋的小鱼，没有腿，靠长尾巴划水，用鳃在水下呼吸。" },
        { step: "第 3 阶段", name: "长腿的幼蛙", x: 57, y: 58, time: "约 2–4 周", diet: "开始尝试捉小虫", story: "神奇的事情发生啦！蝌蚪先长出两条后腿，再长出前腿，长尾巴慢慢被身体吸收变短，体内长出了能呼吸空气的肺！" },
        { step: "第 4 阶段", name: "登岸的绿青蛙", x: 84, y: 51, time: "数年", diet: "弹射长舌头捉害虫", story: "尾巴完全消失，小青蛙跳上荷叶，既能在水里游泳，又能在陆地上蹦跳，成为池塘里的捕虫小卫士！" }
      ]
    }
  };

  function initMetaLab() {
    const root = document.getElementById("super-meta");
    if (!root || !window.LIFE_P1) return;
    const P1 = window.LIFE_P1;

    let animalKey = "butterfly";
    let stageIdx = 0;

    root.innerHTML =
      '<div class="card p1-card">' +
        '<div class="p1-card-head">' +
          '<div><h2 class="section-title">神奇变态发育</h2><p class="section-sub">拖动下方时间滑块，或者直接点击绘本画面中的小圆点，一步步看清奇妙变身！</p></div>' +
        '</div>' +
        '<div class="p1-pill-row" id="meta-pills">' +
          '<button type="button" class="p1-pill on" data-m="butterfly">蝴蝶变身记</button>' +
          '<button type="button" class="p1-pill" data-m="frog">青蛙变身记</button>' +
        '</div>' +
        '<div class="meta-stage-box">' +
          '<img id="meta-img" src="' + META_SETS.butterfly.img + '" alt="变态发育绘本" />' +
          '<div class="meta-hotspots" id="meta-hotspots"></div>' +
        '</div>' +
        '<div class="meta-slider-bar">' +
          '<label for="meta-range">成长阶段</label>' +
          '<input type="range" id="meta-range" min="0" max="3" step="1" value="0" aria-label="成长阶段滑块" />' +
          '<div class="meta-step-btns" id="meta-step-btns"></div>' +
        '</div>' +
        '<div class="meta-detail" id="meta-detail"></div>' +
      '</div>';

    const imgEl = document.getElementById("meta-img");
    const hsEl = document.getElementById("meta-hotspots");
    const rangeEl = document.getElementById("meta-range");
    const stepBtnsEl = document.getElementById("meta-step-btns");
    const detailEl = document.getElementById("meta-detail");

    function renderMeta() {
      const set = META_SETS[animalKey];
      const st = set.stages[stageIdx];
      imgEl.src = set.img;
      imgEl.alt = set.title;
      rangeEl.value = String(stageIdx);

      hsEl.innerHTML = set.stages.map(function (item, idx) {
        const on = idx === stageIdx;
        return '<button type="button" class="meta-pin' + (on ? ' on' : '') + '" data-si="' + idx + '" style="left:' + item.x + '%;top:' + item.y + '%" aria-label="' + item.step + '：' + item.name + '">' +
          '<span>' + (idx + 1) + '</span>' +
        '</button>';
      }).join("");

      stepBtnsEl.innerHTML = set.stages.map(function (item, idx) {
        return '<button type="button" class="meta-step-pill' + (idx === stageIdx ? ' on' : '') + '" data-si="' + idx + '">' + (idx + 1) + '. ' + item.name + '</button>';
      }).join("");

      detailEl.innerHTML =
        '<div class="meta-detail-main">' +
          '<div class="meta-badge">' + st.step + ' · ' + set.title + '</div>' +
          '<h3>' + st.name + '</h3>' +
          '<p>' + st.story + '</p>' +
        '</div>' +
        '<div class="meta-detail-side">' +
          '<div class="meta-kv"><span>持续时间</span><b>' + st.time + '</b></div>' +
          '<div class="meta-kv"><span>吃什么</span><b>' + st.diet + '</b></div>' +
          '<div class="meta-audio">' + P1.audio.btn(set.audio + "-" + (stageIdx + 1), "听本阶段讲解") + '</div>' +
        '</div>';
    }

    document.getElementById("meta-pills").addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-m]");
      if (!btn) return;
      animalKey = btn.dataset.m;
      stageIdx = 0;
      document.querySelectorAll("#meta-pills .p1-pill").forEach(function (b) {
        b.classList.toggle("on", b === btn);
      });
      renderMeta();
    });

    rangeEl.addEventListener("input", function () {
      stageIdx = Number(rangeEl.value);
      renderMeta();
    });

    hsEl.addEventListener("click", function (e) {
      const pin = e.target.closest("button[data-si]");
      if (!pin) return;
      stageIdx = Number(pin.dataset.si);
      renderMeta();
    });

    stepBtnsEl.addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-si]");
      if (!btn) return;
      stageIdx = Number(btn.dataset.si);
      renderMeta();
    });

    renderMeta();
  }

  window.initSuperLab = function () {
    initSensesLab();
    initRecordsLab();
    initMetaLab();
  };
})();
