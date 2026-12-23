/* 生命馆第一期：奇趣动物 + 伪装捉迷藏 + 草原食物网模块（精装博物绘本版） */
(function () {
  "use strict";

  // ====== 0. 绘本级 Canvas 2D 公共工具 ======
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function smoothstep(t) {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  }
  function easeOutBack(t) {
    const x = clamp(t, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  // Deterministic PRNG for organic storybook textures
  function makeRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // HiDPI canvas scaler keeping logical coordinates (lw x lh)
  function setupHiDPI(canvas, lw, lh) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const pw = Math.round(lw * dpr);
    const ph = Math.round(lh * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext("2d");
    // 每帧重置为确定的基准状态：即使上一帧在 ctx.save() 与 restore() 之间抛错，
    // 泄漏的 globalAlpha / 混合模式 / 裁剪区也不会污染后续帧（曾导致画面整片透明发白）。
    if (typeof ctx.reset === "function") {
      ctx.reset();
    } else {
      ctx.restore();
      ctx.save();
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    return ctx;
  }

  // Soft storybook radial glow
  function drawGlow(ctx, x, y, r, innerColor, outerColor) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, innerColor);
    g.addColorStop(1, outerColor || "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle warm vignette for picture-book framing
  function drawVignette(ctx, w, h, color, strength) {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.32, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, color || ("rgba(28,20,12," + (strength || 0.22) + ")"));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // Rounded rectangle helper (fallback-safe)
  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // ====== 1. 奇趣动物主题卡片（支持 Wikimedia 高清实拍与大图弹窗 · 6 大类 36 种） ======
  function ensureEcoPhotoStyles() {
    if (document.getElementById("eco-photo-inline-style")) return;
    const st = document.createElement("style");
    st.id = "eco-photo-inline-style";
    st.textContent =
      "#eco-animals .p1-card-head{flex-direction:column;align-items:stretch;gap:12px}" +
      ".eco-head-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}" +
      ".eco-total-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;background:#e6f2ec;color:#125749;font-size:12px;font-weight:700;letter-spacing:.02em;white-space:nowrap}" +
      "#eco-cat-tabs{display:flex;flex-wrap:wrap;gap:8px;align-items:center}" +
      "#eco-cat-tabs .p1-pill{display:inline-flex;align-items:center;gap:5px}" +
      "#eco-cat-tabs .eco-pill-cnt{font-size:11px;opacity:.75;font-weight:600}" +
      "#eco-cat-tabs .p1-pill.on .eco-pill-cnt{opacity:.92}" +
      ".eco-photo-wrap{position:relative;border-radius:12px;overflow:hidden;background:#e9f1ec;aspect-ratio:16/10;cursor:zoom-in;box-shadow:inset 0 0 0 1px rgba(18,87,73,0.08)}" +
      ".eco-photo-wrap img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .35s ease}" +
      ".eco-photo-wrap:hover img{transform:scale(1.04)}" +
      ".eco-photo-credit{position:absolute;right:6px;bottom:6px;max-width:86%;padding:2px 7px;border-radius:999px;background:rgba(16,28,24,0.62);color:rgba(255,255,255,0.92);font-size:10px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;backdrop-filter:blur(4px);pointer-events:none}" +
      ".eco-photo-modal{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(12,22,19,0.78);backdrop-filter:blur(6px)}" +
      ".eco-photo-modal[hidden]{display:none}" +
      ".eco-photo-dialog{position:relative;max-width:min(860px,94vw);max-height:90vh;background:#fbfcfa;border-radius:18px;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,0.42);display:flex;flex-direction:column}" +
      ".eco-photo-dialog img{max-width:100%;max-height:70vh;object-fit:contain;background:#121b18;display:block}" +
      ".eco-photo-meta{padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}" +
      ".eco-photo-meta h4{margin:0 0 3px;font-size:16px;color:#142f29}" +
      ".eco-photo-meta p{margin:0;font-size:12px;color:#516860}" +
      ".eco-photo-meta a{color:#125749;font-weight:600;text-decoration:underline}" +
      ".eco-photo-close{position:absolute;top:10px;right:10px;width:34px;height:34px;border:none;border-radius:999px;background:rgba(15,25,22,0.72);color:#fff;font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}" +
      ".eco-photo-close:hover{background:rgba(15,25,22,0.92)}";
    document.head.appendChild(st);
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openEcoPhotoModal(info) {
    let modal = document.getElementById("eco-photo-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "eco-photo-modal";
      modal.className = "eco-photo-modal";
      modal.hidden = true;
      modal.innerHTML =
        '<div class="eco-photo-dialog" role="dialog" aria-modal="true">' +
          '<button type="button" class="eco-photo-close" aria-label="关闭">×</button>' +
          '<img id="eco-pm-img" alt="">' +
          '<div class="eco-photo-meta">' +
            '<div><h4 id="eco-pm-title"></h4><p id="eco-pm-credit"></p></div>' +
            '<a id="eco-pm-link" target="_blank" rel="noopener noreferrer">查看 Wikimedia 出处与许可 ↗</a>' +
          '</div>' +
        '</div>';
      modal.addEventListener("click", function (e) {
        if (e.target === modal || e.target.closest(".eco-photo-close")) {
          modal.hidden = true;
        }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !modal.hidden) modal.hidden = true;
      });
      document.body.appendChild(modal);
    }
    const imgEl = document.getElementById("eco-pm-img");
    const titleEl = document.getElementById("eco-pm-title");
    const creditEl = document.getElementById("eco-pm-credit");
    const linkEl = document.getElementById("eco-pm-link");
    imgEl.src = info.src;
    imgEl.alt = info.name || "";
    titleEl.textContent = info.name || "";
    creditEl.textContent = info.credit ? ("摄影 / 来源：" + info.credit + (info.license ? " · " + info.license : "")) : "Wikimedia Commons 实拍图";
    if (info.url) {
      linkEl.href = info.url;
      linkEl.hidden = false;
    } else {
      linkEl.hidden = true;
    }
    modal.hidden = false;
  }

  function initEcoAnimals() {
    const root = document.getElementById("eco-animals");
    if (!root || !window.LIFE_P1) return;
    ensureEcoPhotoStyles();
    const P1 = window.LIFE_P1;
    let cat = "insects";
    let currentList = [];

    const BASE_CATS = [
      { id: "insects", name: "昆虫与节肢", desc: "地球上种类最多的动物家族，会变身、会跳舞、会发冷光，还会看星星导航与种蘑菇！" },
      { id: "deepsea", name: "深海与海洋", desc: "潜入蔚蓝海洋深处，遇见地球最大的蓝鲸、三颗心脏的章鱼、超级拳击手螳螂虾与奶爸海马。" },
      { id: "herps", name: "两栖与爬行", desc: "从水陆大变身的青蛙、超强再生的美西螈，到独立转眼的变色龙、科莫多巨蜥与百年象龟。" },
      { id: "mammals", name: "奇妙哺乳动物", desc: "会下蛋的鸭嘴兽、披着鳞甲的穿山甲、慢动作冠军树懒、牵手睡觉的海獭与草原哨兵狐獴！" },
      { id: "extreme", name: "极地与沙漠", desc: "在零下 50°C 的南极冰原与滚烫撒哈拉沙漠，看帝企鹅、北极熊、骆驼与耳廓狐的生存绝技。" },
      { id: "birds", name: "神奇鸟类特技", desc: "会倒着飞的蜂鸟、吃成粉红色的火烈鸟、吹红气球的军舰鸟、万里滑翔的信天翁与静音猫头鹰！" }
    ];

    const totalCount = BASE_CATS.reduce(function (sum, c) {
      return sum + ((P1.ECO_ANIMALS[c.id] || []).length);
    }, 0);

    const CATS = BASE_CATS.concat([
      { id: "all", name: "全部动物", desc: "一次浏览全部 " + BASE_CATS.length + " 大类、共 " + totalCount + " 种奇趣动物，点击任意实拍图可放大查看！" }
    ]);

    function getListForCat(id) {
      if (id === "all") {
        const all = [];
        BASE_CATS.forEach(function (c) {
          (P1.ECO_ANIMALS[c.id] || []).forEach(function (item) { all.push(item); });
        });
        return all;
      }
      return P1.ECO_ANIMALS[id] || [];
    }

    root.innerHTML =
      '<div class="card p1-card">' +
        '<div class="p1-card-head">' +
          '<div class="eco-head-top">' +
            '<div><h2 class="section-title">奇趣动物世界</h2><p class="section-sub" id="eco-cat-desc">' + CATS[0].desc + '</p></div>' +
            '<span class="eco-total-badge">' + BASE_CATS.length + ' 大类 · ' + totalCount + ' 种奇趣动物</span>' +
          '</div>' +
          '<div class="pill-row" id="eco-cat-tabs">' +
            CATS.map(function (c) {
              const cnt = c.id === "all" ? totalCount : (P1.ECO_ANIMALS[c.id] || []).length;
              return '<button type="button" class="p1-pill' + (c.id === cat ? " on" : "") + '" data-cat="' + c.id + '">' + c.name + '<span class="eco-pill-cnt">(' + cnt + ')</span></button>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="eco-grid" id="eco-cards-grid"></div>' +
      '</div>';

    const grid = document.getElementById("eco-cards-grid");
    const descEl = document.getElementById("eco-cat-desc");

    function getAnimalPhoto(a) {
      if (!window.ANIMAL_PHOTOS) return null;
      const key = a.photo || a.id;
      if (key && window.ANIMAL_PHOTOS[key]) return window.ANIMAL_PHOTOS[key];
      return null;
    }

    function renderCat(id) {
      cat = id;
      const meta = CATS.find(function (c) { return c.id === id; }) || CATS[0];
      descEl.textContent = meta.desc;
      document.querySelectorAll("#eco-cat-tabs .p1-pill").forEach(function (b) { b.classList.toggle("on", b.dataset.cat === id); });
      const list = getListForCat(id);
      currentList = list;
      grid.innerHTML = list.map(function (a, idx) {
        const ap = getAnimalPhoto(a);
        let artHtml = "";
        if (ap && ap[1]) {
          const metaObj = ap[0] || {};
          const credit = metaObj.credit || metaObj.author || "";
          artHtml =
            '<div class="eco-photo-wrap" data-pidx="' + idx + '" title="点击查看大图与摄影出处">' +
              '<img src="' + escapeHtml(ap[1]) + '" alt="' + escapeHtml(a.name) + '" loading="lazy">' +
              (credit ? '<span class="eco-photo-credit">' + escapeHtml(credit) + '</span>' : '') +
            '</div>';
        } else {
          artHtml = a.svg || "";
        }
        return '<article class="eco-card">' +
          '<div class="eco-art">' + artHtml + '</div>' +
          '<div class="eco-body">' +
            '<span class="eco-tag">' + a.tag + '</span>' +
            '<h3>' + a.name + '</h3>' +
            '<p>' + a.fact + '</p>' +
            P1.audio.btn(a.audio, "听讲解", a.name + "。" + a.fact) +
          '</div>' +
        '</article>';
      }).join("");
    }

    grid.addEventListener("click", function (e) {
      const wrap = e.target.closest(".eco-photo-wrap[data-pidx]");
      if (!wrap) return;
      const a = currentList[Number(wrap.dataset.pidx)];
      if (!a) return;
      const ap = getAnimalPhoto(a);
      if (!ap || !ap[1]) return;
      const m = ap[0] || {};
      openEcoPhotoModal({
        src: ap[1],
        name: a.name,
        credit: m.credit || m.author || "",
        license: m.license || "",
        url: m.url || m.src || m.source || ""
      });
    });

    document.getElementById("eco-cat-tabs").addEventListener("click", function (e) {
      const b = e.target.closest("[data-cat]");
      if (b) renderCat(b.dataset.cat);
    });
    renderCat("insects");
  }

  // ====== 2A. 伪装捉迷藏：第 1 关（枯叶蝶）与第 2 关（竹节虫）绘本渲染 ======
  const LEAF_FLOOR_ITEMS = (function () {
    const rng = makeRng(202601);
    const leaves = [];
    const palettes = [
      ["#9e5b27", "#763f16", "#b87439"],
      ["#b8782d", "#87531a", "#d4994a"],
      ["#7e4520", "#552b11", "#9b5d33"],
      ["#8f6b36", "#64481f", "#ae8950"],
      ["#6d3822", "#472011", "#8c4f35"],
      ["#a86832", "#7b461d", "#c7894c"]
    ];
    for (let i = 0; i < 92; i++) {
      const x = rng() * 660 - 10;
      const y = rng() * 380 - 10;
      const dTarget = Math.hypot(x - 461, y - 230);
      leaves.push({
        x: x,
        y: y,
        scale: 0.72 + rng() * 0.65,
        rot: rng() * Math.PI * 2,
        kind: i % 3,
        pal: palettes[i % palettes.length],
        curl: (rng() - 0.5) * 0.28,
        spots: Math.floor(rng() * 3),
        underTarget: dTarget < 64
      });
    }
    const twigs = [];
    for (let i = 0; i < 10; i++) {
      twigs.push({
        x: 30 + rng() * 580,
        y: 30 + rng() * 300,
        len: 42 + rng() * 68,
        rot: rng() * Math.PI * 2,
        w: 2.2 + rng() * 2.4
      });
    }
    const acorns = [
      { x: 112, y: 288, rot: 0.42 },
      { x: 256, y: 78, rot: -0.65 },
      { x: 558, y: 98, rot: 0.88 },
      { x: 356, y: 312, rot: -0.25 }
    ];
    const dapple = [];
    for (let i = 0; i < 7; i++) {
      dapple.push({
        x: 70 + rng() * 500,
        y: 40 + rng() * 280,
        rx: 46 + rng() * 50,
        ry: 26 + rng() * 30,
        phase: rng() * Math.PI * 2
      });
    }
    return { leaves: leaves, twigs: twigs, acorns: acorns, dapple: dapple };
  })();

  function drawFallenLeaf(ctx, lf) {
    ctx.save();
    ctx.translate(lf.x, lf.y);
    ctx.rotate(lf.rot);
    ctx.scale(lf.scale, lf.scale);

    ctx.save();
    ctx.translate(3, 4);
    ctx.fillStyle = "rgba(30,17,7,0.34)";
    ctx.beginPath();
    if (lf.kind === 0) {
      ctx.moveTo(-30, 0);
      ctx.bezierCurveTo(-14, -20, 14, -18, 32, 0);
      ctx.bezierCurveTo(14, 18, -14, 20, -30, 0);
    } else if (lf.kind === 1) {
      ctx.moveTo(-32, 0);
      ctx.bezierCurveTo(-24, -16, -12, -10, -8, -20);
      ctx.bezierCurveTo(-2, -12, 8, -22, 16, -12);
      ctx.bezierCurveTo(24, -14, 30, -4, 34, 0);
      ctx.bezierCurveTo(30, 4, 24, 14, 16, 12);
      ctx.bezierCurveTo(8, 22, -2, 12, -8, 20);
      ctx.bezierCurveTo(-12, 10, -24, 16, -32, 0);
    } else {
      ctx.moveTo(-26, 0);
      ctx.lineTo(-14, -14); ctx.lineTo(-18, -22); ctx.lineTo(-4, -16);
      ctx.lineTo(4, -28); ctx.lineTo(10, -14); ctx.lineTo(28, -10);
      ctx.lineTo(16, 0); ctx.lineTo(28, 10); ctx.lineTo(10, 14);
      ctx.lineTo(4, 28); ctx.lineTo(-4, 16); ctx.lineTo(-18, 22); ctx.lineTo(-14, 14);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const g = ctx.createLinearGradient(-32, -16, 32, 16);
    g.addColorStop(0, lf.pal[1]);
    g.addColorStop(0.55, lf.pal[0]);
    g.addColorStop(1, lf.pal[2]);
    ctx.fillStyle = g;
    ctx.strokeStyle = "rgba(48,25,9,0.55)";
    ctx.lineWidth = 1.1;

    ctx.beginPath();
    if (lf.kind === 0) {
      ctx.moveTo(-30, 0);
      ctx.bezierCurveTo(-14, -20, 14, -18, 32, 0);
      ctx.bezierCurveTo(14, 18, -14, 20, -30, 0);
    } else if (lf.kind === 1) {
      ctx.moveTo(-32, 0);
      ctx.bezierCurveTo(-24, -16, -12, -10, -8, -20);
      ctx.bezierCurveTo(-2, -12, 8, -22, 16, -12);
      ctx.bezierCurveTo(24, -14, 30, -4, 34, 0);
      ctx.bezierCurveTo(30, 4, 24, 14, 16, 12);
      ctx.bezierCurveTo(8, 22, -2, 12, -8, 20);
      ctx.bezierCurveTo(-12, 10, -24, 16, -32, 0);
    } else {
      ctx.moveTo(-26, 0);
      ctx.lineTo(-14, -14); ctx.lineTo(-18, -22); ctx.lineTo(-4, -16);
      ctx.lineTo(4, -28); ctx.lineTo(10, -14); ctx.lineTo(28, -10);
      ctx.lineTo(16, 0); ctx.lineTo(28, 10); ctx.lineTo(10, 14);
      ctx.lineTo(4, 28); ctx.lineTo(-4, 16); ctx.lineTo(-18, 22); ctx.lineTo(-14, 14);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(58,31,11,0.52)";
    ctx.lineWidth = 1.25;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-38, 1);
    ctx.quadraticCurveTo(-8, lf.curl * 6, 29, 0);
    ctx.stroke();

    ctx.lineWidth = 0.75;
    ctx.strokeStyle = "rgba(58,31,11,0.36)";
    for (let v = -14; v <= 14; v += 9) {
      ctx.beginPath();
      ctx.moveTo(v, 0); ctx.lineTo(v + 8, -10);
      ctx.moveTo(v, 0); ctx.lineTo(v + 8, 10);
      ctx.stroke();
    }

    if (lf.spots > 0) {
      ctx.fillStyle = "rgba(45,24,10,0.32)";
      ctx.beginPath();
      ctx.arc(6, -5, 1.8, 0, Math.PI * 2);
      if (lf.spots > 1) ctx.arc(-7, 6, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawAcorn(ctx, ac) {
    ctx.save();
    ctx.translate(ac.x, ac.y);
    ctx.rotate(ac.rot);
    ctx.fillStyle = "rgba(25,14,5,0.35)";
    ctx.beginPath();
    ctx.ellipse(2, 4, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    const ng = ctx.createRadialGradient(-2, -2, 1, 0, 0, 12);
    ng.addColorStop(0, "#c78642");
    ng.addColorStop(0.6, "#8c4f1e");
    ng.addColorStop(1, "#572d0d");
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.ellipse(2, 0, 10, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,235,200,0.32)";
    ctx.beginPath();
    ctx.ellipse(4, -3, 4.5, 1.8, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5c3b1e";
    ctx.strokeStyle = "#3a230f";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(-6, 0, 5.5, 8.2, 0, -Math.PI * 0.55, Math.PI * 0.55, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#472c14";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-11, 0); ctx.lineTo(-16, -2);
    ctx.stroke();
    ctx.restore();
  }

  function drawDeadLeafButterfly(ctx, tx, ty, reveal, t) {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(-0.28 + reveal * 0.14);

    const open = smoothstep(reveal);
    const flutter = open > 0.15 ? Math.sin(t * 7.2) * 0.16 * open : 0;

    ctx.fillStyle = "rgba(28,15,6,0.38)";
    ctx.beginPath();
    ctx.ellipse(2, 9, 34 + open * 10, 14 + open * 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (open < 0.99) {
      ctx.save();
      ctx.globalAlpha = 1 - open * 0.85;
      ctx.scale(1, 1 - open * 0.25);

      const wg = ctx.createLinearGradient(-38, -20, 42, 18);
      wg.addColorStop(0, "#75451d");
      wg.addColorStop(0.45, "#9c632b");
      wg.addColorStop(0.8, "#b57b3c");
      wg.addColorStop(1, "#6b3d17");
      ctx.fillStyle = wg;
      ctx.strokeStyle = "#44250c";
      ctx.lineWidth = 1.6;

      ctx.beginPath();
      ctx.moveTo(-42, 10);
      ctx.lineTo(-32, 6);
      ctx.bezierCurveTo(-28, -20, 0, -35, 39, -11);
      ctx.bezierCurveTo(32, 4, 24, 18, 4, 24);
      ctx.bezierCurveTo(-14, 28, -28, 20, -34, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#4d2a0e";
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-40, 9);
      ctx.quadraticCurveTo(0, -1, 36, -10);
      ctx.stroke();

      ctx.strokeStyle = "rgba(77,42,14,0.48)";
      ctx.lineWidth = 0.95;
      [[-18, 4, -8, -14], [-4, 0, 8, -18], [12, -4, 22, -16], [-12, 3, -2, 16], [4, -1, 14, 14]].forEach(function (v) {
        ctx.beginPath();
        ctx.moveTo(v[0], v[1]);
        ctx.quadraticCurveTo((v[0] + v[2]) * 0.5, (v[1] + v[3]) * 0.5 - 2, v[2], v[3]);
        ctx.stroke();
      });

      ctx.fillStyle = "rgba(52,29,11,0.45)";
      ctx.beginPath();
      ctx.arc(-6, -9, 2.2, 0, Math.PI * 2);
      ctx.arc(14, 5, 1.8, 0, Math.PI * 2);
      ctx.arc(-18, 12, 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#3a2210";
      ctx.beginPath();
      ctx.ellipse(24, 14, 5.5, 4, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(31, 11, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#3a2210";
      ctx.lineWidth = 1.15;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(33, 9); ctx.quadraticCurveTo(42, 2, 49, -1);
      ctx.moveTo(33, 12); ctx.quadraticCurveTo(43, 10, 50, 12);
      ctx.stroke();
      ctx.fillStyle = "#3a2210";
      ctx.beginPath();
      ctx.arc(49, -1, 1.4, 0, Math.PI * 2);
      ctx.arc(50, 12, 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(22, 17); ctx.lineTo(19, 26); ctx.lineTo(24, 30);
      ctx.moveTo(26, 17); ctx.lineTo(26, 27); ctx.lineTo(32, 30);
      ctx.moveTo(18, 16); ctx.lineTo(12, 24); ctx.lineTo(15, 29);
      ctx.stroke();
      ctx.restore();
    }

    if (open > 0.05) {
      ctx.save();
      ctx.globalAlpha = open;
      const wingSpread = 0.25 + open * 0.75 + flutter;

      [-1, 1].forEach(function (side) {
        ctx.save();
        ctx.scale(1, side * wingSpread);

        const fg = ctx.createLinearGradient(-12, 0, 38, -36);
        fg.addColorStop(0, "#1d4ea8");
        fg.addColorStop(0.45, "#2f74d8");
        fg.addColorStop(0.55, "#f58c1f");
        fg.addColorStop(0.76, "#ffb738");
        fg.addColorStop(0.84, "#242838");
        fg.addColorStop(1, "#181a24");
        ctx.fillStyle = fg;
        ctx.strokeStyle = "#181b26";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.bezierCurveTo(10, -28, 34, -44, 46, -24);
        ctx.bezierCurveTo(44, -8, 28, -2, 8, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fffaf0";
        ctx.beginPath();
        ctx.arc(36, -24, 2.5, 0, Math.PI * 2);
        ctx.arc(32, -18, 1.5, 0, Math.PI * 2);
        ctx.fill();

        const hg = ctx.createRadialGradient(-4, -10, 2, -6, -12, 34);
        hg.addColorStop(0, "#2f78de");
        hg.addColorStop(0.72, "#1c4a9e");
        hg.addColorStop(1, "#2a3954");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.moveTo(4, -2);
        ctx.bezierCurveTo(12, -22, -12, -34, -30, -18);
        ctx.lineTo(-39, -15);
        ctx.lineTo(-28, -9);
        ctx.bezierCurveTo(-20, -2, -8, -1, 4, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      ctx.fillStyle = "#231c1a";
      ctx.beginPath();
      ctx.ellipse(-6, 0, 16, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(10, 0, 6, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(17, 0, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#231c1a";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(19, -2); ctx.quadraticCurveTo(28, -10, 35, -12);
      ctx.moveTo(19, 2); ctx.quadraticCurveTo(28, 10, 35, 12);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawCamoLeafScene(ctx, w, h, tx, ty, reveal, t) {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#694422");
    bg.addColorStop(0.5, "#7d5129");
    bg.addColorStop(1, "#553418");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    [
      [88, 92, 64, 38], [520, 68, 72, 42], [290, 298, 86, 44], [568, 304, 60, 34]
    ].forEach(function (m) {
      drawGlow(ctx, m[0], m[1], m[2], "rgba(96,120,56,0.38)", "rgba(96,120,56,0)");
    });

    ctx.lineCap = "round";
    LEAF_FLOOR_ITEMS.twigs.forEach(function (tw) {
      ctx.save();
      ctx.translate(tw.x, tw.y);
      ctx.rotate(tw.rot);
      ctx.strokeStyle = "rgba(32,18,7,0.35)";
      ctx.lineWidth = tw.w + 1.2;
      ctx.beginPath(); ctx.moveTo(-tw.len * 0.5, 2); ctx.lineTo(tw.len * 0.5, 2); ctx.stroke();
      ctx.strokeStyle = "#5b3b1e";
      ctx.lineWidth = tw.w;
      ctx.beginPath(); ctx.moveTo(-tw.len * 0.5, 0); ctx.lineTo(tw.len * 0.5, 0); ctx.stroke();
      ctx.strokeStyle = "rgba(166,124,78,0.45)";
      ctx.lineWidth = tw.w * 0.35;
      ctx.beginPath(); ctx.moveTo(-tw.len * 0.45, -tw.w * 0.25); ctx.lineTo(tw.len * 0.45, -tw.w * 0.25); ctx.stroke();
      ctx.restore();
    });

    LEAF_FLOOR_ITEMS.leaves.forEach(function (lf, idx) {
      if (idx < 56 || lf.underTarget) drawFallenLeaf(ctx, lf);
    });
    LEAF_FLOOR_ITEMS.acorns.forEach(function (ac) { drawAcorn(ctx, ac); });
    LEAF_FLOOR_ITEMS.leaves.forEach(function (lf, idx) {
      if (idx >= 56 && !lf.underTarget) drawFallenLeaf(ctx, lf);
    });

    drawDeadLeafButterfly(ctx, tx, ty, reveal, t);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    LEAF_FLOOR_ITEMS.dapple.forEach(function (d) {
      const pulse = 0.78 + 0.22 * Math.sin(t * 0.8 + d.phase);
      const dx = d.x + Math.sin(t * 0.4 + d.phase) * 5;
      const g = ctx.createRadialGradient(dx, d.y, 4, dx, d.y, d.rx);
      g.addColorStop(0, "rgba(255,224,148," + (0.24 * pulse).toFixed(3) + ")");
      g.addColorStop(1, "rgba(255,210,120,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(dx, d.y, d.rx, d.ry, -0.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    drawVignette(ctx, w, h, "rgba(38,20,6,0.34)");
  }

  // ====== 第 2 关：树枝丛 · 找竹节虫（葱郁林间灌木枝叶） ======
  function drawWoodBranch(ctx, x1, y1, cx, cy, x2, y2, w1, w2, colorMain, colorLight) {
    const steps = 18;
    const leftPts = [], rightPts = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const mu = 1 - u;
      const px = mu * mu * x1 + 2 * mu * u * cx + u * u * x2;
      const py = mu * mu * y1 + 2 * mu * u * cy + u * u * y2;
      const dx = 2 * mu * (cx - x1) + 2 * u * (x2 - cx);
      const dy = 2 * mu * (cy - y1) + 2 * u * (y2 - cy);
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const halfW = lerp(w1, w2, u) * 0.5;
      leftPts.push([px + nx * halfW, py + ny * halfW]);
      rightPts.push([px - nx * halfW, py - ny * halfW]);
    }
    ctx.fillStyle = colorMain;
    ctx.beginPath();
    ctx.moveTo(leftPts[0][0], leftPts[0][1]);
    for (let i = 1; i <= steps; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
    for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
    ctx.closePath();
    ctx.fill();

    // Round cap at start so forks join cleanly
    ctx.beginPath();
    ctx.arc(x1, y1, w1 * 0.48, 0, Math.PI * 2);
    ctx.fill();

    // Sunward bark highlight
    ctx.strokeStyle = colorLight;
    ctx.lineWidth = Math.max(1.2, w2 * 0.34);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1 - w1 * 0.16);
    ctx.quadraticCurveTo(cx, cy - lerp(w1, w2, 0.5) * 0.16, x2, y2 - w2 * 0.14);
    ctx.stroke();

    // Subtle bark lenticels
    ctx.fillStyle = "rgba(44,29,14,0.42)";
    for (let k = 0.2; k <= 0.85; k += 0.22) {
      const mk = 1 - k;
      const kx = mk * mk * x1 + 2 * mk * k * cx + k * k * x2;
      const ky = mk * mk * y1 + 2 * mk * k * cy + k * k * y2;
      ctx.beginPath();
      ctx.ellipse(kx, ky, 3.0, 1.4, Math.atan2(y2 - y1, x2 - x1), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawShrubLeaf(ctx, x, y, rot, scale, shade, sway) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot + sway);
    ctx.scale(scale, scale);

    // Subtle petiole stem
    ctx.strokeStyle = "#4d7334";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(2, 0); ctx.stroke();

    const g = ctx.createLinearGradient(0, 0, 44, 0);
    if (shade === 0) {
      g.addColorStop(0, "#3b7a3c"); g.addColorStop(0.55, "#59a14c"); g.addColorStop(1, "#82c464");
    } else if (shade === 1) {
      g.addColorStop(0, "#2f6633"); g.addColorStop(0.55, "#488c43"); g.addColorStop(1, "#6fb359");
    } else {
      g.addColorStop(0, "#508a3b"); g.addColorStop(0.55, "#77b54e"); g.addColorStop(1, "#a6d66d");
    }
    ctx.fillStyle = g;
    ctx.strokeStyle = "rgba(28,64,29,0.52)";
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(10, -14, 30, -13, 46, 0);
    ctx.bezierCurveTo(30, 13, 10, 14, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(225,248,195,0.48)";
    ctx.lineWidth = 1.05;
    ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(41, 0); ctx.stroke();
    ctx.lineWidth = 0.65;
    for (let vx = 10; vx <= 32; vx += 8) {
      ctx.beginPath();
      ctx.moveTo(vx, 0); ctx.lineTo(vx + 6, -7);
      ctx.moveTo(vx, 0); ctx.lineTo(vx + 6, 7);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStickInsect(ctx, tx, ty, reveal, t) {
    ctx.save();
    const open = smoothstep(reveal);
    const sway = Math.sin(t * 2.1) * 0.025 + (open > 0.1 ? Math.sin(t * 6.5) * 0.06 * open : 0);
    const stepShift = open * Math.sin(t * 4.5) * 4.5;
    ctx.translate(tx + stepShift * Math.cos(-0.56), ty + stepShift * Math.sin(-0.56));
    ctx.rotate(-0.56 + sway);

    if (open > 0.05) {
      drawGlow(ctx, 0, 0, 56, "rgba(182,245,140," + (0.35 * open).toFixed(3) + ")", "rgba(182,245,140,0)");
    }

    const bodyDark = open > 0.5 ? "#2e7a44" : "#5e4628";
    const bodyMain = open > 0.5 ? "#4aa65c" : "#7a5e39";
    const bodyHi = open > 0.5 ? "#8be086" : "#a38559";

    const walkA = open * Math.sin(t * 7.5) * 4;
    const walkB = open * Math.cos(t * 7.5) * 4;
    ctx.strokeStyle = bodyDark;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Six slender jointed legs gripping the woody twig directly underneath!
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-22, 1); ctx.lineTo(-30, 12 + walkA); ctx.lineTo(-39, 19);
    ctx.moveTo(-20, -1); ctx.lineTo(-27, -14 - walkB); ctx.lineTo(-35, -20);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-1, 1); ctx.lineTo(-4, 14 - walkB); ctx.lineTo(-9, 21);
    ctx.moveTo(1, -1); ctx.lineTo(4, -14 + walkA); ctx.lineTo(9, -22);
    ctx.stroke();

    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.moveTo(22, 1); ctx.lineTo(42, 6 + walkA * 0.4); ctx.lineTo(58, 9);
    ctx.moveTo(22, -1); ctx.lineTo(41, -7 - walkB * 0.4); ctx.lineTo(57, -10);
    ctx.stroke();

    const segs = [
      { x1: -44, x2: -32, w: 3.2 },
      { x1: -32, x2: -18, w: 4.4 },
      { x1: -18, x2: -4, w: 5.0 },
      { x1: -4, x2: 12, w: 5.4 },
      { x1: 12, x2: 24, w: 4.8 }
    ];
    segs.forEach(function (s) {
      ctx.strokeStyle = bodyMain;
      ctx.lineWidth = s.w;
      ctx.beginPath(); ctx.moveTo(s.x1, 0); ctx.lineTo(s.x2, 0); ctx.stroke();
      ctx.strokeStyle = bodyHi;
      ctx.lineWidth = s.w * 0.34;
      ctx.beginPath(); ctx.moveTo(s.x1 + 1, -s.w * 0.24); ctx.lineTo(s.x2 - 1, -s.w * 0.24); ctx.stroke();
      ctx.fillStyle = bodyDark;
      ctx.beginPath(); ctx.ellipse(s.x2, 0, 1.8, s.w * 0.58, 0, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = bodyMain;
    ctx.beginPath(); ctx.ellipse(29, 0, 5.2, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1b1610";
    ctx.beginPath(); ctx.arc(31, -1.9, 1.25, 0, Math.PI * 2); ctx.arc(31, 1.9, 1.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath(); ctx.arc(31.4, -2.2, 0.45, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = bodyDark;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(33, -1); ctx.quadraticCurveTo(46, -4, 62, -3);
    ctx.moveTo(33, 1); ctx.quadraticCurveTo(46, 4, 62, 4);
    ctx.stroke();

    ctx.restore();
  }

  function drawCamoStickScene(ctx, w, h, tx, ty, reveal, t) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#eef7e4");
    bg.addColorStop(0.5, "#cde3c0");
    bg.addColorStop(1, "#89b27a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Out-of-focus sunlit woodland bokeh & soft foliage silhouettes
    [
      [92, 66, 56, "rgba(255,250,214,0.52)"],
      [250, 52, 44, "rgba(255,248,205,0.44)"],
      [480, 74, 68, "rgba(255,252,224,0.48)"],
      [560, 210, 58, "rgba(116,166,94,0.34)"],
      [140, 280, 66, "rgba(86,136,72,0.32)"],
      [385, 195, 52, "rgba(230,245,198,0.38)"]
    ].forEach(function (b) {
      drawGlow(ctx, b[0], b[1], b[2], b[3], "rgba(255,255,255,0)");
    });

    // Soft background foliage clusters for lush depth
    ctx.fillStyle = "rgba(84,132,76,0.22)";
    [[48, 320, 78, 52], [220, 345, 92, 54], [460, 336, 98, 58], [605, 310, 72, 64], [585, 62, 68, 48]].forEach(function (fl) {
      ctx.beginPath(); ctx.ellipse(fl[0], fl[1], fl[2], fl[3], -0.15, 0, Math.PI * 2); ctx.fill();
    });

    // Diagonal canopy sunbeams
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    [[120, 0, 290, 360, 74], [370, 0, 560, 360, 92]].forEach(function (ray, idx) {
      const a = 0.14 + 0.04 * Math.sin(t * 0.7 + idx);
      const rg = ctx.createLinearGradient(ray[0], ray[1], ray[2], ray[3]);
      rg.addColorStop(0, "rgba(255,248,206," + a.toFixed(3) + ")");
      rg.addColorStop(1, "rgba(255,248,206,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(ray[0] - ray[4] * 0.5, ray[1]);
      ctx.lineTo(ray[0] + ray[4] * 0.5, ray[1]);
      ctx.lineTo(ray[2] + ray[4] * 0.9, ray[3]);
      ctx.lineTo(ray[2] - ray[4] * 0.9, ray[3]);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // Soft background branches with soft leaves
    drawWoodBranch(ctx, -12, 136, 170, 98, 380, 22, 8.5, 3.6, "rgba(116,97,70,0.42)", "rgba(166,146,115,0.28)");
    drawWoodBranch(ctx, 250, 372, 420, 245, 654, 158, 10.5, 4.4, "rgba(105,88,63,0.42)", "rgba(155,136,108,0.28)");

    // Main connected foreground shrub limb + naturally joined forks
    drawWoodBranch(ctx, -14, 336, 260, 272, 656, 206, 17, 7.5, "#5c4326", "#9a7a50");
    // Host diagonal branch starting directly from main limb at (88, 304) and curving gracefully under (tx, ty)
    drawWoodBranch(ctx, 88, 304, 210, 198, 370, 82, 12.5, 4.8, "#6a4e2d", "#a58559");
    // Left offshoot joined cleanly to host branch at (154, 246)
    drawWoodBranch(ctx, 154, 246, 104, 184, 46, 104, 7.5, 3.0, "#694d2c", "#9f7f54");
    // Small twig off left offshoot
    drawWoodBranch(ctx, 102, 180, 62, 178, 18, 188, 4.6, 2.0, "#6b502f", "#9e7f56");
    // Center-right main rising branch joined to main limb at (282, 268)
    drawWoodBranch(ctx, 282, 268, 412, 168, 538, 56, 11.5, 4.4, "#624829", "#9d7e53");
    // Side fork joined cleanly at (388, 186)
    drawWoodBranch(ctx, 388, 186, 470, 168, 558, 146, 6.4, 2.6, "#6a4f2e", "#a28257");
    // Lower-right rising fork joined cleanly to main limb at (424, 242)
    drawWoodBranch(ctx, 424, 242, 520, 192, 628, 108, 9.0, 3.6, "#654a2b", "#a08055");
    // Upper-left secondary twig joined at (298, 136)
    drawWoodBranch(ctx, 298, 136, 336, 138, 392, 148, 5.2, 2.2, "#6c5130", "#a4855a");

    // Lush paired botanical leaf clusters along every branch (leaving (tx, ty) unobstructed)
    const leafSpots = [
      // Left branch cluster
      [48, 106, -2.6, 0.92, 0], [52, 108, -1.7, 0.86, 2], [86, 152, -2.7, 0.94, 1], [94, 160, -1.1, 0.84, 0],
      [126, 208, -2.5, 0.88, 2], [26, 186, 2.8, 0.78, 1], [66, 180, 2.2, 0.82, 2],
      // Upper end of host branch (above the stick insect)
      [338, 104, -0.7, 0.96, 2], [362, 86, -1.3, 0.90, 0], [368, 86, -0.25, 0.82, 1],
      [314, 122, -1.9, 0.82, 1], [386, 146, 0.15, 0.84, 2], [356, 142, 0.75, 0.78, 0],
      // Center-right rising branch clusters
      [340, 224, 0.75, 0.90, 1], [356, 212, -1.9, 0.84, 0], [436, 144, -1.8, 0.92, 2], [448, 136, 0.35, 0.90, 1],
      [496, 94, -1.7, 0.94, 0], [504, 88, 0.15, 0.88, 2], [534, 58, -1.0, 0.86, 2], [538, 60, -0.2, 0.80, 0],
      // Side fork & lower-right branch clusters
      [482, 164, -0.65, 0.86, 0], [516, 156, 0.55, 0.84, 1], [554, 146, -0.18, 0.82, 2],
      [482, 214, 0.65, 0.92, 1], [540, 178, -1.7, 0.88, 0], [566, 158, 0.4, 0.92, 2],
      [602, 126, -1.3, 0.90, 0], [622, 112, -0.4, 0.86, 2],
      // Main lower limb leaves
      [64, 314, 0.65, 0.96, 1], [154, 294, 0.5, 0.94, 0], [238, 276, 0.7, 0.92, 2],
      [356, 256, 0.6, 0.90, 0], [496, 234, 0.45, 0.92, 2], [588, 218, 0.55, 0.88, 1]
    ];
    leafSpots.forEach(function (ls, i) {
      const sw = Math.sin(t * 1.8 + i * 0.85) * 0.042;
      drawShrubLeaf(ctx, ls[0], ls[1], ls[2], ls[3], ls[4], sw);
    });

    // Hidden Stick Insect resting naturally right at (tx, ty) along the diagonal twig!
    drawStickInsect(ctx, tx, ty, reveal, t);

    drawVignette(ctx, w, h, "rgba(25,46,24,0.22)");
  }

  // ====== 2B. 伪装捉迷藏：第 3 关（拟态章鱼）、第 4 关（北极狐）与交互控制器 ======
  const REEF_BUBBLES = (function () {
    const rng = makeRng(202603);
    const arr = [];
    for (let i = 0; i < 22; i++) {
      arr.push({ x: 24 + rng() * 592, y: rng() * 320, r: 1.8 + rng() * 4.2, sp: 10 + rng() * 18, ph: rng() * 6.28 });
    }
    return arr;
  })();

  const SNOW_FLAKES = (function () {
    const rng = makeRng(202604);
    const arr = [];
    for (let i = 0; i < 42; i++) {
      arr.push({ x: rng() * 640, y: rng() * 360, r: 1.1 + rng() * 2.4, sp: 12 + rng() * 18, dr: (rng() - 0.5) * 14, ph: rng() * 6.28 });
    }
    return arr;
  })();

  function drawStaghornCoral(ctx, x, y, scale, col1, col2) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const branches = [
      [0, 0, -14, -36, -24, -64],
      [-14, -36, -4, -56, -8, -74],
      [0, 0, 8, -42, 20, -70],
      [8, -42, 26, -50, 36, -64],
      [0, 0, -26, -22, -40, -40]
    ];
    branches.forEach(function (b) {
      ctx.strokeStyle = col1;
      ctx.lineWidth = 8.5;
      ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.quadraticCurveTo(b[2], b[3], b[4], b[5]); ctx.stroke();
      ctx.strokeStyle = col2;
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(b[0] - 1, b[1] - 1); ctx.quadraticCurveTo(b[2] - 1, b[3] - 1, b[4] - 1, b[5] - 1); ctx.stroke();
    });
    ctx.restore();
  }

  function drawSeaKelp(ctx, x, y, h, color, t, ph) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    const sw1 = Math.sin(t * 1.4 + ph) * 9;
    const sw2 = Math.sin(t * 1.4 + ph + 1.2) * 14;
    ctx.bezierCurveTo(x + sw1, y - h * 0.35, x - sw1 * 0.7, y - h * 0.7, x + sw2, y - h);
    ctx.stroke();
    // Leaf blades along stalk
    ctx.fillStyle = color;
    for (let i = 1; i <= 4; i++) {
      const f = i / 5;
      const lx = x + lerp(sw1 * 0.4, sw2, f);
      const ly = y - h * f;
      const side = i % 2 === 0 ? 1 : -1;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(side * 0.65 + sw1 * 0.02);
      ctx.beginPath();
      ctx.ellipse(side * 9, 0, 10, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawReefFish(ctx, x, y, dir, scale, bodyCol, stripeCol) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * scale, scale);
    // Tail fin
    ctx.fillStyle = stripeCol;
    ctx.beginPath();
    ctx.moveTo(-12, 0); ctx.lineTo(-22, -8); ctx.lineTo(-20, 0); ctx.lineTo(-22, 8);
    ctx.closePath();
    ctx.fill();
    // Body
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stripe
    ctx.fillStyle = stripeCol;
    ctx.beginPath();
    ctx.ellipse(-2, 0, 3.2, 7.6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eye
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(7, -2, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#10222b";
    ctx.beginPath(); ctx.arc(7.6, -2, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawSeaFan(ctx, x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    function branch(bx, by, len, ang, depth, w) {
      if (depth <= 0) return;
      const ex = bx + Math.cos(ang) * len;
      const ey = by + Math.sin(ang) * len;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
      branch(ex, ey, len * 0.72, ang - 0.38, depth - 1, w * 0.68);
      branch(ex, ey, len * 0.72, ang + 0.36, depth - 1, w * 0.68);
    }
    branch(0, 0, 26, -Math.PI * 0.5, 4, 4.2);
    ctx.restore();
  }

  function drawMimicOctopus(ctx, tx, ty, reveal, t) {
    ctx.save();
    ctx.translate(tx, ty);
    const open = smoothstep(reveal);

    if (open > 0.05) {
      drawGlow(ctx, 0, 0, 64, "rgba(255,168,110," + (0.36 * open).toFixed(3) + ")", "rgba(255,168,110,0)");
    }

    const mainR = Math.round(lerp(132, 232, open));
    const mainG = Math.round(lerp(64, 92, open));
    const mainB = Math.round(lerp(88, 58, open));
    const darkR = Math.round(lerp(86, 165, open));
    const darkG = Math.round(lerp(36, 48, open));
    const darkB = Math.round(lerp(56, 32, open));
    const spotCol = open > 0.45 ? "rgba(255,232,175,0.78)" : "rgba(176,112,132,0.44)";
    const mainCol = "rgb(" + mainR + "," + mainG + "," + mainB + ")";
    const darkCol = "rgb(" + darkR + "," + darkG + "," + darkB + ")";

    // Natural asymmetric curling tentacles hugging the reef boulder
    const waveAmp = 2.0 + open * 8.5;
    const armDefs = [
      { bx: -22, by: 6, cx: -46, cy: 10, ex: -54, ey: 24, ph: 0.0 },
      { bx: -14, by: 10, cx: -32, cy: 24, ex: -42, ey: 34, ph: 1.1 },
      { bx: -4, by: 12, cx: -12, cy: 28, ex: -18, ey: 38, ph: 2.2 },
      { bx: 8, by: 12, cx: 14, cy: 28, ex: 24, ey: 36, ph: 3.1 },
      { bx: 18, by: 9, cx: 36, cy: 21, ex: 48, ey: 30, ph: 4.0 },
      { bx: 24, by: 4, cx: 46, cy: 6, ex: 56, ey: 18, ph: 5.0 }
    ];
    ctx.lineCap = "round";
    armDefs.forEach(function (a) {
      const wv = Math.sin(t * (2.2 + open * 3.5) + a.ph) * waveAmp;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 9.2;
      ctx.beginPath();
      ctx.moveTo(a.bx, a.by);
      ctx.quadraticCurveTo(a.cx, a.cy + wv * 0.5, a.ex, a.ey + wv);
      ctx.stroke();
      ctx.strokeStyle = mainCol;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(a.bx, a.by);
      ctx.quadraticCurveTo(a.cx, a.cy + wv * 0.5, a.ex, a.ey + wv);
      ctx.stroke();
      ctx.fillStyle = open > 0.4 ? "rgba(255,244,218,0.82)" : "rgba(202,158,170,0.42)";
      for (let s = 0.35; s <= 0.85; s += 0.25) {
        const ms = 1 - s;
        const sx = ms * ms * a.bx + 2 * ms * s * a.cx + s * s * a.ex;
        const sy = ms * ms * a.by + 2 * ms * s * (a.cy + wv * 0.5) + s * s * (a.ey + wv) + 3.0;
        ctx.beginPath(); ctx.arc(sx, sy, 1.7, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Organic asymmetric mantle dome blending into rock texture
    const mg = ctx.createRadialGradient(-10, -18, 4, -2, -6, 38);
    mg.addColorStop(0, open > 0.4 ? "#ff9b5e" : "#a1546d");
    mg.addColorStop(0.65, mainCol);
    mg.addColorStop(1, darkCol);
    ctx.fillStyle = mg;
    ctx.strokeStyle = darkCol;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-27, 6);
    ctx.bezierCurveTo(-34, -12, -24, -31, -4, -30);
    ctx.bezierCurveTo(18, -29, 32, -13, 27, 6);
    ctx.bezierCurveTo(14, 15, -14, 15, -27, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle skin papillae & chromatophore speckles
    ctx.fillStyle = spotCol;
    [[-14, -16, 4.0, 2.3], [10, -17, 4.4, 2.6], [-2, -23, 3.4, 2.0], [-18, -3, 3.0, 2.0], [16, -5, 3.2, 2.0], [2, -10, 3.6, 2.2]].forEach(function (sp) {
      ctx.beginPath(); ctx.ellipse(sp[0], sp[1], sp[2], sp[3], 0.2, 0, Math.PI * 2); ctx.fill();
    });

    // Naturalistic stealthy octopus eyes (subtle amber-ivory iris + horizontal bar pupil)
    const blink = (Math.sin(t * 0.9) > 0.96 && open < 0.5) ? 0.2 : 1;
    [-9.5, 9.5].forEach(function (ex) {
      ctx.fillStyle = darkCol;
      ctx.beginPath(); ctx.ellipse(ex, -4, 6.2, 4.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = open > 0.4 ? "#fff4cf" : "#e3d3b8";
      ctx.beginPath(); ctx.ellipse(ex, -4, 4.5, 3.2 * blink, 0, 0, Math.PI * 2); ctx.fill();
      if (blink > 0.4) {
        ctx.fillStyle = "#1c1f24";
        roundRectPath(ctx, ex - 2.6, -4.9, 5.2, 1.9, 0.9);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.beginPath(); ctx.arc(ex - 1.2, -5.2, 0.85, 0, Math.PI * 2); ctx.fill();
      }
      // Subtle top brow lid
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(ex, -4, 5.4, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    });

    ctx.restore();
  }

  function drawCamoOctopusScene(ctx, w, h, tx, ty, reveal, t) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#3db2bf");
    bg.addColorStop(0.38, "#1f7e99");
    bg.addColorStop(0.78, "#145370");
    bg.addColorStop(1, "#103e56");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Underwater Tyndall sunbeams
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 5; i++) {
      const rx = 70 + i * 125 + Math.sin(t * 0.6 + i) * 14;
      const rw = 36 + (i % 3) * 18;
      const rg = ctx.createLinearGradient(rx, 0, rx + 50, 290);
      rg.addColorStop(0, "rgba(182,248,255,0.22)");
      rg.addColorStop(1, "rgba(182,248,255,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(rx - rw * 0.4, 0); ctx.lineTo(rx + rw * 0.4, 0);
      ctx.lineTo(rx + 65 + rw * 0.9, 295); ctx.lineTo(rx + 65 - rw * 0.9, 295);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Distant layered reef ridges
    ctx.fillStyle = "rgba(14,68,92,0.52)";
    ctx.beginPath();
    ctx.moveTo(0, 268);
    ctx.quadraticCurveTo(95, 198, 195, 245);
    ctx.quadraticCurveTo(315, 180, 440, 236);
    ctx.quadraticCurveTo(550, 192, 640, 248);
    ctx.lineTo(640, 360); ctx.lineTo(0, 360);
    ctx.closePath(); ctx.fill();

    // Swaying kelp fronds & sea fan
    drawSeaKelp(ctx, 38, 294, 122, "#25786c", t, 0.2);
    drawSeaKelp(ctx, 64, 298, 94, "#2f8f7c", t, 1.4);
    drawSeaKelp(ctx, 598, 292, 128, "#216e66", t, 2.3);
    drawSeaKelp(ctx, 570, 296, 88, "#2f8b79", t, 3.5);
    drawSeaFan(ctx, 262, 274, 0.95, "rgba(186,98,136,0.72)");
    drawSeaFan(ctx, 446, 268, 0.85, "rgba(218,128,96,0.68)");

    // Tropical reef fish
    const f1x = ((t * 22 + 120) % 720) - 40;
    const f2x = 680 - ((t * 17 + 260) % 720);
    const f3x = ((t * 14 + 410) % 720) - 40;
    drawReefFish(ctx, f1x, 82 + Math.sin(t * 1.6) * 6, 1, 0.92, "#f4b93e", "#20405a");
    drawReefFish(ctx, f2x, 124 + Math.cos(t * 1.3) * 5, -1, 0.78, "#ff7c5c", "#fff5e0");
    drawReefFish(ctx, f3x, 62 + Math.sin(t * 1.9 + 1) * 4, 1, 0.65, "#64d8e8", "#1d4a7a");

    // Warm sandy ocean floor
    const sandG = ctx.createLinearGradient(0, 266, 0, h);
    sandG.addColorStop(0, "#d4c096");
    sandG.addColorStop(0.55, "#b99e70");
    sandG.addColorStop(1, "#987c52");
    ctx.fillStyle = sandG;
    ctx.beginPath();
    ctx.moveTo(0, 276);
    ctx.quadraticCurveTo(160, 262, 320, 278);
    ctx.quadraticCurveTo(480, 292, 640, 270);
    ctx.lineTo(640, h); ctx.lineTo(0, h);
    ctx.closePath(); ctx.fill();

    // Soft organic wavy sand caustics
    ctx.strokeStyle = "rgba(255,246,216,0.24)";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    for (let r = 0; r < 4; r++) {
      const y = 304 + r * 14;
      ctx.beginPath();
      ctx.moveTo(20 + r * 25, y);
      ctx.bezierCurveTo(170, y - 6, 310, y + 7, 460, y - 4);
      ctx.quadraticCurveTo(550, y + 4, 620, y - 2);
      ctx.stroke();
    }

    // Colorful corals around the reef
    drawStaghornCoral(ctx, 112, 278, 1.0, "#d96a68", "#f7a49c");
    drawStaghornCoral(ctx, 524, 274, 0.94, "#cf7e42", "#f7ba7c");

    // Organic left brain coral boulder with cast shadow & meandering coral grooves
    ctx.fillStyle = "rgba(42,32,20,0.22)";
    ctx.beginPath(); ctx.ellipse(202, 286, 62, 10, 0, 0, Math.PI * 2); ctx.fill();
    const bcG = ctx.createRadialGradient(192, 252, 6, 202, 274, 64);
    bcG.addColorStop(0, "#e5ae6a");
    bcG.addColorStop(0.65, "#b87442");
    bcG.addColorStop(1, "#7d4928");
    ctx.fillStyle = bcG;
    ctx.beginPath();
    ctx.moveTo(144, 282);
    ctx.bezierCurveTo(140, 246, 174, 228, 206, 232);
    ctx.bezierCurveTo(238, 235, 260, 254, 256, 284);
    ctx.quadraticCurveTo(200, 290, 144, 282);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,232,188,0.42)";
    ctx.lineWidth = 2.0;
    for (let b = -34; b <= 34; b += 13) {
      ctx.beginPath();
      ctx.moveTo(202 + b, 278);
      ctx.bezierCurveTo(202 + b + 6, 264, 202 + b - 6, 254, 202 + b + 2, 242);
      ctx.stroke();
    }

    // Organic right plum-violet reef boulder with cast shadow
    ctx.fillStyle = "rgba(42,32,20,0.22)";
    ctx.beginPath(); ctx.ellipse(498, 288, 76, 11, 0, 0, Math.PI * 2); ctx.fill();
    const rrG = ctx.createRadialGradient(482, 252, 8, 498, 278, 78);
    rrG.addColorStop(0, "#96607e");
    rrG.addColorStop(0.65, "#6b3e59");
    rrG.addColorStop(1, "#462339");
    ctx.fillStyle = rrG;
    ctx.beginPath();
    ctx.moveTo(426, 286);
    ctx.bezierCurveTo(432, 242, 466, 226, 504, 232);
    ctx.bezierCurveTo(542, 238, 568, 256, 570, 286);
    ctx.quadraticCurveTo(498, 294, 426, 286);
    ctx.closePath(); ctx.fill();

    // Organic CENTER-LOWER PURPLISH-RED MOTTLED REEF BOULDER hosting the octopus!
    ctx.fillStyle = "rgba(36,24,18,0.26)";
    ctx.beginPath(); ctx.ellipse(360, 294, 96, 12, 0, 0, Math.PI * 2); ctx.fill();
    const hostG = ctx.createRadialGradient(346, 240, 10, 358, 278, 98);
    hostG.addColorStop(0, "#a85a73");
    hostG.addColorStop(0.55, "#833f56");
    hostG.addColorStop(1, "#4f2133");
    ctx.fillStyle = hostG;
    ctx.beginPath();
    ctx.moveTo(266, 290);
    ctx.bezierCurveTo(268, 244, 294, 222, 326, 218);
    ctx.bezierCurveTo(352, 208, 388, 210, 412, 228);
    ctx.bezierCurveTo(436, 240, 448, 262, 452, 290);
    ctx.quadraticCurveTo(358, 300, 266, 290);
    ctx.closePath(); ctx.fill();

    // Mottled mineral texture spots & little reef crevices
    ctx.fillStyle = "rgba(186,120,140,0.34)";
    [[308, 256, 12, 6], [398, 254, 14, 7], [332, 276, 10, 5], [418, 274, 9, 5], [292, 274, 8, 4]].forEach(function (m) {
      ctx.beginPath(); ctx.ellipse(m[0], m[1], m[2], m[3], -0.15, 0, Math.PI * 2); ctx.fill();
    });

    // Hidden Mimic Octopus perched right at (tx, ty)!
    drawMimicOctopus(ctx, tx, ty, reveal, t);

    // Colorful seabed pebbles
    [
      [136, 314, 10, 5, "#9c725a"], [246, 326, 12, 6, "#856a5e"],
      [445, 322, 11, 5, "#7c655c"], [554, 318, 9, 5, "#9e7b62"]
    ].forEach(function (p) {
      ctx.fillStyle = p[4];
      ctx.beginPath(); ctx.ellipse(p[0], p[1], p[2], p[3], 0.1, 0, Math.PI * 2); ctx.fill();
    });

    REEF_BUBBLES.forEach(function (b) {
      const by = ((b.y - t * b.sp) % 310 + 310) % 310;
      const bx = b.x + Math.sin(t * 2.1 + b.ph) * 4;
      ctx.strokeStyle = "rgba(220,250,255,0.52)";
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(bx, by, b.r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath(); ctx.arc(bx - b.r * 0.3, by - b.r * 0.3, b.r * 0.28, 0, Math.PI * 2); ctx.fill();
    });

    drawVignette(ctx, w, h, "rgba(6,28,42,0.34)");
  }

  // ====== 第 4 关：冬日雪原 · 找北极狐（自然肌理雪原与白桦雪石） ======
  function drawArcticFox(ctx, tx, ty, reveal, t) {
    ctx.save();
    ctx.translate(tx, ty);
    const open = smoothstep(reveal);
    const wag = open > 0.05 ? Math.sin(t * 9.5) * 0.24 * open : Math.sin(t * 1.2) * 0.015;
    const headLift = open * -7;

    if (open > 0.05) {
      drawGlow(ctx, 4, 2, 58, "rgba(255,214,132," + (0.38 * open).toFixed(3) + ")", "rgba(255,214,132,0)");
    }

    ctx.fillStyle = "rgba(154,186,210,0.44)";
    ctx.beginPath(); ctx.ellipse(0, 20, 44, 11, 0, 0, Math.PI * 2); ctx.fill();

    const outlineCol = open > 0.35 ? "#c97b28" : "#c6dae8";
    const outlineW = open > 0.35 ? 2.1 : 1.2;

    ctx.save();
    ctx.translate(-26, 8);
    ctx.rotate(wag);
    const tg = ctx.createRadialGradient(-8, -2, 3, -6, 2, 32);
    tg.addColorStop(0, "#ffffff");
    tg.addColorStop(0.75, "#eff7fc");
    tg.addColorStop(1, "#d5e7f3");
    ctx.fillStyle = tg;
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = outlineW;
    ctx.beginPath();
    ctx.moveTo(6, -6);
    ctx.bezierCurveTo(-18, -14, -34, 4, -22, 16);
    ctx.bezierCurveTo(-8, 24, 16, 18, 26, 11);
    ctx.bezierCurveTo(18, 4, 12, -2, 6, -6);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    const bg = ctx.createRadialGradient(-6, -4, 4, -4, 6, 40);
    bg.addColorStop(0, "#ffffff");
    bg.addColorStop(0.72, "#f2f8fc");
    bg.addColorStop(1, "#d6e7f2");
    ctx.fillStyle = bg;
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = outlineW;
    ctx.beginPath(); ctx.ellipse(-5, 6, 32, 19, -0.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#f4f9fd";
    ctx.beginPath(); ctx.ellipse(16, 19, 8.5, 4.5, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.translate(22, -5 + headLift);
    ctx.rotate(-0.08 * open);

    ctx.fillStyle = "#f2f8fc";
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = outlineW;
    ctx.beginPath();
    ctx.moveTo(-8, -10); ctx.quadraticCurveTo(-12, -27, -2, -26); ctx.quadraticCurveTo(3, -24, 3, -12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(218,195,204,0.45)";
    ctx.beginPath(); ctx.ellipse(-4, -18, 2.5, 4.5, -0.15, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(4, -11); ctx.quadraticCurveTo(8, -28, 16, -24); ctx.quadraticCurveTo(18, -18, 13, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(218,195,204,0.45)";
    ctx.beginPath(); ctx.ellipse(11, -17, 2.4, 4.4, 0.25, 0, Math.PI * 2); ctx.fill();

    const hg = ctx.createRadialGradient(0, -3, 2, 2, 0, 18);
    hg.addColorStop(0, "#ffffff");
    hg.addColorStop(0.75, "#f3f9fd");
    hg.addColorStop(1, "#d9eaf5");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.bezierCurveTo(-14, -13, 2, -16, 13, -8);
    ctx.bezierCurveTo(20, -4, 24, 0, 21, 5);
    ctx.bezierCurveTo(16, 11, -8, 13, -13, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#1d252b";
    ctx.beginPath(); ctx.ellipse(21, 2, 3.3, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath(); ctx.arc(20.2, 1.2, 0.9, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#1d252b";
    ctx.strokeStyle = "#1d252b";
    if (open < 0.35) {
      ctx.lineWidth = 1.6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(7, -3, 2.8, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.beginPath(); ctx.arc(7.5, -2.5, 1.4, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(7, -3.5, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(6.2, -4.3, 0.95, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#4b5b66"; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(15, 4.5, 3.2, 0.2, Math.PI * 0.75); ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
  }

  function drawSnowBoulder(ctx, x, y, sc) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    // Soft blue snow shadow
    ctx.fillStyle = "rgba(148,180,206,0.38)";
    ctx.beginPath(); ctx.ellipse(6, 5, 44, 10, 0, 0, Math.PI * 2); ctx.fill();
    // Faceted Arctic granite rock
    ctx.fillStyle = "#7e92a3";
    ctx.beginPath();
    ctx.moveTo(-38, 4); ctx.lineTo(-26, -16); ctx.lineTo(-4, -24); ctx.lineTo(20, -18); ctx.lineTo(38, 2);
    ctx.quadraticCurveTo(0, 8, -38, 4);
    ctx.closePath(); ctx.fill();
    // Darker rock shadow facet
    ctx.fillStyle = "#5f7386";
    ctx.beginPath();
    ctx.moveTo(-4, -24); ctx.lineTo(20, -18); ctx.lineTo(38, 2); ctx.lineTo(4, 5);
    ctx.closePath(); ctx.fill();
    // Organic snow cap draped over top
    ctx.fillStyle = "#f7fbff";
    ctx.beginPath();
    ctx.moveTo(-30, -10);
    ctx.quadraticCurveTo(-18, -26, -4, -26);
    ctx.quadraticCurveTo(12, -26, 26, -14);
    ctx.quadraticCurveTo(14, -7, 2, -12);
    ctx.quadraticCurveTo(-12, -6, -30, -10);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawBirchTwig(ctx, x, y, scale, flip) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip * scale, scale);
    ctx.lineCap = "round";
    // Pale silver-birch bark trunk with subtle dark horizontal marks
    ctx.strokeStyle = "#8a7c73";
    ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-14, -68, -32, -126); ctx.stroke();
    ctx.strokeStyle = "#e3ded8";
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-0.5, 0); ctx.quadraticCurveTo(-14.5, -68, -32.5, -126); ctx.stroke();
    // Graceful slender side twigs
    ctx.strokeStyle = "#7a6c64";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-14, -62); ctx.quadraticCurveTo(10, -86, 28, -106);
    ctx.moveTo(-22, -92); ctx.quadraticCurveTo(-44, -106, -58, -118);
    ctx.moveTo(6, -84); ctx.quadraticCurveTo(22, -88, 36, -84);
    ctx.stroke();
    // Tiny frosted buds
    ctx.fillStyle = "#f4f9fc";
    [[28, -106], [-58, -118], [-32, -126], [36, -84], [-4, -98]].forEach(function (bd) {
      ctx.beginPath(); ctx.arc(bd[0], bd[1], 2.2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawCamoFoxScene(ctx, w, h, tx, ty, reveal, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 195);
    sky.addColorStop(0, "#a9cde4");
    sky.addColorStop(0.55, "#d8eaf5");
    sky.addColorStop(1, "#f7e9df");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    drawGlow(ctx, 515, 76, 86, "rgba(255,244,218,0.75)", "rgba(255,244,218,0)");
    ctx.fillStyle = "#fff9e8";
    ctx.beginPath(); ctx.arc(515, 76, 20, 0, Math.PI * 2); ctx.fill();

    // Natural craggy glacial mountain ridge
    ctx.fillStyle = "#c8dfee";
    ctx.beginPath();
    ctx.moveTo(0, 182);
    ctx.lineTo(52, 138); ctx.lineTo(86, 118); ctx.lineTo(132, 146); ctx.lineTo(175, 160);
    ctx.lineTo(234, 128); ctx.lineTo(278, 104); ctx.lineTo(332, 138); ctx.lineTo(385, 156);
    ctx.lineTo(446, 130); ctx.lineTo(492, 114); ctx.lineTo(548, 142); ctx.lineTo(604, 132); ctx.lineTo(640, 144);
    ctx.lineTo(640, 212); ctx.lineTo(0, 212);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(148,184,210,0.42)";
    [
      [86, 118, 132, 146, 88, 166],
      [278, 104, 332, 138, 272, 164],
      [492, 114, 548, 142, 488, 164]
    ].forEach(function (f) {
      ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(f[2], f[3]); ctx.lineTo(f[4], f[5]); ctx.closePath(); ctx.fill();
    });

    const midSnow = ctx.createLinearGradient(0, 162, 0, 260);
    midSnow.addColorStop(0, "#eff7fc");
    midSnow.addColorStop(1, "#d8e9f4");
    ctx.fillStyle = midSnow;
    ctx.beginPath();
    ctx.moveTo(0, 184);
    ctx.quadraticCurveTo(160, 156, 320, 182);
    ctx.quadraticCurveTo(490, 206, 640, 172);
    ctx.lineTo(640, h); ctx.lineTo(0, h);
    ctx.closePath(); ctx.fill();

    const fgSnow = ctx.createLinearGradient(0, 210, 0, h);
    fgSnow.addColorStop(0, "#fafdff");
    fgSnow.addColorStop(0.55, "#edf6fb");
    fgSnow.addColorStop(1, "#d5e7f3");
    ctx.fillStyle = fgSnow;
    ctx.beginPath();
    ctx.moveTo(0, 224);
    ctx.quadraticCurveTo(130, 198, 250, 228);
    ctx.quadraticCurveTo(420, 266, 640, 218);
    ctx.lineTo(640, h); ctx.lineTo(0, h);
    ctx.closePath(); ctx.fill();

    // Rounded snow mound on the LEFT right beside the Arctic fox!
    const moundG = ctx.createRadialGradient(118, 214, 10, 134, 240, 95);
    moundG.addColorStop(0, "#ffffff");
    moundG.addColorStop(0.7, "#ecf5fb");
    moundG.addColorStop(1, "#cfe2ef");
    ctx.fillStyle = moundG;
    ctx.beginPath(); ctx.ellipse(130, 246, 86, 42, -0.05, Math.PI, 0); ctx.closePath(); ctx.fill();

    // Organic snow-drifted Arctic granite boulders
    drawSnowBoulder(ctx, 448, 252, 0.96);
    drawSnowBoulder(ctx, 518, 270, 0.72);
    drawSnowBoulder(ctx, 344, 286, 0.56);

    // Graceful silver-birch winter branches framing edges
    drawBirchTwig(ctx, 586, 356, 1.05, 1);
    drawBirchTwig(ctx, 44, 348, 0.78, -1);

    // Hidden Arctic Fox curled at exact (tx, ty) = (179.2, 216.0)!
    drawArcticFox(ctx, tx, ty, reveal, t);

    // Wind-sculpted snowdrift contour in foreground
    ctx.fillStyle = "rgba(255,255,255,0.68)";
    ctx.beginPath();
    ctx.moveTo(270, 360);
    ctx.quadraticCurveTo(465, 314, 640, 340);
    ctx.lineTo(640, 360);
    ctx.closePath(); ctx.fill();

    SNOW_FLAKES.forEach(function (sf) {
      const sy = ((sf.y + t * sf.sp) % h + h) % h;
      const sx = ((sf.x + Math.sin(t * 0.9 + sf.ph) * 14 + t * sf.dr * 0.2) % w + w) % w;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.beginPath(); ctx.arc(sx, sy, sf.r, 0, Math.PI * 2); ctx.fill();
    });

    drawVignette(ctx, w, h, "rgba(62,92,118,0.16)");
  }

  // ====== 伪装捉迷藏交互主控 ======
  function initCamoGame() {
    const root = document.getElementById("eco-camo");
    if (!root || !window.LIFE_P1) return;
    const P1 = window.LIFE_P1;
    let lvIdx = 0;
    let found = false;
    let showHint = false;
    let revealProg = 0;
    let missRipples = [];
    let sparkles = [];

    root.innerHTML =
      '<div class="card p1-card">' +
        '<div class="p1-card-head">' +
          '<div><h2 class="section-title">伪装大师捉迷藏</h2><p class="section-sub">动物们靠保护色和拟态藏在画面里，仔细观察，点击你发现的隐藏动物！</p></div>' +
          '<div class="pill-row" id="camo-levels">' +
            P1.CAMO_LEVELS.map(function (lv, i) {
              return '<button type="button" class="p1-pill' + (i === 0 ? " on" : "") + '" data-ci="' + i + '">' + lv.name + '</button>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="camo-layout">' +
          '<div class="camo-stage">' +
            '<canvas id="camo-canvas" width="640" height="360"></canvas>' +
            '<div class="camo-tools">' +
              '<button type="button" class="p1-btn ghost" id="camo-hint-btn">给我一个小提示</button>' +
              '<span id="camo-msg" class="camo-msg">点一点画面，找出隐藏的伪装大师！</span>' +
            '</div>' +
          '</div>' +
          '<div class="camo-info" id="camo-info"></div>' +
        '</div>' +
      '</div>';

    const canvas = document.getElementById("camo-canvas");
    const msgEl = document.getElementById("camo-msg");
    const infoEl = document.getElementById("camo-info");
    const LW = 640, LH = 360;

    function spawnSparkles(cx, cy) {
      sparkles = [];
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + Math.random() * 0.2;
        const sp = 28 + Math.random() * 44;
        sparkles.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          life: 1,
          size: 2.5 + Math.random() * 3.2,
          col: i % 2 === 0 ? "#ffd966" : "#fff7d6"
        });
      }
    }

    function drawOverlay(ctx, lv, tx, ty, t) {
      // Soft click miss feedback ripples
      missRipples = missRipples.filter(function (rp) { return rp.life > 0; });
      missRipples.forEach(function (rp) {
        rp.life -= 0.032;
        const r = 6 + (1 - rp.life) * 24;
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255," + (rp.life * 0.72).toFixed(3) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Pulsing magnifying-glass / dashed golden halo when hint is active
      if (showHint && !found) {
        const pulse = 1 + Math.sin(t * 3.8) * 0.06;
        const rad = 56 * pulse;
        ctx.save();
        drawGlow(ctx, tx, ty, rad + 18, "rgba(255,212,102,0.18)", "rgba(255,212,102,0)");
        ctx.strokeStyle = "#f2a429";
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -t * 18;
        ctx.beginPath();
        ctx.arc(tx, ty, rad, 0, Math.PI * 2);
        ctx.stroke();
        // Little storybook magnifying glass handle on lower-right of ring
        ctx.setLineDash([]);
        ctx.strokeStyle = "#ca7413";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        const hx = tx + rad * 0.72, hy = ty + rad * 0.72;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + 16, hy + 16);
        ctx.stroke();
        ctx.restore();
      }

      // Discovery halo, sparkles & storybook badge when found!
      if (found) {
        const pop = easeOutBack(Math.min(1, revealProg * 1.4));
        const rad = 54 * pop;
        ctx.save();
        ctx.strokeStyle = "rgba(255,248,220,0.9)";
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(tx, ty, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#167a63";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(tx, ty, rad, 0, Math.PI * 2);
        ctx.stroke();

        // Clamp badge position safely inside canvas
        const bx = clamp(tx, 76, LW - 76);
        const by = ty > 102 ? ty - 78 : ty + 72;
        const bw = 122, bh = 28;
        ctx.fillStyle = "rgba(18,87,73,0.94)";
        roundRectPath(ctx, bx - bw * 0.5, by - bh * 0.5, bw, bh, 14);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,242,198,0.85)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 13px 'PingFang SC','Microsoft YaHei',sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("✦ 找到 " + lv.target + "!", bx, by + 0.5);
        ctx.restore();

        // Golden discovery sparkles
        sparkles = sparkles.filter(function (sp) { return sp.life > 0; });
        sparkles.forEach(function (sp) {
          sp.x += sp.vx * 0.016;
          sp.y += sp.vy * 0.016;
          sp.vx *= 0.96;
          sp.vy *= 0.96;
          sp.life -= 0.02;
          // life 衰减到 0 以下时半径为负，arc() 会抛 IndexSizeError；已消亡的星光直接跳过
          if (sp.life <= 0) return;
          ctx.save();
          try {
            ctx.globalAlpha = clamp(sp.life, 0, 1);
            ctx.fillStyle = sp.col;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, Math.max(0, sp.size * sp.life), 0, Math.PI * 2);
            ctx.fill();
          } finally {
            ctx.restore();
          }
        });
        sparkles = sparkles.filter(function (sp) { return sp.life > 0; });
      }
    }

    function drawFrame(t) {
      const ctx = setupHiDPI(canvas, LW, LH);
      ctx.save();
      try {
        drawFrameInner(ctx, t);
      } catch (err) {
        if (window.console && console.warn) console.warn("[eco-camo] draw error:", err);
      } finally {
        // 无论是否出错，都把状态栈恢复到帧起点，避免状态泄漏
        ctx.restore();
      }
    }

    function drawFrameInner(ctx, t) {
      const lv = P1.CAMO_LEVELS[lvIdx];
      const tx = lv.tx * LW, ty = lv.ty * LH;

      if (found && revealProg < 1) {
        revealProg = Math.min(1, revealProg + 0.035);
      }

      ctx.clearRect(0, 0, LW, LH);
      if (lv.id === "leaf") drawCamoLeafScene(ctx, LW, LH, tx, ty, revealProg, t);
      else if (lv.id === "stick") drawCamoStickScene(ctx, LW, LH, tx, ty, revealProg, t);
      else if (lv.id === "octopus") drawCamoOctopusScene(ctx, LW, LH, tx, ty, revealProg, t);
      else drawCamoFoxScene(ctx, LW, LH, tx, ty, revealProg, t);

      drawOverlay(ctx, lv, tx, ty, t);
    }

    function renderInfo() {
      const lv = P1.CAMO_LEVELS[lvIdx];
      if (!found) {
        infoEl.innerHTML =
          '<div class="fossil-card locked">' +
            '<span class="fc-badge">寻找目标</span>' +
            '<h3>' + lv.target + '</h3>' +
            '<p>这位伪装高手就藏在左侧画面里！点中它就能解锁它的隐身秘诀。</p>' +
            (showHint ? '<div class="fc-tip">' + lv.hint + '</div>' : '') +
          '</div>';
      } else {
        infoEl.innerHTML =
          '<div class="fossil-card unlocked">' +
            '<span class="fc-badge ok">眼力超群 · 找到啦！</span>' +
            '<h3>' + lv.target + '</h3>' +
            '<p class="fc-story">' + lv.fact + '</p>' +
            '<div class="fc-actions">' + P1.audio.btn(lv.audio, "听伪装秘诀", lv.target + "。" + lv.fact) + '</div>' +
          '</div>';
      }
    }

    function setLevel(i) {
      lvIdx = i;
      found = false;
      showHint = false;
      revealProg = 0;
      missRipples = [];
      sparkles = [];
      document.querySelectorAll("#camo-levels .p1-pill").forEach(function (b, bi) { b.classList.toggle("on", bi === i); });
      msgEl.textContent = "仔细观察画面，点击找出隐藏的「" + P1.CAMO_LEVELS[i].target + "」！";
      drawFrame(performance.now() * 0.001);
      renderInfo();
    }

    canvas.addEventListener("click", function (e) {
      if (found) return;
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const lv = P1.CAMO_LEVELS[lvIdx];
      const dist = Math.hypot(nx - lv.tx, ny - lv.ty);
      if (dist <= lv.tr) {
        found = true;
        revealProg = 0.08;
        spawnSparkles(lv.tx * LW, lv.ty * LH);
        msgEl.textContent = "太厉害了！你一眼就识破了「" + lv.target + "」的伪装！";
        renderInfo();
      } else {
        missRipples.push({ x: nx * LW, y: ny * LH, life: 1 });
        msgEl.textContent = "再仔细瞧瞧，那儿只是背景哦！也可以点「给我一个小提示」。";
      }
    });

    document.getElementById("camo-hint-btn").addEventListener("click", function () {
      showHint = true;
      msgEl.textContent = P1.CAMO_LEVELS[lvIdx].hint;
      renderInfo();
    });
    document.getElementById("camo-levels").addEventListener("click", function (e) {
      const b = e.target.closest("[data-ci]");
      if (b) setLevel(Number(b.dataset.ci));
    });

    setLevel(0);
    function camoLoop(now) {
      requestAnimationFrame(camoLoop);
      const panel = document.getElementById("panel-eco");
      if (root.hidden || (panel && !panel.classList.contains("active"))) return;
      drawFrame(now * 0.001);
    }
    requestAnimationFrame(camoLoop);
  }

  // ====== 3. 草原食物网平衡（精装博物绘本 HiDPI Canvas 2D） ======
  function initFoodWeb() {
    const root = document.getElementById("eco-foodweb");
    if (!root || !window.LIFE_P1) return;
    const P1 = window.LIFE_P1;

    let grass = 60, rabbits = 26, foxes = 8;
    let running = true;
    let history = [{ g: grass, r: rabbits, f: foxes }];
    let stepTick = 0;

    root.innerHTML =
      '<div class="card p1-card">' +
        '<div class="p1-card-head">' +
          '<div><h2 class="section-title">草原食物网平衡实验室</h2><p class="section-sub">太阳 → 青草 → 兔子 → 狐狸 → 分解者。试着增减某一种生物的数量，看看整片草原会发生什么连锁反应！</p></div>' +
          P1.audio.btn("p1-foodweb-intro", "听生态规律", "在草原食物网里，阳光滋养青草，兔子吃青草，狐狸捕食兔子，蘑菇和细菌把落叶和动物遗体分解变回土壤养分。任何一种生物太多或太少，都会像多米诺骨牌一样带动整个生态系统上下波动！") +
        '</div>' +
        '<div class="fw-chain">' +
          '<span class="fw-node sun">☀ 太阳能量</span><i>→</i>' +
          '<span class="fw-node grass">🌿 青草（生产者）</span><i>→</i>' +
          '<span class="fw-node rabbit">🐇 兔子（植食动物）</span><i>→</i>' +
          '<span class="fw-node fox">🦊 狐狸（肉食动物）</span><i>→</i>' +
          '<span class="fw-node fungi">🍄 蘑菇细菌（分解者）</span>' +
        '</div>' +
        '<div class="fw-layout">' +
          '<div class="fw-visual">' +
            '<canvas id="fw-meadow" width="580" height="220"></canvas>' +
            '<canvas id="fw-chart" width="580" height="145"></canvas>' +
            '<div class="fw-comment" id="fw-comment"></div>' +
          '</div>' +
          '<div class="fw-panel">' +
            '<div class="fw-ctrl grass"><div><b>🌿 青草</b><span id="fw-n-grass">60</span></div><div class="fw-btns"><button type="button" data-k="grass" data-d="-15">− 减少</button><button type="button" data-k="grass" data-d="15">+ 增加</button></div></div>' +
            '<div class="fw-ctrl rabbit"><div><b>🐇 兔子</b><span id="fw-n-rabbit">26</span></div><div class="fw-btns"><button type="button" data-k="rabbits" data-d="-10">− 减少</button><button type="button" data-k="rabbits" data-d="10">+ 增加</button></div></div>' +
            '<div class="fw-ctrl fox"><div><b>🦊 狐狸</b><span id="fw-n-fox">8</span></div><div class="fw-btns"><button type="button" data-k="foxes" data-d="-5">− 减少</button><button type="button" data-k="foxes" data-d="5">+ 增加</button></div></div>' +
            '<div class="fw-actions">' +
              '<button type="button" class="p1-btn primary" id="fw-toggle">暂停推演</button>' +
              '<button type="button" class="p1-btn ghost" id="fw-reset">恢复生态平衡</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const meadowC = document.getElementById("fw-meadow");
    const chartC = document.getElementById("fw-chart");
    const commentEl = document.getElementById("fw-comment");
    const MW = 580, MH = 220;
    const CW = 580, CH = 145;

    // Pre-seeded organic positions for meadow grass tufts, rabbits, foxes & nutrient motes
    const rng = makeRng(202605);
    const GRASS_SPOTS = [];
    for (let i = 0; i < 64; i++) {
      GRASS_SPOTS.push({
        x: 24 + rng() * (MW - 48),
        y: 102 + rng() * 94,
        sc: 0.75 + rng() * 0.55,
        flower: rng() < 0.28 ? (rng() < 0.5 ? "#fffdf2" : "#ffe26a") : null,
        ph: rng() * 6.28
      });
    }
    const RABBIT_SLOTS = [];
    for (let i = 0; i < 24; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      RABBIT_SLOTS.push({
        x0: ((i + 0.5) / 24) * MW + (rng() - 0.5) * 32,
        y: 112 + rng() * 82,
        dir: dir,
        speed: 14 + rng() * 14,
        hopRate: 3.4 + rng() * 1.4,
        ph: rng() * 6.28,
        fur: i % 3 === 0 ? "#efe8dc" : "#ffffff"
      });
    }
    const FOX_SLOTS = [];
    for (let i = 0; i < 12; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      FOX_SLOTS.push({
        x0: ((i + 0.5) / 12) * MW + (rng() - 0.5) * 44,
        y: 118 + rng() * 76,
        dir: dir,
        speed: 24 + rng() * 18,
        strideRate: 5.8 + rng() * 1.6,
        ph: rng() * 6.28
      });
    }
    const NUTRIENT_MOTES = [];
    for (let i = 0; i < 14; i++) {
      const side = i < 7 ? (24 + rng() * 66) : (MW - 90 + rng() * 66);
      NUTRIENT_MOTES.push({ x: side, yOff: rng(), sp: 0.22 + rng() * 0.18, ph: rng() * 6.28 });
    }

    function updateNumbers() {
      document.getElementById("fw-n-grass").textContent = Math.round(grass);
      document.getElementById("fw-n-rabbit").textContent = Math.round(rabbits);
      document.getElementById("fw-n-fox").textContent = Math.round(foxes);
      if (grass < 18) commentEl.textContent = "青草快被啃光啦！兔子因为缺少食物会慢慢减少，等兔子变少，青草就会重新长出来。";
      else if (rabbits > 55) commentEl.textContent = "兔子数量暴增！它们正在飞快消耗青草，同时也会让狐狸吃得饱饱、数量上升！";
      else if (foxes > 22) commentEl.textContent = "狐狸太多啦！兔子被大量捕食，接下来狐狸自己也会因为猎物变少而回落。";
      else if (foxes < 3 && rabbits > 15) commentEl.textContent = "缺少天敌狐狸！兔子正在快速繁殖，小心草原被吃秃哦！";
      else commentEl.textContent = "草原正处于健康的动态平衡中：青草茂盛，兔子和狐狸数量此消彼长、生生不息！";
    }

    function stepEco() {
      const dG = 0.085 * grass * (1 - grass / 100) - 0.0022 * grass * rabbits + 0.35;
      const dR = 0.0024 * grass * rabbits - 0.042 * rabbits - 0.0085 * rabbits * foxes;
      const dF = 0.0032 * rabbits * foxes - 0.072 * foxes;
      grass = clamp(grass + dG, 6, 100);
      rabbits = clamp(rabbits + dR, 2, 85);
      foxes = clamp(foxes + dF, 1, 40);
      history.push({ g: grass, r: rabbits, f: foxes });
      if (history.length > 90) history.shift();
      updateNumbers();
    }

    function drawCloud(ctx, x, y, sc) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      ctx.fillStyle = "rgba(255,253,246,0.88)";
      ctx.beginPath();
      ctx.arc(-18, 4, 12, 0, Math.PI * 2);
      ctx.arc(-4, -3, 16, 0, Math.PI * 2);
      ctx.arc(14, 1, 13, 0, Math.PI * 2);
      ctx.arc(26, 6, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(198,220,235,0.28)";
      ctx.beginPath();
      ctx.ellipse(4, 11, 28, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawGrassTuft(ctx, g, time) {
      const sway = Math.sin(time * 2.1 + g.x * 0.03 + g.ph) * 2.6;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.scale(g.sc, g.sc);
      ctx.lineCap = "round";

      // Shadowed base
      ctx.fillStyle = "rgba(30,72,34,0.18)";
      ctx.beginPath();
      ctx.ellipse(0, 1, 8, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // 5 curved blades
      const blades = [
        [-6, -10, "#2f783b", 2.0],
        [-3, -15, "#429647", 2.2],
        [0, -17, "#58b252", 2.2],
        [4, -14, "#3b8a42", 2.1],
        [7, -9, "#6bc45c", 1.8]
      ];
      blades.forEach(function (b) {
        ctx.strokeStyle = b[2];
        ctx.lineWidth = b[3];
        ctx.beginPath();
        ctx.moveTo(b[0] * 0.25, 0);
        ctx.quadraticCurveTo(b[0] * 0.6 + sway * 0.4, b[1] * 0.55, b[0] + sway, b[1]);
        ctx.stroke();
      });

      // Occasional tiny meadow daisy
      if (g.flower) {
        const fx = 2 + sway * 0.9, fy = -16;
        ctx.fillStyle = g.flower;
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * 2.2, fy + Math.sin(a) * 2.2, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#f2b830";
        ctx.beginPath();
        ctx.arc(fx, fy, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawRabbit(ctx, x, y, dir, hop, furCol, scale) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Soft ground shadow (shrinks as rabbit hops!)
      const shScale = 1 - hop * 0.032;
      ctx.fillStyle = "rgba(32,64,34,0.24)";
      ctx.beginPath();
      ctx.ellipse(0, 3, 12 * shScale, 3.6 * shScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(0, -hop);
      ctx.scale(dir, 1);

      // Fluffy round cotton tail
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#8a7c6d";
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(-11.5, -5.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Hind haunch & foot
      ctx.fillStyle = furCol;
      ctx.beginPath();
      ctx.ellipse(-5, -4, 7.5, 5.8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-4, 0.5, 5.5, 2.3, hop > 2 ? 0.35 : 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Plump body
      ctx.fillStyle = furCol;
      ctx.beginPath();
      ctx.ellipse(-1, -6.5, 10.5, 6.8, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Front paw
      ctx.beginPath();
      ctx.ellipse(6.5, -0.5, 3.4, 2.0, hop > 2 ? -0.4 : 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tall ears (back ear + front ear with pink inner)
      ctx.fillStyle = furCol;
      ctx.beginPath();
      ctx.ellipse(6, -18.5, 2.6, 7.2, -0.18, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(9.5, -18.5, 2.7, 7.5, 0.14, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f2b8bd";
      ctx.beginPath();
      ctx.ellipse(9.6, -18.2, 1.2, 4.6, 0.14, 0, Math.PI * 2);
      ctx.fill();

      // Head
      ctx.fillStyle = furCol;
      ctx.beginPath();
      ctx.ellipse(9.5, -10.5, 6.2, 5.2, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bright eye + catchlight + pink nose
      ctx.fillStyle = "#261f1b";
      ctx.beginPath();
      ctx.arc(11.4, -11.4, 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(11.9, -11.9, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e88a96";
      ctx.beginPath();
      ctx.arc(15.4, -10.2, 1.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawFox(ctx, x, y, dir, stride, scale) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Soft ground shadow
      ctx.fillStyle = "rgba(32,64,34,0.24)";
      ctx.beginPath();
      ctx.ellipse(0, 3, 18, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(dir, 1);
      const bob = Math.abs(Math.sin(stride)) * 1.8;
      ctx.translate(0, -bob);

      // Dark-socked trotting legs
      const l1 = Math.sin(stride) * 5;
      const l2 = Math.sin(stride + Math.PI) * 5;
      ctx.strokeStyle = "#4d2a1b";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-9, -6); ctx.lineTo(-10 + l1, 1.5);
      ctx.moveTo(-5, -6); ctx.lineTo(-5 + l2, 1.5);
      ctx.moveTo(7, -6); ctx.lineTo(7 + l2, 1.5);
      ctx.moveTo(10, -6); ctx.lineTo(11 + l1, 1.5);
      ctx.stroke();

      // Big plumed russet tail with snowy white tip!
      ctx.save();
      ctx.translate(-13, -10);
      ctx.rotate(Math.sin(stride) * 0.14 - 0.18);
      ctx.fillStyle = "#d95b2a";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-10, -6, -21, -3, -23, 3);
      ctx.bezierCurveTo(-18, 8, -8, 7, 0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff9ef";
      ctx.beginPath();
      ctx.moveTo(-16, -2.5);
      ctx.bezierCurveTo(-21, -2, -24, 1, -23, 3.5);
      ctx.bezierCurveTo(-20, 6.5, -16, 6, -14, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Sleek russet body
      const fg = ctx.createLinearGradient(-14, -15, 14, -5);
      fg.addColorStop(0, "#c84c20");
      fg.addColorStop(0.55, "#e06632");
      fg.addColorStop(1, "#cf5324");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(0, -10, 14.5, 6.8, -0.05, 0, Math.PI * 2);
      ctx.fill();

      // Cream chest ruff
      ctx.fillStyle = "#fff5e2";
      ctx.beginPath();
      ctx.ellipse(10.5, -8.5, 5.2, 4.6, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Pointed dark-tipped ears
      ctx.fillStyle = "#c84c20";
      ctx.beginPath();
      ctx.moveTo(10, -18); ctx.lineTo(8, -26); ctx.lineTo(14.5, -20); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14, -18.5); ctx.lineTo(15.5, -26.5); ctx.lineTo(19, -18.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#3b2319";
      ctx.beginPath();
      ctx.moveTo(8.8, -23.5); ctx.lineTo(8, -26); ctx.lineTo(10.6, -24.2); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(15.1, -24); ctx.lineTo(15.5, -26.5); ctx.lineTo(17, -23.8); ctx.closePath(); ctx.fill();

      // Fox head & sleek snout
      ctx.fillStyle = "#de622e";
      ctx.beginPath();
      ctx.moveTo(9, -14);
      ctx.quadraticCurveTo(14, -21, 20, -16);
      ctx.lineTo(26, -12.5);
      ctx.quadraticCurveTo(21, -9, 12, -10.5);
      ctx.closePath();
      ctx.fill();
      // White cheek
      ctx.fillStyle = "#fff6e5";
      ctx.beginPath();
      ctx.moveTo(13, -11.5);
      ctx.quadraticCurveTo(19, -10.5, 24.5, -12.2);
      ctx.quadraticCurveTo(19, -9.2, 12, -10.5);
      ctx.closePath();
      ctx.fill();

      // Glossy black nose & alert eye
      ctx.fillStyle = "#1d1815";
      ctx.beginPath();
      ctx.arc(25.8, -12.6, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(17.8, -15.2, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(18.2, -15.6, 0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawMushroomCluster(ctx, cx, cy) {
      const shrooms = [
        { dx: -11, dy: 2, h: 11, rx: 9, ry: 6, cap: "#c84632", spots: true },
        { dx: 3, dy: 0, h: 15, rx: 11.5, ry: 7.5, cap: "#9c5633", spots: false },
        { dx: 15, dy: 3, h: 9, rx: 7, ry: 4.8, cap: "#d6583e", spots: true }
      ];
      shrooms.forEach(function (m) {
        const x = cx + m.dx, y = cy + m.dy;
        // Stalk
        ctx.fillStyle = "#f2e5ce";
        ctx.strokeStyle = "#8a7052";
        ctx.lineWidth = 1;
        roundRectPath(ctx, x - m.rx * 0.28, y - m.h, m.rx * 0.56, m.h + 2, 2.5);
        ctx.fill();
        ctx.stroke();
        // Cap
        ctx.fillStyle = m.cap;
        ctx.beginPath();
        ctx.ellipse(x, y - m.h + 2, m.rx, m.ry, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(62,28,14,0.45)";
        ctx.stroke();
        if (m.spots) {
          ctx.fillStyle = "rgba(255,250,235,0.88)";
          ctx.beginPath();
          ctx.arc(x - m.rx * 0.36, y - m.h - m.ry * 0.25, 1.5, 0, Math.PI * 2);
          ctx.arc(x + m.rx * 0.25, y - m.h - m.ry * 0.42, 1.7, 0, Math.PI * 2);
          ctx.arc(x + m.rx * 0.48, y - m.h - m.ry * 0.1, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    function drawMeadow(time) {
      const mCtx = setupHiDPI(meadowC, MW, MH);
      const gRatio = clamp(grass / 100, 0, 1);

      // 1. Warm storybook sky gradient
      const sky = mCtx.createLinearGradient(0, 0, 0, 102);
      sky.addColorStop(0, "#8ecbe6");
      sky.addColorStop(0.58, "#cdeaf3");
      sky.addColorStop(1, "#faf2dc");
      mCtx.fillStyle = sky;
      mCtx.fillRect(0, 0, MW, 106);

      // Radiant sun with soft halos
      drawGlow(mCtx, 58, 38, 62, "rgba(255,232,148,0.68)", "rgba(255,232,148,0)");
      mCtx.fillStyle = "#ffd95e";
      mCtx.beginPath(); mCtx.arc(58, 38, 17, 0, Math.PI * 2); mCtx.fill();
      mCtx.fillStyle = "#fff5be";
      mCtx.beginPath(); mCtx.arc(55, 35, 9, 0, Math.PI * 2); mCtx.fill();

      // Slowly drifting fluffy clouds
      drawCloud(mCtx, ((155 + time * 5.5) % (MW + 90)) - 45, 32, 0.82);
      drawCloud(mCtx, ((365 + time * 3.8) % (MW + 90)) - 45, 24, 0.96);
      drawCloud(mCtx, ((520 + time * 4.6) % (MW + 90)) - 45, 44, 0.68);

      // 2. Three layered rolling savanna/meadow hills (color responds smoothly to grass!)
      // Far misty hill
      mCtx.fillStyle = "rgb(" + Math.round(lerp(196, 152, gRatio)) + "," + Math.round(lerp(186, 198, gRatio)) + "," + Math.round(lerp(144, 154, gRatio)) + ")";
      mCtx.beginPath();
      mCtx.moveTo(0, 96);
      mCtx.quadraticCurveTo(130, 62, 260, 86);
      mCtx.quadraticCurveTo(420, 110, 580, 74);
      mCtx.lineTo(MW, MH); mCtx.lineTo(0, MH);
      mCtx.closePath();
      mCtx.fill();

      // Mid sunlit hill
      mCtx.fillStyle = "rgb(" + Math.round(lerp(198, 126, gRatio)) + "," + Math.round(lerp(178, 188, gRatio)) + "," + Math.round(lerp(116, 108, gRatio)) + ")";
      mCtx.beginPath();
      mCtx.moveTo(0, 104);
      mCtx.quadraticCurveTo(190, 80, 360, 102);
      mCtx.quadraticCurveTo(490, 118, 580, 94);
      mCtx.lineTo(MW, MH); mCtx.lineTo(0, MH);
      mCtx.closePath();
      mCtx.fill();

      // Distant soft storybook meadow trees & bushes on the far hill ridge
      [
        [118, 79, 14, 10], [134, 81, 10, 8], [472, 86, 15, 11], [490, 88, 11, 8], [536, 78, 12, 9]
      ].forEach(function (tr) {
        mCtx.fillStyle = "rgba(86,128,82,0.52)";
        mCtx.fillRect(tr[0] - 1.5, tr[1] - 2, 3, 10);
        mCtx.fillStyle = "rgb(" + Math.round(lerp(154, 92, gRatio)) + "," + Math.round(lerp(158, 152, gRatio)) + "," + Math.round(lerp(106, 94, gRatio)) + ")";
        mCtx.beginPath();
        mCtx.ellipse(tr[0], tr[1] - 6, tr[2], tr[3], 0, 0, Math.PI * 2);
        mCtx.fill();
      });

      // Foreground lush meadow gradient
      const fg = mCtx.createLinearGradient(0, 96, 0, MH);
      fg.addColorStop(0, "rgb(" + Math.round(lerp(194, 116, gRatio)) + "," + Math.round(lerp(170, 186, gRatio)) + "," + Math.round(lerp(106, 94, gRatio)) + ")");
      fg.addColorStop(1, "rgb(" + Math.round(lerp(164, 82, gRatio)) + "," + Math.round(lerp(142, 152, gRatio)) + "," + Math.round(lerp(88, 72, gRatio)) + ")");
      mCtx.fillStyle = fg;
      mCtx.beginPath();
      mCtx.moveTo(0, 112);
      mCtx.quadraticCurveTo(150, 96, 310, 110);
      mCtx.quadraticCurveTo(465, 124, 580, 106);
      mCtx.lineTo(MW, MH); mCtx.lineTo(0, MH);
      mCtx.closePath();
      mCtx.fill();

      // 3. Depth-sort all meadow actors (grass tufts + rabbits + foxes) by y coordinate!
      const actors = [];
      const tufts = Math.min(GRASS_SPOTS.length, Math.round(grass * 0.62));
      for (let i = 0; i < tufts; i++) {
        const gs = GRASS_SPOTS[i];
        actors.push({ y: gs.y, kind: "g", data: gs });
      }
      const rCount = Math.min(RABBIT_SLOTS.length, Math.round(rabbits * 0.4));
      for (let i = 0; i < rCount; i++) {
        const rb = RABBIT_SLOTS[i];
        const rawX = (rb.x0 + time * rb.speed * rb.dir) % (MW + 40);
        const rx = rawX < -20 ? rawX + MW + 40 : rawX;
        const hop = Math.abs(Math.sin(time * rb.hopRate + rb.ph)) * 8.5;
        const depthSc = 0.78 + ((rb.y - 108) / 96) * 0.34;
        actors.push({ y: rb.y, kind: "r", x: rx, hop: hop, dir: rb.dir, fur: rb.fur, sc: depthSc });
      }
      const fCount = Math.min(FOX_SLOTS.length, Math.round(foxes * 0.55));
      for (let i = 0; i < fCount; i++) {
        const fx = FOX_SLOTS[i];
        const rawX = (fx.x0 + time * fx.speed * fx.dir) % (MW + 60);
        const posX = rawX < -30 ? rawX + MW + 60 : rawX;
        const depthSc = 0.78 + ((fx.y - 112) / 92) * 0.34;
        actors.push({ y: fx.y, kind: "f", x: posX, dir: fx.dir, stride: time * fx.strideRate + fx.ph, sc: depthSc });
      }
      actors.sort(function (a, b) { return a.y - b.y; });

      actors.forEach(function (ac) {
        if (ac.kind === "g") drawGrassTuft(mCtx, ac.data, time);
        else if (ac.kind === "r") drawRabbit(mCtx, ac.x, ac.y, ac.dir, ac.hop, ac.fur, ac.sc);
        else drawFox(mCtx, ac.x, ac.y, ac.dir, ac.stride, ac.sc);
      });

      // 4. Bottom humus soil strip + decomposer mushrooms + rising nutrient motes
      const soilG = mCtx.createLinearGradient(0, MH - 18, 0, MH);
      soilG.addColorStop(0, "#755538");
      soilG.addColorStop(1, "#4e3621");
      mCtx.fillStyle = soilG;
      mCtx.beginPath();
      mCtx.moveTo(0, MH - 13);
      mCtx.quadraticCurveTo(145, MH - 18, 290, MH - 12);
      mCtx.quadraticCurveTo(445, MH - 7, MW, MH - 14);
      mCtx.lineTo(MW, MH); mCtx.lineTo(0, MH);
      mCtx.closePath();
      mCtx.fill();

      drawMushroomCluster(mCtx, 46, MH - 11);
      drawMushroomCluster(mCtx, MW - 54, MH - 11);

      // Glowing amber-emerald nutrient motes cycling upward from decomposers
      NUTRIENT_MOTES.forEach(function (nt) {
        const p = (nt.yOff + time * nt.sp) % 1;
        const ny = (MH - 16) - p * 34;
        const nx = nt.x + Math.sin(time * 2.4 + nt.ph) * 4;
        const alpha = Math.sin(p * Math.PI) * 0.78;
        mCtx.fillStyle = "rgba(255,232,140," + alpha.toFixed(3) + ")";
        mCtx.beginPath();
        mCtx.arc(nx, ny, 2.0, 0, Math.PI * 2);
        mCtx.fill();
      });

      drawVignette(mCtx, MW, MH, "rgba(24,42,20,0.12)");
    }

    function drawChart() {
      const cCtx = setupHiDPI(chartC, CW, CH);
      cCtx.fillStyle = "#fdfdf9";
      cCtx.fillRect(0, 0, CW, CH);

      // Subtle horizontal grid lines
      cCtx.strokeStyle = "#e6eee8";
      cCtx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const y = 30 + i * 31;
        cCtx.beginPath();
        cCtx.moveTo(16, y); cCtx.lineTo(CW - 16, y);
        cCtx.stroke();
      }

      const baseY = CH - 18;
      const topY = 28;
      const spanY = baseY - topY;

      function plotSeries(key, color, fillTop, maxV) {
        if (!history.length) return;
        const pts = history.map(function (pt, i) {
          const x = 18 + (i / Math.max(1, history.length - 1)) * (CW - 36);
          const y = baseY - clamp(pt[key] / maxV, 0, 1) * spanY;
          return [x, y];
        });

        // Soft vertical area fill
        if (pts.length > 1) {
          const ag = cCtx.createLinearGradient(0, topY, 0, baseY);
          ag.addColorStop(0, fillTop);
          ag.addColorStop(1, "rgba(255,255,255,0)");
          cCtx.fillStyle = ag;
          cCtx.beginPath();
          cCtx.moveTo(pts[0][0], baseY);
          pts.forEach(function (p) { cCtx.lineTo(p[0], p[1]); });
          cCtx.lineTo(pts[pts.length - 1][0], baseY);
          cCtx.closePath();
          cCtx.fill();
        }

        // Crisp curve stroke
        cCtx.strokeStyle = color;
        cCtx.lineWidth = 2.5;
        cCtx.lineJoin = "round";
        cCtx.lineCap = "round";
        cCtx.beginPath();
        pts.forEach(function (p, i) {
          if (i === 0) cCtx.moveTo(p[0], p[1]); else cCtx.lineTo(p[0], p[1]);
        });
        cCtx.stroke();

        // Highlight dot on latest point
        const last = pts[pts.length - 1];
        cCtx.fillStyle = "#fff";
        cCtx.beginPath(); cCtx.arc(last[0], last[1], 4.2, 0, Math.PI * 2); cCtx.fill();
        cCtx.fillStyle = color;
        cCtx.beginPath(); cCtx.arc(last[0], last[1], 2.7, 0, Math.PI * 2); cCtx.fill();
      }

      plotSeries("g", "#3b8f4e", "rgba(59,143,78,0.16)", 100);
      plotSeries("r", "#d98f2b", "rgba(217,143,43,0.15)", 90);
      plotSeries("f", "#c95036", "rgba(201,80,54,0.14)", 45);

      // Crisp legend header
      cCtx.font = "bold 11.5px 'PingFang SC','Microsoft YaHei',sans-serif";
      cCtx.textBaseline = "middle";
      const legends = [
        [20, "#3b8f4e", "青草"],
        [82, "#d98f2b", "兔子"],
        [144, "#c95036", "狐狸"]
      ];
      legends.forEach(function (lg) {
        cCtx.fillStyle = lg[1];
        cCtx.beginPath(); cCtx.arc(lg[0], 14, 4, 0, Math.PI * 2); cCtx.fill();
        cCtx.fillText(lg[2], lg[0] + 9, 14.5);
      });
      cCtx.fillStyle = "#526960";
      cCtx.textAlign = "right";
      cCtx.fillText("种群变化趋势", CW - 18, 14.5);
      cCtx.textAlign = "left";
    }

    root.addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-k]");
      if (!btn) return;
      const d = Number(btn.dataset.d);
      if (btn.dataset.k === "grass") grass = clamp(grass + d, 6, 100);
      if (btn.dataset.k === "rabbits") rabbits = clamp(rabbits + d, 2, 85);
      if (btn.dataset.k === "foxes") foxes = clamp(foxes + d, 1, 40);
      history.push({ g: grass, r: rabbits, f: foxes });
      updateNumbers();
    });

    document.getElementById("fw-toggle").addEventListener("click", function (e) {
      running = !running;
      e.target.textContent = running ? "暂停推演" : "继续推演";
    });
    document.getElementById("fw-reset").addEventListener("click", function () {
      grass = 60; rabbits = 26; foxes = 8;
      history = [{ g: grass, r: rabbits, f: foxes }];
      updateNumbers();
    });

    updateNumbers();
    function loop(now) {
      requestAnimationFrame(loop);
      const panel = document.getElementById("panel-eco");
      if (root.hidden || (panel && !panel.classList.contains("active"))) return;
      stepTick++;
      if (running && stepTick % 14 === 0) stepEco();
      drawMeadow(now * 0.001);
      drawChart();
    }
    requestAnimationFrame(loop);
  }

  window.initEcoLab = function () {
    initEcoAnimals();
    initCamoGame();
    initFoodWeb();
  };
})();
