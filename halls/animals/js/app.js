/* 动物馆 · 主逻辑（分类阶梯 + 恐龙演化树 + 超能力实验室 + 生态迁徙 + 动物小博士） */
const IMG = window.__IMG || {};
const CREDIT = window.__CREDIT || {};
const byId = id => document.getElementById(id);

function imgTag(key, alt){
  if(!IMG[key]) return '<div class="photo">暂无图片</div>';
  return '<button class="photo" data-photo="' + key + '" aria-label="放大查看' + alt + '">' + imgOnly(key,alt) + '</button>' +
    '<div class="photo-cap">' + (CREDIT[key]?.credit || "Wikimedia Commons") + '</div>';
}
function imgOnly(key, alt){
  const src = IMG[key];
  return src ? '<img src="'+src+'" alt="'+(alt||key)+'" />' : '';
}

/* ========== Species taxonomy data (Animals & Dinosaurs) ========== */
const RANKS = ["界","门","纲","目","科","属","种"];
const SPECIES = {
  tree_sparrow: {
    name:"树麻雀", sc:"Passer montanus", img:"tree_sparrow", group:"bird",
    taxa:["动物界","脊索动物门","鸟纲","雀形目","麻雀科","麻雀属","树麻雀"],
    pair:"trex", question:"脸颊上的黑点，你找到了吗？", note:"先看栗褐色的头顶，再看白脸颊上的黑斑。这两个特征能帮你认出树麻雀。它和霸王龙都属于兽脚类恐龙，但霸王龙不是它的祖先。"
  },
  peregrine: {
    name:"游隼", sc:"Falco peregrinus", img:"peregrine", group:"bird",
    taxa:["动物界","脊索动物门","鸟纲","隼形目","隼科","隼属","游隼"],
    pair:"penguin", question:"它的脸上为什么像画了两撇胡子？", note:"游隼的眼下有两道深色羽纹，像垂下来的胡子。再看翅膀，翅尖又长又窄。它常从高处俯冲，在空中截住猎物，俯冲时速超过 300 公里。"
  },
  penguin: {
    name:"企鹅", sc:"Aptenodytes forsteri", img:"penguin", group:"bird",
    taxa:["动物界","脊索动物门","鸟纲","企鹅目","企鹅科","王企鹅属","帝企鹅"],
    pair:"peregrine", question:"不会飞的翅膀，在水里怎么用？", note:"企鹅的翅膀变得又扁又硬，像一对强有力的划水桨。它们在冰冷海水里像「在水下飞翔」一样灵活追捕鱼群。"
  },
  trex: {
    name:"霸王龙", sc:"Tyrannosaurus rex", img:"trex", group:"reptile_amph",
    taxa:["动物界","脊索动物门","蜥形纲","蜥臀目","暴龙科","暴龙属","霸王龙"],
    pair:"triceratops", question:"这么大的头，靠什么保持平衡？", note:"顺着脊柱从头看到尾。霸王龙用两条后腿行走，粗壮的长尾巴向后伸，帮助平衡前方沉重的头和身体。"
  },
  archaeopteryx: {
    name:"始祖鸟", sc:"Archaeopteryx lithographica", img:"archaeopteryx", group:"bird",
    taxa:["动物界","脊索动物门","蜥形纲","蜥臀目","始祖鸟科","始祖鸟属","始祖鸟"],
    pair:"tree_sparrow", question:"化石也能留下羽毛吗？", note:"留意前肢和尾巴周围扇形的细纹，那是羽毛留下的印痕。约一亿五千万年前的始祖鸟有飞羽，也有牙齿和一长串尾椎。"
  },
  ostrich: {
    name:"非洲鸵鸟", sc:"Struthio camelus", img:"ostrich", group:"bird",
    taxa:["动物界","脊索动物门","鸟纲","鸵鸟目","鸵鸟科","鸵鸟属","非洲鸵鸟"],
    pair:"chicken", question:"不会飞，翅膀还有用吗？", note:"鸵鸟奔跑时会张开翅膀帮助转向和保持平衡。再看脚，鸵鸟每只脚只有两趾，其中一趾特别粗壮。"
  },
  cat: {
    name:"家猫", sc:"Felis catus", img:"cat", group:"mammal",
    taxa:["动物界","脊索动物门","哺乳纲","食肉目","猫科","猫属","家猫"],
    pair:"panda", question:"猫走路为什么没什么声音？", note:"看看猫的脚掌。肉垫能缓冲落地的冲击，爪尖平时也能收起来。下次看猫伸懒腰，留意它张开脚趾时露出的爪子。"
  },
  panda: {
    name:"大熊猫", sc:"Ailuropoda melanoleuca", img:"panda", group:"mammal",
    taxa:["动物界","脊索动物门","哺乳纲","食肉目","熊科","大熊猫属","大熊猫"],
    pair:"cat", question:"吃竹子，为什么还叫食肉目？", note:"食肉目是分类名称，并不是一份菜单。大熊猫属于熊科，主要吃竹子。它抓竹子的「第六指」，其实是一块增大的腕骨。"
  },
  chicken: {
    name:"原鸡", sc:"Gallus gallus", img:"chicken", group:"bird",
    taxa:["动物界","脊索动物门","鸟纲","鸡形目","雉科","原鸡属","原鸡"],
    pair:"tree_sparrow", question:"它和家里的鸡像在哪里？", note:"留意雄鸟头顶的红冠和弯弯的长尾羽。原鸡是家鸡的主要野生祖先。和树麻雀一样，它也是今天仍然活着的恐龙。"
  },
  triceratops: {
    name:"三角龙", sc:"Triceratops horridus", img:"triceratops", group:"reptile_amph",
    taxa:["动物界","脊索动物门","蜥形纲","鸟臀目","角龙科","三角龙属","三角龙"],
    pair:"trex", question:"三只角分别长在哪里？", note:"鼻子上方一只，两眼上方各一只。头骨后方像扇子一样展开的部分叫颈盾。三角龙的嘴像鹦鹉的喙，适合咬断植物。"
  },
  crocodile: {
    name:"尼罗鳄", sc:"Crocodylus niloticus", img:"crocodile", group:"reptile_amph",
    taxa:["动物界","脊索动物门","爬行纲","鳄目","鳄科","鳄属","尼罗鳄"],
    pair:"trex", question:"鳄鱼是恐龙吗？", note:"鳄鱼和恐龙、鸟类都是「主龙类」大家庭的亲戚，但鳄鱼走的是另一条演化分支，四肢向两侧伸展，并不是恐龙。"
  }
};

const COMPARE_BLURBS = {
  "tree_sparrow|trex": "树麻雀和霸王龙都走兽脚类这一支：它们的共同祖先比霸王龙和三角龙的共同祖先生活得更晚。鸟纲是传统分类的名称，不影响鸟类属于恐龙这一事实。",
  "trex|tree_sparrow": "树麻雀和霸王龙都走兽脚类这一支：它们的共同祖先比霸王龙和三角龙的共同祖先生活得更晚。鸟纲是传统分类的名称，不影响鸟类属于恐龙这一事实。",
  "trex|triceratops": "霸王龙（蜥臀目·兽脚类）和三角龙（鸟臀目）只在「恐龙总目」层面是亲戚，到「目」就分家了。反而霸王龙跟麻雀更近。",
  "triceratops|trex": "霸王龙（蜥臀目·兽脚类）和三角龙（鸟臀目）只在「恐龙总目」层面是亲戚，到「目」就分家了。反而霸王龙跟麻雀更近。",
  "cat|panda": "家猫和大熊猫同属食肉目，但到「科」就分家：猫科 vs 熊科。熊猫吃竹子，分类上仍是食肉目。",
  "panda|cat": "家猫和大熊猫同属食肉目，但到「科」就分家：猫科 vs 熊科。熊猫吃竹子，分类上仍是食肉目。",
  "penguin|peregrine": "帝企鹅和游隼都是现生鸟类（鸟纲），但适应了截然不同的本领：一个把翅膀炼成水下划桨，一个把翅膀炼成高空俯冲机翼！",
  "peregrine|penguin": "帝企鹅和游隼都是现生鸟类（鸟纲），但适应了截然不同的本领：一个把翅膀炼成水下划桨，一个把翅膀炼成高空俯冲机翼！",
  "tree_sparrow|chicken": "树麻雀和原鸡都是现生鸟类（鸟纲），但目不同：雀形目 vs 鸡形目。两者都是兽脚类恐龙。",
  "chicken|tree_sparrow": "树麻雀和原鸡都是现生鸟类（鸟纲），但目不同：雀形目 vs 鸡形目。两者都是兽脚类恐龙。",
  "archaeopteryx|tree_sparrow": "始祖鸟是早期鸟翼类，树麻雀是今鸟亚纲。它们都在通向现生鸟类的兽脚类大树上，比三角龙近得多。",
  "tree_sparrow|archaeopteryx": "始祖鸟是早期鸟翼类，树麻雀是今鸟亚纲。它们都在通向现生鸟类的兽脚类大树上，比三角龙近得多。",
  "trex|archaeopteryx": "霸王龙和始祖鸟都是蜥臀目兽脚类。始祖鸟更靠近鸟类分支，但两者都远比鸟臀目的三角龙更近鸟。",
  "archaeopteryx|trex": "霸王龙和始祖鸟都是蜥臀目兽脚类。始祖鸟更靠近鸟类分支，但两者都远比鸟臀目的三角龙更近鸟。",
  "crocodile|trex": "尼罗鳄和霸王龙都是主龙类亲戚，但早在 2.4 亿年前就分道扬镳了！尼罗鳄不是恐龙，反而是今天鸟类的表亲。"
};

function splitRank(a,b){
  const ta=SPECIES[a].taxa, tb=SPECIES[b].taxa;
  for(let i=0;i<RANKS.length;i++) if(ta[i]!==tb[i]) return i;
  return RANKS.length;
}

function initViewer(){
  const viewer=byId("viewer"), img=viewer.querySelector("img"), caption=viewer.querySelector("p");
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
  document.addEventListener("click",e=>{
    const button=e.target.closest("[data-photo]");
    if(!button)return;
    const key=button.dataset.photo, c=CREDIT[key]||{};
    img.src=IMG[key];
    img.alt=button.querySelector("img")?.alt||"";
    caption.textContent=[c.credit,c.src].filter(Boolean).join(" · ");
    viewer.showModal();
  });
}

function plate(sp){
  return '<button class="photo" data-photo="' + sp.img + '" aria-label="放大查看' + sp.name + '">' + imgOnly(sp.img,sp.name) + '</button>';
}
function credit(sp){
  return '<div class="photo-cap">' + (CREDIT[sp.img]?.credit || "Wikimedia Commons") + '</div>';
}

function initKingdom(){
  initViewer();
  const allIds=Object.keys(SPECIES), grid=byId("species-grid"), exhibit=byId("exhibit");
  const ladder=byId("ladder"), title=byId("ladder-title"), a=byId("cmp-a"), b=byId("cmp-b");
  const taxWrap=byId("kingdom-taxonomy-wrap");
  let visibleIds=allIds.slice();
  let current=allIds[0];
  let activeGroup="all";

  for(const id of allIds){
    for(const select of [a,b]) select.add(new Option(SPECIES[id].name,id));
  }

  function renderChips(){
    visibleIds = activeGroup === "all" ? allIds.slice() : allIds.filter(id => SPECIES[id].group === activeGroup);
    if (visibleIds.length === 0) {
      if (taxWrap) taxWrap.hidden = true;
      byId("rail").hidden = true;
      return;
    }
    if (taxWrap) taxWrap.hidden = false;
    byId("rail").hidden = !byId("compare-picker").hidden;
    grid.innerHTML=visibleIds.map(id=>'<button class="sp-chip" data-id="'+id+'">'+imgOnly(SPECIES[id].img,"")+'<div class="nm">'+SPECIES[id].name+'</div></button>').join("");
    if (!visibleIds.includes(current)) current = visibleIds[0];
    single(current);
  }

  function single(id){
    current=id;
    exhibit.dataset.species=id;
    const sp=SPECIES[id], index=visibleIds.indexOf(id), other=SPECIES[sp.pair]||SPECIES[allIds[0]];
    for(const btn of grid.children){
      const match=btn.dataset.id===id;
      btn.classList.toggle("selected",match);
      btn.setAttribute("aria-pressed",match);
    }
    const chip=grid.children[index];
    if(chip){
      const offset=chip.getBoundingClientRect().left-grid.getBoundingClientRect().left;
      if(offset<5 || offset+chip.offsetWidth>grid.clientWidth-5)
        grid.scrollLeft+=offset+(chip.offsetWidth-grid.clientWidth)/2;
    }
    byId("rail-count").textContent=(index+1)+" / "+visibleIds.length;
    exhibit.innerHTML='<article class="specimen">'+plate(sp)+'<div class="field">' +
      '<h2>'+sp.name+'</h2><i class="latin">'+sp.sc+'</i>' +
      '<h3>'+sp.question+'</h3><p>'+sp.note+'</p>' +
      '<button id="compare-now">和'+other.name+'比一比 <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 10h16m-7-7 7 7-7 7"/></svg></button>' +
      '</div></article>'+credit(sp);
    byId("compare-now").onclick=()=>{mode(true);a.focus();};
    title.textContent=sp.name+"的分类阶梯";
    ladder.classList.remove("compare");
    ladder.innerHTML=RANKS.map((r,i)=>'<div class="rung"><span class="rank">'+r+'</span><span class="val">'+sp.taxa[i]+'</span></div>').join("");
    Reader.change("kingdom");
  }

  function compare(){
    const pair=[SPECIES[a.value],SPECIES[b.value]], split=splitRank(a.value,b.value);
    const note=COMPARE_BLURBS[a.value+"|"+b.value]||COMPARE_BLURBS[b.value+"|"+a.value]||
      ("它们都属于"+pair[0].taxa[Math.max(0,split-1)]+"，从「"+(RANKS[split]||"种")+"」开始，表里的名称不同。");
    exhibit.innerHTML='<div class="pair-photos">'+pair.map(sp=>'<div>'+plate(sp)+'<h3>'+sp.name+'</h3>'+credit(sp)+'</div>').join("")+'</div>' +
      '<div class="compare-note">'+note+'</div>';
    title.textContent='从「'+(RANKS[split]||"种")+'」开始不同';
    ladder.classList.add("compare");
    ladder.innerHTML=RANKS.map((r,i)=>'<div class="rung '+(i<split?"same":i===split?"split":"")+'"><span class="rank">'+r+'</span>'+pair.map(sp=>'<span class="val">'+sp.taxa[i]+'</span>').join("")+'</div>').join("");
    for(const [left,right] of [[a,b],[b,a]])
      for(const opt of left.options) opt.disabled=opt.value===right.value;
    Reader.change("kingdom");
  }

  function setKingdomMode(m){
    const isTimeline = m === "timeline";
    const dual = m === "compare";
    for(const btn of byId("kingdom-mode").children){
      const on = btn.dataset.mode === m;
      btn.classList.toggle("on",on);
      btn.setAttribute("aria-pressed",on);
    }
    byId("life-species-wrap").hidden = isTimeline;
    byId("life-timeline").hidden = !isTimeline;
    if (isTimeline && typeof window.initLifeTimeline === "function" && !byId("life-timeline").dataset.inited) { byId("life-timeline").dataset.inited = "1"; window.initLifeTimeline(); }
    const filterBar = byId("kingdom-filter-bar");
    if(filterBar) filterBar.hidden = dual || isTimeline;
    const curatedEl = byId("kingdom-curated");
    if(curatedEl) curatedEl.hidden = dual || isTimeline;
    byId("rail").hidden = dual || isTimeline || visibleIds.length === 0;
    if(!isTimeline){
      byId("single-picker").hidden = dual;
      byId("compare-picker").hidden = !dual;
      if(dual){
        if(taxWrap) taxWrap.hidden = false;
        a.value=current;
        b.value=SPECIES[current]?.pair || allIds[1];
        if(a.value===b.value) b.value=allIds.find(x=>x!==a.value);
        compare();
      } else {
        renderChips();
      }
    }
  }
  function mode(dual){ setKingdomMode(dual ? "compare" : "single"); }

  grid.onclick=e=>{const btn=e.target.closest("button");if(btn)single(btn.dataset.id)};
  for(const [id,step] of [["previous",-1],["following",1]])
    byId(id).onclick=()=>{ if(visibleIds.length) single(visibleIds[(visibleIds.indexOf(current)+visibleIds.length+step)%visibleIds.length]); };
  byId("kingdom-mode").onclick=e=>{
    const btn=e.target.closest("button:not(.on)");
    if(btn) setKingdomMode(btn.dataset.mode);
  };

  const filterBar = byId("kingdom-filter-bar");
  if(filterBar){
    filterBar.onclick=e=>{
      const btn=e.target.closest("button[data-group]");
      if(!btn) return;
      activeGroup = btn.dataset.group;
      filterBar.querySelectorAll("button").forEach(b=>b.classList.toggle("on", b===btn));
      renderChips();
      if(window.filterCuratedAnimals) window.filterCuratedAnimals(activeGroup);
    };
  }

  for(const select of [a,b]) select.onchange=compare;
  document.querySelector(".pair-shortcuts").onclick=e=>{
    const btn=e.target.closest("button");if(!btn)return;
    [a.value,b.value]=btn.dataset.pair.split("|");compare();
  };
  document.onkeydown=e=>{
    if(byId("viewer").open || !byId("panel-kingdom").classList.contains("active") || !byId("compare-picker").hidden || !byId("life-timeline").hidden) return;
    if(e.key==="ArrowLeft") byId("previous").click();
    if(e.key==="ArrowRight") byId("following").click();
  };
  renderChips();
}

