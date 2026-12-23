window.PHYSICS_DATA = {
  planets: [
    { id: 'earth',   name: '地球', g: 9.8,  label: '9.8 m/s²',  skyTop: '#dbeeff', skyBot: '#f4f9ff', ground: '#8cc084', groundLine: '#5c9354', tip: '地球重力是我们最熟悉的拉力，投篮弧线刚刚好！' },
    { id: 'moon',    name: '月球', g: 1.6,  label: '1.6 m/s²',  skyTop: '#1d2b44', skyBot: '#334663', ground: '#b6bec9', groundLine: '#8792a3', dark: true, tip: '月球重力只有地球的六分之一，轻轻一推就能划出超高弧线！' },
    { id: 'mars',    name: '火星', g: 3.7,  label: '3.7 m/s²',  skyTop: '#f8dfd0', skyBot: '#fdf1e8', ground: '#c97b5d', groundLine: '#9d563c', tip: '火星重力大约是地球的三分之一多，球飞得比地球更远！' },
    { id: 'jupiter', name: '木星', g: 24.8, label: '24.8 m/s²', skyTop: '#f3e3cd', skyBot: '#fbf2e6', ground: '#c99764', groundLine: '#9c6e41', tip: '木星重力是地球的 2.5 倍，球沉甸甸的，要用力往上抛！' },
    { id: 'space',   name: '太空', g: 0,    label: '失重 0',    skyTop: '#0e1b33', skyBot: '#1b2e52', ground: '#30476e', groundLine: '#4a6799', dark: true, tip: '太空舱里几乎没有重力，松手后物体会轻轻漂在空中！' }
  ],

  intros: {
    gravity: {
      drop: {
        title: '看不见的拉手——重力',
        audio: 'gravity',
        lead: '星球像一只看不见的大手，把所有东西都往地面拉，这就是重力。不同星球的拉力不一样，而且空气也会托住轻飘飘的物体！',
        facts: [
          '<strong>星球越重，拉力越强：</strong>月球只有地球的 1/6，木星却是地球的 2.5 倍。',
          '<strong>空气阻力让羽毛变慢：</strong>平时羽毛落得慢，是因为空气在下面托着它。',
          '<strong>打开「真空舱」试试：</strong>抽走空气后，沉沉的铁球和轻轻的羽毛会精准同时落地！'
        ]
      },
      hoop: {
        title: '不同星球的抛物线',
        audio: 'gravity-hoop',
        lead: '投出去的篮球一边往前飞，一边被重力往下拉，所以会画出一道弯弯的抛物线。换个星球试试，手感完全不一样！',
        facts: [
          '<strong>月球慢动作：</strong>拉力很小，轻轻一拉就能飞出高高慢悠悠的彩虹弧线。',
          '<strong>木星大力士：</strong>拉力超大，球很快被拽下来，要把角度抬高、拉得更满！',
          '<strong>虚线是起点方向：</strong>按住篮球往后拉，松手就能把球投向篮筐。'
        ]
      }
    },
    magnet: {
      bench: {
        title: '隔空牵手的魔力——磁力',
        audio: 'magnet',
        lead: '磁铁不用碰到物体，就能隔空把铁制品吸过来。拖动条形磁铁靠近桌面上的物品，看看哪些会被吸住、小磁针会怎么转！',
        facts: [
          '<strong>N 极与 S 极：</strong>每块磁铁都有北极（红 N）和南极（蓝 S），缺一不可。',
          '<strong>同极相斥、异极相吸：</strong>把大磁铁靠近小磁铁，相同颜色会推开，不同颜色会啪地吸住。',
          '<strong>只吸铁、镍、钴：</strong>回形针、铁钉、小钢珠会被吸住，木头、塑料和铜钥匙纹丝不动。'
        ]
      },
      maze: {
        title: '隔板吸珠大闯关',
        audio: 'magnet-maze',
        lead: '磁力可以穿过木板和玻璃！拖动磁铁，隔着桌面吸住小钢珠，带它绕过木头障碍物，顺利碰到闪亮的星星。',
        facts: [
          '<strong>磁力能穿墙：</strong>木头和玻璃挡不住磁力，但能挡住小钢珠。',
          '<strong>贴近一点更有力：</strong>磁铁离钢珠越近，吸力越强；太远就会松脱哦。',
          '<strong>慢一点转弯：</strong>在拐角处顺着通道慢慢拉，钢珠就会乖乖跟着走！'
        ]
      }
    },
    optics: {
      beam: {
        title: '跑得最快的彩虹——光学',
        audio: 'optics',
        lead: '光在空气里总是笔直往前跑。遇到镜子会反弹，穿过三棱镜会变出七色彩虹，穿过凸透镜会聚成明亮的一点！',
        facts: [
          '<strong>镜面反射：</strong>光碰到平面镜，会像小皮球一样按相同的角度弹开。',
          '<strong>三棱镜色散：</strong>白光其实藏着红橙黄绿青蓝紫七种颜色，三棱镜能把它们拆开！',
          '<strong>凸透镜聚光：</strong>中间厚、两边薄的凸透镜，能把平行光束汇聚到焦点上。'
        ]
      },
      rgb: {
        title: '光的三原色叠叠乐',
        audio: 'optics-rgb',
        lead: '彩色屏幕和舞台灯光，全靠红、绿、蓝三种光调出来！把三束光拖到一起叠一叠，看看会变出什么新颜色？',
        facts: [
          '<strong>红光 + 绿光 = 黄光：</strong>和画画颜料不一样，灯光越叠越亮！',
          '<strong>红 + 蓝 = 品红，绿 + 蓝 = 青：</strong>两两重叠就能变出明亮的二次色。',
          '<strong>三色全合 = 纯白光：</strong>红、绿、蓝三束光叠在中心，就合成了亮晶晶的白光！'
        ]
      }
    }
  },

  mazeLevels: [
    {
      name: '第 1 关 · 初试吸力',
      start: { x: 0.14, y: 0.5 },
      goal:  { x: 0.86, y: 0.5 },
      walls: [
        { x: 0.42, y: 0.12, w: 0.05, h: 0.34 },
        { x: 0.42, y: 0.64, w: 0.05, h: 0.24 }
      ]
    },
    {
      name: '第 2 关 · 绕过木桥',
      start: { x: 0.13, y: 0.22 },
      goal:  { x: 0.86, y: 0.78 },
      walls: [
        { x: 0.34, y: 0.06, w: 0.05, h: 0.62 },
        { x: 0.62, y: 0.32, w: 0.05, h: 0.62 }
      ]
    },
    {
      name: '第 3 关 · 之字走廊',
      start: { x: 0.12, y: 0.80 },
      goal:  { x: 0.88, y: 0.20 },
      walls: [
        { x: 0.28, y: 0.28, w: 0.05, h: 0.66 },
        { x: 0.50, y: 0.06, w: 0.05, h: 0.64 },
        { x: 0.72, y: 0.30, w: 0.05, h: 0.64 }
      ]
    },
    {
      name: '第 4 关 · 旋风迷宫',
      start: { x: 0.12, y: 0.50 },
      goal:  { x: 0.55, y: 0.50 },
      walls: [
        { x: 0.26, y: 0.16, w: 0.04, h: 0.68 },
        { x: 0.26, y: 0.16, w: 0.56, h: 0.05 },
        { x: 0.78, y: 0.16, w: 0.04, h: 0.68 },
        { x: 0.42, y: 0.79, w: 0.40, h: 0.05 },
        { x: 0.42, y: 0.34, w: 0.04, h: 0.48 },
        { x: 0.42, y: 0.34, w: 0.24, h: 0.05 }
      ]
    }
  ],

  opticsLevels: [
    {
      id: 'l1', name: '1. 镜子反射',
      hint: '转动或移动平面镜，把光束反射到宝石灯上！',
      sources: [{ x: 0.10, y: 0.52, angle: 0, color: '#fff4c2', white: false }],
      targets: [{ x: 0.58, y: 0.18, r: 22, need: 'any', label: '宝石灯' }],
      blocks: [],
      elements: [
        { type: 'mirror', x: 0.58, y: 0.52, angle: -22, len: 110 }
      ]
    },
    {
      id: 'l2', name: '2. 双镜接力',
      hint: '用两面镜子接力反射，绕过中间挡板点亮宝石！',
      sources: [{ x: 0.09, y: 0.74, angle: 0, color: '#fff4c2', white: false }],
      targets: [{ x: 0.88, y: 0.24, r: 22, need: 'any', label: '宝石灯' }],
      blocks: [{ x: 0.46, y: 0.34, w: 0.05, h: 0.56 }],
      elements: [
        { type: 'mirror', x: 0.34, y: 0.74, angle: -52, len: 105 },
        { type: 'mirror', x: 0.34, y: 0.24, angle: -30, len: 105 }
      ]
    },
    {
      id: 'l3', name: '3. 三棱镜彩虹',
      hint: '把三棱镜放到白光里，调好角度让彩虹照亮彩虹宝石！',
      sources: [{ x: 0.09, y: 0.46, angle: 0, color: '#ffffff', white: true }],
      targets: [{ x: 0.72, y: 0.82, r: 28, need: 'rainbow', label: '彩虹宝石' }],
      blocks: [],
      elements: [
        { type: 'prism', x: 0.42, y: 0.34, angle: 6, size: 78 }
      ]
    },
    {
      id: 'l4', name: '4. 凸透镜聚光',
      hint: '把凸透镜移到三道平行光束中间，汇聚光束点亮焦点宝石！',
      sources: [
        { x: 0.09, y: 0.34, angle: 0, color: '#ffe58f', white: false },
        { x: 0.09, y: 0.50, angle: 0, color: '#ffe58f', white: false },
        { x: 0.09, y: 0.66, angle: 0, color: '#ffe58f', white: false }
      ],
      targets: [{ x: 0.74, y: 0.50, r: 20, need: 'focus', label: '焦点宝石' }],
      blocks: [],
      elements: [
        { type: 'lens', x: 0.40, y: 0.26, angle: 0, len: 150, focal: 185 }
      ]
    },
    {
      id: 'free', name: '自由实验',
      sandbox: true,
      hint: '自由添加、拖动和旋转平面镜、三棱镜和凸透镜，玩转光束！',
      sources: [{ x: 0.09, y: 0.50, angle: 0, color: '#ffffff', white: true }],
      targets: [],
      blocks: [],
      elements: [
        { type: 'prism', x: 0.40, y: 0.50, angle: 0, size: 76 },
        { type: 'mirror', x: 0.74, y: 0.62, angle: -55, len: 110 }
      ]
    }
  ],

  quizzes: [
    {
      id: 'q1', cat: 'gravity', catName: '重力',
      q: '在抽走空气的真空舱里，把大铁球和轻羽毛从同样高度同时松手，谁先落地？',
      options: ['大铁球先落地', '铁球和羽毛同时落地'],
      answer: 1,
      explain: '答对啦！没有空气阻力托着羽毛时，重力让所有物体以相同的加速度下落，所以它们会同时落地！'
    },
    {
      id: 'q2', cat: 'gravity', catName: '重力',
      q: '在下面哪个星球上，小朋友向上跳一下能跳得最高？',
      options: ['月球（重力只有地球的 1/6）', '木星（重力是地球的 2.5 倍）'],
      answer: 0,
      explain: '月球质量小、重力弱，向上跳时向下的拉力小得多，所以能轻轻松松跳得很高！'
    },
    {
      id: 'q3', cat: 'gravity', catName: '重力',
      q: '宇航员在太空站里松开手里的苹果，苹果会怎么样？',
      options: ['立刻啪地砸到地板上', '轻轻漂浮在空中'],
      answer: 1,
      explain: '太空站处于微重力（失重）状态，松手后苹果不会往下掉，而是会轻轻漂在空中。'
    },
    {
      id: 'q4', cat: 'magnet', catName: '磁力',
      q: '把两块磁铁的 N 极（北极）和 N 极慢慢凑近，会发生什么？',
      options: ['互相推开（同极相斥）', '啪地吸在一起（同极相吸）'],
      answer: 0,
      explain: '磁铁的规律是「同极相斥、异极相吸」，两个 N 极凑近会互相推开！'
    },
    {
      id: 'q5', cat: 'magnet', catName: '磁力',
      q: '下面哪一样东西，会被磁铁牢牢吸住？',
      options: ['小木块和铜钥匙', '回形针和小钢珠'],
      answer: 1,
      explain: '磁铁只吸引铁、镍、钴等铁磁性材料，所以回形针和小钢珠会被吸住，木头和铜不会。'
    },
    {
      id: 'q6', cat: 'magnet', catName: '磁力',
      q: '隔着一块薄薄的木板，磁铁还能吸动木板另一边的小钢珠吗？',
      options: ['可以，磁力能穿过木板和玻璃', '不行，只要隔着东西磁力就消失了'],
      answer: 0,
      explain: '磁力可以轻松穿过空气、木板、纸张和玻璃，所以我们可以隔板玩磁力迷宫！'
    },
    {
      id: 'q7', cat: 'optics', catName: '光学',
      q: '一束太阳白光穿过玻璃三棱镜后，会发生什么奇妙的变化？',
      options: ['分成红橙黄绿青蓝紫七色彩虹', '光被玻璃全部吃掉变黑了'],
      answer: 0,
      explain: '白光由七种颜色的光混合而成，不同颜色在玻璃里弯折的角度不同，所以会被三棱镜拆成彩虹！'
    },
    {
      id: 'q8', cat: 'optics', catName: '光学',
      q: '在暗房里，把红光、绿光和蓝光三束手电筒光叠在同一个地方，会变成什么光？',
      options: ['变成黑乎乎的光', '合成明亮的纯白光'],
      answer: 1,
      explain: '红、绿、蓝是光的三原色，灯光叠加越叠越亮，三束光合在一起就是纯白光！'
    },
    {
      id: 'q9', cat: 'optics', catName: '光学',
      q: '用放大镜（凸透镜）正对着平行的太阳光，光线穿过后会怎么样？',
      options: ['汇聚到一个很亮的点（焦点）', '全部原路弹回天空'],
      answer: 0,
      explain: '凸透镜中间厚、边缘薄，能把平行的光线向中间弯折并汇聚到一个焦点上！'
    }
  ]
};
