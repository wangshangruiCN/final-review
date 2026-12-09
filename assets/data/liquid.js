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
  var srcText = srcParts.join(' 与 ') || '课件与大纲';

  var book = {
    id: 'liquid',
    title: '液气压传动与控制',
    code: 'B09039025',
    term: '2026 秋',
    source: srcText,
    noticeText:
      '带「自编」标记的题是我按老师课件补的，不是原卷；原卷真题另有「原卷真题」入口，两者不会混在一起。',
    chapters: chapters,
    chapterNotes: window.LIQUID_NOTES || {}
  };

  window.SUBJECTS = window.SUBJECTS || [];
  window.SUBJECTS.push(book);
})();