/* ========== Dino cladogram (detailed + neural TTS) ========== */
const DINO_NODES = {"archosauria": {"name": "主龙类", "sc": "Archosauria", "kind": "clade", "isBird": false, "img": "crocodile", "path": ["蜥形纲", "双孔亚纲", "主龙类"], "era": "三叠纪早期至今（约 2.5 亿年前—现生）", "size": "小到蜂鸟，大到三十多米的巨型蜥脚恐龙", "traits": ["眶前孔", "槽生齿祖先", "包含鳄鱼、翼龙与恐龙"], "desc": "主龙类是中生代最辉煌的脊椎动物大支，今天还活着两大后代：鳄鱼和鸟类。从骨骼上看，它们的眼眶前面多了一个减轻头骨重量的眶前孔，牙齿牢牢插在牙槽里。恐龙和翼龙都是主龙类，但鳄鱼在三叠纪就走向了另一条半水生路线。", "birdLink": "在现生动物里，鳄鱼是鸟类血缘最近的「远房表亲」，两者都会筑巢护卵，也都保留着主龙类的心室结构。", "tts": "欢迎来到演化树的起点，主龙类。大约两亿五千万年前，主龙类从爬行动物里脱颖而出，分出了鳄鱼、翼龙和恐龙这些赫赫有名的家族。虽然今天恐龙里的非鸟成员都灭绝了，但鳄鱼和满天飞的小鸟，依然是主龙类活在地球上的两大后代。"}, "dinosauria": {"name": "恐龙总目", "sc": "Dinosauria", "kind": "clade", "isBird": false, "img": "trex", "path": ["主龙类", "恐龙总目"], "era": "晚三叠世至今（约 2.3 亿年前—现生）", "size": "小如麻雀，大至超过 30 米的陆地巨兽", "traits": ["双腿直立在身体正下方", "髋臼穿孔", "分为鸟臀目与蜥臀目"], "desc": "真正把恐龙和普通爬行动物区分开的秘密，藏在胯骨里：普通蜥蜴和鳄鱼四肢往外趴着走，而恐龙的髋臼是穿孔的，双腿直直撑在身体正下方，跑起来既省力又飞快。恐龙总目很早就分成两大阵营——鸟臀目和蜥臀目。", "birdLink": "在现代演化分类里，鸟类完整地包在恐龙总目之中，所以恐龙其实并没有彻底灭绝，全世界还有一万多种恐龙正活在我们身边。", "tts": "走到这里，真正的恐龙总目登场啦！恐龙之所以能称霸地球一亿六千万年，秘诀就在它们的双腿——不像蜥蜴那样趴着爬，而是笔直地撑在身体正下方，走起路来又稳又快。而且别忘了，鸟类就在恐龙总目里面，所以恐龙至今还活着。"}, "ornithischia": {"name": "鸟臀目", "sc": "Ornithischia", "kind": "clade", "isBird": false, "img": "triceratops", "path": ["主龙类", "恐龙总目", "鸟臀目"], "era": "早侏罗世—晚白垩世末（已全部灭绝）", "size": "体长多在 2 米到 15 米之间", "traits": ["耻骨向后指", "前齿骨角质喙", "几乎全为植食性"], "desc": "鸟臀目是一支全员几乎都爱吃植物的大军，包括背甲威武的剑龙和甲龙、会吹「头冠号角」的副栉龙，还有顶着大头盾的三角龙。它们下巴最前端多了一块前齿骨，适合啃断坚韧的蕨类和树叶，后面还长着擅长磨碎植物的颊齿。", "birdLink": "虽然名字里带个「鸟」字，但鸟臀目并不是鸟类的祖先！这只是因为它们的耻骨恰好和鸟类一样向后指，属于演化史上的「巧合撞衫」。", "tts": "鸟臀目是一个特别容易让人误会的名字。虽然它叫鸟臀目，因为胯骨里的耻骨长得像鸟一样朝后指，但鸟类其实并不是从这一支演化出来的。鸟臀目几乎全是素食高手，像剑龙、甲龙、副栉龙和三角龙，都是这个大家族的明星成员。"}, "thyreophora": {"name": "装甲亚目", "sc": "Thyreophora", "kind": "clade", "isBird": false, "img": "stegosaurus", "path": ["恐龙总目", "鸟臀目", "装甲亚目"], "era": "早侏罗世—晚白垩世末", "size": "体长约 4 米至 9 米，重达数吨", "traits": ["全身骨板或骨甲", "四足行走", "尾部特化防身武器"], "desc": "装甲亚目堪称恐龙界的「重装坦克兵团」。为了抵御异特龙、霸王龙这些顶级肉食恐龙，它们在皮肤里长出了成排的骨板、骨刺甚至一整套盔甲，还把尾巴改造成了带尖刺或大骨锤的超级武器。", "birdLink": "这一支全员在白垩纪末大灭绝中退场，但它展示了植食恐龙把防御力点满的演化路线。", "tts": "装甲亚目就像恐龙世界里的重装坦克部队。面对凶猛的肉食恐龙，它们选择把防御点满：皮肤里长出厚厚的骨板和尖刺，尾巴末端还装配了尾刺或者大骨锤。咱们最熟悉的剑龙和甲龙，就是装甲亚目里最具代表性的两员大将。"}, "ornithopoda": {"name": "鸟脚亚目", "sc": "Ornithopoda", "kind": "clade", "isBird": false, "img": "parasaurolophus", "path": ["恐龙总目", "鸟臀目", "鸟脚亚目"], "era": "中侏罗世—晚白垩世末", "size": "小到 1 米多，大到 10 米以上的鸭嘴龙类", "traits": ["三趾后足", "高效咀嚼齿列", "群居植食高手"], "desc": "鸟脚亚目是白垩纪最兴旺的植食恐龙群体，尤其是后期的鸭嘴龙类。它们嘴里排列着几百颗紧密咬合的牙齿组成「牙电池」，磨碎树叶和松针的效率极高，常常成群结队沿着河岸迁徙觅食。", "birdLink": "它们长着三趾脚印，常被称作「鸟脚」，不过和真正的鸟类一样只是趋同的脚形，并不是近亲。", "tts": "鸟脚亚目是白垩纪草原和森林里最常见的植食恐龙。别看名字叫鸟脚，它们其实是鸟臀目里的咀嚼冠军。尤其是鸭嘴龙类，嘴里排着密密麻麻几百颗牙齿，吃起坚硬的树叶毫不费力，还常常成群结队生活在一起，互相放哨。"}, "marginocephalia": {"name": "头饰龙亚目", "sc": "Marginocephalia", "kind": "clade", "isBird": false, "img": "pachycephalosaurus", "path": ["恐龙总目", "鸟臀目", "头饰龙亚目"], "era": "晚侏罗世—晚白垩世末", "size": "体长约 2 米至 9 米", "traits": ["头骨后缘骨质隆起或颈盾", "炫耀与防御兼备", "包含厚头龙类与角龙类"], "desc": "头饰龙亚目最爱在脑袋上做文章：它们头骨后缘向外突出形成骨质边缘，分出了两大派系——一派把头顶骨加厚成「安全帽」（厚头龙类），另一派则长出宽大颈盾和犀利长角（角龙类，如三角龙）。", "birdLink": "就像今天孔雀开屏、犀鸟顶着大盔突一样，头饰龙类夸张的头饰很可能既用来保护自己，也用来在同伴间展示身份。", "tts": "头饰龙亚目是恐龙里最讲究「头部造型」的家族。它们的头骨后缘都有一圈特殊的骨质边，后来演化出两种截然不同的风格：一派像厚头龙那样戴着厚厚的骨头安全帽，另一派像三角龙那样长出威风的大颈盾和三根尖角。"}, "saurischia": {"name": "蜥臀目", "sc": "Saurischia", "kind": "clade", "isBird": false, "img": "brachiosaurus", "path": ["主龙类", "恐龙总目", "蜥臀目"], "era": "晚三叠世至今（现生鸟类即属此支）", "size": "从几克重的蜂鸟到 30 米长的蜥脚类巨兽", "traits": ["基干耻骨向前下方伸展", "气囊骨骼系统", "包含蜥脚形亚目与兽脚亚目"], "desc": "蜥臀目包容了陆地生命史上的两个极致：一边是高耸入云、吃树冠为生的长颈巨兽（蜥脚形亚目），另一边则是敏捷聪明的双足猎手与天空霸主（兽脚亚目及所有鸟类）。", "birdLink": "最妙的是，鸟类虽然名字叫「鸟」，血缘上却属于「蜥臀目」！鸟类后来在兽脚类内部自己独立把耻骨转到了后方。", "tts": "蜥臀目是恐龙世界里跨度最大的一支。它分出两条截然不同的路线：一条长成了脖子高过楼房的温和巨兽，比如腕龙和梁龙；另一条走上了敏捷双足猎手的道路，也就是兽脚亚目——包括霸王龙，还有今天在窗外唱歌的所有小鸟。"}, "sauropodomorpha": {"name": "蜥脚形亚目", "sc": "Sauropodomorpha", "kind": "clade", "isBird": false, "img": "diplodocus", "path": ["恐龙总目", "蜥臀目", "蜥脚形亚目"], "era": "晚三叠世—晚白垩世末", "size": "体长常达 20 至 30 米以上，体重数十吨", "traits": ["超长颈部与长尾", "四肢如巨柱", "中空减重颈椎"], "desc": "蜥脚形亚目诞生了地球陆地上有史以来最庞大的动物。它们的小脑袋不用费力咀嚼，直接大口吞下树叶，靠吞进胃里的石子帮忙磨碎；而看起来沉重的长脖子，其实里面布满气囊空腔，轻巧得惊人。", "birdLink": "蜥脚类颈椎里的气囊空腔，和今天鸟类高效呼吸的气囊系统同出一源，都是蜥臀目祖先留下的绝妙设计。", "tts": "蜥脚形亚目造就了陆地上有史以来最庞大的巨兽。像腕龙和梁龙，身长能超过二十多米，脖子高高伸进树冠吃叶子。你可能会好奇，这么长的脖子怎么抬得起来？秘密在于它们的颈椎里像鸟骨头一样布满空腔，既结实又轻巧。"}, "theropoda": {"name": "兽脚亚目", "sc": "Theropoda", "kind": "clade", "isBird": false, "img": "trex", "path": ["恐龙总目", "蜥臀目", "兽脚亚目"], "era": "晚三叠世至今（约 2.3 亿年前—现生）", "size": "从蜂鸟到 12 米以上的霸王龙、棘龙", "traits": ["两足行走", "中空轻质骨骼", "三趾承重脚掌与叉骨"], "desc": "兽脚亚目是双足行动的专家，涵盖异特龙、棘龙、霸王龙、似鸡龙、伶盗龙，一直延伸到今天所有的现生鸟类。它们大多中空骨骼、反应敏捷，许多成员在很久以前就已经披上了保暖和炫耀用的羽毛。", "birdLink": "下次观察鸡爪或鸽子脚印，那清晰的三根朝前脚趾，就是兽脚亚目传承了两亿多年的家族徽章。", "tts": "兽脚亚目就是把恐龙和鸟类紧紧连在一起的关键主干！它们大多用两条后腿走路，骨头中空轻盈，脚掌留下经典的三趾脚印。从凶猛的异特龙、霸王龙，到披着羽毛的伶盗龙，再到今天的每一只鸟，全都属于兽脚亚目。"}, "tetanurae_early": {"name": "早期大型肉食分支", "sc": "早中期坚尾龙类（异特龙与棘龙支）", "kind": "clade", "isBird": false, "img": "allosaurus", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "早期大型肉食分支"], "era": "侏罗纪—白垩纪中期", "size": "体长约 8 米至 15 米", "traits": ["坚挺平衡长尾", "强壮三指前爪", "生态位高度分化"], "desc": "在霸王龙称霸之前，侏罗纪和白垩纪中期的顶级猎手主要是坚尾龙类里的早期大型肉食分支。它们既有在陆地伏击巨型植食恐龙的异特龙，也有演化出鳄鱼长吻、下水捕大鱼的棘龙，展示了兽脚类惊人的适应力。", "birdLink": "「坚尾龙类」意味着尾巴后半段变得僵直轻盈，像平衡杆一样帮助奔跑，这是迈向更敏捷猎手和鸟类的重要一步。", "tts": "在霸王龙还没出场的侏罗纪和白垩纪中期，称霸大地和水边的，正是兽脚亚目里的早期大型肉食分支。它们的尾巴后半段像平衡杆一样硬挺，跑起来非常稳健。陆地上的异特龙和河边捕鱼的棘龙，就是这一支最出名的两大猎手。"}, "tyrannosauroidea": {"name": "暴龙超科", "sc": "Tyrannosauroidea", "kind": "clade", "isBird": false, "img": "trex", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "虚骨龙类", "暴龙超科"], "era": "中侏罗世—晚白垩世末", "size": "早期成员仅 2–3 米，晚期霸王龙长达 12 米以上", "traits": ["惊人咬合力", "双眼朝前具立体视觉", "早期成员带原始绒羽"], "desc": "暴龙超科其实出身「小个子」：早期祖先只有两三米长、身上可能长着绒毛。直到白垩纪晚期，它们才长成头骨巨大、前肢短小、一口咬碎骨头的终极霸主。在演化树上，暴龙超科已经属于虚骨龙类，离鸟类比离三角龙近得多。", "birdLink": "科学家在中国发现了带羽毛的早期暴龙亲戚（如羽王龙），证明羽毛早在暴龙这一支出现前就已经普及了。", "tts": "别以为暴龙超科天生就是巨无霸，它们最早的祖先其实只有两三米长，身上还披着保暖的绒毛呢！经过几千万年演化，晚期的霸王龙才长出巨大的脑袋和惊人的咬合力。更重要的是，暴龙超科和鸟类同属虚骨龙类，亲缘非常近。"}, "ornithomimosauria": {"name": "似鸟龙类", "sc": "Ornithomimosauria", "kind": "clade", "isBird": false, "img": "gallimimus", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "虚骨龙类", "似鸟龙类"], "era": "早白垩世—晚白垩世末", "size": "体长约 2 米至 6 米，身形修长像巨型鸵鸟", "traits": ["无齿角质喙", "细长奔跑后腿", "长颈与大眼睛"], "desc": "似鸟龙类的名字直译就是「像鸟一样的恐龙」。它们放弃了尖利的牙齿，长出轻巧的角质喙，脖子细长、眼睛很大、后腿像弹簧一样修长，是白垩纪草原上擅长长跑的杂食小能手，植物嫩芽、昆虫和小蜥蜴都吃。", "birdLink": "它们和现代鸵鸟长得惊人地相似——不过它们不是鸵鸟的直接祖先，而是同一大家族里各自独立演化出「无齿长跑」身材的堂兄弟。", "tts": "似鸟龙类的名字意思就是「长得像鸟的恐龙」。它们没有尖牙，而是长出了轻巧的角质喙，脖子细长，两条大长腿特别适合在草原上飞奔。虽然它们看起来像放大版的鸵鸟，但其实只是鸟类的近亲堂兄弟，走出了相似的奔跑路线。"}, "maniraptora": {"name": "手盗龙类", "sc": "Maniraptora", "kind": "clade", "isBird": false, "img": "velociraptor", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "虚骨龙类", "手盗龙类"], "era": "中侏罗世至今（鸟类即在其中）", "size": "多为中小型敏捷恐龙，体长 0.5 米至 5 米", "traits": ["半月形腕骨可折叠前肢", "真正的正羽与尾羽", "孵蛋护巢行为"], "desc": "踏入手盗龙类，你就真正走到「鸟类诞生」的大门口了！它们的手腕里长出一块神奇的半月形腕骨，能让前肢像鸟收拢翅膀一样向内折叠；身上长出带羽轴的真正羽毛，还会像母鸡一样趴在蛋窝上用体温孵蛋。", "birdLink": "鸟类就是手盗龙类里飞向蓝天的那一支！伶盗龙和窃蛋龙是现生鸟类最亲密的已灭绝表亲。", "tts": "手盗龙类是离鸟类最近的一群非鸟恐龙。它们的手腕里有一块半月形腕骨，能让手臂像收翅膀一样折起来；身上披着真正的羽毛，甚至还留下了趴在巢里孵蛋的化石！伶盗龙、窃蛋龙，以及后来的所有鸟类，都出自手盗龙类。"}, "avialae": {"name": "鸟翼类", "sc": "Avialae", "kind": "clade", "isBird": false, "img": "archaeopteryx", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "手盗龙类", "鸟翼类"], "era": "晚侏罗世至今（约 1.5 亿年前—现生）", "size": "早期约乌鸦大小，现代形态千变万化", "traits": ["不对称飞羽", "宽大翅膀适于滑翔或鼓翼", "逐步演化出短尾综骨"], "desc": "鸟翼类指的是「带翅膀、比驰龙更接近现生鸟类」的整个大支，起点就是鼎鼎大名的始祖鸟。从晚侏罗世到白垩纪，鸟翼类一步步脱掉牙齿、缩短长长的尾骨、加厚胸骨龙骨突，最终炼就了强劲的持续飞行本领。", "birdLink": "从始祖鸟到今天天空中的游隼与麻雀，都是鸟翼类大家族里一脉相承的成员。", "tts": "鸟翼类正式拉开了恐龙飞向天空的序幕！最早的代表是约一亿五千万年前的始祖鸟，它既有不对称的飞羽翅膀，又留着小恐龙的牙齿和长尾巴。沿着鸟翼类继续往前演化，牙齿慢慢退化，尾巴越变越短，真正的现代鸟类就诞生了。"}, "neornithes": {"name": "现生鸟类 · 今鸟亚纲", "sc": "Neornithes (Aves)", "kind": "clade", "isBird": true, "img": "tree_sparrow", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "手盗龙类", "鸟翼类", "今鸟亚纲"], "era": "晚白垩世至今（全球超过 10,000 种）", "size": "小到 2 克吸蜜蜂鸟，大到 150 公斤非洲鸵鸟", "traits": ["无齿角质喙", "短尾综骨与龙骨突", "气囊单向高效呼吸"], "desc": "6600 万年前小行星撞击地球后，所有非鸟恐龙和早期带牙鸟类都消失了，唯独今鸟亚纲的少数祖先熬过寒冬，随后在新生代爆发式演化出超过一万种鸟类，分为古颚总目、鸡雁小纲和新鸟小纲三大支。", "birdLink": "它们就是活生生的现代恐龙——无论是草原狂奔的鸵鸟、餐桌上的烤鸡，还是窗台上的麻雀，都是恐龙故事的最新篇章。", "tts": "六千六百万年前那场大灭绝之后，大型恐龙谢幕了，但今鸟亚纲的祖先奇迹般地活了下来。它们没有牙齿、长着轻巧的角质喙和高效的呼吸气囊，后来演化出超过一万种现生鸟类。今天你看到的每一只小鸟，都是活生生的现代恐龙！"}, "palaeognathae": {"name": "古颚总目", "sc": "Palaeognathae", "kind": "clade", "isBird": true, "img": "ostrich", "path": ["鸟翼类", "今鸟亚纲", "古颚总目"], "era": "古新世至今", "size": "多为大型走禽，鸵鸟身高可达 2.5 米", "traits": ["古老型上颚骨结构", "多数放弃飞行转为奔跑", "扁平无龙骨突胸骨"], "desc": "古颚总目是现生鸟类里最早分家的一小支，保留了更接近早期恐龙的上颚骨骼排列。除南美洲的䳍还会短距离扑飞外，鸵鸟、鸸鹋、几维鸟都把翅膀收小，把全部天赋点在了大长腿奔跑或林下觅食上。", "birdLink": "虽然不会飞，但鸵鸟依然是货真价实的鸟类，也依然是兽脚类恐龙的后代。", "tts": "古颚总目是现生鸟类大家庭里最早分家的一支，因为它们的上颚骨保留了比较古老的结构。这一支里有很多大名鼎鼎的「不会飞的大鸟」，比如非洲鸵鸟、澳洲鸸鹋和新西兰几维鸟。它们虽然放弃了天空，却成了草原上的奔跑健将。"}, "galloanserae": {"name": "鸡雁小纲", "sc": "Galloanserae", "kind": "clade", "isBird": true, "img": "chicken", "path": ["鸟翼类", "今鸟亚纲", "鸡雁小纲"], "era": "晚白垩世至今", "size": "中小至中型陆禽与水禽", "traits": ["早成雏（出壳就能跑或游）", "包含鸡形目与雁形目", "与人类生活最亲密"], "desc": "鸡雁小纲把陆地上的鸡、雉、孔雀（鸡形目）和水面上的鸭、鹅、天鹅（雁形目）归在了一起。它们的宝宝大多是「早成雏」——刚破壳绒毛一干，就能跟着妈妈满地找虫吃或跳进水里游泳。", "birdLink": "餐桌上的烤鸡和烤鸭，从分类学上讲就是鸡雁小纲里的现生恐龙；鸡胸前那块人字形的叉骨，直接继承自兽脚类恐龙。", "tts": "鸡雁小纲把咱们最熟悉的两种鸟归在了一起：一边是红原鸡、孔雀所属的鸡形目，另一边是绿头鸭、天鹅所属的雁形目。它们的小宝宝特别厉害，刚出壳没多久就能跟着妈妈跑路或者游泳。说起来，餐桌上的烤鸡其实也是恐龙哦！"}, "neoaves": {"name": "新鸟小纲", "sc": "Neoaves", "kind": "clade", "isBird": true, "img": "peregrine", "path": ["鸟翼类", "今鸟亚纲", "新鸟小纲"], "era": "古新世至今（占现生鸟类约 95%）", "size": "从 2 克蜂鸟到翼展 3 米多的信天翁", "traits": ["占全部现生鸟类九成五", "生态位海陆空全覆盖", "智力与鸣唱高度发达"], "desc": "新鸟小纲是现生鸟类里最庞大的超级大支，囊括了约 95% 的现代鸟类！它们在大灭绝后的短短几百万年里迅速分化，占领了地球几乎每一个角落：极地冰原的帝企鹅、高空俯冲的游隼、溪边扎猛子的翠鸟、黑夜猎手雕鸮和城市里的树麻雀，全都在这一支里。", "birdLink": "恐龙不仅没有消失，还借着新鸟小纲把羽翼伸向了南极、深海、高山与城市窗台。", "tts": "新鸟小纲是现代鸟类里最热闹的超级大家族，地球上大约百分之九十五的鸟都属于这一支！从南极冰原上潜水的帝企鹅、俯冲速度第一的游隼，到溪边捉鱼的翠鸟、夜里无声飞行的雕鸮，还有小区里的树麻雀，全都是新鸟小纲的成员。"}, "stegosaurus": {"name": "剑龙", "sc": "Stegosaurus stenops", "kind": "species", "isBird": false, "img": "stegosaurus", "path": ["恐龙总目", "鸟臀目", "装甲亚目", "剑龙"], "era": "晚侏罗世（约 1.55–1.5 亿年前）", "size": "体长约 9 米，差不多两辆小轿车首尾相连", "traits": ["两排菱形大骨板", "尾部四根长尖刺", "脑容量很小"], "desc": "剑龙背上交替排列着 17 块巨大的五边形骨板，里面布满血管沟槽，既可能用来展示威风，也能帮身体调节体温。它真正的秘密武器藏在尾巴尖——四根长达一米的尖利尾刺，挥舞起来连凶猛的异特龙都得退避三舍。", "birdLink": "剑龙属于鸟臀目装甲亚目，虽然名字听着很酷，但它和鸟类在恐龙诞生初期就分道扬镳了。", "tts": "看这只背上竖着两排大骨板的恐龙，它就是鼎鼎大名的剑龙！它生活在一亿五千万年前的晚侏罗世，体长约九米，差不多两辆小轿车连起来那么长。别看它脑袋小小、只吃低矮植物，尾巴尖上那四根尖刺甩起来，连异特龙都不敢轻易靠近。"}, "ankylosaurus": {"name": "甲龙", "sc": "Ankylosaurus magniventris", "kind": "species", "isBird": false, "img": "ankylosaurus", "path": ["恐龙总目", "鸟臀目", "装甲亚目", "甲龙"], "era": "晚白垩世（约 6800–6600 万年前）", "size": "体长约 6–8 米，宽阔厚重像一辆装甲越野车", "traits": ["全身镶嵌骨质铠甲", "连眼皮都有骨板", "巨型尾巴骨锤"], "desc": "甲龙和霸王龙生活在同一个时代，是名副其实的「移动堡垒」。它背部和头顶密密麻麻覆盖着坚硬的皮内成骨铠甲，连眼睑都长了护甲！遇到捕食者，它会伏低身子护住柔软肚皮，再用尾巴末端重达几十公斤的骨锤狠狠横扫对手的小腿。", "birdLink": "甲龙见证了白垩纪最后的风光，但它厚重的纯陆生装甲路线没能熬过大灭绝，活下来的只有轻盈的鸟类。", "tts": "甲龙是和霸王龙同一个时代的「移动坦克」！它全身披着厚实的骨质铠甲，甚至连眼皮上都长了护甲，想咬都无从下口。最厉害的是它尾巴末端那颗沉重的大骨锤，只要用力一甩，就能把试图偷袭的大型肉食恐龙砸得晕头转向。"}, "parasaurolophus": {"name": "副栉龙", "sc": "Parasaurolophus walkeri", "kind": "species", "isBird": false, "img": "parasaurolophus", "path": ["恐龙总目", "鸟臀目", "鸟脚亚目", "副栉龙"], "era": "晚白垩世（约 7600–7300 万年前）", "size": "体长约 9–10 米，站起来比一层楼还高", "traits": ["向后弯曲的管状头冠", "中空鼻腔共鸣管", "可两足或四足行走"], "desc": "副栉龙最迷人的地方，就是脑袋后面那根长达一米多的长管子头冠。科学家做 CT 扫描发现，头冠里面全是弯弯曲曲的中空鼻道！空气吹过去时，就像吹响一根低沉的巨型长号，能让几公里外的同伴听见它的呼唤。", "birdLink": "今天许多鸟类用鸣管唱歌交流，而副栉龙在七千多万年前就靠头顶的「骨头小号」在森林里开音乐会了。", "tts": "副栉龙脑袋后面拖着一根长长的弯管子，你猜那是干嘛用的？科学家用扫描仪往里一看，发现里面全是中空的鼻道！当它呼气的时候，头冠就像一把低沉的大号，能吹出响亮的呼唤声，用来招呼远方的同伴，或者提醒大家有危险靠近。"}, "pachycephalosaurus": {"name": "厚头龙", "sc": "Pachycephalosaurus wyomingensis", "kind": "species", "isBird": false, "img": "pachycephalosaurus", "path": ["恐龙总目", "鸟臀目", "头饰龙亚目", "厚头龙"], "era": "晚白垩世（约 7000–6600 万年前）", "size": "体长约 4.5 米，差不多一辆家用轿车长", "traits": ["厚达 25 厘米的穹顶头骨", "头周环绕骨瘤与小刺", "敏捷双足植食"], "desc": "厚头龙天生戴着一顶超级坚固的「骨头安全帽」——头顶骨骼最厚的地方足足有 25 厘米，比成年人的手掌还要长！头盔周围还装饰着一圈骨质小刺。古生物学家在它的头骨化石上找到过愈合的伤痕，说明它们很可能会像大角羊一样用脑袋或侧身碰撞来争夺领地。", "birdLink": "它虽然用两条后腿走路，却和兽脚类无关，属于鸟臀目头饰龙亚目，是三角龙的远亲。", "tts": "厚头龙就像天生戴着一顶超厚的骨头安全帽！它头顶的骨头最厚足足有二十五厘米，周围还长着一圈酷酷的小骨刺。古生物学家在化石上发现过撞击留下的愈合痕迹，推测它们可能会像今天的大角羊一样，互相顶撞来争夺领地和威望。"}, "triceratops": {"name": "三角龙", "sc": "Triceratops horridus", "kind": "species", "isBird": false, "img": "triceratops", "path": ["恐龙总目", "鸟臀目", "头饰龙亚目", "三角龙"], "era": "晚白垩世（约 6800–6600 万年前）", "size": "体长约 8–9 米，头骨就超过 2 米，重如两头大象", "traits": ["两根长眉角+一根鼻角", "实心大骨盾", "鹦鹉状切叶喙"], "desc": "三角龙是白垩纪末期北美大地上最威风的植食巨兽，光是一颗大脑袋就占了身长的将近三分之一！它额头上那对超过一米的尖角和厚实的大颈盾，既能在同伴间较量力气，也能在面对霸王龙时正面迎敌。它嘴前长着像鹦鹉一样的角质喙，专门剪断坚韧的棕榈和苏铁。", "birdLink": "虽然三角龙和霸王龙常常在绘本里同框打架，但从亲缘来说，霸王龙跟树麻雀更亲，反而离三角龙远得多！", "tts": "三角龙是小朋友最熟悉的明星恐龙之一！它长着两根超过一米的眉角、一根鼻角，还有一面厚实的大颈盾，光脑袋就有两米多长，面对霸王龙也敢正面迎战。不过悄悄告诉你：按血缘算，霸王龙其实跟小麻雀更亲，离三角龙反而远得多。"}, "brachiosaurus": {"name": "腕龙", "sc": "Brachiosaurus altithorax", "kind": "species", "isBird": false, "img": "brachiosaurus", "path": ["恐龙总目", "蜥臀目", "蜥脚形亚目", "腕龙"], "era": "晚侏罗世（约 1.54–1.5 亿年前）", "size": "身高可达 12–13 米，相当于四层楼高", "traits": ["前肢比后肢长", "高耸如长颈鹿的身姿", "鼻孔高居头顶"], "desc": "和大多数前低后高的恐龙不同，腕龙的前腿比后腿更长，让它的肩膀高高耸起，就像侏罗纪时代的超级长颈鹿！凭着四层楼高的身高，它可以轻松吃到其他恐龙够不着的松柏树顶嫩叶，每天要吞下几百公斤植物才能填饱肚子。", "birdLink": "腕龙和鸟类同属蜥臀目，它轻盈中空的颈椎骨里也藏着和鸟类同源的气囊结构。", "tts": "抬头看！腕龙是侏罗纪森林里的超级长颈鹿，站起来足足有四层楼那么高。和其他恐龙不一样，它的前腿比后腿还要长，所以肩膀高高耸起，轻轻松松就能吃到最高处的新鲜树叶。它和鸟类同属蜥臀目，长脖子里也藏着减重用的气囊空腔。"}, "diplodocus": {"name": "梁龙", "sc": "Diplodocus carnegii", "kind": "species", "isBird": false, "img": "diplodocus", "path": ["恐龙总目", "蜥臀目", "蜥脚形亚目", "梁龙"], "era": "晚侏罗世（约 1.54–1.52 亿年前）", "size": "体长可达 25–27 米，差不多两辆大公交车连起来", "traits": ["极长细颈与鞭状长尾", "铅笔状梳叶牙齿", "身长而体重相对轻盈"], "desc": "梁龙是侏罗纪最修长的恐龙之一：细长的脖子像吊车长臂一样水平扫过灌木和蕨类，嘴前端一排像梳子一样的细牙顺手把叶子从树枝上撸下来。它身后拖着一条长达十多米的细长尾巴，就像一条巨型长鞭，甩动时能发出震耳欲聋的爆响来吓退猎手。", "birdLink": "和腕龙一样，梁龙也属于蜥臀目蜥脚形亚目，和兽脚亚目的鸟类共享更古老的蜥臀目祖先。", "tts": "梁龙以「超级修长」闻名侏罗纪，从鼻尖到尾巴尖长达二十五米以上，差不多两辆大公交车首尾相连！它的脖子平时更像吊车长臂一样横向摆动，用梳子般的小牙把树叶一把撸进嘴里。身后那条又细又长的鞭子尾巴，甩起来还能发出巨响吓跑敌人。"}, "allosaurus": {"name": "异特龙", "sc": "Allosaurus fragilis", "kind": "species", "isBird": false, "img": "allosaurus", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "早期大型肉食分支", "异特龙"], "era": "晚侏罗世（约 1.55–1.45 亿年前）", "size": "体长约 8.5–10 米，如同一辆中型公交车", "traits": ["眼眶上方一对小角脊", "强壮三指勾爪前肢", "张口角度极大的下颌"], "desc": "异特龙是晚侏罗世北美的「狮子」——在霸王龙出现前八千万年，它就是令剑龙和幼年蜥脚类闻风丧胆的顶级猎手。它眼睛上方长着一对醒目的小骨冠，前肢比霸王龙粗壮得多，三根带弯钩的大利爪能牢牢抓住猎物，锯齿般的牙齿则专门用来切割肉块。", "birdLink": "异特龙已经具备兽脚亚目的经典三趾脚和轻巧中空骨骼，是了解早期大型肉食恐龙的完美范本。", "tts": "早在霸王龙出现前八千万年，晚侏罗世的草原霸主叫做异特龙！它体长近十米，眼睛上方长着一对酷酷的小骨角，前爪粗壮有力，三根弯弯的大爪子能牢牢按住猎物。在侏罗纪，它可是剑龙和年轻梁龙最不想碰见的顶级猎手。"}, "spinosaurus": {"name": "棘龙", "sc": "Spinosaurus aegyptiacus", "kind": "species", "isBird": false, "img": "spinosaurus", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "早期大型肉食分支", "棘龙"], "era": "白垩纪中期（约 1 亿–9300 万年前）", "size": "体长可达 14–15 米，是目前已知最长的肉食恐龙之一", "traits": ["背上近两米高的巨大骨帆", "鳄鱼般狭长吻部与圆锥牙", "宽扁桨状长尾适于游泳"], "desc": "棘龙是恐龙世界里最特立独行的「渔夫」！它长着像鳄鱼一样又长又窄的嘴巴，里面排满光滑的圆锥形牙齿，专门用来叼住滑溜溜的大锯鳐和肺鱼。背上高耸的巨大骨帆十分醒目，近年新发现的宽扁尾巴化石更证明它擅长在白垩纪北非的大河里游动捕鱼。", "birdLink": "虽然它选择了半水生捕鱼路线，但依然属于兽脚亚目——就像今天新鸟小纲里的翠鸟和企鹅也会下水抓鱼一样，兽脚类总能占领各种生态位。", "tts": "棘龙是恐龙世界里最不可思议的「超级渔夫」！它身长能达到十四五米，背上竖着近两米高的大骨帆。它那张又长又窄、长满圆锥牙的大嘴特别像鳄鱼，专门用来叼住滑溜溜的大鱼，宽扁的尾巴还能像船桨一样帮它在河里游泳呢。"}, "trex": {"name": "霸王龙", "sc": "Tyrannosaurus rex", "kind": "species", "isBird": false, "img": "trex", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "暴龙超科", "霸王龙"], "era": "晚白垩世（约 6800–6600 万年前）", "size": "体长约 12–13 米，身高近 4 米，差不多一辆大公交车长", "traits": ["陆地动物最强咬合力之一", "粗壮香蕉形碎骨牙", "极佳双眼立体视觉与嗅觉"], "desc": "霸王龙是晚白垩世陆地上的终极掠食者。它一口能爆发出超过五吨的惊人咬合力，粗大如香蕉的牙齿连坚硬骨头都能直接咬碎。虽然两只小前肢只有两根手指、显得格外迷你，但它的视力比老鹰还要锐利，嗅觉极其灵敏，走路稳健有力。", "birdLink": "令人惊喜的是，霸王龙的腿骨和胸前叉骨结构，和今天的鸟类高度相似——在演化树上，霸王龙跟树麻雀、鸡的亲缘关系，比跟三角龙要近得多！", "tts": "大名鼎鼎的霸王龙来了！它生活在六千多万年前的晚白垩世，体长十二米多，差不多一辆大公交车那么长。它拥有陆地动物里顶级的咬合力，粗壮的牙齿能轻松咬碎骨头，视力和嗅觉也超级灵敏。最神奇的是，在演化树上，霸王龙跟院子里的小麻雀，比跟三角龙还要亲呢！"}, "gallimimus": {"name": "似鸡龙", "sc": "Gallimimus bullatus", "kind": "species", "isBird": false, "img": "gallimimus", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "似鸟龙类", "似鸡龙"], "era": "晚白垩世（约 7000 万年前）", "size": "体长约 6 米，身高超过 2 米，像一只超级放大版的鸵鸟", "traits": ["完全无齿的扁平角质喙", "超长纤细奔跑腿", "大眼睛位于头两侧"], "desc": "似鸡龙生活在白垩纪晚期的蒙古高原，是体型最大的似鸟龙类之一。它嘴里一颗牙齿也没有，取而代之的是像鸭子或鸵鸟一样的扁平角质喙，可能在浅水边过滤小虾、也吃植物嫩叶和昆虫。一有风吹草动，它就能靠两条大长腿撒腿狂奔，速度堪比高速奔跑的鸵鸟。", "birdLink": "它和现代鸵鸟一样没有牙齿、长颈长腿，展现了兽脚类在走向鸟类之前就已经反复「彩排」过的成功身材。", "tts": "似鸡龙看起来就像一只放大了好几倍的超级鸵鸟！它体长能有六米，嘴里一颗牙齿也没有，长着扁平的角质喙，喜欢在河边和草原上找嫩叶、昆虫和小动物吃。遇到危险时，它细长的双腿就是最好的武器，撒开腿跑起来快如闪电。"}, "velociraptor": {"name": "伶盗龙", "sc": "Velociraptor mongoliensis", "kind": "species", "isBird": false, "img": "velociraptor", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "手盗龙类", "伶盗龙"], "era": "晚白垩世（约 7500–7100 万年前）", "size": "体长约 2 米（含长尾），身高约半米，差不多一只大火鸡大小", "traits": ["前臂骨有羽茎瘤（实锤长羽毛）", "后脚第二趾巨大镰刀爪", "高智商敏捷猎手"], "desc": "真实的伶盗龙其实没有电影里那么高大，身高只到小朋友的膝盖到腰部左右，差不多一只大火鸡那么重！但别小看它：古生物学家在它的前臂骨头上找到了清晰的「羽茎瘤」，证明它手臂上长着一排像鸟一样的长羽毛。它后脚上那根高高翘起的镰刀爪，专门用来按住并制服猎物。", "birdLink": "伶盗龙属于手盗龙类里的驰龙科，是所有非鸟恐龙中与鸟类血缘最近的亲戚之一，如果它活在今天，你第一眼可能会以为它是一只长尾巴的凶猛大鸟！", "tts": "真实的伶盗龙其实没有电影里那么高大，它只有大火鸡那么重，身高大约半米。最令人兴奋的是，科学家在它的前臂骨头上发现了羽茎瘤，证明它真的长着像鸟一样的羽毛！虽然它还不会飞，但凭借敏捷的身手和后脚的镰刀爪，它是沙漠里非常聪明的猎手。"}, "oviraptor": {"name": "窃蛋龙", "sc": "Oviraptor philoceratops", "kind": "species", "isBird": false, "img": "oviraptor", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "手盗龙类", "窃蛋龙"], "era": "晚白垩世（约 7500 万年前）", "size": "体长约 1.5–2 米，体态轻盈像一只大鸸鹋", "traits": ["头顶骨冠与无齿鹦鹉喙", "像母鸡一样趴巢孵蛋", "全身覆盖羽毛与尾羽扇"], "desc": "窃蛋龙背了整整七十年的「冤枉锅」！当年科学家在一窝恐龙蛋旁边发现了它的化石，误以为它是来偷蛋的小偷，才给它取名「窃蛋龙」。后来发现了更多珍贵化石，发现蛋里的小胚胎其实就是它的亲生宝宝——它不是偷蛋贼，而是用带羽毛的双臂护住巢穴、冒着沙尘暴孵蛋的模范好爸爸、好妈妈！", "birdLink": "窃蛋龙把蛋排成一圈、张开带羽前臂伏在蛋上保温的姿势，和今天的鸟类孵蛋几乎一模一样！", "tts": "窃蛋龙可是恐龙史上最冤枉的「好家长」！当年科学家在一窝蛋旁边挖到它，误以为它在偷蛋，就给它起名叫窃蛋龙。后来大家才发现，那根本就是它自己的宝宝！它其实正张开长满羽毛的双臂，像母鸡一样趴在窝上，拼命护着蛋抵挡沙尘暴呢。"}, "archaeopteryx": {"name": "始祖鸟", "sc": "Archaeopteryx lithographica", "kind": "species", "isBird": false, "img": "archaeopteryx", "path": ["恐龙总目", "蜥臀目", "兽脚亚目", "手盗龙类", "鸟翼类", "始祖鸟"], "era": "晚侏罗世（约 1.5 亿年前）", "size": "体长约 50 厘米，差不多一只喜鹊或乌鸦大小", "traits": ["完整不对称飞羽翅膀", "嘴里有小尖牙+翅膀带三爪", "长长的骨质尾巴"], "desc": "始祖鸟是演化史上最著名的「过渡明星」！1861 年在德国精细的石灰岩里发现它时，全世界科学家都惊呆了：它身上清清楚楚印着和现代鸟类一样的不对称飞羽和叉骨，可仔细一看，它嘴里竟然长着一排小尖牙，翅膀前端伸出三根带爪的手指，身后还拖着一条长长的恐龙骨尾巴！", "birdLink": "把始祖鸟放在伶盗龙和现代鸟类中间，就能亲眼看见恐龙是如何一步步长出翅膀、变成鸟类的。", "tts": "始祖鸟是演化史上最珍贵的「桥梁明星」，生活在一亿五千万年前，个头差不多像一只喜鹊。看这块著名的德国化石，它不仅有和现代小鸟一样的不对称飞羽，嘴里却还长着小尖牙，翅膀上带着三根小爪子，身后拖着一条长骨尾巴——简直把恐龙和鸟类的特点完美合体了！"}, "ostrich": {"name": "非洲鸵鸟", "sc": "Struthio camelus", "kind": "species", "isBird": true, "img": "ostrich", "path": ["恐龙总目", "今鸟亚纲", "古颚总目", "非洲鸵鸟"], "era": "现生（非洲热带草原）", "size": "身高可达 2.5 米，体重超 100 公斤，现生最大的鸟类", "traits": ["每只脚仅剩两趾（奔跑特化）", "时速可达 70 公里", "产下现生动物最大的蛋"], "desc": "非洲鸵鸟是今天地球上体型最大的活恐龙！它虽然不会飞，却把双腿练到了极致：为了减少落地阻力，它的脚趾进一步精简成两根，一步能跨出三四米远，奔跑时速高达 70 公里。大大的眼睛比它的脑子还大，在开阔草原上能老远就发现狮子或猎豹。", "birdLink": "观察鸵鸟迈开大长腿奔跑的样子，就能想象白垩纪似鸡龙在草原上飞奔的画面。", "tts": "非洲鸵鸟是今天地球上体型最大的活恐龙！它站起来有两米多高，虽然不会飞，但跑起来时速能达到七十公里，一步就能跨出三四米远。为了跑得更快，它的脚趾甚至精简到了只剩两根。看着它在草原上狂奔，是不是很像白垩纪的似鸡龙呢？"}, "chicken": {"name": "红原鸡（家鸡祖先）", "sc": "Gallus gallus", "kind": "species", "isBird": true, "img": "chicken", "path": ["恐龙总目", "今鸟亚纲", "鸡雁小纲", "红原鸡"], "era": "现生（亚洲热带与亚热带森林；家鸡已遍布全球）", "size": "体长约 45–75 厘米，尾羽飘逸", "traits": ["鸡形目代表", "清晰的三趾脚爪", "胸前人字形叉骨"], "desc": "我们熟悉的公鸡、母鸡，全都是由东南亚和中国南方的野生红原鸡驯化而来的！雄性红原鸡披着金红相间的华丽羽毛，擅长在林间短距离扑飞躲避天敌，清晨还会引颈高歌宣示领地。", "birdLink": "科学家甚至在实验室里通过研究鸡胚胎，重新验证了鸟类与非鸟恐龙共享的发育基因——而且烤鸡里那块人字形「许愿骨（叉骨）」，正是霸王龙和伶盗龙同款的锁骨愈合结构！", "tts": "红原鸡是全世界家鸡的野生祖先，生活在亚洲的森林里。雄性红原鸡披着金红色的华丽羽毛，非常精神。小朋友下次吃鸡腿或烤鸡的时候可以留意一下，鸡脚的三趾排列、还有胸前那块人字形的叉骨，全都是从霸王龙和伶盗龙那一支继承下来的恐龙证据！"}, "mallard": {"name": "绿头鸭", "sc": "Anas platyrhynchos", "kind": "species", "isBird": true, "img": "mallard", "path": ["恐龙总目", "今鸟亚纲", "鸡雁小纲", "绿头鸭"], "era": "现生（广布北半球湖泊、湿地与公园）", "size": "体长约 50–65 厘米，翼展约 90 厘米", "traits": ["扁平滤食喙与梳状缘", "趾间带蹼擅游泳", "尾脂腺分泌防水油脂"], "desc": "公园湖面上最常见的绿头鸭，就是绝大多数家鸭的野生祖先。雄鸭在繁殖季长着闪耀金属绿光泽的漂亮脑袋，雌鸭则穿着低调的麻褐色「迷彩服」，方便在草丛里孵蛋隐蔽。它们宽扁的嘴巴边缘长着细密的栉齿，能像筛子一样从水里滤出小虫和水草。", "birdLink": "别看它在池塘里悠闲戏水，它属于鸡雁小纲，和红原鸡是亲戚，也是能水陆空三栖的现生恐龙！", "tts": "公园池塘里那只脑袋泛着金属绿光泽的漂亮水鸟，就是绿头鸭，也是很多家鸭的野生祖先。它们宽扁的嘴巴边缘长着像小梳子一样的锯齿，能从水里滤出小虫和嫩水草。它们把羽毛涂上防水油脂，既能浮水游泳，又能展翅高飞，是水陆空全能的小恐龙。"}, "penguin": {"name": "帝企鹅", "sc": "Aptenodytes forsteri", "kind": "species", "isBird": true, "img": "penguin", "path": ["恐龙总目", "今鸟亚纲", "新鸟小纲", "帝企鹅"], "era": "现生（南极洲冰原与寒冷海域）", "size": "身高约 1.1–1.2 米，差不多和低年级小朋友一样高", "traits": ["翅膀特化成强力「水下船桨」", "实心加厚骨骼利潜水", "零下几十度严冬孵蛋"], "desc": "帝企鹅把鸟类的翅膀玩出了新花样——既然南极海里鱼虾丰富，干脆把翅膀变成流线型的硬鳍，在冰冷海水里「飞翔」！它们能一口气潜到 500 多米深的海底，屏气超过 20 分钟。更感人的是，企鹅爸爸会在零下四五十度的南极黑夜里，把蛋稳稳托在脚背上，用肚皮暖烘烘的育儿袋孵整整两个月。", "birdLink": "如果把鸟类看作恐龙，那么帝企鹅就是征服了南极冰海的「潜水恐龙」！", "tts": "帝企鹅身高有一米多，差不多和小朋友一样高！它虽然不会在天上飞，却把翅膀改造成了强力的船桨，在冰冷的南极海里像飞一样游泳，最深能潜到五百多米的海底抓鱼。企鹅爸爸还会在零下几十度的寒冬里，把蛋托在脚背上整整孵两个月，超级了不起！"}, "peregrine": {"name": "游隼", "sc": "Falco peregrinus", "kind": "species", "isBird": true, "img": "peregrine", "path": ["恐龙总目", "今鸟亚纲", "新鸟小纲", "游隼"], "era": "现生（几乎遍布除南极外各大洲，甚至栖息城市高楼）", "size": "体长约 35–50 厘米，翼展约 1 米", "traits": ["俯冲时速超 300 公里（动物界最快）", "鼻孔内有减压导流骨突", "锋利镰状猛禽钩爪"], "desc": "游隼是整个动物界的速度之王！在高空锁定猎物后，它会收拢翅膀像一颗炮弹般垂直俯冲，最高时速超过每小时 300 公里，比高铁还要快。为了防止狂风把肺吹伤，它鼻孔里甚至长出了精巧的小骨突来减压导流——人类喷气式飞机的进气道设计都从它身上找过灵感！", "birdLink": "从陆地奔跑的兽脚类到时速三百公里的高空游隼，恐龙家族把速度和机动性演化到了极致。", "tts": "游隼是整个动物界的速度冠军！在高空盯准猎物后，它会收起翅膀垂直俯冲，最高时速能超过三百公里，比高铁还要快。为了让自己在狂风里顺畅呼吸，它鼻孔里还长着像战斗机进气道一样的小骨突来减压，堪称天空中最帅气的现代恐龙！"}, "kingfisher": {"name": "普通翠鸟", "sc": "Alcedo atthis", "kind": "species", "isBird": true, "img": "kingfisher", "path": ["恐龙总目", "今鸟亚纲", "新鸟小纲", "普通翠鸟"], "era": "现生（欧亚与北非溪流、湖泊及公园水岸）", "size": "体长约 16 厘米，差不多一支铅笔那么长", "traits": ["宝石蓝背羽与橘红胸腹", "流线型匕首长喙", "扎水几乎不溅水花"], "desc": "普通翠鸟像一颗飞过水面的宝石，身长只有十几厘米。它静静停在水边树枝上盯住游鱼，看准时机箭一般扎进水里，尖长流线型的嘴巴能把入水阻力降到最低，几乎不溅起水花就叼住小鱼飞回枝头！日本新干线高铁的车头造型，正是模仿翠鸟的嘴巴来消除穿隧道时的音爆。", "birdLink": "一只小小翠鸟就能把流体力学用到炉火纯青，现代恐龙的本领真是藏龙卧虎。", "tts": "普通翠鸟个头只有一支铅笔那么长，披着闪闪发亮的宝石蓝羽毛，停在水边树枝上专门等小鱼经过。它扎进水里捕鱼的时候，那张又长又尖的流线型嘴巴几乎不溅起水花！工程师们甚至模仿翠鸟的嘴巴，设计出了更安静、更省电的高铁车头呢。"}, "tree_sparrow": {"name": "树麻雀", "sc": "Passer montanus", "kind": "species", "isBird": true, "img": "tree_sparrow", "path": ["恐龙总目", "今鸟亚纲", "新鸟小纲", "雀形目", "树麻雀"], "era": "现生（欧亚城市、乡村与公园最常见）", "size": "体长约 14 厘米，体重约 20 克，差不多四枚硬币重", "traits": ["脸颊标志性黑色圆斑", "双脚并跳行走", "极强城市适应力"], "desc": "你每天在小区草坪和阳台上看到的「小麻雀」，绝大多数就是树麻雀！它最容易认的标志就是白脸颊上那颗黑黑的小圆点，还有栗褐色的圆脑壳。它们喜欢成群结队叽叽喳喳，春夏捉害虫喂宝宝，秋冬啄食草籽，是和人类做邻居的忠实小伙伴。", "birdLink": "不用买票去博物馆，推开窗户看看树麻雀蹦蹦跳跳的样子——这就是一只活生生、会唱歌的小型兽脚类恐龙！", "tts": "树麻雀就是咱们小区里最熟悉的小邻居啦！它白白的小脸颊上点着一颗黑黑的圆斑，体重只有二十克左右，差不多四枚硬币那么轻。下次看到它在草地上蹦蹦跳跳、叽叽喳喳的时候，别忘了笑着打个招呼：你好呀，活生生的小恐龙！"}, "eagle_owl": {"name": "雕鸮", "sc": "Bubo bubo", "kind": "species", "isBird": true, "img": "eagle_owl", "path": ["恐龙总目", "今鸟亚纲", "新鸟小纲", "鸮形目", "雕鸮"], "era": "现生（欧亚山地、森林与草原）", "size": "体长约 60–75 厘米，翼展可达 1.6–1.8 米，如成年人双臂展开", "traits": ["梳齿状静音飞羽", "双眼朝前+头部可转 270 度", "不对称双耳精准听声辨位"], "desc": "雕鸮是世界上体型最大的猫头鹰之一，头顶竖着两簇威风的羽毛「耳羽」，一双橙红色大眼睛在黑夜里炯炯有神。它翅膀边缘长着像梳子一样的细密锯齿和柔软绒毛，扇动起来几乎没有任何声音，能悄无声息滑翔到草丛上空，靠左右高低错开的耳朵听声辨位，精准捕获猎物。", "birdLink": "黑夜里的静音猎手雕鸮，连眼球都不能转动而演化出旋转 270 度的灵活脖子，把兽脚类恐龙的夜视与听觉潜能发挥到了极致。", "tts": "雕鸮是世界上数一数二的大猫头鹰，翅膀展开能有一米七宽，头顶竖着两簇威风的耳羽，橙红色的大眼睛在黑夜里闪闪发光。它飞羽边缘长着细密的锯齿，扇起翅膀来几乎完全没有声音，就像夜空里的静音滑翔机，是让田鼠闻风丧胆的暗夜小恐龙。"}, "pteranodon": {"name": "无齿翼龙（不是恐龙）", "sc": "Pteranodon longiceps", "kind": "neighbor", "isBird": false, "img": "pteranodon", "path": ["主龙类", "翼龙目（非恐龙）", "无齿翼龙"], "era": "晚白垩世（约 8600–8400 万年前）", "size": "翼展可达 6–7 米，差不多一架小型滑翔机宽", "traits": ["超长第四指撑起皮质翼膜", "脑后长有巨大骨冠", "主龙类近亲但非恐龙"], "desc": "无齿翼龙经常和恐龙出现在同一张海报里，但它可不是恐龙！翼龙是恐龙在主龙类里的亲密堂兄，很早就独立演化出飞行本领。它们没有羽毛，而是把手掌的第四根手指拉得超级长，撑起一片连到脚踝的皮质翼膜，像滑翔机一样在白垩纪海面上空盘旋捉鱼。", "birdLink": "记住啦：会飞的史前「龙」不是恐龙，也不是鸟类的祖先！鸟类是从地面带羽毛的兽脚类恐龙独立演化出翅膀的。", "tts": "小心别认错啦！无齿翼龙虽然生活在恐龙时代，翼展足足有六七米宽，但它可不是恐龙哦！翼龙是恐龙在主龙类里的亲戚，用一根超长的手指撑起皮质翼膜在海面上滑翔捕鱼。真正长出羽毛飞上蓝天的恐龙，是后来才出现的鸟类。"}, "plesiosaur": {"name": "蛇颈龙（不是恐龙）", "sc": "Plesiosaurus dolichodeirus", "kind": "neighbor", "isBird": false, "img": "plesiosaur", "path": ["蜥形纲", "鳍龙超目（非恐龙）", "蛇颈龙"], "era": "早侏罗世（约 2 亿–1.75 亿年前）", "size": "体长约 3.5 米（部分晚白垩世亲戚超 12 米）", "traits": ["超长颈部与小头", "四只桨状大鳍肢", "完全海生爬行动物"], "desc": "蛇颈龙生活在侏罗纪的海洋里，长着细长的脖子和四只像海龟一样的大船桨，在海水里靠四鳍上下拍打优雅「水下飞行」，专门用尖细牙齿偷袭鱼群和菊石。它在爬行动物谱系里离恐龙很远，属于鳍龙超目，是完全不同的海生爬行动物家族。", "birdLink": "恐龙几乎是清一色的陆地居民（除了后来下水的企鹅和会游泳的棘龙），海里游的那些「龙」大多都不是恐龙！", "tts": "蛇颈龙看起来像是长脖子的水下怪兽，但它其实不是恐龙，而是远古的海生爬行动物！它有四只大大的桨状鳍肢，像海龟一样在侏罗纪的海水里划水游泳，靠着长脖子悄悄伸进鱼群里捉鱼吃。记住哦，海里游的史前大龙，几乎都不是恐龙。"}, "mosasaur": {"name": "沧龙（不是恐龙）", "sc": "Mosasaurus hoffmannii", "kind": "neighbor", "isBird": false, "img": "mosasaur", "path": ["蜥形纲", "有鳞目（与蜥蜴、蛇同目）", "沧龙"], "era": "晚白垩世（约 7000–6600 万年前）", "size": "体长可达 13–17 米，比一辆大公交车还长", "traits": ["巨型海生有鳞类", "双排腭齿防猎物逃脱", "与现代巨蜥和蛇是近亲"], "desc": "沧龙是白垩纪末期海洋里的终极霸主，连鲨鱼和海龟都是它的盘中餐。但翻开分类学族谱你会大吃一惊：沧龙根本不是恐龙，甚至连主龙类都不是！它属于有鳞目，是现代科莫多巨蜥和蛇类的远古海生亲戚，嘴里长着双排倒钩牙，猎物咬住就别想溜走。", "birdLink": "巨大的块头和「龙」字名字很容易骗人，认亲不能看名字，要看演化树上的真正分支！", "tts": "沧龙是白垩纪海洋里威风凛凛的超级巨兽，身长能超过十三米，连鲨鱼都怕它！但翻开生物分类谱系你会大吃一惊：沧龙既不是恐龙，也不是主龙类，它其实是现代大蜥蜴和蛇的远古亲戚！所以认亲可不能只看名字里有没有龙字哦。"}, "crocodile": {"name": "尼罗鳄（不是恐龙）", "sc": "Crocodylus niloticus", "kind": "neighbor", "isBird": false, "img": "crocodile", "path": ["主龙类", "伪鳄类（非恐龙）", "尼罗鳄"], "era": "现生（非洲河流与湖泊；鳄形类起源于三叠纪）", "size": "体长通常 3.5–5 米，体重可达数百公斤", "traits": ["四肢外展爬行（偶可高姿行走）", "强劲水下伏击咬合力", "现生动物中鸟类最近的亲戚"], "desc": "尼罗鳄常被称作「活化石」，它的祖先早在三叠纪就和恐龙祖先分家，属于主龙类里的另一大支——伪鳄类。虽然它不是恐龙，但因为同属主龙类，在今天地球上所有活着的动物里，鳄鱼就是鸟类血缘最近的近亲！它们同样有四腔心脏，也会温柔地含着刚出壳的宝宝送进水里。", "birdLink": "在现生动物里，鳄鱼与鸟类的亲缘关系，比鳄鱼与蜥蜴、乌龟的关系还要近得多！", "tts": "尼罗鳄不是恐龙，但它和恐龙、鸟类有着超级特别的关系！在两亿多年前，鳄鱼的祖先和恐龙的祖先从主龙类里分道扬镳。所以今天地球上所有活着的动物里，鳄鱼竟然是鸟类血缘最近的亲戚——比鳄鱼跟蜥蜴的关系还要亲近得多呢！"}};

