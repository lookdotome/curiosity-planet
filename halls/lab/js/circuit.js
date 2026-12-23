
/* js/circuit.js */
﻿'use strict';

/* circuit.js: 电路求解、时域、示波器与 refresh/evaluate */

/* ============ 电路求解 ============ */
/*
 * 这里不再是"通 / 不通"的二值判断，而是真的把电路解一遍。
 *
 * 方法：节点法（Nodal Analysis）。所有电源化成诺顿等效（电流源 ∥ 电导），
 * 于是矩阵里只有节点电压一个未知量，不需要给电压源加附加支路电流。
 * LED 和三极管的基极结是非线性的，用"先猜通断、解完检查、不自洽就翻面重来"
 * 的迭代收敛——电路只有几个节点，最多几十轮，手机上也够快。
 *
 * 数值参考真实小电路：5V 串 220Ω 再串 LED ≈ 14mA，正好是常见 LED 的工作点。
 */
const V_SRC = 5;        // 电池电动势
/*
 * 交流电源：峰值 5 V（和电池一样，方便直接对比），频率七档可换。
 * 默认 1 Hz——周期一秒，灯泡的亮暗用眼睛跟得上；10 Hz 起灯就只剩"看起来暗一截"，
 * 50 / 60 Hz 已经是市电频率，灯丝热惯性跟不上，看上去恒亮。
 * 频率存在 p.val 里（和电感电容的取值共用一个字段）。
 */
const V_AC_PEAK = 5;
/*
 * 档位从低到高：0.5~2 Hz 是"眼睛跟得上"的教学档，5~10 Hz 灯已经看起来暗一截，
 * 50 / 60 Hz 是市电频率——那时候灯是恒亮的（灯丝热惯性跟不上），
 * 该看的是示波器上的正弦，或者接二极管做半波整流看波形。
 */
const AC_FREQS = [0.5, 1, 2, 5, 10, 50, 60];
function acFreq(p) {
  const v = p && p.val;
  return (AC_FREQS.indexOf(v) >= 0) ? v : 1;
}
/* 方波时钟源的频率档：慢的用来肉眼数，快的用来当计数器的心跳 */
/*
 * 0.5~10 Hz 是"肉眼能数"的教学档；100 Hz / 1 kHz 是给示波器和计数器用的——
 * 灯在 1 kHz 下看不出闪（灯丝热惯性也不允许），但波形、分频、计数都靠它。
 */
const CLK_FREQS = [0.5, 1, 2, 5, 10, 100, 1000];
function clkFreq(p) {
  const v = p && p.val;
  return (CLK_FREQS.indexOf(v) >= 0) ? v : 1;
}
/* VCC 电压档：常见逻辑电平 + 电池常见值，点一下循环 */
const VCC_VOLTS = [3.3, 5, 9, 12];
function vccVolt(p) {
  const v = p && p.val;
  return (VCC_VOLTS.indexOf(v) >= 0) ? v : 5;
}
/* 某个电源在这一瞬间的电动势：电池恒定，交流取正弦，VCC 取档位 */
function srcV(p) {
  if (!p) return V_SRC;
  /*
   * 时钟源：前半周期 5 V、后半周期 0 V。
   * 方波不取负值——数字电路只认高低两档，做触发器时钟更不容易误解。
   */
  if (p.type === 'clk') {
    const T = 1 / clkFreq(p);
    return ((sim.t % T) < T / 2) ? V_SRC : 0;
  }
  if (p.type === 'vcc') return vccVolt(p);
  if (p.type !== 'ac') return V_SRC;
  return V_AC_PEAK * Math.sin(2 * Math.PI * acFreq(p) * sim.t);
}
const R_INT = 0.5;      // 电池内阻，短路时靠它限制干路电流
const R_LED = 8;        // LED 导通后的等效电阻（三色灯共用）
const V_BE = 0.68;      // 三极管基极-发射极导通压降
const R_BE = 60;        // 基极结导通后的等效电阻
const R_CE = 6;         // 饱和导通时集电极-发射极电阻
/*
 * 半线性三极管：集电极那条路不再只有通、断两档，而是变成一个受基极电流控制的电阻。
 *
 *   R_CE_eff = R_CE × max(1, I_B_SAT / Ib)
 *
 * Ib 大到 0.5 mA 以上时系数是 1，行为和原来的开关模型完全一样——这一点很重要，
 * 前面那些关卡（光控、马达、PNP 高边）全靠饱和导通，不能因为加了个模型就变暗。
 * Ib 很小的时候 R_CE_eff 变大，灯就暗下来，于是"基极电流越大、集电极电流越大"
 * 第一次变得看得见（配一个 100 kΩ 的基极电阻就是很好的演示）。
 *
 * 上限 2 kΩ：再大也只是"几乎不通"，但留一个有限值比无穷大更好收敛。
 */
const I_B_SAT = 0.0005;
const ibState = {};     // 元件 id → 上一轮解出来的基极电流（A）
const R_OHM = { bulb: 30, motor: 15, buzzer: 40, speaker: 8 };
/*
 * 灯泡的热模型。
 *
 * 现实里小灯泡是钨丝做的：电流越大，丝越热，电阻越大，热了以后又更难过热，
 * 于是电阻随功率一起往上走。这正是"串联越串越暗"的物理来源——
 * 串两颗，每颗只分到一半电压，功率不到一半，暗得很明显。
 *
 * 早先这里把灯泡当 30 Ω 定值电阻（就是 R_OHM.bulb），电流算得对，
 * 可亮度是拿电流除以一个常数得到的线性映射：串两颗还有 0.69 的亮度，
 * 在孩子眼里依然是"亮堂堂的"，"越串越暗"这个现象根本看不出来。
 *
 * 现在改成：电阻随功率上升（R_cold → R_cold + K），亮度按 实际功率/额定功率
 * 再做一次人眼感知的 Gamma 校正（线性映射会显得假亮）。
 * R_cold 沿用原来的 30 Ω，改动前后单个灯泡的观感不会突然跳变。
 */
const BULB_R_COLD = 30;      // Ω，冷态电阻（与 R_OHM.bulb 一致）
const BULB_RATED_P = 0.75;   // W，额定功率（2.5V 0.75W 小灯泡口径）
const BULB_HEAT_K = 45;      // Ω，满功率时的温升阻值增量
const BULB_GAMMA = 0.45;     // 人眼对亮度的感知指数，1.0 是线性

/*
 * 灯丝的热惯性 —— 这一条决定了"交流电下灯到底闪不闪"。
 * 之前亮度直接用**瞬时功率**算：1 Hz 时看不出问题（一周期 1 秒，跟得上），
 * 但 60 Hz 时功率每 16.7 ms 从 0 冲到峰值一次，亮度就跟着以 60 Hz 摆。
 * 而屏幕也是 60 fps，两者相位几乎锁死，结果是灯停在某个**随机亮度**上——
 * 可能刚好停在低点，5 V 的灯看着像没通电。
 * 真实钨丝的热时间常数在 100~200 ms 量级：60 Hz（16.7 ms）根本来不及跟随，
 * 灯是恒亮的；1 Hz（1000 ms）跟得上，该闪还是闪。这里取 120 ms。
 */
const BULB_TAU = 0.08;       // s，灯丝热时间常数
const bulbPow = {};          // 每个灯泡的滤后功率（灯丝"温度"的代理量）
/* 灯泡在给定功率下的热态电阻 */
function bulbR(P) {
  return BULB_R_COLD + (Math.max(0, P) / BULB_RATED_P) * BULB_HEAT_K;
}
/* 灯泡亮度：按功率比，再做感知 Gamma 校正 */
function bulbBrightness(P) {
  if (!(P > 0)) return 0;
  const ratio = Math.min(P / BULB_RATED_P, 1.6);   // 过载只到 1.6 倍封顶
  return Math.min(1, Math.pow(ratio, BULB_GAMMA));
}
/* 灯泡"看得见"的最小功率：低于额定功率的 6% 就算灭了 */
const BULB_P_MIN = BULB_RATED_P * 0.06;

/*
 * 电流表 / 电压表 / 滑动变阻器。
 * 表不给它们单独建模型，就用一只"电阻 + 读数"：电流表近乎短路（2 mΩ），
 * 电压表近乎断路（2 MΩ）。这样矩阵结构一点不用改，读数由端电压 / 分支电流得来；
 * 也天然解释了"电流表串进去会改变电路、电压表并上去不会"这件事。
 * 变阻器：20 Ω 的电阻丝被滑片分成两段（L–p、p–R），接哪两个脚就是哪一段（或两段串联）。
 */
const R_AM = 0.002;        // 电流表内阻
const R_VM = 2000000;      // 电压表内阻
/*
 * 滑动变阻器的规格：20 Ω / 200 Ω / 2 kΩ 都是实验室里真实存在的规格，做成可换的三档
 * （点一下元件换下一档，和电阻换阻值同一个手势）。默认给 200 Ω 是有算过的——
 * 这个 app 的负载是 30 Ω 的灯泡、15 Ω 的马达：
 *   20 Ω：串灯泡只从满亮掉到 85%，几乎看不出变暗，等于白装一个；
 *   200 Ω：滑片两头分别是 12 Ω / 188 Ω，灯泡从 98% 一路暗到 19%，全程都还在发光；
 *   2 kΩ：故意留的一档反例——串灯泡时电流只剩 2.6 mA，灯直接灭。
 *          "阻值太大也是断路"这件事，让他自己拖一遍比讲十遍都管用。
 */
const RHEO_RATED = [20, 200, 2000];
const RHEO_DEFAULT = 200;
/*
 * 麦克风：和光敏电阻同一套思路，只是把"光"换成"声"。
 * 安静的时侯 20 kΩ（几乎不通），周围有大声音时降到 150 Ω。
 * 真实的驻极体麦克风是内部的 JFET 随声压改通道电阻，配上偏置电阻就变成电压信号——
 * 这里直接把这个"随声音变化的电阻"建出来，正好对得上。
 */
const R_MIC_QUIET = 20000, R_MIC_LOUD = 150;
/* 声音能传多远：和光照一样，100 px 内算满响，超过 280 px 完全听不到 */
const SOUND_NEAR = 100, SOUND_FAR = 280;

/*
 * 电感和电容是这套求解器里仅有的两个**储能**元件，行为取决于时间：
 *   L：v = L·di/dt，C：i = C·dv/dt。
 * 所以它们不能只在直流稳态里当"导线 / 断路"，那只是 t→∞ 的结果。
 * 真正要做的对时间积分见下面的 transientStep()：用**后向欧拉伴随模型**，
 * 每一步把 L 化成「电导 g = 1/(R_L + L/h) ∥ 电流源」，把 C 化成「电导 g = C/h ∥ 电流源」，
 * 于是节点法矩阵的结构完全不用改，只在每步换掉这两类元件的系数。
 * 后向欧拉无条件稳定，代价是一阶精度——对 60 fps 的动画足够了。
 */
const R_COIL = 0.8;     // 线圈的直流电阻，串联在电感伴随模型里

/*
 * 两个有源器件的模型参数。都不做器件级的真实建模，只保留"能用对"的那部分：
 *   运放：输出 = 中间电位 + 增益 × 差模电压，再夹到电源轨之间。增益取 500 而不是无穷大，
 *         因为无穷大会让迭代在开关点附近来回跳；再配 60% 阻尼，几轮就收敛。
 *   555 ：内部两个比较器（1/3 与 2/3 电源）决定输出高低，输出经 15 Ω 驱动，
 *         输出为低时 7 脚对地导通（10 Ω）——这正是它能自激振荡的全部原因。
 */
const R_IC_OUT = 15;    // 运放 / 555 输出级的内阻
/*
 * 逻辑门。
 *   · 输入对 G 各挂 1 MΩ（R_GATE_IN）：悬空读 0，不会被"悬空"卡住；
 *   · 输出是"电平串内阻"的电压源，和运放 / 555 的输出级写法一样；
 *   · 判定阈值取 2.5 V（5 V 电源的一半）。
 */
/*
 * 七段数码管的段码：a 上、b 右上、c 右下、d 下、e 左下、f 左上、g 中。
 * 0~9 之外接着显示 A~F —— 四位二进制正好 0~15，计数器一路数下去不会"卡住"。
 */
const SEG7 = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg',
  'abc', 'abcdefg', 'abcdfg', 'abcefg', 'cdefg', 'adef', 'bcdeg', 'adefg', 'aefg'];
const V_LOGIC = 2.5;
const R_GATE_OUT = 150;
const R_GATE_IN = 1000000;
/*
 * D 触发器的状态。q = 锁存的值，clk = 上一拍时钟是高还是低（判上升沿用）。
 * 跨帧保留，所以放在模块级；元件删了 / 换关时跟着清。
 */
const ffQ = {};
const ffClk = {};
/* 计数器：当前值 + 上一拍的时钟电平（判上升沿） */
const cntVal = {};
const cntClk = {};
const GATE_FN = {
  and: function (a, b) { return a && b; },
  or: function (a, b) { return a || b; },
  not: function (a) { return !a; },
  xor: function (a, b) { return a !== b; }
};
function isGate(type) { return !!GATE_FN[type]; }
const R_IC_DIS = 10;    // 555 放电管导通电阻
const OPAMP_GAIN = 500;

/*
 * 光耦：输入侧是红外发光管（压降 1.2 V、导通电阻 5 Ω），输出侧是光敏三极管。
 * 两边电气上完全隔离，只靠"输入电流有多大"决定输出通断——这就是它存在的意义：
 * 弱电那边一个信号，可以在完全不共地的情况下控制强电那边。
 * 阈值取 0.8 mA：真实的 PC817 大约 1 mA 起就开始导通。
 */
const V_OPTO = 1.2;      // 输入发光管正向压降
const R_OPTO = 5;        // 输入发光管导通后的等效电阻
const I_OPTO_ON = 0.0008; // 输入电流超过这个值，输出侧开始导通

/*
 * 电感和电容的可选值。电感按常见标称档存 mH（和电容存 μF 同一套路），
 * 仿真时再换算成亨利：L_H = val · 1e-3。档位覆盖数百 μH～数百 mH，
 * 标签读起来像真零件；和电容搭配时，示波器上的 LC 周期仍看得出来。
 *   100 mH + 10 mF → T ≈ 0.20 s ≈ 5 Hz
 *   220 mH + 10 mF → T ≈ 0.29 s ≈ 3.4 Hz
 * 注意：C 到数 mF 时伴随电导 2C/h 很大，非线性轮次容易打满；第25关用 8 H + 3.5 mF 把肉眼闪速压到约 2 Hz。
 */
const L_VALUES = [0.47, 1, 4.7, 10, 47, 100, 220, 470, 1000, 2200, 5000, 8000, 10000];   // 毫亨（≥1000 按亨利显示；8 H/10 H 给慢闪 LC）
/*
 * 电容从 10 µF 一路到 10 mF，跨越三个数量级。小容量的几档是给整流滤波
 * 用的：全波整流后纹波频率 100 Hz，63 mA 的负载在 470 µF 上还有 1.3 V 的
 * 起伏，10 µF 基本滤不住、波形就是馒头波本身，4700 µF 上只剩 0.13 V。
 * 示波器上换一档，就能看出"电容越大、波形越平"。
 */
const C_VALUES = [10, 47, 100, 470, 1000, 2200, 3500, 4700, 10000];   // 微法（3500=3.5 mF 给约 2 Hz 闪灯）

