
(function () {
  'use strict';

  /* ============================================================
   * 数据：118 种元素
   * 格式：原子序数 | 符号 | 中文名 | 拼音 | 英文名 | 质量数(四舍五入) | 类别 | 小知识
   * 中子数 = 质量数 - 质子数（按最常见的原子估算，教小孩用）
   * ============================================================ */
  var RAW = [
    '1|H|氢|qīng|Hydrogen|1|nonmetal|太阳和星星发光发热，靠的就是氢。宇宙里最多的元素就是它。',
    '2|He|氦|hài|Helium|4|noble|气球里装满氦气，就会自己飞上天。',
    '3|Li|锂|lǐ|Lithium|7|metal|手机和电动车的电池里，都有锂的身影。',
    '4|Be|铍|pí|Beryllium|9|metal|又轻又结实，还能让 X 光透过去。',
    '5|B|硼|péng|Boron|11|half|玻璃、洗洁精和黏土里，常常能找到硼。',
    '6|C|碳|tàn|Carbon|12|nonmetal|铅笔芯、钻石，还有你的身体里，都有碳。',
    '7|N|氮|dàn|Nitrogen|14|nonmetal|空气里最多的气体就是氮气，大约占五分之四。',
    '8|O|氧|yǎng|Oxygen|16|nonmetal|我们呼吸离不开氧气，空气里大约五分之一是它。',
    '9|F|氟|fú|Fluorine|19|nonmetal|牙膏里的防蛀小卫士，就是含氟的化合物。',
    '10|Ne|氖|nǎi|Neon|20|noble|五颜六色的霓虹灯里，闪着氖气的红光。',
    '11|Na|钠|nà|Sodium|23|metal|食盐里有钠，它遇到水会“发脾气”。',
    '12|Mg|镁|měi|Magnesium|24|metal|烟花里耀眼的白色火花，是镁在燃烧。',
    '13|Al|铝|lǚ|Aluminium|27|metal|易拉罐、自行车和飞机外壳，都爱用铝。',
    '14|Si|硅|guī|Silicon|28|half|沙子里的主角，电脑芯片也离不开它。',
    '15|P|磷|lín|Phosphorus|31|nonmetal|火柴头一擦就着，靠的就是磷。',
    '16|S|硫|liú|Sulfur|32|nonmetal|火山口附近黄色的粉末，常常是硫。',
    '17|Cl|氯|lǜ|Chlorine|35|nonmetal|食盐里有氯，它还能帮自来水杀菌消毒。',
    '18|Ar|氩|yà|Argon|40|noble|灯泡里充上氩气，灯丝就不容易烧坏。',
    '19|K|钾|jiǎ|Potassium|39|metal|香蕉里有钾，我们的身体也离不开它。',
    '20|Ca|钙|gài|Calcium|40|metal|骨头和牙齿的建筑材料，就是钙。',
    '21|Sc|钪|kàng|Scandium|45|metal|又轻又结实的金属，用来做自行车架。',
    '22|Ti|钛|tài|Titanium|48|metal|又轻又结实，还能做人造骨头和关节。',
    '23|V|钒|fán|Vanadium|51|metal|在钢里加一点钒，钢就变得更结实。',
    '24|Cr|铬|gè|Chromium|52|metal|不锈钢亮闪闪、不生锈，多亏了铬。',
    '25|Mn|锰|měng|Manganese|55|metal|干电池里少不了锰。',
    '26|Fe|铁|tiě|Iron|56|metal|磁铁吸得住它，我们的血液里也有铁。',
    '27|Co|钴|gǔ|Cobalt|59|metal|蓝色的玻璃和充电电池里，都有钴。',
    '28|Ni|镍|niè|Nickel|59|metal|硬币和充电电池里，常常能找到镍。',
    '29|Cu|铜|tóng|Copper|64|metal|红红的铜，是电线里最常用的金属。',
    '30|Zn|锌|xīn|Zinc|65|metal|在铁外面镀一层锌，铁就不容易生锈。',
    '31|Ga|镓|jiā|Gallium|70|metal|放在手心里，它会被体温慢慢融化。',
    '32|Ge|锗|zhě|Germanium|73|half|世界上最早的晶体管，就是用锗做的。',
    '33|As|砷|shēn|Arsenic|75|half|砷有毒，古代的人还用它做过颜料。',
    '34|Se|硒|xī|Selenium|79|nonmetal|老式复印机里，硒能帮它“记住”图像。',
    '35|Br|溴|xiù|Bromine|80|nonmetal|常温下，溴是红棕色的液体，还会冒烟。',
    '36|Kr|氪|kè|Krypton|84|noble|照相机的闪光灯里，曾经用过氪气。',
    '37|Rb|铷|rú|Rubidium|85|metal|精准的原子钟里，有铷在滴答滴答。',
    '38|Sr|锶|sī|Strontium|88|metal|烟花里鲜艳的红色，是锶的功劳。',
    '39|Y|钇|yǐ|Yttrium|89|metal|它能让灯泡和屏幕发出更漂亮的光。',
    '40|Zr|锆|gào|Zirconium|91|metal|很耐高温，可以做成锋利的陶瓷刀。',
    '41|Nb|铌|ní|Niobium|93|metal|超导磁铁里，有铌的身影。',
    '42|Mo|钼|mù|Molybdenum|96|metal|钼很耐高温，钢材里加一点就更结实。',
    '43|Tc|锝|dé|Technetium|98|metal|医院检查身体的时候，会用到锝。',
    '44|Ru|钌|liǎo|Ruthenium|101|metal|在电路里加一点钌，会更耐磨、更耐用。',
    '45|Rh|铑|lǎo|Rhodium|103|metal|汽车尾气净化器里，有铑在工作。',
    '46|Pd|钯|bǎ|Palladium|106|metal|钯很会“吃”氢气，能吸收比自己大很多倍的氢气。',
    '47|Ag|银|yín|Silver|108|metal|银是最会导电的金属，还能做成漂亮的银饰。',
    '48|Cd|镉|gé|Cadmium|112|metal|镉有毒，老式充电电池里曾经用过它。',
    '49|In|铟|yīn|Indium|115|metal|触摸屏上那层看不见的薄膜，就是铟做的。',
    '50|Sn|锡|xī|Tin|119|metal|焊锡和包巧克力的锡纸里，都有锡。',
    '51|Sb|锑|tī|Antimony|122|half|衣服和玩具里的阻燃剂，常常用到锑。',
    '52|Te|碲|dì|Tellurium|128|half|太阳能电池板里，有碲在帮忙发电。',
    '53|I|碘|diǎn|Iodine|127|nonmetal|碘酒能帮伤口消毒，食盐里也会加一点碘。',
    '54|Xe|氙|xiān|Xenon|131|noble|汽车大灯里充上氙气，亮得像小太阳。',
    '55|Cs|铯|sè|Caesium|133|metal|世界上最准的钟，就是用铯做的。',
    '56|Ba|钡|bèi|Barium|137|metal|做胃部 X 光检查时，会喝一种含钡的“白药水”。',
    '57|La|镧|lán|Lanthanum|139|metal|照相机镜头的高级玻璃里，有镧。',
    '58|Ce|铈|shì|Cerium|140|metal|打火石一擦就冒火花，里面就有铈。',
    '59|Pr|镨|pǔ|Praseodymium|141|metal|它能把玻璃染成漂亮的黄绿色。',
    '60|Nd|钕|nǚ|Neodymium|144|metal|钕磁铁是磁铁里的“大力士”。',
    '61|Pm|钷|pǒ|Promethium|145|metal|会发光的夜光涂料里，曾经用过钷。',
    '62|Sm|钐|shān|Samarium|150|metal|能做出很耐高温的强磁铁。',
    '63|Eu|铕|yǒu|Europium|152|metal|钞票上会发光的防伪标记，常常用到铕。',
    '64|Gd|钆|gá|Gadolinium|157|metal|做核磁共振检查时，会用到含钆的药剂。',
    '65|Tb|铽|tè|Terbium|159|metal|老式显像管屏幕上的绿光，来自铽。',
    '66|Dy|镝|dī|Dysprosium|163|metal|电动汽车的电机里，有镝做的强磁铁。',
    '67|Ho|钬|huǒ|Holmium|165|metal|医生做手术用的激光刀里，有钬。',
    '68|Er|铒|ěr|Erbium|167|metal|网络光纤里的小放大器，用到铒。',
    '69|Tm|铥|diū|Thulium|169|metal|很稀少的稀土元素，X 光机里能用到它。',
    '70|Yb|镱|yì|Ytterbium|173|metal|精确的原子钟里，也有镱。',
    '71|Lu|镥|lǔ|Lutetium|175|metal|炼石油的时候，镥能当催化剂。',
    '72|Hf|铪|hā|Hafnium|178|metal|核反应堆里的控制棒，用铪来做。',
    '73|Ta|钽|tǎn|Tantalum|181|metal|手机里小小的电容器，要用到钽。',
    '74|W|钨|wū|Tungsten|184|metal|灯泡里的灯丝就是钨，它特别耐高温。',
    '75|Re|铼|lái|Rhenium|186|metal|喷气发动机的叶片里，加了一点铼。',
    '76|Os|锇|é|Osmium|190|metal|锇是密度最大的金属之一，小小一块就很重。',
    '77|Ir|铱|yī|Iridium|192|metal|恐龙消失那层土里，藏着铱的秘密。',
    '78|Pt|铂|bó|Platinum|195|metal|铂就是白金，能做首饰，也能净化尾气。',
    '79|Au|金|jīn|Gold|197|metal|金光闪闪的黄金，永远不生锈。',
    '80|Hg|汞|gǒng|Mercury|201|metal|汞就是水银，常温下是亮晶晶的液体。',
    '81|Tl|铊|tā|Thallium|204|metal|铊有毒，以前被用来做老鼠药。',
    '82|Pb|铅|qiān|Lead|207|metal|铅又重又软，还能挡住 X 光。',
    '83|Bi|铋|bì|Bismuth|209|metal|铋的晶体会闪着彩虹光，胃药里也有它。',
    '84|Po|钋|pō|Polonium|209|half|居里夫人发现的元素，名字来自她的祖国波兰。',
    '85|At|砹|ài|Astatine|210|nonmetal|砹是地球上最稀少的天然元素之一。',
    '86|Rn|氡|dōng|Radon|222|noble|氡是有放射性的气体，有时会藏在地下室里。',
    '87|Fr|钫|fāng|Francium|223|metal|钫是最不稳定的天然元素，一出现就消失。',
    '88|Ra|镭|léi|Radium|226|metal|居里夫人发现的镭，会在黑暗里发出微光。',
    '89|Ac|锕|ā|Actinium|227|metal|锕会发出淡淡的蓝光。',
    '90|Th|钍|tǔ|Thorium|232|metal|钍也许是未来核电站的燃料。',
    '91|Pa|镤|pú|Protactinium|231|metal|很少见的放射性元素，藏在铀矿里。',
    '92|U|铀|yóu|Uranium|238|metal|核电站发电，用的燃料就是铀。',
    '93|Np|镎|ná|Neptunium|237|metal|镎是人类造出来的第一个人造元素。',
    '94|Pu|钚|bù|Plutonium|244|metal|太空探测器上的电池，用到钚。',
    '95|Am|镅|méi|Americium|243|metal|家里的烟雾报警器里，藏着一点点镅。',
    '96|Cm|锔|jú|Curium|247|metal|为了纪念居里夫妇，科学家把它叫做锔。',
    '97|Bk|锫|péi|Berkelium|247|metal|名字来自美国的伯克利城。',
    '98|Cf|锎|kāi|Californium|251|metal|锎能放出中子，像有点石成金的本领。',
    '99|Es|锿|āi|Einsteinium|252|metal|名字来自大科学家爱因斯坦。',
    '100|Fm|镄|fèi|Fermium|257|metal|名字来自物理学家费米。',
    '101|Md|钔|mén|Mendelevium|258|metal|名字来自元素周期表的创造者门捷列夫。',
    '102|No|锘|nuò|Nobelium|259|metal|名字来自诺贝尔奖的创立者诺贝尔。',
    '103|Lr|铹|láo|Lawrencium|266|metal|名字来自回旋加速器的发明者劳伦斯。',
    '104|Rf|𬬻|lú|Rutherfordium|267|artificial|科学家在实验室里造出来的人造元素，名字来自卢瑟福。',
    '105|Db|𬭊|dù|Dubnium|268|artificial|实验室造出来的人造元素，名字来自俄罗斯的杜布纳。',
    '106|Sg|𬭳|xǐ|Seaborgium|269|artificial|实验室造出来的人造元素，名字来自西博格。',
    '107|Bh|𬭛|bō|Bohrium|270|artificial|实验室造出来的人造元素，名字来自物理学家玻尔。',
    '108|Hs|𬭶|hēi|Hassium|269|artificial|实验室造出来的人造元素，名字来自德国的黑森州。',
    '109|Mt|鿏|mài|Meitnerium|278|artificial|实验室造出来的人造元素，名字来自物理学家迈特纳。',
    '110|Ds|𫟼|dá|Darmstadtium|281|artificial|实验室造出来的人造元素，名字来自德国的达姆施塔特。',
    '111|Rg|𬬭|lún|Roentgenium|282|artificial|实验室造出来的人造元素，名字来自伦琴。',
    '112|Cn|鿔|gē|Copernicium|285|artificial|实验室造出来的人造元素，名字来自哥白尼。',
    '113|Nh|鿭|nǐ|Nihonium|286|artificial|实验室造出来的人造元素，名字来自日本。',
    '114|Fl|𫓧|fū|Flerovium|289|artificial|实验室造出来的人造元素，名字来自弗廖罗夫。',
    '115|Mc|镆|mò|Moscovium|290|artificial|实验室造出来的人造元素，名字来自莫斯科。',
    '116|Lv|𫟷|lì|Livermorium|293|artificial|实验室造出来的人造元素，名字来自利弗莫尔。',
    '117|Ts|鿬|tián|Tennessine|294|artificial|实验室造出来的人造元素，名字来自美国的田纳西州。',
    '118|Og|鿫|ào|Oganesson|294|artificial|实验室造出来的人造元素，名字来自物理学家奥加涅相。'
  ];

  var ELEMENTS = RAW.map(function (line) {
    var p = line.split('|');
    var z = +p[0], mass = +p[5];
    return { z: z, sym: p[1], name: p[2], py: p[3], en: p[4], mass: mass, cat: p[6], fact: p[7], neutrons: mass - z };
  });

  var CATS = {
    metal:      { name: '金属' },
    half:       { name: '半金属' },
    nonmetal:   { name: '非金属' },
    noble:      { name: '稀有气体' },
    artificial: { name: '人造元素' }
  };

  /* 元素实物照片：320x240 JPEG，取自维基百科各元素条目的主图（Wikimedia Commons）。
     100 号及以后的元素一次只能造出几个原子，没有实物照片，弹窗里显示说明卡。 */
  var ELEM_PHOTO = (window.__ATOM_ASSETS && window.__ATOM_ASSETS.photos) || {};
  var PHOTO_CAP = {
    1: '放电管里发光的氢气', 2: '放电管里发光的氦气', 7: '放电管里发光的氮气', 8: '液态氧',
    10: '放电管里发光的氖气', 18: '放电管里发光的氩气', 36: '放电管里发光的氪气', 54: '放电管里发光的氙气',
    61: '硝酸钷溶液（钷的化合物）', 86: '装着氡气的小玻璃管', 87: '激光抓住的约 20 万个钫原子',
    96: '博物馆展柜里的锔样品', 99: '发出蓝光的锿'
  };

  /* ============================================================
   * 小工具
   * ============================================================ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var SVGNS = 'http://www.w3.org/2000/svg';
  function se(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function clearNode(n) { while (n.firstChild) n.removeChild(n.firstChild); }

  /* 声音：小提示音 */
  var actx = null;
  function tone(freqs, dur) {
    dur = dur || 0.12;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      var t = actx.currentTime;
      freqs.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        var s = t + i * dur;
        g.gain.setValueAtTime(0.0001, s);
        g.gain.exponentialRampToValueAtTime(0.16, s + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, s + dur * 0.95);
        o.connect(g); g.connect(actx.destination);
        o.start(s); o.stop(s + dur);
      });
    } catch (e) {}
  }

  /* ============================================================
   * 原子模型：电子层 + 原子核
   * ============================================================ */
  var C = 280; // 视图中心 (viewBox 560x560)

  /* 按构造原理（Madelung 顺序）把电子填进各电子层，返回每层电子数，如 [2,8,6] */
  var ORBITALS = [
    [1, 's'], [2, 's'], [2, 'p'], [3, 's'], [3, 'p'], [4, 's'], [3, 'd'], [4, 'p'],
    [5, 's'], [4, 'd'], [5, 'p'], [6, 's'], [4, 'f'], [5, 'd'], [6, 'p'],
    [7, 's'], [5, 'f'], [6, 'd'], [7, 'p']
  ];
  var CAP = { s: 2, p: 6, d: 10, f: 14 };
  /* 少数元素不按“构造原理”填电子，这里按真实排布给出各层电子数 */
  var SHELL_EX = {
    24: [2, 8, 13, 1],        // Cr
    29: [2, 8, 18, 1],        // Cu
    41: [2, 8, 18, 12, 1],    // Nb
    42: [2, 8, 18, 13, 1],    // Mo
    44: [2, 8, 18, 15, 1],    // Ru
    45: [2, 8, 18, 16, 1],    // Rh
    46: [2, 8, 18, 18],       // Pd
    47: [2, 8, 18, 18, 1],    // Ag
    57: [2, 8, 18, 18, 9, 2], // La
    58: [2, 8, 18, 19, 9, 2], // Ce
    64: [2, 8, 18, 25, 9, 2], // Gd
    78: [2, 8, 18, 32, 17, 1],// Pt
    79: [2, 8, 18, 32, 18, 1],// Au
    89: [2, 8, 18, 32, 18, 9, 2], // Ac
    90: [2, 8, 18, 32, 18, 10, 2],// Th
    91: [2, 8, 18, 32, 20, 9, 2], // Pa
    92: [2, 8, 18, 32, 21, 9, 2], // U
    93: [2, 8, 18, 32, 22, 9, 2], // Np
    96: [2, 8, 18, 32, 25, 9, 2], // Cm
    103: [2, 8, 18, 32, 32, 8, 3] // Lr
  };
  function shellsFor(e) {
    if (SHELL_EX[e]) return SHELL_EX[e].slice();
    var cnt = [0, 0, 0, 0, 0, 0, 0, 0, 0]; // 下标 1..8 对应第 n 层
    var left = e;
    for (var i = 0; i < ORBITALS.length && left > 0; i++) {
      var n = ORBITALS[i][0], o = ORBITALS[i][1];
      var take = Math.min(CAP[o], left);
      cnt[n] += take; left -= take;
    }
    if (left > 0) cnt[7] += left;
    var out = [];
    for (var k = 1; k <= 8; k++) if (cnt[k] > 0) out.push(cnt[k]);
    return out;
  }

  /* 电子层半径：层数少时铺得开，层数多时挤得下 */
  function shellRadii(k) {
    if (k <= 1) return [106];
    var step = Math.min(46, (260 - 104) / (k - 1));
    var out = [];
    for (var i = 0; i < k; i++) out.push(Math.round(104 + i * step));
    return out;
  }

  function renderAtom(svg, p, n, e) {
    clearNode(svg);
    var shells = shellsFor(e);
    var radii = shellRadii(shells.length);

    // 电子层轨道（虚线圆）
    shells.forEach(function (cnt, i) {
      svg.appendChild(se('circle', {
        cx: C, cy: C, r: radii[i], fill: 'none',
        stroke: '#D9E6FA', 'stroke-width': 2.5,
        'stroke-dasharray': '3 8', 'stroke-linecap': 'round'
      }));
    });

    // 原子核：质子、中子交替排成密密的圆团（向日葵排布）
    var total = p + n;
    if (total > 0) {
      var nr = Math.max(4, Math.min(11, 11 * Math.sqrt(14 / total)));
      var R = total === 1 ? 0 : nr * 1.02 * Math.sqrt(total);
      var seq = [], ip = 0, inn = 0;
      for (var i = 0; i < total; i++) {
        if (ip < p && (inn >= n || i % 2 === 0)) { seq.push('p'); ip++; }
        else { seq.push('n'); inn++; }
      }
      seq.forEach(function (t, idx) {
        var rr = total === 1 ? 0 : R * Math.sqrt((idx + 0.5) / total);
        var a = idx * 2.399963229728653;
        var x = C + rr * Math.cos(a), y = C + rr * Math.sin(a);
        var isP = (t === 'p');
        svg.appendChild(se('circle', {
          cx: x.toFixed(1), cy: y.toFixed(1), r: nr.toFixed(1),
          fill: isP ? '#FF6B6B' : '#98A3B8',
          stroke: '#ffffff', 'stroke-width': Math.max(1, nr * 0.16).toFixed(1)
        }));
        if (isP && nr >= 6.5) {
          var s = nr * 0.55;
          svg.appendChild(se('path', {
            d: 'M' + (x - s).toFixed(1) + ',' + y.toFixed(1) + ' h' + (2 * s).toFixed(1) +
               ' M' + x.toFixed(1) + ',' + (y - s).toFixed(1) + ' v' + (2 * s).toFixed(1),
            stroke: '#ffffff', 'stroke-width': Math.max(1.6, nr * 0.24).toFixed(1),
            'stroke-linecap': 'round', fill: 'none'
          }));
        }
      });
    }

    // 电子：每一层一个旋转的组，内外层方向相反、速度不同
    shells.forEach(function (cnt, i) {
      var r = radii[i];
      var er = Math.max(5.2, Math.min(10, 10 - (shells.length - 1 - i) * 0.3));
      var g = se('g', {});
      var dir = (i % 2 === 0) ? 1 : -1;
      var dur = (4.6 + i * 0.75).toFixed(2); // 内层转得快，外层转得慢
      g.appendChild(se('animateTransform', {
        attributeName: 'transform', type: 'rotate',
        from: '0 ' + C + ' ' + C, to: (360 * dir) + ' ' + C + ' ' + C,
        dur: dur + 's', repeatCount: 'indefinite'
      }));
      for (var j = 0; j < cnt; j++) {
        var a = -Math.PI / 2 + j * 2 * Math.PI / cnt;
        var x = C + r * Math.cos(a), y = C + r * Math.sin(a);
        g.appendChild(se('circle', {
          cx: x.toFixed(1), cy: y.toFixed(1), r: er.toFixed(1),
          fill: '#4D96FF', stroke: '#ffffff', 'stroke-width': 2
        }));
        g.appendChild(se('rect', {
          x: (x - er * 0.45).toFixed(1), y: (y - 1.1).toFixed(1),
          width: (er * 0.9).toFixed(1), height: 2.2, rx: 1.1, fill: '#ffffff'
        }));
      }
      svg.appendChild(g);
    });
  }

  /* ============================================================
   * 导航切换
   * ============================================================ */
  var tabs = $$('.tab');
  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabs.forEach(function (x) { x.classList.toggle('active', x === btn); });
      $$('.page').forEach(function (pg) { pg.classList.toggle('active', pg.id === 'p-' + btn.dataset.page); });
      window.scrollTo(0, 0);
      try { history.replaceState(null, '', '#' + btn.dataset.page); } catch (e) {}
      stopVoice(); // 换页前先停掉正在播的朗读（第一站 / 拼分子 / 小挑战都算）
      if (btn.dataset.page === 'mol') { renderMol(); playMolTask(); }
      if (btn.dataset.page === 'quiz') {
        if (!quizStarted) startQuiz();
        else if (qi < quizList.length) playQuizQuestion();
      }
    });
  });

  /* ============================================================
   * 第一站：朗读
   * 配音是提前生成好的自然语音（神经网络语音，不是机器合成音），
   * 以 base64 内嵌在页面里，离线可用、不依赖系统语音包。
   * ============================================================ */
  var CLIPS = (window.__ATOM_ASSETS && window.__ATOM_ASSETS.clips) || {};
  /* 118 种元素的「听一听」配音：key 为 el1 ~ el118，同样是预生成的自然语音 */
  
  /* ============================================================
   * 拼分子 / 小挑战 语音数据：预生成的神经网络语音（与第一站同一音色）
   * ============================================================ */


  var VOICE_EL = {
    hero: '#heroCard', c1: '#conceptAtom', c2: '#conceptEl', c3: '#conceptMol',
    water: '.reveal-item[data-key="water"]', pencil: '.reveal-item[data-key="pencil"]',
    ring: '.reveal-item[data-key="ring"]', balloon: '.reveal-item[data-key="balloon"]',
    scale: '#scaleCard'
  };
  var REVEAL_KEYS = { water: 1, pencil: 1, ring: 1, balloon: 1 };
  var VOICE_SEQ = ['hero', 'c1', 'c2', 'c3', 'water', 'pencil', 'ring', 'balloon', 'scale'];
  var voiceUrls = {};
  var voiceAudio = new Audio();
  voiceAudio.preload = 'auto';
  var voicePlaying = null, voiceSeqOn = false, voiceSeqIdx = 0;

  function getVoiceUrl(key) {
    if (voiceUrls[key]) return voiceUrls[key];
    var url = CLIPS[key];
    if (!url) return null;
    voiceUrls[key] = url;
    return url;
  }

  function updateListenBtn() {
    var btn = $('#listenAll');
    if (btn) {
      btn.classList.toggle('playing', voiceSeqOn);
      $('#listenAllTxt').textContent = voiceSeqOn ? '停一下' : '听这一页';
      btn.setAttribute('aria-label', voiceSeqOn ? '停止朗读' : '听这一页');
    }
    updateSpeakBtn();
  }

  /* 元素弹窗里的「听一听」按钮跟着播放状态变 */
  function updateSpeakBtn() {
    var b = $('#mSpeak');
    if (!b) return;
    var on = (voicePlaying === 'el' + curZ);
    b.classList.toggle('playing', on);
    b.textContent = on ? '⏹ 停一下' : '🔊 听一听';
  }

  function unflipAll() {
    $$('.reveal-item').forEach(function (it) { it.classList.remove('flipped'); });
  }

  function clearVoiceMarks() {
    $$('.reading').forEach(function (el) { el.classList.remove('reading'); });
    $$('.spk.playing').forEach(function (b) { b.classList.remove('playing'); });
  }

  function stopVoice() {
    voiceSeqOn = false;
    voicePlaying = null;
    try { voiceAudio.pause(); } catch (e) {}
    clearVoiceMarks();
    updateListenBtn();
    seqStop();
  }

  function playVoice(key, fromSeq) {
    seqStop();
    var url = getVoiceUrl(key);
    if (!url) return;
    clearVoiceMarks();
    voicePlaying = key;
    var el = VOICE_EL[key] ? $(VOICE_EL[key]) : null;
    if (el) el.classList.add('reading');
    var spk = $('.spk[data-voice="' + key + '"]');
    if (spk) spk.classList.add('playing');
    if (fromSeq) {
      if (REVEAL_KEYS[key]) {
        $$('.reveal-item').forEach(function (it) { it.classList.toggle('flipped', it.dataset.key === key); });
      } else if (key === 'scale') {
        unflipAll();
      }
      if (el && el.scrollIntoView) {
        try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { el.scrollIntoView(); }
      }
    }
    try { voiceAudio.pause(); } catch (e) {}
    voiceAudio.src = url;
    try { voiceAudio.currentTime = 0; } catch (e) {}
    var p = voiceAudio.play();
    if (p && p.catch) p.catch(function () { if (voicePlaying === key) stopVoice(); });
    updateListenBtn();
  }

  voiceAudio.addEventListener('ended', function () {
    clearVoiceMarks();
    voicePlaying = null;
    if (voiceSeqOn) {
      voiceSeqIdx++;
      if (voiceSeqIdx < VOICE_SEQ.length) { playVoice(VOICE_SEQ[voiceSeqIdx], true); return; }
      voiceSeqOn = false;
    }
    updateListenBtn();
  });
  voiceAudio.addEventListener('error', function () {
    if (voicePlaying) stopVoice();
  });

  // “听这一页”：按顺序从头读到尾，读到哪一块就高亮哪一块
  $('#listenAll').addEventListener('click', function () {
    if (voiceSeqOn) { stopVoice(); return; }
    voiceSeqOn = true;
    voiceSeqIdx = 0;
    unflipAll();
    playVoice(VOICE_SEQ[0], true);
  });

  // 每张卡片右上角的小喇叭
  $$('.spk').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var key = b.dataset.voice;
      if (voicePlaying === key) { stopVoice(); return; }
      voiceSeqOn = false;
      playVoice(key, false);
    });
  });

  // 翻卡片：翻开就把答案读出来
  $$('.reveal-item').forEach(function (item) {
    item.addEventListener('click', function () {
      var key = item.dataset.key;
      var willFlip = !item.classList.contains('flipped');
      item.classList.toggle('flipped');
      tone([520, 660], 0.08);
      if (willFlip) {
        voiceSeqOn = false;
        playVoice(key, false);
      } else if (voicePlaying === key) {
        stopVoice();
      } else {
        updateListenBtn();
      }
    });
  });

  /* ============================================================
   * 拼分子 / 小挑战 语音：把预合成的短语音片段按顺序排进 AudioContext
   * 同一个音色、同一个句子衔接，听起来像一口气读完
   * ============================================================ */
  var SEQ_GAP = 150, SEQ_TIGHT = 28;
  var clipBufs = {}, seqToken = 0, seqTag = null, seqSrc = [];

  function ensureCtx() {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    return actx;
  }

  function updateSeqBtns() {
    var ml = $('#molListen');
    if (ml) {
      ml.classList.toggle('playing', seqTag === 'molTask');
      ml.textContent = seqTag === 'molTask' ? '⏹ 停一下' : '🔊 听题目';
    }
    var qs = $('#quizSpeak');
    if (qs) {
      qs.classList.toggle('playing', seqTag === 'quizQ');
      qs.textContent = seqTag === 'quizQ' ? '⏹ 停一下' : '🔊 听题目';
    }
  }

  function seqStop() {
    seqToken++;
    seqTag = null;
    seqSrc.forEach(function (s) { try { s.stop(); } catch (e) {} });
    seqSrc = [];
    updateSeqBtns();
  }

  function decodeClip(key) {
    if (clipBufs[key]) return clipBufs[key];
    var p = new Promise(function (resolve, reject) {
      var url = CLIPS[key];
      if (!url) { reject(new Error('missing clip ' + key)); return; }
      fetch(url)
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
        .then(function (buf) { ensureCtx().decodeAudioData(buf, resolve, reject); }, reject);
    });
    clipBufs[key] = p;
    p.catch(function () { if (clipBufs[key] === p) delete clipBufs[key]; });
    return p;
  }

  // parts：字符串=一段语音；数组=紧挨着连读的几段；{gap: 毫秒}=停顿
  function normSeq(parts) {
    var ops = [];
    parts.forEach(function (p) {
      if (typeof p === 'string') {
        ops.push({ key: p }); ops.push({ gap: SEQ_GAP });
      } else if (Array.isArray(p)) {
        p.forEach(function (k, i) {
          ops.push({ key: k });
          ops.push({ gap: i < p.length - 1 ? SEQ_TIGHT : SEQ_GAP });
        });
      } else if (p && typeof p.gap === 'number') {
        ops.push({ gap: p.gap });
      }
    });
    return ops;
  }

  function resumeCtx(ctx) {
    if (ctx.state === 'running') return Promise.resolve(true);
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (!settled) { settled = true; resolve(false); }
      }, 400);
      try {
        ctx.resume().then(function () {
          if (!settled) { settled = true; clearTimeout(timer); resolve(ctx.state === 'running'); }
        }).catch(function () {
          if (!settled) { settled = true; clearTimeout(timer); resolve(false); }
        });
      } catch (e) { settled = true; clearTimeout(timer); resolve(false); }
    });
  }

  function playSeq(parts, tag) {
    stopVoice();   // 顺带 seqStop()，保证同时只有一种声音在响
    seqStop();
    var myToken = seqToken;
    var ops = normSeq(parts);
    var keys = [];
    ops.forEach(function (o) { if (o.key && keys.indexOf(o.key) < 0) keys.push(o.key); });
    for (var i = 0; i < keys.length; i++) {
      if (!CLIPS[keys[i]]) return; // 缺片段就不出声，避免半截朗读
    }
    var ctx = ensureCtx();
    var ready = resumeCtx(ctx);
    Promise.all(keys.map(decodeClip)).then(function (bufs) {
      return ready.then(function (ok) { return { ok: ok, bufs: bufs }; });
    }).then(function (res) {
      if (myToken !== seqToken || !res.ok || ctx.state !== 'running') return;
      var map = {};
      keys.forEach(function (k, i) { map[k] = res.bufs[i]; });
      seqTag = tag;
      updateSeqBtns();
      var t = ctx.currentTime + 0.05;
      var srcs = [];
      ops.forEach(function (o) {
        if (o.gap != null) { t += o.gap / 1000; return; }
        var buf = map[o.key];
        if (!buf) return;
        var src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(t);
        t += buf.duration;
        srcs.push(src);
      });
      seqSrc = srcs;
      if (srcs.length) {
        srcs[srcs.length - 1].onended = function () {
          if (myToken !== seqToken) return;
          seqSrc = [];
          seqTag = null;
          updateSeqBtns();
        };
      }
    }).catch(function () {});
  }

  /* ============================================================
   * 第二站：原子搭建器
   * ============================================================ */
  var atomState = { p: 1, n: 0, e: 1 };
  // 教学示例，含放射性核素。保留周期表默认质量数，另选以下核素，不在质量数之间插值。
  var extraMasses = {
    H:[2,3], He:[3], Li:[6], Be:[10], B:[10], C:[13,14], N:[15], O:[17,18],
    F:[18], Ne:[21,22], Na:[22,24], Mg:[25,26], Al:[26], Si:[29,30], P:[32],
    S:[33,34,36], Cl:[37], Ar:[36,38], K:[40,41], Ca:[42,43,44,46,48],
    Sc:[46], Ti:[46,47,49,50], V:[50], Cr:[50,53,54], Mn:[54], Fe:[54,57,58],
    Co:[60], Ni:[58,60,61,62,64], Cu:[63,65], Zn:[64,66,67,68,70],
    Ga:[69,71], Ge:[70,72,74,76], As:[74], Se:[76,77,78,80,82], Br:[79,81],
    Kr:[80,82,83,86], Rb:[87], Sr:[86,87,90], Y:[90], Zr:[90,92,94,96],
    Nb:[94], Mo:[92,94,95,97,98,100], Tc:[99], Ru:[99,100,102,104], Rh:[105],
    Pd:[104,105,108,110], Ag:[107,109], Cd:[110,111,113,114], In:[113],
    Sn:[116,117,118,120,122,124], Sb:[121,123], Te:[124,125,126,130], I:[129,131],
    Xe:[129,130,132,134,136], Cs:[137], Ba:[134,135,136,138], La:[138],
    Ce:[142], Pr:[143], Nd:[142,143,145,146], Pm:[147], Sm:[149,152,154],
    Eu:[151,153], Gd:[155,156,158,160], Tb:[160], Dy:[161,162,164], Ho:[166],
    Er:[166,168,170], Tm:[170], Yb:[171,172,174,176], Lu:[176], Hf:[177,179,180],
    Ta:[182], W:[182,183,186], Re:[185,187], Os:[188,189,192], Ir:[191,193],
    Pt:[194,196,198], Au:[198], Hg:[198,199,200,202,204], Tl:[203,205],
    Pb:[204,206,208], Bi:[210], Po:[210], At:[211], Rn:[220], Fr:[221],
    Ra:[223,224,228], Ac:[225], Th:[230], Pa:[233], U:[234,235], Np:[239],
    Pu:[238,239,240], Am:[241], Cm:[244], Bk:[249], Cf:[252]
  };
  // 净电荷示例，不是所有氧化数。未列出的元素仅展示中性原子。
  var ionExamples = {
    H:[1,-1], He:[1,2], Li:[1], Be:[2], N:[-3], O:[-1,-2], F:[-1],
    Na:[1], Mg:[2], Al:[3], P:[-3], S:[-2], Cl:[-1], K:[1], Ca:[2],
    Sc:[3], Cr:[2,3], Mn:[2], Fe:[2,3], Co:[2,3], Ni:[2], Cu:[1,2],
    Zn:[2], Ga:[3], Se:[-2], Br:[-1], Rb:[1], Sr:[2], Y:[3], Ag:[1],
    Cd:[2], In:[3], Sn:[2,4], I:[-1], Cs:[1], Ba:[2], La:[3], Au:[1,3],
    Hg:[2], Tl:[1], Pb:[2], Ra:[2]
  };
  var atomChoices = ELEMENTS.map(function (info) {
    function byNumber(a, b) { return a - b; }
    return {
      n: [info.mass].concat(extraMasses[info.sym] || []).map(function (mass) {
        return mass - info.z;
      }).sort(byNumber),
      e: [0].concat(ionExamples[info.sym] || []).map(function (charge) {
        return info.z - charge;
      }).sort(byNumber)
    };
  });

  function nextCount(t, d) {
    if (t === 'p') return ELEMENTS[atomState.p - 1 + d] ? atomState.p + d : undefined;
    var choices = atomChoices[atomState.p - 1][t];
    return choices[choices.indexOf(atomState[t]) + d];
  }

  function setAtom(p, n, e) {
    var info = ELEMENTS[p - 1], choices = atomChoices[p - 1];
    if (!info) return;
    if (choices.n.indexOf(n) < 0) n = info.neutrons;
    if (choices.e.indexOf(e) < 0) e = p;
    atomState.p = p; atomState.n = n; atomState.e = e;

    renderAtom($('#atomSvg'), p, n, e);
    $('#valP').textContent = p; $('#valN').textContent = n; $('#valE').textContent = e;
    $('#chipP').textContent = p; $('#chipN').textContent = n; $('#chipE').textContent = e;

    var nameEl = $('#nowName');
    var charge = p - e;
    var sign = charge > 0 ? '+' : '−';
    var suffix = charge ? '<sup>' + (Math.abs(charge) === 1 ? '' : Math.abs(charge)) + sign + '</sup>' : '';
    nameEl.innerHTML = info.name + ' <span>' + info.sym + suffix + '</span>';
    nameEl.classList.remove('pop'); void nameEl.offsetWidth; nameEl.classList.add('pop');
    $('#nowSub').textContent = '第 ' + p + ' 号元素 · ' + CATS[info.cat].name;

    var tip;
    if (e === p) tip = '质子数 = 电子数，它现在是不带电的原子。';
    else if (e < p) tip = '电子比质子少 ' + (p - e) + ' 个，它带正电，变成了离子。';
    else tip = '电子比质子多 ' + (e - p) + ' 个，它带负电，变成了离子。';
    $('#atomTip').innerHTML = '<b>' + info.name + '-' + (p + n) + '</b>：' + p + ' 个质子 + ' + n + ' 个中子。换中子数，仍是' + info.name + '元素。<br>' + tip;

    $$('#presetRow .preset').forEach(function (b) {
      var z = +b.dataset.z;
      b.classList.toggle('on', z === p && e === z && n === ELEMENTS[z - 1].neutrons);
    });

    $$('.ctrls .rnd').forEach(function (b) {
      var t = b.dataset.t, d = +b.dataset.d;
      var next = nextCount(t, d);
      var label = { p:'质子', n:'中子', e:'电子' }[t];
      b.disabled = next === undefined;
      b.title = b.disabled ? '没有更多' + label + '示例' : label + '调整到 ' + next + ' 个';
      b.setAttribute('aria-label', b.title);
    });
  }

  var PRESET_Z = [1, 2, 3, 6, 7, 8, 11, 13, 17, 20, 26, 29, 47, 79, 80, 92];
  (function buildPresets() {
    var row = $('#presetRow');
    PRESET_Z.forEach(function (z) {
      var info = ELEMENTS[z - 1];
      var b = document.createElement('button');
      b.className = 'preset'; b.dataset.z = z; b.textContent = info.name;
      b.addEventListener('click', function () { setAtom(z, info.neutrons, z); tone([620], 0.07); });
      row.appendChild(b);
    });
  })();

  $$('.ctrls .rnd').forEach(function (b) {
    var holdTimer = null, repTimer = null;
    function stopHold() {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (repTimer) { clearInterval(repTimer); repTimer = null; }
    }
    // 按住不放可以连续加减，搭大原子不用点一百下
    b.addEventListener('pointerdown', function () {
      if (b.disabled) return;
      stopHold();
      holdTimer = setTimeout(function () {
        holdTimer = null;
        repTimer = setInterval(function () {
          if (b.disabled) { stopHold(); return; }
          b.click();
        }, 90);
      }, 420);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      b.addEventListener(ev, stopHold);
    });
    b.addEventListener('click', function () {
      var t = b.dataset.t, d = +b.dataset.d;
      var next = nextCount(t, d);
      if (next === undefined) return;
      if (t === 'p') setAtom(next);
      else setAtom(atomState.p, t === 'n' ? next : atomState.n, t === 'e' ? next : atomState.e);
      tone([t === 'p' ? 660 : t === 'n' ? 520 : 780], 0.06);
    });
  });

  $('#btnRandom').addEventListener('click', function () {
    var p = 1 + Math.floor(Math.random() * ELEMENTS.length);
    var neutrons = atomChoices[p - 1].n;
    setAtom(p, neutrons[Math.floor(Math.random() * neutrons.length)], p);
    tone([523, 659, 784], 0.08);
  });

  /* ============================================================
   * 第三站：元素周期表
   * ============================================================ */
  function posOf(z) {
    if (z === 1) return [1, 1];
    if (z === 2) return [1, 18];
    if (z <= 4) return [2, z - 2];
    if (z <= 10) return [2, z + 8];
    if (z <= 12) return [3, z - 10];
    if (z <= 18) return [3, z];
    if (z <= 36) return [4, z - 18];
    if (z <= 54) return [5, z - 36];
    if (z <= 56) return [6, z - 54];
    if (z <= 71) return [8, z - 54];
    if (z <= 86) return [6, z - 68];
    if (z <= 88) return [7, z - 86];
    if (z <= 103) return [9, z - 86];
    return [7, z - 100];
  }

  (function buildTable() {
    var grid = $('#ptable');
    ELEMENTS.forEach(function (info) {
      var pos = posOf(info.z);
      var b = document.createElement('button');
      b.className = 'cell ' + info.cat;
      b.style.gridRow = pos[0];
      b.style.gridColumn = pos[1];
      b.dataset.z = info.z;
      b.setAttribute('aria-label', info.name + '，' + info.en + '，' + info.sym + '，原子序数 ' + info.z);
      b.innerHTML = '<span class="cell-z">' + info.z + '</span><span class="cell-sym">' + info.sym + '</span><span class="cell-name">' + info.name + '</span>';
      grid.appendChild(b);
    });
    [[6, 3, '57-71'], [7, 3, '89-103']].forEach(function (ph) {
      var d = document.createElement('div');
      d.className = 'cell placeholder';
      d.style.gridRow = ph[0];
      d.style.gridColumn = ph[1];
      d.textContent = ph[2];
      grid.appendChild(d);
    });
  })();

  var curZ = 1, filterCat = null;
  var searchInput = $('#searchInput');

  function plain(s) {
    try { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
    catch (e) { return s.toLowerCase(); }
  }

  function applyTableFilter() {
    var q = searchInput.value.trim().toLowerCase();
    var pq = plain(q);
    var hits = 0;
    $$('#ptable .cell').forEach(function (c) {
      if (c.classList.contains('placeholder')) { c.classList.toggle('dim', !!filterCat || !!q); return; }
      var info = ELEMENTS[+c.dataset.z - 1];
      var show = true, hit = false;
      if (filterCat && info.cat !== filterCat) show = false;
      if (q) {
        var m = info.name.indexOf(q) >= 0 ||
                info.sym.toLowerCase().indexOf(q) === 0 ||
                String(info.z) === q ||
                plain(info.py).indexOf(pq) >= 0 ||
                info.en.toLowerCase().indexOf(q) >= 0;
        if (!m) show = false; else hit = true;
      }
      c.classList.toggle('dim', !show);
      c.classList.toggle('hit', show && hit);
      if (hit && show) hits++;
    });
    var si = $('#searchInfo');
    if (!q) si.textContent = '';
    else si.textContent = hits ? ('找到 ' + hits + ' 个元素') : '没找到，换个词试试';
  }

  $$('.lg').forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.dataset.cat;
      filterCat = (filterCat === c) ? null : c;
      $$('.lg').forEach(function (x) { x.classList.toggle('off', !!filterCat && x !== b); });
      applyTableFilter();
      tone([560], 0.05);
    });
  });
  searchInput.addEventListener('input', applyTableFilter);

  $('#ptable').addEventListener('click', function (e) {
    var c = e.target.closest ? e.target.closest('.cell') : null;
    if (!c || c.classList.contains('placeholder')) return;
    openElement(+c.dataset.z);
  });

  $('#btnRandomEl').addEventListener('click', function () {
    openElement(1 + Math.floor(Math.random() * 118));
  });

  /* 元素详情弹窗 */
  var overlay = $('#overlay');

  function openElement(z) {
    if (voicePlaying) stopVoice(); // 翻到别的元素，先把上一个的朗读停掉
    curZ = ((z - 1) % 118 + 118) % 118 + 1;
    var info = ELEMENTS[curZ - 1];
    renderAtom($('#modalSvg'), info.z, info.neutrons, info.z);

    var tile = $('#mTile');
    tile.className = 'm-tile ' + info.cat;
    tile.innerHTML = '<span class="m-z">' + info.z + '</span><span class="m-sym">' + info.sym + '</span>';
    $('#mName').innerHTML = info.name + '<small>' + info.py + '</small>';
    $('#mEn').textContent = info.en;
    var catEl = $('#mCat');
    catEl.className = 'm-cat ' + info.cat;
    catEl.textContent = CATS[info.cat].name;
    $('#mCounts').innerHTML =
      '<span class="mchip p"><i>+</i>质子 ' + info.z + ' 个</span>' +
      '<span class="mchip n" title="按四舍五入的原子质量估算，有的原子会多一个或少一个中子"><i>0</i>中子 ' + info.neutrons + ' 个</span>' +
      '<span class="mchip e"><i>−</i>电子 ' + info.z + ' 个</span>';
    var sh = shellsFor(info.z);
    $('#mShells').innerHTML = '电子层：<b>' + sh.join(' · ') + '</b>　<span class="soft">（从里到外）</span>';
    $('#mFact').textContent = info.fact;
    $('#mIdx').textContent = info.z + ' / 118';

    // 实物照片（没有照片的超重元素显示说明卡）
    var photo = ELEM_PHOTO[info.z];
    var imgEl = $('#mPhoto'), boxEl = $('#mPhotoBox'), npEl = $('#mNoPhoto');
    if (photo) {
      imgEl.src = photo;
      imgEl.alt = info.name + '的实物照片';
      boxEl.style.display = '';
      npEl.classList.remove('show');
      $('#mPhotoCap').textContent = PHOTO_CAP[info.z] || '实物照片';
    } else {
      imgEl.removeAttribute('src');
      boxEl.style.display = 'none';
      npEl.classList.add('show');
      $('#npText').textContent = (info.z >= 104)
        ? '这种元素是科学家在实验室里造出来的，一次只能造出几个原子，一眨眼就消失了，所以全世界都拍不到它的照片。'
        : '这种元素只能在实验室里造出来，一次只有几个原子，所以全世界都拍不到它的照片。';
    }

    var mb = $('#mBuild');
    mb.disabled = false;
    mb.textContent = '🔬 去原子模型里搭一个';

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    tone([620, 780], 0.06);
  }

  function closeModal() {
    if (voicePlaying) stopVoice();
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  $('#modalClose').addEventListener('click', closeModal);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    else if (e.key === 'ArrowLeft') openElement(curZ - 1);
    else if (e.key === 'ArrowRight') openElement(curZ + 1);
  });
  $('#mPrev').addEventListener('click', function () { openElement(curZ - 1); });
  $('#mNext').addEventListener('click', function () { openElement(curZ + 1); });

  $('#mSpeak').addEventListener('click', function () {
    var key = 'el' + curZ;
    if (voicePlaying === key) { stopVoice(); return; }
    voiceSeqOn = false;
    playVoice(key, false);
  });

  $('#mBuild').addEventListener('click', function () {
    var info = ELEMENTS[curZ - 1];
    closeModal();
    var tab = $('.tab[data-page="atom"]');
    if (tab) tab.click();
    setAtom(info.z, info.neutrons, info.z);
  });

  /* ============================================================
   * 第四站：拼分子
   * ============================================================ */
  var MOL_ATOMS = {
    H:  { name: '氢', color: '#7CC0FF' },
    O:  { name: '氧', color: '#FF6B6B' },
    C:  { name: '碳', color: '#5C6470' },
    N:  { name: '氮', color: '#4D7FE8' },
    Na: { name: '钠', color: '#A77BF3' },
    Cl: { name: '氯', color: '#4CB97A' },
    S:  { name: '硫', color: '#D9A21B' },
    Si: { name: '硅', color: '#C47A4A' },
    Mg: { name: '镁', color: '#2FA39A' },
    Ca: { name: '钙', color: '#E8743B' }
  };
  var MOL_PALETTE = ['H', 'O', 'C', 'N', 'Na', 'Cl', 'S', 'Si', 'Mg', 'Ca'];
  var MOLS = [
    {
      id: 'h2o', name: '水', formula: 'H₂O', desc: '我们每天都要喝的水，也是身体里最多的东西。',
      atoms: [{ el: 'O', x: 230, y: 150, r: 36 }, { el: 'H', x: 166, y: 214, r: 23 }, { el: 'H', x: 294, y: 214, r: 23 }],
      bonds: [[0, 1, 1], [0, 2, 1]]
    },
    {
      id: 'o2', name: '氧气', formula: 'O₂', desc: '我们呼吸离不开的氧气，空气里大约有五分之一是它。',
      atoms: [{ el: 'O', x: 172, y: 170, r: 36 }, { el: 'O', x: 288, y: 170, r: 36 }],
      bonds: [[0, 1, 2]]
    },
    {
      id: 'co2', name: '二氧化碳', formula: 'CO₂', desc: '我们呼出来的气体，植物很喜欢它。',
      atoms: [{ el: 'O', x: 130, y: 170, r: 34 }, { el: 'C', x: 230, y: 170, r: 34 }, { el: 'O', x: 330, y: 170, r: 34 }],
      bonds: [[0, 1, 2], [1, 2, 2]]
    },
    {
      id: 'nacl', name: '食盐', formula: 'NaCl', desc: '厨房里的盐，海水里也有很多。',
      atoms: [{ el: 'Na', x: 165, y: 170, r: 34 }, { el: 'Cl', x: 300, y: 170, r: 36 }],
      bonds: [[0, 1, 1]]
    },
    {
      id: 'ch4', name: '甲烷', formula: 'CH₄', desc: '天然气的主要成分，烧起来会发光发热。',
      atoms: [{ el: 'C', x: 230, y: 170, r: 34 }, { el: 'H', x: 230, y: 88, r: 22 }, { el: 'H', x: 230, y: 252, r: 22 }, { el: 'H', x: 148, y: 170, r: 22 }, { el: 'H', x: 312, y: 170, r: 22 }],
      bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]
    },
    {
      id: 'nh3', name: '氨', formula: 'NH₃', desc: '有一股刺激性气味的分子，肥料里少不了它。',
      atoms: [{ el: 'N', x: 230, y: 140, r: 34 }, { el: 'H', x: 150, y: 222, r: 22 }, { el: 'H', x: 230, y: 264, r: 22 }, { el: 'H', x: 310, y: 222, r: 22 }],
      bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]]
    },
    {
      id: 'h2', name: '氢气', formula: 'H₂', desc: '宇宙里最轻的气体，太阳和星星里到处都是它！',
      atoms: [{ el: 'H', x: 176, y: 170, r: 30 }, { el: 'H', x: 284, y: 170, r: 30 }],
      bonds: [[0, 1, 1]]
    },
    {
      id: 'n2', name: '氮气', formula: 'N₂', desc: '空气里占了将近八成的气体，默默帮我们稀释氧气。',
      atoms: [{ el: 'N', x: 172, y: 170, r: 36 }, { el: 'N', x: 288, y: 170, r: 36 }],
      bonds: [[0, 1, 3]]
    },
    {
      id: 'o3', name: '臭氧', formula: 'O₃', desc: '三个氧原子手拉手，在高空像防晒伞一样挡住紫外线。',
      atoms: [{ el: 'O', x: 230, y: 128, r: 34 }, { el: 'O', x: 150, y: 222, r: 34 }, { el: 'O', x: 310, y: 222, r: 34 }],
      bonds: [[0, 1, 2], [0, 2, 1]]
    },
    {
      id: 'h2o2', name: '双氧水', formula: 'H₂O₂', desc: '擦伤消毒时会冒小泡泡，分解后就变成水和氧气！',
      atoms: [{ el: 'O', x: 186, y: 146, r: 34 }, { el: 'O', x: 274, y: 146, r: 34 }, { el: 'H', x: 124, y: 222, r: 23 }, { el: 'H', x: 336, y: 222, r: 23 }],
      bonds: [[0, 1, 1], [0, 2, 1], [1, 3, 1]]
    },
    {
      id: 'co', name: '一氧化碳', formula: 'CO', desc: '煤炭没烧透时会产生的危险气体，所以屋里要常通风。',
      atoms: [{ el: 'C', x: 172, y: 170, r: 34 }, { el: 'O', x: 288, y: 170, r: 36 }],
      bonds: [[0, 1, 3]]
    },
    {
      id: 'n2o', name: '笑气', formula: 'N₂O', desc: '学名叫氧化亚氮，医院里有时用来帮病人放松、减轻疼痛的神奇气体。',
      atoms: [{ el: 'N', x: 130, y: 170, r: 34 }, { el: 'N', x: 230, y: 170, r: 34 }, { el: 'O', x: 330, y: 170, r: 34 }],
      bonds: [[0, 1, 2], [1, 2, 2]]
    },
    {
      id: 'hcl', name: '氯化氢', formula: 'HCl', desc: '溶进水里就是盐酸，我们的胃里也有一点点，帮着消化食物！',
      atoms: [{ el: 'H', x: 172, y: 170, r: 24 }, { el: 'Cl', x: 296, y: 170, r: 36 }],
      bonds: [[0, 1, 1]]
    },
    {
      id: 'so2', name: '二氧化硫', formula: 'SO₂', desc: '火山喷发和划燃火柴时闻到的刺鼻气味，就是它。',
      atoms: [{ el: 'S', x: 230, y: 140, r: 36 }, { el: 'O', x: 150, y: 222, r: 34 }, { el: 'O', x: 310, y: 222, r: 34 }],
      bonds: [[0, 1, 2], [0, 2, 2]]
    },
    {
      id: 'h2s', name: '硫化氢', formula: 'H₂S', desc: '臭鸡蛋味的秘密来源，也是温泉里常常飘出的气体。',
      atoms: [{ el: 'S', x: 230, y: 150, r: 36 }, { el: 'H', x: 166, y: 214, r: 23 }, { el: 'H', x: 294, y: 214, r: 23 }],
      bonds: [[0, 1, 1], [0, 2, 1]]
    },
    {
      id: 'sio2', name: '二氧化硅', formula: 'SiO₂', desc: '海滩上的细沙、透明的玻璃和闪亮的水晶，主角都是它！',
      atoms: [{ el: 'O', x: 130, y: 170, r: 34 }, { el: 'Si', x: 230, y: 170, r: 34 }, { el: 'O', x: 330, y: 170, r: 34 }],
      bonds: [[0, 1, 2], [1, 2, 2]]
    },
    {
      id: 'mgo', name: '氧化镁', formula: 'MgO', desc: '镁条燃烧时发出耀眼白光后留下的白色粉末，像小烟花一样。',
      atoms: [{ el: 'Mg', x: 165, y: 170, r: 34 }, { el: 'O', x: 300, y: 170, r: 36 }],
      bonds: [[0, 1, 1]]
    },
    {
      id: 'cao', name: '生石灰', formula: 'CaO', desc: '学名叫氧化钙，遇水会立刻变得滚烫，自热小火锅的加热包里常用它！',
      atoms: [{ el: 'Ca', x: 165, y: 170, r: 36 }, { el: 'O', x: 300, y: 170, r: 36 }],
      bonds: [[0, 1, 1]]
    },
    {
      id: 'c2h4', name: '乙烯', formula: 'C₂H₄', desc: '成熟的苹果和香蕉会悄悄放出的「催熟小信使」气体！',
      atoms: [{ el: 'C', x: 184, y: 170, r: 32 }, { el: 'C', x: 276, y: 170, r: 32 }, { el: 'H', x: 112, y: 104, r: 21 }, { el: 'H', x: 112, y: 236, r: 21 }, { el: 'H', x: 348, y: 104, r: 21 }, { el: 'H', x: 348, y: 236, r: 21 }],
      bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]]
    },
    {
      id: 'caco3', name: '碳酸钙', formula: 'CaCO₃', desc: '贝壳、鸡蛋壳、粉笔和大理石，都是它搭出来的硬壳！',
      atoms: [{ el: 'Ca', x: 72, y: 170, r: 34 }, { el: 'C', x: 272, y: 170, r: 32 }, { el: 'O', x: 272, y: 76, r: 28 }, { el: 'O', x: 188, y: 226, r: 28 }, { el: 'O', x: 356, y: 226, r: 28 }],
      bonds: [[0, 3, 1], [1, 2, 2], [1, 3, 1], [1, 4, 1]]
    }
  ];

  var solved = {}, molIdx = 0, molFilled = [], molDone = false;

  function renderMolMenu() {
    var menu = $('#molMenu');
    clearNode(menu);
    var prog = $('#molProgress');
    if (prog) {
      var n = MOLS.filter(function (m) { return solved[m.id]; }).length;
      prog.textContent = '已拼出 ' + n + ' / ' + MOLS.length;
    }
    MOLS.forEach(function (m, i) {
      var b = document.createElement('button');
      b.className = 'mol-item' + (i === molIdx ? ' on' : '') + (solved[m.id] ? ' done' : '');
      b.innerHTML = '<span>' + m.name + '<small>' + m.formula + '</small></span><span class="star">⭐</span>';
      b.addEventListener('click', function () { selectMol(i, true); tone([600], 0.06); });
      menu.appendChild(b);
    });
  }

  function setMolMsg(t, cls) {
    var el = $('#molMsg');
    el.className = 'mol-msg';
    el.textContent = t;
    void el.offsetWidth;
    if (cls) el.className = 'mol-msg ' + cls;
  }

  function playMolTask() {
    var m = MOLS[molIdx];
    playSeq(['mol_task_' + m.id, { gap: 240 }, 'mol_instr'], 'molTask');
  }
  function molSay(key) { playSeq([key], 'molFb'); }

  function selectMol(i, speak) {
    molIdx = i;
    molFilled = MOLS[i].atoms.map(function () { return false; });
    molDone = false;
    renderMolMenu();
    renderMol();
    setMolMsg('点下面的原子，把它放进虚线圆圈里', '');
    if (speak) playMolTask();
  }

  $('#molListen').addEventListener('click', function () {
    if (seqTag === 'molTask') { seqStop(); return; }
    playMolTask();
  });

  function renderMol() {
    var m = MOLS[molIdx];
    $('#molTitle').innerHTML = m.name + ' <span>' + m.formula + '</span>';
    $('#molDesc').textContent = m.desc;

    // 需要哪些原子
    var need = {};
    m.atoms.forEach(function (a) { need[a.el] = (need[a.el] || 0) + 1; });
    var needHtml = '';
    Object.keys(need).forEach(function (el) {
      needHtml += '<span class="need-chip"><i style="background:' + MOL_ATOMS[el].color + '">' + el + '</i>' +
                  MOL_ATOMS[el].name + ' ×' + need[el] + '</span>';
    });
    $('#molNeed').innerHTML = needHtml;

    // 画分子
    var svg = $('#molSvg');
    clearNode(svg);
    m.bonds.forEach(function (b) {
      var i = b[0], j = b[1], order = b[2];
      if (!(molFilled[i] && molFilled[j])) return;
      var A = m.atoms[i], B = m.atoms[j];
      var dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len, ny = dx / len;
      var offs = (order === 3) ? [-8, 0, 8] : (order === 2) ? [-5.5, 5.5] : [0];
      offs.forEach(function (o) {
        svg.appendChild(se('line', {
          x1: A.x + nx * o, y1: A.y + ny * o, x2: B.x + nx * o, y2: B.y + ny * o,
          stroke: '#E3D2B8', 'stroke-width': order >= 2 ? 5 : 7, 'stroke-linecap': 'round'
        }));
      });
    });
    m.atoms.forEach(function (a, i) {
      var col = MOL_ATOMS[a.el].color;
      if (molFilled[i]) {
        svg.appendChild(se('circle', { cx: a.x, cy: a.y, r: a.r, fill: col, stroke: '#ffffff', 'stroke-width': 3.5 }));
        svg.appendChild(se('circle', { cx: a.x, cy: a.y, r: a.r - 3, fill: 'none', stroke: 'rgba(255,255,255,.3)', 'stroke-width': 2 }));
        var t = se('text', {
          x: a.x, y: (a.y + a.r * 0.29).toFixed(1), 'text-anchor': 'middle',
          'font-size': (a.r * 0.82).toFixed(1), 'font-weight': 800, fill: '#ffffff'
        });
        t.textContent = a.el;
        svg.appendChild(t);
      } else {
        svg.appendChild(se('circle', {
          cx: a.x, cy: a.y, r: a.r, fill: '#FFF9F0', stroke: '#DCCBB4', 'stroke-width': 3,
          'stroke-dasharray': '7 6', 'stroke-linecap': 'round'
        }));
        var t2 = se('text', {
          x: a.x, y: (a.y + a.r * 0.26).toFixed(1), 'text-anchor': 'middle',
          'font-size': (a.r * 0.7).toFixed(1), 'font-weight': 800, fill: '#D9C8B0'
        });
        t2.textContent = a.el;
        svg.appendChild(t2);
      }
    });

    var cv = $('#molCanvas');
    cv.classList.toggle('done', molDone);
  }

  (function buildPalette() {
    var pal = $('#molPalette');
    MOL_PALETTE.forEach(function (el) {
      var a = MOL_ATOMS[el];
      var b = document.createElement('button');
      b.className = 'pal'; b.dataset.el = el;
      b.innerHTML = '<span class="pal-dot" style="background:' + a.color + '">' + el + '</span><span>' + a.name + '</span>';
      b.addEventListener('click', function () { addAtom(el); });
      pal.appendChild(b);
    });
  })();

  function addAtom(el) {
    if (molDone) {
      setMolMsg('已经拼好啦！换一个分子，或者点“重新拼这个分子”再玩一次。', 'ok');
      molSay('mol_already');
      return;
    }
    var m = MOLS[molIdx];
    var idx = -1;
    for (var i = 0; i < m.atoms.length; i++) {
      if (m.atoms[i].el === el && !molFilled[i]) { idx = i; break; }
    }
    if (idx < 0) {
      var has = m.atoms.some(function (a) { return a.el === el; });
      setMolMsg(has ? ('不需要更多' + MOL_ATOMS[el].name + '原子啦，看看还缺什么？')
                    : ('这个分子里没有' + MOL_ATOMS[el].name + '原子哦。'), 'bad');
      var pb = $('.pal[data-el="' + el + '"]');
      if (pb) { pb.classList.remove('shake'); void pb.offsetWidth; pb.classList.add('shake'); }
      tone([240, 190], 0.13);
      molSay((has ? 'mol_more_' : 'mol_none_') + el);
      return;
    }
    molFilled[idx] = true;
    var left = molFilled.filter(function (f) { return !f; }).length;
    if (left === 0) {
      molDone = true;
      solved[m.id] = true;
      renderMolMenu();
      renderMol();
      setMolMsg('🎉 太棒了！' + m.name + '分子做好啦！', 'ok');
      tone([523, 659, 784, 1047], 0.12);
      var cv = $('#molCanvas');
      cv.classList.remove('done'); void cv.offsetWidth; cv.classList.add('done');
      molSay('mol_done_' + m.id);
    } else {
      renderMol();
      setMolMsg('放对了！还缺 ' + left + ' 个原子，继续加油～', '');
      tone([520 + (m.atoms.length - left) * 70], 0.08);
      molSay('mol_rem_' + left);
    }
  }

  $('#btnMolReset').addEventListener('click', function () {
    selectMol(molIdx, true);
    tone([480, 560], 0.06);
  });

  /* ============================================================
   * 第五站：小挑战
   * ============================================================ */
  var CONCEPT_Q = [
    { q: '原子核里住着谁？', o: ['质子和中子', '质子和电子', '中子和电子'], why: '原子核由质子（带正电）和中子（不带电）组成。' },
    { q: '哪种粒子带正电？', o: ['质子', '中子', '电子'], why: '质子带正电，中子不带电，电子带负电。' },
    { q: '哪种粒子不带电？', o: ['中子', '质子', '电子'], why: '中子不带电，所以叫“中”子。' },
    { q: '哪种粒子在原子核外面飞快地绕圈？', o: ['电子', '质子', '中子'], why: '电子在原子核外面绕着转，跑得飞快。' },
    { q: '是什么决定了一种原子是什么元素？', o: ['质子的个数', '中子的个数', '电子的个数'], why: '质子数决定元素种类：1 个质子是氢，8 个质子是氧。' },
    { q: '电子带什么电？', o: ['负电', '正电', '不带电'], why: '电子带负电，质子带正电，正负相吸，所以电子绕着原子核转。' },
    { q: '一个水分子是由什么组成的？', o: ['2 个氢原子和 1 个氧原子', '1 个氢原子和 2 个氧原子', '2 个氢原子和 2 个氧原子'], why: '水的化学式是 H₂O：2 个氢原子 + 1 个氧原子。' },
    { q: '食盐（氯化钠）里有哪两种元素？', o: ['钠和氯', '氢和氧', '碳和氧'], why: '食盐的化学式是 NaCl，由钠和氯组成。' },
    { q: '下面哪个是稀有气体？', o: ['氦', '氧', '铁'], why: '氦是稀有气体，气球里装的就是它。' },
    { q: '我们呼吸最离不开哪种元素？', o: ['氧', '铁', '金'], why: '氧气就在空气里，我们每时每刻都在呼吸它。' },
    { q: '铅笔芯和钻石里都有哪种元素？', o: ['碳', '硅', '铝'], why: '铅笔芯和钻石都是碳做的，只是原子的排列不一样。' },
    { q: '能飞上天的气球里，装的是什么气体？', o: ['氦气', '氧气', '二氧化碳'], why: '氦气比空气轻，所以装满氦气的气球会飞起来。' },
    { q: '原子和分子，谁更大？', o: ['分子更大，它由原子组成', '原子更大', '一样大'], why: '原子手拉手组成分子，所以分子比单个原子大。' },
    { q: '水银温度计里的“水银”是什么元素？', o: ['汞', '银', '金'], why: '水银的学名是汞，它是常温下唯一呈液态的金属。' },
    { q: '空气中含量最多的气体是？', o: ['氮气', '氧气', '二氧化碳'], why: '氮气大约占空气的五分之四，氧气大约占五分之一。' }
  ];
  var FAMOUS = [1, 2, 3, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 19, 20, 26, 29, 30, 47, 50, 53, 79, 80, 82];
  var NAME_CLIP = {}, SYM_CLIP = {};
  FAMOUS.forEach(function (z) { var e = ELEMENTS[z - 1]; NAME_CLIP[e.name] = 'an_' + z; SYM_CLIP[e.sym] = 'as_' + z; });
  var CONCEPT_STEM_CLIP = {"原子核里住着谁？": "cq0", "哪种粒子带正电？": "cq1", "哪种粒子不带电？": "cq2", "哪种粒子在原子核外面飞快地绕圈？": "cq3", "是什么决定了一种原子是什么元素？": "cq4", "电子带什么电？": "cq5", "一个水分子是由什么组成的？": "cq6", "食盐（氯化钠）里有哪两种元素？": "cq7", "下面哪个是稀有气体？": "cq8", "我们呼吸最离不开哪种元素？": "cq9", "铅笔芯和钻石里都有哪种元素？": "cq10", "能飞上天的气球里，装的是什么气体？": "cq11", "原子和分子，谁更大？": "cq12", "水银温度计里的“水银”是什么元素？": "cq13", "空气中含量最多的气体是？": "cq14"};
  var CONCEPT_OPT_CLIP = {"质子和中子": "cop_0", "质子和电子": "cop_1", "中子和电子": "cop_2", "质子": "cop_3", "中子": "cop_4", "电子": "cop_5", "质子的个数": "cop_6", "中子的个数": "cop_7", "电子的个数": "cop_8", "负电": "cop_9", "正电": "cop_10", "不带电": "cop_11", "2 个氢原子和 1 个氧原子": "cop_12", "1 个氢原子和 2 个氧原子": "cop_13", "2 个氢原子和 2 个氧原子": "cop_14", "钠和氯": "cop_15", "氢和氧": "cop_16", "碳和氧": "cop_17", "氦": "an_2", "氧": "an_8", "铁": "an_26", "金": "an_79", "碳": "an_6", "硅": "an_14", "铝": "an_13", "氦气": "cop_18", "氧气": "cop_19", "二氧化碳": "cop_20", "分子更大，它由原子组成": "cop_21", "原子更大": "cop_22", "一样大": "cop_23", "汞": "an_80", "银": "an_47", "氮气": "cop_24"};

  function optClipKey(t) {
    t = String(t);
    if (CONCEPT_OPT_CLIP[t]) return CONCEPT_OPT_CLIP[t];
    if (NAME_CLIP[t]) return NAME_CLIP[t];
    if (SYM_CLIP[t]) return SYM_CLIP[t];
    if (/^\d+$/.test(t) && CLIPS['num_' + t]) return 'num_' + t;
    return null;
  }

  function quizQuestionParts(q) {
    var parts = ['q_num_' + (qi + 1)];
    if (q.stemKey) parts.push(q.stemKey);
    parts.push({ gap: 240 });
    var letters = ['opt_A', 'opt_B', 'opt_C'];
    q.opts.forEach(function (o, i) {
      var k = optClipKey(o);
      if (k) parts.push([letters[i], k]);
      if (i < q.opts.length - 1) parts.push({ gap: 180 });
    });
    return parts;
  }

  function playQuizQuestion() {
    if (qi >= quizList.length) return;
    playSeq(quizQuestionParts(quizList[qi]), 'quizQ');
  }

  function playQuizFeedback(ok, q) {
    if (ok) { playSeq(['fb_ok'], 'quizFb'); return; }
    var k = optClipKey(q.ans);
    var parts = ['fb_no', { gap: 80 }, 'fb_ans', { gap: 40 }];
    if (k) parts.push(k);
    playSeq(parts, 'quizFb');
  }

  $('#quizSpeak').addEventListener('click', function () {
    if (seqTag === 'quizQ') { seqStop(); return; }
    if (qi < quizList.length) playQuizQuestion();
  });

  var quizStarted = false, quizList = [], qi = 0, qScore = 0, qLocked = false, qResults = [];

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pickN(arr, n) { return shuffle(arr).slice(0, n); }
  function makeQ(text, correct, wrongs, why, stemKey) {
    var opts = shuffle([correct].concat(wrongs));
    return { text: text, opts: opts, ans: correct, why: why, stemKey: stemKey || null };
  }
  function numOptions(ans) {
    var set = [ans];
    var deltas = shuffle([1, -1, 2, -2, 3, -3, 10, -10]);
    for (var i = 0; i < deltas.length && set.length < 3; i++) {
      var v = ans + deltas[i];
      if (v > 0 && set.indexOf(v) < 0) set.push(v);
    }
    var guard = 1;
    while (set.length < 3 && guard < 50) {
      var r = ans + guard; guard++;
      if (set.indexOf(r) < 0) set.push(r);
    }
    return shuffle(set);
  }

  function genElementQuestions() {
    var kinds = pickN(['sym2name', 'name2sym', 'protons', 'electrons', 'neutrons', 'category'], 4);
    var out = [];
    kinds.forEach(function (kind) {
      var info = ELEMENTS[FAMOUS[Math.floor(Math.random() * FAMOUS.length)] - 1];
      if (kind === 'sym2name') {
        var wrongs = pickN(FAMOUS.filter(function (z) { return z !== info.z; }), 2).map(function (z) { return ELEMENTS[z - 1].name; });
        out.push(makeQ('元素符号「' + info.sym + '」代表哪种元素？', info.name, wrongs, info.sym + ' 就是' + info.name + '的符号。', 'est_sym_' + info.z));
      } else if (kind === 'name2sym') {
        var wrongs2 = pickN(FAMOUS.filter(function (z) { return z !== info.z; }), 2).map(function (z) { return ELEMENTS[z - 1].sym; });
        out.push(makeQ('「' + info.name + '」的元素符号是哪个？', info.sym, wrongs2, info.name + '的元素符号是 ' + info.sym + '。', 'est_n2s_' + info.z));
      } else if (kind === 'protons') {
        out.push({ text: '一个「' + info.name + '」原子有几个质子？', opts: numOptions(info.z), ans: info.z, stemKey: 'est_p_' + info.z,
                   why: '原子序数是 ' + info.z + '，质子数也是 ' + info.z + ' 个。' });
      } else if (kind === 'electrons') {
        out.push({ text: '一个「' + info.name + '」原子有几个电子？', opts: numOptions(info.z), ans: info.z, stemKey: 'est_e_' + info.z,
                   why: '不带电的原子，电子数和质子数一样多，都是 ' + info.z + ' 个。' });
      } else if (kind === 'neutrons') {
        var pool = FAMOUS.filter(function (z) { return ELEMENTS[z - 1].neutrons > 0; });
        info = ELEMENTS[pool[Math.floor(Math.random() * pool.length)] - 1];
        out.push({ text: '一个「' + info.name + '」原子里大约有几个中子？', opts: numOptions(info.neutrons), ans: info.neutrons, stemKey: 'est_n_' + info.z,
                   why: '质量数约 ' + info.mass + '，中子数 ≈ ' + info.mass + ' − ' + info.z + ' = ' + info.neutrons + ' 个。' });
      } else {
        var catQ = pickN([
          { c: 'metal', t: '下面哪个是金属？' },
          { c: 'noble', t: '下面哪个是稀有气体？' },
          { c: 'nonmetal', t: '下面哪个是非金属？' }
        ], 1)[0];
        var rightZ = pickN(FAMOUS.filter(function (z) { return ELEMENTS[z - 1].cat === catQ.c; }), 1)[0];
        var otherZ = pickN(FAMOUS.filter(function (z) {
          var c = ELEMENTS[z - 1].cat;
          return c !== catQ.c && c !== 'half';
        }), 2);
        var ri = ELEMENTS[rightZ - 1];
        out.push(makeQ(catQ.t, ri.name, otherZ.map(function (z) { return ELEMENTS[z - 1].name; }),
                       ri.name + '是' + CATS[ri.cat].name + '。', 'est_cat_' + catQ.c));
      }
    });
    return out;
  }

  function startQuiz() {
    stopVoice();
    quizStarted = true;
    var cq = pickN(CONCEPT_Q, 4).map(function (c) { return makeQ(c.q, c.o[0], c.o.slice(1), c.why, CONCEPT_STEM_CLIP[c.q]); });
    var eq = genElementQuestions();
    quizList = shuffle(cq.concat(eq));
    qi = 0; qScore = 0; qLocked = false; qResults = [];
    $('#qScore').textContent = '0';
    renderQuestion();
  }

  function renderQuestion() {
    var body = $('#quizBody');
    if (qi >= quizList.length) { renderResult(); return; }
    qLocked = false;
    var q = quizList[qi];

    var prog = $('#qProgress');
    clearNode(prog);
    quizList.forEach(function (_, i) {
      var d = document.createElement('div');
      d.className = 'qdot' + (i < qi ? (qResults[i] ? ' ok' : ' no') : i === qi ? ' cur' : '');
      prog.appendChild(d);
    });

    var keys = ['A', 'B', 'C', 'D'];
    var html = '<div class="quiz-q"><small>第 ' + (qi + 1) + ' 题 / 共 ' + quizList.length + ' 题</small>' + q.text + '</div><div class="quiz-opts">';
    q.opts.forEach(function (o, i) {
      html += '<button class="qopt" data-i="' + i + '"><span class="k">' + keys[i] + '</span><span>' + o + '</span></button>';
    });
    html += '</div><div class="quiz-fb" id="qFb"></div>' +
            '<div class="quiz-foot"><button class="btn primary" id="qNext" disabled>' +
            (qi === quizList.length - 1 ? '看看成绩 →' : '下一题 →') + '</button></div>';
    body.innerHTML = html;

    $$('.qopt', body).forEach(function (b) {
      b.addEventListener('click', function () { answerQuestion(+b.dataset.i); });
    });
    $('#qNext', body).addEventListener('click', function () { qi++; renderQuestion(); });
    playQuizQuestion();
  }

  function answerQuestion(i) {
    if (qLocked) return;
    qLocked = true;
    var q = quizList[qi];
    var ok = String(q.opts[i]) === String(q.ans);
    qResults[qi] = ok;

    $$('#quizBody .qopt').forEach(function (b) {
      var idx = +b.dataset.i;
      b.disabled = true;
      if (String(q.opts[idx]) === String(q.ans)) b.classList.add('right');
      else if (idx === i) b.classList.add('wrong');
      else b.classList.add('gone');
    });

    var fb = $('#qFb');
    if (ok) {
      qScore++;
      fb.className = 'quiz-fb ok';
      fb.textContent = '🎉 答对啦！' + q.why;
      tone([660, 880], 0.1);
    } else {
      fb.className = 'quiz-fb no';
      fb.textContent = '💪 再想想～正确答案是「' + q.ans + '」。' + q.why;
      tone([240, 190], 0.14);
    }
    $('#qScore').textContent = qScore;
    var nx = $('#qNext');
    nx.disabled = false;
    nx.textContent = (qi === quizList.length - 1) ? '看看成绩 →' : '下一题 →';
    playQuizFeedback(ok, q);
  }

  function renderResult() {
    stopVoice();
    clearNode($('#qProgress'));
    var total = quizList.length, s = qScore;
    var stars = s >= total ? 3 : s >= total - 2 ? 2 : s >= total - 4 ? 1 : 0;
    var title = stars === 3 ? '太厉害了！你是小小化学家！' :
                stars === 2 ? '真棒！再练一练就更厉害了！' :
                stars === 1 ? '不错哦！再来一次会更好！' : '别灰心，多试几次就记住啦！';
    var emoji = stars === 3 ? '🏆' : stars === 2 ? '🎖️' : stars === 1 ? '🌟' : '💪';
    var starHtml = '';
    for (var i = 0; i < 3; i++) starHtml += '<span class="' + (i < stars ? '' : 'off') + '">⭐</span>';
    $('#quizBody').innerHTML =
      '<div class="quiz-result"><div class="big">' + emoji + '</div><div class="stars">' + starHtml + '</div>' +
      '<div class="rtitle">' + title + '</div>' +
      '<div class="rtext">你答对了 ' + s + ' 题，一共 ' + total + ' 题</div>' +
      '<button class="btn primary" id="qAgain">🔄 再来一次</button></div>';
    $('#qAgain').addEventListener('click', startQuiz);
    tone([523, 659, 784, 1047], 0.12);
  }

  /* ============================================================
   * 初始化
   * ============================================================ */
  setAtom(1, 0, 1);
  renderMolMenu();
  selectMol(0);

  // 支持 #atom / #table / #mol / #quiz 直接打开对应页面
  var startPage = (location.hash || '').replace('#', '');
  if (startPage) {
    var startTab = $('.tab[data-page="' + startPage + '"]');
    if (startTab) startTab.click();
  }