function buildCladogram(){
  const svg = document.getElementById("clado");
  const VB_W = 1000, VB_H = 872;
  const ROW = i => 44 + i * 38;
  const CARD_W = 138, CARD_H = 32;
  const MESO_X = 556;
  const BIRD_X = 852;
  const KPG_X = 752;

  const species = [
    {id:"stegosaurus", row:0, label:"剑龙"},
    {id:"ankylosaurus", row:1, label:"甲龙"},
    {id:"parasaurolophus", row:2, label:"副栉龙"},
    {id:"pachycephalosaurus", row:3, label:"厚头龙"},
    {id:"triceratops", row:4, label:"三角龙"},
    {id:"brachiosaurus", row:5, label:"腕龙"},
    {id:"diplodocus", row:6, label:"梁龙"},
    {id:"allosaurus", row:7, label:"异特龙"},
    {id:"spinosaurus", row:8, label:"棘龙"},
    {id:"trex", row:9, label:"霸王龙"},
    {id:"gallimimus", row:10, label:"似鸡龙"},
    {id:"velociraptor", row:11, label:"伶盗龙"},
    {id:"oviraptor", row:12, label:"窃蛋龙"},
    {id:"archaeopteryx", row:13, label:"始祖鸟"},
    {id:"ostrich", row:14, label:"非洲鸵鸟", bird:true},
    {id:"chicken", row:15, label:"红原鸡", bird:true},
    {id:"mallard", row:16, label:"绿头鸭", bird:true},
    {id:"penguin", row:17, label:"帝企鹅", bird:true},
    {id:"peregrine", row:18, label:"游隼", bird:true},
    {id:"kingfisher", row:19, label:"普通翠鸟", bird:true},
    {id:"tree_sparrow", row:20, label:"树麻雀", bird:true},
    {id:"eagle_owl", row:21, label:"雕鸮", bird:true},
  ];

  const clades = [
    {id:"archosauria", x:26, y:206, label:"主龙类", anchor:"middle", dx:0, dy:22},
    {id:"dinosauria", x:100, y:206, label:"恐龙总目", anchor:"middle", dx:0, dy:-12},
    {id:"ornithischia", x:170, y:120, label:"鸟臀目", anchor:"end", dx:-9, dy:-9},
    {id:"thyreophora", x:470, y:63, label:"装甲亚目", anchor:"end", dx:-10, dy:4},
    {id:"ornithopoda", x:470, y:120, label:"鸟脚亚目", anchor:"end", dx:-10, dy:4},
    {id:"marginocephalia", x:470, y:177, label:"头饰龙亚目", anchor:"end", dx:-10, dy:-9},

    {id:"saurischia", x:160, y:330, label:"蜥臀目", anchor:"end", dx:-9, dy:-9},
    {id:"sauropodomorpha", x:470, y:253, label:"蜥脚形亚目", anchor:"end", dx:-10, dy:-9},
    {id:"theropoda", x:232, y:406, label:"兽脚亚目", anchor:"end", dx:-9, dy:-9},
    {id:"tetanurae_early", x:470, y:329, label:"早期大型肉食", anchor:"end", dx:-10, dy:-9},
    {id:"tyrannosauroidea", x:470, y:386, label:"暴龙超科", anchor:"end", dx:-10, dy:4},
    {id:"ornithomimosauria", x:470, y:424, label:"似鸟龙类", anchor:"end", dx:-10, dy:4},

    {id:"maniraptora", x:300, y:500, label:"手盗龙类", anchor:"end", dx:-9, dy:-9},
    {id:"avialae", x:362, y:576, label:"鸟翼类", anchor:"end", dx:-9, dy:-9},
    {id:"neornithes", x:790, y:692, label:"现生鸟类", bird:true, anchor:"middle", dx:0, dy:22},
    {id:"palaeognathae", x:826, y:576, label:"古颚总目", bird:true, anchor:"end", dx:-10, dy:4},
    {id:"galloanserae", x:826, y:633, label:"鸡雁小纲", bird:true, anchor:"end", dx:-10, dy:-9},
    {id:"neoaves", x:826, y:766, label:"新鸟小纲", bird:true, anchor:"end", dx:-10, dy:-9},
  ];

  const milestones = [
    {id:"theropoda", text:"双足奔跑", x:166, cy:440},
    {id:"maniraptora", text:"长出羽毛", x:222, cy:526},
    {id:"avialae", text:"展翅滑翔", x:392, cy:601},
    {id:"neornithes", text:"冲过大灭绝", x:664, cy:640},
  ];

  const edges = [
    ["archosauria","dinosauria"],
    ["dinosauria","ornithischia"],["dinosauria","saurischia"],
    ["ornithischia","thyreophora"],["ornithischia","ornithopoda"],["ornithischia","marginocephalia"],
    ["thyreophora","stegosaurus"],["thyreophora","ankylosaurus"],
    ["ornithopoda","parasaurolophus"],
    ["marginocephalia","pachycephalosaurus"],["marginocephalia","triceratops"],
    ["saurischia","sauropodomorpha"],["saurischia","theropoda"],
    ["sauropodomorpha","brachiosaurus"],["sauropodomorpha","diplodocus"],
    ["theropoda","tetanurae_early"],["theropoda","tyrannosauroidea"],["theropoda","ornithomimosauria"],["theropoda","maniraptora"],
    ["tetanurae_early","allosaurus"],["tetanurae_early","spinosaurus"],
    ["tyrannosauroidea","trex"],
    ["ornithomimosauria","gallimimus"],
    ["maniraptora","velociraptor"],["maniraptora","oviraptor"],["maniraptora","avialae"],
    ["avialae","archaeopteryx"],["avialae","neornithes"],
    ["neornithes","palaeognathae"],["neornithes","galloanserae"],["neornithes","neoaves"],
    ["palaeognathae","ostrich"],
    ["galloanserae","chicken"],["galloanserae","mallard"],
    ["neoaves","penguin"],["neoaves","peregrine"],["neoaves","kingfisher"],["neoaves","tree_sparrow"],["neoaves","eagle_owl"],
  ];

  const parentOf = {}, childrenOf = {};
  edges.forEach(([a,b])=>{ parentOf[b] = a; (childrenOf[a] = childrenOf[a] || []).push(b); });
  const lineageOf = id => { const out=[id]; let c=id; while(parentOf[c]){ c = parentOf[c]; out.unshift(c); } return out; };
  const shortName = id => id === "neornithes" ? "现生鸟类" : (DINO_NODES[id]?.name || id).replace(/（.*$/, "");
  const isLeaf = id => !childrenOf[id];

  const pos = {};
  clades.forEach(c => pos[c.id] = {x:c.x, y:c.y, bird:!!c.bird, leaf:false});
  species.forEach(s => pos[s.id] = {x:(s.bird ? BIRD_X : MESO_X), y:ROW(s.row), bird:!!s.bird, leaf:true});

  const curve = (A, B) => {
    const x2 = B.leaf ? B.x - 2 : B.x;
    if(Math.abs(A.y - B.y) < 0.5) return 'M'+A.x+' '+A.y+' L'+x2+' '+B.y;
    const dx = x2 - A.x;
    const c1 = A.x + dx * 0.52, c2 = x2 - dx * 0.42;
    return 'M'+A.x+' '+A.y+' C'+c1.toFixed(1)+' '+A.y+', '+c2.toFixed(1)+' '+B.y+', '+x2+' '+B.y;
  };

  // hand-picked callout positions (top-left) in open areas beside each possible LCA node
  const LCA_SPOTS = {
    archosauria:[4,62], dinosauria:[130,206], ornithischia:[88,62], thyreophora:[346,194], ornithopoda:[364,200],
    marginocephalia:[352,200], saurischia:[28,350], sauropodomorpha:[352,200], theropoda:[70,458], tetanurae_early:[340,200],
    tyrannosauroidea:[316,440], ornithomimosauria:[316,440], maniraptora:[286,446], avialae:[238,590], neornithes:[580,790],
    palaeognathae:[584,484], galloanserae:[584,560], neoaves:[580,812]
  };

  const esc = s => String(s).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
  const IMGMAP = window.__IMG || {};

  const bandTop = 8, bandBot = VB_H - 6;
  let bg = '<defs>' +
    '<linearGradient id="dtModernBand" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#f6e3cf" stop-opacity=".55"/><stop offset="1" stop-color="#fbefdf" stop-opacity=".28"/></linearGradient>' +
    '<linearGradient id="dtMesoBand" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#f4f7f1" stop-opacity="0"/><stop offset="1" stop-color="#eef3ea" stop-opacity=".55"/></linearGradient>' +
    species.map(s => '<clipPath id="dtclip-'+s.id+'"><circle cx="17" cy="'+(CARD_H/2)+'" r="12.5"/></clipPath>').join('') +
    '</defs>';
  bg += '<rect class="dt-band-meso" x="0" y="'+bandTop+'" width="'+KPG_X+'" height="'+(bandBot-bandTop)+'" rx="14" fill="url(#dtMesoBand)"/>';
  bg += '<rect class="dt-band-modern" x="'+KPG_X+'" y="'+bandTop+'" width="'+(VB_W-KPG_X-2)+'" height="'+(bandBot-bandTop)+'" rx="14" fill="url(#dtModernBand)"/>';
  bg += '<line class="dt-kpg" x1="'+KPG_X+'" y1="34" x2="'+KPG_X+'" y2="'+(bandBot-6)+'"/>';
  bg += '<g class="dt-kpg-label" transform="translate('+(KPG_X+10)+',4)"><rect width="168" height="24" rx="12"/>' +
        '<circle class="dt-meteor" cx="15" cy="12" r="4.2"/><path class="dt-meteor-tail" d="M18 9 L27 3 M20 12 L29 8"/>' +
        '<text x="96" y="16.5" text-anchor="middle">6600万年前 · 小行星大灭绝</text></g>';
  
  let lines = "", hl = "";
  edges.forEach(([a,b])=>{
    const A = pos[a], B = pos[b];
    const d = curve(A, B);
    const bird = B.bird ? " bird-branch" : "";
    lines += '<path class="branch'+bird+'" data-child="'+b+'" d="'+d+'" />';
    hl += '<path class="branch-hl'+bird+'" data-child="'+b+'" d="'+d+'" />';
  });

  const cladeMarkup = clades.map(c=>{
    const cls = "clade-node" + (c.bird ? " tip-bird" : "");
    return '<g class="'+cls+'" data-id="'+c.id+'" transform="translate('+c.x+','+c.y+')">'+
      '<circle class="halo" r="11" />'+
      '<circle class="lca-ring" r="13" />'+
      '<circle class="dot" r="5.5" />'+
      '<text text-anchor="'+c.anchor+'" x="'+c.dx+'" y="'+c.dy+'">'+c.label+'</text></g>';
  }).join("");

  const msMarkup = milestones.map(m=>{
    const w = m.text.length * 12 + 16;
    return '<g class="dt-milestone" data-for="'+m.id+'" transform="translate('+m.x+','+(m.cy-10)+')">'+
      '<rect width="'+w+'" height="20" rx="10"/><text x="'+(w/2)+'" y="14" text-anchor="middle">'+m.text+'</text></g>';
  }).join("");

  const spMarkup = species.map(s=>{
    const p = pos[s.id];
    const src = IMGMAP[(DINO_NODES[s.id] && DINO_NODES[s.id].img) || s.id];
    const cls = "sp-node" + (s.bird ? " tip-bird" : "");
    const thumb = src
      ? '<image class="sp-thumb-img" href="'+esc(src)+'" x="4.5" y="'+(CARD_H/2-12.5)+'" width="25" height="25" preserveAspectRatio="xMidYMid slice" clip-path="url(#dtclip-'+s.id+')"/>'
      : '<circle class="sp-thumb-fallback" cx="17" cy="'+(CARD_H/2)+'" r="12.5"/><text class="sp-thumb-letter" x="17" y="'+(CARD_H/2+4)+'" text-anchor="middle">'+s.label[0]+'</text>';
    return '<g class="'+cls+'" data-id="'+s.id+'" transform="translate('+p.x+','+(p.y - CARD_H/2)+')">'+
      '<rect class="card" width="'+CARD_W+'" height="'+CARD_H+'" rx="16" />'+
      thumb +
      '<circle class="thumb-ring" cx="17" cy="'+(CARD_H/2)+'" r="13" />'+
      '<text class="sp-name" x="37" y="'+(CARD_H/2+4.5)+'">'+s.label+'</text>'+
      '<g class="cmp-tag" transform="translate('+(CARD_W-15)+','+(CARD_H/2)+')"><circle r="8.5"/><text y="4" text-anchor="middle"></text></g>'+
      '</g>';
  }).join("");

  const lcaMarkup = '<g class="dt-lca-badge" id="dt-lca-badge" style="display:none"><rect rx="11" height="22"/><text y="15" text-anchor="middle"></text></g>';

  svg.setAttribute("viewBox", "0 0 "+VB_W+" "+VB_H);
  svg.innerHTML = bg + '<g class="dt-branches">' + lines + '</g><g class="dt-hl">' + hl + '</g>' + msMarkup + cladeMarkup + spMarkup + lcaMarkup;

  const scroll = byId("clado-scroll");
  let bar = byId("tree-mode-bar");
  if(!bar){
    bar = document.createElement("div");
    bar.id = "tree-mode-bar";
    bar.className = "tree-mode-bar";
    bar.innerHTML =
      '<div class="tree-mode-switch" role="group" aria-label="演化树互动模式">' +
        '<button type="button" data-tmode="explore" class="on" aria-pressed="true">探索模式</button>' +
        '<button type="button" data-tmode="compare" aria-pressed="false">比比谁更亲</button>' +
      '</div>' +
      '<div class="tree-presets" id="tree-presets" hidden>' +
        '<span class="tree-presets-lbl">一键比一比：</span>' +
        '<button type="button" data-preset="trex|tree_sparrow">霸王龙 vs 树麻雀</button>' +
        '<button type="button" data-preset="trex|triceratops">霸王龙 vs 三角龙</button>' +
      '</div>' +
      '<div class="tree-mode-hint" id="tree-mode-hint">点任意名字，看它从「主龙类」一路走来的血缘路径</div>';
    scroll.parentNode.insertBefore(bar, scroll);
    const crumb = document.createElement("div");
    crumb.id = "tree-crumb"; crumb.className = "tree-crumb";
    crumb.setAttribute("aria-live", "polite");
    scroll.parentNode.insertBefore(crumb, scroll);
    const kin = document.createElement("div");
    kin.id = "tree-kin"; kin.className = "tree-kin"; kin.hidden = true;
    kin.setAttribute("aria-live", "polite");
    crumb.parentNode.insertBefore(kin, scroll);
  }

  const state = {mode:"explore", selected:"trex", picks:[]};
  const nodeEls = {};
  svg.querySelectorAll(".clade-node, .sp-node").forEach(g => nodeEls[g.dataset.id] = g);
  const branchEls = [...svg.querySelectorAll(".branch")];
  const hlEls = {};
  svg.querySelectorAll(".branch-hl").forEach(p => hlEls[p.dataset.child] = p);
  const lcaBadge = svg.querySelector("#dt-lca-badge");

  function clearMarks(){
    Object.values(nodeEls).forEach(g => g.classList.remove("active","on-path","path-a","path-b","cmp-a","cmp-b","is-lca"));
    branchEls.forEach(p => p.classList.remove("dim"));
    Object.values(hlEls).forEach(p => { p.classList.remove("show","hl-a","hl-b","hl-shared"); p.style.animationDelay = ""; });
    svg.querySelectorAll(".cmp-tag text").forEach(t => t.textContent = "");
    svg.querySelectorAll(".dt-milestone").forEach(m => m.classList.remove("lit"));
    lcaBadge.style.display = "none";
    svg.classList.remove("has-focus");
  }
  function lightEdges(ids, cls){
    ids.forEach((id, k) => {
      if(k === 0) return;
      const p = hlEls[id];
      if(!p) return;
      p.classList.add("show");
      if(cls) p.classList.add(cls);
      p.style.animationDelay = (-(k * 0.12)).toFixed(2) + "s";
    });
  }
  function crumbHTML(ids, cls){
    return ids.map((id,i) => (i ? '<span class="tc-sep">→</span>' : '') +
      '<span class="tc-item'+(i===ids.length-1?' last':'')+(cls?' '+cls:'')+'">'+esc(shortName(id))+'</span>').join('');
  }

  function renderExplore(){
    clearMarks();
    const id = state.selected;
    const crumb = byId("tree-crumb"), kin = byId("tree-kin");
    kin.hidden = true;
    if(!id || !pos[id]){
      crumb.innerHTML = '<span class="tc-label">血缘路径</span><span class="tc-tip">点树上的任意名称，看看它从「主龙类」一路演化而来的路径。</span>';
      return;
    }
    const lin = lineageOf(id);
    svg.classList.add("has-focus");
    branchEls.forEach(p => p.classList.add("dim"));
    lightEdges(lin, "hl-a");
    lin.forEach(n => nodeEls[n] && nodeEls[n].classList.add("on-path"));
    nodeEls[id] && nodeEls[id].classList.add("active");
    svg.querySelectorAll('.dt-milestone').forEach(m => { if(lin.includes(m.dataset.for)) m.classList.add("lit"); });
    crumb.innerHTML = '<span class="tc-label">血缘路径</span><span class="tc-path">' + crumbHTML(lin) + '</span>' +
      '<span class="tc-count">共 ' + lin.length + ' 级</span>';
  }

  function lcaOf(a, b){
    const A = lineageOf(a), B = lineageOf(b);
    let i = 0;
    while(i < A.length && i < B.length && A[i] === B[i]) i++;
    return {lca: A[i-1], shared: i, A, B};
  }

  function kinshipText(a, b){
    const {lca, shared} = lcaOf(a, b);
    const na = shortName(a), nb = shortName(b), nl = shortName(lca);
    let extra = "";
    const pair = [a,b].sort().join("|");
    if(pair === "tree_sparrow|trex") extra = "比霸王龙和三角龙还要亲！";
    else if(pair === "trex|triceratops") extra = "所以霸王龙和树麻雀反而更亲！";
    else {
      const ref = lcaOf("trex", "triceratops").shared;
      if(shared > ref) extra = "比霸王龙和三角龙更亲！";
      else if(shared === ref && lca === "dinosauria") extra = "和「霸王龙 vs 三角龙」一样，都是在恐龙总目分的家。";
    }
    return '<b>' + esc(na) + '</b> 和 <b>' + esc(nb) + '</b> 在「<b class="kin-lca">' + esc(nl) + '</b>」才分家（共享 ' + shared + ' 级祖先）' +
      (extra ? '，' + extra : '。');
  }

  function renderCompare(){
    clearMarks();
    const crumb = byId("tree-crumb"), kin = byId("tree-kin");
    crumb.hidden = true; kin.hidden = false;
    const [a, b] = state.picks;
    if(!a){
      kin.className = "tree-kin waiting";
      kin.innerHTML = '<span class="kin-ico">?</span><span>点树上的两种代表物种（右边的标本卡），看看它们在哪里分家。</span>';
      return;
    }
    if(!b){
      kin.className = "tree-kin waiting";
      nodeEls[a].classList.add("cmp-a");
      const t0 = svg.querySelector('.sp-node[data-id="'+a+'"] .cmp-tag text'); if(t0) t0.textContent = "A";
      kin.innerHTML = '<span class="kin-ico a">A</span><span>已选 <b>' + esc(shortName(a)) + '</b>，再点另一种物种吧！</span>';
      return;
    }
    const {lca, shared, A, B} = lcaOf(a, b);
    svg.classList.add("has-focus");
    branchEls.forEach(p => p.classList.add("dim"));
    const sharedIds = A.slice(0, shared);
    lightEdges(sharedIds, "hl-shared");
    lightEdges(A.slice(shared-1), "hl-a");
    lightEdges(B.slice(shared-1), "hl-b");
    A.forEach(n => nodeEls[n] && nodeEls[n].classList.add("path-a"));
    B.forEach(n => nodeEls[n] && nodeEls[n].classList.add("path-b"));
    nodeEls[a].classList.add("cmp-a");
    nodeEls[b].classList.add("cmp-b");
    nodeEls[lca].classList.add("is-lca");
    const ta = svg.querySelector('.sp-node[data-id="'+a+'"] .cmp-tag text'); if(ta) ta.textContent = "A";
    const tb = svg.querySelector('.sp-node[data-id="'+b+'"] .cmp-tag text'); if(tb) tb.textContent = "B";
    const P = pos[lca];
    const txt = "最近共同祖先：" + shortName(lca);
    const w = txt.length * 12.5 + 22;
    const spot = LCA_SPOTS[lca] || [P.x + 16, P.y - 40];
    let bx = spot[0], by = spot[1];
    if(bx + w > VB_W - 4) bx = VB_W - 4 - w;
    lcaBadge.setAttribute("transform", "translate("+bx+","+by+")");
    const r = lcaBadge.querySelector("rect"); r.setAttribute("width", w);
    const t = lcaBadge.querySelector("text"); t.setAttribute("x", w/2); t.textContent = txt;
    lcaBadge.style.display = "";

    kin.className = "tree-kin";
    kin.innerHTML =
      '<div class="kin-pair"><span class="kin-chip a"><i>A</i>' + esc(shortName(a)) + '</span><span class="kin-vs">vs</span><span class="kin-chip b"><i>B</i>' + esc(shortName(b)) + '</span></div>' +
      '<div class="kin-text">' + kinshipText(a, b) + '</div>' +
      '<div class="kin-paths"><div class="kp a"><span class="kp-dot a"></span>' + crumbHTML(A, "ka") + '</div>' +
      '<div class="kp b"><span class="kp-dot b"></span>' + crumbHTML(B, "kb") + '</div></div>';
  }

  function render(){
    const cmp = state.mode === "compare";
    byId("tree-presets").hidden = !cmp;
    byId("tree-crumb").hidden = cmp;
    byId("tree-kin").hidden = !cmp;
    byId("tree-mode-hint").textContent = cmp ? "依次点两种物种，找出它们的最近共同祖先" : "点任意名字，看它从「主龙类」一路走来的血缘路径";
    svg.classList.toggle("compare-mode", cmp);
    if(cmp) renderCompare(); else renderExplore();
  }

  function setMode(m){
    state.mode = m;
    bar.querySelectorAll("button[data-tmode]").forEach(b => {
      const on = b.dataset.tmode === m;
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    });
    render();
  }

  function clearNotDino(){ document.querySelectorAll("#not-dino button").forEach(b => b.classList.remove("on")); }

  function pick(id){
    if(!pos[id]) return;
    if(state.mode === "compare"){
      if(isLeaf(id)){
        if(state.picks.length >= 2) state.picks = [id];
        else if(!state.picks.includes(id)) state.picks.push(id);
      }
    } else {
      state.selected = id;
    }
    render();
  }

  svg.querySelectorAll(".clade-node, .sp-node").forEach(g=>{
    g.setAttribute("tabindex","0");
    g.setAttribute("role","button");
    g.setAttribute("aria-label",DINO_NODES[g.dataset.id].name);
    g.onkeydown=e=>{
      if(e.key==="Enter"||e.key===" "){e.preventDefault();g.dispatchEvent(new Event("click"));}
    };
    g.addEventListener("click", ()=>{
      clearNotDino();
      pick(g.dataset.id);
      showDinoDetail(g.dataset.id); if(innerWidth<=960)byId("dino-detail").scrollIntoView({block:"start"});
    });
  });

  bar.onclick = e => {
    const mb = e.target.closest("button[data-tmode]");
    if(mb){ setMode(mb.dataset.tmode); return; }
    const pb = e.target.closest("button[data-preset]");
    if(pb){
      state.picks = pb.dataset.preset.split("|");
      clearNotDino();
      render();
      showDinoDetail(state.picks[1]);
    }
  };

  svg.__treeClear = () => { if(state.mode === "explore"){ state.selected = null; render(); } };
  svg.__treeState = state;

  render();
}

