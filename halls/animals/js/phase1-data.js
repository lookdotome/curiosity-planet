/* 生命馆第一期：自然语音管理 + 公共数据 + 手绘风科普 SVG */
(function () {
  "use strict";

  const SPEAKER_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
  const STOP_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>';

  const audioEl = new Audio();
  let currentKey = "";
  let currentBtn = null;

  function updateBtnState(btn, playing) {
    if (!btn) return;
    btn.classList.toggle("playing", playing);
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
    const lbl = btn.querySelector(".spk-lbl");
    const ico = btn.querySelector(".spk-ico");
    if (ico) ico.innerHTML = playing ? STOP_SVG : SPEAKER_SVG;
    if (lbl) lbl.textContent = playing ? "停止讲解" : (btn.dataset.label || "听讲解");
  }

  function showAudioToast(msg) {
    let t = document.getElementById("ani-audio-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "ani-audio-toast";
      t.className = "ani-audio-toast";
      t.setAttribute("role", "status");
      t.setAttribute("aria-live", "polite");
      document.body.appendChild(t);
    }
    t.textContent = msg || "语音加载失败，请稍后重试";
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  function stopAudio() {
    audioEl.onended = audioEl.onerror = null;
    audioEl.pause();
    audioEl.currentTime = 0;
    updateBtnState(currentBtn, false);
    currentBtn = null;
    currentKey = "";
  }

  function speakFallback() {
    stopAudio();
    showAudioToast("语音加载失败，请稍后重试");
  }

  function playAudio(key, btn) {
    const same = currentKey === key && currentBtn === btn;
    stopAudio();
    if (window.__lifeReaderStop) window.__lifeReaderStop();
    if (same) return;
    currentKey = key;
    currentBtn = btn || null;
    updateBtnState(currentBtn, true);
    audioEl.src = "./audio/" + key + ".m4a";
    audioEl.onended = function () { stopAudio(); };
    audioEl.onerror = function () {
      audioEl.onerror = null;
      speakFallback();
    };
    audioEl.play().catch(function (err) {
      if (err && err.name !== "AbortError") speakFallback();
    });
  }

  function speakBtnHtml(key, label, fallbackText) {
    const lbl = label || "听讲解";
    const safeText = (fallbackText || "").replace(/"/g, "&quot;");
    return '<button type="button" class="p1-speak-btn" data-audio="' + key + '" data-label="' + lbl + '" data-fallback="' + safeText + '" aria-pressed="false"><span class="spk-ico">' + SPEAKER_SVG + '</span><span class="spk-lbl">' + lbl + '</span></button>';
  }

  document.addEventListener("click", function (e) {
    const btn = e.target.closest(".p1-speak-btn[data-audio]");
    if (!btn) return;
    playAudio(btn.dataset.audio, btn, btn.dataset.fallback || "");
  });

  // ========== 1. 38亿年生命时间轴 ==========
  const TIMELINE_ERAS = [
    {
      id: "origin",
      era: "太古宙 · 生命诞生",
      time: "约 38 亿年前",
      shortTime: "38亿年前",
      title: "海洋里出现第一批微小生命",
      audio: "p1-era-origin",
      summary: "地球还很滚烫，原始海洋里诞生了单细胞细菌和会做光合作用的蓝藻，它们悄悄给地球制造出第一批氧气！",
      story: "38 亿年前，陆地上寸草不生，火山还在不停喷发。可在温暖的原始海洋里，最早的单细胞生命悄悄苏醒了。后来，一种叫「蓝藻」的小小细菌学会了利用阳光制造养分，顺便放出氧气。经过十几亿年积累，地球才慢慢拥有了能呼吸的蓝天。",
      creatures: [
        { name: "蓝藻（叠层石）", role: "最早的造氧小能手" },
        { name: "古菌", role: "不怕滚烫海底热泉" }
      ],
      svg: '<svg viewBox="0 0 360 190" class="era-svg" aria-hidden="true">' +
        '<defs><linearGradient id="g-ori" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f5d5a7"/><stop offset="48%" stop-color="#e3a86b"/><stop offset="48%" stop-color="#196b63"/><stop offset="100%" stop-color="#0d3b38"/></linearGradient></defs>' +
        '<rect width="360" height="190" rx="14" fill="url(#g-ori)"/>' +
        '<path d="M20 92 L58 34 L96 92 Z" fill="#6b4b3e"/><path d="M50 38 Q58 20 70 28 Q62 12 46 22 Z" fill="#f58a42" opacity=".85"/>' +
        '<circle cx="290" cy="40" r="22" fill="#fff2c2" opacity=".85"/>' +
        '<path d="M0 92 Q45 84 90 92 T180 92 T270 92 T360 92 L360 105 L0 105 Z" fill="#238076" opacity=".6"/>' +
        '<g fill="#458a66" stroke="#184a3d" stroke-width="2"><ellipse cx="95" cy="170" rx="44" ry="26"/><ellipse cx="170" cy="174" rx="52" ry="30"/><ellipse cx="255" cy="172" rx="42" ry="24"/></g>' +
        '<g fill="#9fe3b2" opacity=".85"><circle cx="105" cy="126" r="5"/><circle cx="165" cy="118" r="7"/><circle cx="182" cy="134" r="4"/><circle cx="245" cy="124" r="6"/><circle cx="140" cy="108" r="3.5"/><circle cx="215" cy="112" r="4.5"/></g>' +
        '<g fill="none" stroke="#d9f7e1" stroke-width="2" opacity=".85"><circle cx="80" cy="138" r="10"/><circle cx="80" cy="138" r="4" fill="#d9f7e1"/><ellipse cx="295" cy="144" rx="14" ry="7"/><circle cx="295" cy="144" r="3" fill="#d9f7e1"/></g></svg>'
    },
    {
      id: "cambrian",
      era: "寒武纪大爆发",
      time: "约 5.4 亿年前",
      shortTime: "5.4亿年前",
      title: "动物身体方案集体大创意",
      audio: "p1-era-cambrian",
      summary: "短短两千万年里，海洋里突然涌现出有眼睛、有外壳、有触角的奇特动物，三叶虫和海上霸主奇虾闪亮登场！",
      story: "5.4 亿年前的海洋像一场热闹的创意大赛！动物们第一次长出了坚硬的外壳、敏锐的复眼和灵巧的附肢。海底爬着密密麻麻的三叶虫，水里游着长达一米的顶级猎手「奇虾」，还有长着五只眼睛的欧巴宾海蝎。今天大多数动物门类的老祖宗都在这时出现了。",
      creatures: [
        { name: "三叶虫", role: "披着三瓣盔甲的海底明星" },
        { name: "奇虾", role: "寒武纪最早的海洋霸主" },
        { name: "海口鱼", role: "最早的脊椎动物先驱" }
      ],
      svg: '<svg viewBox="0 0 360 190" class="era-svg" aria-hidden="true">' +
        '<defs><linearGradient id="g-cam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2c8c99"/><stop offset="100%" stop-color="#114b5f"/></linearGradient></defs>' +
        '<rect width="360" height="190" rx="14" fill="url(#g-cam)"/>' +
        '<path d="M0 154 Q90 140 180 154 T360 150 L360 190 L0 190 Z" fill="#c7b287"/>' +
        '<g transform="translate(155 58)"><ellipse cx="42" cy="18" rx="52" ry="16" fill="#d97248" stroke="#6e2e16" stroke-width="2"/><path d="M90 18 L118 4 L110 18 L118 32 Z" fill="#e8945d" stroke="#6e2e16" stroke-width="2"/><path d="M-8 16 Q-26 6 -22 24 Q-14 34 -4 26" fill="none" stroke="#6e2e16" stroke-width="4" stroke-linecap="round"/><path d="M-4 22 Q-18 30 -8 38" fill="none" stroke="#6e2e16" stroke-width="3.5" stroke-linecap="round"/><circle cx="0" cy="10" r="6" fill="#fff6d6" stroke="#6e2e16" stroke-width="2"/><circle cx="-1" cy="10" r="2.5" fill="#1c2420"/><path d="M18 30 L12 40 M34 32 L30 42 M50 32 L48 42 M66 30 L66 40" stroke="#e8945d" stroke-width="4" stroke-linecap="round"/></g>' +
        '<g transform="translate(68 134)"><ellipse cx="28" cy="18" rx="28" ry="15" fill="#8c6d46" stroke="#3d2c19" stroke-width="2"/><path d="M16 4 V32 M40 4 V32 M4 14 H52 M4 22 H52" stroke="#3d2c19" stroke-width="1.6"/><circle cx="14" cy="11" r="2.5" fill="#f7eed7"/><circle cx="42" cy="11" r="2.5" fill="#f7eed7"/></g>' +
        '<g fill="#7fd1c9" opacity=".55"><circle cx="52" cy="48" r="4"/><circle cx="304" cy="42" r="5"/><circle cx="280" cy="115" r="3.5"/></g></svg>'
    },
    {
      id: "devonian",
      era: "泥盆纪 · 鱼类登陆",
      time: "约 3.75 亿年前",
      shortTime: "3.75亿年前",
      title: "长出「小胳膊」的鱼爬上岸",
      audio: "p1-era-devonian",
      summary: "绿色植物率先铺满河岸，一种肉鳍鱼把鱼鳍练成了结实的前肢，勇敢地爬上陆地，成为所有陆地脊椎动物的祖先！",
      story: "3.75 亿年前，河滩边长出了蕨类和最早的小树林，昆虫已经在岸上爬来爬去。浅水里的「提塔利克鱼」长着带骨头的粗壮胸鳍，还能用简易的肺呼吸空气。它撑起身体爬上泥滩，迈出了脊椎动物走向陆地的关键一步。",
      creatures: [
        { name: "提塔利克鱼", role: "鱼类到两栖动物的桥梁" },
        { name: "邓氏鱼", role: "泥盆纪披甲巨鱼" }
      ],
      svg: '<svg viewBox="0 0 360 190" class="era-svg" aria-hidden="true">' +
        '<rect width="360" height="190" rx="14" fill="#d9ecdf"/>' +
        '<path d="M0 112 L360 112 L360 190 L0 190 Z" fill="#3a8b8c"/>' +
        '<path d="M135 190 Q175 110 245 104 L360 100 L360 190 Z" fill="#b8986b"/>' +
        '<g stroke="#2a6b48" stroke-width="3" fill="none" stroke-linecap="round"><path d="M295 104 Q285 68 265 56"/><path d="M295 104 Q306 64 328 52"/><path d="M320 102 Q335 74 350 68"/></g>' +
        '<g fill="#4f9458"><circle cx="272" cy="60" r="8"/><circle cx="322" cy="56" r="9"/><circle cx="344" cy="70" r="7"/></g>' +
        '<g transform="translate(115 98) rotate(-10)"><path d="M0 24 Q42 8 92 14 Q118 18 124 28 Q112 36 86 35 Q40 36 0 24 Z" fill="#638756" stroke="#223b24" stroke-width="2.2"/><path d="M84 32 L78 48 L92 48" fill="none" stroke="#223b24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 31 L38 44 L48 44" fill="none" stroke="#223b24" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="105" cy="21" r="3.5" fill="#fff7d6" stroke="#223b24" stroke-width="1.5"/><circle cx="106" cy="21" r="1.5" fill="#142f29"/><path d="M0 24 L-18 14 L-12 24 L-18 34 Z" fill="#7da16b" stroke="#223b24" stroke-width="1.8"/></g></svg>'
    },
    {
      id: "carboniferous",
      era: "石炭纪 · 巨虫森林",
      time: "约 3 亿年前",
      shortTime: "3亿年前",
      title: "高氧沼泽里的超级大昆虫",
      audio: "p1-era-carboniferous",
      summary: "大地上铺满参天蕨类森林，空气含氧量高达 35%！翼展像老鹰一样宽的巨脉蜻蜓在林间呼啸飞过。",
      story: "3 亿年前，地球像一座潮湿的大温室，到处是几十米高的鳞木和巨型蕨类。植物疯狂释放氧气，让空气含氧量比今天高出大半。靠气管呼吸的节肢动物因此越长越大：巨脉蜻蜓翼展超过 70 厘米，节胸蜈蚣长达两米多！这些茂密森林埋进地下后，还变成了今天珍贵的煤炭。",
      creatures: [
        { name: "巨脉蜻蜓", role: "翼展超过 70 厘米的空中猎手" },
        { name: "节胸蜈蚣", role: "两米长的温顺吃素大马陆" }
      ],
      svg: '<svg viewBox="0 0 360 190" class="era-svg" aria-hidden="true">' +
        '<rect width="360" height="190" rx="14" fill="#c7e2c5"/><rect x="0" y="144" width="360" height="46" fill="#466e4b"/>' +
        '<rect x="26" y="10" width="24" height="145" fill="#4f4030"/><rect x="306" y="0" width="28" height="152" fill="#4f4030"/>' +
        '<g fill="#2e6b45"><circle cx="38" cy="24" r="32"/><circle cx="72" cy="18" r="26"/><circle cx="318" cy="26" r="36"/></g>' +
        '<g transform="translate(152 68)"><ellipse cx="-18" cy="-16" rx="52" ry="10" transform="rotate(-14 -18 -16)" fill="#e8f7f0" stroke="#2c5947" stroke-width="1.8" opacity=".88"/><ellipse cx="42" cy="-16" rx="52" ry="10" transform="rotate(14 42 -16)" fill="#e8f7f0" stroke="#2c5947" stroke-width="1.8" opacity=".88"/><ellipse cx="-12" cy="6" rx="44" ry="8" transform="rotate(8 -12 6)" fill="#d6f0e4" stroke="#2c5947" stroke-width="1.5" opacity=".82"/><ellipse cx="36" cy="6" rx="44" ry="8" transform="rotate(-8 36 6)" fill="#d6f0e4" stroke="#2c5947" stroke-width="1.5" opacity=".82"/><rect x="6" y="-12" width="12" height="58" rx="6" fill="#1e6b5e" stroke="#103630" stroke-width="2"/><circle cx="12" cy="-14" r="8" fill="#ca7413" stroke="#103630" stroke-width="2"/></g>' +
        '<g transform="translate(88 152)" fill="#783d26" stroke="#36190d" stroke-width="1.8"><ellipse cx="14" cy="10" rx="14" ry="9"/><ellipse cx="36" cy="10" rx="14" ry="9"/><ellipse cx="58" cy="10" rx="14" ry="9"/><ellipse cx="80" cy="10" rx="14" ry="9"/><ellipse cx="102" cy="10" rx="13" ry="8"/><circle cx="116" cy="9" r="7" fill="#994f32"/></g></svg>'
    },
    {
      id: "mesozoic",
      era: "中生代 · 恐龙王朝",
      time: "2.3 亿 – 6600 万年前",
      shortTime: "2.3亿年前",
      title: "恐龙称霸陆地，鸟儿学会飞翔",
      audio: "p1-era-mesozoic",
      summary: "横跨三叠纪、侏罗纪和白垩纪，长颈巨龙、威风霸王龙主宰大陆，带羽毛的小恐龙飞上蓝天成为最早的鸟类！",
      story: "长达 1.6 亿年的中生代属于恐龙。从温和吃树叶的腕龙、戴着头盾的三角龙，到满嘴利齿的霸王龙，恐龙演化出千奇百怪的模样。与此同时，第一朵真正会开花的被子植物绽放了，一支长满羽毛的小型兽脚类恐龙振翅飞向天空——它们就是鸟类的祖先。",
      creatures: [
        { name: "霸王龙", role: "白垩纪晚期的顶级捕食者" },
        { name: "腕龙", role: "像四层楼高的长颈食草龙" },
        { name: "始祖鸟", role: "长着羽毛和牙齿的早期飞手" }
      ],
      svg: '<svg viewBox="0 0 360 190" class="era-svg" aria-hidden="true">' +
        '<defs><linearGradient id="g-mes" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7dfaf"/><stop offset="68%" stop-color="#e9c88b"/><stop offset="68%" stop-color="#7fa15a"/><stop offset="100%" stop-color="#4e733b"/></linearGradient></defs>' +
        '<rect width="360" height="190" rx="14" fill="url(#g-mes)"/><circle cx="300" cy="42" r="24" fill="#fff6d4"/>' +
        '<path d="M52 152 L52 118 Q58 96 86 96 Q100 96 116 42 Q122 30 132 34 Q138 38 128 48 Q116 86 122 108 L128 152 L114 152 L108 124 L74 124 L68 152 Z M52 120 Q28 134 12 146 Q34 142 56 130 Z" fill="#2d634c"/>' +
        '<path d="M188 156 L196 120 Q176 118 154 126 Q172 106 202 104 Q218 82 240 74 L268 74 Q276 80 266 90 L246 92 L254 98 L234 102 Q232 118 224 128 L232 156 L218 156 L212 132 L202 156 Z" fill="#a85d2f"/>' +
        '<path d="M210 40 Q228 22 244 36 Q260 22 276 38 Q254 44 244 48 Q232 44 210 40 Z" fill="#125749"/></svg>'
    },
    {
      id: "cenozoic",
      era: "新生代 · 哺乳动物崛起",
      time: "6600 万 – 1 万年前",
      shortTime: "6600万年前",
      title: "小行星撞击后，毛茸茸的新时代",
      audio: "p1-era-cenozoic",
      summary: "非鸟恐龙灭绝后，躲在洞穴里的小哺乳动物迎来黄金时代，演化出猛犸象、剑齿虎、奔马和重返海洋的鲸鱼！",
      story: "6600 万年前，一颗小行星撞击地球，结束了非鸟恐龙的统治。个头小、能自己保持体温的哺乳动物和鸟类顽强挺了过来。森林渐渐变成辽阔草原，长毛猛犸象、剑齿虎、巨犀纷纷登场，甚至有一支四条腿的陆地哺乳动物重新游回大海，变成了今天的蓝鲸。",
      creatures: [
        { name: "猛犸象", role: "披着厚毛的冰河期巨兽" },
        { name: "剑齿虎", role: "长着弯刀般犬齿的猎手" },
        { name: "鲸类祖先", role: "从陆地游回大海的奇迹" }
      ],
      svg: '<svg viewBox="0 0 360 190" class="era-svg" aria-hidden="true">' +
        '<rect width="360" height="190" rx="14" fill="#d9eaf2"/>' +
        '<path d="M0 128 L72 68 L138 128 L206 76 L284 128 L360 88 L360 190 L0 190 Z" fill="#b4cedb"/>' +
        '<path d="M0 132 Q180 116 360 134 L360 190 L0 190 Z" fill="#eef5f7"/>' +
        '<g transform="translate(88 78)"><path d="M22 68 V34 Q24 8 60 6 Q94 6 106 24 Q124 22 132 38 Q138 56 144 68 Q136 74 128 62 Q122 50 116 44 V68 H98 V50 H52 V68 H34 Z" fill="#704930" stroke="#362113" stroke-width="2"/><path d="M124 46 Q156 58 172 34" fill="none" stroke="#fff9eb" stroke-width="7" stroke-linecap="round"/><path d="M124 46 Q156 58 172 34" fill="none" stroke="#c9b896" stroke-width="1.5" stroke-linecap="round"/><circle cx="114" cy="28" r="3" fill="#fff"/></g>' +
        '<g transform="translate(248 122)"><path d="M0 32 L8 12 Q24 6 44 10 L56 4 L62 12 L58 20 L48 20 L52 34 H42 L38 22 H18 L14 34 H4 Z" fill="#c98842" stroke="#5c3611" stroke-width="1.6"/><path d="M55 18 L57 25 M58 17 L60 23" stroke="#fff" stroke-width="2"/></g></svg>'
    },
    {
      id: "human",
      era: "第四纪 · 人类登场",
      time: "约 30 万年前至今",
      shortTime: "30万年前",
      title: "学会用火、语言与探索星空",
      audio: "p1-era-human",
      summary: "智人走出非洲，学会制作工具、绘画、耕种与读书，如今我们正一起守护这颗蓝色星球上的万千生命！",
      story: "如果把 38 亿年的生命历史压缩成一天 24 小时，我们智人直到午夜 23 点 59 分 53 秒才刚刚登场！虽然我们是地球最年轻的居民之一，但我们拥有好奇的大脑、合作的能力和温暖的心。了解生命的故事，正是为了更好地爱护所有和我们同住地球的小伙伴。",
      creatures: [
        { name: "智人", role: "好奇、合作、会讲述故事的生命" },
        { name: "万千现生伙伴", role: "与人类共享同一个家园" }
      ],
      svg: '<svg viewBox="0 0 360 190" class="era-svg" aria-hidden="true">' +
        '<defs><linearGradient id="g-hum" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#194e46"/><stop offset="62%" stop-color="#2c7a6b"/><stop offset="62%" stop-color="#8bb359"/><stop offset="100%" stop-color="#538246"/></linearGradient></defs>' +
        '<rect width="360" height="190" rx="14" fill="url(#g-hum)"/>' +
        '<g fill="#fff6c7"><circle cx="64" cy="34" r="2.2"/><circle cx="116" cy="24" r="1.8"/><circle cx="240" cy="30" r="2.4"/><circle cx="298" cy="48" r="2"/><circle cx="182" cy="18" r="1.6"/></g>' +
        '<circle cx="180" cy="76" r="28" fill="#5fb4d9" stroke="#d8f3dc" stroke-width="2"/><path d="M164 62 Q178 56 188 68 Q196 76 182 88 Q168 92 162 78 Z M194 64 Q202 72 196 84" fill="#7fc96b"/>' +
        '<g fill="#12362e" transform="translate(120 112)"><circle cx="24" cy="12" r="9"/><path d="M12 46 Q14 24 24 24 Q34 24 36 46 Z"/><circle cx="96" cy="14" r="8"/><path d="M85 46 Q87 26 96 26 Q105 26 107 46 Z"/><path d="M32 30 L52 18" stroke="#12362e" stroke-width="4" stroke-linecap="round"/></g>' +
        '<path d="M46 154 Q52 128 62 154 M308 156 Q316 124 328 156" stroke="#2c5e34" stroke-width="4" fill="none" stroke-linecap="round"/></svg>'
    }
  ];

  const EXTINCTIONS = [
    { when: "4.4 亿年前", name: "奥陶纪末", cause: "气候剧烈变冷、冰川扩张，海平面大降，超过八成海洋物种消失。" },
    { when: "3.7 亿年前", name: "泥盆纪晚期", cause: "海洋严重缺氧，许多披甲鱼和古老珊瑚礁退出历史舞台。" },
    { when: "2.52 亿年前", name: "二叠纪末（最惨烈）", cause: "西伯利亚超级火山长期喷发，约 90% 海洋生物和 70% 陆地脊椎动物灭绝，三叶虫谢幕。" },
    { when: "2.01 亿年前", name: "三叠纪末", cause: "超级大陆分裂引发火山喷发，许多大型爬行类消失，反而为恐龙腾出了称霸的舞台。" },
    { when: "6600 万年前", name: "白垩纪末", cause: "一颗直径约 10 公里的小行星撞击地球，非鸟恐龙灭绝，鸟类与哺乳动物迎来春天。" }
  ];

  const LIVING_FOSSILS = [
    {
      name: "银杏", age: "约 2.7 亿年",
      fact: "恐龙时代就存在的古老裸子植物，扇形叶片从中间微微开裂，是植物界的「活化石」。",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 56 V36" stroke="#7d5c32" stroke-width="4" stroke-linecap="round"/><path d="M32 38 C12 34 6 18 14 10 C22 6 29 14 32 22 C35 14 42 6 50 10 C58 18 52 34 32 38 Z" fill="#e6b83c" stroke="#996f14" stroke-width="2.2"/></svg>'
    },
    {
      name: "腔棘鱼", age: "约 4 亿年",
      fact: "科学家曾以为它和恐龙一起灭绝了，直到 1938 年在深海又捕到活体！它长着像小腿一样的肉鳍。",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 34 Q26 16 48 24 Q58 28 58 34 Q58 40 48 44 Q26 52 10 34 Z" fill="#2c6e85" stroke="#133a47" stroke-width="2"/><path d="M12 34 L3 24 L5 34 L3 44 Z" fill="#4c91a8" stroke="#133a47" stroke-width="1.8"/><circle cx="48" cy="30" r="2.5" fill="#fff"/><circle cx="34" cy="32" r="2" fill="#b7e4f2"/><circle cx="26" cy="36" r="2" fill="#b7e4f2"/></svg>'
    },
    {
      name: "鲎（hòu）", age: "约 4.5 亿年",
      fact: "戴着马蹄形硬壳、拖着长尾剑的海洋老寿星，它的血液因为含铜而是神奇的蓝色！",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 30 C14 12 50 12 50 30 L44 42 L20 42 Z" fill="#8f6c47" stroke="#422e19" stroke-width="2.2"/><path d="M32 42 L32 60" stroke="#422e19" stroke-width="3.5" stroke-linecap="round"/><circle cx="23" cy="24" r="2.2" fill="#1c2420"/><circle cx="41" cy="24" r="2.2" fill="#1c2420"/></svg>'
    },
    {
      name: "鸭嘴兽", age: "约 1.2 亿年",
      fact: "长着鸭子一样的扁嘴、会下蛋，却又能给宝宝喂奶！保留着早期哺乳动物的奇特特征。",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="28" cy="36" rx="18" ry="11" fill="#7a563b" stroke="#3b2617" stroke-width="2"/><ellipse cx="10" cy="38" rx="9" ry="5" fill="#593d29" stroke="#3b2617" stroke-width="1.8"/><path d="M44 33 L58 31 Q62 36 58 41 L44 39 Z" fill="#586970" stroke="#243036" stroke-width="1.8"/><circle cx="41" cy="31" r="2" fill="#fff"/></svg>'
    }
  ];

  // ========== 2. 恐龙身高尺 & 考古挖化石 ==========
  const DINO_REFS = [
    { id: "kid", name: "小朋友", heightM: 1.2, lengthM: 0.6, desc: "身高约 1.2 米（小学低年级小朋友）", color: "#ca7413" },
    { id: "elephant", name: "非洲象", heightM: 3.3, lengthM: 6.5, desc: "肩高约 3.3 米，当今陆地最大动物", color: "#5d736e" },
    { id: "bus", name: "校车", heightM: 3.1, lengthM: 11.0, desc: "车长约 11 米，高约 3.1 米", color: "#d69e2e" }
  ];

  const DINO_SCALE_SPECIES = [
    {
      id: "hummingbird", name: "吸蜜蜂鸟", lengthM: 0.1, heightM: 0.06, weight: "约 2 克", era: "现生鸟类（活恐龙）",
      audio: "p1-scale-hummingbird", color: "#1d9a78",
      fact: "世界上最小的恐龙其实就活在今天！吸蜜蜂鸟体长只有 6 到 10 厘米，比一颗大草莓还轻。"
    },
    {
      id: "archaeopteryx", name: "始祖鸟", lengthM: 0.5, heightM: 0.35, weight: "约 0.8 公斤", era: "侏罗纪晚期",
      audio: "p1-scale-archaeopteryx", color: "#2d7f6e",
      fact: "个头和今天的喜鹊差不多，身长约半米，长着漂亮的飞行羽毛，嘴里还有细小牙齿。"
    },
    {
      id: "triceratops", name: "三角龙", lengthM: 9.0, heightM: 3.0, weight: "约 8 吨", era: "白垩纪晚期",
      audio: "p1-scale-triceratops", color: "#8f6b32",
      fact: "体长 9 米、高约 3 米，头上的大颈盾和三根长角就像一辆披着装甲的重型卡车。"
    },
    {
      id: "quetzalcoatlus", name: "风神翼龙", lengthM: 10.0, heightM: 4.8, weight: "约 200 公斤", era: "白垩纪晚期（非恐龙近亲）",
      audio: "p1-scale-quetzalcoatlus", color: "#6b5b8c",
      fact: "注意它不是恐龙，而是翼龙！站起来像长颈鹿一样高，展开双翼宽达 10 米，像一架小滑翔机。"
    },
    {
      id: "trex", name: "霸王龙", lengthM: 12.0, heightM: 4.0, weight: "约 8 吨", era: "白垩纪晚期",
      audio: "p1-scale-trex", color: "#a85d2f",
      fact: "身长约 12 米，比整辆校车还长！臀部高度约 4 米，一张大嘴能轻松吞下整张课桌。"
    },
    {
      id: "argentinosaurus", name: "阿根廷龙", lengthM: 35.0, heightM: 13.5, weight: "约 70 吨", era: "白垩纪",
      audio: "p1-scale-argentinosaurus", color: "#125749",
      fact: "地球陆地史上最大的巨人之一！体长可达 35 米，相当于 3 辆校车首尾相连，脖子抬起能望进四楼教室！"
    }
  ];

  const FOSSIL_LEVELS = [
    {
      id: "archaeopteryx", name: "始祖鸟化石", badge: "带羽毛的飞翔先锋",
      era: "1.5 亿年前 · 德国索伦霍芬石灰岩", audio: "p1-fossil-archaeopteryx",
      story: "恭喜你挖出了珍贵的始祖鸟骨架！仔细看它的翅膀边缘还印着清晰的羽毛痕迹，嘴里有小牙齿、尾巴长着长骨节，正是恐龙演化成鸟类的铁证！",
      rockColor: "#c8b58a", sandColor: "#dfc99b",
      facts: ["体长约 50 厘米", "翼尖保留着三根小爪子", "同时拥有恐龙与鸟类特征"]
    },
    {
      id: "triceratops", name: "三角龙化石", badge: "三根长角的装甲勇士",
      era: "6800 万年前 · 北美洲地狱溪组", audio: "p1-fossil-triceratops",
      story: "太棒啦！你清扫出了一具威风凛凛的三角龙骨架！它那扇巨大的骨质头盾和眉骨上的两根长角能保护脖子，抵挡霸王龙的进攻。",
      rockColor: "#b59676", sandColor: "#d6b892",
      facts: ["头骨就长达 2 米以上", "嘴前有坚硬的鹦鹉状喙", "成群生活的植食恐龙"]
    },
    {
      id: "trex", name: "霸王龙化石", badge: "白垩纪终极捕食者",
      era: "6600 万年前 · 北美洲晚白垩世", audio: "p1-fossil-trex",
      story: "惊人的考古发现！完整霸王龙骨架重见天日！它粗壮的后腿和布满香蕉大小牙齿的巨型头骨，让它拥有陆地动物中最强悍的咬合力。",
      rockColor: "#a8876d", sandColor: "#cfa984",
      facts: ["牙齿粗大如香蕉，边缘带锯齿", "前肢虽短却非常结实", "嗅觉极灵敏，擅长追踪猎物"]
    }
  ];

  // ========== 3. 植物与真菌扩容 ==========
  function miniPlantSvg(kind) {
    const map = {
      watermelon: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#eef6ee"/><circle cx="60" cy="48" r="30" fill="#2d7a46" stroke="#184a29" stroke-width="2.5"/><path d="M46 21 Q38 48 46 75 M60 18 V78 M74 21 Q82 48 74 75" stroke="#154726" stroke-width="4" fill="none"/><path d="M60 18 Q68 8 78 14" stroke="#3c7a38" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
      cucumber: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#eef6ee"/><path d="M24 58 Q56 26 96 36 Q102 44 92 52 Q56 46 30 68 Q20 66 24 58 Z" fill="#469143" stroke="#225220" stroke-width="2.2"/><circle cx="46" cy="48" r="2" fill="#d9f2b4"/><circle cx="64" cy="42" r="2" fill="#d9f2b4"/><circle cx="80" cy="42" r="2" fill="#d9f2b4"/><circle cx="96" cy="36" r="5" fill="#f2c94c"/></svg>',
      pumpkin: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#fbf3e6"/><ellipse cx="60" cy="52" rx="32" ry="24" fill="#e07b24" stroke="#8c420b" stroke-width="2.2"/><ellipse cx="60" cy="52" rx="18" ry="24" fill="#eb8d34" stroke="#8c420b" stroke-width="1.8"/><path d="M60 28 Q62 16 70 14" stroke="#487537" stroke-width="5" fill="none" stroke-linecap="round"/></svg>',
      tomato: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#fdf1ee"/><circle cx="60" cy="50" r="26" fill="#d94536" stroke="#8c2318" stroke-width="2.2"/><path d="M60 24 L52 34 L60 30 L68 34 Z M48 28 L60 27 L72 28" fill="#2d7a46" stroke="#1b4d2b" stroke-width="1.6"/><ellipse cx="50" cy="42" rx="5" ry="9" transform="rotate(-20 50 42)" fill="#fff" opacity=".32"/></svg>',
      potato: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#f7f3e8"/><path d="M26 52 C24 34 46 24 72 28 C94 32 98 54 84 66 C66 76 28 70 26 52 Z" fill="#c9a36b" stroke="#7d5d32" stroke-width="2.2"/><circle cx="48" cy="42" r="2.2" fill="#7d5d32"/><circle cx="72" cy="48" r="2.2" fill="#7d5d32"/><circle cx="58" cy="58" r="2" fill="#7d5d32"/></svg>',
      pepper: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#fdf1ee"/><path d="M36 28 Q68 24 88 54 Q94 68 82 70 Q58 64 38 42 Q30 34 36 28 Z" fill="#d63b2f" stroke="#821c15" stroke-width="2.2"/><path d="M36 28 Q28 20 22 24" stroke="#2d7a46" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
      pine: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#edf4ee"/><rect x="55" y="64" width="10" height="18" fill="#6e4b30"/><polygon points="60,12 34,42 86,42" fill="#1d6148"/><polygon points="60,28 28,58 92,58" fill="#287557"/><polygon points="60,44 24,70 96,70" fill="#328765"/><ellipse cx="88" cy="64" rx="8" ry="11" fill="#8f5d32" stroke="#523217" stroke-width="1.6"/></svg>',
      ginkgo: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#faf6e6"/><path d="M60 76 V48" stroke="#7d5c32" stroke-width="4" stroke-linecap="round"/><path d="M60 50 C28 46 22 24 34 14 C44 8 54 18 60 28 C66 18 76 8 86 14 C98 24 92 46 60 50 Z" fill="#e6b83c" stroke="#996f14" stroke-width="2.2"/></svg>',
      cycad: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#edf4ee"/><rect x="50" y="54" width="20" height="28" rx="6" fill="#6b4f35"/><g stroke="#2a6e46" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M60 56 Q36 32 16 36"/><path d="M60 56 Q44 24 32 16"/><path d="M60 56 Q76 24 88 16"/><path d="M60 56 Q84 32 104 36"/></g></svg>',
      shiitake: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#f7f0e6"/><rect x="52" y="48" width="16" height="28" rx="6" fill="#e8dcc8" stroke="#8a7459" stroke-width="2"/><path d="M22 50 C22 20 98 20 98 50 Z" fill="#825333" stroke="#4a2c18" stroke-width="2.2"/><path d="M44 30 L52 38 M66 28 L76 36 M58 34 L62 42" stroke="#f0dec6" stroke-width="2.2" stroke-linecap="round"/></svg>',
      woodear: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#f5efe8"/><rect x="14" y="58" width="92" height="16" rx="8" fill="#805b3c"/><path d="M32 60 C24 36 48 26 58 46 C64 26 90 32 82 60 Z" fill="#4a3832" stroke="#241915" stroke-width="2"/></svg>',
      yeast: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#fbf5e6"/><circle cx="48" cy="48" r="18" fill="#f2d388" stroke="#b3822e" stroke-width="2.2"/><circle cx="70" cy="34" r="9" fill="#f7e2a8" stroke="#b3822e" stroke-width="2"/><circle cx="78" cy="58" r="11" fill="#f2d388" stroke="#b3822e" stroke-width="2"/><circle cx="44" cy="46" r="5" fill="#d9a54a"/></svg>',
      penicillium: '<svg viewBox="0 0 120 90"><rect width="120" height="90" rx="10" fill="#eaf5f2"/><path d="M60 78 V44 M60 44 L44 30 M60 44 L60 26 M60 44 L76 30" stroke="#2c7a6b" stroke-width="3.5" stroke-linecap="round"/><g fill="#59b09a" stroke="#1d594d" stroke-width="1.5"><circle cx="40" cy="24" r="4"/><circle cx="36" cy="15" r="4"/><circle cx="60" cy="20" r="4"/><circle cx="60" cy="11" r="4"/><circle cx="80" cy="24" r="4"/><circle cx="84" cy="15" r="4"/></g></svg>'
    };
    return map[kind] || map.shiitake;
  }

  const NEW_FAMILIES = [
    {
      id: "cucurbitaceae", cn: "葫芦科", ln: "Cucurbitaceae", isNew: true, audio: "p1-fam-cucurbitaceae",
      svg: "gourd",
      imgs: ["Watermelon", "Cucumber"],
      steps: [
        ["看藤蔓", "大多是爱爬架子的草本藤蔓，茎边长着像小弹簧一样的 <b>卷须</b>，帮它们牢牢勾住篱笆。"],
        ["看花朵", "常开亮黄色或白色的五裂钟形花，分雄花和雌花——雌花下面顶着一个小瓜胚！"],
        ["看果实", "结大大的 <b>瓠果</b>（瓜类），外面有厚果皮，里面汁水饱满，藏着扁扁的瓜籽。"]
      ],
      relatives: "夏日清凉天团：<strong>西瓜、黄瓜、南瓜、冬瓜、丝瓜、苦瓜、葫芦</strong>，全是爱爬藤的瓜果大家族！"
    },
    {
      id: "solanaceae", cn: "茄科", ln: "Solanaceae", isNew: true, audio: "p1-fam-solanaceae",
      svg: "nightshade",
      imgs: ["Tomato", "Potato"],
      steps: [
        ["看花朵", "五片花瓣常连成小星星或小喇叭，五根雄蕊紧紧抱成一束锥形柱。"],
        ["看果蒂", "果实顶部常戴着一顶绿色的五角「小绿帽」（宿存花萼），番茄和茄子最明显！"],
        ["看安全", "茄科既有美味蔬菜，也有含生物碱的部位——<strong>发芽变绿的土豆千万不能吃</strong>！"]
      ],
      relatives: "餐桌熟面孔：<strong>番茄、土豆（马铃薯）、辣椒、茄子、枸杞</strong>。番茄和土豆其实是表亲呢！"
    },
    {
      id: "gymnosperm", cn: "裸子植物", ln: "Gymnosperms", isNew: true, audio: "p1-fam-gymnosperm",
      svg: "conifer",
      imgs: ["Pine", "Ginkgo"],
      steps: [
        ["看种子", "最大的秘密：<b>没有真正的花朵和果皮</b>，种子「光溜溜」地露在鳞片外面，所以叫裸子植物！"],
        ["看叶片", "松树和柏树的叶子细如绿针，不怕寒冬冰雪；银杏则长着独一无二的扇形叶。"],
        ["看球果", "松塔不是果实，而是木质化的「球果」，晴天干燥时鳞片张开，带小翅膀的松籽随风飞出。"]
      ],
      relatives: "古老的森林巨人：<strong>松树、柏树、杉树、银杏、苏铁</strong>，在恐龙时代它们就是地球森林的主角。"
    },
    {
      id: "fungi", cn: "真菌界 · 非植物", ln: "Fungi (Not Plants!)", isNew: true, isFungi: true, audio: "p1-fam-fungi",
      svg: "fungi",
      imgs: ["Shiitake", "Yeast"],
      steps: [
        ["划重点", "<b>蘑菇不是植物！</b>真菌独立成为「真菌界」，没有叶绿素，不能像植物一样晒太阳做光合作用。"],
        ["看吃法", "它们靠地下看不见的白色 <b>菌丝</b> 分解枯木和落叶吸收养分，是大自然最勤劳的清洁工。"],
        ["看繁殖", "不靠种子，而是靠伞盖下面飘出的亿万颗微小 <b>孢子</b> 繁衍后代。野外蘑菇只看不采不吃！"]
      ],
      relatives: "神奇真菌家族：<strong>香菇、木耳、金针菇、让面包蓬松的酵母菌、能造青霉素的青霉</strong>。亲缘上真菌甚至比植物更接近动物哦！"
    }
  ];

  const NEW_PLANT_BANK = {
    cucurbitaceae: [
      ["西瓜", "圆滚滚的大瓠果，红瓤多汁，黑籽整齐排在果肉里，是夏天的解暑明星。", "Watermelon"],
      ["黄瓜", "嫩绿修长，表面长着小刺瘤，顺着卷须爬架生长，开明黄色小花。", "Cucumber"],
      ["南瓜", "橙黄饱满、带着一瓣瓣纵棱，藤蔓能爬好几米远，烤熟香甜软糯。", "Pumpkin"]
    ],
    solanaceae: [
      ["番茄", "又叫西红柿，头顶戴着五片绿色小萼片，切开有满满多汁的种子室。", "Tomato"],
      ["土豆", "我们吃的是它长在地下的块茎而不是根！表皮发绿发芽时会产生龙葵素，不能吃。", "Potato"],
      ["辣椒", "果皮里有辣辣的辣椒素，原本是植物用来防备哺乳动物啃食的小武器，小鸟却不怕辣！", "Pepper"]
    ],
    gymnosperm: [
      ["松树", "四季常青，针状叶减少水分蒸发，松塔里藏着裸露的松子，不怕严寒。", "Pine"],
      ["银杏", "两亿多年前的活化石，秋天满树金黄小扇子，白果外面裹的其实是肉质种皮而不是果皮。", "Ginkgo"],
      ["苏铁", "俗称铁树，羽状硬叶像棕榈，但它是古老的裸子植物，恐龙曾爱吃它的嫩叶。", "Cycad"]
    ],
    fungi: [
      ["香菇", "长在朽木上的美味真菌，撑着褐色小伞，伞下褶皱里藏着无数微小孢子。", "Shiitake"],
      ["黑木耳", "下雨后在枯树干上舒展开来，软软的像一只只小耳朵，也是靠菌丝分解木头获取营养。", "Wood_ear"],
      ["酵母菌", "单细胞小真菌！它吃掉面团里的糖并吐出二氧化碳气泡，把馒头和面包撑得松松软软。", "Yeast"],
      ["青霉", "显微镜下像一把把小扫帚！科学家从它身上发现了拯救无数生命的神奇抗生素——青霉素。", "Penicillium"]
    ]
  };

  function extraFlowerSVG(type) {
    const common = '<svg class="flower-svg" viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">';
    if (type === "gourd") {
      const petals = [0, 72, 144, 216, 288].map(function (a) {
        return '<ellipse transform="rotate(' + a + ')" cy="-18" rx="11" ry="20" fill="#f7cf46" stroke="#a67c10"/>';
      }).join("");
      return common + '<g transform="translate(56 58)">' + petals + '<circle r="9" fill="#e69524"/></g>' +
        '<path d="M110 86 Q128 36 146 58 T176 42" fill="none" stroke="#3c7a38" stroke-width="3" stroke-linecap="round"/>' +
        '<text x="148" y="102" font-size="11" fill="#425f57" text-anchor="middle">五裂黄花 + 弹簧卷须</text></svg>';
    }
    if (type === "nightshade") {
      const petals = [0, 72, 144, 216, 288].map(function (a) {
        return '<polygon transform="rotate(' + a + ')" points="0,-32 8,-10 -8,-10" fill="#f6f2ff" stroke="#6f5a99"/>';
      }).join("");
      return common + '<g transform="translate(60 58)">' + petals + '<circle r="9" fill="#f2b82e"/></g>' +
        '<circle cx="145" cy="60" r="20" fill="#d94536"/><path d="M145 36 L138 45 L145 42 L152 45 Z" fill="#2d7a46"/>' +
        '<text x="145" y="102" font-size="11" fill="#425f57" text-anchor="middle">星形花 + 绿色小果帽</text></svg>';
    }
    if (type === "conifer") {
      return common + '<g stroke="#1d6148" stroke-width="2.5" stroke-linecap="round">' +
        '<path d="M56 84 L32 34 M56 84 L48 26 M56 84 L64 26 M56 84 L80 34"/></g>' +
        '<g transform="translate(142 54)" fill="#8f5d32" stroke="#523217" stroke-width="1.4"><ellipse cx="0" cy="0" rx="18" ry="26"/><path d="M-15 -8 Q0 2 15 -8 M-17 4 Q0 14 17 4 M-13 15 Q0 22 13 15" fill="none"/></g>' +
        '<text x="100" y="110" font-size="11" fill="#425f57" text-anchor="middle">针叶与木质松塔（无果皮包裹）</text></svg>';
    }
    if (type === "fungi") {
      return common + '<rect x="52" y="54" width="16" height="32" rx="6" fill="#ebe0cd" stroke="#856e52" stroke-width="2"/>' +
        '<path d="M24 56 C24 22 96 22 96 56 Z" fill="#9c5a33" stroke="#542c15" stroke-width="2"/>' +
        '<path d="M36 90 Q60 78 86 90 M48 96 Q68 88 94 98" stroke="#99b3a6" stroke-width="2" fill="none" stroke-dasharray="4 3"/>' +
        '<g fill="#ca7413"><circle cx="132" cy="48" r="3"/><circle cx="144" cy="40" r="2.5"/><circle cx="152" cy="54" r="3"/><circle cx="140" cy="64" r="2.5"/><circle cx="162" cy="44" r="2"/></g>' +
        '<text x="148" y="88" font-size="11" fill="#8c420b" text-anchor="middle">无叶绿素 · 孢子繁殖</text></svg>';
    }
    return "";
  }

  // ========== 4. 奇趣动物主题卡片 ==========
  const ECO_ANIMALS = {
    insects: [
      {
        name: "帝王蝶 · 完全变态", tag: "卵 → 幼虫 → 蛹 → 成虫", audio: "p1-ani-butterfly", photo: "butterfly", photoKey: "butterfly", habitat: "北美洲的草地、花园和林间空地；冬天会飞到墨西哥的森林里过冬",
        fact: "毛毛虫吐丝结成翠绿带金点的蛹，在里面完成神奇大变身，羽化成橘黑相间的帝王蝶，还能连续飞行几千公里去南方过冬！",
        svg: '<svg viewBox="0 0 220 110"><rect width="220" height="110" rx="12" fill="#f2f8ef"/><circle cx="26" cy="58" r="7" fill="#fff3b0" stroke="#997a1f" stroke-width="2"/><text x="26" y="88" font-size="11" text-anchor="middle" fill="#425f57">1.卵</text><path d="M56 58 Q64 48 72 58 Q80 48 88 58" stroke="#d9a426" stroke-width="9" fill="none" stroke-linecap="round"/><text x="72" y="88" font-size="11" text-anchor="middle" fill="#425f57">2.毛毛虫</text><ellipse cx="122" cy="56" rx="10" ry="17" fill="#63b572" stroke="#246336" stroke-width="2"/><text x="122" y="88" font-size="11" text-anchor="middle" fill="#425f57">3.绿蛹</text><g transform="translate(178 52)"><ellipse cx="-14" cy="-8" rx="15" ry="11" fill="#eb8226" stroke="#2b1e16" stroke-width="2"/><ellipse cx="14" cy="-8" rx="15" ry="11" fill="#eb8226" stroke="#2b1e16" stroke-width="2"/><ellipse cx="-11" cy="9" rx="11" ry="8" fill="#f2a246" stroke="#2b1e16" stroke-width="2"/><ellipse cx="11" cy="9" rx="11" ry="8" fill="#f2a246" stroke="#2b1e16" stroke-width="2"/><rect x="-3" y="-14" width="6" height="28" rx="3" fill="#2b1e16"/></g><text x="178" y="88" font-size="11" text-anchor="middle" fill="#425f57">4.蝴蝶</text></svg>'
      },
      {
        name: "蜜蜂 · 八字舞导航", tag: "昆虫语言大师", audio: "p1-ani-bee", photo: "bee", photoKey: "bee", habitat: "花园、果园和田野，大家一起住在蜂巢里",
        fact: "侦察蜂找到花蜜后，会飞回蜂巢跳起「8」字摇摆舞！摇摆的方向告诉同伴花丛和太阳的夹角，摇摆时间越长说明花丛越远。",
        svg: '<svg viewBox="0 0 220 110"><rect width="220" height="110" rx="12" fill="#fdf7e7"/><path d="M55 56 C55 24 105 24 110 56 C115 88 165 88 165 56 C165 24 115 24 110 56 C105 88 55 88 55 56 Z" fill="none" stroke="#d99a26" stroke-width="2.5" stroke-dasharray="5 4"/><g transform="translate(110 54)"><ellipse cx="0" cy="0" rx="16" ry="11" fill="#f2c438" stroke="#2b2113" stroke-width="2"/><path d="M-5 -10 V10 M4 -10 V10" stroke="#2b2113" stroke-width="3.5"/><ellipse cx="-4" cy="-14" rx="9" ry="6" fill="#fff" stroke="#7a9eb0" stroke-width="1.5" opacity=".85"/><ellipse cx="7" cy="-14" rx="8" ry="5" fill="#fff" stroke="#7a9eb0" stroke-width="1.5" opacity=".85"/></g><circle cx="190" cy="24" r="10" fill="#f5b82e"/></svg>'
      },
      {
        name: "屎壳郎 · 星空滚球手", tag: "草原大力士", audio: "p1-ani-dungbeetle", photo: "dungbeetle", photoKey: "dungbeetle", habitat: "草原、牧场和热带稀树草原",
        fact: "别小看蜣螂（屎壳郎）！它能推动比自己重一千倍的粪球，晚上还能抬头看着银河的星光走直线，是草原生态的超级清洁工。",
        svg: '<svg viewBox="0 0 220 110"><rect width="220" height="110" rx="12" fill="#f3f1e9"/><rect x="0" y="84" width="220" height="26" fill="#c7b083"/><circle cx="136" cy="64" r="24" fill="#785838" stroke="#45301c" stroke-width="2.2"/><g transform="translate(86 68)"><ellipse cx="0" cy="4" rx="18" ry="12" fill="#243832" stroke="#0f1c18" stroke-width="2"/><path d="M14 0 L28 -10 M12 8 L26 2 M-10 12 L-18 18" stroke="#0f1c18" stroke-width="3" stroke-linecap="round"/></g><g fill="#ca7413"><circle cx="40" cy="22" r="2"/><circle cx="72" cy="18" r="2.5"/><circle cx="110" cy="26" r="2"/><circle cx="176" cy="20" r="2.2"/></g></svg>'
      },
      {
        name: "螳螂 · 闪电猎手", tag: "0.05 秒出拳 + 180° 转头", audio: "p1-ani-mantis", photo: "mantis", photoKey: "mantis", habitat: "草地、灌木丛、农田和树林边",
        fact: "螳螂的两条前腿像带锯齿的镰刀，出击捕猎只要 0.05 秒，比人眨眼还快好几倍！它是极少数能把三角形小脑袋旋转 180 度向后看的昆虫，而且拥有立体视觉，能精准测算猎物距离。"
      },
      {
        name: "萤火虫 · 生物冷光灯", tag: "几乎不发热的高效冷光", audio: "p1-ani-firefly", photo: "firefly", photoKey: "firefly", habitat: "潮湿的草地、溪边、稻田和树林里",
        fact: "萤火虫腹部藏着荧光素和荧光素酶，遇上氧气就会发出梦幻的黄绿色光芒，而且几乎不产生热量，发光效率比普通灯泡高得多！不同种类的萤火虫还有专属的闪烁节奏，就像夜空中的摩斯密码。"
      },
      {
        name: "切叶蚁 · 地下蘑菇农夫", tag: "会种菜的昆虫农业家", audio: "p1-ani-leafcutter", photo: "leafcutter", photoKey: "leafcutter", habitat: "中美洲和南美洲的热带雨林",
        fact: "切叶蚁扛着比自己大好几倍的绿叶回巢，其实并不是为了直接吃叶子，而是把它们嚼碎铺成「营养土」，在地下洞穴里专门种植真菌蘑菇！蚁群里还有分工明确的采叶工、园丁和搬运工。"
      }
    ],
    deepsea: [
      {
        name: "蓝鲸 · 海洋巨无霸", tag: "地球史上最大动物", audio: "p1-ani-whale", photo: "whale", photoKey: "whale", habitat: "世界各大洋，夏天常在寒冷的极地海域吃东西",
        fact: "体长可达 30 米、重达 180 吨，心脏像一辆小汽车一样大！可它最爱吃的却是比手指还小的磷虾，一天能吃掉好几吨。",
        svg: '<svg viewBox="0 0 220 110"><rect width="220" height="110" rx="12" fill="#d9eef5"/><path d="M22 62 Q68 24 148 36 Q188 42 198 56 Q178 72 132 76 Q74 80 34 68 L14 80 L22 62 L12 46 Z" fill="#2b6b8f" stroke="#133d54" stroke-width="2"/><path d="M88 68 Q138 72 182 62" stroke="#b9e2f2" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="168" cy="52" r="2.8" fill="#fff"/><path d="M150 32 Q144 14 134 18 M152 32 Q160 12 170 18" stroke="#62b2d4" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>'
      },
      {
        name: "章鱼 · 三颗心脏的智者", tag: "蓝色血液 + 九个大脑", audio: "p1-ani-octopus", photo: "octopus", photoKey: "octopus", habitat: "温带和热带海洋，躲在海底的岩缝和珊瑚礁里",
        fact: "章鱼有三颗心脏（两颗给鳃供血、一颗给全身），每条腕足还有独立神经团，不仅会拧开玻璃瓶盖，还能瞬间变色隐身！",
        svg: '<svg viewBox="0 0 220 110"><rect width="220" height="110" rx="12" fill="#dcecf2"/><g transform="translate(110 44)"><ellipse cx="0" cy="-4" rx="26" ry="22" fill="#c95b49" stroke="#73291d" stroke-width="2"/><circle cx="-9" cy="2" r="4" fill="#fff"/><circle cx="-9" cy="2" r="2" fill="#1c2420"/><circle cx="9" cy="2" r="4" fill="#fff"/><circle cx="9" cy="2" r="2" fill="#1c2420"/><path d="M-20 14 Q-44 26 -38 44 M-10 18 Q-24 38 -14 48 M0 20 Q0 42 8 50 M12 18 Q26 38 20 48 M22 14 Q46 26 40 44" fill="none" stroke="#c95b49" stroke-width="7" stroke-linecap="round"/></g></svg>'
      },
      {
        name: "深海安康鱼 · 自带小灯笼", tag: "漆黑海底的钓鱼高手", audio: "p1-ani-anglerfish", photo: "anglerfish", photoKey: "anglerfish", habitat: "阳光照不到的深海，大约在海面下 1000 米的黑暗里",
        fact: "在阳光照不到的千米深海里，雌性安康鱼头顶长着一根发光「钓竿」，里面住着会发冷光的共生细菌，专门吸引好奇的小鱼游过来。",
        svg: '<svg viewBox="0 0 220 110"><rect width="220" height="110" rx="12" fill="#122c3d"/><ellipse cx="102" cy="64" rx="38" ry="26" fill="#3a4e5c" stroke="#1b262e" stroke-width="2"/><path d="M64 64 L44 50 L48 64 L44 78 Z" fill="#3a4e5c"/><path d="M126 70 Q138 74 142 64" stroke="#fff" stroke-width="2" fill="none"/><path d="M116 42 Q144 12 162 40" stroke="#9db5c4" stroke-width="2.5" fill="none"/><circle cx="164" cy="44" r="7" fill="#fff394"/><circle cx="164" cy="44" r="14" fill="#fff394" opacity=".28"/><circle cx="122" cy="56" r="3.5" fill="#d9f2ff"/></svg>'
      },
      {
        name: "珊瑚礁 · 海洋热带雨林", tag: "不是石头，是小动物！", audio: "p1-ani-coral", photo: "coral", photoKey: "coral", habitat: "温暖、清澈的热带浅海",
        fact: "五彩缤纷的珊瑚其实是由成千上万只微小「珊瑚虫」建造的石灰质城堡，不到 1% 的海底面积却养活了约四分之一的海洋鱼类！",
        svg: '<svg viewBox="0 0 220 110"><rect width="220" height="110" rx="12" fill="#d4eff2"/><path d="M44 100 V64 M44 78 L28 60 M44 70 L60 54" stroke="#e0745a" stroke-width="8" stroke-linecap="round"/><path d="M106 100 V54 M106 72 L88 52 M106 66 L124 46" stroke="#e8a641" stroke-width="8" stroke-linecap="round"/><path d="M168 100 V68 M168 82 L152 66 M168 78 L186 64" stroke="#53a688" stroke-width="8" stroke-linecap="round"/><ellipse cx="144" cy="34" rx="12" ry="6" fill="#2d74a8"/><polygon points="132,34 124,28 124,40" fill="#2d74a8"/></svg>'
      },
      {
        name: "雀尾螳螂虾 · 超级拳击手", tag: "出拳堪比子弹 + 16 种色觉", audio: "p1-ani-mantis_shrimp", photo: "mantis_shrimp", photoKey: "mantis_shrimp", habitat: "热带珊瑚礁和浅海的沙底洞穴里",
        fact: "别被它彩虹般漂亮的外壳骗了！雀尾螳螂虾挥动掠足的速度高达每秒 23 米，能在水中砸出瞬间沸腾的气泡冲击波，轻松敲碎坚硬的贝壳和螃蟹壳。它的复眼拥有多达 16 种感光细胞，能看见人类看不见的紫外线和偏振光！"
      },
      {
        name: "海马 · 爸爸育儿袋", tag: "由爸爸负责怀孕生娃", audio: "p1-ani-seahorse", photo: "seahorse", photoKey: "seahorse", habitat: "浅海的海草床、珊瑚礁和红树林",
        fact: "在动物世界里，海马是罕见的「超级奶爸」！海马妈妈把卵产进海马爸爸腹部的育儿袋里，由爸爸负责孵化、供氧和保护，几周后爸爸一鼓作气「生」出成百上千只迷你小海马。它还会用灵活的尾巴卷住海草，防止被海流冲走。"
      }
    ],
    herps: [
      {
        name: "青蛙 · 水陆变身两栖类", tag: "蝌蚪长腿变青蛙", audio: "p1-ani-frog", photo: "frog", photoKey: "frog", habitat: "池塘、稻田、溪边等潮湿的地方",
        fact: "小蝌蚪在水里用鳃呼吸，慢慢先长出后腿、再长前腿，尾巴吸收消失，最后用肺和湿润皮肤呼吸，跳上荷叶捉害虫！",
        svg: '<svg viewBox="0 0 220 110"><rect width="220" height="110" rx="12" fill="#e6f5ed"/><ellipse cx="112" cy="84" rx="64" ry="14" fill="#63a85b"/><g transform="translate(110 62)"><ellipse cx="0" cy="6" rx="26" ry="18" fill="#4f9948" stroke="#22521e" stroke-width="2"/><circle cx="-12" cy="-10" r="7" fill="#4f9948" stroke="#22521e" stroke-width="2"/><circle cx="-12" cy="-10" r="3" fill="#fff"/><circle cx="12" cy="-10" r="7" fill="#4f9948" stroke="#22521e" stroke-width="2"/><circle cx="12" cy="-10" r="3" fill="#fff"/><path d="M-10 8 Q0 15 10 8" stroke="#22521e" stroke-width="2" fill="none"/></g></svg>'
      },
      {
        name: "变色龙 · 独立双眸变装王", tag: "360° 转眼 + 闪电长舌", audio: "p1-ani-chameleon", photo: "chameleon", photoKey: "chameleon", habitat: "非洲和马达加斯加的森林、灌丛",
        fact: "变色龙的两只眼睛可以同时看向不同方向！它变色不只是为了躲藏，还会根据心情、温度和阳光改变皮肤颜色呢。",
        svg: '<svg viewBox="0 0 220 110"><rect width="220" height="110" rx="12" fill="#f3f8ec"/><path d="M18 82 L202 74" stroke="#7d5c32" stroke-width="6" stroke-linecap="round"/><path d="M72 68 Q94 34 134 42 Q152 46 154 62 Q132 72 94 72 Q72 72 60 80 Q50 86 58 92 Q68 94 68 84" fill="#5aa854" stroke="#235720" stroke-width="2.2"/><circle cx="138" cy="52" r="6" fill="#e6cf4c" stroke="#235720" stroke-width="1.8"/><circle cx="138" cy="52" r="2.2" fill="#1c2420"/><path d="M154 58 L190 48" stroke="#d95b7a" stroke-width="3" stroke-linecap="round"/></svg>'
      },
      {
        name: "海龟 · 跨越万里的导航员", tag: "感知地球磁场回家", audio: "p1-ani-turtle", photo: "turtle", photoKey: "turtle", habitat: "温暖的海洋；妈妈会回到沙滩上产卵",
        fact: "小海龟刚破壳就冲向大海，游遍大洋成长二十多年后，雌海龟能靠感知地球磁场，精准游回当年自己出生的那片沙滩产卵！",
        svg: '<svg viewBox="0 0 220 110"><rect width="220" height="110" rx="12" fill="#d9eef5"/><g transform="translate(110 56)"><ellipse cx="0" cy="0" rx="34" ry="22" fill="#3a7d5c" stroke="#18422d" stroke-width="2.2"/><path d="M-16 -16 L0 -8 L16 -16 M-22 2 L0 -8 L22 2 M0 -8 V20" stroke="#9ad1a9" stroke-width="1.8" fill="none"/><circle cx="42" cy="-2" r="10" fill="#569e74" stroke="#18422d" stroke-width="2"/><circle cx="45" cy="-4" r="2" fill="#1c2420"/><ellipse cx="14" cy="-24" rx="16" ry="7" transform="rotate(-24 14 -24)" fill="#569e74" stroke="#18422d" stroke-width="2"/><ellipse cx="14" cy="24" rx="16" ry="7" transform="rotate(24 14 24)" fill="#569e74" stroke="#18422d" stroke-width="2"/></g></svg>'
      },
      {
        name: "美西螈 · 再生小精灵", tag: "断肢与器官都能重新长出", audio: "p1-ani-axolotl", photo: "axolotl", photoKey: "axolotl", habitat: "墨西哥的湖泊和运河里",
        fact: "头顶六条羽毛状外鳃、嘴角仿佛总在微笑的美西螈，其实是终生保持幼体模样的「永远长不大的蝾螈」。它拥有惊人的超强再生本领，就算腿、尾巴甚至部分心脏和大脑受伤，也能完好无损地重新长出来，是科学家最着迷的生命奇迹之一！"
      },
      {
        name: "科莫多巨蜥 · 岛屿巨龙", tag: "现存体型最大的蜥蜴", audio: "p1-ani-komodo", photo: "komodo", photoKey: "komodo", habitat: "印度尼西亚的科莫多等几座小岛上",
        fact: "生活在印度尼西亚海岛上的科莫多巨蜥，身长可达 3 米、体重超过 70 公斤，是地球上现存最大的蜥蜴！它不停吐出分叉的黄色长舌收集空气中的气味分子，连几公里外的食物都能精准闻出来，奔跑和游泳都十分厉害。"
      },
      {
        name: "加拉帕戈斯象龟 · 百年慢行巨人", tag: "陆地上的百岁长寿星", audio: "p1-ani-tortoise", photo: "tortoise", photoKey: "tortoise", habitat: "太平洋上的加拉帕戈斯群岛",
        fact: "加拉帕戈斯象龟是世界上体型最大的陆龟，背甲可以长到超过 1 米长、重达两三百公斤！它们新陈代谢非常缓慢，一天能睡上十几个小时，甚至不吃不喝也能坚持好几个月，寿命常常超过 100 岁，是名副其实的「活历史见证者」。"
      }
    ],
    mammals: [
      {
        name: "鸭嘴兽 · 会下蛋的哺乳动物", tag: "鸭嘴 + 产卵 + 电磁雷达", audio: "p1-ani-platypus", photo: "platypus", photoKey: "platypus", habitat: "澳大利亚东部的河流和溪流边",
        fact: "长着扁扁的鸭嘴巴、水獭一样的尾巴，还会像鸟一样下蛋，却用乳汁哺育宝宝——澳洲的鸭嘴兽就是这么神奇的单孔目哺乳动物！它在水下觅食时会紧闭双眼和耳朵，全靠鸭嘴上敏锐的「电感受器」探测小虾小虫肌肉发出的微弱电流。"
      },
      {
        name: "穿山甲 · 松果鳞片武士", tag: "唯一全身披鳞的哺乳动物", audio: "p1-ani-pangolin", photo: "pangolin", photoKey: "pangolin", habitat: "亚洲和非洲的森林与草原",
        fact: "穿山甲全身覆盖着像松果一样层层叠叠的角质鳞片，成分其实和我们的指甲一样！遇到天敌时，它会迅速蜷缩成一个连狮子都咬不开的坚固鳞甲球。它没有牙齿，却有一条比身体还长的黏糊糊长舌头，专门钻进白蚁巢里大快朵颐。"
      },
      {
        name: "树懒 · 慢动作冠军", tag: "倒挂树枝 + 毛发种绿藻", audio: "p1-ani-sloth", photo: "sloth", photoKey: "sloth", habitat: "中美洲和南美洲热带雨林的树冠上",
        fact: "树懒是雨林里的「极致省电大师」，靠着弯钩一样的长爪子整天舒舒服服地倒挂在树枝上，连睡觉和吃饭都不下来！它消化一片树叶可能要花上好几天，潮湿的毛发里还会长出绿色的藻类，既能帮它伪装成树叶，又能补充营养。"
      },
      {
        name: "蝙蝠 · 超声波夜航员", tag: "唯一真正会飞的哺乳动物", audio: "p1-ani-bat", photo: "bat", photoKey: "bat", habitat: "洞穴、树洞或屋檐下，晚上出来飞行找食物",
        fact: "蝙蝠是唯一进化出真正飞行能力的哺乳动物，它的翅膀其实是由超长的手指间连着薄薄翼膜构成的！大多数蝙蝠在漆黑的夜里会发出人类听不见的超声波，通过监听声音撞到物体后弹回来的「回声」，就能精准躲开树枝、捕捉飞虫。"
      },
      {
        name: "海獭 · 牵手睡觉的敲贝专家", tag: "会用石块当工具的萌物", audio: "p1-ani-seaotter", photo: "seaotter", photoKey: "seaotter", habitat: "北太平洋寒冷的近岸海域和海藻林",
        fact: "海獭拥有动物界最浓密的绒毛，每平方厘米有超过十万根毛发帮它抵御冰冷海水！为了睡觉时不被海浪冲散，海獭会互相牵着小手，或者用海带把自己缠起来。它还会把光滑的石头藏在腋下「小口袋」里，仰泳时把石头放在肚皮上敲开硬壳贝类！"
      },
      {
        name: "狐獴 · 草原直立哨兵", tag: "轮流放哨的团结大家庭", audio: "p1-ani-meerkat", photo: "meerkat", photoKey: "meerkat", habitat: "非洲南部干旱的草原和沙漠边缘",
        fact: "生活在非洲南部干旱草原的狐獴，最经典的动作就是用尾巴当支架笔直地站起来眺望远方！它们过着高度团结的群居生活，大家忙着挖洞找虫子吃时，总会有几只「哨兵」站在高处警惕老鹰，一旦发现危险就发出不同音调的警报声。"
      }
    ],
    extreme: [
      {
        name: "帝企鹅 · 南极抱团取暖", tag: "零下 50°C 孵蛋的超级爸爸", audio: "p1-ani-emperor_penguin", photo: "emperor_penguin", photoKey: "emperor_penguin", habitat: "南极洲的冰原和周围冰冷的海洋",
        fact: "帝企鹅是体型最大的企鹅，敢在南极最酷寒的暴风雪冬天里繁殖！妈妈产下蛋后去大海觅食，爸爸就把蛋稳稳托在脚背上、用温暖的腹褶盖住，连续两个多月不吃东西。几千只企鹅爸爸还会紧紧挤成一团轮流站外圈，共同抵御零下 50 度的严寒！"
      },
      {
        name: "北极熊 · 中空保暖白毛", tag: "透明中空毛 + 黑色皮肤", audio: "p1-ani-polar_bear", photo: "polar_bear", photoKey: "polar_bear", habitat: "北极的海冰、海岸和苔原",
        fact: "看起来雪白的北极熊，其实藏着两个保暖秘密：它的毛发并不是白色的，而是像微小吸管一样的透明中空管，既能反射阳光显得洁白，又能把热量锁在贴近皮肤的地方；更神奇的是，白毛下面藏着一层能够吸收阳光热量的黑色皮肤！"
      },
      {
        name: "单峰骆驼 · 沙漠长途之舟", tag: "驼峰存脂肪 + 三层防沙眼", audio: "p1-ani-camel", photo: "camel", photoKey: "camel", habitat: "非洲北部和亚洲西部的沙漠",
        fact: "很多人以为骆驼的驼峰里装着水，其实里面储存的是高能量脂肪！分解脂肪不仅能提供能量，还能产生水分，让骆驼在沙漠里好几天不喝水也能远行。它还有浓密的双排长睫毛、能自动闭合的鼻孔和宽大柔软的脚掌，完全不怕风沙和滚烫沙地。"
      },
      {
        name: "耳廓狐 · 大耳朵散热器", tag: "沙漠里的迷你顺风耳", audio: "p1-ani-fennec_fox", photo: "fennec_fox", photoKey: "fennec_fox", habitat: "非洲撒哈拉沙漠",
        fact: "耳廓狐是世界上最小的狐狸，却长着一对长达 15 厘米、几乎占身高一半的超大耳朵！大耳朵布满毛细血管，就像天然散热器一样帮它在炎热的撒哈拉沙漠降温，同时还能听见地下沙层里昆虫爬行的细微声响。"
      },
      {
        name: "雪豹 · 雪山大尾巴幽灵", tag: "毛绒长尾当围巾和平衡杆", audio: "p1-ani-snow_leopard", photo: "snow_leopard", photoKey: "snow_leopard", habitat: "亚洲中部的高山，常在雪线附近活动",
        fact: "隐居在海拔三四千米高原雪山上的雪豹，灰白带黑斑的皮毛让它完美融入岩石与积雪。它有一条几乎和身体一样长的蓬松大尾巴，在陡峭悬崖间飞跃十几米时能帮它精准保持平衡，夜晚睡觉时还能把大尾巴卷在鼻子和脸上当暖和的围巾！"
      },
      {
        name: "北极狐 · 四季换装大师", tag: "冬天雪白 + 夏天灰棕", audio: "p1-ani-arctic_fox", photo: "arctic_fox", photoKey: "arctic_fox", habitat: "北极的苔原和冰雪地带",
        fact: "北极狐的毛色会跟着季节自动「换皮肤」：冬天换成一身纯白厚绒毛，完美隐藏在冰天雪地里，连脚底板都长满防滑保暖毛；到了夏天积雪融化，它又会褪毛变成灰褐色，悄无声息地融入苔原岩石和草丛中。"
      }
    ],
    birds: [
      {
        name: "蜂鸟 · 倒着飞的空中宝石", tag: "每秒振翅 50 次 + 悬停倒飞", audio: "p1-ani-hummingbird", photo: "hummingbird", photoKey: "hummingbird", habitat: "美洲的花园、森林和山地",
        fact: "蜂鸟是世界上最小的鸟类，翅膀每秒能以「8」字形高速扇动 50 到 80 次，发出像蜜蜂一样的嗡嗡声！它是唯一能像直升机一样原地悬停、甚至向后倒飞的鸟类，长长的针状鸟喙能轻松伸进花朵深处吸食甜甜的花蜜。"
      },
      {
        name: "火烈鸟 · 粉红滤食舞者", tag: "吃出来的粉红色羽毛", audio: "p1-ani-flamingo", photo: "flamingo", photoKey: "flamingo", habitat: "咸水湖、潟湖和浅水湿地",
        fact: "刚出壳的小火烈鸟其实是灰白色的！它们之所以长成绚丽的粉红色，是因为常年吃富含虾青素和类胡萝卜素的藻类与小卤虫，色素慢慢沉淀在了羽毛里。火烈鸟还会把弯弯的嘴巴倒扣在水里过滤食物，并且经常单脚站立来减少体温流失。"
      },
      {
        name: "军舰鸟 · 红色大气球", tag: "空中海盗 + 喉囊红气球", audio: "p1-ani-frigatebird", photo: "frigatebird", photoKey: "frigatebird", habitat: "热带海洋上的岛屿和海岸",
        fact: "繁殖季节的雄性军舰鸟，会把胸前鲜红的喉囊吹成一个硕大无比的红气球，向路过的雌鸟炫耀魅力！它拥有鸟类中最惊人的翼展体重比，可以借着上升气流在海面上连续滑翔好几个星期不落地，连睡觉都能让半个大脑轮流打盹。"
      },
      {
        name: "信天翁 · 御风滑翔万里", tag: "翼展 3.5 米的远洋滑翔机", audio: "p1-ani-albatross", photo: "albatross", photoKey: "albatross", habitat: "南方大洋的开阔海面，在偏远的海岛上筑巢",
        fact: "漂泊信天翁张开翅膀宽达 3.5 米，是现存翼展最大的鸟类！它非常懂得利用海面不同高度的风速差「动态滑翔」，几乎不用扇动翅膀就能一天飞上几百公里，甚至能乘风绕地球飞行整整一圈，是海洋上空最优雅的超级滑翔机。"
      },
      {
        name: "啄木鸟 · 自带防震头盔", tag: "每秒啄木 20 次不头晕", audio: "p1-ani-woodpecker", photo: "woodpecker", photoKey: "woodpecker", habitat: "森林和有大树的公园",
        fact: "啄木鸟每天能用坚硬的尖嘴敲击树干上万次，冲击力大到惊人却从不得脑震荡！秘密在于它有着海绵般减震的头骨结构，以及一条超长、像安全带一样绕在头骨后方的舌骨，既能牢牢固定大脑缓冲震动，又能把长舌头伸进树洞钩出害虫。"
      },
      {
        name: "猫头鹰 · 无声夜行猎手", tag: "梳齿飞羽静音 + 270° 转头", audio: "p1-ani-owl", photo: "owl", photoKey: "owl", habitat: "森林、农田和村庄附近，多在夜里活动",
        fact: "猫头鹰飞过头顶时几乎一点声音都没有！因为它的飞羽前缘长着像小梳子一样的锯齿，能打散气流消除风声。它圆圆的「面盘」就像雷达卫星锅，能把微弱的声波汇集到左右高低不对称的双耳里，就算在漆黑夜晚也能听声辨位、精准捕猎！"
      }
    ]
  };

  // ========== 5. 伪装捉迷藏 5 关（统一绘本插画，tx/ty 为归一化中心，rx/ry 为归一化椭圆命中半径） ==========
  const CAMO_LEVELS = [
    {
      id: "leaf", name: "秋林 · 找枯叶蝶", target: "枯叶蝶", audio: "p1-camo-leaf",
      storybookImg: "./images/storybook/camo-leaf-butterfly.webp",
      tx: 0.675, ty: 0.31, rx: 0.105, ry: 0.27,
      hint: "仔细看看画面右上方，有一片「枯叶」长着细细的触角和小脚！",
      fact: "枯叶蝶把翅膀合拢时，背面的纹路连叶脉、叶柄和斑点都和真的枯叶一模一样！可一旦展开翅膀，里面其实是灿烂的蓝橙色。",
      bg: "#8d6339"
    },
    {
      id: "arctic_hare", name: "雪原 · 找北极兔", target: "北极兔", audio: "ani-camo-arctic-hare",
      storybookImg: "./images/storybook/camo-arctic-hare.webp",
      tx: 0.235, ty: 0.635, rx: 0.125, ry: 0.20,
      hint: "看看左下方灰蓝色岩石旁边，谁露出了黑黑的耳尖和亮晶晶的小眼睛？",
      fact: "北极兔冬天会换上纯白色的厚厚冬毛，蹲在雪地里就像一团圆滚滚的雪球！到了夏天，它的毛又会变成灰褐色，好和苔原石头融为一体。",
      bg: "#dce6ef"
    },
    {
      id: "stick", name: "树枝丛 · 找竹节虫", target: "竹节虫", audio: "p1-camo-stick",
      storybookImg: "./images/storybook/camo-stick-insect.webp",
      tx: 0.675, ty: 0.485, rx: 0.15, ry: 0.17,
      hint: "看看画面中间偏右的树枝丛，有一根斜斜的「小树枝」长着细细的长腿和触角！",
      fact: "竹节虫把身体拉得细长，连关节都像竹节和树枝分叉。风一吹，它还会跟着树枝轻轻晃动，让天敌小鸟完全看不出破绽！",
      bg: "#6b4a2b"
    },
    {
      id: "octopus", name: "珊瑚礁 · 找拟态章鱼", target: "拟态章鱼", audio: "p1-camo-octopus",
      storybookImg: "./images/storybook/camo-mimic-octopus.webp",
      tx: 0.47, ty: 0.63, rx: 0.27, ry: 0.35,
      hint: "仔细看看画面中间偏左的礁石和沙地，那里趴着一只和礁石颜色一样的章鱼，正用两只眼睛悄悄看着你！",
      fact: "章鱼皮肤里有成千上万个色素细胞，不到一秒就能把肤色和花纹变成周围珊瑚或礁石的样子，还能改变皮肤凹凸质感！",
      bg: "#5d5a3c"
    },
    {
      id: "fox", name: "冬日雪原 · 找北极狐", target: "北极狐", audio: "p1-camo-fox",
      storybookImg: "./images/storybook/camo-arctic-fox.webp",
      tx: 0.70, ty: 0.52, rx: 0.13, ry: 0.15,
      hint: "看看画面右边的雪地里，谁把毛茸茸的大尾巴卷在身边，露出了小尖耳朵和黑亮的小鼻头？",
      fact: "北极狐拥有「季节换装」的超能力：夏天毛色呈灰褐色融入苔原，冬天换成蓬松雪白的厚毛，在雪地里既保暖又隐身！",
      bg: "#dce6ef"
    }
  ];

  // ========== 6. 第一期新增 16 道探索问答 ==========
  function quizSvg(kind) {
    const map = {
      timeline_o2: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#185c57"/><ellipse cx="90" cy="150" rx="52" ry="26" fill="#468c64"/><ellipse cx="185" cy="154" rx="56" ry="28" fill="#3a7a56"/><g fill="#b9f2cc"><circle cx="95" cy="96" r="10"/><circle cx="145" cy="70" r="14"/><circle cx="195" cy="100" r="11"/><circle cx="128" cy="116" r="7"/></g><text x="145" y="75" text-anchor="middle" font-size="11" font-weight="700" fill="#125749">O₂</text><text x="140" y="34" text-anchor="middle" font-size="15" font-weight="700" fill="#e6f7ec">38 亿年前的海洋造氧先锋</text></svg>',
      timeline_bug: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#c7e2c5"/><g transform="translate(140 86)"><ellipse cx="-38" cy="-14" rx="56" ry="12" transform="rotate(-10 -38 -14)" fill="#f0faf5" stroke="#1e5947" stroke-width="2"/><ellipse cx="38" cy="-14" rx="56" ry="12" transform="rotate(10 38 -14)" fill="#f0faf5" stroke="#1e5947" stroke-width="2"/><rect x="-6" y="-18" width="12" height="58" rx="6" fill="#166356"/><circle cx="0" cy="-22" r="9" fill="#ca7413"/></g><text x="140" y="160" text-anchor="middle" font-size="14" font-weight="700" fill="#142f29">石炭纪翼展 70 厘米的巨脉蜻蜓</text></svg>',
      living_fossil: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#faf4e1"/><path d="M140 132 V86" stroke="#7d5c32" stroke-width="5" stroke-linecap="round"/><path d="M140 88 C92 82 82 46 100 32 C116 22 132 38 140 54 C148 38 164 22 180 32 C198 46 188 82 140 88 Z" fill="#e6b83c" stroke="#996f14" stroke-width="2.5"/><text x="140" y="160" text-anchor="middle" font-size="14" font-weight="700" fill="#594012">陪伴恐龙走过 2 亿多年的扇形叶</text></svg>',
      dino_size: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#eef4eb"/><line x1="24" y1="138" x2="256" y2="138" stroke="#125749" stroke-width="2.5"/><path d="M36 138 Q64 88 94 94 Q124 98 156 40 Q168 24 182 32 Q166 56 158 98 L166 138 H150 L144 114 H104 L98 138 Z" fill="#125749"/><rect x="196" y="114" width="44" height="24" rx="4" fill="#d69e2e"/><circle cx="208" cy="138" r="5" fill="#222"/><circle cx="228" cy="138" r="5" fill="#222"/><text x="140" y="164" text-anchor="middle" font-size="13" font-weight="700" fill="#142f29">35 米巨龙 vs 11 米校车</text></svg>',
      dino_bird_small: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#e9f5f0"/><g transform="translate(140 84)"><ellipse cx="0" cy="0" rx="22" ry="12" fill="#1d9a78"/><path d="M22 -2 L54 -6" stroke="#142f29" stroke-width="3" stroke-linecap="round"/><ellipse cx="-8" cy="-18" rx="18" ry="8" transform="rotate(-24 -8 -18)" fill="#6ad1a8"/><circle cx="10" cy="-4" r="2.5" fill="#fff"/></g><text x="140" y="156" text-anchor="middle" font-size="14" font-weight="700" fill="#125749">今天活着的最小恐龙是谁？</text></svg>',
      fossil_arch: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#e3d2af"/><g stroke="#fff8e8" stroke-width="4" fill="none" stroke-linecap="round"><path d="M100 112 L138 82 L176 94"/><path d="M138 82 L112 46 M138 82 L166 44"/><path d="M100 112 L74 134"/><circle cx="182" cy="86" r="10"/></g><text x="140" y="162" text-anchor="middle" font-size="14" font-weight="700" fill="#59401a">同时印着羽毛、牙齿和长尾骨的化石</text></svg>',
      fungi_q: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#f7efe6"/><rect x="128" y="88" width="24" height="48" rx="8" fill="#ebd9be" stroke="#7d6243" stroke-width="2.5"/><path d="M76 92 C76 38 204 38 204 92 Z" fill="#9c5a33" stroke="#522c15" stroke-width="2.5"/><text x="140" y="162" text-anchor="middle" font-size="14" font-weight="700" fill="#522c15">香菇、木耳、酵母菌属于哪一界？</text></svg>',
      gourd_q: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#eef6eb"/><circle cx="105" cy="90" r="34" fill="#2d7a46" stroke="#184a29" stroke-width="2.5"/><path d="M168 112 Q186 58 204 80 T232 62" fill="none" stroke="#3c7a38" stroke-width="4" stroke-linecap="round"/><text x="140" y="158" text-anchor="middle" font-size="14" font-weight="700" fill="#184a29">西瓜、黄瓜、南瓜共有的家族</text></svg>',
      solan_q: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#fdf1ee"/><circle cx="102" cy="88" r="28" fill="#d94536"/><path d="M102 58 L94 68 L102 64 L110 68 Z" fill="#2d7a46"/><ellipse cx="184" cy="92" rx="32" ry="22" fill="#c9a36b" stroke="#7d5d32" stroke-width="2"/><text x="140" y="158" text-anchor="middle" font-size="14" font-weight="700" fill="#7d2e24">番茄和土豆是一对亲戚！</text></svg>',
      photo_q: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#e9f5ec"/><circle cx="48" cy="42" r="20" fill="#f5c23b"/><path d="M90 124 C90 54 196 44 214 94 C186 140 116 144 90 124 Z" fill="#3a8f53" stroke="#184f2b" stroke-width="2.5"/><circle cx="176" cy="46" r="10" fill="#7fd1e8"/><text x="176" y="50" text-anchor="middle" font-size="10" font-weight="700" fill="#103f36">O₂</text><text x="140" y="162" text-anchor="middle" font-size="14" font-weight="700" fill="#125749">阳光 + 水 + 二氧化碳 → ？</text></svg>',
      seed_q: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#f0f7fa"/><g stroke="#425f57" stroke-width="2"><line x1="88" y1="86" x2="88" y2="54"/><path d="M72 54 Q88 38 104 54" fill="none"/><line x1="150" y1="74" x2="150" y2="42"/><path d="M134 42 Q150 26 166 42" fill="none"/><line x1="208" y1="92" x2="208" y2="60"/><path d="M192 60 Q208 44 224 60" fill="none"/></g><text x="140" y="156" text-anchor="middle" font-size="14" font-weight="700" fill="#125749">小种子怎么去远方安家？</text></svg>',
      gymno_q: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#edf4ee"/><polygon points="140,22 96,76 184,76" fill="#1d6148"/><polygon points="140,50 86,108 194,108" fill="#2c7a5c"/><rect x="132" y="108" width="16" height="26" fill="#6e4b30"/><text x="140" y="160" text-anchor="middle" font-size="14" font-weight="700" fill="#125749">松树与银杏的共同秘密</text></svg>',
      camo_q: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#e6d6b8"/><path d="M98 92 C110 44 168 48 182 88 C160 128 112 126 98 92 Z" fill="#9c6e3b" stroke="#523618" stroke-width="2.5"/><path d="M98 92 L180 88" stroke="#523618" stroke-width="2"/><text x="140" y="158" text-anchor="middle" font-size="14" font-weight="700" fill="#4f3314">合起翅膀就像一片干枯树叶！</text></svg>',
      octo_q: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#dceef5"/><ellipse cx="140" cy="70" rx="34" ry="28" fill="#c95b49"/><circle cx="128" cy="74" r="5" fill="#fff"/><circle cx="152" cy="74" r="5" fill="#fff"/><text x="140" y="154" text-anchor="middle" font-size="14" font-weight="700" fill="#133d54">深海聪明鬼：章鱼有几颗心脏？</text></svg>',
      bee_q: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#fdf6e3"/><path d="M80 84 C80 48 134 48 140 84 C146 120 200 120 200 84 C200 48 146 48 140 84 C134 120 80 120 80 84 Z" fill="none" stroke="#ca7413" stroke-width="3" stroke-dasharray="6 4"/><text x="140" y="156" text-anchor="middle" font-size="14" font-weight="700" fill="#70430b">蜜蜂在蜂巢里跳「8」字舞干嘛？</text></svg>',
      foodweb_q: '<svg viewBox="0 0 280 180"><rect width="280" height="180" rx="14" fill="#edf6eb"/><circle cx="46" cy="84" r="22" fill="#f5c23b"/><text x="46" y="88" text-anchor="middle" font-size="12" font-weight="700" fill="#5c3d00">太阳</text><rect x="94" y="64" width="44" height="40" rx="10" fill="#63a85b"/><text x="116" y="88" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">青草</text><rect x="160" y="64" width="44" height="40" rx="10" fill="#d99a46"/><text x="182" y="88" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">兔子</text><rect x="224" y="64" width="44" height="40" rx="10" fill="#c95b3b"/><text x="246" y="88" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">狐狸</text><text x="140" y="154" text-anchor="middle" font-size="14" font-weight="700" fill="#125749">如果草原上的狐狸突然全部消失…</text></svg>'
    };
    return map[kind] || "";
  }

  const NEW_QUIZ_QUESTIONS = [
    {
      f: "eco", q: "约 38 亿年前，是谁最早在海洋里做光合作用、悄悄给地球制造出氧气？", svg: "timeline_o2",
      options: ["蓝藻", "霸王龙", "猛犸象", "三叶虫"], answer: 0,
      why: "原始海洋里的蓝藻最早学会了利用阳光制造养分并释放氧气，慢慢改变了地球大气。"
    },
    {
      f: "eco", q: "石炭纪为什么会出现翼展超过 70 厘米的巨脉蜻蜓？", svg: "timeline_bug",
      options: ["那时空气含氧量高达约 35%", "那时没有重力", "那时地球全是冰川", "因为它们吃肉长大的"], answer: 0,
      why: "石炭纪茂密的蕨类森林释放了大量氧气，让靠气管呼吸的节肢动物长得格外巨大。"
    },
    {
      f: "eco", q: "下列哪一种生物被称为跨越两亿多年的「植物活化石」？", svg: "living_fossil",
      options: ["银杏", "油菜花", "向日葵", "小麦"], answer: 0,
      why: "银杏早在恐龙时代就广泛分布，独特的扇形叶片几乎保留了远古模样。"
    },
    {
      f: "dino", q: "以下哪一种陆地恐龙体长可达约 35 米，相当于 3 辆校车连在一起？", svg: "dino_size",
      options: ["阿根廷龙", "三角龙", "始祖鸟", "迅猛龙"], answer: 0,
      why: "阿根廷龙是已知陆地史上最大的蜥脚类恐龙之一，体长可达 35 米左右。"
    },
    {
      f: "dino", q: "今天依然活在地球上的「最小恐龙」是谁？", svg: "dino_bird_small",
      options: ["吸蜜蜂鸟", "霸王龙", "风神翼龙", "尼罗鳄"], answer: 0,
      why: "鸟类就是现生恐龙！吸蜜蜂鸟体长不到 10 厘米、重约 2 克，是今天最小的恐龙。"
    },
    {
      f: "dino", q: "挖掘始祖鸟化石时，哪一组特征最能证明鸟类由恐龙演化而来？", svg: "fossil_arch",
      options: ["同时拥有羽毛、牙齿和长骨质尾巴", "长着坚硬的龟壳", "生活在大海里用鳃呼吸", "体型比大象还大"], answer: 0,
      why: "始祖鸟既有像鸟的飞行羽毛，又保留了兽脚类恐龙的牙齿、翼爪和长尾骨。"
    },
    {
      f: "plant", q: "香菇、木耳和做面包的酵母菌，在生物学上属于哪一界？", svg: "fungi_q",
      options: ["真菌界（不是植物！）", "十字花科植物", "裸子植物", "藻类植物"], answer: 0,
      why: "蘑菇没有叶绿素、不能做光合作用，而是靠菌丝吸收养分、靠孢子繁殖，属于独立的真菌界。"
    },
    {
      f: "plant", q: "西瓜、黄瓜、南瓜爱爬藤、有卷须，它们都属于哪一科？", svg: "gourd_q",
      options: ["葫芦科", "禾本科", "百合科", "蔷薇科"], answer: 0,
      why: "西瓜、黄瓜、南瓜、冬瓜和丝瓜都是葫芦科大家族的成员。"
    },
    {
      f: "plant", q: "番茄和土豆是同科亲戚，关于发芽变绿的土豆，哪种说法正确？", svg: "solan_q",
      options: ["含有龙葵素，千万不能吃", "更有营养，生吃最好", "会变成番茄", "洗一洗就能吃"], answer: 0,
      why: "番茄和土豆都属于茄科；发芽变绿的土豆表皮会积累有毒的龙葵素，不能食用。"
    },
    {
      f: "plant", q: "松树和银杏被称为「裸子植物」，「裸」字指的是什么？", svg: "gymno_q",
      options: ["种子裸露，没有果皮包住", "树干没有树皮", "冬天一定会掉光叶子", "没有树根"], answer: 0,
      why: "裸子植物没有真正的花朵和果皮，种子直接裸露在鳞片之外。"
    },
    {
      f: "plant", q: "植物的「光合作用小工厂」需要阳光、水和二氧化碳，会释放出哪种珍贵气体？", svg: "photo_q",
      options: ["氧气（O₂）", "氢气", "氮气", "氦气"], answer: 0,
      why: "叶绿体在阳光下把水和二氧化碳合成葡萄糖养分，同时咕嘟咕嘟释放氧气。"
    },
    {
      f: "plant", q: "椰子、苍耳、凤仙花分别主要靠什么方式帮种子去远方旅行？", svg: "seed_q",
      options: ["水流、粘在动物毛上、果荚弹射", "全都靠蜜蜂搬运", "全都靠风吹", "全都靠地下挖洞"], answer: 0,
      why: "中空椰子漂洋过海，苍耳用倒钩粘在动物毛上，成熟凤仙花轻碰就会「啪」地弹射种子！"
    },
    {
      f: "eco", q: "枯叶蝶合上翅膀后和干枯树叶几乎一模一样，这种本领叫什么？", svg: "camo_q",
      options: ["拟态与保护色", "光合作用", "冬眠", "洄游"], answer: 0,
      why: "枯叶蝶、竹节虫通过模仿枯叶和树枝的外形与颜色来躲避天敌，这就是拟态与保护色。"
    },
    {
      f: "eco", q: "聪明又爱变色的章鱼，身体里一共有几颗心脏？", svg: "octo_q",
      options: ["3 颗心脏", "1 颗心脏", "5 颗心脏", "没有心脏"], answer: 0,
      why: "章鱼有 3 颗心脏：两颗专门给鳃供血，一颗把富含氧气的蓝色血液送到全身。"
    },
    {
      f: "eco", q: "侦察蜂回到蜂巢后跳起「8」字摇摆舞，主要是为了告诉同伴什么？", svg: "bee_q",
      options: ["花蜜的方向和距离", "明天会不会下雨", "哪里可以睡觉", "只是在锻炼身体"], answer: 0,
      why: "蜜蜂用 8 字舞的角度标出花丛相对于太阳的方向，用摇摆时长传递距离信息。"
    },
    {
      f: "eco", q: "在「青草 → 兔子 → 狐狸」草原食物网中，如果狐狸突然全部消失，最可能发生什么？", svg: "foodweb_q",
      options: ["兔子暴增把草吃光，随后兔子也会挨饿减少", "青草立刻长得比树高", "兔子数量永远不变", "太阳会停止发光"], answer: 0,
      why: "食物网环环相扣！少了天敌狐狸，兔子数量激增会过度啃食青草，反而导致草原退化和兔子挨饿。"
    }
  ];

  window.LIFE_P1 = {
    audio: { play: playAudio, stop: stopAudio, btn: speakBtnHtml, speakerSvg: SPEAKER_SVG, toast: showAudioToast },
    TIMELINE_ERAS: TIMELINE_ERAS,
    EXTINCTIONS: EXTINCTIONS,
    LIVING_FOSSILS: LIVING_FOSSILS,
    DINO_REFS: DINO_REFS,
    DINO_SCALE_SPECIES: DINO_SCALE_SPECIES,
    FOSSIL_LEVELS: FOSSIL_LEVELS,
    NEW_FAMILIES: NEW_FAMILIES,
    NEW_PLANT_BANK: NEW_PLANT_BANK,
    miniPlantSvg: miniPlantSvg,
    extraFlowerSVG: extraFlowerSVG,
    ECO_ANIMALS: ECO_ANIMALS,
    CAMO_LEVELS: CAMO_LEVELS,
    NEW_QUIZ_QUESTIONS: NEW_QUIZ_QUESTIONS,
    quizSvg: quizSvg
  };
})();
