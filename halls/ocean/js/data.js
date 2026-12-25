// 海洋馆统一文案与语音数据源（页面展示文字与豆包 3.0 语音 100% 逐字一致）
(function () {
  const ZONES = [
    {
      id: "sunlight",
      name: "阳光带",
      range: "0 – 200 米",
      min: 0,
      max: 200,
      color: "#5bd6f0",
      textColor: "#0a3b48",
      light: "阳光充足，海水清澈明亮",
      temp: "15°C – 28°C",
      audioKey: "dive-zone-sunlight",
      summary: "这里是海洋最温暖明亮的阳光带，太阳光能照进海水里，大多数我们熟悉的海洋动植物都住在这里。",
      items: [
        {
          id: "coral",
          name: "珊瑚礁",
          tag: "海底彩虹花园",
          depth: "约 15 米",
          audioKey: "dive-item-coral",
          text: "珊瑚礁是无数小小珊瑚虫用几百年慢慢搭出来的海底城堡，虽然只占海洋很小一块地方，却养活了四分之一的海洋鱼类。"
        },
        {
          id: "whale",
          name: "座头鲸",
          tag: "会唱歌的海洋巨人",
          depth: "约 80 米",
          audioKey: "dive-item-whale",
          text: "座头鲸有两只像大翅膀一样的长胸鳍，喜欢跃出水面拍打浪花，还会唱出悠长动听的鲸鱼之歌，声音能传到几十公里外。"
        }
      ]
    },
    {
      id: "twilight",
      name: "暮光带",
      range: "200 – 1000 米",
      min: 200,
      max: 1000,
      color: "#298cc4",
      textColor: "#ffffff",
      light: "微弱蓝光，像傍晚的天空",
      temp: "4°C – 15°C",
      audioKey: "dive-zone-twilight",
      summary: "潜到暮光带，阳光变得很微弱，海水像傍晚一样蓝蓝暗暗的，很多小鱼长出了大眼睛和会发光的小灯笼。",
      items: [
        {
          id: "squid",
          name: "大王乌贼",
          tag: "深海十腕巨兽",
          depth: "约 600 米",
          audioKey: "dive-item-squid",
          text: "大王乌贼的眼睛有足球那么大，能在昏暗的海水里看清敌人。它有十条长长的腕足，遇到危险时会喷出墨汁逃跑。"
        },
        {
          id: "lanternfish",
          name: "灯笼鱼",
          tag: "会发光的银色小鱼",
          depth: "约 450 米",
          audioKey: "dive-item-lanternfish",
          text: "灯笼鱼的肚子下面排着一串会发蓝光的小亮点，能和上方微弱的阳光融为一体，让下面的捕食者看不见它的影子。"
        }
      ]
    },
    {
      id: "midnight",
      name: "午夜带",
      range: "1000 – 4000 米",
      min: 1000,
      max: 4000,
      color: "#184e87",
      textColor: "#ffffff",
      light: "漆黑一片，只有生物荧光",
      temp: "1°C – 4°C",
      audioKey: "dive-zone-midnight",
      summary: "来到午夜带，太阳光已经完全照不到了，周围漆黑又冰冷。这里的居民大多自带荧光小灯，用来找朋友或引诱食物。",
      items: [
        {
          id: "anglerfish",
          name: "深海鮟鱇鱼",
          tag: "头顶小灯笼的钓鱼高手",
          depth: "约 1800 米",
          audioKey: "dive-item-anglerfish",
          text: "深海鮟鱇鱼头顶伸出一根会发光的小钓竿，其实是发光细菌住在里面。好奇的小鱼游过来凑热闹，就会变成它的晚餐。"
        },
        {
          id: "spermwhale",
          name: "抹香鲸",
          tag: "憋气潜水冠军",
          depth: "约 2200 米",
          audioKey: "dive-item-spermwhale",
          text: "抹香鲸是海洋里的深潜冠军，吸满一口气能潜到两千米以下的漆黑深海里，靠发出咔嗒声的回声来寻找美味的大乌贼。"
        }
      ]
    },
    {
      id: "abyss",
      name: "深渊带",
      range: "4000 – 6000 米",
      min: 4000,
      max: 6000,
      color: "#102d59",
      textColor: "#ffffff",
      light: "永恒黑暗，水压巨大",
      temp: "0°C – 3°C",
      audioKey: "dive-zone-abyss",
      summary: "深渊带接近宽广的海底平原，水压像几百头大象压在身上一样大，但神奇的是，这里依然有温柔又顽强的生命。",
      items: [
        {
          id: "dumbo",
          name: "小飞象章鱼",
          tag: "扇动大耳朵的可爱章鱼",
          depth: "约 4500 米",
          audioKey: "dive-item-dumbo",
          text: "小飞象章鱼头顶长着一对圆圆的鳍，游起来像小飞象扇动大耳朵一样可爱。它软绵绵的身体不怕高压，慢悠悠地在海底飘行。"
        },
        {
          id: "vent",
          name: "海底热泉",
          tag: "漆黑海底的温暖烟囱",
          depth: "约 5200 米",
          audioKey: "dive-item-vent",
          text: "海底热泉会喷出滚烫的矿物质黑烟，虽然没有一点阳光，但神奇的细菌靠矿物质制造营养，养活了成群的巨型管虫和白盲虾。"
        }
      ]
    },
    {
      id: "trench",
      name: "海沟带",
      range: "6000 – 11000 米",
      min: 6000,
      max: 11000,
      color: "#091733",
      textColor: "#ffffff",
      light: "地球最深处的神秘幽谷",
      temp: "1°C – 2°C",
      audioKey: "dive-zone-trench",
      summary: "恭喜你抵达一万一千米深的马里亚纳海沟！这里是地球海洋的最深处，水压超过一千个大气压，只有最厉害的深海探索者才能到达。",
      items: [
        {
          id: "snailfish",
          name: "马里亚纳狮子鱼",
          tag: "最深海的透明小精灵",
          depth: "约 8100 米",
          audioKey: "dive-item-snailfish",
          text: "马里亚纳狮子鱼浑身粉嫩半透明，身体软软的、骨头很轻巧，体内含有抗压小分子，是目前人类在最深海底发现的鱼类。"
        },
        {
          id: "challenger",
          name: "挑战者深渊",
          tag: "地球海洋最低谷",
          depth: "约 10909 米",
          audioKey: "dive-item-challenger",
          text: "挑战者深渊位于马里亚纳海沟最深处，深度接近一万一千米，就算把世界最高的珠穆朗玛峰整座放进去，山顶也会被海水完全淹没。"
        }
      ]
    }
  ];

  const TIDE_INFO = {
    intro: {
      audioKey: "tide-intro",
      text: "海面每天都会有规律地涨高又退落，这就是潮汐。拖动月亮绕着地球转一圈，看看月球引力怎么把海水拉成鼓鼓的椭圆形吧！"
    },
    high: {
      audioKey: "tide-high",
      title: "为什么地球两侧同时涨潮？",
      text: "对着月亮的一面，海水被月球引力拉向月亮，鼓起来形成涨潮；背对月亮的另一面，因为地球和月球一起旋转产生的离心力，海水也会向外鼓起，同时出现涨潮！"
    },
    low: {
      audioKey: "tide-low",
      title: "退潮去哪儿了？",
      text: "海水总量并没有变少，只是被拉到了对着月亮和背对月亮的两侧。所以垂直方向的另外两侧海水变浅，就出现了退潮，沙滩和礁石就露出来啦！"
    },
    angles: [
      { deg: 0, label: "右侧满月位", desc: "月亮在右侧：地球左右两侧海水鼓起涨潮，上下两侧海水变浅退潮。" },
      { deg: 90, label: "上方弦月位", desc: "月亮转到上方：地球上下两侧海水鼓起涨潮，左右两侧海水变浅退潮。" },
      { deg: 180, label: "左侧新月位", desc: "月亮转到左侧：地球左右两侧再次涨潮，上下两侧退潮。" },
      { deg: 270, label: "下方弦月位", desc: "月亮转到下方：地球上下两侧再次涨潮，左右两侧退潮。" }
    ]
  };

  const CURRENTS = [
    {
      id: "warm",
      name: "暖流",
      badge: "从赤道流向高纬度",
      color: "#ff7a59",
      audioKey: "tide-current-warm",
      title: "暖流：海洋里的超级大暖气",
      text: "暖流从炎热的赤道出发，把暖洋洋的海水一路送到寒冷的地方，让经过的沿海城市冬天更暖和、雨水更充足。"
    },
    {
      id: "cold",
      name: "寒流",
      badge: "从高纬度流向低纬度",
      color: "#2b90d9",
      audioKey: "tide-current-cold",
      title: "寒流：海洋里的清凉空调",
      text: "寒流从凉爽的两极附近流向赤道，给路过的海岸带来阵阵凉风，还能把海底丰富的营养物质翻上来，吸引成群的鱼儿。"
    },
    {
      id: "mix",
      name: "暖寒交汇",
      badge: "鱼群最爱的大食堂",
      color: "#8f65e8",
      audioKey: "tide-current-mix",
      title: "暖寒交汇：世界著名大渔场",
      text: "当暖流和寒流在海上相遇，海水上下翻腾，把海底的营养全搅了上来。浮游生物长得飞快，引来数不清的鱼群，形成丰收的大渔场！"
    }
  ];

  const SYMBIOSIS = [
    {
      id: "clownfish",
      name: "小丑鱼和海葵",
      role: "互相保护的好室友",
      audioKey: "reef-sym-clownfish",
      text: "海葵的触手带有毒刺，能帮小丑鱼赶走大鱼；小丑鱼身上有神奇的保护黏液不怕刺，还会帮海葵打扫卫生、赶走偷吃海葵的坏鱼。"
    },
    {
      id: "shrimp",
      name: "清洁虾和大鱼",
      role: "海底理发美容店",
      audioKey: "reef-sym-shrimp",
      text: "清洁虾在珊瑚旁开了一家美容店，大鱼会乖乖排起队张开大嘴，让清洁虾帮忙吃掉身上的寄生虫和残渣，大鱼变清爽，清洁虾也吃饱啦。"
    },
    {
      id: "hermit",
      name: "寄居蟹和海葵",
      role: "移动的防身小卫士",
      audioKey: "reef-sym-hermit",
      text: "寄居蟹喜欢把海葵背在自己的贝壳屋顶上。海葵用带刺的触手保护寄居蟹不被章鱼吃掉，而寄居蟹则带着海葵到处旅行找美食。"
    },
    {
      id: "coral_algae",
      name: "珊瑚虫和虫黄藻",
      role: "色彩缤纷的能量搭档",
      audioKey: "reef-sym-coral-algae",
      text: "珊瑚虫本身是透明的，漂亮的五颜六色来自住在它身体里的虫黄藻。虫黄藻晒太阳制造养分喂给珊瑚虫，珊瑚虫则为虫黄藻提供安全的家。"
    }
  ];

  const REEF_GAME = {
    introKey: "reef-game-intro",
    introText: "哎呀，珊瑚礁飘来了六件人类丢弃的垃圾！快把垃圾拖进回收篮，或者点一下垃圾再点回收篮，帮珊瑚恢复生机吧！",
    cleanKey: "reef-game-clean",
    cleanText: "太棒啦！你捡起了一件海洋垃圾，海水变清澈了一点，小鱼更开心了！",
    doneKey: "reef-game-done",
    doneText: "哇，六件垃圾全部清理干净啦！阳光重新照进珊瑚礁，五颜六色的小鱼都游回来谢谢你，你是真正的海洋小卫士！"
  };

  const TRASH_ITEMS = [
    { id: "bottle", name: "塑料瓶", x: 8, y: 14 },
    { id: "bag", name: "塑料袋", x: 34, y: 10 },
    { id: "can", name: "易拉罐", x: 60, y: 14 },
    { id: "net", name: "旧渔网", x: 14, y: 52 },
    { id: "foam", name: "泡沫盒", x: 40, y: 48 },
    { id: "straw", name: "塑料吸管", x: 80, y: 12 }
  ];

  const QUIZ = {
    introKey: "quiz-intro",
    introText: "欢迎来到海洋小博士闯关！一共有八道趣味海洋题，听完题目选出你觉得最对的答案吧！",
    doneKey: "quiz-done",
    doneText: "恭喜你完成了全部八道海洋挑战题！你对深海世界、潮汐变化和保护珊瑚都了解得清清楚楚，棒极了！",
    questions: [
      {
        id: "q1",
        stem: "海洋里阳光最充足、大多数珊瑚和鱼儿居住的是哪一层？",
        options: ["阳光带", "午夜带", "海沟带"],
        answer: 0,
        explain: "0 到 200 米深的阳光带能照进充足的太阳光，海水温暖明亮，住着最多的海洋生物。"
      },
      {
        id: "q2",
        stem: "深海鮟鱇鱼头顶的小灯笼是用来做什么的？",
        options: ["给潜水艇照路", "吸引好奇的小鱼游过来", "用来在晚上看书"],
        answer: 1,
        explain: "漆黑的午夜带里几乎没有光，鮟鱇鱼晃动头顶发光的小钓竿，吸引好奇的小鱼游近变成晚餐。"
      },
      {
        id: "q3",
        stem: "地球上最深的海沟叫做什么名字？",
        options: ["珊瑚大海沟", "马里亚纳海沟", "鲸鱼大海沟"],
        answer: 1,
        explain: "马里亚纳海沟最深的挑战者深渊接近一万一千米深，比珠穆朗玛峰的高度还要深呢。"
      },
      {
        id: "q4",
        stem: "海面每天有规律地涨潮和退潮，主要是什么引力引起的？",
        options: ["大风的吹力", "月球的引力", "鱼群游动的推力"],
        answer: 1,
        explain: "月球绕着地球转，它的引力把地球表面的海水拉鼓起来，就形成了有规律的涨潮和退潮。"
      },
      {
        id: "q5",
        stem: "当暖流和寒流在海洋里相遇交汇时，常常会形成什么？",
        options: ["干涸的大沙漠", "鱼群丰富的大渔场", "静止不动的大冰块"],
        answer: 1,
        explain: "暖流和寒流相遇会让海水上下翻腾，把海底营养带到上层，浮游生物和鱼群特别多。"
      },
      {
        id: "q6",
        stem: "为什么小丑鱼可以安心住在带毒刺的海葵触手里？",
        options: ["海葵看不见小丑鱼", "小丑鱼身上有保护黏液不怕刺", "小丑鱼穿了厚厚的铁盔甲"],
        answer: 1,
        explain: "小丑鱼体表的特殊黏液能保护它不被海葵蜇伤，它们互相帮忙，是海底最好的共生伙伴。"
      },
      {
        id: "q7",
        stem: "珊瑚礁五颜六色的漂亮色彩，主要是谁带来的？",
        options: ["住在珊瑚虫体内的虫黄藻", "海底喷出的彩色油漆", "小鱼吐出来的彩色泡泡"],
        answer: 0,
        explain: "珊瑚虫其实是透明的，住在它体内的虫黄藻不仅给它带来美丽颜色，还通过光合作用为它提供营养。"
      },
      {
        id: "q8",
        stem: "去海边玩耍时，怎样做才是保护海洋的好习惯？",
        options: ["把塑料瓶埋进沙滩里", "把自己的垃圾全部带走分类回收", "把漂浮的塑料袋踢进海里"],
        answer: 1,
        explain: "塑料垃圾进入海洋会伤害海龟、小鱼和珊瑚，把垃圾带走并分类回收，就能守护蔚蓝大海。"
      }
    ]
  };

  function allAudioClips() {
    const clips = [];
    const seen = new Set();
    function add(id, text) {
      if (seen.has(id)) return;
      seen.add(id);
      clips.push({ id, text });
    }
    for (const z of ZONES) {
      add(z.audioKey, z.summary);
      for (const it of z.items) {
        add(it.audioKey, it.name + "。" + it.text);
      }
    }
    add(TIDE_INFO.intro.audioKey, TIDE_INFO.intro.text);
    add(TIDE_INFO.high.audioKey, TIDE_INFO.high.text);
    add(TIDE_INFO.low.audioKey, TIDE_INFO.low.text);
    for (const c of CURRENTS) {
      add(c.audioKey, c.title + "。" + c.text);
    }
    for (const s of SYMBIOSIS) {
      add(s.audioKey, s.name + "。" + s.text);
    }
    add(REEF_GAME.introKey, REEF_GAME.introText);
    add(REEF_GAME.cleanKey, REEF_GAME.cleanText);
    add(REEF_GAME.doneKey, REEF_GAME.doneText);
    add(QUIZ.introKey, QUIZ.introText);
    add(QUIZ.doneKey, QUIZ.doneText);
    for (const q of QUIZ.questions) {
      add("quiz-" + q.id + "-stem", q.stem);
      q.options.forEach((opt, i) => {
        add("quiz-" + q.id + "-opt-" + i, opt);
      });
      add("quiz-" + q.id + "-right", "答对啦！" + q.explain);
      add("quiz-" + q.id + "-wrong", "差一点点：" + q.explain);
    }
    return clips;
  }

  const OCEAN_DATA = { ZONES, TIDE_INFO, CURRENTS, SYMBIOSIS, REEF_GAME, TRASH_ITEMS, QUIZ, allAudioClips };
  if (typeof window !== "undefined") window.OCEAN_DATA = OCEAN_DATA;
  if (typeof module !== "undefined" && module.exports) module.exports = OCEAN_DATA;
})();