function showDinoDetail(id){
  const n = DINO_NODES[id];
  if(!n) return;
  const el = document.getElementById("dino-detail");
  el.dataset.node=id;
  const isWarm = n.isBird || n.kind === "neighbor";
  const crumb = (n.path || []).map((p,i)=> (i>0 ? '<span class="sep">›</span>' : '') + '<span>'+p+'</span>').join("");
  const traits = (n.traits || []).map(t=>'<span class="trait'+(isWarm ? ' warn' : '')+'">'+t+'</span>').join("");
  const hasAudio = !!((window.__AUDIO || {})[id]);
  const accentCls = isWarm ? " bird-accent" : "";
  const linkLabel = n.kind === "neighbor" ? "演化辨析：" : "与鸟类/恐龙演化的联系：";

  el.innerHTML =
    imgTag(n.img, n.name) +
    '<div class="detail-crumb">'+crumb+'</div>' +
    '<div class="detail-head">' +
      '<div><h3>'+n.name+'</h3><div class="sc-name">'+n.sc+'</div></div>' +
      (hasAudio ? '<button type="button" class="tts-btn'+accentCls+'" id="dino-tts-btn">听故事</button>' : '') +
    '</div>' +
    (hasAudio ? '<div class="tts-status'+accentCls+'" id="dino-tts-status"><span class="tts-wave"><i></i><i></i><i></i></span>正在播报自然博物馆讲解…</div>' : '') +
    '<div class="fact-grid">' +
      '<div class="fact-box"><div class="k">生存年代</div><div class="v">'+n.era+'</div></div>' +
      '<div class="fact-box"><div class="k">体型参照</div><div class="v">'+n.size+'</div></div>' +
    '</div>' +
    '<div class="traits">'+traits+'</div>' +
    '<p>'+n.desc+'</p>' +
    '<div class="bird-callout"><b>'+linkLabel+'</b>'+n.birdLink+'</div>';

  const btn = document.getElementById("dino-tts-btn");
  if(btn) btn.onclick=()=>Reader.story(id);
  Reader.change("dino");
}