/* p.val 存的是数值本身（和电阻的 p.ohm 一样，不存下标） */
function valList(p) { return (p && p.type === 'capacitor') ? C_VALUES : L_VALUES; }
function valIdx(p) {
  const list = valList(p);
  const i = list.indexOf(p && p.val);
  if (i >= 0) return i;
  /* 存档里没有的旧值落到默认档，别因为表一变就跳到别的容量上去 */
  const j = list.indexOf((p && p.type === 'capacitor') ? 4700 : 100);
  return j >= 0 ? j : 0;
}
function valOf(p) { return valList(p)[valIdx(p)]; }
function valLabel(p) {
  const v = valOf(p);
  if (p.type !== 'capacitor') {
    /* 不满 1 mH 用 μH；满 1 H（1000 mH）用 H，对齐图二「5 H」标签 */
    if (v < 1) return Math.round(v * 1000) + ' μH';
    if (v >= 1000) {
      const h = v / 1000;
      return (Number.isInteger(h) ? h : +h.toFixed(2)) + ' H';
    }
    return v + ' mH';
  }
  /* 不满 1 mF 的用 μF 说，比写成 0.01 mF 好读 */
  return v >= 1000 ? (v / 1000) + ' mF' : v + ' μF';
}

/*
 * 光敏电阻：暗处 100 kΩ，强光下 120 Ω。跨度三个数量级，孩子才看得出"亮不亮"的差别。
 * 亮阻不能取太高——5 V 下要让一个灯泡（30 Ω、起亮点 12 mA）真的亮起来，
 * 总阻值必须压到 400 Ω 以内，所以亮阻和光照半径是配套定死的。
 */
const R_LDR_DARK = 100000, R_LDR_LIGHT = 120;
/*
 * 灯能照多远：100 px 以内算满照，超过 280 px 就完全照不到。
 * 这个半径第一版给到 450 px，结果画布总共才 1100 宽——把手电筒拖到对面时
 * 距离还有 400 多 px，光照只是变弱而没有归零，于是"拖远了灯不灭"。
 * 收到 280 px 之后，拖开 400 px 就是彻底黑，光控电路才有"开关感"。
 */
const LIGHT_NEAR = 100, LIGHT_FAR = 280;

/*
 * 满亮度电流。这个数是"视觉亮度的分母"，不是器件额定值，所以要让十档电阻
 * 各自落在不同的亮度上，而不是全都顶到 1：
 *   LED 串 1kΩ → 3.1mA → 0.10    220Ω → 13.6mA → 0.45    4.7kΩ → 0.66mA → 0.02
 *   LED 串 100Ω → 28.6mA → 0.95   10Ω  → 168mA → 1（过流，要报警）
 * 取 20mA 的话 100Ω 和 10Ω 会一起被夹到 1，孩子就看不出"再小一点更亮"了。
 */
const I_FULL = { ledR: 0.03, ledG: 0.03, ledB: 0.03, bulb: 0.12, motor: 0.2, buzzer: 0.08, speaker: 0.15 };
/*
 * 能看见的最小电流。LED 定得比额定低很多：串 4.7kΩ 时只有 0.66 mA，
 * 真实世界里这是一点微光，不是熄灭。若按额定附近取阈值，10 档阻值里
 * 后 6 档会全变成"没反应"，反而让孩子以为元件坏了。
 */
const I_MIN = { ledR: 0.0004, ledG: 0.0004, ledB: 0.0004, bulb: 0.012, motor: 0.01, buzzer: 0.004, speaker: 0.004 };
const I_SHORT = 2;      // 干路超过 2A 判为短路
const I_LED_MAX = 0.035; // LED 超过 35mA 就要提醒了

/* LED 的正向压降：红光最低、蓝光最高，这是真实的物理差别，不是配色 */
/*
 * 指数型二极管模型（肖克利方程）：I = Is·(e^(Vj/(n·Vt)) − 1)
 * 参数按"15 mA 时压降正好等于原标称值"反推：nVt = n·25.85 mV，Vj = Vf − I·Rs，
 * Is = I / e^(Vj/nVt)。所以标称工作点附近的电流和原来几乎一致，
 * 变的是**中间过程**：电流小时压降明显低一截，反向有微小漏电。
 */
const VT = 0.02585;      // 热电压 kT/q（300 K）
/*
 * vmax 是数值护栏，**不是工作上限**。之前图省事按"标称压降"给（LED 3.0 V），
 * 结果大电流时端电压要 4.68 V（结 1.96 + 串联电阻 0.34 A × 8 Ω），被钳死，
 * 迭代永远到不了解 —— LED 串 1 Ω、10 Ω 直接报 0 mA，过流永远不触发。
 * 现在放到明显高于任何合法工作点的位置，真正的防爆交给 pnjlim 的对数压缩。
 */
const DEV = {
  ledR:  { Is: 1.2e-17, n: 2.0, Rs: 8,   vmax: 3.0 },
  ledG:  { Is: 3.8e-19, n: 2.0, Rs: 8,   vmax: 3.4 },
  ledB:  { Is: 1.1e-26, n: 2.0, Rs: 8,   vmax: 4.2 },
  diode: { Is: 2.5e-14, n: 1.0, Rs: 0.5, vmax: 1.4 }
};
function devOf(type) { return DEV[type] || DEV.ledR; }
function clampDev(v, dm) { return Math.max(-2.5, Math.min(dm.vmax, v)); }

/*
 * pnjlim 限幅——这次回归的根因。
 * 指数方程在迭代里最怕一件事：线性化点一步跳到钳位上限。
 * 上限 3.0 V 处结电流是 20 A，等效偏置 V0 = Vd − Id/geff = −157 V，
 * 于是"电导 0.125 S 串一个 −157 V 的源"，在 v = 2 V 处就能抽出 19.9 A——
 * 关卡 9 的 LED 报 709 mA、555 的 LED 被拖死，全是它干的。
 * SPICE 的解法就叫 pnjlim：每轮线性化最多把结电压推进 0.35 V，
 * 让工作点一小步一小步爬到真实解。60 轮的迭代预算绰绰有余。
 */
/*
 * 这是 SPICE3 里 pnjlim 的原始形式，不是我拍脑袋的"每轮 0.35 V"。
 * 第一版图省事写了固定步长，结果工作点会走进 2.8 V 那片爆炸区——
 * 那里结电流已经 20 A，等效偏置 −157 V，迭代在"截止(4.9 V)"和"短路(20 A)"
 * 之间来回跳，最后停在 1.4 V、等效电导 1e-4 S，LED 电流报成 0.47 mA。
 * 对数压缩能把大跨度一步压到膝盖附近（1.4→4.9 V 只走到 1.62 V），
 * 然后一点点逼近真实解，永远不踏进爆炸区。
 */
function vCritOf(dm) {
  const vt = dm.n * VT;
  return vt * Math.log(vt / (Math.SQRT2 * dm.Is));
}
function limitVd(vNew, vOld, dm) {
  const vt = dm.n * VT;
  const vcrit = vCritOf(dm);
  if (vNew <= vcrit) return vNew;
  if (Math.abs(vNew - vOld) <= 2 * vt) return vNew;
  if (vOld > 0) {
    const arg = 1 + (vNew - vOld) / vt;
    return arg > 0 ? vOld + vt * Math.log(arg) : vcrit;
  }
  return vt * Math.log(vNew / vt);
}
function clampCur(i) { return Math.max(-1.0, Math.min(20, i)); }
function devCur(vd, dm) { return clampCur(dm.Is * (Math.exp(vd / (dm.n * VT)) - 1)); }

function vfOf(type) {
  if (LED_KIND[type]) return LED_KIND[type].vf;
  return type === 'diode' ? V_DIODE : 1.9;
}
function rfOf(type) { return type === 'diode' ? R_DIODE : R_LED; }
function rgbType(t) { return 'led' + t.toUpperCase(); }

/*
 * 只把"理想导体"合并成同一个节点：导线、闭合的开关、双掷开关选中的那一侧。
 * 电阻不能合并——它在电路里是要算压降的元件，不是导线。
 */
function buildConductorNets() {
  const parent = {};
  function find(x) {
    if (parent[x] === undefined) parent[x] = x;
    let r = x;
    while (parent[r] !== r) r = parent[r];
    while (parent[x] !== r) { const n = parent[x]; parent[x] = r; x = n; }
    return r;
  }
  function union(a, b) {
    const ra = find(a), rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  }
  parts.forEach(function (p) {
    portsOf(p).forEach(function (s) { find(portKey(p, s)); });
  });
  links.forEach(function (l) { union(l.a, l.b); });
  parts.forEach(function (p) {
    if ((p.type === 'switch' || p.type === 'key') && p.closed) union(portKey(p, 'L'), portKey(p, 'R'));
    if (p.type === 'spdt') union(portKey(p, 'L'), portKey(p, p.side === 'R2' ? 'R2' : 'R1'));
  });
  // 所有 GND 符号电气上等电位（理想地），复杂电路随处可接
  let gndAnchor = null;
  parts.forEach(function (p) {
    if (p.type !== 'gnd') return;
    const k = portKey(p, 'G');
    if (gndAnchor === null) gndAnchor = k;
    else union(k, gndAnchor);
  });
  return { find: find };
}

// 高斯消元（列主元），矩阵很小，够用
/* 集电极-发射极的等效电阻：基极电流越小，这条路越窄 */
function rceOf(p) {
  const ib = ibState[p.id];
  if (ib === undefined || !(ib > 0)) return R_CE;
  return Math.min(2000, R_CE * Math.max(1, I_B_SAT / ib));
}

function solveLinear(A, rhs) {
  const n = rhs.length;
  const M = [];
  for (let i = 0; i < n; i++) M.push(A[i].slice().concat([rhs[i]]));
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    }
    if (Math.abs(M[piv][col]) < 1e-14) return null;
    if (piv !== col) { const t = M[piv]; M[piv] = M[col]; M[col] = t; }
    const d = M[col][col];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col] / d;
      if (!f) continue;
      for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c];
    }
  }
  const x = new Array(n);
  for (let i = 0; i < n; i++) x[i] = M[i][n] / M[i][i];
  return x;
}

/*
 * 示波器的观察点：交流电路里最该看的是负载两端那条电压——整流桥出来是
 * 馒头波，并上滤波电容就慢慢变平，这件事看波形一眼就懂，灯只会说"亮着"。
 * 探针按"孩子最常接的负载"排序，取第一个。
 */
const PROBE_ORDER = ['bulb', 'ledR', 'ledG', 'ledB', 'motor', 'buzzer', 'speaker'];
function probePart() {
  for (let i = 0; i < PROBE_ORDER.length; i++) {
    for (let j = 0; j < parts.length; j++) {
      if (parts[j].type === PROBE_ORDER[i]) return parts[j];
    }
  }
  return null;
}

/*
 * illum 是"每个光敏电阻受到多少光照"的表（0~1），由 analyze() 用上一轮的亮度算出来再传进来。
 * 光敏电阻会反过来影响灯的亮度，形成一条回环，所以 analyze 里跑几轮让它收敛。
 */
