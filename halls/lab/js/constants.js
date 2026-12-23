
/* js/constants.js */
'use strict';

/* constants.js: 常量、图标、元件类型与尺寸等 */

/* ============ 常量与数据 ============ */
/*
 * 版本戳只有这一处是源头，标题由它在 init() 里拼出来。
 * 之前标题里手写死了一个 build 0927-0925，改到 10-30 早就对不上了——
 * 两处各写一遍必然走散，留一个常量就够。
 */
/*
 * 用户手工调好、固定下来的布局（点「导出」把文本发给维护者，由维护者写回页面）。
 * key = s<样板号>/l<关卡号> + ":p"(竖屏)/":l"(横屏)，内容和本机草稿同构：
 *   t  元件类型（还原时校验）
 *   d  相对默认布局的偏移，按设计画布宽高归一化
 *   s  元件朝向
 * 还原时这里的优先级高于本机 localStorage 草稿。
 */
const LAYOUT_FIX = {"s30:p":{"t":["ac","diode","diode","diode","diode","capacitor","bulb"],"d":[[-0.034,0.027],[0,0],[0,-0.135],[-0.034,-0.135],[-0.034,-0.243],[-0.103,-0.378],[0.414,-0.243]],"s":[90,0,90,90,0,360,0],"m":"p"},"s0:p":{"t":["battery","spdt","spdt","bulb"],"d":[[-0.375,0.108],[-0.625,0.243],[0.5,0],[1.125,-0.459]],"s":[540,0,180,270],"m":"p"},"s1:p":{"t":["battery","spdt","bulb","bulb"],"d":[[0.045,0.184],[0.091,0.053],[0.409,-0.395],[-0.045,-0.289]],"s":[540,0,0,0],"m":"p"},"s2:p":{"t":["battery","resistor","ldr","npn","bulb","torch"],"d":[[0,0.243],[0.037,-0.676],[0.037,-0.027],[0,0.081],[0,0.162],[0.185,0.243]],"s":[270,90,90,0,90,180],"m":"p"},"s3:p":{"t":["battery","ldr","resistor","npn","bulb","torch"],"d":[[0,0.162],[-0.037,-0.73],[-0.037,-0.081],[0,0.054],[0,0.108],[0.111,-0.189]],"s":[270,90,90,0,90,180],"m":"p"},"s4:p":{"t":["battery","resistor","npn","motor"],"d":[[-0.034,0.139],[0.103,-0.389],[0,0.003],[0.005,0.191]],"s":[270,0,0,90],"m":"p"},"s9:p":{"t":["battery","battery","bulb"],"d":[[-0.875,0.222],[0.625,-0.194],[-0.125,-0.389]],"s":[450,270,0],"m":"p"},"s6:p":{"v":2,"t":["battery","switch","resistor","capacitor","resistor","ledR"],"d":[[0.091,0.083],[0.136,0.306],[0.591,0.306],[0.727,0.083],[0.545,0.556],[0.318,0.444]],"s":[540,0,0,180,0,630],"o":[{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":100,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":220,"val":4700,"closed":true,"side":"R1","mirror":false},{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false}],"m":"p"},"s7:p":{"t":["battery","resistor","resistor","resistor","ledR","ledG","ledB"],"d":[[-0.308,0.131],[0.133,0.158],[-0.233,-0.105],[-0.6,0.026],[0.467,-0.211],[0.1,-0.474],[-0.267,-0.342]],"s":[540,0,0,0,0,0,0],"m":"p"},"s8:p":{"t":["battery","ledR","ledG","ledB"],"d":[[0,0.211],[-0.875,0.105],[0,-0.132],[0.875,-0.395]],"s":[540,0,0,0],"m":"p"},"s10:p":{"t":["battery","resistor","ic555","resistor","capacitor","resistor","ledR"],"d":[[-0.4,-0.028],[0.6,-0.139],[0,0.056],[0.7,-0.056],[0.067,-0.111],[-0.133,-0.25],[0.1,0]],"s":[540,0,0,90,0,0,90],"m":"p"},"s11:p":{"t":["battery","resistor","resistor","ldr","resistor","opamp","resistor","ledR","torch"],"d":[[0.033,0.026],[0.1,-0.105],[0.5,-0.342],[0,0.368],[0.233,-0.237],[-0.367,-0.053],[0.267,-0.316],[0.033,-0.421],[-0.733,0.868]],"s":[540,0,0,360,0,0,0,270,270],"m":"p"},"s12:p":{"t":["battery","buzzer","mic","resistor","diode","speaker"],"d":[[0.045,0.026],[-0.545,0.132],[0.045,0.237],[0.409,-0.368],[-0.045,0],[0.136,-0.553]],"s":[540,0,0,270,0,270],"m":"p"},"s13:p":{"t":["battery","resistor","ledR"],"d":[[-0.5,0.158],[0,0],[0.75,-0.474]],"s":[540,0,270],"m":"p"},"s14:p":{"t":["ac","bulb"],"d":[[0,0.136],[0,-0.227]],"s":[360,0],"m":"p"},"s15:p":{"t":["ac","capacitor","bulb"],"d":[[0.125,0.237],[-0.5,0],[0.625,-0.368]],"s":[360,0,0],"m":"p"},"s16:p":{"t":["ac","diode","bulb"],"d":[[-0.375,0.184],[-0.5,0],[0.625,-0.368]],"s":[360,0,0],"m":"p"},"s17:p":{"t":["battery","diode","bulb"],"d":[[0.375,0.333],[-0.75,-0.083],[-0.125,-0.25]],"s":[540,0,0],"m":"p"},"s18:p":{"t":["battery","ammeter","rheo","bulb"],"d":[[0.5,0.194],[0,0.278],[-1,-0.111],[-0.625,-0.611]],"s":[720,180,0,0],"m":"p"},"s22:p":{"t":["battery","voltmeter","bulb"],"d":[[-0.125,0.184],[-0.395,-0.027],[0.875,-0.395]],"s":[540,0,0],"m":"p"},"s25:p":{"t":["battery","resistor","resistor","resistor","rgbLed"],"d":[[0,-0.189],[0,0.054],[0,0.027],[-0.036,0.027],[0,-0.486]],"s":[270,0,90,90,0],"m":"p"},"s26:p":{"t":["battery","key","buzzer"],"d":[[-0.75,0.158],[-0.362,-0.023],[0.75,-0.395]],"s":[540,0,0],"m":"p"},"s27:p":{"t":["battery","spdt","spdt","motor"],"d":[[0.318,0.243],[-0.045,-0.162],[0,-0.162],[0.318,-0.189]],"s":[990,180,720,360],"m":"p"},"s28:p":{"t":["battery","resistor","bulb","resistor","bulb"],"d":[[-0.045,0],[0,0],[0.409,-0.368],[-0.455,-0.184],[0.091,-0.632]],"s":[540,0,360,0,270],"m":"p"},"s29:p":{"t":["battery","resistor","resistor","rgbLed"],"d":[[0.407,0.079],[0.261,-0.001],[0.037,-0.105],[0.556,-0.5]],"s":[270,0,90,0],"m":"p"},"s31:p":{"t":["battery","switch","switch","and","resistor","ledR"],"d":[[0,0],[0.034,-0.184],[0.034,-0.105],[-0.103,-0.105],[0.517,-0.474],[0.103,-0.579]],"s":[270,90,0,0,360,540],"m":"p"},"s32:p":{"t":["battery","switch","key","dff","resistor","ledR"],"d":[[-0.5,0],[0,0.053],[-0.496,-0.066],[0.227,-0.158],[0.727,-0.579],[-0.091,-0.763]],"s":[540,0,0,0,270,180],"m":"p"},"s23:p":{"t":["battery","spdt","pnp","bulb"],"d":[[0.071,0],[0.429,-0.143],[0.679,-0.714],[0.179,0.029]],"s":[0,180,0,90],"m":"p"},"s33:p":{"v":2,"t":["clk","cnt4","dec7","seg7","resistor"],"d":[[0.091,0.053],[0.091,0.368],[0.455,0.342],[0.773,0.342],[0.455,0.632]],"s":[270,0,0,0,0],"o":[{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":0,"val":1,"closed":true,"side":"R1","mirror":false}],"m":"p"},"s33:l":{"v":2,"t":["clk","cnt4","dec7","seg7","resistor"],"d":[[0.142,0.343],[0.325,0.377],[0.529,0.343],[0.793,0.343],[0.529,0.72]],"s":[540,0,0,0,0],"o":[{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false},{"ohm":220,"val":1,"closed":true,"side":"R1","mirror":false}],"m":"l"}};
const BUILD = '1217-1121';
/*
 * 状态心跳：每 250ms 重算一次并刷新显示。连线、拖动、点按的回调里虽然都调了
 * evaluate，但只要有一条路径时序不对，画面就会停在旧状态——只能靠拖动元件
 * "撞"一下才更新。与其逐条排查回调，不如加一道保险：无论什么原因导致
 * 状态滞后，250ms 内必然被这次重算纠正。拖拽进行中不插手。
 */
/*
 * 电路签名监视：只在'电路真的变了'时重算一次。连线、拖动、点按的回调里

 * 本来就各有 evaluate，这里不替代它们，只兜住某条路径漏发 evaluate 的口子：

 * 签名（元件数/连线数/每个元件的位置阻值开合烧毁）一变就 evaluate（含 simKick）。

 * 盲心跳每 250ms 白算一次不优雅；签名变了才算，是监视不是轮询。

 */
let stateSig = '';
function circuitSig() {
  let t = parts.length + '|' + links.length + '|';
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    t += p.id + p.x + p.y + (p.spin || 0) + p.ohm + p.val + (p.closed ? 1 : 0) + (p.burnt ? 1 : 0) + ';';
  }
  for (let i = 0; i < links.length; i++) t += links[i].a + links[i].b + ';';
  return t;
}
setInterval(function () {
  if (drag) return;
  const sig = circuitSig();
  if (sig !== stateSig) { stateSig = sig; evaluate(); }
}, 250);

const SIZE = 104;   // 默认元件尺寸（也用作占位、网格吸附的基准）
/*
 * 少数集成块要更大的画布：3-8 译码器右边竖排 8 个输出，104 高根本放不下
 * （端子圆点直径 14 px，间距得留 18 px 以上）。这里按类型覆盖，
 * 其余元件一律走默认值，所以整页的布局、吸附、走线都没受影响。
 */
const SIZES = { ic138: { w: 104, h: 200 }, cnt4: { w: 104, h: 150 }, seg7: { w: 136, h: 200 }, dec7: { w: 104, h: 200 } };
function sizeOf(p) { return (p && SIZES[p.type]) || { w: SIZE, h: SIZE }; }
const GRID = 24;

/*
 * 逻辑坐标 / 展示缩放 / 设计画布
 * -----------------------------
 * 元件坐标、端子位置、走线路径、网格点全部只认「逻辑坐标」。逻辑画布的尺寸
 * 等于画布的 CSS 尺寸除以展示缩放，跟屏幕多大没有直接关系：
 *
 *   view.s     展示缩放（0 < s ≤ 1），只加在三个图层的 transform 上
 *   view.w/h   逻辑画布宽高 = 画布 CSS 尺寸 / view.s
 *
 * 为什么要这一层：手机竖屏的画布只有三百多像素宽，元件还是 104 px、端子还要
 * 往外支出去 23 px，两三个元件一摆就顶到边上，圆点被裁掉半个。整块画布等比
 * 缩小能让"元件占画布的比例"回到设计时的样子。
 *
 * 关键在于缩放加在容器（图层）上，而不是去改元件的 x/y 或者 SIZE：
 * 元件、端子圆点、连线端点、网格点都是同一个 transform 的孩子，一起缩，
 * 互相之间没有任何相对位移。只要几何计算全用逻辑坐标、指针事件入口全走
 * toBoard() 换算，缩完之后接线头一个像素都不会漂。
 *
 * 在这之上还有一层「设计画布」frame：样板/关卡的 preload 是 0~1 的归一化
 * 坐标，必须还原到一个**固定尺寸**的设计画布里才不会变形。原来直接乘当前
 * 画布的宽高，横屏压扁、竖屏拉长，元件还因为本体不缩而互相压住。现在改成
 * 先还原到设计画布、再把适配框等比塞进逻辑画布并居中（framePos()），
 * 于是任何窗口尺寸下都是同一张图的等比缩放，形状绝不改变。
 */
const FRAME_W = 1180, FRAME_H = 700;   // 默认设计画布：样板/关卡就是照这个画的
/*
 * frame.w/h   设计画布尺寸（归一化坐标乘它才还原成设计 px）
 * frame.fit   适配框：设计画布里真正要塞进屏幕的那一块，见 fitBoxOf()
 * frame.ox/oy 适配框左上角在逻辑画布里的位置（含 fit 在设计画布里的偏移）
 */
let frame = { w: FRAME_W, h: FRAME_H, fit: null, ext: null, ox: 0, oy: 0 };
const view = { s: 1, w: FRAME_W, h: 420 };

/*
 * 元件表。键的顺序就是元件盒里的顺序，按"电源（电池 / 交流）→ 会亮的 → 会动的 → 控制
 * → 无源（电阻 / 滑动变阻器 / 二极管 / 电感 / 电容）→ 测量（电流表 / 电压表）
 * → 传感器（光敏电阻 / 麦克风）→ 三极管 → 光耦 / 运放 / 555"排下来，27 件排成两列
 * （竖屏时是一条横向滚动带），同类的排在一起，孩子找东西时是按用途找而不是按字母找。
 * 成对的元件刻意排在同一行的左右两格：NPN / PNP、电流表 / 电压表、光敏电阻 / 麦克风、
 * 光耦 / 运放——搭电路时这两样总是一起用（H 桥要两种极性的管子，量电压电流要两只表）。
 */
const TYPES = {
  battery:  { name: '电池',   role: 'power',  desc: '提供电能，是电路的动力源' },
  ac:       { name: '交流电源', role: 'power', desc: '正弦交流电：电压每秒来回摆，灯泡会一亮一暗。峰值 5 V，和电池一样；点一下换频率 0.5 / 1 / 2 / 5 / 10 / 50 / 60 Hz' },
  bulb:     { name: '小灯泡', role: 'load',   desc: '有电流通过就会发光' },
  ledR:     { name: '红灯',   role: 'load',   desc: '红色 LED，正向压降约 1.9 V。左边带 + 的那端是正极' },
  ledG:     { name: '绿灯',   role: 'load',   desc: '绿色 LED，正向压降约 2.1 V，比红光要多吃一点电压' },
  ledB:     { name: '蓝灯',   role: 'load',   desc: '蓝色 LED，正向压降约 3.0 V，同样的电阻下它最暗' },
  rgbLed:   { name: 'RGB 灯', role: 'load',   desc: '三色 LED：R / G / B 三路各接一根，亮度独立；三路一起亮就是白光' },
  motor:    { name: '小马达', role: 'load',   desc: '通电就转，可以带风扇' },
  buzzer:   { name: '蜂鸣器', role: 'load',   desc: '通电就响，会发出滴滴声' },
  speaker:  { name: '喇叭',   role: 'load',   desc: '通电就发声，声音大小跟着电流走' },
  'switch': { name: '开关',   role: 'gate',   desc: '控制电路通断的小门' },
  spdt:     { name: '双掷开关', role: 'gate',  desc: '一个开关，可以拨向上下两条路中的一条' },
  key:      { name: '电键',   role: 'gate',   desc: '按住才导通，松手就断——电报就是这样一下一下发出去的' },
  resistor: { name: '电阻',   role: 'wire',   desc: '限制电流大小，保护元件' },
  rheo:     { name: '滑动变阻器', role: 'limit', desc: '滑片能滑的电阻：往左滑阻值变小、往右滑变大。串在回路里就能连续调光、调速。点一下元件换规格：20 Ω / 200 Ω / 2 kΩ' },
  diode:    { name: '二极管', role: 'wire',   desc: '只让电流单向通过：左边 + 进、右边 − 出，压降约 0.7 V。接反了整条路就断' },
  inductor: { name: '电感',   role: 'wire',   desc: '线圈。通直流时它就是一根导线，几乎不挡电流' },
  capacitor:{ name: '电容',   role: 'wire',   desc: '两块板中间隔着绝缘层。直流电过不去，串在回路里就断了' },
  ammeter:  { name: '电流表', role: 'meter',  desc: '串联在回路里量电流，单位 mA / A。左边 + 是正接线柱，电流从 + 进读数才是正的。它内阻极小——并联在电池两端等于把电池短路' },
  voltmeter:{ name: '电压表', role: 'meter',  desc: '并联在元件两端量电压。左边 + 是正接线柱。它内阻极大，串进回路里等于把电断掉——这是它和电流表最大的区别' },
  ldr:      { name: '光敏电阻', role: 'wire', desc: '光照越强阻值越小。把它拖到亮着的灯旁边试试' },
  mic:      { name: '麦克风',  role: 'wire', desc: '驻极体麦克风：周围越吵阻值越小。配合一个偏置电阻，就得到随声音变化的电压' },
  npn:      { name: 'NPN',    role: 'gate',   desc: '三极管：基极来一点小电流，集电极就能过一股大电流' },
  pnp:      { name: 'PNP',    role: 'gate',   desc: '三极管：和 NPN 反过来，基极电位被拉低才导通' },
  opto:     { name: '光耦',   role: 'gate',   desc: '光耦：左边是发光管（A 进 K 出），右边是光敏三极管（C 上 E 下）。两边不导电，只靠光传信号' },
  opamp:    { name: '运放',   role: 'gate',   desc: '运算放大器：正输入比负输入高，输出就拉高。当比较器用最直观' },
  ic555:    { name: '555',    role: 'gate',   desc: '定时器芯片：2/6 脚上的电压在 1/3 和 2/3 电源之间来回，输出就高低翻转，接 RC 就能自己闪' },
  /*
   * 手电筒是唯一一个不接电的元件：它不参与电路，只负责照亮光敏电阻。
   * 之所以要它：光控那两个样板以前只能拿一盏亮着的灯当太阳，孩子得先把灯接亮
   * 才能演示天黑，很绕。有了手电筒，把光挪开就是一个纯粹的动作。
   */
  torch:    { name: '手电筒', role: 'source', desc: '不用接电的光源。点一下开、再点一下关；拖到光敏电阻旁边就是太阳，拖远就是天黑' },
  /*
   * 逻辑门：A / B 是输入（左），Y 是输出（右），G 是公共端（下）。
   * G 必须接回电池负极——输出电平是相对 G 而言的，这和真实芯片要接 GND 是一回事。
   * 输入内部对 G 各挂一只 1 MΩ：不接线时读 0（低），不会被"悬空"这种玄学卡住。
   * 输出高电平固定 5 V（本页的电源只有 5 V），串 150 Ω 内阻。
   */
  and:      { name: '与门',   role: 'gate',   desc: '两个输入都是高，输出才高——"两个开关都按下才通电"。G 接负极，A / B 接输入，Y 是输出' },
  or:       { name: '或门',   role: 'gate',   desc: '任意一个输入是高，输出就高——"随便按哪个开关都会亮"。G 接负极，A / B 接输入，Y 是输出' },
  not:      { name: '非门',   role: 'gate',   desc: '输入高它就低、输入低它就高，是最简单的"反向器"。G 接负极，A 接输入，Y 是输出' },
  xor:      { name: '异或门', role: 'gate',   desc: '两个输入不一样时输出才高——"只有一边有电才亮"。G 接负极，A / B 接输入，Y 是输出' },
  mux:      { name: '2 选 1', role: 'gate',   desc: '数据选择器：S 是低就放 A 过去，S 是高就放 B 过去。等于一个不用手的开关，也是"地址选信号"的第一课' },
  dff:      { name: 'D 触发器', role: 'gate', desc: '有记忆的元件：时钟从低跳到高的那一瞬间，把 D 抓进来记住，Q 就一直保持。按一下亮、松开还亮' },
  ic138:    { name: '3-8 译码器', role: 'gate', desc: '三个地址位 A/B/C 拼成 0~7，只有对应的那一路输出低（其余都是高）——"用数字选线"。输出低有效，LED 要反着接才亮。G 接负极' },
  cnt4:     { name: '计数器', role: 'gate', desc: '每来一个时钟上升沿就加一，Q3~Q0 是四位二进制（Q0 最轻）。RST 接高就清零。接上数码管就能看见数字往上走' },
  seg7:     { name: '数码管', role: 'load', desc: '八根段码脚：a b c d e f g 和 dp（小数点）。哪一段接高电平，哪一段就亮；G 是公共端，接负极' },
  dec7:     { name: 'BCD 译码器', role: 'gate', desc: '四位二进制进（1 / 2 / 4 / 8），七段码出：数字几就点亮对应的几段。它和数码管是一对，中间要接七根线' },
  clk:      { name: '方波时钟', role: 'power', desc: '会自己翻的电源：前半周期 5 V、后半周期 0 V，左边是正极。点一下换频率 0.5 / 1 / 2 / 5 / 10 Hz，给触发器和计数器当心跳' },
  /*
   * 电源轨：单端符号。VCC 是对地的固定电压源，GND 是地节点。
   * 复杂数字电路不用再拖电池：VCC 接芯片供电脚、GND 接公共端即可。
   * 点一下 VCC 可换 3.3 / 5 / 9 / 12 V。
   */
  vcc:      { name: 'VCC', role: 'power', desc: '电源正轨：对地输出固定电压。点一下换 3.3 / 5 / 9 / 12 V。和 GND 一对用，复杂电路就不用再拖电池' },
  gnd:      { name: 'GND', role: 'power', desc: '地：所有 GND 符号电气上连在一起，电位为 0。芯片的 G、负载的负极都接到它' },
};

/*
 * 三色 LED 的差异只有三处：镜片颜色、正向压降、光晕颜色。
 * 正向压降是真实差别——红光约 1.9 V、绿光 2.1 V、蓝光要 3.0 V，
 * 所以在同一个 5 V + 220 Ω 的电路里，蓝灯会比红灯明显暗一截。
 * 这个差别孩子看得出来，正好是一次"不同颜色的灯需要的电压不一样"的直观教学。
 */
const LED_KIND = {
  ledR: { vf: 1.9, lens: '#FF8A9C', edge: '#D33256' },
  ledG: { vf: 2.1, lens: '#8FE0A8', edge: '#2A9B55' },
  ledB: { vf: 3.0, lens: '#8FB4F2', edge: '#2F5EB8' }
};
function isLED(type) { return type === 'ledR' || type === 'ledG' || type === 'ledB'; }
/*
 * 二极管和 LED 在电路上是同一类东西（单向导通的正向结），只是二极管不发光、压降更低。
 * 所以求解器里共用一套"猜通断 + 自洽校验"的机制，只有 vf 和导通电阻不同。
 */
const V_DIODE = 0.7;    // 硅二极管正向压降
const R_DIODE = 0.5;    // 导通后的等效电阻，比 LED 小得多
function isDiodeLike(type) { return isLED(type) || type === 'diode'; }

/*
 * 电阻的可选阻值，从小到大排列。点一下换到下一档，走到底回到 1Ω。
 *
 * p.ohm 存的是阻值本身，不是下标。这份表从 4 档涨到 10 档，以后还会变——
 * 存下标的话，表一变，存档里的旧下标和关卡预置就会悄悄指到别的档位上去。
 */
const OHMS = [0, 1, 10, 100, 220, 1000, 4700, 10000, 20000, 50000, 100000];
/*
 * 0 Ω 是占位档：当导线用，专门给"这里以后要补个元件"的位置站岗。
 * 求解器里导纳按 1/max(R, 0.05) 算，0 Ω 等效 0.05 Ω 的小电阻，矩阵不会除零。
 */

/*
 * 四色环的十种颜色，外加 -1 对应的金环（倍率 ×0.1，标 1Ω 这种小于 10Ω 的值要用）。
 * 真实电阻就是这么标阻值的，颜色和数字的对应关系也是国际通用的。
 */
const BAND_COLORS = {
  '-1': '#C9A227', 0: '#2E2A26', 1: '#7B4B23', 2: '#D94F45', 3: '#E07B27',
  4: '#E3B93C', 5: '#3F9B55', 6: '#3457A8', 7: '#7C4FA0', 8: '#8A8F96', 9: '#F2EDE6'
};

function ohmIdx(p) {
  const v = p && p.ohm;
  const i = OHMS.indexOf(v);
  return i >= 0 ? i : 3;   // 认不出来就退回 220Ω，别让元件显示成空白
}
function ohmOf(p) { return OHMS[ohmIdx(p)]; }
function ohmLabel(v) { return v >= 1000 ? (v / 1000) + 'kΩ' : v + 'Ω'; }

/*
 * 阻值 → 三根色环：两位有效数字 + 倍率。手写一张表管不了 10 档，
 * 而且以后再加值还得同步维护；直接算就不会错：
 *   1Ω  → 1 0 ×0.1(金)   10Ω → 1 0 ×1(黑)    220Ω → 2 2 ×10(棕)
 *   1kΩ → 1 0 ×100(红)   4.7kΩ → 4 7 ×100(红)
 */
function bandsOf(v) {
  if (v <= 0) return [0, 0, 0];   // 0Ω 跳线：三道黑环。0 乘 10 还是 0，下面的循环会卡死
  let exp = 0, x = v;
  while (x >= 100) { x /= 10; exp++; }
  while (x < 10) { x *= 10; exp--; }
  const two = Math.round(x);
  return [Math.floor(two / 10), two % 10, exp];
}

/*
 * RGB 灯镜片颜色。关键是**色相和亮度要分开算**：
 * 直接按亮度加权会出事——暗红 (0.45,0,0) 加暗绿 (0,0.42,0) 得到 (158,152,0)，
 * 是一坨橄榄色，而不是"暗一点的黄"。孩子的直觉是"红+绿=黄"，所以必须先归一化出纯色相，
 * 再用"混入比例"单独表达明暗。全灭时回到本体那种冷灰色（真实的 RGB 灯灭的时候就是清透的）。
 */
const RGB_BODY = [231, 226, 236];
function mixRGB(br, bg, bb) {
  const mx = Math.max(br, bg, bb);
  if (mx <= 0.004) return RGB_BODY;
  const k = 255 / mx;
  const hue = [Math.round(br * k), Math.round(bg * k), Math.round(bb * k)];
  const a = 0.28 + 0.72 * Math.min(1, Math.pow(mx, 0.8));
  return [0, 1, 2].map(function (i) { return Math.round(RGB_BODY[i] * (1 - a) + hue[i] * a); });
}

function ledIcon(kind) {
  const k = LED_KIND[kind];
  /*
   * 教学积木风 LED：穹顶镜片 + 底座法兰，不再画两根朝下的通孔脚。
   * 真实 LED 的长脚在这里会抢戏——左右接线端子由 .part-body 的 CSS 引线
   * 和 .port-l / .port-r 负责，图标里只保留本体轮廓和 + / − 极性标记。
   */
  return '<svg viewBox="0 0 80 80" class="ic">' +
    '<path d="M24 45V30a16 16 0 0 1 32 0v15z" fill="' + k.lens + '" stroke="' + k.edge + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<rect x="22" y="42" width="36" height="9" rx="4" fill="' + k.edge + '"/>' +
    '<path d="M33 27q5 6 10 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".75"/>' +
    '<text class="pol pol-p" x="14" y="46">+</text>' +
    '<text class="pol pol-n" x="66" y="46">−</text>' +
  '</svg>';
}

const ICONS = {
  battery:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<rect x="9" y="26" width="52" height="30" rx="9" fill="#FFD24D" stroke="#D9A400" stroke-width="3"/>' +
      '<rect x="61" y="34" width="10" height="14" rx="4" fill="#D9A400"/>' +
      '<path d="M51.5 36v12M45.5 42h12" stroke="#8A6600" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M18.5 42h11" stroke="#8A6600" stroke-width="3.4" stroke-linecap="round"/>' +
    '</svg>',
  /*
   * 交流电源：圆圈里一个正弦符号。和电池同属"电源"，只是电压在来回摆，
   * 所以配色用紫，和电池的黄区分开。
   */
  ac:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M0 40h13M67 40h13" stroke="#7A5AA8" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="40" cy="40" r="27" fill="#F4EEFB" stroke="#7A5AA8" stroke-width="3"/>' +
      '<path d="M20 40q5-13 10 0t10 0t10 0t10 0" fill="none" stroke="#7A5AA8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>',
  bulb:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<circle cx="40" cy="33" r="20" fill="#FFF7D6" stroke="#E2B33D" stroke-width="3"/>' +
      '<path d="M31 31l4.5-8 4.5 8 4.5-8 4.5 8" stroke="#E2B33D" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M40 23v-6" stroke="#E2B33D" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="31" y="51" width="18" height="6" rx="3" fill="#C9BCAC"/>' +
      '<rect x="33" y="58" width="14" height="5" rx="2.5" fill="#AFA294"/>' +
    '</svg>',
  /*
   * LED 必须标出正负极。它是整个元件盒里唯一一个接反了就是"不亮"而不是"接错"的元件——
   * 孩子看到灯不亮，第一反应是电路没接好，会去反复拆接别的线，很难想到是自己把灯掉了个头。
   * 左边 L 是正极（阳极），右边 R 是负极（阴极），和求解器里 inj(L,R,g*V_LED) 的方向一致。
   */
  /*
   * LED 必须标出正负极。它是整个元件盒里唯一一个接反了就是"不亮"而不是"接错"的元件——
   * 孩子看到灯不亮，第一反应是电路没接完，会去反复拆接别的线，很难想到是自己把灯掉了个头。
   * 左边 L 是正极（阳极），右边 R 是负极（阴极），和求解器里 inj(L,R,g*vf) 的方向一致。
   * 红 / 绿 / 蓝三只灯共用同一张图形，只换镜片颜色，所以写成生成函数。
   */
  ledR: ledIcon('ledR'),
  ledG: ledIcon('ledG'),
  ledB: ledIcon('ledB'),
  /*
   * RGB 三色灯：四个端子分处四条边——R 在左、G 在上、B 在右、公共负极在下。
   * 一个端子一面墙，间距最大、方向各不相同，不会拿错。
   * 四边只画接到镜片外缘的短引线（对齐 port），不做通孔长脚，和单色 LED 积木风一致。
   * 镜片颜色由 JS 按三路亮度混出来（.rgb-lens），三个小圆点分别跟着自己那一路亮暗，
   * 所以孩子一眼能看出"哪一路在亮、混成了什么颜色"。
   */
  rgbLed:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M0 40H14M40 0V14M66 40H80M40 66V80" stroke="#A89888" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle class="rgb-lens" cx="40" cy="40" r="26" fill="#E7E2EC" stroke="#A89888" stroke-width="2.6"/>' +
      '<circle class="ch-dot ch-r" cx="40" cy="26" r="7.5" fill="#E8455F"/>' +
      '<circle class="ch-dot ch-g" cx="28" cy="48" r="7.5" fill="#2FA85A"/>' +
      '<circle class="ch-dot ch-b" cx="52" cy="48" r="7.5" fill="#3568C8"/>' +
      '<text class="pin pin-r" x="10" y="33">R</text>' +
      '<text class="pin pin-g" x="53" y="13">G</text>' +
      '<text class="pin pin-b" x="70" y="33">B</text>' +
      '<text class="pin pin-k" x="29" y="77">−</text>' +
    '</svg>',
  motor:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<circle cx="40" cy="40" r="21" fill="#D3EAF4" stroke="#118AB2" stroke-width="3"/>' +
      '<g class="fan">' +
        /* 三片扇叶 120° 对称、同色时转起来完全看不出来；把其中一片染深，
           既看得见在转，也看得出往哪边转 */
        '<ellipse cx="40" cy="29" rx="5" ry="10.5" fill="#0E6E8C" opacity=".92"/>' +
        '<ellipse cx="40" cy="29" rx="5" ry="10.5" fill="#118AB2" opacity=".62" transform="rotate(120 40 40)"/>' +
        '<ellipse cx="40" cy="29" rx="5" ry="10.5" fill="#118AB2" opacity=".62" transform="rotate(240 40 40)"/>' +
      '</g>' +
      '<circle cx="40" cy="40" r="5.5" fill="#0E6E8C"/>' +
      '<text class="pol pol-p" x="11" y="74">+</text>' +
      '<text class="pol pol-n" x="69" y="74">−</text>' +
    '</svg>',
  buzzer:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<circle cx="35" cy="40" r="18" fill="#EADCF9" stroke="#9350DB" stroke-width="3"/>' +
      '<circle cx="35" cy="40" r="5" fill="#9350DB"/>' +
      '<path d="M59 31q7 9 0 18" stroke="#9350DB" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M66 26q9 14 0 28" stroke="#9350DB" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>' +
      '<text class="pol pol-p" x="11" y="74">+</text>' +
      '<text class="pol pol-n" x="69" y="74">−</text>' +
    '</svg>',
  'switch':
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<rect x="12" y="43" width="56" height="18" rx="9" fill="#DAF1E8" stroke="#0FB08C" stroke-width="3"/>' +
      '<circle cx="24" cy="52" r="4.4" fill="#0FB08C"/>' +
      '<circle cx="56" cy="52" r="4.4" fill="#0FB08C"/>' +
      '<path class="lever-open" d="M24 52L47 34" stroke="#0FB08C" stroke-width="5" stroke-linecap="round"/>' +
      '<path class="lever-closed" d="M24 52L56 52" stroke="#0FB08C" stroke-width="5" stroke-linecap="round"/>' +
    '</svg>',
  /* 电阻：三段色环由 JS 按阻值刷成真实色环配色 */
  resistor:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M8 40h10M62 40h10" stroke="#A9814F" stroke-width="3.4" stroke-linecap="round"/>' +
      '<rect x="18" y="29" width="44" height="22" rx="7" fill="#F2E5D2" stroke="#A9814F" stroke-width="3"/>' +
      '<rect class="rb rb1" x="25" y="31" width="5" height="18" fill="#7B4B23"/>' +
      '<rect class="rb rb2" x="34" y="31" width="5" height="18" fill="#2E2A26"/>' +
      '<rect class="rb rb3" x="43" y="31" width="5" height="18" fill="#D94F45"/>' +
    '</svg>',
  /*
   * 电流表 / 电压表：教科书符号——圆圈里一个 A / V，两根引线。
   * 表盘上不写别的字：字数越少，缩到 60% 还看得清。
   *
   * 引线端各标一个 + / −：真实仪表的接线柱就是这么标的，而且必须标——
   * 求解器算的是带符号的读数（电流表 (vL−vR)/R_AM，电压表 vL−vR），
   * 电流从 + 进才是正数，反着接就读负值。不标的话孩子只会以为"表坏了"。
   * 位置贴着引线端：80 的方框里圆心在 40、半径 27，x=5.5 / x=74.5 这两个位置
   * 刚好落在圆圈外面的空白里，白描边也不会啃到圆环。
   */
  ammeter:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M0 40h14M66 40h14" stroke="#B45309" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="40" cy="40" r="27" fill="#FFF8EC" stroke="#B45309" stroke-width="3"/>' +
      '<text x="40" y="51.5" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="27" font-weight="800" fill="#B45309">A</text>' +
      '<text class="pol pol-p" x="5.5" y="33">+</text>' +
      '<text class="pol pol-n" x="74.5" y="33">−</text>' +
    '</svg>',
  voltmeter:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M0 40h14M66 40h14" stroke="#1D6FB8" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="40" cy="40" r="27" fill="#EFF6FD" stroke="#1D6FB8" stroke-width="3"/>' +
      '<text x="40" y="51.5" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="27" font-weight="800" fill="#1D6FB8">V</text>' +
      '<text class="pol pol-p" x="5.5" y="33">+</text>' +
      '<text class="pol pol-n" x="74.5" y="33">−</text>' +
    '</svg>',
  /*
   * 手电筒：筒身 + 灯头 + 三道光线（仅 .lit 时显示）。它没有接线柱——放在元件盒里，
   * 拖到画布上就是一个会发光的东西，点一下就是开关。
   */
  torch:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<rect x="6" y="30" width="28" height="20" rx="7" fill="#E6DCCB" stroke="#8C7C68" stroke-width="2.8"/>' +
      '<rect x="36" y="26" width="14" height="28" rx="4" fill="#FFD24D" stroke="#D9A400" stroke-width="2.8"/>' +
      '<path class="beam" d="M50 34l16-7M50 40h18M50 46l16 7" fill="none" stroke="#FFC93C" stroke-width="3.6" stroke-linecap="round"/>' +
      '<circle cx="20" cy="40" r="4.2" fill="#B45309" opacity=".55"/>' +
    '</svg>',
  /*
   * 四个逻辑门：教科书符号。输入端在左（A 上、B 下），输出在右（Y），
   * 公共端 G 从底下引出——位置和 portUV 里的 A/B/Y/G 一一对应，画错一格就露馅。
   */
  and:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M2 21h18M2 59h18M60 40h18M40 66v12" stroke="#4C5FA8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M20 15h13a25 25 0 0 1 0 50H20z" fill="#EFF1FA" stroke="#4C5FA8" stroke-width="3" stroke-linejoin="round"/>' +
      '<text class="tname" x="10" y="17">A</text>' +
      '<text class="tname" x="10" y="55">B</text>' +
      '<text class="tname" x="69" y="36">Y</text>' +
      '<text class="tname" x="47" y="76">G</text>' +
    '</svg>',
  or:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M2 21h18M2 59h18M60 40h18M40 66v12" stroke="#4C5FA8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M22 15q11 25 0 50q24 0 36-25q-12-25-36-25z" fill="#EFF1FA" stroke="#4C5FA8" stroke-width="3" stroke-linejoin="round"/>' +
      '<text class="tname" x="10" y="17">A</text>' +
      '<text class="tname" x="10" y="55">B</text>' +
      '<text class="tname" x="69" y="36">Y</text>' +
      '<text class="tname" x="47" y="76">G</text>' +
    '</svg>',
  xor:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M2 21h14M2 59h14M60 40h18M40 66v12" stroke="#4C5FA8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M16 15q11 25 0 50q24 0 36-25q-12-25-36-25z" fill="#EFF1FA" stroke="#4C5FA8" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M10 15q11 25 0 50" fill="none" stroke="#4C5FA8" stroke-width="3" stroke-linecap="round"/>' +
      '<text class="tname" x="6" y="17">A</text>' +
      '<text class="tname" x="6" y="55">B</text>' +
      '<text class="tname" x="69" y="36">Y</text>' +
      '<text class="tname" x="47" y="76">G</text>' +
    '</svg>',
  not:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M2 40h20M68 40h10M40 66v12" stroke="#4C5FA8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M22 15L58 40L22 65z" fill="#EFF1FA" stroke="#4C5FA8" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="63" cy="40" r="5" fill="#FFFDF8" stroke="#4C5FA8" stroke-width="3"/>' +
      '<text class="tname" x="10" y="36">A</text>' +
      '<text class="tname" x="73" y="55">Y</text>' +
      '<text class="tname" x="47" y="76">G</text>' +
    '</svg>',
  /*
   * 2 选 1 选择器：教科书的梯形，左边两个输入、右边一个输出、顶上那个是选择端 S。
   * 梯形右边缘短，正好把"两根进、一根出"画得顺眼。
   */
  mux:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M2 22h18M2 58h18M58 40h20M40 8v12M40 64v14" stroke="#4C5FA8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M20 14h16l22 14v24L36 66H20z" fill="#EFF1FA" stroke="#4C5FA8" stroke-width="3" stroke-linejoin="round"/>' +
      '<text class="tname" x="10" y="18">A</text>' +
      '<text class="tname" x="10" y="54">B</text>' +
      '<text class="tname" x="27" y="10">S</text>' +
      '<text class="tname" x="67" y="36">Y</text>' +
      '<text class="tname" x="47" y="76">G</text>' +
    '</svg>',
  /*
   * D 触发器：方框 + 时钟输入上的小三角（教科书就是这么标的，表示"边沿触发"）。
   * D 左上、时钟左下、Q 右、G 下。
   */
  dff:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M2 21h18M2 59h18M58 24h20M58 56h20M40 64v14" stroke="#4C5FA8" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="20" y="14" width="38" height="50" rx="4" fill="#EFF1FA" stroke="#4C5FA8" stroke-width="3"/>' +
      '<path d="M20 53l9 6-9 6" fill="none" stroke="#4C5FA8" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<text class="tname" x="10" y="17">D</text>' +
      '<text class="tname" x="10" y="55">CLK</text>' +
      '<text class="tname" x="71" y="21">Q</text>' +
      '<text class="tname" x="71" y="53">Q</text>' +
      '<path d="M66 42h10" stroke="#4C5FA8" stroke-width="2"/>' +
      '<text class="tname" x="47" y="76">G</text>' +
    '</svg>',
  /* 方波时钟源：圆圈里一段方波，配色比交流源的紫更偏青，一眼分得开 */
  /*
   * 3-8 译码器。viewBox 用 80×129（= 104×168 等比），所以不会被拉扁。
   * 左边三个地址、右边八个输出（0~7）、下边公共端；输出是低有效，
   * 选中的那一路画成实心点，其余留空心，一眼能看出"选到第几路"。
   */
  /*
   * 4 位二进制计数器。左边时钟和复位，右边 Q0~Q3，下边公共端。
   * 时钟输入上那个小三角是教科书的"边沿触发"记号，和 D 触发器一致。
   */
  cnt4:
    '<svg viewBox="0 0 80 115" class="ic">' +
      '<path d="M2 34h10M2 80h10M70 23h8M70 46h8M70 69h8M70 92h8M40 108v7" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="12" y="6" width="58" height="102" rx="6" fill="#EFF1FA" stroke="#3F5FA8" stroke-width="3"/>' +
      '<path d="M12 30l7 4.5-7 4.5" fill="none" stroke="#3F5FA8" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<text class="tname" x="30" y="26" style="font-size:9px">CLK</text>' +
      '<text class="tname" x="30" y="72" style="font-size:9px">RST</text>' +
      '<text class="tname" x="64" y="26">0</text>' +
      '<text class="tname" x="64" y="49">1</text>' +
      '<text class="tname" x="64" y="72">2</text>' +
      '<text class="tname" x="64" y="95">3</text>' +
      '<text class="tname" x="47" y="113">G</text>' +
    '</svg>',
  /*
   * 数码管：深色面板 + 七段。段的亮灭由 refresh() 按数字点亮（.seg.on），
   * 左边四个输入标 1 / 2 / 4 / 8 —— 直接就是二进制权重，比标 B0~B3 好懂。
   */
  /*
   * 数码管：八根段码脚（a~g、dp）+ 公共端。哪一段接高电平，哪一段就亮。
   * viewBox 用 80×154（= 104×200 等比）。段用"描边"画，所以样式里必须给 stroke。
   */
  /*
   * BCD → 七段译码器（74HC47 那一路：输出高电平有效，正好配上面那块共阴数码管）。
   * 左边四位二进制（标 1/2/4/8），右边七段码 a~g，下边公共端。
   */
  dec7:
    '<svg viewBox="0 0 80 154" class="ic">' +
      '<path d="M2 31h10M2 62h10M2 92h10M2 123h10M40 148v6" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M70 10.8 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 32.8 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 55.0 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 77.0 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 99.0 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 121.0 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 143.2 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="12" y="8" width="58" height="140" rx="6" fill="#EFF1FA" stroke="#3F5FA8" stroke-width="3"/>' +
      '<text class="tname" x="7" y="26">1</text>' +
      '<text class="tname" x="7" y="57">2</text>' +
      '<text class="tname" x="7" y="87">4</text>' +
      '<text class="tname" x="7" y="118">8</text>' +
      '<text class="tname" x="64" y="13.8" style="font-size:9px">a</text><text class="tname" x="64" y="35.8" style="font-size:9px">b</text><text class="tname" x="64" y="58.0" style="font-size:9px">c</text><text class="tname" x="64" y="80.0" style="font-size:9px">d</text><text class="tname" x="64" y="102.0" style="font-size:9px">e</text><text class="tname" x="64" y="124.0" style="font-size:9px">f</text><text class="tname" x="64" y="146.2" style="font-size:9px">g</text>' +
      '<text class="tname" x="47" y="152">G</text>' +
    '</svg>',
  /*
   * 数码管：八根段码脚（a~g、dp）+ 公共端，哪一段接高电平哪一段就亮。
   * 盒子是 136×200（比别的元件宽一圈），viewBox 80×118 等比——
   * 面板宽 56 个单位、七段都加长了，远看就是一块真的数码管。
   */
  /*
   * 数码管：八根段码脚（a~g、dp）+ 公共端，哪一段接高电平哪一段就亮。
   * 版式照真实器件来（面板 16~78、数字 24~66，比例约 0.55）；
   * dp 单独站在数字右下角、竖条外侧——不能压在 d 横条上，
   * 否则灭着的圆点会把亮条右端"咬掉一块"。
   */
  seg7:
    '<svg viewBox="0 0 80 118" class="ic">' +
      '<path d="M2 9.4 h20" stroke="#B95C48" stroke-width="2.6" stroke-linecap="round"/><path d="M2 23.6 h20" stroke="#B95C48" stroke-width="2.6" stroke-linecap="round"/><path d="M2 37.8 h20" stroke="#B95C48" stroke-width="2.6" stroke-linecap="round"/><path d="M2 51.9 h20" stroke="#B95C48" stroke-width="2.6" stroke-linecap="round"/><path d="M2 66.1 h20" stroke="#B95C48" stroke-width="2.6" stroke-linecap="round"/><path d="M2 80.2 h20" stroke="#B95C48" stroke-width="2.6" stroke-linecap="round"/><path d="M2 94.4 h20" stroke="#B95C48" stroke-width="2.6" stroke-linecap="round"/><path d="M2 108.6 h20" stroke="#B95C48" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M40 112v6" stroke="#B95C48" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="16" y="8" width="62" height="102" rx="9" fill="#26303A" stroke="#8E6A55" stroke-width="3"/>' +
      '<path class="seg" data-s="a" d="M24 18h42"/>' +
      '<path class="seg" data-s="b" d="M66 24v26"/>' +
      '<path class="seg" data-s="c" d="M66 62v26"/>' +
      '<path class="seg" data-s="d" d="M24 94h42"/>' +
      '<path class="seg" data-s="e" d="M24 62v26"/>' +
      '<path class="seg" data-s="f" d="M24 24v26"/>' +
      '<path class="seg" data-s="g" d="M24 56h42"/>' +
      '<circle class="seg" data-s="dp" cx="72.5" cy="90" r="2.8"/>' +
      '<text class="tname" x="12" y="6.2" style="font-size:8px">a</text><text class="tname" x="12" y="20.4" style="font-size:8px">b</text><text class="tname" x="12" y="34.6" style="font-size:8px">c</text><text class="tname" x="12" y="48.7" style="font-size:8px">d</text><text class="tname" x="12" y="62.9" style="font-size:8px">e</text><text class="tname" x="12" y="77.0" style="font-size:8px">f</text><text class="tname" x="12" y="91.2" style="font-size:8px">g</text><text class="tname" x="12" y="105.4" style="font-size:8px">dp</text>' +
      '<text class="tname" x="50" y="116">G</text>' +
    '</svg>',
  /*
   * 3-8 译码器。viewBox 用 80×154（= 104×200 等比），所以不会被拉扁。
   * 左边三个地址、右边八个输出（0~7）、下边公共端；输出低有效。
   * 八个输出的间距（12%）必须和 portUV / portsHTML 里的内联 top 完全一致，
   * 差一点圆点就会叠在一起——第一次做的时候 B 和 C 就是这么撞上的。
   */
  ic138:
    '<svg viewBox="0 0 80 154" class="ic">' +
      '<path d="M2 34h10M2 77h10M2 120h10M40 148v6" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M70 12.3 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 30.8 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 49.3 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 67.8 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 86.2 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 104.7 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 123.2 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/><path d="M70 141.7 h8" stroke="#3F5FA8" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="12" y="6" width="58" height="142" rx="6" fill="#EFF1FA" stroke="#3F5FA8" stroke-width="3"/>' +
      '<text class="tname" x="7" y="29">A</text>' +
      '<text class="tname" x="7" y="72">B</text>' +
      '<text class="tname" x="7" y="115">C</text>' +
      '<text class="tname" x="65" y="15.3" style="font-size:9px">0</text><text class="tname" x="65" y="33.8" style="font-size:9px">1</text><text class="tname" x="65" y="52.3" style="font-size:9px">2</text><text class="tname" x="65" y="70.8" style="font-size:9px">3</text><text class="tname" x="65" y="89.2" style="font-size:9px">4</text><text class="tname" x="65" y="107.7" style="font-size:9px">5</text><text class="tname" x="65" y="126.2" style="font-size:9px">6</text><text class="tname" x="65" y="144.7" style="font-size:9px">7</text>' +
      '<text class="tname" x="47" y="152">G</text>' +
    '</svg>',
  /*
   * VCC 电源轨：顶上一横杠，下边一根出线。端子在底部，朝下接到电路。
   */
  vcc:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M40 72V30" stroke="#C7384C" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M20 30h40" stroke="#C7384C" stroke-width="4" stroke-linecap="round"/>' +
      '<text class="tname" x="40" y="18" style="font-size:12px;fill:#C7384C">VCC</text>' +
    '</svg>',
  /*
   * GND：标准三横杠接地符号。端子在顶部，朝上接到电路。
   */
  gnd:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M40 8V38" stroke="#3A424A" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M16 38h48" stroke="#3A424A" stroke-width="3.8" stroke-linecap="round"/>' +
      '<path d="M22 50h36" stroke="#3A424A" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M28 62h24" stroke="#3A424A" stroke-width="3.2" stroke-linecap="round"/>' +
    '</svg>',
  clk:
    '<svg viewBox="0 0 80 80" class="ic" overflow="visible">' +
      '<path d="M0 40h13M67 40h13" stroke="#2E86AB" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="40" cy="40" r="27" fill="#EAF4F9" stroke="#2E86AB" stroke-width="3"/>' +
      '<path d="M20 48V33h9v15h9V33h9v15h9V33h4" fill="none" stroke="#2E86AB" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>' +
      // L 端是正极（矩阵里电压源往 L 注入电流），和电池一致，标出来免得接反
      // +/− 原先贴在 x=2/65，字宽+描边被 viewBox 裁掉半个「正」极标记；挪进圆内并 overflow=visible
      '<text class="pol pol-p" x="14" y="28">+</text>' +
      '<text class="pol pol-n" x="66" y="28">−</text>' +
    '</svg>',
  /*
   * 滑动变阻器：上面一根金属杆（滑片在上面滑），下面一段绕了电阻丝的瓷管。
   * 滑片本身不画在图标里——它是 .rheo-knob 这个 HTML 元素，位置由 slide 决定，
   * 上面的 p 端子也跟着它走。
   */
  rheo:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M0 40h20M60 40h20" stroke="#7C6A55" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M10 16h60" stroke="#8C7C68" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="20" y="30" width="40" height="20" rx="5" fill="#FFFDF8" stroke="#8C7C68" stroke-width="2.6"/>' +
      '<path d="M26 35v10M32 35v10M38 35v10M44 35v10M50 35v10M56 35v10" stroke="#CBB79B" stroke-width="1.8" stroke-linecap="round"/>' +
    '</svg>',
  /*
   * 电感：四个半圆拱成一串线圈。引线自己画，所以 CSS 的左右引线要关掉。
   * 四个拱各 14 宽，从 x=14 排到 x=70，两头留出引线。
   */
  inductor:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M2 40H14M70 40H78" stroke="#C77B3C" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M14 40a7 7 0 0 1 14 0a7 7 0 0 1 14 0a7 7 0 0 1 14 0a7 7 0 0 1 14 0" ' +
        'fill="none" stroke="#C77B3C" stroke-width="4.2" stroke-linecap="round"/>' +
      '<path d="M14 40H70" stroke="#C77B3C" stroke-width="4.2" stroke-linecap="round"/>' +
    '</svg>',
  /*
   * 电容：两块平行板，中间是绝缘缝隙。缝隙画得宽一点，让"断开"这件事一眼看得出来——
   * 这个元件在直流电路里就是断路，视觉上必须和电阻、电感明显不同。
   */
  capacitor:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M2 40H32M48 40H78" stroke="#5B7C9E" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M32 18V62M48 18V62" stroke="#2F5E8C" stroke-width="5.5" stroke-linecap="round"/>' +
      '<text class="pol pol-p" x="11" y="74">+</text>' +
      '<text class="pol pol-n" x="69" y="74">−</text>' +
    '</svg>',
  /*
   * 光敏电阻：一个电阻本体（内部画波浪形的光敏面）+ 一支斜射过来的光箭头。
   * 箭头用旋转的三角形画，方向和电阻本体成 45°，和真实器件符号的惯例一致。
   */
  ldr:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M8 40h10M62 40h10" stroke="#A9814F" stroke-width="3.4" stroke-linecap="round"/>' +
      '<rect x="18" y="29" width="44" height="22" rx="7" fill="#FFF6E0" stroke="#C08A2A" stroke-width="3"/>' +
      '<path d="M26 42l6-8 6 8 6-8 6 8" fill="none" stroke="#C08A2A" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M14 8L26 24" stroke="#E8A93A" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M-4.5-3.4L4.5 0L-4.5 3.4z" transform="translate(27 25) rotate(53)" fill="#E8A93A"/>' +
    '</svg>',
  /*
   * 二极管：三角形指向右边（电流方向），右边一竖是阴极（−），旁边一道红杠是实物上的色环带。
   * 正负极必须标出来——和 LED 一样，它是"接反了整条路就断"的元件，光看三角形小孩未必懂。
   */
  diode:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M2 40H26M50 40H78" stroke="#7A6A58" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M26 23L26 57L50 40Z" fill="#F0E8DA" stroke="#7A6A58" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M50 23V57" stroke="#7A6A58" stroke-width="4.6" stroke-linecap="round"/>' +
      '<path d="M55 30v20" stroke="#B03A2E" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>' +
      '<text class="pol pol-p" x="14" y="60">+</text>' +
      '<text class="pol pol-n" x="66" y="60">−</text>' +
    '</svg>',
  /*
   * 光耦：一个方框里左边画发光管、右边画光敏三极管，中间两道箭头表示"靠光传过去"。
   * 四个端子一面临一个：A / K 在左，C / E 在右——输入输出各占一边，接线时不会拿错。
   */
  opto:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M2 27H10M2 53H10M70 27H78M70 53H78" stroke="#5A7189" stroke-width="3.2" stroke-linecap="round"/>' +
      '<rect x="10" y="13" width="60" height="54" rx="7" fill="#F1F5F9" stroke="#5A7189" stroke-width="2.6"/>' +
      '<path d="M19 31L19 49L31 40Z" fill="#F2DCC8" stroke="#B0703C" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M31 31V49" stroke="#B0703C" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M35 34h9M35 46h9" stroke="#D4913C" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M-2.5-2L2.5 0L-2.5 2z" transform="translate(45 34) rotate(0)" fill="#D4913C"/>' +
      '<path d="M-2.5-2L2.5 0L-2.5 2z" transform="translate(45 46) rotate(0)" fill="#D4913C"/>' +
      '<path d="M56 30V50" stroke="#3C5A78" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M56 36L67 29M56 44L67 51" stroke="#3C5A78" stroke-width="2.4" stroke-linecap="round"/>' +
      '<text class="pin pin-k" x="17" y="24">A</text>' +
      '<text class="pin pin-k" x="17" y="64">K</text>' +
      '<text class="pin pin-k" x="63" y="24">C</text>' +
      '<text class="pin pin-k" x="63" y="64">E</text>' +
    '</svg>',
  /*
   * 运放：三角形 + 正负输入 + 电源脚。左侧两个输入端上下分列（和真实符号一致），
   * 输出在右，正负电源在上下。五个端子里两个挤在左边，靠 26% / 74% 的高度分开。
   */
  opamp:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M2 26H20M2 54H20M60 40H78M40 2V16M40 64V78" stroke="#6E7F94" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M20 14L20 66L62 40Z" fill="#E8EFF7" stroke="#4A5F7A" stroke-width="3" stroke-linejoin="round"/>' +
      '<text class="pin pin-p" x="13" y="30">+</text>' +
      '<text class="pin pin-n" x="13" y="60">−</text>' +
      '<text class="pin pin-v" x="52" y="14">V+</text>' +
      '<text class="pin pin-k" x="52" y="76">V−</text>' +
    '</svg>',
  /*
   * 555 定时器：一个方框，里面写 555。左边是 2/6 脚（触发+阈值，内部已短接），
   * 右边上 3 脚输出、下 7 脚放电，上下是电源。脚位旁标数字，和真实封装对得上。
   */
  ic555:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<rect x="10" y="10" width="60" height="60" rx="9" fill="#F3EEE4" stroke="#8A7452" stroke-width="3"/>' +
      '<text x="41" y="44" text-anchor="middle" font-size="19" font-weight="700" fill="#8A7452" ' +
        'font-family="Segoe UI,system-ui,sans-serif">555</text>' +
      '<path d="M2 40H10M70 21H78M70 59H78M40 2V10M40 70V78" stroke="#8A7452" stroke-width="3.2" stroke-linecap="round"/>' +
      '<text class="pin pin-k" x="16" y="34">2/6</text>' +
      '<text class="pin pin-k" x="65" y="17">3</text>' +
      '<text class="pin pin-k" x="65" y="56">7</text>' +
      '<text class="pin pin-r" x="28" y="11">8</text>' +
      '<text class="pin pin-n" x="28" y="73">1</text>' +
    '</svg>',
  /* 喇叭：一个梯形喇叭口 + 声波弧线 */
  speaker:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path class="spk-cone" d="M14 32H24L40 18V62L24 48H14Z" fill="#E7F0F6" stroke="#2C6E8F" stroke-width="3" stroke-linejoin="round"/>' +
      '<path class="spk-w1" d="M48 30q7 10 0 20" stroke="#2C6E8F" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<path class="spk-w2" d="M56 24q11 16 0 32" stroke="#2C6E8F" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>' +
      '<text class="pol pol-p" x="11" y="74">+</text>' +
      '<text class="pol pol-n" x="69" y="74">−</text>' +
    '</svg>',
  /* 麦克风：圆形拾音头 + 下面的柄，两侧各一道声波 */
  mic:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<rect x="30" y="12" width="20" height="30" rx="10" fill="#EFE7F5" stroke="#7A4FA0" stroke-width="3"/>' +
      '<path d="M24 36q0 20 16 20t16-20" stroke="#7A4FA0" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 56v10M31 66h18" stroke="#7A4FA0" stroke-width="3" stroke-linecap="round"/>' +
      '<text class="pol pol-p" x="11" y="74">+</text>' +
      '<text class="pol pol-n" x="69" y="74">−</text>' +
    '</svg>',
  /*
   * 电键：左边一个支点，一根撬起来的杆子带个圆帽，右边是静触点。
   * 按住时杆子压下去碰触点（CSS 用 translateY 让 .key-lever 下沉），松手弹回。
   */
  key:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<path d="M20 40H30M50 40H60" stroke="#7A6A58" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="31" cy="40" r="3.6" fill="#7A6A58"/>' +
      '<circle cx="50" cy="40" r="3.6" fill="#B03A2E"/>' +
      '<g class="key-lever">' +
        '<path d="M31 40L47 27" stroke="#8A6E4E" stroke-width="4.4" stroke-linecap="round"/>' +
        '<circle cx="49" cy="25" r="7" fill="#EFE3D2" stroke="#8A6E4E" stroke-width="2.4"/>' +
      '</g>' +
    '</svg>',
  /* 单刀双掷：左边一个公共端，右边上下两个触点，拨杆指向哪边就通哪条路 */
  spdt:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<rect x="7" y="7" width="66" height="66" rx="17" fill="#E6F6F1" stroke="#A8DECF" stroke-width="2.5"/>' +
      '<path d="M2 40H18" stroke="#0FB08C" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M62 20H78M62 60H78" stroke="#0FB08C" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="18" cy="40" r="5" fill="#0FB08C"/>' +
      '<circle cx="62" cy="20" r="5" fill="#0FB08C"/>' +
      '<circle cx="62" cy="60" r="5" fill="#0FB08C"/>' +
      '<path class="lever-to-r1" d="M20.5 38L58 21" stroke="#0FB08C" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path class="lever-to-r2" d="M20.5 42L58 59" stroke="#0FB08C" stroke-width="5.5" stroke-linecap="round"/>' +
    '</svg>',
  /*
   * 三极管按教科书符号画，和用户给的参考图一致：
   *   基极竖条在左，基极引脚水平引出到左端子；
   *   另外两极从竖条上下分别斜出，再竖直引出，一个到顶、一个到底。
   * NPN：C 在上、E 在下，箭头在下面那条（发射极）上，朝外（背离基极）。
   * PNP：E 在上、C 在下，箭头在上面那条（发射极）上，朝里（指向基极）。
   * 两版图标只有"哪极在上"和"箭头方向"两处不同，其余完全对称。
   *
   * 转折点取 (44,22) / (44,58)，对应 portUV 里的 u=0.55（44/80），
   * 这样竖直引出段和端子圆点在一条线上。
   */
  npn:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<circle cx="40" cy="40" r="27" fill="#E4F0FB" stroke="#8FB8D8" stroke-width="2.5"/>' +
      '<path d="M0 40H26" stroke="#2D6FA8" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M26 24V56" stroke="#2D6FA8" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M26 34L44 22V0" stroke="#2D6FA8" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M26 46L44 58V80" stroke="#2D6FA8" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M-5.5-4L5.5 0L-5.5 4z" transform="translate(37 53) rotate(33.7)" fill="#2D6FA8"/>' +
    '</svg>',
  pnp:
    '<svg viewBox="0 0 80 80" class="ic">' +
      '<circle cx="40" cy="40" r="27" fill="#FDE9E3" stroke="#E2A593" stroke-width="2.5"/>' +
      '<path d="M0 40H26" stroke="#C0503A" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M26 24V56" stroke="#C0503A" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M26 34L44 22V0" stroke="#C0503A" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M26 46L44 58V80" stroke="#C0503A" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M-5.5-4L5.5 0L-5.5 4z" transform="translate(37 27) rotate(146.3)" fill="#C0503A"/>' +
    '</svg>'
};

/*
 * 关卡表。check 收到一个拓扑 + 电路上下文 c：
 *   c.lit(type)          某类负载有几个正在工作
 *   c.has(type)          画布上有几个该元件
 *   c.bright(type)       某类负载里最亮的那个有多亮（0~1，按真实电流算）
 *   c.overCurrent        是否有 LED 的电流超过了额定值
 *   c.conducting(type)   有几个三极管真的处于导通状态
 *   c.closedSwitch       处于闭合状态的开关数量
 *   c.shorted            当前是否短路
 *   c.parallelOf(t)      是否存在两个同类负载并联且都工作
 *   c.seriesOf(a, b)     两类元件是否串在同一条回路上
 *   c.loadOnCollector(t) 某类负载是否真的挂在三极管的集电极那一路
 *   c.brightOfId(id)      指定元件的亮度（0~1）
 *   c.avgBright(t)       某类负载的平均亮度（0~1）
 *   c.brightList(t)      某类负载各自的亮度，按列表顺序
 * preload 用相对画布的坐标（0~1），prelinks 用 preload 的下标 + 端口。
 * 电阻的 preload 可以带 ohm（OHMS 的下标），不带就是 220Ω。
 */