function initDino(){
  const dm = byId("dino-mode");
  if(dm){
    dm.onclick = e => {
      const btn = e.target.closest("button[data-mode]");
      if(!btn) return;
      const m = btn.dataset.mode;
      for(const b of dm.children){
        const on = b === btn;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on);
      }
      byId("dino-tree-wrap").hidden = m !== "tree";
      byId("dino-scale").hidden = m !== "scale";
      byId("dino-fossil").hidden = m !== "fossil";
      if(m === "scale" && byId("dino-scale").__rerender) byId("dino-scale").__rerender();
    };
  }
  if(window.initDinoLab) window.initDinoLab();
  buildCladogram();
  showDinoDetail("trex");
  document.getElementById("not-dino").addEventListener("click", e=>{
    const btn = e.target.closest("button[data-id]");
    if(!btn) return;
    document.querySelectorAll("#not-dino button").forEach(b=>b.classList.toggle("on", b===btn));
    const clado = document.getElementById("clado");
    if(clado.__treeClear) clado.__treeClear();
    showDinoDetail(btn.dataset.id);
  });
}



/* ========== Quiz (Animal, Dinosaur, Senses, Records, Metamorphosis, Food Web, Migration) ========== */
const CHECK_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';

const QUESTIONS = [
  { cat:"dino", img:"tree_sparrow", q:"谁是真正的恐龙？",
    options:["树麻雀","无齿翼龙","蛇颈龙","沧龙"], answer:0,
    why:"鸟类就是现生兽脚类恐龙！翼龙、蛇颈龙和沧龙都是中生代爬行动物，但都不在恐龙这一支里。" },
  { cat:"dino", img:"penguin", q:"企鹅不会飞，它的翅膀主要用来做什么？",
    options:["在海水里划水游泳","在雪地上挖洞","扇风降温","只是摆设，完全不用"], answer:0,
    why:"企鹅的前肢特化成了结实的鳍状翼，在水里像「水下飞翔」一样灵活追鱼。" },
  { cat:"dino", img:"trex", q:"霸王龙跟谁更亲？",
    options:["树麻雀","三角龙","尼罗鳄","无齿翼龙"], answer:0,
    why:"霸王龙和树麻雀同属兽脚类恐龙，共同祖先比「霸王龙与三角龙」的共同祖先晚得多。" },
  { cat:"dino", img:"archaeopteryx", q:"始祖鸟最关键的「过渡」证据是？",
    options:["既有飞羽，又有牙齿和长骨尾","它是最大的飞行动物","它生活在海洋里","它没有翅膀"], answer:0,
    why:"始祖鸟把典型恐龙特征（牙齿、长骨尾、指爪）和鸟类飞羽集于一身，是鸟类起源于恐龙的重要化石证据。" },
  { cat:"dino", img:"chicken", q:"烤鸡的「叉骨」对应恐龙的什么结构？",
    options:["愈合的锁骨","尾巴末端的骨头","下巴的牙齿","大腿骨"], answer:0,
    why:"许多兽脚类恐龙（包括霸王龙和伶盗龙）就有叉骨，它是由左右锁骨愈合而成的。" },
  { cat:"dino", img:"triceratops", q:"鸟臀目的代表是？",
    options:["三角龙与剑龙","霸王龙与伶盗龙","树麻雀与原鸡","马门溪龙与腕龙"], answer:0,
    why:"鸟臀目都是植食恐龙，像三角龙、剑龙、甲龙和副栉龙。有趣的是，真正的鸟类反而来自蜥臀目的兽脚类。" },
  { cat:"dino", img:"pteranodon", q:"翼龙为什么不是恐龙？",
    options:["它是恐龙的近亲，但走了另一条演化分支","它太小了","它只会游泳","它生活在现代"], answer:0,
    why:"翼龙和恐龙同属主龙类，但很早就分开演化。翼龙用超长的第四指撑起皮膜翅膀，不在恐龙分支内。" },

  { cat:"animal", customImg:"./images/storybook/senses-bee-uv.webp", q:"蜜蜂能看到花朵上人眼看不见的「着陆靶心」，靠的是哪种光？",
    options:["紫外线","无线电波","X 射线","微波"], answer:0,
    why:"蜜蜂的复眼能看见紫外线！很多花朵在花瓣上藏着紫外线「蜜导」图案，指引蜜蜂直奔花心采蜜。" },
  { cat:"animal", customImg:"./images/storybook/senses-snake-ir.webp", q:"响尾蛇在伸手不见五指的黑夜里也能锁定小老鼠，靠的是什么超能力？",
    options:["感应体温的红外热成像","超亮的手电筒眼睛","把尾巴当雷达","靠雨水反光"], answer:0,
    why:"响尾蛇脸上的「颊窝」能感应极微小的温度变化，温血小老鼠在它脑海里就像一个发光的小火炉！" },
  { cat:"animal", customImg:"./images/storybook/senses-bat-sonar.webp", q:"蝙蝠在漆黑的洞穴里飞行不撞墙，主要依靠什么？",
    options:["发出超声波并听回声定位","睁大眼睛看夜光","用翅膀摸着墙壁飞","靠闻石头味道"], answer:0,
    why:"蝙蝠发射人耳听不见的超声波，根据声波撞到洞壁或飞蛾弹回的时间差，瞬间画出立体地图。" },
  { cat:"animal", customImg:"./images/storybook/senses-owl-night.webp", q:"猫头鹰的夜视能力为什么比人类强几十倍？",
    options:["超大瞳孔与密集的感光视杆细胞","它的眼睛自己会像灯泡一样发光","它只吃胡萝卜","它的羽毛能放大阳光"], answer:0,
    why:"猫头鹰的超大管状眼球能收集极微弱的星月光，加上视网膜上密集的视杆细胞，夜晚也能看清林地动静。" },
  { cat:"animal", img:"peregrine", q:"地球上运动速度最快的动物是哪一位？",
    options:["高空俯冲的游隼（约 320 km/h）","全力奔跑的猎豹（约 110 km/h）","海洋里的旗鱼（约 100 km/h）","奔跑的非洲鸵鸟（约 70 km/h）"], answer:0,
    why:"猎豹是陆地短跑冠军，但游隼从高空收拢翅膀俯冲时速度高达 320 公里/小时，比高铁还快！" },
  { cat:"animal", customImg:"./images/animals/whale.webp", q:"世界上心跳最慢、体型最庞大的动物是？",
    options:["蓝鲸（深潜时每分钟仅跳约 8 次）","非洲象（每分钟约 30 次）","蜂鸟（每分钟约 1200 次）","大熊猫（每分钟约 70 次）"], answer:0,
    why:"蓝鲸体长可达 30 米，心脏像小轿车一样大，深潜省氧时每分钟只需要跳动 4–8 次！" },
  { cat:"animal", customImg:"./images/animals/hummingbird.webp", q:"下面哪种动物的心跳最快，每分钟可高达 1200 次？",
    options:["吸蜜蜂鸟","非洲象","小老鼠","蓝鲸"], answer:0,
    why:"蜂鸟体型极小、每秒振翅 50 次以上，需要像超跑发动机一样飞速跳动的心脏来供应能量。" },
  { cat:"animal", customImg:"./images/storybook/meta-butterfly.webp", q:"蝴蝶一生要经历哪四个变身阶段？",
    options:["卵 → 毛毛虫（幼虫）→ 蝶蛹 → 蝴蝶","卵 → 小蝴蝶 → 大蝴蝶","毛毛虫 → 卵 → 蝴蝶","蝶蛹 → 卵 → 蝴蝶"], answer:0,
    why:"蝴蝶属于完全变态发育：卵孵出毛毛虫，吃饱后结成蝶蛹安静重组身体，最后破蛹展翅飞翔！" },
  { cat:"animal", customImg:"./images/storybook/meta-frog.webp", q:"小蝌蚪变成青蛙的过程中，哪两条腿先长出来？",
    options:["先长后腿，再长前腿，最后尾巴消失","先长前腿，再长后腿","四条腿同时长出来","尾巴越长越长"], answer:0,
    why:"小蝌蚪先长出两条后腿，再长出前腿，同时肺部发育、尾巴慢慢被身体吸收，最后跳上岸变成绿青蛙。" },
  { cat:"eco", customImg:"./images/storybook/camo-arctic-hare.webp", q:"北极兔冬天换上一身纯白厚毛，最主要的作用是什么？",
    options:["保暖并且融入雪地躲避天敌","为了让太阳晒黑自己","为了在雪地里更容易被老鹰看见","为了游得更快"], answer:0,
    why:"雪白的冬毛既能抵御北极严寒，又像一件天然隐身衣，帮北极兔在雪地里躲开北极狐和猛禽。" },
  { cat:"eco", customImg:"./images/animals/coral.webp", q:"在海洋食物网里，如果「浮游藻类」突然大量减少，会发生什么？",
    options:["磷虾、沙丁鱼、海豹和虎鲸都会接连断粮","只有虎鲸受影响","沙丁鱼会变得越来越多","海洋完全不受影响"], answer:0,
    why:"浮游藻类是海洋食物网的「生产者」基础，没有它，整条食物链从磷虾到顶级捕食者都会发生连锁反应。" },
  { cat:"eco", customImg:"./images/storybook/migration-world-map.webp", q:"哪种鸟类每年在北极和南极之间往返约 7 万公里，是地球迁徙冠军？",
    options:["北极燕鸥","树麻雀","帝企鹅","非洲鸵鸟"], answer:0,
    why:"北极燕鸥每年追逐地球的两个夏天，往返南北极约 7 万公里，一生飞行的距离相当于往返月球三次！" },
  { cat:"eco", customImg:"./images/storybook/migration-world-map.webp", q:"东非塞伦盖蒂上百万头角马每年成群大迁徙，最主要是为了追寻什么？",
    options:["雨季到来后新长出的鲜嫩青草","寻找火山泡温泉","去海边抓沙丁鱼","躲避下雪"], answer:0,
    why:"角马能闻到几十公里外刚下过雨的青草气息，全年追随雨季在东非大草原画出一个壮观的生命大循环。" }
];

