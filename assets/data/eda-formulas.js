/* 电子技术基础（I）· 必背公式表
   取自《电工学》（第八版）下册与本校 2026 秋大纲／教案，按大纲 7 个主题分组；
   每条给公式、符号、单位、用法与易错点。 */
window.EDA_FORMULAS = [
  {
    ch: 1,
    title: '第 1 主题 · 半导体器件',
    items: [
      {
        name: '二极管导通压降',
        tex: 'U_D \\approx 0.7\\,\\text{V（硅）},\\quad 0.3\\,\\text{V（锗）}',
        symbols: [
          ['U_D', '导通时两端压降', 'V'],
          ['U_{RM}', '最高反向工作电压', 'V']
        ],
        note: '判"二极管是否导通"时，先假设导通再验算电流方向；温度每升高 1℃，$U_D$ 约降 2~2.5 mV。'
      },
      {
        name: '稳压管工作条件',
        tex: 'I_{Z\\min} \\le I_Z \\le I_{Z\\max},\\quad U_Z = \\text{常数}',
        symbols: [
          ['U_Z', '稳定电压（反向击穿电压）', 'V'],
          ['I_Z', '稳压管电流', 'mA']
        ],
        note: '稳压管工作在反向击穿区，必须串限流电阻；限流电阻 $R=\\dfrac{U_i-U_Z}{I_Z+I_L}$。'
      },
      {
        name: '三极管电流关系',
        tex: 'I_E = I_B + I_C,\\qquad I_C = \\beta I_B,\\qquad \\beta = \\frac{\\alpha}{1-\\alpha}',
        symbols: [
          ['\\beta', '共射电流放大系数', '—'],
          ['\\alpha', '共基电流放大系数', '—']
        ],
        note: '三个电流的方向：$I_E$ 流出、$I_B$、$I_C$ 流入（NPN）。β 通常 20~200，α 略小于 1。'
      },
      {
        name: '三极管三种工作状态判据',
        tex: '\\text{放大：}U_{BE}>0,\\;U_{BC}<0;\\quad\\text{饱和：}U_{CE}\\approx0.3V;\\quad\\text{截止：}I_B\\approx0',
        symbols: [
          ['U_{BE}', '发射结压降（硅 0.7 V）', 'V'],
          ['U_{CE}', '集射压降（饱和约 0.3 V）', 'V']
        ],
        note: '发射结正偏、集电结反偏＝放大；两结都正偏＝饱和；两结都反偏＝截止。判管脚时"电位居中且比它低 0.7 V 的是发射极"。'
      }
    ]
  },
  {
    ch: 2,
    title: '第 2 主题 · 基本放大电路',
    items: [
      {
        name: '固定偏置静态工作点（估算法）',
        tex: 'I_B=\\frac{U_{CC}-U_{BE}}{R_B},\\quad I_C=\\beta I_B,\\quad U_{CE}=U_{CC}-I_C R_C',
        symbols: [
          ['R_B', '基极偏置电阻', 'kΩ'],
          ['U_{CC}', '集电极电源', 'V']
        ],
        note: '静态分析三步：画直流通路（电容开路）→ 估算法求 $I_B$ → 求 $I_C$、$U_{CE}$。'
      },
      {
        name: '分压式偏置静态工作点',
        tex: 'U_B=\\frac{R_{B2}}{R_{B1}+R_{B2}}U_{CC},\\quad I_C\\approx I_E=\\frac{U_B-U_{BE}}{R_E}',
        symbols: [
          ['U_B', '基极对地电位', 'V'],
          ['R_E', '发射极电阻（直流负反馈）', 'Ω']
        ],
        note: '前提是 $I_1\\gg I_B$（约 10 倍）。$R_E$ 越大 Q 点越稳，但会吃掉电压裕量。'
      },
      {
        name: '晶体管输入电阻 $r_{be}$',
        tex: 'r_{be}=r_{bb\'}+(1+\\beta)\\frac{26\\,\\text{mV}}{I_E\\,(\\text{mA})}',
        symbols: [
          ['r_{bb\'}', '基区体电阻，约 200 Ω', 'Ω'],
          ['I_E', '静态发射极电流', 'mA']
        ],
        note: '小信号模型的输入电阻，与 Q 点有关：$I_E$ 越大 $r_{be}$ 越小。'
      },
      {
        name: '共射电压放大倍数',
        tex: 'A_u=-\\frac{\\beta (R_C \\parallel R_L)}{r_{be}}',
        symbols: [
          ['A_u', '电压放大倍数（负号＝反相）', '—'],
          ['R_C\\parallel R_L', '交流负载电阻', 'Ω']
        ],
        note: '输入电阻 $r_i=R_B\\parallel r_{be}$，输出电阻 $r_o=R_C$。有旁路电容 $C_E$ 时 $R_E$ 不参与交流。'
      },
      {
        name: '射极输出器（共集）',
        tex: 'A_u=\\frac{(1+\\beta)(R_E\\parallel R_L)}{r_{be}+(1+\\beta)(R_E\\parallel R_L)}\\approx 1',
        symbols: [
          ['A_u', '电压放大倍数，略小于 1，同相', '—']
        ],
        note: '特点：电压增益≈1、输入电阻大、输出电阻小，常用作缓冲级/输出级。'
      }
    ]
  },
  {
    ch: 3,
    title: '第 3 主题 · 集成运算放大器',
    items: [
      {
        name: '理想运放两条铁律',
        tex: 'u_+ = u_-\\ (\\text{虚短}),\\qquad i_+ = i_- = 0\\ (\\text{虚断})',
        symbols: [
          ['u_+,\\ u_-', '同相端、反相端电位', 'V']
        ],
        note: '只要运放工作在线性区（有负反馈）就能用这两条；开环或正反馈时不能用虚短。'
      },
      {
        name: '反相比例运算',
        tex: 'u_o=-\\frac{R_F}{R_1}u_i',
        symbols: [
          ['R_F', '反馈电阻', 'kΩ'],
          ['R_1', '输入电阻', 'kΩ']
        ],
        note: '反相端为虚地，输入电阻等于 $R_1$；平衡电阻取 $R_1\\parallel R_F$。'
      },
      {
        name: '同相比例运算',
        tex: 'u_o=\\left(1+\\frac{R_F}{R_1}\\right)u_i',
        symbols: [
          ['R_F/R_1', '反馈比', '—']
        ],
        note: '输入电阻很高；$R_F=0$ 时变成电压跟随器 $u_o=u_i$。'
      },
      {
        name: '加法与减法运算',
        tex: 'u_o=-R_F\\left(\\frac{u_{i1}}{R_1}+\\frac{u_{i2}}{R_2}\\right);\\qquad u_o=\\frac{R_F}{R_1}(u_{i2}-u_{i1})',
        symbols: [
          ['u_{i1},u_{i2}', '两路输入', 'V']
        ],
        note: '反相加法器各输入互不影响；差分电路要求 $R_1/R_F$ 对称，否则共模抑制变差。'
      },
      {
        name: '积分与微分运算',
        tex: 'u_o=-\\frac{1}{R_1C}\\int u_i\\,dt;\\qquad u_o=-R_FC\\frac{du_i}{dt}',
        symbols: [
          ['R_1C', '积分时间常数', 's']
        ],
        note: '积分器把方波变成三角波；微分器抗干扰差，实际常串小电阻限流。'
      }
    ]
  },
  {
    ch: 4,
    title: '第 4 主题 · 电子电路中的反馈',
    items: [
      {
        name: '闭环增益与反馈深度',
        tex: 'A_f=\\frac{A}{1+AF}',
        symbols: [
          ['A_f', '闭环放大倍数', '—'],
          ['AF', '环路增益', '—'],
          ['1+AF', '反馈深度', '—']
        ],
        note: '负反馈使增益下降 $1+AF$ 倍，换来稳定性、带宽、失真改善。深度负反馈时 $A_f\\approx 1/F$，只由反馈网络决定。'
      },
      {
        name: '四种负反馈组态与效果',
        tex: '\\text{电压→稳定 }u_o,\\quad \\text{电流→稳定 }i_o,\\quad \\text{串联→}r_i\\uparrow,\\quad \\text{并联→}r_i\\downarrow',
        symbols: [
          ['u_o/i_o', '输出电压/电流', 'V / A']
        ],
        note: '判组态三步：找反馈元件 → 输出端短路（电压反馈消失＝电压反馈）→ 输入端看是串联（电压求和）还是并联（电流求和）。'
      }
    ]
  },
  {
    ch: 5,
    title: '第 5 主题 · 直流稳压电源',
    items: [
      {
        name: '单相桥式整流',
        tex: 'U_o=0.9U_2,\\quad I_o=\\frac{U_o}{R_L},\\quad I_D=\\frac{I_o}{2},\\quad U_{RM}=\\sqrt2 U_2',
        symbols: [
          ['U_2', '变压器次级电压有效值', 'V'],
          ['I_D', '每个二极管平均电流', 'A']
        ],
        note: '$U_2$ 是有效值不是峰值；选管时 $I_F$ 留 1.5~2 倍裕量。'
      },
      {
        name: '电容滤波后的输出',
        tex: 'U_o\\approx 1.2U_2,\\quad R_L C\\ge(3\\sim5)\\frac{T}{2}',
        symbols: [
          ['T', '电网周期 20 ms（50 Hz）', 's'],
          ['C', '滤波电容', 'μF']
        ],
        note: '滤波电容越大、负载越轻，$U_o$ 越接近 $\\sqrt2U_2$；空载时可达 1.4$U_2$。'
      },
      {
        name: '三端稳压器 78xx/79xx',
        tex: 'U_o=78\\text{xx}\\Rightarrow \\text{xx 伏},\\quad U_i-U_o\\ge 2\\sim3\\,\\text{V}',
        symbols: [
          ['U_i', '输入直流电压', 'V']
        ],
        note: '78 系列输出正电压、79 系列输出负电压；输入输出压差过小会失去稳压能力。'
      }
    ]
  },
  {
    ch: 6,
    title: '第 6 主题 · 门电路和组合逻辑电路',
    items: [
      {
        name: '逻辑代数基本定律',
        tex: '\\overline{A+B}=\\bar A\\bar B,\\quad \\overline{AB}=\\bar A+\\bar B,\\quad A+\\bar AB=A+B',
        symbols: [
          ['\\bar A', 'A 的非（取反）', '—']
        ],
        note: '摩根定律是化简和"与非门实现任意逻辑"的关键；"$A+\\bar AB=A+B$"用于吸收冗余项。'
      },
      {
        name: '最小项与卡诺图化简',
        tex: 'Y=\\sum m_i,\\quad \\text{相邻两格合并消去一个变量}',
        symbols: [
          ['m_i', '最小项（对应真值表一行）', '—']
        ],
        note: '圈要尽量大、可重复圈、可含无关项；卡诺图是 1 的合并，不是 0 的。'
      },
      {
        name: '组合逻辑设计四步',
        tex: '\\text{真值表}\\to\\text{表达式}\\to\\text{化简}\\to\\text{逻辑图}',
        symbols: [],
        note: '用与非门实现时，把最简与或式整体取两次非，变成与非-与非结构。'
      }
    ]
  },
  {
    ch: 7,
    title: '第 7 主题 · 触发器和时序逻辑电路',
    items: [
      {
        name: '三种触发器的特性方程',
        tex: 'Q^{n+1}=J\\bar Q^n+\\bar K Q^n;\\quad Q^{n+1}=D;\\quad Q^{n+1}=T\\oplus Q^n',
        symbols: [
          ['Q^{n+1}', '次态', '—'],
          ['Q^n', '现态', '—']
        ],
        note: 'JK 在 $J=K=1$ 时翻转（$T\'$ 功能）；D 触发器只有置 0/置 1，最常用。'
      },
      {
        name: '模 N 计数器（清零法）',
        tex: 'N\\ \\text{进制}\\Rightarrow \\text{在状态 }N\\text{ 时清零}',
        symbols: [
          ['N', '计数模值', '—']
        ],
        note: '异步清零时状态 N 只闪现一瞬，稳定状态是 0~(N-1)；同步置数法要预置 0000 并在 N-1 时置数。'
      },
      {
        name: '74LS161 / 74LS290 用法',
        tex: '161:\\ \\text{同步置数、异步清零};\\quad 290:\\ \\text{二-五-十计数， }R_{0(1)}R_{0(2)}\\text{同时为1清零}',
        symbols: [
          ['\\bar C_r', '清零端（低有效）', '—'],
          ['\\bar L_D', '置数端', '—']
        ],
        note: '161 的 6 进制常用"异步清零取 0110"或"同步置数取 0000"；级联时低位进位输出接高位 CP。'
      }
    ]
  }
];