/* ---- 嵌入「好奇星球」壳时与父页面通信（独立打开时无副作用） ---- */
// Some WebKit builds have HTML audio but no Web Audio. Keep one player
// across clips to retain the original touch gesture's playback permission.
if(!window.AudioContext&&!window.webkitAudioContext){
  const player=new Audio()
  const cancelSequence=seqStop
  seqStop=function(){
    player.pause()
    player.onended=player.onerror=null
    cancelSequence()
  }
  playSeq=function(parts,tag){
    stopVoice()
    const token=seqToken,ops=normSeq(parts)
    seqTag=tag
    updateSeqBtns()
    function next(){
      if(token!==seqToken)return
      const op=ops.shift()
      if(!op)return seqStop()
      if(op.gap!=null){setTimeout(next,op.gap);return}
      if(!CLIPS[op.key])return seqStop()
      player.src=CLIPS[op.key]
      player.onended=next
      player.onerror=()=>{if(token===seqToken)seqStop()}
      player.play().catch(()=>{if(token===seqToken)seqStop()})
    }
    next()
  }
}
window.planet={
  voiceLabel(){return voicePlaying||seqTag||voiceSeqOn?'停一下':'听一听'},
  stop:stopVoice,
  read(){
    if(voicePlaying||seqTag){stopVoice();return true}
    const page=$('.tab.active').dataset.page
    if(overlay.classList.contains('open'))$('#mSpeak').click()
    else if(page==='what')$('#listenAll').click()
    else if(page==='atom')playVoice('el'+atomState.p)
    else if(page==='mol')$('#molListen').click()
    else if(page==='quiz')$('#quizSpeak').click()
    else return false
    return true
  },
  state(){
    const tab=$('.tab.active')
    const element=overlay.classList.contains('open')?curZ:0
    const title=element?ELEMENTS[element-1].name+' · '+ELEMENTS[element-1].sym:
      tab.dataset.page==='atom'?ELEMENTS[atomState.p-1].name+'原子':
      tab.dataset.page==='mol'?$('#molTitle').textContent.trim():tab.textContent.trim()
    return {page:tab.dataset.page,title,
      atom:{...atomState},element,molIdx,filled:molFilled.slice(),y:scrollY}
  },
  open(s){
    const tab=Array.from(tabs).find(t=>t.dataset.page===s.page)
    if(s.atom&&atomChoices[s.atom.p-1])setAtom(s.atom.p,s.atom.n,s.atom.e)
    if(s.page==='mol'&&MOLS[s.molIdx]){
      selectMol(s.molIdx,false)
      if(s.filled?.length===molFilled.length){
        molFilled=s.filled.slice()
        molDone=molFilled.every(Boolean)
      }
    }
    tab?.click()
    if(s.element)openElement(s.element)
    requestAnimationFrame(()=>scrollTo(0,s.y||0))
  }
}

})();