function solveCircuit(illum, h, commit, snd) {
  const light = illum || {};
  const sound = snd || {};
  /* 麦克风的阻值随"周围有多响"变化，和光敏电阻同一个套路 */
  function micG(p) {
    const lv = Math.max(0, Math.min(1, sound[p.id] || 0));
    const gQ = 1 / R_MIC_QUIET, gL = 1 / R_MIC_LOUD;
    return gQ + (gL - gQ) * lv;
  }
  function ldrG(p) {
    const lv = Math.max(0, Math.min(1, light[p.id] || 0));
    const gDark = 1 / R_LDR_DARK, gLight = 1 / R_LDR_LIGHT;
    return gDark + (gLight - gDark) * lv;
  }
  const res = {
    shorted: false, current: {}, bright: {}, lit: {},
    conducting: {}, overCurrent: {}, reversed: {}, dim: {},
    rgb: {}, ohms: {}, capV: {}, maxI: 0, ok: false,
    burnt: {},   // 烧掉的元件：支路断开，灯不亮
    gate: {},    // 逻辑门的输出电平（true = 高）
    segOn: {},   // 数码管当前点亮了哪几段（比如 'bc'）
    signed: {},  // 带符号的电流（L → R 为正）：马达靠它分正反转
    read: {}     // 表的读数 / 变阻器两段的信息，refresh() 里格式化成文字
  };
  // 电源：电池 / 交流 / 方波时钟 / VCC。VCC 是对地的单端电压源。
  const srcs = parts.filter(function (p) {
    return p.type === 'battery' || p.type === 'ac' || p.type === 'clk' || p.type === 'vcc';
  });
  const gnds = parts.filter(function (p) { return p.type === 'gnd'; });
  if (!srcs.length) return res;
  /*
   * 交流源在场时，二极管周期性反偏、LED 的电流是脉动的，这些都是整流的正常
   * 工作状态。按直流口径去判"接反了"会每半个周期命中一次，提示跟着开关点
   * 来回抖，看起来就是一直在报警。所以这类判定要先看有没有交流源。
   */
  // 时变源（交流 / 方波时钟）在场时，脉动电流是正常的，别按直流口径判
  const acOn = srcs.some(function (p) { return p.type === 'ac' || p.type === 'clk'; });
  /* 含 L / C 的电路要走时间轴，电流本来就在从 0 爬升，峰值不代表稳态 */
  const pulsed = acOn || simNeeds();

  const nets = buildConductorNets();

  /*
   * 电池正负极被一根导线直接连起来时，两端并成同一个节点 —— 节点法里
   * 这会让参考点也落在那个节点上，整张矩阵退化成奇异的，解出来是空，
   * 于是 maxI 停在 0、短路永远报不出来。这是孩子最容易试的一件事
   * （"把电池两头连起来会怎样"），必须单独挡在最前面。
   * VCC 直接短到 GND 同理。
   */
  const deadShort = srcs.some(function (b) {
    // buildConductorNets() 返回的是带 find 方法的并查集，不是按端口名索引的表
    if (b.type === 'vcc') {
      if (!gnds.length) return false;
      return nets.find(portKey(b, 'L')) === nets.find(portKey(gnds[0], 'G'));
    }
    return nets.find(portKey(b, 'L')) === nets.find(portKey(b, 'R'));
  });
  if (deadShort) {
    res.ok = true;
    res.shorted = true;
    // 交流按峰值算，否则正弦过零那一瞬间短路反而报不出来
    const s0 = srcs[0];
    res.maxI = (s0.type === 'ac' ? V_AC_PEAK : (s0.type === 'vcc' ? vccVolt(s0) : V_SRC)) / R_INT;
    return res;
  }

  const idx = {};
  let n = 0;
  function nodeOf(part, side) {
    const r = nets.find(portKey(part, side));
    if (idx[r] === undefined) idx[r] = n++;
    return idx[r];
  }
  parts.forEach(function (p) { portsOf(p).forEach(function (s) { nodeOf(p, s); }); });
  // 只有 VCC、没有任何回流地（GND 或两端电源的负极）时解不了
  const classicSrc = srcs.filter(function (p) { return p.type !== 'vcc'; });
  if (!classicSrc.length && !gnds.length) return res;
  if (n < 2) return res;

  /*
   * 每个节点上挂了多少个元件端子。只有 1 个就说明这个端子悬空。
   * 悬空的节点会被下面那行 1e-9 兜底拉到 0V 附近，于是"集电极电压高于发射极"
   * 这种判断会假成立——三极管明明没接负载，却被算成导通了。
   */
  const deg = new Array(n).fill(0);
  parts.forEach(function (p) {
    portsOf(p).forEach(function (s) { deg[nodeOf(p, s)]++; });
  });

  /*
   * 参考地优先用 GND 符号；没有就退回两端电源的负极。
   * 只有 VCC + GND 时，地就是 GND；只有电池时行为和从前一样。
   */
  const ref = gnds.length
    ? nodeOf(gnds[0], 'G')
    : nodeOf(classicSrc[0] || srcs[0], 'R');

  // 非线性初值：LED 全断、三极管的基极结和集电极通路都全断
  const st = {};   // 基极结 / LED / RGB 单通道 是否正向导通
  const sc = {};   // 三极管的集电极-发射极是否真正通流
  const oa = icState.oa, oh = icState.oh;
  const dused = {}, dgeff = {}, dv0 = {};   // 二极管的线性化状态
  /*
   * 灯泡的热态阻值，跨轮保留。
   * 钨丝的电阻取决于温度，而温度取决于功率，功率又取决于电流，电流取决于电阻——
   * 是个环。所以灯泡的阻值必须跟着迭代一起收敛，不能一次算定。
   * 每轮用上一轮解出的阻值组装矩阵，解出新的功率再更新阻值，
   * 直到阻值不再变化（和 st / sc / dgeff 那套非线性器件是同一个套路）。
   *
   * bulbState.r 是跨 solveCircuit 调用共享的（热启动用），
   * 这里取个局部引用只是为了让下面的代码读起来短一点。
   */
  const bulbRState = bulbState.r;
  parts.forEach(function (p) {
    if (isDiodeLike(p.type) || p.type === 'npn' || p.type === 'pnp') st[p.id] = false;
    if (p.type === 'npn' || p.type === 'pnp') sc[p.id] = false;
    // 光耦：st 管输入发光管，sc 管输出侧光敏三极管
    if (p.type === 'opto') { st[p.id] = false; sc[p.id] = false; }
    // RGB 灯三路各自独立导通，所以状态用 "元件id:通道" 当键
    if (p.type === 'rgbLed') {
      st[p.id + ':r'] = false; st[p.id + ':g'] = false; st[p.id + ':b'] = false;
    }
    // 有源器件输出电平 oa / 555 滞回 oh 跨 solve 保留（与 ffQ/cntVal 同类），
    // 只在 clearBoard（删件清盘/换关）里整体清空；这里不再每轮无条件清零。
  });

  let v = null;
  /*
   * 迭代上限：仿真子步用 28 轮，静态 analyze 用 48 轮。
   * 以前写死 120——二极管 pnjlim + 大电容伴随模型时几乎每步打满，
   * 再乘一帧几十上百子步，整页直接卡成幻灯片。多数工作点 10 轮内收敛，
   * 下面仍有 if (!changed) break，真遇到硬案子 48 也够（注释里原本就说 60 绰绰有余）。
   */
  const maxRound = commit ? 28 : 48;
  for (let round = 0; round < maxRound; round++) {
    const A = [], rhs = [];
    for (let i = 0; i < n; i++) { A.push(new Array(n).fill(0)); rhs.push(0); }

    function cond(a, b, g) {
      if (a === b || !isFinite(g) || g === 0) return;
      A[a][a] += g; A[b][b] += g; A[a][b] -= g; A[b][a] -= g;
    }
    // 从 b 抽走 i、往 a 注入 i
    function inj(a, b, i) { rhs[a] += i; rhs[b] -= i; }

    srcs.forEach(function (b) {
      const g = 1 / R_INT;
      if (b.type === 'vcc') {
        // VCC：单端，对参考地（GND 或其它电源负极）输出固定电压
        const p = nodeOf(b, 'L');
        const q = ref;
        cond(p, q, g);
        inj(p, q, srcV(b) * g);
        return;
      }
      const p = nodeOf(b, 'L'), q = nodeOf(b, 'R');
      cond(p, q, g);
      inj(p, q, srcV(b) * g);
    });

    parts.forEach(function (p) {
      if (p.type === 'resistor') {
        cond(nodeOf(p, 'L'), nodeOf(p, 'R'), 1 / Math.max(ohmOf(p), 0.05));
      } else if (isDiodeLike(p.type)) {
        if (p.burnt) return;   // 烧断了，这条支路不存在
        /*
         * 每轮在上一轮的工作点上做切线线性化（牛顿迭代）：
         *   Id  = Is·(e^(Vd/nVt) − 1)    在当前 Vd 求值
         *   gj  = Id/(nVt)               结的增量电导
         *   geff = 1/(Rs + 1/gj)         把串联电阻折进去
         * 等效为"电导 geff 串一个偏置 V0"，V0 = Vd − Id/geff。
         */
        const dm = devOf(p.type);
        const a = nodeOf(p, 'L'), b = nodeOf(p, 'R');
        /*
         * 线性化的是**结电压**，不是端电压 —— 这一点很关键。
         * 把串联电阻 Rs 折进"线性化点"的话，大电流时端电压要爬到 4.7 V
         * （结 2 V + 0.34 A × 8 Ω），而对数压缩每轮只走 0.23 V，60 轮根本到不了，
         * 于是 LED 串 1 Ω/10 Ω 直接报 0 mA、过流永远不触发。
         * 改成：结电压只爬到 ~2 V（几轮就够），Rs 上的压降交给矩阵去解。
         *   端电压 = Vj + Id·Rs
         *   等效：i = geff·(端电压 − V0)，V0 = Vj + Id·Rs − Id/geff
         */
        const vOld = (dused[p.id] !== undefined) ? dused[p.id] : (icState.dlast[p.id] || 0);
        const vTerm = v ? (v[a] - v[b]) : vOld;
        const iPrev = devCur(vOld, dm);
        const vj = limitVd(clampDev(vTerm - iPrev * dm.Rs, dm), vOld, dm);
        const Id = devCur(vj, dm);
        const gj = Math.max(1e-12, Id / (dm.n * VT));
        const geff = 1 / (dm.Rs + 1 / gj);
        const v0 = vj + Id * dm.Rs - Id / geff;
        dused[p.id] = vj;
        icState.dlast[p.id] = vj;   // 下一次求解的第一轮，从这儿继续限
        dgeff[p.id] = geff;
        dv0[p.id] = v0;
        cond(a, b, geff);
        inj(a, b, geff * v0);
      } else if (p.type === 'rgbLed') {
        // 三路各自是一条"LED + 正向压降"，共用下面那个负极
        ['r', 'g', 'b'].forEach(function (ch) {
          const k = p.id + ':' + ch;
          if (!st[k]) return;
          const g = 1 / R_LED;
          cond(nodeOf(p, ch), nodeOf(p, 'k'), g);
          inj(nodeOf(p, ch), nodeOf(p, 'k'), g * vfOf(rgbType(ch)));
        });
      } else if (p.type === 'opto') {
        // 输入侧发光管（和二极管同一套正向结模型）
        if (st[p.id]) {
          const g = 1 / R_OPTO;
          cond(nodeOf(p, 'A'), nodeOf(p, 'K'), g);
          inj(nodeOf(p, 'A'), nodeOf(p, 'K'), g * V_OPTO);
        }
        // 输出侧光敏三极管：输入有电流才导通
        if (sc[p.id]) cond(nodeOf(p, 'C'), nodeOf(p, 'E'), 1 / R_CE);
      } else if (isGate(p.type) || p.type === 'mux' || p.type === 'dff' || p.type === 'ic138') {
        /*
         * 门 / 选择器 / 触发器 / 译码器：输入对 G 挂一只 1 MΩ，输出对 G 是"电平 + 内阻"。
         * 电平取上一轮解出来的 oa，靠外层轮次收敛（和运放同一套）。
         */
        const ins = (p.type === 'not') ? ['A']
          : (p.type === 'dff') ? ['D', 'CLK']
            : (p.type === 'ic138') ? ['A', 'B', 'C'] : ['A', 'B'];
        if (p.type === 'mux') ins.push('S');
        ins.forEach(function (sd) { cond(nodeOf(p, sd), nodeOf(p, 'G'), 1 / R_GATE_IN); });
        const gGate = 1 / R_GATE_OUT;
        if (p.type === 'ic138') {
          // 八路输出各接一个电压源，电平在下面的收敛循环里定
          for (let i = 0; i < 8; i++) {
            const sd = 'Y' + i;
            cond(nodeOf(p, sd), nodeOf(p, 'G'), gGate);
            inj(nodeOf(p, sd), nodeOf(p, 'G'), (oa[p.id + ':' + sd] || 0) * gGate);
          }
        } else if (p.type === 'dff') {
          // Q 和 Q̄ 是互补的两个输出
          cond(nodeOf(p, 'Q'), nodeOf(p, 'G'), gGate);
          inj(nodeOf(p, 'Q'), nodeOf(p, 'G'), (oa[p.id] || 0) * gGate);
          cond(nodeOf(p, 'QN'), nodeOf(p, 'G'), gGate);
          inj(nodeOf(p, 'QN'), nodeOf(p, 'G'), (V_SRC - (oa[p.id] || 0)) * gGate);
        } else {
          cond(nodeOf(p, 'Y'), nodeOf(p, 'G'), gGate);
          inj(nodeOf(p, 'Y'), nodeOf(p, 'G'), (oa[p.id] || 0) * gGate);
        }
      } else if (p.type === 'cnt4') {
        ['CLK', 'RST'].forEach(function (sd) { cond(nodeOf(p, sd), nodeOf(p, 'G'), 1 / R_GATE_IN); });
        const gc = 1 / R_GATE_OUT;
        for (let i = 0; i < 4; i++) {
          const sd = 'Q' + i;
          cond(nodeOf(p, sd), nodeOf(p, 'G'), gc);
          inj(nodeOf(p, sd), nodeOf(p, 'G'), (oa[p.id + ':' + sd] || 0) * gc);
        }
      } else if (p.type === 'seg7') {
        ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'].forEach(function (sd) {
          cond(nodeOf(p, sd), nodeOf(p, 'G'), 1 / R_GATE_IN);
        });
      } else if (p.type === 'dec7') {
        ['B0', 'B1', 'B2', 'B3'].forEach(function (sd) { cond(nodeOf(p, sd), nodeOf(p, 'G'), 1 / R_GATE_IN); });
        const gd7 = 1 / R_GATE_OUT;
        for (let i = 0; i < 7; i++) {
          const sd = ['a', 'b', 'c', 'd', 'e', 'f', 'g'][i];
          cond(nodeOf(p, sd), nodeOf(p, 'G'), gd7);
          inj(nodeOf(p, sd), nodeOf(p, 'G'), (oa[p.id + ':' + sd] || 0) * gd7);
        }
      } else if (p.type === 'opamp' || p.type === 'ic555') {
        /*
         * 输出级当"电压源 + 内阻"接进去：电导 1/R_IC_OUT 并联一个电流源。
         * 电压取上一轮算出来的输出电平（oa），靠外面那轮"解完再修正"逐步收敛。
         * 555 输出为低时，7 脚放电管导通，把 DIS 拉到地——这就是放电回路的通路。
         */
        const g = 1 / R_IC_OUT;
        cond(nodeOf(p, 'O'), nodeOf(p, 'G'), g);
        inj(nodeOf(p, 'O'), nodeOf(p, 'G'), (oa[p.id] || 0) * g);
        if (p.type === 'ic555' && !oh[p.id]) {
          cond(nodeOf(p, 'D'), nodeOf(p, 'G'), 1 / R_IC_DIS);
        }
      } else if (p.type === 'inductor') {
        /*
         * 电感的后向欧拉伴随模型：串联 R_COIL 之后
         *   g = 1 / (R_L + L/h)，等效电流源 = g · (L/h) · i_prev
         * h→0 时 g→0（相当于开路，电流不能突变），h→∞ 时 g→1/R_L（相当于导线，就是直流稳态）。
         * 这两个极限正好对上物理直觉，也说明这套模型不需要为直流和瞬态各写一套。
         */
        if (h > 0) {
          const L = valOf(p) * 1e-3, k = h / (2 * L);
          const g = k / (1 + R_COIL * k);
          const iPrev = simState.iL[p.id] || 0, vPrev = simState.vL[p.id] || 0;
          /*
           * 梯形法：i(t) = i(t-h) + h/(2L)·[v(t) + v(t-h)]，串联 R_COIL 之后化成
           *   g = k/(1+R·k)，历史项 hist = g·v_prev + i_prev·(1-R·k)/(1+R·k)
           * 分支电流 i = g·v + hist 在节点 L 上是「流出」的，进 KCL 时右边要加 −hist。
           * 写成正值会变成正反馈，几步内指数发散——第一版就是这么炸的。
           */
          const hist = g * vPrev + iPrev * (1 - R_COIL * k) / (1 + R_COIL * k);
          cond(nodeOf(p, 'L'), nodeOf(p, 'R'), g);
          inj(nodeOf(p, 'L'), nodeOf(p, 'R'), -hist);
        } else {
          cond(nodeOf(p, 'L'), nodeOf(p, 'R'), 1 / R_COIL);
        }
      } else if (p.type === 'capacitor') {
        /*
         * 电容的伴随模型：g = C/h，等效电流源 = g · v_prev。
         * h→0 时 g→∞（相当于短路，电压不能突变），h→∞ 时 g→0（相当于断路，就是直流稳态）。
         * 直流稳态那条分支干脆什么都不加——断路本来就是"没有这条支路"。
         */
        if (h > 0) {
          /*
           * 梯形法：v(t) = v(t-h) + h/(2C)·[i(t) + i(t-h)]，化成
           *   g = 2C/h，历史项 K = g·v_prev + i_prev，分支电流 i = g·v − K，
           * 所以节点 L 注入 +K。
           */
          const C = valOf(p) * 1e-6, g = 2 * C / h;
          const vPrev = simState.vC[p.id] || 0, iPrev = simState.iC[p.id] || 0;
          cond(nodeOf(p, 'L'), nodeOf(p, 'R'), g);
          inj(nodeOf(p, 'L'), nodeOf(p, 'R'), g * vPrev + iPrev);
        }
      } else if (p.type === 'ldr') {
        cond(nodeOf(p, 'L'), nodeOf(p, 'R'), ldrG(p));
      } else if (p.type === 'mic') {
        cond(nodeOf(p, 'L'), nodeOf(p, 'R'), micG(p));
      } else if (p.type === 'ammeter') {
        cond(nodeOf(p, 'L'), nodeOf(p, 'R'), 1 / R_AM);
      } else if (p.type === 'voltmeter') {
        cond(nodeOf(p, 'L'), nodeOf(p, 'R'), 1 / R_VM);
      } else if (p.type === 'rheo') {
        // 滑片把整根电阻丝分成两段，两段各自是一条电导；接 L–p 就只有前一段在电路里
        const th = slideOf(p), Rt = rheoRated(p);
        cond(nodeOf(p, 'L'), nodeOf(p, 'p'), 1 / (Rt * th));
        cond(nodeOf(p, 'p'), nodeOf(p, 'R'), 1 / (Rt * (1 - th)));
      } else if (p.type === 'bulb') {
        // 灯泡用的是热态阻值（随功率上升），初值取冷态
        const Rb = bulbRState[p.id] || BULB_R_COLD;
        cond(nodeOf(p, 'L'), nodeOf(p, 'R'), 1 / Rb);
      } else if (R_OHM[p.type]) {
        cond(nodeOf(p, 'L'), nodeOf(p, 'R'), 1 / R_OHM[p.type]);
      } else if (p.type === 'npn' || p.type === 'pnp') {
        if (!st[p.id]) return;
        const g = 1 / R_BE;
        if (p.type === 'npn') {
          cond(nodeOf(p, 'B'), nodeOf(p, 'E'), g);
          inj(nodeOf(p, 'B'), nodeOf(p, 'E'), g * V_BE);
        } else {
          cond(nodeOf(p, 'E'), nodeOf(p, 'B'), g);
          inj(nodeOf(p, 'E'), nodeOf(p, 'B'), g * V_BE);
        }
        // 集电极通路另外用 sc 门控：基极通了但它自己接反了，这条路也不许通
        // 阻值由基极电流决定（半线性），Ib 足够大时就退回 R_CE
        if (sc[p.id]) cond(nodeOf(p, 'C'), nodeOf(p, 'E'), 1 / rceOf(p));
      }
    });

    for (let i = 0; i < n; i++) A[i][i] += 1e-9;   // 悬空节点兜底，避免矩阵奇异
    A[ref].fill(0); A[ref][ref] = 1; rhs[ref] = 0;

    v = solveLinear(A, rhs);
    if (!v) return res;

    let changed = false;
    parts.forEach(function (p) {
      if (isDiodeLike(p.type)) {
        // 指数模型没有"通/断"可翻，改成看线性化工作点和这轮解出来的差多少
        const dm2 = devOf(p.type);
        const va = v[nodeOf(p, 'L')], vb = v[nodeOf(p, 'R')];
        const iNow = devCur(dused[p.id] || 0, dm2);
        const vjNow = clampDev(va - vb - iNow * dm2.Rs, dm2);
        if (Math.abs(vjNow - (dused[p.id] || 0)) > 1e-5) changed = true;
        st[p.id] = va - vb > 0.1;
      } else if (p.type === 'rgbLed') {
        ['r', 'g', 'b'].forEach(function (ch) {
          const k = p.id + ':' + ch;
          const va = v[nodeOf(p, ch)], vb = v[nodeOf(p, 'k')], vf = vfOf(rgbType(ch));
          if (st[k]) {
            if ((va - vb - vf) / R_LED < -1e-6) { st[k] = false; changed = true; }
          } else if (va - vb > vf + 0.02) { st[k] = true; changed = true; }
        });
      } else if (p.type === 'opto') {
        const va = v[nodeOf(p, 'A')], vk = v[nodeOf(p, 'K')];
        const vc = v[nodeOf(p, 'C')], ve = v[nodeOf(p, 'E')];
        // 先判断输入发光管通不通
        if (st[p.id]) {
          if ((va - vk - V_OPTO) / R_OPTO < -1e-6) { st[p.id] = false; changed = true; }
        } else if (va - vk > V_OPTO + 0.02) { st[p.id] = true; changed = true; }
        // 输入电流够大 + 集电极电位不低于发射极 + 两端都接着东西 → 输出导通
        const iLed = st[p.id] ? (va - vk - V_OPTO) / R_OPTO : 0;
        const open = deg[nodeOf(p, 'C')] <= 1;
        const on = iLed > I_OPTO_ON && !open && (vc >= ve - 1e-3);
        if (sc[p.id] !== on) { sc[p.id] = on; changed = true; }
      } else if (p.type === 'opamp') {
        const vp = v[nodeOf(p, 'P')], vn = v[nodeOf(p, 'N')];
        const vg = v[nodeOf(p, 'G')], vv = v[nodeOf(p, 'V')];
        const span = Math.max(0.3, vv - vg);
        const mid = vg + span / 2;
        let target = mid + OPAMP_GAIN * (vp - vn);
        target = Math.max(vg, Math.min(vv, target));   // 输出夹在电源轨之间
        // 阻尼 60%：直接取 target 会在开关点附近来回跳，收敛不下来
        const prev = oa[p.id] || mid;
        const next = prev + (target - prev) * 0.6;
        if (Math.abs(next - prev) > 1e-4) { oa[p.id] = next; changed = true; }
      } else if (p.type === 'ic555') {
        const vt = v[nodeOf(p, 'T')], vg = v[nodeOf(p, 'G')], vv = v[nodeOf(p, 'V')];
        const span = vv - vg;
        if (span > 0.5) {
          // 两个内部比较器：低于 1/3 置高，高于 2/3 置低
          if (vt < vg + span / 3 && !oh[p.id]) { oh[p.id] = true; changed = true; }
          else if (vt > vg + span * 2 / 3 && oh[p.id]) { oh[p.id] = false; changed = true; }
        }
        const target = oh[p.id] ? vv : vg;
        if (Math.abs(target - (oa[p.id] || 0)) > 1e-4) { oa[p.id] = target; changed = true; }
      } else if (p.type === 'cnt4') {
        /*
         * 上升沿加一，RST 接高就清零（异步复位）。四位，到 16 自然回绕，
         * 所以接上数码管就是一个 0~F 的循环显示。
         */
        const gc = v[nodeOf(p, 'G')];
        const clkHi = (v[nodeOf(p, 'CLK')] - gc) > V_LOGIC;
        const rst = (v[nodeOf(p, 'RST')] - gc) > V_LOGIC;
        if (rst) {
          if (cntVal[p.id]) { cntVal[p.id] = 0; changed = true; }
        } else if (cntClk[p.id] === false && clkHi) {
          cntVal[p.id] = ((cntVal[p.id] || 0) + 1) & 15;
          changed = true;
        }
        cntClk[p.id] = clkHi;
        for (let i = 0; i < 4; i++) {
          const lv = (((cntVal[p.id] || 0) >> i) & 1) ? V_SRC : 0;
          const key = p.id + ':Q' + i;
          if (Math.abs(lv - (oa[key] || 0)) > 1e-4) { oa[key] = lv; changed = true; }
        }
        res.gate[p.id] = true;
      } else if (p.type === 'seg7') {
        /*
         * 真数码管：每一段各看自己那根脚的电平，谁高谁亮。
         * 结果记成字符串（比如 'bc'），refresh() 照它点亮对应的段。
         */
        const gs = v[nodeOf(p, 'G')];
        let lit = '';
        ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'].forEach(function (sd) {
          if ((v[nodeOf(p, sd)] - gs) > V_LOGIC) lit += sd;
        });
        res.segOn[p.id] = lit;
      } else if (p.type === 'dec7') {
        /*
         * 四位二进制 → 七段码，输出高电平有效（74HC47 那一路）。
         */
        const gd = v[nodeOf(p, 'G')];
        let dg = 0;
        ['B0', 'B1', 'B2', 'B3'].forEach(function (sd, i) {
          if ((v[nodeOf(p, sd)] - gd) > V_LOGIC) dg |= (1 << i);
        });
        const on = SEG7[dg & 15];
        for (let i = 0; i < 7; i++) {
          const sd = ['a', 'b', 'c', 'd', 'e', 'f', 'g'][i];
          const lv = (on.indexOf(sd) >= 0) ? V_SRC : 0;
          const key = p.id + ':' + sd;
          if (Math.abs(lv - (oa[key] || 0)) > 1e-4) { oa[key] = lv; changed = true; }
        }
      } else if (p.type === 'ic138') {
        /*
         * 地址 A/B/C 拼成 0~7（A 是最低位，和 74HC138 一致），
         * 只有对应的那一路输出低，其余七路都是高——真实的 138 也是低有效。
         */
        const gnd138 = v[nodeOf(p, 'G')];
        const addr = ((v[nodeOf(p, 'A')] - gnd138) > V_LOGIC ? 1 : 0) |
          ((v[nodeOf(p, 'B')] - gnd138) > V_LOGIC ? 2 : 0) |
          ((v[nodeOf(p, 'C')] - gnd138) > V_LOGIC ? 4 : 0);
        for (let i = 0; i < 8; i++) {
          const lv = (i === addr) ? 0 : V_SRC;
          const key = p.id + ':Y' + i;
          if (Math.abs(lv - (oa[key] || 0)) > 1e-4) { oa[key] = lv; changed = true; }
        }
        res.gate[p.id] = true;
      } else if (isGate(p.type) || p.type === 'mux' || p.type === 'dff') {
        const gnd = v[nodeOf(p, 'G')];
        let lvl;
        if (p.type === 'mux') {
          // S 低放 A、S 高放 B
          const sel = (v[nodeOf(p, 'S')] - gnd) > V_LOGIC;
          lvl = ((v[nodeOf(p, sel ? 'B' : 'A')] - gnd) > V_LOGIC) ? V_SRC : 0;
        } else if (p.type === 'dff') {
          /*
           * 只在时钟上升沿采样：上一拍是低、这一拍变高，才把 D 锁进来。
           * clk 的高低变化本身要置 changed（否则同一轮里重复触发）。
           */
          const clkHi = (v[nodeOf(p, 'CLK')] - gnd) > V_LOGIC;
          const prev = ffClk[p.id];
          if (prev !== undefined && clkHi && !prev) {
            ffQ[p.id] = (v[nodeOf(p, 'D')] - gnd) > V_LOGIC;
            changed = true;
          }
          if (clkHi !== prev) { ffClk[p.id] = clkHi; changed = true; }
          lvl = ffQ[p.id] ? V_SRC : 0;
        } else {
          const inA = (v[nodeOf(p, 'A')] - gnd) > V_LOGIC;
          const inB = (p.type === 'not') ? false : ((v[nodeOf(p, 'B')] - gnd) > V_LOGIC);
          lvl = GATE_FN[p.type](inA, inB) ? V_SRC : 0;
        }
        res.gate[p.id] = lvl > 0;
        if (Math.abs(lvl - (oa[p.id] || 0)) > 1e-4) { oa[p.id] = lvl; changed = true; }
      } else if (p.type === 'npn' || p.type === 'pnp') {
        const vb = v[nodeOf(p, 'B')], ve = v[nodeOf(p, 'E')], vc = v[nodeOf(p, 'C')];
        const drive = p.type === 'npn' ? (vb - ve) : (ve - vb);
        /*
         * 记下这一轮的基极电流，下一轮矩阵用它算 R_CE_eff。
         * 这一句必须参与"收敛了吗"的判断：迭代循环是 changed=false 就 break，
         * 如果只更新状态不置 changed，第一轮就会退出去，矩阵永远停在 R_CE 上，
         * 半线性等于没接上（试过一次，基极串 100 kΩ 马达照样满速）。
         */
        const ibNew = Math.max(0, drive - V_BE) / R_BE;
        if (Math.abs(ibNew - (ibState[p.id] || 0)) > 1e-6) changed = true;
        ibState[p.id] = ibNew;
        if (st[p.id]) {
          if ((drive - V_BE) / R_BE < -1e-6) { st[p.id] = false; changed = true; }
        } else if (drive > V_BE + 0.02) { st[p.id] = true; changed = true; }
        /*
         * 集电极通路的方向校验。真实三极管是单向器件：NPN 只能从 C 流向 E，
         * 反过来（C 比 E 还低）即使基极有电流也不会通。这里不建完整的
         * Ebers-Moll 模型，只用"基极有电流 + 极性别接反"两个条件当饱和开关，
         * 对小学生来说够用，而且接反了确实不亮——这正是要教的东西。
         */
        if (st[p.id]) {
          const open = deg[nodeOf(p, 'C')] <= 1;
          const fwd = !open && (p.type === 'npn' ? (vc >= ve - 1e-3) : (vc <= ve + 1e-3));
          if (sc[p.id] !== fwd) { sc[p.id] = fwd; changed = true; }
        } else if (sc[p.id]) {
          sc[p.id] = false; changed = true;
        }
      } else if (p.type === 'bulb') {
        /*
         * 灯泡热模型的收敛步：这一轮解出的端电压 → 功率 → 新的热态阻值。
         * 阻值变了就得再解一轮，所以它要参与 changed 判定，
         * 否则第一轮把阻值改掉之后循环就退出了，拿到的电流是"用旧阻值算的"，
         * 亮度和电流就对不上了。
         */
        const va = v[nodeOf(p, 'L')], vb = v[nodeOf(p, 'R')];
        const U = Math.abs(va - vb);
        const Rold = bulbRState[p.id] || BULB_R_COLD;
        const I = U / Rold;
        const P = U * I;
        const Rnew = bulbR(P);
        if (Math.abs(Rnew - Rold) > 1e-6) {
          bulbRState[p.id] = Rnew;
          changed = true;
        }
      }
    });
    if (!changed) break;
  }

  // 干路电流
  let maxI = 0;
  srcs.forEach(function (b) {
    const vp = v[nodeOf(b, 'L')];
    const vn = (b.type === 'vcc') ? v[ref] : v[nodeOf(b, 'R')];
    const i = (srcV(b) - (vp - vn)) / R_INT;
    if (Math.abs(i) > maxI) maxI = Math.abs(i);
  });

  parts.forEach(function (p) {
    let i = 0;
    if (p.type === 'resistor') {
      i = (v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')]) / Math.max(ohmOf(p), 0.05);
    } else if (p.type === 'inductor') {
      // 瞬态下报"这一瞬间的真实电流"，也就是伴随模型解出来的值；稳态下就是欧姆定律
      if (h > 0) {
        const L = valOf(p) * 1e-3, k = h / (2 * L);
        const g = k / (1 + R_COIL * k);
        const iPrev = simState.iL[p.id] || 0, vPrev = simState.vL[p.id] || 0;
        const hist = g * vPrev + iPrev * (1 - R_COIL * k) / (1 + R_COIL * k);
        i = g * (v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')]) + hist;
      } else {
        i = (v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')]) / R_COIL;
      }
    } else if (p.type === 'ldr') {
      i = (v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')]) * ldrG(p);
    } else if (p.type === 'mic') {
      i = (v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')]) * micG(p);
    } else if (p.type === 'capacitor') {
      /*
       * 电流 = C·dv/dt，用后向欧拉离散成 (C/h)·(v − v_prev)。
       * 稳态（h=0）时电流为 0，但两端电压要记下来——"电容两端有电压却没有电流"
       * 正是它挡住直流的证据，evaluate() 靠这个数出提示。
       */
      const dv = v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')];
      if (h > 0) {
        const g = 2 * (valOf(p) * 1e-6) / h;
        i = g * dv - (g * (simState.vC[p.id] || 0) + (simState.iC[p.id] || 0));
      } else {
        i = 0;
      }
      res.capV[p.id] = Math.abs(dv);
    } else if (p.type === 'ammeter') {
      // 读数就是流过它的电流，带符号：接反了会读成负数，和真实数字表一样
      const dvA = v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')];
      i = dvA / R_AM;
      res.read[p.id] = i;
    } else if (p.type === 'voltmeter') {
      // 读数就是两端电压差，电流几乎为零（内阻 2 MΩ）
      const dvV = v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')];
      i = dvV / R_VM;
      res.read[p.id] = dvV;
    } else if (p.type === 'rheo') {
      const th = slideOf(p), Rt = rheoRated(p);
      const iap = (v[nodeOf(p, 'L')] - v[nodeOf(p, 'p')]) / (Rt * th);
      const ipb = (v[nodeOf(p, 'p')] - v[nodeOf(p, 'R')]) / (Rt * (1 - th));
      i = Math.abs(iap) > Math.abs(ipb) ? iap : ipb;
      // 读数要用到"哪一段真的有电流"，所以两段的阻值和电流都记下来
      res.read[p.id] = { ap: Rt * th, pb: Rt * (1 - th), iap: iap, ipb: ipb };
    } else if (p.type === 'bulb') {
      // 灯泡的电流按热态阻值算，阻值和矩阵里用的是同一个，量值才自洽
      const Rb = bulbRState[p.id] || BULB_R_COLD;
      i = (v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')]) / Rb;
    } else if (R_OHM[p.type]) {
      i = (v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')]) / R_OHM[p.type];
    } else if (isDiodeLike(p.type)) {
      if (p.burnt) {
        res.burnt[p.id] = true;
        res.current[p.id] = 0;
        res.lit[p.id] = false;
        res.bright[p.id] = 0;
        return;
      }
      // 直接取自伴模型 i = geff·(端电压 − V0)，与矩阵里用的系数完全一致
      const va = v[nodeOf(p, 'L')], vb = v[nodeOf(p, 'R')];
      const g = dgeff[p.id];
      i = g ? g * ((va - vb) - (dv0[p.id] || 0)) : 0;
      // 二极管接反了整条路都不通，而且是"什么都没发生"，必须说破
      if (p.type === 'diode' && !acOn && !st[p.id] && (va - vb) < -0.35 &&
          deg[nodeOf(p, 'L')] > 1 && deg[nodeOf(p, 'R')] > 1) {
        res.reversed[p.id] = true;
        res.revIsDiode = true;
      }
      /*
       * 过流只对 LED 说。35mA 是 5mm LED 的额定口径，硅二极管的量级是安培，
       * 两者共用这条阈值的话，整流桥里那只二极管每个导通半周都会被记一笔，
       * 而提示语又写着"LED"，指向的元件压根不存在。交流/含 L、C 的电路里
       * LED 的电流本来就是脉动的，峰值超 35mA 不等于过热，交给 burnTick
       * （120mA 撑 1.2s 才烧）去兜底。
       */
      if (isLED(p.type) && !pulsed && i > I_LED_MAX) res.overCurrent[p.id] = true;
      /*
       * 反向偏置 = 接反了。判据是"灯不亮，但两端确实是反着加了一个够大的电压"，
       * 而且两个端子都真的接着东西（deg > 1），否则一个悬空的 LED 也会被骗进来。
       * 这个信息只用来提示孩子，不参与任何关卡判定。
       */
      if (!acOn && !st[p.id] && (va - vb) < -0.8 &&
          deg[nodeOf(p, 'L')] > 1 && deg[nodeOf(p, 'R')] > 1) {
        res.reversed[p.id] = true;
      }
      /*
       * 导通但电流小到看不见。10 档阻值里有 20k / 50k / 100k 三档会落到这里，
       * 现象和"接反了"一样是"什么都没发生"，所以也要说破，否则孩子只会反复换线。
       */
      if (st[p.id] && i > 1e-5 && i < I_MIN[p.type]) res.dim[p.id] = true;
    } else if (p.type === 'rgbLed') {
      // 三路分别算电流和亮度，"任意一路亮着"就算这个元件在工作
      const ch = {};
      let maxB = 0;
      ['r', 'g', 'b'].forEach(function (c) {
        const k = p.id + ':' + c;
        const ia = st[k] ? (v[nodeOf(p, c)] - v[nodeOf(p, 'k')] - vfOf(rgbType(c))) / R_LED : 0;
        const a2 = Math.abs(ia);
        const b = Math.max(0, Math.min(1, a2 / 0.03));
        ch[c] = b;
        if (b > maxB) maxB = b;
        if (!pulsed && ia > I_LED_MAX) res.overCurrent[p.id] = true;
      });
      res.rgb[p.id] = ch;
      res.current[p.id] = Math.max(
        Math.abs(st[p.id + ':r'] ? (v[nodeOf(p, 'r')] - v[nodeOf(p, 'k')] - vfOf('ledR')) / R_LED : 0),
        Math.abs(st[p.id + ':g'] ? (v[nodeOf(p, 'g')] - v[nodeOf(p, 'k')] - vfOf('ledG')) / R_LED : 0),
        Math.abs(st[p.id + ':b'] ? (v[nodeOf(p, 'b')] - v[nodeOf(p, 'k')] - vfOf('ledB')) / R_LED : 0)
      );
      res.bright[p.id] = maxB;
      res.lit[p.id] = maxB > 0.005;
      return;   // 这个元件已经自己写完结果了，跳过下面通用的那段
    } else if (p.type === 'opto') {
      // 上报的是输入侧发光管的电流（这才是"信号"）
      i = st[p.id] ? (v[nodeOf(p, 'A')] - v[nodeOf(p, 'K')] - V_OPTO) / R_OPTO : 0;
    } else if (p.type === 'ic138') {
      // 报八路里绝对值最大的那一路电流，够用了（谁亮就看谁）
      let mx = 0;
      for (let i = 0; i < 8; i++) {
        const sd = 'Y' + i;
        mx = Math.max(mx, Math.abs((v[nodeOf(p, sd)] - v[nodeOf(p, 'G')] -
          (oa[p.id + ':' + sd] || 0)) / R_GATE_OUT));
      }
      i = mx;
    } else if (isGate(p.type) || p.type === 'mux' || p.type === 'dff') {
      const outSide = (p.type === 'dff') ? 'Q' : 'Y';
      i = (v[nodeOf(p, outSide)] - v[nodeOf(p, 'G')] - (oa[p.id] || 0)) / R_GATE_OUT;
    } else if (p.type === 'opamp' || p.type === 'ic555') {
      i = (v[nodeOf(p, 'O')] - v[nodeOf(p, 'G')] - (oa[p.id] || 0)) / R_IC_OUT;
    } else if (p.type === 'npn' || p.type === 'pnp') {
      i = (st[p.id] && sc[p.id]) ? (v[nodeOf(p, 'C')] - v[nodeOf(p, 'E')]) / rceOf(p) : 0;
    }
    const a = Math.abs(i);
    res.current[p.id] = a;
    res.signed[p.id] = i || 0;   // 正 = 电流从 L 流向 R，负 = 反过来
    if (p.type === 'npn' || p.type === 'pnp') res.conducting[p.id] = !!(st[p.id] && sc[p.id]);
    if (p.type === 'bulb') {
      /*
       * 灯泡按功率算亮度，不再用"电流除以额定电流"的线性映射。
       * 串两颗时每颗只分到一半电压，功率不到一半，亮度掉得很明显——
       * 这就是"越串越暗"。别的元件（LED / 马达 / 蜂鸣器 / 喇叭）保持原来的
       * 线性电流口径不变，免得影响已有的关卡判定。
       */
      /*
       * 有交流源或储能元件在跑时，用滤后的功率（灯丝温度）算亮度；
       * 纯直流的静态电路没有时间轴，直接用瞬时功率，行为一字不变。
       */
      const Pinst = a * a * (bulbRState[p.id] || BULB_R_COLD);
      const Pb = (simNeeds() && bulbPow[p.id] !== undefined) ? bulbPow[p.id] : Pinst;
      res.bright[p.id] = bulbBrightness(Pb);
      res.lit[p.id] = Pb >= BULB_P_MIN;
    } else if (I_FULL[p.type]) {
      res.bright[p.id] = Math.max(0, Math.min(1, a / I_FULL[p.type]));
      res.lit[p.id] = a >= I_MIN[p.type];
    }
    if (p.type === 'diode') res.diodeI = Math.max(res.diodeI || 0, a);
    // 光敏电阻把自己当前的阻值报出来，标签上要显示这个数
    if (p.type === 'ldr') res.ohms[p.id] = 1 / ldrG(p);
    if (p.type === 'mic') res.ohms[p.id] = 1 / micG(p);
  });

  /* 示波器常用探针：每步把关键节点电位差缓存下来，点选即可切换波形 */
  if (!simState.vPart) simState.vPart = {};
  parts.forEach(function (p) {
    try {
      if (p.type === 'inductor' || p.type === 'capacitor' || p.type === 'resistor' ||
          isLED(p.type) || p.type === 'bulb' || p.type === 'diode') {
        simState.vPart[p.id] = v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')];
      } else if (p.type === 'npn' || p.type === 'pnp') {
        simState.vPart[p.id + ':vc'] = v[nodeOf(p, 'C')] - v[nodeOf(p, 'E')];
        simState.vPart[p.id + ':vb'] = v[nodeOf(p, 'B')] - v[nodeOf(p, 'E')];
      } else if (p.type === 'ic555') {
        simState.vPart[p.id + ':vo'] = v[nodeOf(p, 'O')] - v[nodeOf(p, 'G')];
      }
    } catch (e) {}
  });

  /*
   * 把这一步解出来的端电压写回储能元件的状态。
   * 只有 commit 时（也就是真正推进时间的那一步）才写——analyze() 每帧会为了"取当前工作点"
   * 额外调用几次 solveCircuit，那几次如果也写状态，时间就会被重复推进。
   */
  if (h > 0 && commit) {
    parts.forEach(function (p) {
      if (p.type === 'inductor') {
        const L = valOf(p) * 1e-3, k = h / (2 * L);
        const g = k / (1 + R_COIL * k);
        const iPrev = simState.iL[p.id] || 0, vPrev = simState.vL[p.id] || 0;
        const dv = v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')];
        const hist = g * vPrev + iPrev * (1 - R_COIL * k) / (1 + R_COIL * k);
        simState.iL[p.id] = g * dv + hist;
        simState.vL[p.id] = dv;              // 梯形法下一步要用到这一步的端电压
      } else if (p.type === 'capacitor') {
        const g = 2 * (valOf(p) * 1e-6) / h;
        const vPrev = simState.vC[p.id] || 0, iPrev = simState.iC[p.id] || 0;
        const dv = v[nodeOf(p, 'L')] - v[nodeOf(p, 'R')];
        simState.vC[p.id] = dv;
        simState.iC[p.id] = g * dv - (g * vPrev + iPrev);   // 同理，下一步要用这一步的电流
      }
    });
    // 顺手把"这一帧的储能变化量"报出去，动画循环靠它判断振荡有没有衰减完
    let d = 0;
    parts.forEach(function (p) {
      if (p.type === 'inductor') d = Math.max(d, Math.abs(simState.iL[p.id] || 0));
      else if (p.type === 'capacitor') d = Math.max(d, Math.abs(simState.vC[p.id] || 0) / 100);
    });
    res.energy = d;
    /*
     * 观察点电压，同理只在 commit 这一步写。示波器拿它画整流后的波形；
     * 没有负载就置空，让示波器退回电容电压 / 电感电流那两路。
     */
    const pp = probePart();
    simState.probe = pp ? { id: pp.id, v: v[nodeOf(pp, 'L')] - v[nodeOf(pp, 'R')] } : null;
  }

  res.maxI = maxI;
  res.shorted = maxI > I_SHORT;
  res.ok = true;
  return res;
}

/*
 * 导线连通性（并查集）。只合并导线、闭合开关、电阻——负载内部故意不合并，
 * 这样两个灯泡"同一端相连"和"两端全相连"才能区分开，串联与并联才判得出来。
 */
function buildNets() {
  const parent = {};
  function find(x) {
    if (parent[x] === undefined) parent[x] = x;
    let r = x;
    while (parent[r] !== r) r = parent[r];
    while (parent[x] !== r) { const n = parent[x]; parent[x] = r; x = n; }
    return r;
  }
  function union(a, b) {
    const ra = find(a), rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  }

  parts.forEach(function (p) {
    portsOf(p).forEach(function (s) { find(portKey(p, s)); });
  });
  links.forEach(function (l) { union(l.a, l.b); });
  parts.forEach(function (p) {
    if (p.type === 'resistor') union(portKey(p, 'L'), portKey(p, 'R'));
    if (p.type === 'switch' && p.closed) union(portKey(p, 'L'), portKey(p, 'R'));
    if (p.type === 'spdt') union(portKey(p, 'L'), portKey(p, p.side === 'R2' ? 'R2' : 'R1'));
  });

  return { same: function (a, b) { return find(a) === find(b); } };
}

/*
 * 光照从哪来：亮着的灯泡和三色灯。灯离得越近、越亮，照到光敏电阻上的光越强。
 * 但光敏电阻的阻值又会改变电路、进而改变灯的亮度——这是一条回环。
 * 所以 analyze 里迭代几轮：先用上一轮解出来的亮度算光照，再解一遍。
 * 矩阵只有几个节点，多解两遍的成本可以忽略，两三遍之后也足够稳定。
 */
let lastLight = {};
function lightMapOf(bright) {
  const map = {};
  const emitters = parts.filter(function (p) {
    return p.type === 'bulb' || isLED(p.type) || p.type === 'rgbLed' || p.type === 'torch';
  });
  parts.forEach(function (p) {
    if (p.type !== 'ldr') return;
    const szp0 = sizeOf(p);
    const cx = p.x + szp0.w / 2, cy = p.y + szp0.h / 2;
    let sum = 0;
    emitters.forEach(function (e) {
      // 手电筒不算电流，只有开、关两个状态；灯才看亮度
      const b = (e.type === 'torch') ? (e.off ? 0 : 1) : (bright[e.id] || 0);
      if (b <= 0.02) return;
      const sze0 = sizeOf(e);
      const dx = (e.x + sze0.w / 2) - cx, dy = (e.y + sze0.h / 2) - cy;
      const d = Math.sqrt(dx * dx + dy * dy);
      /*
       * 手电筒的射程给得比灯泡远：它是"专门的灯"，孩子把它放在光敏电阻旁边
       * 一两格就该是满照。灯泡的光是"顺带照到"的，射程短一点反而合理。
       */
      const near = (e.type === 'torch') ? 160 : LIGHT_NEAR;
      const far = (e.type === 'torch') ? 380 : LIGHT_FAR;
      if (d >= far) return;
      const fall = d <= near ? 1 : (far - d) / (far - near);
      sum += b * fall;
    });
    map[p.id] = Math.min(1, sum);
  });
  return map;
}

let lastSound = {};
/*
 * 声音从哪来：正在响的蜂鸣器和喇叭。和光照一样按距离衰减，
 * 只是这里"越近越吵"——麦克风贴着喇叭时阻值会被拉到最低。
 */
function soundMapOf(bright) {
  const map = {};
  const emitters = parts.filter(function (p) {
    return p.type === 'buzzer' || p.type === 'speaker';
  });
  parts.forEach(function (p) {
    if (p.type !== 'mic') return;
    const szp0 = sizeOf(p);
    const cx = p.x + szp0.w / 2, cy = p.y + szp0.h / 2;
    let sum = 0;
    emitters.forEach(function (e) {
      const b = bright[e.id] || 0;
      if (b <= 0.05) return;
      const sze0 = sizeOf(e);
      const dx = (e.x + sze0.w / 2) - cx, dy = (e.y + sze0.h / 2) - cy;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d >= SOUND_FAR) return;
      const fall = d <= SOUND_NEAR ? 1 : (SOUND_FAR - d) / (SOUND_FAR - SOUND_NEAR);
      sum += b * fall;
    });
    map[p.id] = Math.min(1, sum);
  });
  return map;
}

function analyze() {
  /*
   * 报的是"此刻的工作点"：有 L/C 时用当前子步长做伴随模型、但 commit=false（不推进时间），
   * 所以拿到的电流、亮度就是瞬态里的那个瞬间值，灯才会真的跟着振荡闪。
   */
  const hRep = simNeeds() ? Math.max(2e-5, simStepSize(1 / 60)) : 0;
  let light = lastLight, snd = lastSound;
  let sol = solveCircuit(light, hRep, false, snd);
  /*
   * 光敏/声敏回环最多再解两轮。仿真已经在跑时上一帧的 light/sound 基本可用，
   * 少解一轮能省掉整次 48 轮牛顿——卡顿时这一刀很值；静止电路仍解满两轮。
   */
  const extra = (sim.raf || (simNeeds() && hasAC())) ? 1 : 2;
  for (let k = 0; k < extra; k++) {
    light = lightMapOf(sol.bright);
    snd = soundMapOf(sol.bright);
    sol = solveCircuit(light, hRep, false, snd);
  }
  lastLight = light;
  lastSound = snd;
  return {
    shorted: sol.shorted,
    powered: sol.maxI > 0.001,
    current: sol.current,
    signed: sol.signed || {},
    read: sol.read || {},
    bright: sol.bright,
    lit: sol.lit,
    conducting: sol.conducting,
    overCurrent: sol.overCurrent,
    reversed: sol.reversed,
    revIsDiode: !!sol.revIsDiode,
    dim: sol.dim,
    rgb: sol.rgb,
    ohms: sol.ohms,
    capV: sol.capV,
    /*
     * 数字元件的"内部状态"必须一起透出来：这里是白名单，漏一个字段，
     * refresh() 就只能拿到 undefined —— 表现是数码管永远不亮、门的绿灯永远不亮，
     * 而求解器其实算得好好的（这次就是这么踩的）。
     */
    gate: sol.gate || {},
    segOn: sol.segOn || {},
    maxI: sol.maxI,
    nets: buildNets(),
    batteries: parts.filter(function (p) { return p.type === 'battery'; })
  };
}

/* 把分析结果包成关卡判定用的上下文 */
function buildCtx(res) {
  const nets = res.nets;
  function allOf(type) {
    return parts.filter(function (p) { return p.type === type; });
  }
  function litOf(type) {
    return parts.filter(function (p) { return p.type === type && res.lit[p.id]; });
  }

  // 两个同类负载并联：两端分别落在同一个导线 net 上
  function parallelOf(type) {
    const list = litOf(type);
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        const same = nets.same(portKey(a, 'L'), portKey(b, 'L')) && nets.same(portKey(a, 'R'), portKey(b, 'R'));
        const swap = nets.same(portKey(a, 'L'), portKey(b, 'R')) && nets.same(portKey(a, 'R'), portKey(b, 'L'));
        if (same || swap) return true;
      }
    }
    return false;
  }

  // 两个元件串联：一端互相连通，另一端分别接在电池两极
  function seriesOf(t1, t2) {
    const A = allOf(t1), B = allOf(t2);
    const bats = res.batteries;
    const dirs = [['L', 'R'], ['R', 'L']];
    for (let i = 0; i < A.length; i++) {
      for (let j = 0; j < B.length; j++) {
        const a = A[i], b = B[j];
        if (a === b) continue;
        for (let k = 0; k < bats.length; k++) {
          const bt = bats[k];
          for (let d1 = 0; d1 < 2; d1++) {
            for (let d2 = 0; d2 < 2; d2++) {
              const a1 = dirs[d1][0], a2 = dirs[d1][1];
              const b1 = dirs[d2][0], b2 = dirs[d2][1];
              if (!nets.same(portKey(a, a2), portKey(b, b1))) continue;
              const fwd = nets.same(portKey(a, a1), portKey(bt, 'L')) && nets.same(portKey(b, b2), portKey(bt, 'R'));
              const rev = nets.same(portKey(a, a1), portKey(bt, 'R')) && nets.same(portKey(b, b2), portKey(bt, 'L'));
              if (fwd || rev) return true;
            }
          }
        }
      }
    }
    return false;
  }

  /*
   * 某个负载是不是真的挂在三极管的集电极那一路：它的一端接 C，另一端接电池的某一极。
   * 只看"灯亮了"不够——孩子完全可能绕过三极管、把灯泡直接挂在电池上，
   * 那样灯也会亮，但三极管什么都没干，这一关就白过了。
   * 这个判定配合 res.conducting（基极真的有电流）一起用，两头都堵上。
   */
  function loadOnCollector(type) {
    const bats = res.batteries;
    const loads = allOf(type);
    const trans = parts.filter(function (p) { return p.type === 'npn' || p.type === 'pnp'; });
    for (let i = 0; i < loads.length; i++) {
      const ld = loads[i];
      for (let j = 0; j < trans.length; j++) {
        const tr = trans[j];
        const cKey = portKey(tr, 'C');
        for (let k = 0; k < bats.length; k++) {
          const bt = bats[k];
          if (nets.same(cKey, portKey(ld, 'R'))) {
            if (nets.same(portKey(ld, 'L'), portKey(bt, 'L')) ||
                nets.same(portKey(ld, 'L'), portKey(bt, 'R'))) return true;
          }
          if (nets.same(cKey, portKey(ld, 'L'))) {
            if (nets.same(portKey(ld, 'R'), portKey(bt, 'L')) ||
                nets.same(portKey(ld, 'R'), portKey(bt, 'R'))) return true;
          }
        }
      }
    }
    return false;
  }

  /*
   * 双控电路的拓扑特征：两个双掷开关之间必然有两根连线
   * （上位连上位、下位连下位，或者交叉相连），这样无论两个开关各自停在哪一侧，
   * 电流总能从其中一条路走过去，而且拨动任何一个都会让灯的状态翻转。
   */
  function dualControl() {
    const spdts = parts.filter(function (p) { return p.type === 'spdt'; });
    for (let i = 0; i < spdts.length; i++) {
      for (let j = i + 1; j < spdts.length; j++) {
        const a = spdts[i], b = spdts[j];
        const straight = nets.same(portKey(a, 'R1'), portKey(b, 'R1')) &&
                         nets.same(portKey(a, 'R2'), portKey(b, 'R2'));
        const cross = nets.same(portKey(a, 'R1'), portKey(b, 'R2')) &&
                      nets.same(portKey(a, 'R2'), portKey(b, 'R1'));
        if (straight || cross) return true;
      }
    }
    return false;
  }

  // 某一类负载里最亮的那个有多亮（0~1），用来出"亮一点 / 暗一点"的关卡
  function brightOf(type) {
    let m = 0;
    parts.forEach(function (p) {
      if (p.type === type && res.bright[p.id] > m) m = res.bright[p.id];
    });
    return m;
  }

  function anyOverCurrent() {
    for (const k in res.overCurrent) if (res.overCurrent[k]) return true;
    return false;
  }

  function conductingOf(type) {
    return parts.filter(function (p) {
      return p.type === type && res.conducting[p.id];
    }).length;
  }

  return {
    lit: function (type) { return litOf(type).length; },
    has: function (type) { return allOf(type).length; },
    bright: brightOf,
    /*
     * LED 拆成红 / 绿 / 蓝三种以后，关卡不该关心孩子用了哪一种——
     * "让 LED 亮起来"这件事对三色是等价的，所以判定按"灯族"来。
     */
    litLED: function () {
      let k = 0;
      parts.forEach(function (p) { if (isLED(p.type) && res.lit[p.id]) k++; });
      return k;
    },
    brightLED: function () {
      let m = 0;
      parts.forEach(function (p) {
        if (isLED(p.type) && res.bright[p.id] > m) m = res.bright[p.id];
      });
      return m;
    },
    /* RGB 灯亮起来几路（0~3），用来做"调出某个颜色"的关卡 */
    rgbChannels: function () {
      let best = 0;
      parts.forEach(function (p) {
        if (p.type !== 'rgbLed') return;
        const ch = res.rgb[p.id] || {};
        const k = ['r', 'g', 'b'].filter(function (c) { return (ch[c] || 0) > 0.02; }).length;
        if (k > best) best = k;
      });
      return best;
    },
    /*
     * 下面三个是给"越串越暗"这类关卡用的。
     *
     * 原来只有 brightOf(type)，它返回的是「同类元件里最亮的那个」，
     * 没法回答"两个灯泡里哪个更亮"——判"越串越暗"需要的是比较，不只是取最大值。
     *
     * 注意一个物理上的前提：两颗**完全相同**的灯泡串联，本来就一样亮
     * （对称电路，两边功率必然相等）。所以"谁比谁暗"只在额定值不同时才成立，
     * 而"串起来整体比单个暗"对相同的灯泡也成立。
     * 关卡要表达的是后者，别写成前者。
     */
    /* 指定某个元件的亮度（0~1） */
    /* 指定元件的亮度（0~1） */
    brightOfId: function (id) { return res.bright[id] || 0; },
    /* 电容电压过零了几次：LC 振荡关卡用它判"真的荡起来了" */
    oscCross: function () { return lcCross; },
    /* LED 亮灭翻转次数：直流自激闪灯关用它判「真的在闪」 */
    blinkEdge: function () { return ledBlink; },
    /* 某一类灯的平均亮度，用来和别的配置比 */
    avgBright: function (type) {
      const list = allOf(type);
      if (!list.length) return 0;
      let s = 0;
      list.forEach(function (p) { s += res.bright[p.id] || 0; });
      return s / list.length;
    },
    /* 某一类灯各自的亮度（按元件在列表里的顺序），方便"第几个更暗"这种判法 */
    brightList: function (type) {
      return allOf(type).map(function (p) { return res.bright[p.id] || 0; });
    },
    overCurrent: anyOverCurrent(),
    conducting: conductingOf,
    closedSwitch: parts.filter(function (p) { return p.type === 'switch' && p.closed; }).length,
    totalSwitch: allOf('switch').length,
    shorted: res.shorted,
    powered: res.powered,
    parallelOf: parallelOf,
    seriesOf: seriesOf,
    loadOnCollector: loadOnCollector,
    dualControl: dualControl
  };
}

/* ============ 引导提示 ============ */
function updateHint() {
  hintEmpty.classList.toggle('wiring', parts.length > 0);
  hintEmpty.classList.toggle('hide', links.length > 0);
}

/* ============ 关卡评估 ============ */
let lastLitCount = 0;
let lastShorted = false;
let lastOver = false;
let lastAmOver = false;   // 电流表被并联到电池上的告警，只在刚越过时喊一次
let lastIssue = '';
let levelPassed = false;
let cleared = [];
try {
  const saved = JSON.parse(localStorage.getItem('circuit-lab-v4') || '[]');
  if (Array.isArray(saved)) cleared = saved.filter(function (n) { return typeof n === 'number'; });
} catch (e) { cleared = []; }

function saveProgress() {
  try { localStorage.setItem('circuit-lab-v4', JSON.stringify(cleared)); } catch (e) {}
}

/* ============ 时域积分：LC 振荡 ============ */
/*
 * 只有 L 和 C 是储能元件，行为取决于时间：v = L·di/dt、i = C·dv/dt。
 * 每帧按真实流逝的时间推进若干个后向欧拉子步（伴随模型见 solveCircuit），
 * 于是"合上开关 → 电流冲进去 → 电容充放 → 来回振荡"是**算出来的**，不是演出来的。
 * 稳态求解器在原理上做不出这件事——那只是 t→∞ 的极限。
 *
 * 子步长按"每个振荡周期至少 80 步"来定：周期由电路里最大的 L 和最大的 C 估
 * （T = 2π√(LC)），频率高的组合自动细分，掉帧也不会让波形失真。
 */
const simState = { iL: {}, vC: {}, vL: {}, iC: {}, probe: null };
/*
 * 有源器件的状态必须**跨求解调用**保存，不能每次解电路重新从 0 开始。
 * 555 的两个比较器之间带着锁存：电容电压落在 1/3~2/3 之间时它维持原状态，
 * 而充电路径正是"输出高 → 经 R1+R2 充电"。如果每个子步都把状态清成低，
 * 充电回路永远打不开，振荡就起不来。
 */
const icState = { oa: {}, oh: {}, dlast: {} };   // dlast: 二极管的最后线性化落点
/*
 * 灯泡的热态阻值也要**跨求解调用**保存。
 * 原因：analyze() 每次要连解三次（光照/声音耦合），仿真时每帧还要再解好几次。
 * 灯泡的阻值跟功率互相依赖，从冷态重新收敛要三十几轮，每帧重来一遍太贵。
 * 把上一帧解出的热态阻值留着当这轮的初值（热启动），通常两三轮就收敛，
 * 帧率几乎不受影响。电路改了就自然重新收敛，不用手动清理。
 */
const bulbState = { r: {} };   // r: 元件 id → 热态阻值(Ω)
/*
 * sim.t 是模拟时钟（秒）：每推进一个子步就往前加一点，交流电源靠它取瞬时值。
 * 这是整套代码里唯一"时间"的来源——稳态求解器本身是不知道时间的。
 */
const sim = { raf: 0, last: 0, t: 0 };

function hasAC() {
  // 名字叫 hasAC，实际是"场上有随时间变的源"：交流或方波时钟
  return parts.some(function (p) { return p.type === 'ac' || p.type === 'clk'; });
}

function simNeeds() {
  // 有交流源就必须一帧一帧往前推，否则正弦不会动
  return parts.some(function (p) {
    return p.type === 'inductor' || p.type === 'capacitor' || p.type === 'ac' || p.type === 'clk';
  });
}

function simPeriod() {
  let L = 0, C = 0;
  parts.forEach(function (p) {
    if (p.type === 'inductor') L = Math.max(L, valOf(p) * 1e-3);
    else if (p.type === 'capacitor') C = Math.max(C, valOf(p) * 1e-6);
  });
  return (L > 0 && C > 0) ? 2 * Math.PI * Math.sqrt(L * C) : 0;
}

/*
 * 步长取"每周期 80 步"。梯形法是二阶方法，本身几乎不产生数值阻尼
 * （后向欧拉是一阶的，同一频率下要细分到 200 步/周期才能把衰减压住），
 * 所以这里可以用更粗的步长——算得更少，反而更准。
 */
function acMaxFreq() {
  let f = 0;
  parts.forEach(function (p) {
    if (p.type === 'ac') f = Math.max(f, acFreq(p));
    else if (p.type === 'clk') f = Math.max(f, clkFreq(p));
  });
  return f;
}

function simStepSize(dt) {
  const T = simPeriod();
  let h = T ? Math.min(dt / 2, T / 80) : dt;
  /*
   * 交流源要单独约束步长。原来只按 LC 谐振周期算，纯阻性的交流电路退化成
   * "一帧一步"：1 Hz 时一周期还有 60 个点，但 60 Hz 一周期只有 16.7 ms，
   * 就是**一周期采一个点**，波形直接混叠成噪声。
   * 这里取每周期至少 40 步：60 Hz → 0.42 ms，一帧 40 步。
   * 每步一次求解约 0.06 ms，一帧多花 2.4 ms，60 fps 的预算（16.7 ms）够用。
   */
  const fa = acMaxFreq();
  if (fa > 0) h = Math.min(h, 1 / (fa * 40));
  /*
   * 上限：一帧最多 240 子步。
   * 1 kHz 方波按"每周期 40 步"要 25 µs 一步，一帧就是 667 步，每步解一次矩阵
   * 直接卡成幻灯片。方波是理想跳变，观测上只要每周期有十来个点就够，
   * 所以让步长不低于 dt/240（60 fps 时约 69 µs，1 kHz 每周期约 14 点）。
   */
  /*
   * 下限：一帧最多约 90 子步（原 240）。高频方波观测上每周期十来个点够用；
   * 再细就和牛顿轮次相乘把主线程打满。大 C / 小 L 时 T/80 本就会很小，
   * 这条地板以前把步数顶到 240，是整站变卡的主因之一。
   */
  h = Math.max(h, dt / 90);
  return h;
}

/* 推进 dt 秒，返回这一帧里储能状态的最大变化量——动画循环靠它判断振荡有没有衰减完 */
function simAdvance(dt) {
  if (!simNeeds()) return 0;
  const before = {};
  parts.forEach(function (p) {
    if (p.type === 'inductor') before[p.id] = simState.iL[p.id] || 0;
    else if (p.type === 'capacitor') before[p.id] = simState.vC[p.id] || 0;
  });
  const h = Math.max(2e-5, simStepSize(dt));
  const n = Math.max(1, Math.min(72, Math.ceil(dt / h)));
  const step = dt / n;
  const sInt = scopeInterval();
  for (let k = 0; k < n; k++) {
    sim.t += step;   // 先走时钟再解，交流源取的就是这一步的瞬时电压
    const r = solveCircuit(lastLight, step, true, lastSound);
    if (!r.ok) break;
    // 示波器在子步里采，高频交流才画得出形状（每帧一个点会混叠）
    /*
     * 留 1 µs 容差：低频时 sInt 正好等于一帧（1/60 s），而 sim.t 是逐帧累加的，
     * 浮点误差会让 ">=" 隔一帧才成立一次 —— 实测每秒只采到 30 点，波形窗口少一半。
     */
    if (sim.t - (scope.lastT || 0) >= sInt - 1e-6) { scope.lastT = sim.t; scopeSample(false); }
    /*
     * 灯丝温度一阶滞后：T ← T + (P − T)·(1 − e^(−h/τ))
     * 用指数形式而不是 h/τ 近似，步长再大也不会超调。
     */
    if (r.ok) {
      const kT = 1 - Math.exp(-step / BULB_TAU);
      for (let bi = 0; bi < parts.length; bi++) {
        const bp = parts[bi];
        if (bp.type !== 'bulb') continue;
        const R = bulbState.r[bp.id] || BULB_R_COLD;   // bulbRState 是 solveCircuit 里的局部别名，这里得走模块级
        const ib = Math.abs(r.current[bp.id] || 0);
        const P = ib * ib * R;
        const prev = bulbPow[bp.id] || 0;
        bulbPow[bp.id] = prev + (P - prev) * kT;
      }
    }
  }
  if (scope._pending) { scopeDraw(scope._pending); scope._pending = null; }
  let d = 0;
  parts.forEach(function (p) {
    if (p.type !== 'inductor' && p.type !== 'capacitor') return;
    const now = (p.type === 'inductor') ? (simState.iL[p.id] || 0) : (simState.vC[p.id] || 0);
    d = Math.max(d, Math.abs(now - (before[p.id] || 0)));
  });
  return d;
}

function simKick() {
  if (sim.raf || !simNeeds()) return;
  scopeReset();          // 重新开始计时，别把上一段旧波形接在新波形前面
  sim.last = performance.now();
  simKeepUntil = sim.last + 4000;  // 合上开关后至少先跑几秒，等自激建立
  sim.raf = requestAnimationFrame(simFrame);
}

/*
 * LC 振荡关卡没法用"灯亮不亮"来判：振荡时亮度一直在变，任何瞬间都可能正好在暗处。
 * 所以改成数电容电压过零的次数——一次过零就是半个周期，数到 4 次就是荡了两圈。
 * 采样在 simFrame 里做（每帧一次），和示波器同源。
 */
let lcCross = 0;
let lastVSign = {};
function crossTick() {
  parts.forEach(function (p) {
    if (p.type !== 'capacitor') return;
    const v = simState.vC[p.id] || 0;
    const sgn = v > 0 ? 1 : (v < 0 ? -1 : 0);
    if (!sgn) return;
    if (lastVSign[p.id] && sgn !== lastVSign[p.id]) lcCross++;
    lastVSign[p.id] = sgn;
  });
}

let ledBlink = 0;
let lastLedLit = {};
/* 自激闪灯时求解器里 LED 导通往往只有一二十毫秒，肉眼像针尖闪一下。
 * blinkEdge 仍按真实 lit 计边沿；画面上把亮态至少撑住 LED_HOLD_MS，亮暗才分得清。 */
const LED_HOLD_MS = 280;
const ledHoldUntil = {};
const ledHoldBright = {};
function blinkTick(res) {
  if (!res || !res.lit) return;
  parts.forEach(function (p) {
    if (!isLED(p.type)) return;
    const lit = !!res.lit[p.id];
    if (lastLedLit[p.id] === undefined) { lastLedLit[p.id] = lit; return; }
    if (lit !== lastLedLit[p.id]) ledBlink++;
    lastLedLit[p.id] = lit;
  });
}

/* 自激多谐/间歇振荡在两次尖脉冲之间，L/C 状态几乎不动，act 会掉到阈值以下。
 * 若按 act 立刻停表，慢闪（约 1 Hz）只会亮一下就死掉——看起来像"震荡不起来"。
 * 用 keep-until 把停表推迟几秒；场上有 555 时也必须连续走时。 */
let simKeepUntil = 0;
function has555() {
  return parts.some(function (p) { return p.type === 'ic555'; });
}
function simFrame(now) {
  sim.raf = 0;
  const dt = Math.max(0.004, Math.min(0.05, (now - sim.last) / 1000));
  sim.last = now;
  const act = simAdvance(dt);
  if (act > 2e-4) simKeepUntil = now + 4000;
  crossTick();
  const resFrame = refresh();
  blinkTick(resFrame);
  // 振荡衰减到看不见就停；交流源 / 555 / 刚有过活动的宽限期内继续跑
  if (simNeeds() && (act > 2e-4 || hasAC() || has555() || now < simKeepUntil)) {
    sim.raf = requestAnimationFrame(simFrame);
  }
}

/* ============ 示波器 ============ */
/*
 * 振荡这件事，灯只能告诉你"在闪"；频率稍高一点（比如 10 mH + 100 μF 会快到看不清）
 * 就只剩一团模糊。所以配一块小示波器：每帧采一个点，横向放 180 个点（约 3 秒），
 * 量程自动跟着峰值走——振荡衰减时画幅慢慢收缩，波形形状始终看得清。
 * 画哪一路：优先电感电流（LC 回路里来回摆的就是它），没有电感就画电容电压。
 */
const scopeEl = document.getElementById('scope');
const scopePath = document.getElementById('scopePath');
const scopePath2 = document.getElementById('scopePath2');
const scopeLabelEl = document.getElementById('scopeLabel');
const scopeFreqEl = document.getElementById('scopeFreq');
const SCOPE_N = 180;
const scope = { buf: [], buf2: [], max: 0.001 };

/* 示波器探针：用户点选的常用通道；null 表示走自动默认 */
let scopePick = null;   // { id, kind, label }

function scopeProbeOptions() {
  const opts = [];
  const seen = {};
  function add(id, kind, label) {
    const key = id + ':' + kind;
    if (seen[key]) return;
    seen[key] = 1;
    opts.push({ id: id, kind: kind, label: label });
  }
  parts.forEach(function (p) {
    if (p.type === 'inductor') {
      add(p.id, 'i', '电感电流');
      add(p.id, 'v', '电感电压');
    } else if (p.type === 'capacitor') {
      add(p.id, 'v', '电容电压');
    } else if (isLED(p.type)) {
      add(p.id, 'v', (p.type === 'ledR' ? '红灯' : p.type === 'ledG' ? '绿灯' : p.type === 'ledB' ? '蓝灯' : 'LED') + '电压');
    } else if (p.type === 'resistor') {
      add(p.id, 'v', '电阻 ' + (p.ohm >= 1000 ? (p.ohm / 1000) + ' kΩ' : p.ohm + ' Ω'));
    } else if (p.type === 'npn' || p.type === 'pnp') {
      add(p.id, 'vc', '三极管 C');
      add(p.id, 'vb', '三极管 B');
    } else if (p.type === 'ic555') {
      add(p.id, 'vo', '555 输出');
    } else if (p.type === 'bulb') {
      add(p.id, 'v', '灯泡电压');
    }
  });
  if (hasAC() && simState.probe) add('__probe__', 'probe', '负载电压');
  return opts;
}

function scopeRead(opt) {
  if (!opt) return 0;
  if (opt.kind === 'probe') return (simState.probe && simState.probe.v) || 0;
  const vp = simState.vPart || {};
  if (opt.kind === 'i') {
    const p = parts.find(function (x) { return x.id === opt.id; });
    return p ? (simState.iL[p.id] || 0) : 0;
  }
  if (opt.kind === 'v') {
    const p = parts.find(function (x) { return x.id === opt.id; });
    if (!p) return 0;
    if (p.type === 'capacitor') return simState.vC[p.id] || 0;
    if (p.type === 'inductor') return simState.vL[p.id] || 0;
    return vp[p.id] || 0;
  }
  if (opt.kind === 'vc') return vp[opt.id + ':vc'] || 0;
  if (opt.kind === 'vb') return vp[opt.id + ':vb'] || 0;
  if (opt.kind === 'vo') return vp[opt.id + ':vo'] || 0;
  return 0;
}

function scopeSource() {
  const opts = scopeProbeOptions();
  if (!opts.length) return null;
  /* 用户点选的探针还在列表里就用它；否则退回默认 */
  if (scopePick) {
    const hit = opts.find(function (o) {
      return o.id === scopePick.id && o.kind === scopePick.kind;
    });
    if (hit) return hit;
    scopePick = null;
  }
  /*
   * 默认：有交流源时优先负载电压 / 电容电压；否则优先电感电流，再电容电压。
   */
  if (hasAC()) {
    const pr = opts.find(function (o) { return o.kind === 'probe'; });
    if (pr) return pr;
    const cv = opts.find(function (o) { return o.kind === 'v' && o.label.indexOf('电容') === 0; });
    if (cv) return cv;
  }
  const li = opts.find(function (o) { return o.kind === 'i'; });
  if (li) return li;
  return opts[0];
}

function scopeSetPick(opt) {
  scopePick = opt ? { id: opt.id, kind: opt.kind, label: opt.label } : null;
  scopeReset();
  const menu = document.getElementById('scopeMenu');
  if (menu) { menu.classList.remove('show'); menu.hidden = true; }
  evaluate();
}

function scopeToggleMenu(ev) {
  if (ev) { ev.preventDefault(); ev.stopPropagation(); }
  const menu = document.getElementById('scopeMenu');
  if (!menu) return;
  const opts = scopeProbeOptions();
  if (!opts.length) return;
  const cur = scopeSource();
  menu.hidden = false;
  menu.innerHTML = opts.map(function (o) {
    const on = cur && cur.id === o.id && cur.kind === o.kind;
    return '<button type="button" class="scope-opt' + (on ? ' on' : '') + '" data-id="' + o.id +
      '" data-kind="' + o.kind + '">' + o.label + '</button>';
  }).join('');
  menu.classList.toggle('show');
}

(function bindScopeProbeUI() {
  const label = document.getElementById('scopeLabel');
  const menu = document.getElementById('scopeMenu');
  if (label) {
    label.style.cursor = 'pointer';
    label.title = '点一下换探针';
    label.addEventListener('click', scopeToggleMenu);
  }
  if (menu) {
    menu.addEventListener('click', function (ev) {
      const btn = ev.target.closest('.scope-opt');
      if (!btn) return;
      scopeSetPick({ id: btn.dataset.id, kind: btn.dataset.kind, label: btn.textContent });
    });
  }
  document.addEventListener('click', function (ev) {
    const menu = document.getElementById('scopeMenu');
    if (!menu || !menu.classList.contains('show')) return;
    if (ev.target.closest('#scope')) return;
    menu.classList.remove('show');
    menu.hidden = true;
  });
})();

/* 参考迹：交流电源自己的正弦，垫在主通道下面比相位 */
function scopeRef() {
  if (!hasAC()) return null;
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].type === 'ac') return srcV(parts[i]);
  }
  return null;
}

