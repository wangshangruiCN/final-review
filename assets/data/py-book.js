/* Python程序设计 · 章节与题库组装
   顺序：python.js（书与练习台骨架）→ py-questions.js（作业1 的 16 题）→ 本文件。
   把题目按章挂到书上，并把题库里没有的章节保持为空，避免出现空卡。 */
(function () {
  var BOOK = window.PYTHON_BOOK;
  if (!BOOK) return;

  // 按教材目录（第 1、2 章）分章，章内再分小节
  var CH = [
    {
      id: 'c1',
      no: 1,
      title: '第 1 章 · 自动化运维与 Python',
      desc: '1.1 运维概述、1.2 初识 Python、1.3 环境搭建、1.4 开发工具、1.5 基础语法、1.6 实战、1.7 pip',
      sections: []
    },
    {
      id: 'c2',
      no: 2,
      title: '第 2 章 · 基础运维技能',
      desc: '2.1 文本处理、2.2 系统信息监控、2.3 文件系统监控、2.4 外部命令、2.5 日志、2.6 FTP、2.7 邮件、2.8 微信',
      sections: []
    }
  ];

  var SEC = (window.PY_SECTIONS && window.PY_SECTIONS.list) || [];
  var qs = (window.PY_QUESTIONS || []).concat(window.PY_QUESTIONS_EXTRA || []);

  // 题目按小节归位（再回落到章）
  qs.forEach(function (q) {
    var sid = window.PY_SECTIONS ? window.PY_SECTIONS.secOfQuestion(q) : '1.5';
    var si = null;
    SEC.forEach(function (x) { if (x.id === sid) si = x; });
    if (!si) si = SEC[0];
    q.sec = sid;
    var ch = CH[Math.max(0, (si ? si.ch : 1) - 1)];
    ch.questions = ch.questions || [];
    ch.questions.push(q);
  });

  // 小节挂上统计（题、代码知识、程序题）
  var drills = (window.PY_LAB && window.PY_LAB.exercises) || [];
  var progs = (window.PY_LAB && window.PY_LAB.programs) || [];
  SEC.forEach(function (sec) {
    var ch = CH[sec.ch - 1];
    if (!ch) return;
    var qn = (ch.questions || []).filter(function (q) { return q.sec === sec.id; }).length;
    var dn = drills.filter(function (d) {
      return window.PY_SECTIONS.drillSec(d.id) === sec.id;
    }).length;
    var pn = progs.filter(function (g) {
      return window.PY_SECTIONS.progSec(g.id) === sec.id;
    }).length;
    ch.sections.push({ id: sec.id, no: sec.no, title: sec.title, note: sec.note, q: qn, d: dn, p: pn });
  });

  BOOK.chapters = CH;
  BOOK.sections = SEC;
  if (window.PY_NOTES) BOOK.chapterNotes = window.PY_NOTES;

  /* 从作业里再补两道练习：作业2（while 累加 1..100）、作业5 的邮件标题拼接（不联网，只拼字符串） */
  var LAB = window.PY_LAB;
  if (LAB && LAB.programs && window.PY_PROGRAMS_EXTRA) {
    LAB.programs = LAB.programs.concat(window.PY_PROGRAMS_EXTRA);
  }
  if (LAB && LAB.exercises) {
    LAB.exercises.push({
      id: 'p10',
      title: 'while 求 1 到 100 的和',
      level: '进阶 · 循环',
      goal: '用 while 循环求 1+2+…+100 的和，只输出最后结果 5050。',
      hints: [
        '准备两个变量：累加和 total、计数 n。',
        '循环条件写 while n <= 100:，循环体里先累加再让 n 加 1。',
        'print(total) 放在循环外面，只输出一次。'
      ],
      lines: [
        { code: 'total = 0', note: '累加器要先归零，不初始化直接 += 会报 NameError。' },
        { code: 'n = 1', note: '计数从 1 开始，对应要加到 100。' },
        { code: 'while n <= 100:', note: '条件为真的范围是 1..100，所以用 <=；写 <100 会少加一次。' },
        { code: '    total = total + n', note: '把当前 n 加进累加器；也可以写 total += n。' },
        { code: '    n = n + 1', note: '计数必须往前走，漏了这句就是死循环。' },
        { code: 'print(total)', note: 'print 放在循环外（缩进回到最左），只输出最终和 5050。' }
      ],
      expect: ['5050']
    });

    LAB.exercises.push({
      id: 'p11',
      title: '字符串方法：把日志格式化一下',
      level: '进阶 · 字符串',
      goal: '把 s = "cpu=90;mem=72" 拆成两段，输出 CPU 使用率 90% 与内存使用率 72%（用 f-string）。',
      hints: [
        '先用 s.split(";") 拿到两段，再用每段的 split("=") 拿到名字和数值。',
        'f-string 里变量要放进花括号：f"CPU 使用率 {v}%"。',
        'int("90") 可以转成整数 90。'
      ],
      lines: [
        { code: 's = "cpu=90;mem=72"', note: '原始字符串，用分号隔开两条指标。' },
        { code: 'parts = s.split(";")', note: 'split(";") 按分号切成列表，得到 ["cpu=90", "mem=72"]。' },
        { code: 'cpu = int(parts[0].split("=")[1])', note: '先切 "=" 取下标 1 的数值部分，再用 int() 转成整数。' },
        { code: 'mem = int(parts[1].split("=")[1])', note: '同上，取第二段的数值。' },
        { code: 'print(f"CPU 使用率 {cpu}%")', note: 'f-string 引号前要有 f，变量放花括号里才会被求值。' },
        { code: 'print(f"内存使用率 {mem}%")', note: '百分号直接写在字符串里即可。' }
      ],
      expect: ['CPU 使用率 90%', '内存使用率 72%']
    });
  }
})();
