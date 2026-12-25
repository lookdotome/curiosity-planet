/* 机械馆统一文案与语音索引（页面展示与豆包 3.0 语音 100% 逐字一致） */
window.MACHINE_DATA = {
  "intros": {
    "simple": {
      "id": "simple_intro",
      "text": "欢迎来到简单机械工坊！动动小手试试杠杆、滑轮和斜面，看看它们怎么帮我们轻松省力。"
    },
    "gear": {
      "id": "gear_intro",
      "text": "欢迎来到齿轮实验室！选好齿轮组合，拖动摇把或点自动转动，观察齿轮的转向和快慢吧。"
    },
    "vehicles": {
      "id": "vehicles_intro",
      "text": "选一辆喜欢的交通工具，点一点图上的不同部位，揭开它们跑得快、飞得高的秘密吧！"
    },
    "bridge": {
      "id": "bridge_intro",
      "text": "选一种桥梁，再派小轿车、公交车或重型卡车开过去，看看哪种桥最稳固！"
    },
    "quiz": {
      "id": "quiz_intro",
      "text": "欢迎来到机械小博士闯关！一共八道生活中的机械小问题，听清题目选出正确答案吧！"
    }
  },
  "lever": {
    "intro": {
      "id": "lever_intro",
      "text": "移动三角形支点，再增减右边的砝码，试试把左边的大石头撬起来吧！"
    },
    "lifted_easy": {
      "id": "lever_lifted_easy",
      "text": "大石头被轻松撬起来啦！支点离石头越近，压下去的木板越长，就越省力。"
    },
    "lifted_equal": {
      "id": "lever_lifted_equal",
      "text": "大石头撬起来啦！支点在正中间，两边一样长，需要和石头一样重的砝码。"
    },
    "lifted_hard": {
      "id": "lever_lifted_hard",
      "text": "终于撬起来啦！支点离石头太远会很费力，所以放了好多砝码才行。"
    },
    "balanced": {
      "id": "lever_balanced",
      "text": "刚好平衡啦！再加一个砝码，或者把支点往石头那边移一点，就能撬起大石头。"
    },
    "not_yet": {
      "id": "lever_not_yet",
      "text": "还没撬动大石头哦！试试多加几个砝码，或者把支点移得离石头更近吧。"
    }
  },
  "pulley": {
    "fixed": {
      "id": "pulley_fixed",
      "name": "定滑轮",
      "forcePct": 100,
      "forceLabel": "不省力（100% 拉力）",
      "ropeLabel": "拉 1 米绳子，重物升 1 米",
      "text": "定滑轮固定在架子上，不能省力，但能改变用力方向，往下拉就能把重物吊上去。"
    },
    "movable": {
      "id": "pulley_movable",
      "name": "动滑轮",
      "forcePct": 50,
      "forceLabel": "省一半力（50% 拉力）",
      "ropeLabel": "拉 2 米绳子，重物升 1 米",
      "text": "动滑轮跟着重物一起上升，能省一半力气，不过要拉两倍长的绳子才行。"
    },
    "compound": {
      "id": "pulley_compound",
      "name": "滑轮组",
      "forcePct": 33,
      "forceLabel": "最省力（约 33% 拉力）",
      "ropeLabel": "拉 3 米绳子，重物升 1 米",
      "text": "滑轮组把定滑轮和动滑轮合在一起，既省很多力气，又能顺手往下拉绳子。"
    }
  },
  "ramp": {
    "gentle": {
      "id": "ramp_gentle",
      "name": "缓坡",
      "angle": 15,
      "forcePct": 30,
      "lenPct": 100,
      "forceLabel": "很小（最省力）",
      "lenLabel": "最长",
      "text": "缓坡斜斜的、长长的，推箱子最省力，只是要多走一段路。"
    },
    "medium": {
      "id": "ramp_medium",
      "name": "中坡",
      "angle": 28,
      "forcePct": 60,
      "lenPct": 68,
      "forceLabel": "中等",
      "lenLabel": "中等",
      "text": "中坡不高也不矮，推箱子用中等力气，走的路也刚刚好。"
    },
    "steep": {
      "id": "ramp_steep",
      "name": "陡坡",
      "angle": 42,
      "forcePct": 95,
      "lenPct": 45,
      "forceLabel": "很大（最费力）",
      "lenLabel": "最短",
      "text": "陡坡路最短，很快就能到坡顶，但推起来最费力气。"
    }
  },
  "gear": {
    "presets": [
      {
        "key": "fast",
        "name": "大带小 · 变快",
        "gears": [
          18,
          9
        ],
        "clipId": "gear_fast",
        "text": "大齿轮带小齿轮，小齿轮转得飞快！大轮转一圈，小轮能转好几圈。"
      },
      {
        "key": "power",
        "name": "小带大 · 省力",
        "gears": [
          9,
          18
        ],
        "clipId": "gear_power",
        "text": "小齿轮带大齿轮，大齿轮转得慢，但力气变大了，爬坡推重物很管用。"
      },
      {
        "key": "three",
        "name": "三齿轮 · 同向传递",
        "gears": [
          16,
          12,
          8
        ],
        "clipId": "gear_three",
        "text": "相邻的两个齿轮总是反方向转。加一个中间齿轮，头尾两个齿轮就会同方向转啦！"
      },
      {
        "key": "equal",
        "name": "一样大 · 同速反向",
        "gears": [
          12,
          12
        ],
        "clipId": "gear_equal",
        "text": "两个一样大的齿轮咬在一起，转得一样快，不过方向正好相反。"
      }
    ],
    "custom": {
      "fast": {
        "id": "gear_custom_fast",
        "text": "主动齿轮比从动齿轮大，所以从动齿轮转得更快，相邻齿轮方向相反。"
      },
      "slow": {
        "id": "gear_custom_slow",
        "text": "主动齿轮比从动齿轮小，所以从动齿轮转得更慢、更有劲，相邻齿轮方向相反。"
      },
      "same": {
        "id": "gear_custom_same",
        "text": "主动齿轮和从动齿轮一样大，它们转得一样快，相邻齿轮方向相反。"
      }
    }
  },
  "vehicles": [
    {
      "key": "train",
      "name": "高铁",
      "badge": "陆地飞箭",
      "introId": "veh_train_intro",
      "introText": "复兴号高铁跑得又快又稳，点一点车头、受电弓、车厢或转向架看看原理。",
      "parts": [
        {
          "key": "nose",
          "label": "流线型车头",
          "clipId": "veh_train_nose",
          "text": "流线型车头：尖尖滑滑的子弹头造型，能把迎面而来的空气切开，大大减小风的阻力。"
        },
        {
          "key": "pantograph",
          "label": "受电弓",
          "clipId": "veh_train_pantograph",
          "text": "受电弓：伸在车顶的金属架子，贴着高压电线滑行，源源不断给高铁送电。"
        },
        {
          "key": "cabin",
          "label": "静音车厢",
          "clipId": "veh_train_cabin",
          "text": "静音车厢：车厢密封又结实，既能挡住风声噪音，又能让乘客坐得舒舒服服。"
        },
        {
          "key": "bogie",
          "label": "转向架",
          "clipId": "veh_train_bogie",
          "text": "转向架：装在车底的轮子组，带弹簧和减震器，转弯稳当还不颠簸。"
        }
      ]
    },
    {
      "key": "airplane",
      "name": "飞机",
      "badge": "云端大鸟",
      "introId": "veh_airplane_intro",
      "introText": "大飞机能载着大家飞上蓝天，点一点驾驶舱、机翼、发动机或尾翼来探索吧。",
      "parts": [
        {
          "key": "cockpit",
          "label": "驾驶舱",
          "clipId": "veh_airplane_cockpit",
          "text": "驾驶舱：飞行员工作的地方，大窗户和仪表盘帮他们看清天空、控制航向。"
        },
        {
          "key": "wing",
          "label": "机翼",
          "clipId": "veh_airplane_wing",
          "text": "机翼：上面弧度大、下面比较平，空气流过时产生向上的升力，把飞机托上天。"
        },
        {
          "key": "engine",
          "label": "喷气发动机",
          "clipId": "veh_airplane_engine",
          "text": "喷气发动机：吸入空气再向后高速喷出，产生强大的推力，推着飞机往前冲。"
        },
        {
          "key": "tail",
          "label": "尾翼",
          "clipId": "veh_airplane_tail",
          "text": "尾翼：像小船的舵一样，帮飞机在空中保持平衡，还能控制左转右转和爬升。"
        }
      ]
    },
    {
      "key": "submarine",
      "name": "潜艇",
      "badge": "深海蛟龙",
      "introId": "veh_submarine_intro",
      "introText": "潜艇能自由潜入深海又浮出水面，点一点潜望镜、耐压壳、压载水舱或螺旋桨吧。",
      "parts": [
        {
          "key": "periscope",
          "label": "潜望镜",
          "clipId": "veh_submarine_periscope",
          "text": "潜望镜：里面装了斜放的镜子，潜艇躲在水下也能悄悄观察海面上的动静。"
        },
        {
          "key": "hull",
          "label": "耐压外壳",
          "clipId": "veh_submarine_hull",
          "text": "耐压外壳：圆筒形的厚钢壳，能扛住深海巨大的水压，保护里面的船员。"
        },
        {
          "key": "ballast",
          "label": "压载水舱",
          "clipId": "veh_submarine_ballast",
          "text": "压载水舱：灌满海水变重就下潜，用压缩空气把水排出去变轻就能上浮。"
        },
        {
          "key": "propeller",
          "label": "螺旋桨",
          "clipId": "veh_submarine_propeller",
          "text": "螺旋桨：在船尾快速旋转，把海水往后推，反作用力就推着潜艇向前游。"
        }
      ]
    },
    {
      "key": "crane",
      "name": "起重机",
      "badge": "工地大力士",
      "introId": "veh_crane_intro",
      "introText": "工地上的大起重机能轻松吊起几吨重的材料，点一点配重、驾驶室、吊臂或滑轮组看看。",
      "parts": [
        {
          "key": "counterweight",
          "label": "配重块",
          "clipId": "veh_crane_counterweight",
          "text": "配重块：装在后面的大铁块，像跷跷板一样压住车身，防止吊重物时向前翻倒。"
        },
        {
          "key": "cab",
          "label": "操作驾驶室",
          "clipId": "veh_crane_cab",
          "text": "操作驾驶室：司机坐在这里操作手柄，控制吊臂转动、伸长和升降重物。"
        },
        {
          "key": "boom",
          "label": "桁架吊臂",
          "clipId": "veh_crane_boom",
          "text": "桁架吊臂：用许多个三角形钢架拼成的长臂，又轻又结实，伸得很远也不弯。"
        },
        {
          "key": "pulley",
          "label": "滑轮组吊钩",
          "clipId": "veh_crane_pulley",
          "text": "滑轮组吊钩：钢丝绳绕过好几个滑轮，大大省力，轻松吊起沉重的建筑材料。"
        }
      ]
    }
  ],
  "bridge": {
    "types": [
      {
        "key": "beam",
        "name": "梁桥",
        "sub": "平直桥板"
      },
      {
        "key": "arch",
        "name": "拱桥",
        "sub": "弯弯拱圈传力"
      },
      {
        "key": "truss",
        "name": "三角形桁架桥",
        "sub": "三角形最稳固"
      }
    ],
    "cars": [
      {
        "key": "light",
        "name": "小轿车",
        "weight": 1,
        "tons": "1 吨"
      },
      {
        "key": "mid",
        "name": "公交车",
        "weight": 2.4,
        "tons": "10 吨"
      },
      {
        "key": "heavy",
        "name": "重型卡车",
        "weight": 4.2,
        "tons": "30 吨"
      }
    ],
    "results": {
      "beam_light": {
        "id": "bridge_beam_light",
        "bend": 8,
        "status": "good",
        "text": "小轿车很轻，稳稳开过了梁桥，桥面只有一点点轻微晃动。"
      },
      "beam_mid": {
        "id": "bridge_beam_mid",
        "bend": 22,
        "status": "mid",
        "text": "公交车开上梁桥，桥面中间向下弯了一点，因为梁桥主要靠桥板自己硬扛。"
      },
      "beam_heavy": {
        "id": "bridge_beam_heavy",
        "bend": 44,
        "status": "warn",
        "text": "重型卡车太重啦！梁桥中间被压弯得很明显，大跨度梁桥扛重车比较吃力。"
      },
      "arch_light": {
        "id": "bridge_arch_light",
        "bend": 3,
        "status": "good",
        "text": "小轿车轻松开过拱桥，弯弯的拱圈稳稳托住了桥面。"
      },
      "arch_mid": {
        "id": "bridge_arch_mid",
        "bend": 8,
        "status": "good",
        "text": "公交车开过拱桥，拱圈把向下的重量顺着弧线传到两边的桥墩上，非常稳当。"
      },
      "arch_heavy": {
        "id": "bridge_arch_heavy",
        "bend": 14,
        "status": "good",
        "text": "重型卡车开过拱桥，拱圈把压力分散到两岸坚固的桥墩，桥面几乎没有弯曲！"
      },
      "truss_light": {
        "id": "bridge_truss_light",
        "bend": 1,
        "status": "good",
        "text": "小轿车飞快通过三角形桁架桥，桥身纹丝不动。"
      },
      "truss_mid": {
        "id": "bridge_truss_mid",
        "bend": 4,
        "status": "good",
        "text": "公交车通过三角形桁架桥，一个个三角形把重量均匀分摊开，稳稳当当。"
      },
      "truss_heavy": {
        "id": "bridge_truss_heavy",
        "bend": 7,
        "status": "good",
        "text": "重型卡车开过三角形桁架桥，依然最稳固！因为三角形结构不容易变形，承重能力超强。"
      }
    }
  },
  "quiz": {
    "right": {
      "id": "quiz_right",
      "text": "答对啦！"
    },
    "wrong": {
      "id": "quiz_wrong",
      "text": "差一点点！"
    },
    "finishHigh": {
      "id": "quiz_finish_high",
      "text": "太棒啦！你真是小小机械发明家！"
    },
    "finishMid": {
      "id": "quiz_finish_mid",
      "text": "做得不错哦！多去工坊做几次实验，下次一定全对！"
    },
    "questions": [
      {
        "id": "q1",
        "tag": "剪刀 · 杠杆",
        "q": "剪刀剪纸的时候，中间的小螺丝钉相当于杠杆的什么？",
        "options": [
          "支点",
          "斜面",
          "滑轮"
        ],
        "answer": 0,
        "why": "剪刀中间的小螺丝钉就是支点，手按把手就能轻松把纸剪开。"
      },
      {
        "id": "q2",
        "tag": "盘山公路 · 斜面",
        "q": "山上的盘山公路修得弯弯曲曲、长长的，主要是为了什么？",
        "options": [
          "让汽车上山更省力",
          "让风景更好看",
          "让山路更短"
        ],
        "answer": 0,
        "why": "盘山公路就是一个大斜面，坡度变缓以后，汽车爬山就省力多啦。"
      },
      {
        "id": "q3",
        "tag": "齿轮转向",
        "q": "两个咬在一起的齿轮，左边齿轮顺时针转，右边齿轮会怎么转？",
        "options": [
          "逆时针转",
          "也顺时针转",
          "不会转动"
        ],
        "answer": 0,
        "why": "相邻的两个齿轮互相推着齿牙走，方向总是正好相反。"
      },
      {
        "id": "q4",
        "tag": "齿轮快慢",
        "q": "大齿轮带动小齿轮转动时，小齿轮会怎么样？",
        "options": [
          "转得更快",
          "转得更慢",
          "和原来一样快"
        ],
        "answer": 0,
        "why": "大齿轮齿数多，转一圈就能推着小齿轮转好几圈，所以小齿轮转得更快。"
      },
      {
        "id": "q5",
        "tag": "升国旗 · 滑轮",
        "q": "学校升国旗时，旗杆最顶上装的滑轮有什么本领？",
        "options": [
          "往下拉绳子就能升起国旗",
          "能省一半力气",
          "能让绳子变短"
        ],
        "answer": 0,
        "why": "旗杆顶上是定滑轮，它能改变用力方向，我们在地面往下拉就能把国旗升上去。"
      },
      {
        "id": "q6",
        "tag": "高铁车头",
        "q": "高铁车头做成尖尖滑滑的流线型，主要是为了什么？",
        "options": [
          "减小空气阻力，跑得更快",
          "方便装更多行李",
          "让车厢更暖和"
        ],
        "answer": 0,
        "why": "流线型车头能顺畅切开空气，大大减少风的阻力，让高铁跑得又快又省电。"
      },
      {
        "id": "q7",
        "tag": "潜艇浮沉",
        "q": "潜艇想要潜到海底去，应该怎么操作压载水舱？",
        "options": [
          "往水舱里灌海水变重",
          "把水舱的水排光变轻",
          "把潜望镜收起来"
        ],
        "answer": 0,
        "why": "往压载水舱灌入海水，潜艇变重就会下潜；把海水排出去变轻就会上浮。"
      },
      {
        "id": "q8",
        "tag": "大桥结构",
        "q": "造大桥和起重机吊臂时，工程师最喜欢用哪种图形来加固？",
        "options": [
          "三角形",
          "圆形",
          "长方形"
        ],
        "answer": 0,
        "why": "三角形最稳固、不容易变形，所以大桥和铁塔里到处都是三角形支架。"
      }
    ]
  }
};