const BADGES=[
  {need:5, name:"好奇观察员", desc:"答对 5 题"},
  {need:12, name:"动物小专家", desc:"答对 12 题"},
  {need:18, name:"自然博物博士", desc:"答对 18 题"}
];

let quizFilter="all", quizIdx=0, score=0, answered=new Map();

function newRound(){
  score=0; answered=new Map(); quizIdx=0; renderQuiz();
}
function feedback(q){
  return answered.get(q.i)===q.answer ? "答对啦！"+q.why : "再想一想。正确答案是「"+q.options[q.answer]+"」。"+q.why;
}
function filteredQuiz(){
  return QUESTIONS.map((q,i)=>({...q,i})).filter(q=>quizFilter==="all"||q.cat===quizFilter);
}
function renderBadges(){
  byId("badges").innerHTML=BADGES.map(b=>{
    const ok=score>=b.need;
    return '<div class="badge'+(ok?' earned':'')+'"><div class="ico">'+(ok?CHECK_SVG:'·')+'</div><div><b>'+b.name+'</b><br/>'+b.desc+'</div></div>';
  }).join("");
}
function renderQuiz(){
  const list=filteredQuiz();
  if(!list.length) return;
  if(quizIdx>=list.length) quizIdx=0;
  const q=list[quizIdx], chosen=answered.get(q.i);
  const imgHtml = q.customImg
    ? '<div class="q-img"><img src="'+q.customImg+'" alt="" /></div>'
    : (q.img && IMG[q.img] ? '<div class="q-img">'+imgOnly(q.img,"")+'</div>' : '');
  const optsHtml=q.options.map((opt,oi)=>{
    let cls="opt";
    if(chosen!==undefined){
      if(oi===q.answer) cls+=" correct";
      else if(oi===chosen) cls+=" wrong";
    }
    return '<div class="opt-row"><button type="button" class="'+cls+'" data-oi="'+oi+'"'+(chosen!==undefined?' disabled':'')+'><span>'+("ABCD"[oi])+'</span>'+opt+'</button>' +
      '<button type="button" class="listen-part" aria-label="听第'+(oi+1)+'项" data-listen="'+oi+'">'+Reader.speaker+'</button></div>';
  }).join("");
  byId("quiz-body").innerHTML=
    '<div class="q-meta">第 '+(quizIdx+1)+' / '+list.length+' 题</div>'+
    imgHtml+
    '<div class="q-text">'+q.q+'</div>'+
    '<div class="opts">'+optsHtml+'</div>'+
    '<div id="explain" class="'+(chosen===undefined?'':chosen===q.answer?'ok':'no')+'">'+(chosen===undefined?'':feedback(q))+'</div>'+
    '<div class="q-nav"><button type="button" id="q-prev"'+(quizIdx===0?' disabled':'')+'>上一题</button><button type="button" id="q-next"'+(quizIdx===list.length-1?' disabled':'')+'>下一题</button></div>';

  byId("score-num").textContent=String(score);
  byId("score-total").textContent=String(QUESTIONS.length);
  byId("progress").textContent="已答 "+answered.size+" / "+QUESTIONS.length+" 题";
  const hasWrong=[...answered.entries()].some(([idx,ans])=>ans!==QUESTIONS[idx].answer);
  byId("review").hidden=!hasWrong;

  byId("quiz-body").querySelectorAll(".listen-part").forEach(btn=>{
    btn.onclick=()=>Reader.option(btn.previousElementSibling, q.options[Number(btn.dataset.listen)]);
  });
  byId("quiz-body").querySelectorAll(".opt").forEach(btn=>{
    btn.onclick=()=>{
      if(answered.has(q.i)) return;
      const oi=Number(btn.dataset.oi);
      answered.set(q.i,oi);
      if(oi===q.answer) score++;
      renderQuiz();
      Reader.change("quiz","answer");
    };
  });
  byId("q-prev").onclick=()=>{quizIdx--; renderQuiz();};
  byId("q-next").onclick=()=>{quizIdx++; renderQuiz();};
  renderBadges();
  Reader.change("quiz");
}