function scopeReset() { scope.buf = []; scope.buf2 = []; scope.max = 0.001; scope.lastT = 0; }

/*
 * 示波器的采样间隔。
 * 原来是一帧采一个点：1 Hz 时一周期 60 点，正好；但交流频率上到 60 Hz，
 * 一周期只有 16.7 ms，也就是**一周期一个点**，画出来是一团噪声。
 * 改成跟着"要观察的周期"走——每个周期约 60 个点：
 *   60 Hz → 0.28 ms（比子步 0.42 ms 还密，实际就是每子步采一次，40 点/周期）
 *   0.5 Hz → 33 ms（比一帧慢，隔帧采，180 点能覆盖 6 秒 = 3 个周期）
 * 上限压在一帧：低频时保持原来"每帧一点"的观感，不额外变慢。
 */
function scopeInterval() {
  let T = simPeriod();
  const fa = acMaxFreq();
  if (fa > 0) { const Ta = 1 / fa; T = T ? Math.min(T, Ta) : Ta; }
  return T ? Math.min(1 / 60, T / 60) : 1 / 60;
}

function scopeSample(drawNow) {
  if (!scopeEl.classList.contains('show')) return;
  const src = scopeSource();
  if (!src) return;
  const v = scopeRead(src);
  scope.buf.push(v);
  if (scope.buf.length > SCOPE_N) scope.buf.shift();
  /* 参考迹和主迹同步采、同步移位，两条曲线的横轴才严格对齐 */
  const r = scopeRef();
  if (r === null) {
    if (scope.buf2.length) scope.buf2 = [];
  } else {
    scope.buf2.push(r);
    if (scope.buf2.length > SCOPE_N) scope.buf2.shift();
  }
  /* 子步里只采数；一帧结束再画一次，避免每步改 SVG 把主线程拖死 */
  if (drawNow !== false) scopeDraw(src);
  else scope._pending = src;
}

