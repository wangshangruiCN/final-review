/* 液压与气动 —— 第 4 章《液压系统执行元件》教材 P72 章末 7 题
   来源：资料/液压与气动/液压与气动-第4章重点与题库.md
   并入 liquid 科目第 4 章（不改其它章节）。 */
(function () {
  window.LIQUID_CH4 = [
    {
      id: 'h4-1',
    key: true, ch: 4, type: 'short',
      stem: '从能量观点和结构观点说明液压泵和液压马达的异同。',
      points: [
        '能量观点：泵把机械能（T、n）转成液压能（p、q），马达反过来把液压能转成机械能（T、n）；不计损失时都满足功率守恒 $T\\omega = pq$。',
        '结构观点——相同点：都是容积式元件，靠密闭容积变化工作，齿轮式/叶片式/柱塞式都能互为泵与马达，理论上可逆。',
        '结构观点——不同点①：泵单向旋转、单向排油；马达常要正反转，配流机构需对称。',
        '不同点②：马达要求启动转矩大、低速稳定性好，内部间隙与润滑设计不同；同样结构作马达时额定压力通常低于作泵。',
        '不同点③：泵有吸油腔、要防吸空；马达不需要吸油。'
      ],
      analysis: '两问分开答：先能量后结构，结构里先“可逆”再“三处不同”，判卷按点给分。',
      source: 'textbook', from: '教材 P72 · 第 4 章'
    },
    {
      id: 'h4-2',
    key: true, ch: 4, type: 'calc',
      stem: '单杆活塞缸，$D=100\\ \\mathrm{mm}$，$d=50\\ \\mathrm{mm}$，无杆腔进油 $p_1=2\\ \\mathrm{MPa}$，有杆腔背压 $p_2=0.5\\ \\mathrm{MPa}$，流量 $q=10\\ \\mathrm{L/min}$。求推力 $F$ 和速度 $v$。',
      steps: [
        { title: '先换单位', body: 'D=0.1 m、d=0.05 m、p 换成 Pa、q 换成 m³/s（10 L/min = 1.667×10⁻⁴ m³/s）。', math: 'q=\\frac{10\\times10^{-3}}{60}=1.667\\times10^{-4}\\ \\mathrm{m^3/s}' },
        { title: '算两个有效面积', body: '无杆腔用 D，有杆腔是环形面。', math: 'A_1=\\frac{\\pi D^2}{4}=7.854\\times10^{-3},\\quad A_2=\\frac{\\pi(D^2-d^2)}{4}=5.890\\times10^{-3}' },
        { title: '力平衡求推力', body: '背压乘的是有杆腔 $A_2$，这是最容易错的地方。', math: 'F=p_1A_1-p_2A_2=2\\times10^6\\cdot7.854\\times10^{-3}-0.5\\times10^6\\cdot5.890\\times10^{-3}\\approx12.8\\ \\mathrm{kN}' },
        { title: '流量比面积求速度', body: '进油在无杆腔，所以除以 $A_1$。', math: 'v=\\frac{q}{A_1}=\\frac{1.667\\times10^{-4}}{7.854\\times10^{-3}}\\approx0.0212\\ \\mathrm{m/s}\\approx1.27\\ \\mathrm{m/min}' }
      ],
      result: '$F\\approx12.8\\ \\mathrm{kN}$，$v\\approx0.0212\\ \\mathrm{m/s}\\ (1.27\\ \\mathrm{m/min})$。',
      tip: '背压 $p_2$ 一定乘有杆腔面积 $A_2$；单位先换再代，否则差 10⁶ 倍。',
      source: 'textbook', from: '教材 P72 · 第 4 章 题1'
    },
    {
      id: 'h4-3',
    key: true, ch: 4, type: 'calc',
      stem: '差动连接的单杆缸，$D=50\\ \\mathrm{mm}$，$d=35\\ \\mathrm{mm}$，$q=10\\ \\mathrm{L/min}$，负载 $F=1000\\ \\mathrm{N}$。求差动速度和差动时的油液压力。',
      steps: [
        { title: '差动有效面积', body: '差动时两腔相通，真正起作用的只有活塞杆截面。', math: 'A_1-A_2=\\frac{\\pi d^2}{4}=\\frac{\\pi\\times0.035^2}{4}=9.621\\times10^{-4}\\ \\mathrm{m^2}' },
        { title: '差动速度', body: '流量按活塞杆截面走。', math: 'v_3=\\frac{q}{A_1-A_2}=\\frac{1.667\\times10^{-4}}{9.621\\times10^{-4}}\\approx0.173\\ \\mathrm{m/s}\\approx10.4\\ \\mathrm{m/min}' },
        { title: '差动压力', body: '同样是这个面积。', math: 'p=\\frac{F}{A_1-A_2}=\\frac{1000}{9.621\\times10^{-4}}\\approx1.04\\ \\mathrm{MPa}' }
      ],
      result: '$v_3\\approx0.173\\ \\mathrm{m/s}\\ (10.4\\ \\mathrm{m/min})$，$p\\approx1.04\\ \\mathrm{MPa}$。',
      tip: '差动“快而无力”的根源：有效面积只剩 $\\pi d^2/4$，面积小所以快，同样的力对应压力就高。',
      source: 'textbook', from: '教材 P72 · 第 4 章 题2'
    },
    {
      id: 'h4-4',
    key: true, ch: 4, type: 'calc',
      stem: '空心柱塞缸，柱塞外径 $d$、内孔直径 $d_0$，进油压力 $p$、流量 $q$。写出推力 $F$ 与速度 $v$ 的表达式（题干给的缸筒直径 $D$ 为干扰项）。',
      steps: [
        { title: '认清受力面', body: '油压作用在柱塞端面上，柱塞是空心的，所以是环形面，$D$ 不参与。', math: 'A=\\frac{\\pi(d^2-d_0^2)}{4}' },
        { title: '推力', body: '压力乘这个环形面。', math: 'F=pA=p\\cdot\\frac{\\pi(d^2-d_0^2)}{4}' },
        { title: '速度', body: '流量除以同一个面积。', math: 'v=\\frac{q}{A}=\\frac{4q}{\\pi(d^2-d_0^2)}' }
      ],
      result: '$F=p\\pi(d^2-d_0^2)/4$，$v=4q/[\\pi(d^2-d_0^2)]$。',
      tip: '柱塞缸不要套缸筒面积；空心就要扣内孔。',
      source: 'textbook', from: '教材 P72 · 第 4 章 题3'
    },
    {
      id: 'h4-5',
    key: true, ch: 4, type: 'calc',
      stem: '叶片泵供油 $q=18\\ \\mathrm{L/min}$，额定压力 $p=6.3\\ \\mathrm{MPa}$；缸 $D=90\\ \\mathrm{mm}$、$d=60\\ \\mathrm{mm}$，负载 $F=28000\\ \\mathrm{N}$，背压 $p_2=2\\ \\mathrm{MPa}$。求泵出口压力并判断是否溢流，再求速度。',
      steps: [
        { title: '两个面积', body: '', math: 'A_1=\\frac{\\pi\\times0.09^2}{4}=6.362\\times10^{-3},\\quad A_2=\\frac{\\pi(0.09^2-0.06^2)}{4}=3.534\\times10^{-3}' },
        { title: '力平衡求所需压力', body: '无杆腔进油推动负载，有杆腔回油带背压。', math: 'p_1=\\frac{F+p_2A_2}{A_1}=\\frac{28000+2\\times10^6\\times3.534\\times10^{-3}}{6.362\\times10^{-3}}\\approx5.51\\ \\mathrm{MPa}' },
        { title: '和额定压力比较', body: '5.51 MPa < 6.3 MPa，溢流阀不打开，泵的全部流量都进缸。', math: '5.51<6.3\\Rightarrow \\text{不溢流},\\ q_{\\text{进缸}}=q' },
        { title: '再算速度', body: '', math: 'v=\\frac{q}{A_1}=\\frac{18\\times10^{-3}/60}{6.362\\times10^{-3}}\\approx0.0472\\ \\mathrm{m/s}\\approx2.83\\ \\mathrm{m/min}' }
      ],
      result: '$p_1\\approx5.51\\ \\mathrm{MPa}$，不溢流；$v\\approx0.0472\\ \\mathrm{m/s}\\ (2.83\\ \\mathrm{m/min})$。',
      tip: '这题只写压力会丢分：必须写出“与额定压力比较 → 判断溢流 → 再给速度”三步。若 $p_1>6.3$ 则溢流，进缸流量取泵流量减去溢流量，速度要重算。',
      source: 'textbook', from: '教材 P72 · 第 4 章 题4'
    },
    {
      id: 'h4-6',
    key: true, ch: 4, type: 'calc',
      stem: '两缸串联：缸 1 无杆腔 $A_1$、有杆腔 $A_1\'$，缸 2 无杆腔 $A_2$、有杆腔回油接油箱。流量 $q$、负载 $F_1,F_2$。求两缸速度与泵出口压力；若两缸完全相同，结果如何？',
      steps: [
        { title: '速度：流量连续', body: '缸 1 排出的油全部进缸 2。', math: 'v_1=\\frac{q}{A_1},\\quad v_2=\\frac{v_1A_1\'}{A_2}=\\frac{qA_1\'}{A_1A_2}' },
        { title: '压力：从缸 2 倒推', body: '缸 2 回油为 0，中间压力由 $F_2$ 决定。', math: 'p_{\\text{中}}=\\frac{F_2}{A_2}' },
        { title: '缸 1 力平衡', body: '', math: 'pA_1=F_1+p_{\\text{中}}A_1\'\\Rightarrow p=\\frac{F_1+F_2\\cdot A_1\'/A_2}{A_1}' },
        { title: '两缸相同', body: '$A_1=A_1\'=A_2=A$ 时：速度同、推力相加。', math: 'v_1=v_2=\\frac{q}{A},\\qquad p=\\frac{F_1+F_2}{A}' }
      ],
      result: '$v_2=qA_1\'/(A_1A_2)$，$p=(F_1+F_2A_1\'/A_2)/A_1$；两缸相同时 $v=q/A$、$p=(F_1+F_2)/A$。',
      tip: '串联＝速度相同、推力相加；并联正好相反（负载小的先动）。',
      source: 'textbook', from: '教材 P72 · 第 4 章 题5'
    },
    {
      id: 'h4-7',
    key: true, ch: 4, type: 'calc',
      stem: '两缸并联，$A_1=A_2$，$F_1>F_2$，油缸 2 正在运动。求泵压 $p$、$v_1$、$v_2$；缸 2 到终点后又如何？',
      steps: [
        { title: '并联的约束', body: '两缸承受同一个泵压 $p$，谁先动取决于谁需要的压力小。', math: 'p_1^{\\text{需}}=\\frac{F_1}{A_1},\\quad p_2^{\\text{需}}=\\frac{F_2}{A_2}' },
        { title: '比较所需压力', body: '$F_1>F_2$ 且 $A_1=A_2$，所以缸 2 所需压力更小，先动。', math: '\\frac{F_1}{A_1}>\\frac{F_2}{A_2}\\Rightarrow \\text{缸2 先动}' },
        { title: '缸 2 运动时的状态', body: '泵压被缸 2 限定，缸 1 压力不够、不动。', math: 'p=\\frac{F_2}{A_2},\\quad v_2=\\frac{q}{A_2},\\quad v_1=0' },
        { title: '缸 2 到终点后', body: '缸 2 撞死，泵压继续升高到 $F_1/A_1$，缸 1 才开始动，流量全给缸 1。', math: 'p=\\frac{F_1}{A_1},\\quad v_1=\\frac{q}{A_1}' }
      ],
      result: '缸 2 运动时：$p=F_2/A_2$，$v_2=q/A_2$，$v_1=0$；缸 2 到终点后 $p$ 升到 $F_1/A_1$，$v_1=q/A_1$。',
      tip: '并联油缸“负载小的先动、另一个不动”，这是全章最常考的结论；别忘了终点之后的第二问。',
      source: 'textbook', from: '教材 P72 · 第 4 章 题6'
    }
  ];
})();