function initQuiz(){
  byId("quiz-filters").addEventListener("click", e=>{
    const btn=e.target.closest("button[data-f]"); if(!btn) return;
    document.querySelectorAll("#quiz-filters button").forEach(b=>b.classList.toggle("on", b===btn));
    quizFilter=btn.dataset.f; quizIdx=0; renderQuiz();
  });
  byId("restart").onclick=newRound;
  byId("review").onclick=()=>{
    const start=filteredQuiz()[quizIdx].i;
    for(let skip=1;skip<=QUESTIONS.length;skip++){
      const i=(start+skip)%QUESTIONS.length;
      if(answered.has(i)&&answered.get(i)!==QUESTIONS[i].answer){
        quizFilter="all";
        document.querySelectorAll("#quiz-filters button").forEach(b=>b.classList.toggle("on",b.dataset.f==="all"));
        quizIdx=i;
        renderQuiz();
        byId("quiz-body").scrollIntoView({block:"nearest"});
        break;
      }
    }
  };
  newRound();
}

/* ========== Tabs ========== */
function initTabs(){
  const tabs=[...document.querySelectorAll('.tab')];
  const panels=[...document.querySelectorAll('.panel')];
  tabs.forEach(tab=>{
    tab.onclick=()=>{
      const target=tab.getAttribute("aria-controls");
      tabs.forEach(t=>t.setAttribute("aria-selected", t===tab));
      panels.forEach(p=>p.classList.toggle("active", p.id===target));
      Reader.change(target.slice(6), "tab");
    };
  });
}