function scopeDraw(src) {
  const n = scope.buf.length;
  if (n < 2) {
    scopePath.setAttribute('points', '');
    scopePath2.setAttribute('points', '');
    return;
  }
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(scope.buf[i]));
  /* 参考迹也参与量程：两条曲线共用一根零轴，相位差才看得出来 */
  for (let i = 0; i < scope.buf2.length; i++) {
    peak = Math.max(peak, Math.abs(scope.buf2[i]));
  }
  // 峰值涨了立刻跟上，落了就慢慢收——否则衰减的波形会被自动量程"拉平"，看着像没衰减
  scope.max = peak > scope.max ? peak : Math.max(peak, scope.max * 0.99);
  const span = Math.max(scope.max, 1e-4);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const x = (i / (SCOPE_N - 1)) * 200;
    const y = 32 - (scope.buf[i] / span) * 29;
    pts.push(x.toFixed(1) + ',' + y.toFixed(1));
  }
  scopePath.setAttribute('points', pts.join(' '));
  const pts2 = [];
  for (let i = 0; i < scope.buf2.length; i++) {
    const x = (i / (SCOPE_N - 1)) * 200;
    const y = 32 - (scope.buf2[i] / span) * 29;
    pts2.push(x.toFixed(1) + ',' + y.toFixed(1));
  }
  scopePath2.setAttribute('points', pts2.join(' '));
  scopeLabelEl.textContent = (src.label || (src.kind === 'i' ? '电感电流'
    : src.kind === 'probe' ? '负载电压' : '电容电压')) + ' ▾';
  scopeFreqEl.textContent = scopeFreqText();
}

