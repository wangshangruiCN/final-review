/* 液气压传动与控制 · 书对象
   题目来源：1) 半期考试卷（window.LIQUID_EXAM，source=exam）
             2) 按课件自编的练习（window.LIQUID_DRILL，source=self，题干带「自编」标记）
   知识点：window.LIQUID_NOTES（由 tools/build-liquid.py 从 bank/*.json 生成） */
(function () {
  var TITLES = [
    '第 1 章 · 绪论',
    '第 2 章 · 液压流体力学基础',
    '第 3 章 · 液压泵',
    '第 4 章 · 液压系统执行元件',
    '第 5 章 · 液压控制阀',
    '第 6 章 · 液压辅件',
    '第 7 章 · 液压基本回路',
    '第 8 章 · 典型液压控制回路'
  ];

  var chapters = TITLES.map(function (title, i) {
    return { id: 'c' + (i + 1), no: i + 1, title: title, questions: [] };
  });

  function place(q) {
    var idx = Math.max(1, Math.min(TITLES.length, parseInt(q.ch, 10) || 1)) - 1;
    chapters[idx].questions.push(q);
  }

  (window.LIQUID_EXAM || []).forEach(place);
  (window.LIQUID_DRILL || []).forEach(place);
  (window.LIQUID_CH4 || []).forEach(place);

  chapters.forEach(function (ch) {
    ch.questions.sort(function (a, b) {
      return String(a.id).localeCompare(String(b.id));
    });
  });

  var exams = (window.LIQUID_EXAM || []).length;
  var drills = (window.LIQUID_DRILL || []).length;
  var srcParts = [];
  if (exams) srcParts.push('2025.10.20 半期考试卷（' + exams + ' 题）');
  if (drills) srcParts.push('按课件自编的练习（' + drills + ' 题）');
  var ch4 = (window.LIQUID_CH4 || []).length;
  if (ch4) srcParts.push('教材第 4 章章末（' + ch4 + ' 题）');
  var srcText = srcParts.join(' 与 ') || '课件与大纲';

  var book = {
    id: 'liquid',
  formulas: 'liquid',
    title: '液气压传动与控制',
    code: 'B09039025',
    term: '2026 秋',
    source: srcText,
    exam: '闭卷笔试：填空、判断、选择、简答、分析（回路图与计算）都会考；半期卷 35 题为原卷，另按课件补了 40 道练习。',
    noticeText:
      '带「自编」标记的题是我按老师课件补的，不是原卷；原卷真题另有「原卷真题」入口，两者不会混在一起。',
    videos: {
      1: [
        { b: 'BV1v68X6DEhw', p: 1, t: '课时1 绪论', up: '小绩同学学机械', d: '21:26', note: '组成、工作原理、优缺点一次讲完' },
        { b: 'BV1424y1v7ea', p: 2, t: '1.2 液压传动工作原理', up: '绩满满', d: '4:59', note: '5 分钟速讲，适合最后过一遍' }
      ],
      2: [
        { b: 'BV1v68X6DEhw', p: 2, t: '课时2 流体力学基础', up: '小绩同学学机械', d: '49:15', note: '黏性、静压、三大方程、雷诺、压力损失' },
        { b: 'BV1424y1v7ea', p: 10, t: '2.6 理想流体的伯努利方程', up: '绩满满', d: '4:04', note: '最容易考又最容易套错的一条' }
      ],
      3: [
        { b: 'BV1v68X6DEhw', p: 3, t: '课时3 能源装置及配件', up: '小绩同学学机械', d: '42:29', note: '泵的参数、齿轮泵/叶片泵/柱塞泵' },
        { b: 'BV1424y1v7ea', p: 16, t: '3.1 液压泵（上）', up: '绩满满', d: '5:00', note: '先把 q、η 那组公式看熟' }
      ],
      4: [
        { b: 'BV1v68X6DEhw', p: 4, t: '课时4 执行元件', up: '小绩同学学机械', d: '42:55', note: '缸的类型、差动连接、马达参数' }
      ],
      5: [
        { b: 'BV1v68X6DEhw', p: 5, t: '课时5 控制元件', up: '小绩同学学机械', d: '1:07:54', note: '压力阀、流量阀、方向阀一次串完，本章最该看' }
      ],
      6: [
        { b: 'BV1v68X6DEhw', p: 5, t: '课时5 控制元件（方向阀部分）', up: '小绩同学学机械', d: '1:07:54', note: '从「方向控制阀」那一段开始看即可' }
      ],
      7: [
        { b: 'BV1v68X6DEhw', p: 6, t: '课时6 液压基本回路', up: '小绩同学学机械', d: '12:13', note: '调速、快速、换向、速度换接' }
      ],
      8: [
        { b: 'BV1j8C6YoEag', p: 1, t: '7 典型液压系统', up: '星星之火0205', d: '16:59', note: 'YT4543 这类典型系统串讲，配本章的图一起看' }
      ]
    },
    chapters: chapters,
    chapterNotes: window.LIQUID_NOTES || {}
  };

  window.SUBJECTS = window.SUBJECTS || [];
  window.SUBJECTS.push(book);
})();