/* ========== Reader (Audio-only, gentle toast fallback) ========== */
const Reader=(()=>{
  const icons={
    play:'<path d="M5 4l15 8-15 8z"/>',
    pause:'<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
    resume:'<path d="M5 4l15 8-15 8z"/>'
  };
  const audio=new Audio();
  let state="idle", queue=[], index=0, generation=0, active=null, auto=false, slow=false, ready=false, playedAny=false;

  function panel(){ return document.querySelector(".panel.active")?.id.slice(6) || "kingdom"; }
  function line(sel, text, src){
    const el=typeof sel==="string" ? document.querySelector(sel) : sel;
    const t=(text !== undefined ? text : el?.textContent || "").trim();
    return { el, text:t, src:src||"" };
  }

  // 收集某个区域里当前可见的讲解按钮（.p1-speak-btn[data-audio]），按页面顺序生成朗读队列
  function sectionClips(root){
    if(!root || root.hidden) return [];
    return [...root.querySelectorAll(".p1-speak-btn[data-audio]")]
      .filter(btn=>btn.getClientRects().length>0)
      .map(btn=>({ el: btn.closest(".fc-actions,.tl-actions,.sense-foot,.mig-foot,.meta-audio,.sf-top") || btn.parentElement || btn,
                   text: (btn.dataset.fallback || btn.textContent || btn.dataset.audio).trim() || btn.dataset.audio,
                   src: "./audio/" + btn.dataset.audio + ".m4a" }));
  }

  function script(reason){
    const tab=panel(), items=[];
    if(tab==="kingdom"){
      if(!byId("life-timeline").hidden){
        // 38亿年生命长河：当前时代 + 页面下方的大灭绝、活化石讲解
        items.push(...sectionClips(byId("life-timeline")));
        return items.filter(x=>x.text);
      }
      if(!byId("compare-picker").hidden){
        const note=document.querySelector(".compare-note");
        if(note) items.push(line(note));
        return items;
      }
      const id=byId("exhibit").dataset.species, sp=SPECIES[id];
      if(!sp) return items;
      items.push(line(".field h2", sp.name+"。"), line(".field h3", sp.question), line(".field p", sp.note));
      items.push(line("#ladder", sp.name+"的分类，从大到小依次是，"+sp.taxa.join("，")+"。"));
    }else if(tab==="dino"){
      if(!byId("dino-scale").hidden){
        // 恐龙身高尺：当前选中的各物种讲解
        items.push(...sectionClips(byId("dino-scale")));
      }else if(!byId("dino-fossil").hidden){
        // 考古挖化石：只有化石已鉴定（或从图鉴点开已发现标本）时页面才给出讲解按钮；
        // 盲盒未挖开时，卡片上的「听讲解」播放与页面引导文字一致、不透露化石身份的提示音
        items.push(...sectionClips(byId("dino-fossil")));
      }else if(!byId("dino-tree-wrap").hidden){
        const id=byId("dino-detail").dataset.node, n=DINO_NODES[id];
        if(n){
          if(reason==="tab") items.push(line(".clado-wrap .section-sub"));
          items.push(line(".detail h3",n.name+"。"), line(".fact-grid","生存年代，"+n.era+"。体型，"+n.size+"。"),
            line(".traits",n.traits.join("，")+"。"), line(".detail p",n.desc), line(".bird-callout",n.birdLink));
        }
      }
    }else if(tab==="super" || tab==="eco"){
      // 超能力实验室 / 生态与伪装：朗读当前子模式里正在展示的讲解按钮所对应的配音
      items.push(...sectionClips(byId("panel-"+tab)));
      const camo=byId("eco-camo");
      if(tab==="eco" && camo && !camo.hidden && !items.length){
        // 伪装捉迷藏：还没找到目标时卡片上没有讲解按钮，仍朗读当前关卡的伪装秘诀
        const pills=[...document.querySelectorAll("#camo-levels .p1-pill")];
        const i=Math.max(0, pills.findIndex(b=>b.classList.contains("on")));
        const lv=(window.LIFE_P1?.CAMO_LEVELS || [])[i];
        if(lv?.audio) items.push({ el: camo.querySelector(".fossil-card") || camo, text: lv.target + "。" + lv.fact, src: "./audio/" + lv.audio + ".m4a" });
      }
    }else if(tab==="quiz"){
      const q=filteredQuiz()[quizIdx], selected=answered.get(q.i);
      if(reason!=="answer"){
        items.push(line(".q-text",q.q));
        document.querySelectorAll(".opt").forEach((el,i)=>{
          items.push(line(el,"第"+"一二三四"[i]+"项。"), line(el,q.options[i]+"。"));
        });
      }
      if(selected!==undefined){
        if(selected===q.answer) items.push(line("#explain","答对啦！"));
        else items.push(line(".opt.wrong","你选的是，"), line(".opt.wrong",q.options[selected]+"。"), line("#explain","再想一想。正确答案是，"), line(".opt.correct",q.options[q.answer]+"。"));
        items.push(line("#explain",q.why));
      }
    }
    return items.filter(x=>x.text);
  }

  function paint(error=""){
    const playing=state==="playing", paused=state==="paused";
    const toggle=byId("read-toggle");
    toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(icons[playing?"pause":paused?"resume":"play"])+'</svg>'+(playing?"暂停":paused?"继续":"听一听");
    const message=byId("read-message");
    message.classList.toggle("error",!!error);
    message.textContent=error||(paused?"已暂停":playing?"正在朗读":auto?"切换内容会自动读":"点喇叭，听故事");
    const storyBtn=byId("dino-tts-btn"), telling=playing&&!!queue[index]?.src;
    if(storyBtn){
      storyBtn.textContent=telling?"停止故事":"听故事";
      byId("dino-tts-status").classList.toggle("show",telling);
    }
    byId("read-auto").setAttribute("aria-pressed",auto);
    byId("read-auto").querySelector("span").textContent=auto?"自动读：开":"自动读：关";
    byId("read-rate").setAttribute("aria-pressed",slow);
    byId("read-rate").querySelector("span").textContent=slow?"正常速度":"慢一点";
  }

  function stop(error=""){
    generation++;
    audio.onended=audio.onerror=null;
    audio.pause();
    active?.classList.remove("reading");
    active=null; state="idle"; queue=[]; index=0;
    paint(error);
  }

  function play(manual){
    if(index>=queue.length){
      const hadAny = playedAny;
      stop();
      if(manual && !hadAny && window.LIFE_P1?.audio?.toast){
        window.LIFE_P1.audio.toast("语音加载失败，请稍后重试");
      }
      return;
    }
    const token=++generation, item=queue[index];
    active?.classList.remove("reading");
    active=item.el; active?.classList.add("reading");
    state="playing"; paint();
    const next=()=>{if(token===generation){index++; play(manual)}};
    const src=item.src || (typeof VOICE_TRACKS!=="undefined" ? VOICE_TRACKS[item.text] : "");
    if(!src){
      next();
      return;
    }
    playedAny=true;
    audio.src=src;
    audio.playbackRate=slow ? 0.8 : 1;
    audio.onended=next;
    audio.onerror=()=>{ if(token===generation){ audio.onerror=audio.onended=null; next(); } };
    audio.play().catch(e=>{ if(e && e.name!=="AbortError") next(); });
  }

  function start(parts, manual=false){
    if(window.LIFE_P1) window.LIFE_P1.audio.stop();
    stop();
    playedAny=false;
    queue=parts||[];
    if(!queue.length){
      if(manual && window.LIFE_P1?.audio?.toast) window.LIFE_P1.audio.toast("语音加载失败，请稍后重试");
      return;
    }
    play(manual);
  }
  window.__lifeReaderStop = () => stop();

  function pause(){
    if(state!=="playing") return;
    state="paused";
    audio.pause();
    paint();
  }

  function change(tab, reason){
    if(!ready || tab!==panel()) return;
    stop();
    const parts=script(reason);
    const groups=new Map();
    for(const item of parts){
      if(!item.el || item.el.closest("button,nav") || item.el.id==="dino-detail") continue;
      if(!groups.has(item.el)) groups.set(item.el,[]);
      groups.get(item.el).push(item);
    }
    groups.forEach((group,el)=>{
      el.classList.add("readable");
      el.onclick=e=>{ if(!e.target.closest("button") && !window.getSelection()?.toString()){ e.stopPropagation(); start(group, true); } };
    });
    if(auto) start(parts, false);
  }

  function init(){
    ready=true;
    byId("read-toggle").onclick=()=>{
      if(state==="playing") return pause();
      if(state==="paused"){
        state="playing"; paint();
        audio.play().catch(()=>play(true));
      } else {
        auto=true;
        start(script(), true);
      }
    };
    byId("read-again").onclick=()=>start(script(), true);
    byId("read-rate").onclick=()=>{
      slow=!slow; paint();
      if(state!=="idle") audio.playbackRate=slow ? 0.8 : 1;
    };
    byId("read-auto").onclick=()=>{
      auto=!auto;
      if(auto) start(script(), false); else stop();
    };
    document.addEventListener("visibilitychange",()=>{if(document.hidden) pause()});
    window.addEventListener("pagehide",()=>stop());
    change(panel());
  }

  function story(id){
    if(queue[index]?.src) return stop();
    start([line(".detail h3", DINO_NODES[id].tts, window.__AUDIO[id])], true);
  }

  return {
    init, change, story, read:start,
    speaker:'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons.play+'</svg>',
    option:(el,text)=>start([line(el, text+"。")], true)
  };
})();

function initSuperModes(){
  const sm = byId("super-mode");
  if(!sm) return;
  sm.onclick = e => {
    const btn = e.target.closest("button[data-mode]");
    if(!btn) return;
    const m = btn.dataset.mode;
    for(const b of sm.children){
      const on = b === btn;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    }
    byId("super-senses").hidden = m !== "senses";
    byId("super-records").hidden = m !== "records";
    byId("super-meta").hidden = m !== "metamorphosis";
  };
}

function initEcoModes(){
  const em = byId("eco-mode");
  if(!em) return;
  em.onclick = e => {
    const btn = e.target.closest("button[data-mode]");
    if(!btn) return;
    const m = btn.dataset.mode;
    for(const b of em.children){
      const on = b === btn;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    }
    byId("eco-camo").hidden = m !== "camo";
    byId("eco-foodweb").hidden = m !== "foodweb";
    byId("eco-migration").hidden = m !== "migration";
  };
}

initTabs();
initKingdom();
initDino();
initSuperModes();
initEcoModes();
initQuiz();
if(window.initTimeline) window.initTimeline();
if(window.initDinoLab) window.initDinoLab();
if(window.initSuperLab) window.initSuperLab();
if(window.initEcoLab) window.initEcoLab();
Reader.init();

window.planet={
  voiceLabel(){
    const text=byId("read-toggle").textContent;
    return text.includes("暂停")?"停一下":text.includes("继续")?"继续听":"听一听";
  },
  read(){ byId("read-toggle").click(); return true; },
  stop(){
    if(window.LIFE_P1) window.LIFE_P1.audio.stop();
    const toggle=byId("read-toggle");
    if(toggle.textContent.includes("暂停")) toggle.click();
  },
  state(){
    const page=document.querySelector(".panel.active").id.slice(6);
    const tab=byId("tab-"+page);
    const single=byId("compare-picker").hidden;
    const item=page==="kingdom"?(single?document.querySelector(".field h2")?.textContent:"比较亲缘"):
      page==="dino"?document.querySelector(".detail h3")?.textContent:"";
    return {
      page,
      title:item||tab.textContent,
      species:byId("exhibit").dataset.species,
      node:byId("dino-detail").dataset.node,
      pair:single?null:[byId("cmp-a").value, byId("cmp-b").value],
      y:scrollY
    };
  },
  open(s){
    const page = s.page === "life" ? "kingdom" : s.page;
    byId("tab-"+page)?.click();
    if(page==="dino" && DINO_NODES[s.node]){
      const node=[...document.querySelectorAll("#clado [data-id],#not-dino button")].find(el=>el.dataset.id===s.node);
      node?.dispatchEvent(new MouseEvent("click",{bubbles:true}));
    }
    if(page==="kingdom"){
      const chip=[...document.querySelectorAll(".sp-chip")].find(el=>el.dataset.id===s.species);
      chip?.click();
      if(s.pair){
        byId("compare-now")?.click();
        byId("cmp-b").value=s.pair[1];
        byId("cmp-b").onchange();
      }
    }
    requestAnimationFrame(()=>scrollTo(0, s.y||0));
  }
};