/* 有交流源就报电源频率；否则只有"一个电感 + 一个电容"时 LC 频率才有确定意义 */
function scopeFreqText() {
  const fa = acMaxFreq();
  if (fa > 0) return 'f = ' + (fa >= 10 ? fa.toFixed(0) : fa.toFixed(1)) + ' Hz';
  let L = 0, C = 0, nL = 0, nC = 0;
  parts.forEach(function (p) {
    if (p.type === 'inductor') { L = valOf(p) * 1e-3; nL++; }
    else if (p.type === 'capacitor') { C = valOf(p) * 1e-6; nC++; }
  });
  if (nL !== 1 || nC !== 1) return '';
  const f = 1 / (2 * Math.PI * Math.sqrt(L * C));
  return 'f ≈ ' + (f >= 10 ? f.toFixed(0) : f.toFixed(1)) + ' Hz';
}

/*
 * 有电感也有电容、而且真的连过线了，才算"LC 回路"，这时才把示波器亮出来。
 * 只看元件在不在不够——刚拖进来还没接线的时候亮一块空屏，看着像坏了。
 */
function scopeVisibility() {
  const hasL = parts.some(function (p) { return p.type === 'inductor'; });
  const hasC = parts.some(function (p) { return p.type === 'capacitor'; });
  /*
   * 原来的条件是"电感和电容都在"——那是 LC 振荡的波形。
   * 有交流源时，只要有 L 或者 C 就有波形可看（画的就是那一路的正弦），
   * 而且这时候示波器比"灯在闪"好用：周期、相位都能直接看出来。
   */
  const show = (hasL && hasC) || (hasAC() && (hasL || hasC || !!probePart()));
  scopeEl.classList.toggle('show', show && links.length > 0);
}

/* evaluate = 刷新画面 + 确保时域循环在跑；刷新本身拆出来给动画帧复用 */
function evaluate() {
  refresh();
  simKick();
}

/*
 * 过流烧灯。
 *
 * 平时 35 mA 只弹一次"过流"提醒（真实世界那是"快烧了"），真烧断要两个条件同时满足：
 * 电流超过 120 mA（约 3.4 倍额定）并且连续撑住 1.2 秒。这样"串个 220Ω 稍微过一点"
 * 只是警告，而"只串 1Ω"这种接法会真的烧黑——正是要孩子记住的那一下。
 * 烧掉以后支路断开、灯不亮，点一下元件换一颗新的（repairLED）。
 */
const I_BURN = 0.12;
const T_BURN = 1.2;
const burnTimer = {};
let burnLast = 0;
let burnLoop = 0;   // 过流时才开的轻量计时循环
const burnOff = {};   // 连续低于阈值的时长，超过 0.5s 才清烧毁计时

function burnTick(res) {
  const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  const dt = burnLast ? Math.max(0, Math.min(0.2, (now - burnLast) / 1000)) : 0;
  burnLast = now;
  if (!dt) return;
  parts.forEach(function (p) {
    if (!isLED(p.type) || p.burnt) { burnTimer[p.id] = 0; return; }
    if ((res.current[p.id] || 0) > I_BURN) {
      burnOff[p.id] = 0;
      burnTimer[p.id] = (burnTimer[p.id] || 0) + dt;
      if (burnTimer[p.id] >= T_BURN) {
        p.burnt = true;
        p.el.classList.add('burnt');
        toast('啪！电流太大，这颗灯烧黑了。点它一下换一颗新的', true, true);
        beep(170, 0.2, 'sawtooth');
      }
    } else {
      burnOff[p.id] = (burnOff[p.id] || 0) + dt;
      if (burnOff[p.id] > 0.5) burnTimer[p.id] = 0;
    }
  });
  /*
   * 烧毁计时原来只跟着交互走（refresh 只在拖动/连线时调用）：
   * 孩子把电池直接怼到 LED 上然后光看着，这个函数永远不被调用，
   * 计时器不走表，灯就一直亮着不烧。所以只要有 LED 在过流，
   * 就开一个 120ms 的轻量循环替它走表；过流一结束就停。
   */
  let hot = false;
  parts.forEach(function (p) {
    if (isLED(p.type) && !p.burnt && (res.current[p.id] || 0) > I_BURN) hot = true;
  });
  if (hot && !burnLoop) burnLoop = setInterval(function () { burnTick(analyze()); }, 120);
  if (!hot && burnLoop) { clearInterval(burnLoop); burnLoop = 0; }
}

function refresh() {
  updateHint();
  scopeVisibility();
  const res = analyze();
  burnTick(res);
  let amOver = false;

  const nowVis = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  parts.forEach(function (p) {
    // 手电筒不走电流，它的"亮着"只看开关
    let lit = (p.type === 'torch') ? !p.off : !!res.lit[p.id];
    let bRaw = res.bright[p.id] || 0;
    if (isLED(p.type)) {
      if (lit) {
        ledHoldUntil[p.id] = nowVis + LED_HOLD_MS;
        ledHoldBright[p.id] = Math.max(0.06, Math.min(1, bRaw));
      } else if (ledHoldUntil[p.id] && nowVis < ledHoldUntil[p.id]) {
        lit = true;
        bRaw = ledHoldBright[p.id] || 0.2;
      }
    }
    p.el.classList.toggle('lit', lit);
    /*
     * 亮度只有一个真源：求解器算出来的 bright（0~1）。
     * 写进 CSS 变量而不是逐个元件改样式，是为了让"亮度"这件事在样式表里
     * 统一表达——LED 是光晕和明度，马达是转速，以后要加别的负载也只改 CSS。
     * LED 另有最短亮态保持（见 LED_HOLD_MS），只影响画面，不影响 blinkEdge。
     */
    const b = lit ? Math.max(0.06, Math.min(1, bRaw)) : 0;
    p.el.style.setProperty('--lit', b.toFixed(3));
    /*
     * 发光用的强度，和 --lit 分开。
     *
     * --lit 是"物理真值"：电流除以额定值，线性。它还被马达转速等地方用着，
     * 不能动。但 LED 的光晕如果直接用这个值驱动，会有一个很尴尬的结果：
     * 小学电路里最常用的限流电阻是 220Ω~1kΩ，对应的电流只有 3~13 mA，
     * 也就是 --lit 只有 0.10~0.45。按原来的线性映射，光晕透明度只有
     * 0.25~0.56、缩放还缩到 0.77~0.92 倍（比静止时还小），看起来几乎没通电。
     *
     * 人眼对亮度的感知本来就不是线性的（近似 Gamma 0.4~0.5），
     * 所以要抬低端。这里取 0.7 次方——不是更激进的平方根，试过：
     * 开方会把 220Ω 和 4.7kΩ 压成差不多亮（0.81 对 0.56），
     * 孩子就分不出"电阻越大灯越暗"了，那是要把知识点教坏的。
     * 0.7 次方在"抬低端"和"保区分度"之间更平衡：
     * 各档比原来亮 24%~43%，最弱到满亮的跨度仍有 0.65（原来 0.75）。
     *
     * 幂运算放在 JS 里做，是因为 CSS 的 pow() / sqrt() 都要 Chrome 111+ 才有，
     * 教学平板的 WebView 未必跟得上。
     */
    const glow = b > 0 ? Math.pow(b, 0.7) : 0;
    p.el.style.setProperty('--glow', glow.toFixed(4));
    // 逻辑门：输出为高时右边点一颗绿灯（data-out 由样式表接管）
    if (isGate(p.type)) p.el.dataset.out = (res.gate && res.gate[p.id]) ? '1' : '0';
    /*
     * 数码管：按 res.digit 点亮对应的段。用 classList 切换而不是改 innerHTML，
     * 免得每帧重建整块 SVG。
     */
    if (p.type === 'seg7') {
      /*
       * 直接用内联样式定颜色，不走 CSS 类：
       * 段是"线"，只能靠 stroke 显形，一旦哪个样式没命中就整块不亮，
       * 这种坑排查一次就够——内联样式优先级最高，最稳。
       */
      const on = (res.segOn && res.segOn[p.id]) || '';
      const segs = p.el.querySelectorAll('.seg');
      for (let k = 0; k < segs.length; k++) {
        const hit = on.indexOf(segs[k].dataset.s) >= 0;
        /*
         * 七段是"线"，dp 是"实心圆"。圆点不能套 5.4 px 描边：
         * 半径才 3.2，一描边就成了一坨 10 px 的黑斑（看着像画错的污点）。
         * 所以圆点只填色、不描边，而且灭的时候用贴近底板的中性色。
         */
        const isDot = segs[k].tagName.toLowerCase() === 'circle';
        segs[k].style.stroke = isDot ? 'none' : (hit ? '#FF5A46' : '#2E3946');
        segs[k].style.fill = hit ? '#FF5A46' : (isDot ? '#2E3946' : '#2E3946');
        segs[k].style.strokeWidth = isDot ? '0' : '5.4';
        segs[k].style.strokeLinecap = 'round';
        segs[k].style.filter = hit ? 'drop-shadow(0 0 4px rgba(255,107,90,.85))' : 'none';
      }
    }

    /*
     * 马达正反转：电流从 L 端流向 R 端算正转，反过来就倒转。
     * 判据用带符号的电流，不能用亮度——亮度是绝对值，方向信息早丢了。
     */
    if (p.type === 'motor') {
      p.el.classList.toggle('rev', lit && (res.signed[p.id] || 0) < 0);
    }

    // 变阻器：滑片（和它带走的 p 端子）每个回合都要重新摆一次，撤销 / 换关也一样
    if (p.type === 'rheo') paintRheo(p);

    // 表和变阻器的读数
    if (p.type === 'ammeter' || p.type === 'voltmeter' || p.type === 'rheo') {
      const rt = p.el.querySelector('.val-tag');
      if (rt) rt.textContent = readText(p, res);
    }
    if (p.type === 'ammeter' && Math.abs(res.read[p.id] || 0) > 2) amOver = true;

    /*
     * RGB 灯三路混色：镜片颜色 = 三路亮度按 0.6 次方叠加，
     * 光晕颜色也一起改（写 --gr/--gg/--gb，CSS 里的渐变直接读这三个数）。
     * 三个小圆点各自跟着自己那一路亮暗，所以孩子能看出"是哪一路在亮"。
     */
    if (p.type === 'rgbLed') {
      const ch = res.rgb[p.id] || { r: 0, g: 0, b: 0 };
      const c = mixRGB(ch.r, ch.g, ch.b);
      const lens = p.el.querySelector('.rgb-lens');
      if (lens) {
        lens.setAttribute('fill', lit ? 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')' : '#E7E2EC');
      }
      p.el.style.setProperty('--gr', String(c[0] || 235));
      p.el.style.setProperty('--gg', String(c[1] || 235));
      p.el.style.setProperty('--gb', String(c[2] || 245));
      /*
       * 三个小色点固定半透明，不再随通道亮暗变化。原因是它们画在镜片上面，
       * 镜片一变深色就把点染色了——只亮红光时红色点融进红色镜片里反而看不见，
       * 绿色点被染成棕色，三颗点糊成一团。"哪一路在亮"交给镜片颜色表达就够了。
       */
    }

    // 光敏电阻的标签写它当前的阻值，随光照实时变
    if (p.type === 'ldr') {
      const tag = p.el.querySelector('.val-tag');
      const r = res.ohms[p.id];
      if (tag && r) tag.textContent = ohmLabel(r >= 1000 ? Math.round(r / 100) * 100 : Math.round(r));
    }
  });

  let litCount = 0;
  for (const k in res.lit) if (res.lit[k]) litCount++;

  if (res.shorted && !lastShorted) {
    toast('短路啦！电流抄近路了，电池会发烫 🔥', true);
    beep(180, 0.2, 'sawtooth');
  } else if (!res.shorted && litCount > lastLitCount) {
    beep(880, 0.12, 'sine');
    setTimeout(function () { beep(1180, 0.14, 'sine'); }, 100);
  }
  lastShorted = res.shorted;
  lastLitCount = litCount;

  // 过流提醒：只在"刚变成过流"时喊一次，别每挪一下元件就喊
  let over = false;
  for (const k in res.overCurrent) if (res.overCurrent[k]) over = true;
  if (over && !lastOver) {
    toast('LED 快撑不住了！串联的电阻太小，或者电源电压太高，换大一点的阻值', true, true);
    beep(240, 0.16, 'sawtooth');
  }
  lastOver = over;

  /*
   * 电流表并联到电池两端，是孩子最容易犯的错之一，而且画面看起来很"正常"：
   * 表上有个很大的读数，什么都没坏。可它内阻几乎为零，这一下等于把电池短路。
   * 所以读数超过 2 A 就点一句，只在刚越过的那个瞬间说一次。
   */
  if (amOver && !lastAmOver) {
    toast('电流表不能并联！它内阻几乎为零，这样接等于把电池短路。要串在回路里量', true, true);
    beep(240, 0.16, 'sawtooth');
  }
  lastAmOver = amOver;

  /*
   * 三种"什么都没发生"的毛病，现象完全一样（什么都不亮），原因天差地别：
   *   reversed — LED 接反了；
   *   dim      — 串联的电阻太大，电流小到看不见；
   *   cap      — 电容挡住了直流（整块板一个负载都没亮时才成立，
   *              否则并联在灯旁边的电容也会被误判）。
   * 都必须说破：孩子看到灯不亮，第一反应是电路没接好，会去反复拆接别的线，
   * 几乎不可能想到是灯掉了个头、电阻太大、或者电容根本不通直流。
   * 用同一个变量记住"当前是哪种毛病"，只在毛病变化的那一次提醒，
   * 别每挪一下元件就喊一遍。
   */
  let issue = '';
  for (const k in res.reversed) if (res.reversed[k]) issue = 'reversed';
  /*
   * "电阻太大"这条提示只对纯直流电路成立。电路里一有电感或电容，电流本来就在
   * 从 0 慢慢爬升，充电的头几百毫秒 LED 确实很暗——那是暂态，不是接错，不能报。
   */
  if (!issue && !simNeeds()) for (const k in res.dim) if (res.dim[k]) issue = 'dim';
  /*
   * 电容挡住直流这条提示只对"纯直流电路"成立。一旦回路里还有电感，
   * 电容的"不通"正是 LC 回路的另一半——那是要振荡，不是接错了，别乱提醒。
   */
  const hasCoil = parts.some(function (p) { return p.type === 'inductor'; });
  /*
   * 还要再加一条"整条回路确实没有电流"。有电容的电路在充电的头几百毫秒里，
   * 负载本来就还没亮起来——那是暂态，不是"被电容挡住"。
   */
  if (!issue && litCount === 0 && !hasCoil && res.maxI < 0.002) {
    for (const k in res.capV) if (res.capV[k] > 1) issue = 'cap';
  }
  if (issue && issue !== lastIssue) {
    toast(issue === 'reversed'
      ? (res.revIsDiode
        ? '二极管接反了：它只让电流从 + 流向 −。把两边对调一下试试'
        : 'LED 接反了，所以不亮。把两边对调一下：带 + 的那一端要朝向电池正极')
      : issue === 'dim'
        ? '电阻太大了，电流小到 LED 几乎不亮。点电阻换小一点的挡位试试'
        : '电容把直流挡住了：它充电的时候就断开了。想让它通，换成电阻或电感', true, true);
    beep(300, 0.12, 'square');
  }
  lastIssue = issue;
  return res;
}

