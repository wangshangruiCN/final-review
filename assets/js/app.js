/* ============================================================
   期末复习 · 应用
   纯静态、无依赖：哈希路由 + 三个视图（书架 / 科目书页 / 纸面刷题）
   数据全部来自 assets/data/subjects.js，改数据不用改页面。
   ============================================================ */
(function () {
  'use strict';

  var BOOKS = (window.SUBJECTS || []).slice();

  var elView = document.getElementById('view');
  var elTrail = document.getElementById('trail');
  var elMeta = document.getElementById('navMeta');
  var elNav = document.getElementById('nav');
  var elBack = document.getElementById('navBack');
  var elWrong = document.getElementById('navWrong');
  var elWrongN = document.getElementById('navWrongN');

  var currentBookId = null;

  var cleanups = [];
  var state = { index: Object.create(null), answers: Object.create(null) };

  /* ---------- 进度（答题 + 当前位置）---------- */
  var PROG_KEY = 'final-review:progress:v1';

  function progSnapshot() {
    return { answers: state.answers, index: state.index };
  }

  function saveProg() {
    try {
      localStorage.setItem(PROG_KEY, JSON.stringify(progSnapshot()));
    } catch (e) {
      /* 隐私模式等场景静默失败 */
    }
  }

  function restoreProg() {
    var raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(PROG_KEY) || 'null');
    } catch (e) {
      raw = null;
    }
    if (!raw) return;
    var a = raw.answers || {};
    Object.keys(a).forEach(function (id) {
      var v = a[id] || {};
      state.answers[id] = {
        sel: Array.isArray(v.sel) ? v.sel : [],
        checked: !!v.checked,
        shown: !!v.shown
      };
    });
    var idx = raw.index || {};
    Object.keys(idx).forEach(function (k) {
      var n = parseInt(idx[k], 10);
      if (!isNaN(n)) state.index[k] = n;
    });
  }

  /* ---------- 错题本 ---------- */
  var WRONG_KEY = 'final-review:wrong:v1';
  var wrongCache = null;

  function wrongBook() {
    if (!wrongCache) {
      try {
        wrongCache = JSON.parse(localStorage.getItem(WRONG_KEY) || '{}') || {};
      } catch (e) {
        wrongCache = {};
      }
    }
    return wrongCache;
  }

  function wrongIds(bookId) {
    var map = wrongBook();
    if (!map[bookId]) map[bookId] = [];
    return map[bookId];
  }

  function wrongHas(bookId, qid) {
    return wrongIds(bookId).indexOf(qid) >= 0;
  }

  function wrongAdd(bookId, qid) {
    var ids = wrongIds(bookId);
    if (ids.indexOf(qid) < 0) {
      ids.push(qid);
      wrongSave();
    }
  }

  function wrongDrop(bookId, qid) {
    var ids = wrongIds(bookId);
    var at = ids.indexOf(qid);
    if (at >= 0) {
      ids.splice(at, 1);
      wrongSave();
    }
  }

  function wrongSave() {
    try {
      localStorage.setItem(WRONG_KEY, JSON.stringify(wrongBook()));
    } catch (e) {
      /* 无痕模式下写不进去，忽略 */
    }
    syncNavWrong();
  }

  function syncNavWrong() {
    if (!elWrong) return;
    if (!currentBookId) {
      elWrong.hidden = true;
      return;
    }
    var n = wrongIds(currentBookId).length;
    elWrong.hidden = false;
    elWrong.href = '#/wrong/' + encodeURIComponent(currentBookId);
    elWrong.classList.toggle('is-empty', n === 0);
    if (elWrongN) elWrongN.textContent = n ? String(n) : '';
  }

  /* 题目在错题本里的按钮 */
  function wrongButton(book, q) {
    var inBook = wrongHas(book.id, q.id);
    if (inBook) {
      return '<button class="todo-btn" type="button" data-wrong="drop" data-qid="' + esc(q.id) + '">移出错题本</button>';
    }
    return '<button class="todo-btn" type="button" data-wrong="add" data-qid="' + esc(q.id) + '">加入错题本</button>';
  }

  var TYPE_LABEL = { single: '单选题', multi: '多选题', judge: '判断题', fill: '填空题', short: '简答题', calc: '计算题', design: '设计题', project: '工程题' };

  var TYPE_SHORT = { fill: '填空', judge: '判断', single: '单选', multi: '多选', short: '简答', calc: '计算', design: '设计', project: '工程' };
  /* 分析题排在前面：它才是考试里的大分项 */
  var TYPE_ORDER = ['project', 'calc', 'design', 'single', 'multi', 'judge', 'fill', 'short'];
  var TYPE_KEY = { calc: true, design: true };

  /* 章节下面的题型入口：只列实际存在的题型 */
  function typeChips(baseHref, list, extra) {
    var counts = {};
    list.forEach(function (q) {
      counts[q.type] = (counts[q.type] || 0) + 1;
    });
    var html = TYPE_ORDER.filter(function (t) {
      return counts[t];
    }).map(function (t) {
      return (
        '<a class="chip-link' + (TYPE_KEY[t] ? ' chip-link--key' : '') + '" href="' + baseHref + '/' + t + '">' +
        (TYPE_SHORT[t] || TYPE_LABEL[t] || t) +
        ' <span>' + counts[t] + '</span></a>'
      );
    }).join('');
    if (extra) html += extra;
    return html ? '<div class="chips">' + html + '</div>' : '';
  }

  function progChipHTML(book, ch) {
    if (!book.lab || !window.PY_LAB) return '';
    var no = +ch.no;
    var n = (window.PY_LAB.programs || []).filter(function (p) {
      return +p.ch === no;
    }).length;
    if (!n) return '';
    var label = no === 4 ? '综合题' : '程序设计';
    return '<a class="chip-link chip-link--key" href="#/lab/' + esc(book.id) + '/progs/' + no + '">' +
      label + ' <span>' + n + '</span></a>';
  }

  /* ---------- 工具 ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- 公式：$…$ 行内，$$…$$ 独占一行 ---------- */
  var MATH_RE = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\[[\s\S]+?\\\]|\\\([^)\n]+?\\\))/g;

  function tex(src, display) {
    var k = window.katex;
    if (!k || typeof k.renderToString !== 'function') return '<code>' + esc(src) + '</code>';
    try {
      return k.renderToString(src, { displayMode: !!display, throwOnError: false, strict: false });
    } catch (err) {
      return '<code class="math-bad">' + esc(src) + '</code>';
    }
  }

  // 行内公式里只要有分式/组合数/叠排，就提升为 displaystyle，
  // 否则 KaTeX 按 textstyle 排版，分子分母会缩成小号，看起来像“没显示全”
  var DISPLAY_HINT = /\\dfrac|\\cfrac|\\frac\s*\{|\\binom\s*\{|\\substack/;

  // 公式块比容器宽时打标记：右侧加渐隐，提示还能横向滑
  function markWideMath(root) {
    var nodes = (root || document).querySelectorAll('.math--block');
    Array.prototype.forEach.call(nodes, function (el) {
      el.classList.remove('is-scroll');
      el.style.fontSize = '';
      var inner = el.querySelector('.katex');
      var need = inner ? inner.getBoundingClientRect().width : el.scrollWidth;
      var avail = el.clientWidth;
      if (need <= avail + 2) {
        el.removeAttribute('title');
        return;
      }
      var ratio = avail / need;
      if (ratio >= 0.72) {
        // 只差一点：等比缩到装得下，读起来最省事
        el.style.fontSize = Math.floor(ratio * 100) + '%';
      } else {
        el.classList.add('is-scroll');
        el.setAttribute('title', '可左右滑动');
      }
    });
  }

  function scheduleMarkWideMath() {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        markWideMath(document);
      });
    });
  }

  function stripMathDelims(v) {
    var s = String(v == null ? '' : v).trim();
    if (s.slice(0, 2) === '$$' && s.slice(-2) === '$$') return s.slice(2, -2).trim();
    if (s.slice(0, 2) === '\\[' && s.slice(-2) === '\\]') return s.slice(2, -2).trim();
    if (s.slice(0, 2) === '\\(' && s.slice(-2) === '\\)') return s.slice(2, -2).trim();
    if (s.charAt(0) === '$' && s.slice(-1) === '$') return s.slice(1, -1).trim();
    return s;
  }

  function mathHTML(src, display) {
    var raw = String(src == null ? '' : src);
    // 只要含 $ 就交给 rich()：它能按 $…$ 成对切分，落单的 $ 会当普通字符转义，
    // 绝不会把整段源码丢给 KaTeX（那会被染红显示成「乱码」）。
    if (raw.indexOf('$') >= 0) return rich(raw);
    var body = stripMathDelims(raw);
    if (!display && DISPLAY_HINT.test(body)) body = '\\displaystyle ' + body;
    return '<span class="math' + (display ? ' math--block' : '') + '">' + tex(body, display) + '</span>';
  }

  // 兜底：整段是 LaTeX 命令却没有 $ 定界（历史数据写漏），照公式渲染，别把 \dfrac 当正文显示
  var LATEX_CMD_RE = /\\(dfrac|frac|sqrt|left|right|mathrm|text|times|cdot|approx|pm|circ|zeta|omega|nu|alpha|beta|theta|pi|Delta|sigma|varepsilon|infty|rightarrow|to)/;

  // 先把公式段切出来再分别处理：文本段转义、公式段交给 KaTeX，
  // 这样 LaTeX 里的 & < > 不会被 HTML 转义破坏。
  function inlineCode(t) {
    return t.replace(/`([^`]+)`/g, '<code class="icode">$1</code>');
  }

  function looksLikeCode(t) {
    var s = String(t || '');
    if (!s) return false;
    if (s.indexOf('$') >= 0 || s.indexOf('\\') >= 0) return false;
    return /#define|#include|\b(if|for|while|return)\b|;\s*$|%/.test(s) || /^[A-Za-z_]\w*\s*\(/.test(s.trim());
  }

  function bold(v) {
    return v.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  }

  function rich(v) {
    var s = String(v == null ? '' : v);
    if (s.indexOf('$') < 0 && s.indexOf('\\(') < 0 && s.indexOf('\\[') < 0) return bold(inlineCode(esc(s)));
    return s
      .split(MATH_RE)
      .map(function (part) {
        if (!part) return '';
        if (part.slice(0, 2) === '$$' && part.slice(-2) === '$$') return mathHTML(part.slice(2, -2), true);
        if (part.slice(0, 2) === '\\[') return mathHTML(part.slice(2, -2), true);
        if (part.slice(0, 2) === '\\(') return mathHTML(part.slice(2, -2), false);
        if (part.charAt(0) === '$' && part.slice(-1) === '$') return mathHTML(part.slice(1, -1), false);
        if (LATEX_CMD_RE.test(part)) return mathHTML(part.trim(), part.trim().length > 48);
        return bold(inlineCode(esc(part)));
      })
      .join('');
  }

  function getBook(id) {
    for (var i = 0; i < BOOKS.length; i++) {
      if (BOOKS[i].id === id) return BOOKS[i];
    }
    return null;
  }

  function withChapter(q, title) {
    var copy = {};
    for (var k in q) {
      if (Object.prototype.hasOwnProperty.call(q, k)) copy[k] = q[k];
    }
    copy.chapterTitle = title;
    return copy;
  }

  function chapterQuestions(ch) {
    return (ch.questions || []).map(function (q) {
      return withChapter(q, ch.title);
    });
  }

  function allQuestions(book) {
    var out = [];
    (book.chapters || []).forEach(function (ch) {
      out = out.concat(chapterQuestions(ch));
    });
    return out;
  }

  /* ---------- 学习通作业（单独归类） ---------- */
  function xtUnits(bookId) {
    var d = (window.XT_HOMEWORK || {})[bookId];
    return (d && d.units) || [];
  }

  function xtFlat(bookId) {
    var out = [];
    xtUnits(bookId).forEach(function (u) {
      (u.questions || []).forEach(function (q) {
        out.push(withChapter(q, u.name));
      });
    });
    return out;
  }

  function findChapter(book, id) {
    var hit = null;
    (book.chapters || []).forEach(function (ch) {
      if (ch.id === id) hit = ch;
    });
    return hit;
  }

  function answerOf(qid) {
    if (!state.answers[qid]) state.answers[qid] = { sel: [], checked: false, shown: false };
    return state.answers[qid];
  }

  function answerLabel(q, key) {
    if (q.type !== 'judge') return key;
    if (key === 'T') return '正确';
    if (key === 'F') return '错误';
    var hit = (q.options || []).filter(function (o) { return o.key === key; })[0];
    return hit ? hit.text : key;
  }

  function isRight(q, ans) {
    var a = ans.sel.slice().sort().join(',');
    var b = [].concat(q.answer || []).slice().sort().join(',');
    return a === b;
  }

  /* ---------- 导航栏 ---------- */
  function trailHTML(items) {
    return items
      .map(function (it, i) {
        var node = it.href
          ? '<a href="' + esc(it.href) + '">' + esc(it.label) + '</a>'
          : '<span class="here" aria-current="page">' + esc(it.label) + '</span>';
        return (i ? '<span class="sep" aria-hidden="true">/</span>' : '') + node;
      })
      .join('');
  }

  function onScroll() {
    elNav.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  /* ---------- 书架 ---------- */
  function shelfView() {
    var dims = BOOKS.length === 1
      ? [[150, 452]]
      : [
          [92, 352],
          [86, 330],
          [96, 366],
          [88, 340]
        ];

    var books = BOOKS.map(function (b, i) {
      var d = dims[i % dims.length];
      return (
        '<a class="book book--' + ['a', 'b', 'c'][i % 3] + '" href="#/book/' + esc(b.id) + '"' +
        ' style="--i:' + i + ';--w:' + d[0] + 'px;--h:' + d[1] + 'px" aria-label="' + esc(b.title) + '">' +
        '<span class="book__title">' + esc(String(b.title).replace(/\s*·\s*/g, '·')) + '</span>' +
        '<span class="book__code">' + esc(b.code || '') + '</span>' +
        '</a>'
      );
    }).join('');

    var term = BOOKS.length ? BOOKS[0].term || '' : '';

    return {
      title: '期末复习 · 书架',
      trail: [{ label: '书架' }],
      meta: '',
      html:
        '<section class="stage' + (BOOKS.length === 1 ? ' stage--single' : '') + '">' +
        '<div>' +
        '<p class="eyebrow">' + esc(term ? term + ' · 期末复习' : '期末复习') + '</p>' +
        '<h1 class="display">书架</h1>' +
        '</div>' +
        '<div class="shelf">' +
        '<div class="shelf__row">' + books + '</div>' +
        '<div class="shelf__rail" aria-hidden="true"></div>' +
        '<p class="shelf__foot">共 ' + BOOKS.length + ' 门科目</p>' +
        '</div>' +
        '</section>'
    };
  }

  /* ---------- 科目书页 ---------- */
  function labView(bookId, exId, chArg) {
    var book = getBook(bookId);
    if (!book) return shelfView();
    if (!window.pyLab || !book.lab) return bookView(book.id);
    return {
      title: '代码练习台 · ' + book.title + (/^pg/.test(exId || '') ? ' · 程序设计题' : ''),
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: '代码练习台' }
      ],
      meta: exId === 'progs' ? '程序设计题' : (/^pg/.test(exId || '') ? '程序题' : '代码知识'),
      html: window.pyLab.view(book, exId, chArg),
      mount: function () {
        window.pyLab.mount(book, exId, chArg);
      }
    };
  }



  function simIndexView() {
    var book = getBook('embedded');
    var all = window.EMBED_SIM || {};
    var alias = { p7: 1 };
    var ids = Object.keys(all).filter(function (k) { return !alias[k]; });
    if (!ids.length) return shelfView();
    currentBookId = book.id;

    var rows = ids.map(function (id, i) {
      var cfg = all[id];
      return (
        '<a class="entry" href="#/sim/' + esc(id) + '">' +
          '<span class="entry__num">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
          '<span class="entry__body">' +
            '<span class="entry__title">' + esc(cfg.title) + '</span>' +
            '<span class="entry__meta">' + esc(String(cfg.subtitle || '').replace(/<[^>]+>/g, '')) + '</span>' +
          '</span>' +
          '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>'
      );
    }).join('');

    return {
      title: '仿真实验 · 微控制器嵌入式系统',
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: '仿真实验' }
      ],
      meta: ids.length + ' 个实验',
      html:
        '<section class="page">' +
          '<header class="doc-head">' +
            '<div class="doc-head__eyebrow">' + esc(book.code || '') + (book.term ? ' · ' + esc(book.term) : '') + '</div>' +
            '<h1 class="doc-head__title">仿真实验</h1>' +
            '<p class="doc-head__lede">改代码、点运行，看板子和串口。</p>' +
          '</header>' +
          '<div class="entries">' + rows + '</div>' +
        '</section>'
    };
  }

  function simView(qid) {
    var book = getBook('embedded');
    var cfg = (window.EMBED_SIM || {})[qid];
    if (!book || !cfg || !window.McuSimUI) return shelfView();
    currentBookId = book.id;
    var q = null;
    allQuestions(book).forEach(function (x) { if (x.id === qid) q = x; });

    return {
      title: '仿真 · ' + (cfg.title || '嵌入式'),
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: '仿真实验' }
      ],
      meta: '仿真 · AHL-MCU6',
      html: '<section class="page page--sim"><div data-sim-host></div></section>',
      mount: function () {
        var host = document.querySelector('[data-sim-host]');
        if (!host) return;
        window.McuSimUI.mount(host, cfg);
        if (q) document.title = cfg.title + ' · 仿真';
      }
    };
  }

  function secRows(book, ch) {
    return '<div class="secrows">' + ch.sections.map(function (sec) {
      var bits = [];
      if (sec.q) bits.push(sec.q + ' 题');
      if (sec.d) bits.push(sec.d + ' 段代码');
      if (sec.p) bits.push(sec.p + ' 程序');
      return '<a class="secrow" href="#/section/' + esc(book.id) + '/' + esc(sec.id) + '">' +
        '<span class="secrow__no">' + esc(sec.no) + '</span>' +
        '<span class="secrow__body">' +
        '<span class="secrow__title">' + esc(sec.title) + '</span>' +
        '<span class="secrow__meta">' + (bits.length ? bits.join(' · ') : '暂无练习') + '</span>' +
        '</span>' +
        '<span class="secrow__arrow" aria-hidden="true">→</span></a>';
    }).join('') + '</div>';
  }

  function sectionView(bookId, sid) {
    var book = getBook(bookId);
    var S = window.PY_SECTIONS;
    if (!book || !S) return bookView(bookId);
    var sec = S.byId(sid);
    if (!sec) return bookView(bookId);

    var drills = ((window.PY_LAB && window.PY_LAB.exercises) || []).filter(function (d) {
      return S.drillSec(d.id) === sid;
    });
    var progs = ((window.PY_LAB && window.PY_LAB.programs) || []).filter(function (g) {
      return S.progSec(g.id) === sid;
    });
    var qs = allQuestions(book).filter(function (q) { return q.sec === sid; });

    var drillRows = drills.map(function (d) {
      return '<a class="entry" href="#/lab/' + esc(book.id) + '/' + esc(d.id) + '">' +
        '<span class="entry__num">知识</span>' +
        '<span class="entry__body"><span class="entry__title">' + esc(d.title) + '</span>' +
        '<span class="entry__meta">' + (d.lines ? d.lines.length + ' 行代码 · 逐行注解' : '') + '</span></span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span></a>';
    }).join('');

    var progRows = progs.map(function (g) {
      return '<a class="entry entry--key" href="#/lab/' + esc(book.id) + '/' + esc(g.id) + '">' +
        '<span class="entry__num">程序</span>' +
        '<span class="entry__body"><span class="entry__title">' + esc(g.title) + '</span>' +
            '<span class="entry__meta">自己写 · 自动判对错</span></span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span></a>';
    }).join('');

    var qRows = qs.map(function (q) {
      var chObj = (book.chapters || []).filter(function (c) {
        return (c.questions || []).indexOf(q) >= 0;
      })[0];
      var idx = chObj ? (chObj.questions || []).indexOf(q) : 0;
      var href = '#/practice/' + esc(book.id) + '/' + esc(chObj ? chObj.id : 'all') + '?i=' + idx;
      return '<a class="entry" href="' + href + '">' +
        '<span class="entry__num">' + esc((TYPE_LABEL[q.type] || '题').slice(0, 3)) + '</span>' +
        '<span class="entry__body"><span class="entry__title">' +
          esc(String(q.stem || '').replace(/\$[^$]*\$/g, '').replace(/\s+/g, ' ').slice(0, 56)) + '</span>' +
        '<span class="entry__meta">' + esc(TYPE_LABEL[q.type] || '题目') + '</span></span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span></a>';
    }).join('');

    var metaBits = [];
    if (qs.length) metaBits.push(qs.length + ' 题');
    if (drills.length) metaBits.push(drills.length + ' 段代码');
    if (progs.length) metaBits.push(progs.length + ' 程序');

    return {
      title: sec.no + ' ' + sec.title + ' · ' + book.title,
      trail: [{ label: '书架', href: '#/' }, { label: book.title, href: '#/book/' + book.id },
        { label: sec.no + ' ' + sec.title }],
      meta: metaBits.join(' · ') || '暂无练习',
      html:
        '<section class="page">' +
        '<header class="head">' +
        '<p class="eyebrow">' + esc(book.title) + ' · 第 ' + sec.ch + ' 章 ' + esc(sec.no) + '</p>' +
        '<h1 class="display">' + esc(sec.title) + '</h1>' +
        '<p class="lede">' + esc(sec.note || '') + '</p>' +
        '<p class="source">按教材《' + esc(book.textbook || book.title) + '》' + esc(sec.no) + ' 整理</p>' +
        '</header>' +
        (drillRows ? '<div class="group"><p class="group__label">代码知识</p><div class="entries">' + drillRows + '</div></div>' : '') +
        (qRows ? '<div class="group"><p class="group__label">这一节的题</p><div class="entries">' + qRows + '</div></div>' : '') +
        (progRows ? '<div class="group"><p class="group__label">程序设计题</p><div class="entries">' + progRows + '</div></div>' : '') +
        (!drillRows && !qRows && !progRows
            ? '<p class="topic__empty">这一节暂无内容。</p>'
          : '') +
        '</section>'
    };
  }

  function simIndexEntry(book) {
    if (book.id !== 'embedded' || !window.EMBED_SIM) return '';
    var n = Object.keys(window.EMBED_SIM).length;
    if (!n) return '';
    return (
      '<a class="entry entry--key" href="#/sim">' +
        '<span class="entry__num">仿真</span>' +
        '<span class="entry__body">' +
          '<span class="entry__title">仿真实验</span>' +
            '<span class="entry__meta">' + n + ' 个实验</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
      '</a>'
    );
  }

  /* ---------- 嵌入式：真題 / 分模块 ---------- */
  function exData() { return window.EMBED_EXAM || null; }

  function projList(book) {
    return allQuestions(book).filter(function (q) { return q.type === 'project'; });
  }

  function projHref(book, id) {
    var list = projList(book);
    var idx = -1;
    list.forEach(function (q, i) { if (q.id === id) idx = i; });
    return '#/practice/' + book.id + '/all/project?i=' + (idx < 0 ? 0 : idx);
  }

  function typeHref(book, id, type) {
    var list = allQuestions(book).filter(function (q) { return q.type === type; });
    var idx = -1;
    list.forEach(function (q, i) { if (q.id === id) idx = i; });
    return '#/practice/' + book.id + '/all/' + type + '?i=' + (idx < 0 ? 0 : idx);
  }

  function exEntry(book) {
    var d = exData();
    if (book.id !== 'embedded' || !d) return '';
    var n = (d.realDesign || []).length;
    return (
      '<a class="entry entry--key" href="#/exam/' + esc(book.id) + '">' +
        '<span class="entry__num">真題</span>' +
        '<span class="entry__body">' +
          '<span class="entry__title">真題 · 期中测试1</span>' +
          '<span class="entry__meta">' + n + ' 道工程设计（学习通原题）+ 模拟笔试 + 模拟设计</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
      '</a>'
    );
  }

  function textbookEntry(book) {
    var t = window.EMBED_TEXTBOOK;
    if (book.id !== 'embedded' || !t) return '';
    return (
      '<a class="entry" href="#/textbook/' + esc(book.id) + '">' +
        '<span class="entry__num">教材</span>' +
        '<span class="entry__body">' +
          '<span class="entry__title">教材实验问答 · ' + (t.count || 0) + ' 问</span>' +
          '<span class="entry__meta">实验一/二/三 的思考题与实验要求（P91 / P135 / P166）</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
      '</a>'
    );
  }

  /* 学习通作业：每个作业 = 真实工程 + 挖空 main.c（sim 页里填） */
  function hwEntries(book) {
    if (book.id !== 'embedded') return '';
    var list = [
      ['p1', 'GPIO 输出：灯闪烁', 'CH04 工程 · gpio_init / gpio_set 挖空'],
      ['p2', '串口通信：发送字节', 'CH06 工程 · emuart_init / uart_send1 挖空'],
      ['p3', 'SysTick 定时', 'CH07 工程 · systick_init / 中断里累计挖空'],
      ['p4', 'PWM 输出', 'CH07 工程 · pwm_init / pwm_update 挖空'],
      ['p5', 'ADC 采集', 'CH08 工程 · adc_init / adc_ave 挖空'],
      ['p6', 'Flash 存储', 'CH08 工程 · flash_erase / write / read_logic 挖空']
    ];
    return list.map(function (it) {
      var sim = (window.EMBED_SIM || {})[it[0]] || {};
      return (
        '<a class="entry" href="#/sim/' + it[0] + '">' +
          '<span class="entry__num">作业</span>' +
          '<span class="entry__body">' +
            '<span class="entry__title">' + esc(it[1]) + '</span>' +
            '<span class="entry__meta">' + esc(it[2]) + ' · 可对照原工程 main.c</span>' +
          '</span>' +
          '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>'
      );
    }).join('');
  }

  function mockEntry(book) {
    var d = exData();
    if (book.id !== 'embedded' || !d) return '';
    var n = ((window.EMBED_PAPER || d.written) || []).length;
    return (
      '<a class="entry" href="#/practice/' + esc(book.id) + '/all/mock">' +
        '<span class="entry__num">试卷</span>' +
        '<span class="entry__body">' +
          '<span class="entry__title">期中客观卷 · ' + n + ' 题</span>' +
          '<span class="entry__meta">学习通原卷 · 单选 9 / 填空 8 / 简答 2 · 答完看解析</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
      '</a>'
    );
  }

  function designEntry(book) {
    var d = exData();
    if (book.id !== 'embedded' || !d) return '';
    return (
      '<a class="entry" href="#/design/' + esc(book.id) + '">' +
        '<span class="entry__num">模块</span>' +
        '<span class="entry__body">' +
          '<span class="entry__title">按构件练 · 六个构件</span>' +
          '<span class="entry__meta">上机 · 设计 · 模拟</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
      '</a>'
    );
  }

  function writtenCard(w) {
    var body = '';
    if (w.type === 'single') {
      body =
        '<ol class="wq__opts">' +
          (w.options || []).map(function (o, i) {
            return '<li class="wq__opt' + (i === w.answer ? ' is-right' : '') + '">' +
              '<span class="wq__key">' + 'ABCD'[i] + '</span><span>' + rich(o) + '</span></li>';
          }).join('') +
        '</ol>';
    } else if (w.type === 'judge') {
      var okJ = w.answer === 'T' || w.answer === 1 || w.answer === '对';
      body =
        '<ol class="wq__opts">' +
          ['对', '错'].map(function (o, i) {
            var isRight = (i === 0) === okJ;
            return '<li class="wq__opt' + (isRight ? ' is-right' : '') + '">' +
              '<span class="wq__key">' + (i === 0 ? '√' : '×') + '</span><span>' + o + '</span></li>';
          }).join('') +
        '</ol>';
    } else if (w.type === 'fill') {
      body =
        '<ol class="wq__points wq__points--blank">' +
          (w.blanks || []).map(function (t, i) {
            return '<li><b>空' + (i + 1) + '</b> ' + rich(t) + '</li>';
          }).join('') +
        '</ol>';
    }

    var ans;
    if (w.type === 'single') {
      ans = '<p class="wq__line"><b>答案</b> ' + 'ABCD'[w.answer] + '</p>' +
            '<p class="wq__why">' + rich(w.why || '') + '</p>';
    } else if (w.type === 'judge') {
      var ok = (w.answer === 'T' || w.answer === 1 || w.answer === '对');
      ans = '<p class="wq__line"><b>答案</b> ' + (ok ? '对' : '错') + '</p>' +
            '<p class="wq__why">' + rich(w.why || '') + '</p>';
    } else if (w.type === 'fill') {
      ans = '<p class="wq__line"><b>答案</b> ' + (w.blanks || []).join(' ； ') + '</p>' +
            (w.why ? '<p class="wq__why">' + rich(w.why) + '</p>' : '');
    } else {
      ans = '<ol class="wq__points">' + (w.points || []).map(function (t) {
        return '<li>' + rich(t) + '</li>';
      }).join('') + '</ol>';
    }

    var tname = { single: '单选', judge: '判断', fill: '填空', short: '简答' }[w.type] || '简答';
    return (
      '<details class="wq" id="wq-' + esc(w.id) + '">' +
        '<summary class="wq__head">' +
          '<span class="wq__type">' + tname + '</span>' +
          '<span class="wq__q">' + rich(w.q) + '</span>' +
        '</summary>' +
        '<div class="wq__body">' + body + ans + '</div>' +
      '</details>'
    );
  }

  function examView(bookId) {
    var book = getBook(bookId);
    var d = exData();
    if (!book || !d) return shelfView();

    var real = (d.realDesign || []).map(function (r) {
      return (
        '<a class="entry" href="' + projHref(book, r.id) + '">' +
          '<span class="entry__num">真題</span>' +
          '<span class="entry__body">' +
            '<span class="entry__title">' + esc(r.title) + '</span>' +
            '<span class="entry__meta">' + (r.score || 50) + ' 分 · ' + (r.mods || []).join(' + ') + '</span>' +
          '</span>' +
          '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>'
      );
    }).join('');

    var mockEntryHTML =
      '<a class="entry entry--key" href="#/practice/' + esc(book.id) + '/all/mock">' +
        '<span class="entry__num">试卷</span>' +
        '<span class="entry__body">' +
          '<span class="entry__title">期中客观卷 · ' + ((window.EMBED_PAPER || d.written) || []).length + ' 题</span>' +
          '<span class="entry__meta">' + (function () {
            var list = window.EMBED_PAPER || [];
            var c = { single: 0, fill: 0, judge: 0, short: 0 };
            list.forEach(function (w) { if (c[w.type] != null) c[w.type] += 1; });
            return '学习通原卷 · 单选 ' + c.single + ' / 填空 ' + c.fill + ' / 简答 ' + c.short + ' · 逐题作答';
          })() + '</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
      '</a>' +
      '<a class="entry" href="#/design/' + esc(book.id) + '">' +
        '<span class="entry__num">模拟</span>' +
        '<span class="entry__body">' +
          '<span class="entry__title">模拟工程设计 · ' + (d.mockDesign || []).length + ' 题</span>' +
          '<span class="entry__meta">六个构件</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
      '</a>';

    return {
      title: '真題与模拟 · ' + book.title,
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: '真題与模拟' }
      ],
      meta: (d.realDesign || []).length + ' 真题 + ' + ((window.EMBED_PAPER || d.written) || []).length + ' 客观卷',
      html:
        '<section class="page">' +
          '<header class="doc-head">' +
            '<div class="doc-head__eyebrow">' + esc(book.code || '') + ' · 期中</div>' +
            '<h1 class="doc-head__title">真題与模拟</h1>' +
            '<p class="doc-head__lede">' + esc(d.meta.source) + '（' + esc(d.meta.when) + '）：' + esc(d.meta.rules) + '</p>' +
            '<p class="doc-head__note">' + esc(d.meta.scope) + '</p>' +
          '</header>' +
          '<h2 class="exsec__t">真题 · 学习通原卷</h2>' +
          '<div class="chapter">' + real + '</div>' +
          '<h2 class="exsec__t">期中客观卷（学习通原卷）</h2>' +
          '<div class="chapter">' + mockEntryHTML + '</div>' +
        '</section>'
    };
  }

  function textbookView(bookId) {
    var book = getBook(bookId);
    var list = window.EMBED_TEXTBOOK_QS || [];
    var meta = window.EMBED_TEXTBOOK;
    if (!book || !list.length) return bookView(bookId);
    var cards = list.map(function (q) {
      return (
        '<details class="wq">' +
          '<summary class="wq__head">' +
            '<span class="wq__type">' + esc((q.from || '').replace('教材 ', '').split(' · ')[0] || '教材') + '</span>' +
            '<span class="wq__q">' + rich(q.stem) + '</span>' +
          '</summary>' +
          '<div class="wq__body">' +
            '<ol class="wq__points">' + (q.points || []).map(function (t) {
              return '<li>' + rich(t) + '</li>';
            }).join('') + '</ol>' +
            (q.analysis ? '<p class="wq__why">' + rich(q.analysis) + '</p>' : '') +
            '<p class="wq__line">' + esc(q.from || '') + '</p>' +
          '</div>' +
        '</details>'
      );
    }).join('');
    return {
      title: '教材实验问答 · ' + book.title,
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: '教材实验问答' }
      ],
      meta: list.length + ' 问',
      html:
        '<section class="page">' +
          '<header class="doc-head">' +
            '<div class="doc-head__eyebrow">' + esc(book.code || '') + ' · 教材原文</div>' +
            '<h1 class="doc-head__title">教材实验问答</h1>' +
            '<p class="doc-head__lede">' + esc((meta && meta.source) || '') + '</p>' +
            '<p class="doc-head__note">' + esc((meta && meta.note) || '') + '</p>' +
          '</header>' +
          '<div class="wqs">' + cards + '</div>' +
        '</section>'
    };
  }

  function designIndexView(bookId) {
    var book = getBook(bookId);
    var d = exData();
    if (!book || !d) return shelfView();
    var cards = (d.modules || []).map(function (mod) {
      var acts = '';
      if (mod.sim) acts += '<a class="btn btn--sm" href="#/sim/' + esc(mod.sim) + '">上机仿真 →</a>';
      (mod.design || []).forEach(function (qid, i) {
        acts += '<a class="btn btn--sm' + (i === 0 ? ' btn--primary' : '') + '" href="' + projHref(book, qid) + '">设计题 ' + esc(qid) + ' →</a>';
      });
      (mod.written || []).forEach(function (wid) {
        var w = ((window.EMBED_EXAM || {}).written || []).filter(function (x) { return x.id === wid; })[0] || {};
        var t = w.type === 'single' ? 'single' : 'short';
        acts += '<a class="btn btn--sm" href="' + typeHref(book, wid, t) + '">模拟题 ' + esc(wid) + ' →</a>';
      });
      return (
        '<article class="dsg">' +
          '<div class="dsg__head"><span class="dsg__name">' + esc(mod.name) + '</span>' +
            '<span class="dsg__tag">' + (mod.design || []).length + ' 设计 · ' + (mod.written || []).length + ' 模拟笔试题</span></div>' +
          '<p class="dsg__desc">' + esc(mod.desc) + '</p>' +
          '<div class="dsg__acts">' + acts + '</div>' +
        '</article>'
      );
    }).join('');
    return {
      title: '按构件练 · ' + book.title,
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: '按构件练' }
      ],
      meta: (d.modules || []).length + ' 个构件',
      html:
        '<section class="page">' +
          '<header class="doc-head">' +
            '<div class="doc-head__eyebrow">' + esc(book.code || '') + ' · 工程设计的考点</div>' +
            '<h1 class="doc-head__title">按构件练</h1>' +
          '</header>' +
          '<div class="dsg-grid">' + cards + '</div>' +
          '<h2 class="exsec__t">结合考</h2>' +
          '<div class="chapter">' +
            '<a class="entry entry--key" href="#/exam/' + esc(book.id) + '">' +
              '<span class="entry__num">真題</span>' +
              '<span class="entry__body"><span class="entry__title">两道 50 分设计题（ADC+GPIO+SysTick+UART 等组合）</span>' +
              '<span class="entry__meta">学习通 · 期中测试1 原题</span></span>' +
              '<span class="entry__arrow" aria-hidden="true">→</span></a>' +
          '</div>' +
        '</section>'
    };
  }

  function bookView(bookId) {
    var book = getBook(bookId) || BOOKS[0];
    if (!book) return shelfView();

    var total = allQuestions(book).length;
    var calcCount = allQuestions(book).filter(function (q) {
      return q.type === 'calc';
    }).length;
    var designCount = allQuestions(book).filter(function (q) {
      return q.type === 'design';
    }).length;
    var projectCount = allQuestions(book).filter(function (q) { return q.type === 'project'; }).length;
    var designOnly = projectCount > 0;
    var keyCount = calcCount + designCount + projectCount;
    var hasSplits = allQuestions(book).some(function (q) {
      return q.source === 'exam' || q.source === 'self';
    });
    var examN = allQuestions(book).filter(function (q) {
      return q.source === 'exam';
    }).length;
    var selfN = allQuestions(book).filter(function (q) {
      // e900/e901 是「复习要点」里补的两道小题，归到要点页，不算自编练习
      return q.source === 'self' && q.id !== 'e900' && q.id !== 'e901';
    }).length;
    var wrongN = wrongIds(book.id).length;
    currentBookId = book.id;

    var rows = (book.chapters || []).filter(function (ch) {
      return (ch.questions || []).length > 0;
    }).map(function (ch) {
      var href = '#/practice/' + book.id + '/' + ch.id;
      var n = (ch.questions || []).length;
      var pid = 'acc-' + book.id + '-' + ch.id;
      return (
        '<div class="acc">' +
        '<button class="entry acc__head" type="button" data-acc="' + pid + '"' +
        ' aria-expanded="false" aria-controls="' + pid + '">' +
        '<span class="entry__num">' + ('0' + (ch.no || 0)).slice(-2) + '</span>' +
        '<span class="entry__body">' +
        '<span class="entry__title">' + esc(ch.title) + '</span>' +
        '<span class="entry__meta">' + n + ' 题 · 点开选题型</span>' +
        '</span>' +
        '<span class="entry__arrow acc__sign" aria-hidden="true">+</span>' +
        '</button>' +
        '<div class="acc__panel" id="' + pid + '" hidden>' +
        ((ch.sections && ch.sections.length)
          ? secRows(book, ch)
          : typeChips(href, ch.questions || [],
              progChipHTML(book, ch) +
              (book.id === 'embedded' && (ch.questions || []).some(function (q) { return q.type === 'project'; })
                ? '<a class="chip-link chip-link--key" href="#/sim">仿真上机</a>'
                : ''))) +
        '</div>' +
        '</div>'
      );
    }).join('');

    return {
      title: book.title + ' · 期末复习',
      trail: [{ label: '书架', href: '#/' }, { label: book.title }],
      meta: total + ' 题',
      html:
        '<section class="page">' +
        '<header class="book-head">' +
        '<p class="eyebrow">' + esc(book.code || '') + (book.term ? ' · ' + esc(book.term) : '') + '</p>' +
        '<h1 class="display">' + esc(book.title) + '</h1>' +
        (book.desc ? '<p class="lede">' + esc(book.desc) + '</p>' : '') +
        (book.source ? '<p class="source">' + esc(book.source) + '</p>' : '') +
        (book.sample
          ? '<p class="notice">样题，尚未与资料核对。</p>'
          : '') +
        (book.noticeText ? '<p class="notice">' + esc(book.noticeText) + '</p>' : '') +
        (book.notice ? '<p class="notice">' + rich(book.notice) + '</p>' : '') +
        (book.exam ? '<p class="examline"><span>考试</span>' + esc(book.exam) + '</p>' : '') +
        '</header>' +
        '<div class="entries">' +
        (xtUnits(book.id).length
          ? '<div class="chapter">' +
            '<a class="entry entry--key" href="#/xt/' + esc(book.id) + '">' +
            '<span class="entry__num">作业</span>' +
            '<span class="entry__body">' +
            '<span class="entry__title">学习通 · 作业</span>' +
            '<span class="entry__meta">' + xtUnits(book.id).length + ' 份 · ' + xtFlat(book.id).length + ' 题</span>' +
            '</span>' +
            '<span class="entry__arrow" aria-hidden="true">→</span>' +
            '</a></div>'
          : '') +
        (book.lab
          ? '<div class="chapter">' +
            '<a class="entry entry--key" href="#/lab/' + esc(book.id) + '/progs">' +
            '<span class="entry__num">程序</span>' +
            '<span class="entry__body">' +
            '<span class="entry__title">程序设计题</span>' +
            '<span class="entry__meta">' + ((window.PY_LAB && window.PY_LAB.programs) || []).length +
              ' 道 · 自己写，运行后自动判对错</span>' +
            '</span>' +
            '<span class="entry__arrow" aria-hidden="true">→</span>' +
            '</a>' +
            '<a class="entry" href="#/lab/' + esc(book.id) + '">' +
            '<span class="entry__num">知识</span>' +
            '<span class="entry__body">' +
            '<span class="entry__title">代码知识</span>' +
            '<span class="entry__meta">' + ((window.PY_LAB && window.PY_LAB.exercises) || []).length +
              ' 段 · 每行都有注解，可运行看输出</span>' +
            '</span>' +
            '<span class="entry__arrow" aria-hidden="true">→</span>' +
            '</a>' +
            '</div>'
          : '') +
        (book.id === 'liquid' && allQuestions(book).some(function (q) { return q.key; })
          ? '<div class="chapter">' +
            '<a class="entry entry--key" href="#/practice/liquid/key">' +
            '<span class="entry__num">重点</span>' +
            '<span class="entry__body">' +
            '<span class="entry__title">老师划的重点 · 第 4 章 ' +
              allQuestions(book).filter(function (q) { return q.key; }).length + ' 题</span>' +
            '<span class="entry__meta">章末思考与习题：推力/速度、差动连接、效率与功率——老师要求弄明白的那几道</span>' +
            '</span>' +
            '<span class="entry__arrow" aria-hidden="true">→</span>' +
            '</a></div>'
          : '') +
        (book.id === 'embedded'
          ? '<h2 class="exsec__t">学习通 · 作业</h2>' +
            '<div class="chapter">' + hwEntries(book) + '</div>' +
            '<h2 class="exsec__t">学习通 · 期中测试</h2>' +
            '<div class="chapter">' + (exEntry(book) || '') + (mockEntry(book) || '') + '</div>'
          : (exEntry(book) ? '<div class="chapter">' + exEntry(book) + '</div>' : '') +
            (mockEntry(book) ? '<div class="chapter">' + mockEntry(book) + '</div>' : '') +
            (designEntry(book) ? '<div class="chapter">' + designEntry(book) + '</div>' : '')) +
        (book.id === 'eda'
          ? '<div class="chapter">' +
            '<a class="entry entry--key" href="#/keypoints/eda">' +
            '<span class="entry__num">要点</span>' +
            '<span class="entry__body">' +
            '<span class="entry__title">复习要点 · ' + (window.EDA_KEYPOINTS || []).length + ' 条</span>' +
            '<span class="entry__meta">数字 ' + (window.EDA_KEYPOINTS || []).filter(function (k) { return k.part === 'd'; }).length +
              ' · 逻辑代数 ' + (window.EDA_KEYPOINTS || []).filter(function (k) { return k.part === 'l'; }).length +
              ' · 模拟 ' + (window.EDA_KEYPOINTS || []).filter(function (k) { return k.part === 'a'; }).length + '</span>' +
            '</span>' +
            '<span class="entry__arrow" aria-hidden="true">\u2192</span>' +
            '</a></div>'
          : '') +
        '<div class="chapter">' +
        '<a class="entry" href="#/practice/' + esc(book.id) + '/all">' +
        '<span class="entry__num">整套</span>' +
        '<span class="entry__body">' +
        '<span class="entry__title">整套刷题</span>' +
        '<span class="entry__meta">' + total + ' 题</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>' +
        (hasSplits && (examN || selfN)
          ? (examN ? '<a class="entry" href="#/practice/' + esc(book.id) + '/exam">' +
            '<span class="entry__num">原卷</span>' +
            '<span class="entry__body">' +
            '<span class="entry__title">原卷真题</span>' +
            '<span class="entry__meta">' + examN + ' 题 · 半期考试卷原题</span>' +
            '</span>' +
            '<span class="entry__arrow" aria-hidden="true">→</span>' +
            '</a>' : '') +
            (selfN && book.id !== 'embedded' ? '<a class="entry" href="#/practice/' + esc(book.id) + '/drill">' +
            '<span class="entry__num">自编</span>' +
            '<span class="entry__body">' +
            '<span class="entry__title">自编练习</span>' +
            '<span class="entry__meta">' + selfN + ' 题 · 自编，非原卷</span>' +
            '</span>' +
            '<span class="entry__arrow" aria-hidden="true">→</span>' +
            '</a>' : '')
          : '') +
        '</div>' +
        (keyCount && book.id !== 'embedded'
          ? '<div class="chapter">' +
            '<a class="entry entry--key" href="#/practice/' + esc(book.id) + '/all/' + (calcCount ? 'calc' : (designOnly ? 'project' : 'design')) + '">' +
            '<span class="entry__num">重点</span>' +
            '<span class="entry__body">' +
            '<span class="entry__title">' + (calcCount ? '计算分析题' : (designOnly ? '工程设计题' : '分析题')) + '</span>' +
            '<span class="entry__meta">' + keyCount + (designOnly ? ' 道' : ' 题') + ' · ' +
              (designOnly ? '按场景补代码' : '分步解答') + '</span>' +
            '</span>' +
            '<span class="entry__arrow" aria-hidden="true">→</span>' +
            '</a>' +
            '</div>'
          : '') +
        '<div class="chapter">' +
        (book.formulas ? '<a class="entry" href="#/formulas/' + esc(book.id) + '">' +
        '<span class="entry__num">公式</span>' +
        '<span class="entry__body">' +
        '<span class="entry__title">必背公式</span>' +
        '<span class="entry__meta">' + (formulaSet(book).reduce(function (n, g) {
          return n + g.items.length;
        }, 0) || '—') + ' 条</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>' : '') +
        '<a class="entry entry--wrong' + (wrongN ? '' : ' is-empty') + '" href="#/wrong/' + esc(book.id) + '">' +
        '<span class="entry__num">错题</span>' +
        '<span class="entry__body">' +
        '<span class="entry__title">错题本</span>' +
        '<span class="entry__meta">' +
        (wrongN ? '已收 ' + wrongN + ' 题' : '暂无错题') +
        '</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>' +
        '</div>' +
        '<p class="group-label">章节练习</p>' +
        rows +
        '<p class="group-label">知识点</p>' +
        (book.chapters || [])
          .map(function (c) {
            var note = (book.chapterNotes || {})[String(c.no)] || {};
            var bits = [];
            if ((note.points || []).length) bits.push(note.points.length + ' 个要点');
            if ((note.calc || []).length) bits.push(note.calc.length + ' 个必会计算');
            var vn = ((book.videos || {})[String(c.no)] || []).length;
            if (vn) bits.push(vn + ' 个视频');
            return (
              '<a class="entry entry--muted" href="#/notes/' + esc(book.id) + '/' + c.no + '">' +
              '<span class="entry__num">' + ('0' + c.no).slice(-2) + '</span>' +
              '<span class="entry__body">' +
              '<span class="entry__title">' + esc(c.title) + '</span>' +
              '<span class="entry__meta">' + (bits.length ? bits.join(' · ') : '暂无') + '</span>' +
              '</span>' +
              '<span class="entry__arrow" aria-hidden="true">→</span>' +
              '</a>'
            );
          })
          .join('') +
        '</div>' +
        '</section>'
    };
  }

  /* ---------- 错题本总览 ---------- */
  function wrongView(bookId) {
    var book = getBook(bookId) || BOOKS[0];
    if (!book) return shelfView();
    currentBookId = book.id;

    var ids = wrongIds(book.id);
    var list = allQuestions(book).concat(xtFlat(book.id)).filter(function (q) {
      return ids.indexOf(q.id) >= 0;
    });

    var rows = (book.chapters || [])
      .map(function (ch, i) {
        var mine = (ch.questions || []).filter(function (q) {
          return ids.indexOf(q.id) >= 0;
        });
        if (!mine.length) return '';
        return (
          '<a class="entry" href="#/practice/' + esc(book.id) + '/wrong?i=0">' +
          '<span class="entry__num">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
          '<span class="entry__body">' +
          '<span class="entry__title">' + esc(ch.title) + '</span>' +
          '<span class="entry__meta">' + mine.length + ' 题</span>' +
          '</span>' +
          '<span class="entry__arrow" aria-hidden="true">→</span>' +
          '</a>'
        );
      })
      .join('');

    var xtRows = xtUnits(book.id)
      .map(function (u) {
        var mine = (u.questions || []).filter(function (q) {
          return ids.indexOf(q.id) >= 0;
        });
        if (!mine.length) return '';
        return (
          '<a class="entry" href="#/practice/' + esc(book.id) + '/wrong?i=0">' +
          '<span class="entry__num">学习通</span>' +
          '<span class="entry__body">' +
          '<span class="entry__title">' + esc(u.name) + '</span>' +
          '<span class="entry__meta">' + mine.length + ' 题</span>' +
          '</span>' +
          '<span class="entry__arrow" aria-hidden="true">→</span>' +
          '</a>'
        );
      })
      .join('');

    var body;

    if (!list.length) {
      body =
        '<div class="empty"><p class="empty__title">错题本是空的</p>' +
        '<p class="empty__text">答错自动收进这里，也可手动加入。</p>' +
        '<a class="btn btn--primary" href="#/practice/' + esc(book.id) + '/all">去刷题</a></div>';
    } else {
      body =
        '<div class="entries">' +
        '<div class="chapter">' +
        '<a class="entry entry--key" href="#/practice/' + esc(book.id) + '/wrong">' +
        '<span class="entry__num">全部</span>' +
        '<span class="entry__body">' +
        '<span class="entry__title">错题重做</span>' +
        '<span class="entry__meta">' + list.length + ' 题</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>' +
        '</div>' +
        '<p class="group-label">按章节</p>' +
        rows +
        (xtRows ? '<p class="group-label">学习通 · 作业</p>' + xtRows : '') +
        '</div>';
    }

    return {
      title: book.title + ' · 错题本',
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: '错题本' }
      ],
      meta: list.length + ' 题',
      html:
        '<section class="page">' +
        '<header class="book-head">' +
        '<p class="eyebrow">' + esc(book.title) + (book.term ? ' · ' + esc(book.term) : '') + '</p>' +
        '<h1 class="display">错题本</h1>' +
        '</header>' +
        body +
        '</section>'
    };
  }

  /* ---------- 纸面刷题 ---------- */
  function xtView(bookId) {
    var book = getBook(bookId) || BOOKS[0];
    if (!book) return shelfView();
    var data = (window.XT_HOMEWORK || {})[book.id] || {};
    var units = xtUnits(book.id);
    if (!units.length) return bookView(book.id);
    currentBookId = book.id;

    var groups = ['作业', '测试', '测验'];
    var rows = groups.map(function (group) {
      var mine = units.filter(function (u) {
        return (u.group || '作业') === group;
      });
      if (!mine.length) return '';
      return (
        '<p class="group-label">' + group + '</p>' +
        '<div class="entries">' +
        mine.map(function (u, k) {
          var bits = [(u.questions || []).length + ' 题'];
          if (u.desc) bits.push(esc(u.desc));
          if (u.when) bits.push(esc(u.when));
          return (
            '<a class="entry" href="#/xt/' + esc(book.id) + '/' + esc(u.id) + '">' +
            '<span class="entry__num">' + ('0' + (k + 1)).slice(-2) + '</span>' +
            '<span class="entry__body">' +
            '<span class="entry__title">' + esc(u.name) + '</span>' +
            '<span class="entry__meta">' + bits.join(' · ') + '</span>' +
            '</span>' +
            '<span class="entry__arrow" aria-hidden="true">→</span>' +
            '</a>'
          );
        }).join('') +
        '</div>'
      );
    }).join('');

    return {
      title: book.title + ' · 学习通作业',
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: '学习通 · 作业' }
      ],
      meta: xtFlat(book.id).length + ' 题',
      html:
        '<section class="page">' +
        '<header class="book-head">' +
        '<p class="eyebrow">' + esc(book.title) + '</p>' +
        '<h1 class="display">' + esc(data.title || '学习通 · 作业') + '</h1>' +
        (data.when ? '<p class="source">' + esc(data.when) + '</p>' : '') +
        '</header>' +
        rows +
        '</section>'
    };
  }

  function xtUnitView(bookId, unitId) {
    var book = getBook(bookId) || BOOKS[0];
    if (!book) return shelfView();
    currentBookId = book.id;
    var unit = null;
    xtUnits(book.id).forEach(function (u) {
      if (u.id === unitId) unit = u;
    });
    if (!unit) return xtView(book.id);

    var list = (unit.questions || []).map(function (q) {
      var copy = withChapter(q, unit.name);
      if (!copy.from) copy.from = '学习通 · ' + unit.name;
      return copy;
    });
    if (!list.length) return xtView(book.id);

    var key = 'xt/' + book.id + '/' + unit.id;
    if (!(key in state.index)) state.index[key] = 0;
    var jump = /[?&]i=(\d+)/.exec(location.hash);
    if (jump) {
      state.index[key] = Math.max(0, Math.min(list.length - 1, parseInt(jump[1], 10) || 0));
    }

    return {
      title: book.title + ' · ' + unit.name,
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: '学习通 · 作业', href: '#/xt/' + book.id },
        { label: unit.name }
      ],
      meta: '',
      html: '<section class="paper-stage"><div id="paperWrap"></div></section>',
      mount: function () {
        mountPractice(book, list, key, '#/xt/' + book.id);
      }
    };
  }

  function keypointsView(bookId, part) {
    var book = getBook(bookId) || getBook('eda');
    if (!window.EDAKeypoints) return bookView(book.id);
    var m = /[?&]i=(\d+)/.exec(location.hash);
    return window.EDAKeypoints.view(book, part || '', m ? parseInt(m[1], 10) : 0);
  }

  function practiceView(bookId, scope, type) {
    var book = getBook(bookId) || BOOKS[0];
    if (!book) return shelfView();
    currentBookId = book.id;

    var list;
    var crumb;
    var backHref = '#/book/' + book.id;

    if (scope === 'all') {
      list = allQuestions(book);
      crumb = '整套刷题';
    } else if (scope === 'wrong') {
      var ids = wrongIds(book.id);
      list = allQuestions(book).concat(xtFlat(book.id)).filter(function (q) {
        return ids.indexOf(q.id) >= 0;
      });
      crumb = '错题本';
      if (!list.length) return wrongView(book.id);
    } else if (scope === 'key') {
      list = allQuestions(book).filter(function (q) { return q.key; });
      crumb = '老师划的重点';
      if (!list.length) return bookView(book.id);
    } else if (scope === 'exam' || scope === 'drill') {
      var srcKey = scope === 'drill' ? 'self' : 'exam';
      var anySplit = allQuestions(book).some(function (q) {
        return q.source === 'exam' || q.source === 'self';
      });
      if (!anySplit) {
        list = allQuestions(book);
        crumb = '整套';
      } else {
        list = allQuestions(book).filter(function (q) {
          return (q.source || 'exam') === srcKey;
        });
        crumb = scope === 'drill' ? '自编练习' : '原卷真题';
        if (!list.length) return bookView(book.id);
      }
    } else {
      var ch = findChapter(book, scope) || (book.chapters || [])[0];
      if (!ch) return bookView(book.id);
      list = chapterQuestions(ch);
      crumb = ch.title;
    }

    if (type === 'mock') {
      // 模拟笔试卷：题库里有的直接用，没进题库的（后来补的判断/填空）在这里现拼
      var bankBy = {};
      allQuestions(book).forEach(function (q) { bankBy[q.id] = q; });
      list = ((window.EMBED_PAPER || (exData() || {}).written) || []).map(function (w) {
        var q = {
          id: w.id,
          type: w.type === 'single' ? 'single' : w.type === 'judge' ? 'judge' : w.type === 'fill' ? 'fill' : 'short',
          stem: w.q,
          options: w.type === 'judge'
            ? [{ key: 'T', text: '对' }, { key: 'F', text: '错' }]
            : (w.options || []).map(function (t, i) {
              return { key: 'ABCD'[i], text: t };
            }),
          answer: w.type === 'single' ? ['ABCD'[w.answer]]
            : w.type === 'judge' ? [w.answer]
              : (w.blanks || []),
          analysis: w.why || '',
          points: w.points || [],
          blanks: w.blanks || [],
          source: 'exam',
          from: '期中测试 · 客观卷'
        };
        return q;
      });
      crumb = '期中客观卷';
      type = null;
    }

    if (type && TYPE_SHORT[type]) {
      list = list.filter(function (q) {
        return q.type === type;
      });
      crumb += ' · ' + (TYPE_SHORT[type] || type);
    }

    if (!list.length) return bookView(book.id);

    var key = book.id + '/' + scope + (type ? '-' + type : '');
    if (!(key in state.index)) state.index[key] = 0;
    var jump = /[?&]i=(\d+)/.exec(location.hash);
    if (jump) {
      state.index[key] = Math.max(0, Math.min(list.length - 1, parseInt(jump[1], 10) || 0));
    }

    return {
      title: book.title + ' · ' + crumb,
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: crumb }
      ],
      meta: '',
      html: '<section class="paper-stage"><div id="paperWrap"></div></section>',
      mount: function () {
        mountPractice(book, list, key);
      }
    };
  }

  function mountPractice(book, list, key, backHref) {
    var wrap = document.getElementById('paperWrap');
    if (!wrap) return;
    try { return mountPracticeInner(book, list, key, backHref); }
    catch (e) {
      wrap.innerHTML = '<pre style="color:#b4342c;padding:20px;white-space:pre-wrap">渲染出错：' +
        (e && e.stack ? e.stack : e) + '</pre>';
    }
  }

  function mountPracticeInner(book, list, key, backHref) {
    var wrap = document.getElementById('paperWrap');
    if (!wrap) return;

    var i = Math.min(state.index[key] || 0, list.length - 1);
    var cur = null;

    function paint(animate) {
      var q = list[i];
      var ans = answerOf(q.id);
      wrap.innerHTML = paperHTML(q, ans, i, list.length, book);
      cur = { q: q, ans: ans };

      scheduleMarkWideMath();

      if (animate) {
        var paper = wrap.querySelector('.paper');
        if (paper) {
          paper.classList.remove('is-in');
          void paper.offsetWidth;
          paper.classList.add('is-in');
        }
      }

      bindPaper();
      elMeta.textContent = (i + 1) + ' / ' + list.length;
      state.index[key] = i;
      saveProg();
    }

    function sync() {
      if (!cur) return;
      var q = cur.q;
      var ans = cur.ans;

      wrap.querySelectorAll('.opt').forEach(function (node) {
        var k = node.getAttribute('data-key');
        var chosen = ans.sel.indexOf(k) >= 0;
        var correct = (q.answer || []).indexOf(k) >= 0;

        node.classList.toggle('is-chosen', !ans.checked && chosen);
        node.classList.toggle('is-correct', ans.checked && correct);
        node.classList.toggle('is-wrong', ans.checked && chosen && !correct);
        node.setAttribute('aria-pressed', chosen ? 'true' : 'false');
        node.tabIndex = ans.checked ? -1 : 0;

        var mark = node.querySelector('.opt__mark');
        if (mark) {
          mark.textContent = !ans.checked ? '' : correct ? '✓' : chosen ? '✗' : '';
        }
      });

      var main = wrap.querySelector('[data-main]');
      if (main) {
        main.disabled =
          ['calc', 'design', 'project', 'fill', 'short'].indexOf(q.type) >= 0 ? false : !ans.checked && ans.sel.length === 0;
      }
      saveProg();
    }

    function select(optKey) {
      if (!cur || cur.ans.checked || !cur.q.options) return;
      var ans = cur.ans;

      if (cur.q.type === 'multi') {
        var at = ans.sel.indexOf(optKey);
        if (at >= 0) ans.sel.splice(at, 1);
        else ans.sel.push(optKey);
      } else {
        ans.sel = [optKey];
      }
      sync();
    }

    function goPrev() {
      if (i <= 0) return;
      i -= 1;
      state.index[key] = i;
      paint(true);
    }

    function goNext() {
      if (i >= list.length - 1) {
        location.hash = backHref || ('#/book/' + book.id);
        return;
      }
      i += 1;
      state.index[key] = i;
      paint(true);
    }

    function mainAction() {
      if (!cur) return;
      var ans = cur.ans;

      if (cur.q.type === 'calc' || cur.q.type === 'design' || cur.q.type === 'project' || cur.q.type === 'fill' || cur.q.type === 'short') {
        if (!ans.shown) {
          ans.shown = true;
          paint(false);
          var first = wrap.querySelector('.step__no, .blank__no, .point__no');
          if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
          var btn = wrap.querySelector('[data-main]');
          if (btn) btn.focus({ preventScroll: true });
          return;
        }
        goNext();
        return;
      }

      if (!ans.checked) {
        if (!ans.sel.length) return;
        ans.checked = true;
        if (!isRight(cur.q, ans)) wrongAdd(book.id, cur.q.id);
        paint(false);
        var again = wrap.querySelector('[data-main]');
        if (again) again.focus({ preventScroll: true });
        return;
      }
      goNext();
    }

    function jumpStatus(idx) {
      var ans = state.answers[list[idx].id];
      if (!ans) return 'todo';
      if (ans.checked || ans.shown) {
        if (list[idx].type === 'calc' || list[idx].type === 'design' || list[idx].type === 'project' || list[idx].type === 'fill' || list[idx].type === 'short') {
          return 'done';
        }
        return isRight(list[idx], ans) ? 'right' : 'wrong';
      }
      return ans.sel && ans.sel.length ? 'doing' : 'todo';
    }

    function openJump() {
      var old = document.querySelector('.jump');
      if (old) old.remove();

      var cells = list
        .map(function (q, idx) {
          var st = jumpStatus(idx);
          return (
            '<button type="button" class="jump__cell is-' + st + (idx === i ? ' is-now' : '') + '"' +
            ' data-go="' + idx + '">' + (idx + 1) + '</button>'
          );
        })
        .join('');

      var box = document.createElement('div');
      box.className = 'jump';
      box.innerHTML =
        '<div class="jump__sheet" role="dialog" aria-label="题目目录">' +
        '<header class="jump__head">' +
        '<span class="jump__title">题目目录</span>' +
        '<span class="jump__legend">' +
        '<i class="is-right"></i>对<i class="is-wrong"></i>错<i class="is-done"></i>已看<i class="is-doing"></i>在答<i class="is-todo"></i>未做' +
        '</span>' +
        '<button type="button" class="jump__close" data-close aria-label="关闭">×</button>' +
        '</header>' +
        '<div class="jump__grid">' + cells + '</div>' +
        '</div>';
      document.body.appendChild(box);
      document.body.classList.add('is-locked');

      box.addEventListener('click', function (e) {
        var cell = e.target.closest('[data-go]');
        if (cell) {
          var idx = parseInt(cell.getAttribute('data-go'), 10);
          if (!isNaN(idx)) {
            i = idx;
            state.index[key] = i;
            saveProg();
            paint(true);
            close();
          }
          return;
        }
        if (e.target === box || e.target.closest('[data-close]')) close();
      });

      function close() {
        box.remove();
        document.body.classList.remove('is-locked');
        document.removeEventListener('keydown', onEsc);
      }

      function onEsc(e) {
        if (e.key === 'Escape') close();
      }

      document.addEventListener('keydown', onEsc);
    }

    function bindPaper() {
      var paper = wrap.querySelector('.paper');
      if (!paper || !cur) return;

      paper.querySelectorAll('.opt').forEach(function (node) {
        node.addEventListener('click', function () {
          select(node.getAttribute('data-key'));
        });
        node.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            select(node.getAttribute('data-key'));
          }
        });
      });

      var prev = paper.querySelector('[data-prev]');
      if (prev) prev.addEventListener('click', goPrev);

      var jumpBtn = paper.querySelector('[data-jump]');
      if (jumpBtn) jumpBtn.addEventListener('click', openJump);

      var main = paper.querySelector('[data-main]');
      if (main) main.addEventListener('click', mainAction);

      var reset = paper.querySelector('[data-reset]');
      if (reset) {
        reset.addEventListener('click', function () {
          if (!cur) return;
          delete state.answers[cur.q.id];
          paint(false);
        });
      }

      paper.querySelectorAll('[data-wrong]').forEach(function (node) {
        node.addEventListener('click', function () {
          if (!cur) return;
          if (node.getAttribute('data-wrong') === 'drop') {
            wrongDrop(book.id, cur.q.id);
          } else {
            wrongAdd(book.id, cur.q.id);
          }
          paint(false);
        });
      });
    }

    function onKey(e) {
      if (!cur) return;
      var tag = (e.target && e.target.tagName ? e.target.tagName : '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      var map = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, a: 0, b: 1, c: 2, d: 3 };

      if (Object.prototype.hasOwnProperty.call(map, k)) {
        var opt = (cur.q.options || [])[map[k]];
        if (opt) {
          e.preventDefault();
          select(opt.key);
        }
        return;
      }

      if (k === 'Enter') {
        e.preventDefault();
        mainAction();
        return;
      }

      if (k === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
        return;
      }

      if (k === 'ArrowRight' && cur.ans.checked) {
        e.preventDefault();
        goNext();
      }
    }

    document.addEventListener('keydown', onKey);
    cleanups.push(function () {
      document.removeEventListener('keydown', onKey);
    });

    paint(true);
  }


  // 工程题/设计题：有仿真配置就给一个入口
  function simCTA(q) {
    var cfg = (window.EMBED_SIM || {})[q.id];
    if (!cfg || (q.type !== 'project' && q.type !== 'design')) return '';
    return (
      '<a class="sim-cta" href="#/sim/' + esc(q.id) + '">' +
        '<span class="sim-cta__icon" aria-hidden="true">▶</span>' +
        '<span class="sim-cta__body">' +
          '<span class="sim-cta__title">在仿真里试一次：' + esc(cfg.title) + '</span>' +
          '<span class="sim-cta__meta">改完点运行</span>' +
        '</span>' +
        '<span class="sim-cta__arrow" aria-hidden="true">→</span>' +
      '</a>'
    );
  }

  function paperHTML(q, ans, i, total, book) {
    var sample = book && book.sample;
    var pct = Math.round(((i + 1) / total) * 100);
    var isCalc = ['calc', 'design', 'project', 'fill', 'short'].indexOf(q.type) >= 0;
    var typeLabel = TYPE_LABEL[q.type] || '题目';
    var last = i === total - 1;

    var body;
    var mainLabel;
    var mainDisabled;
    var canReset;

    if (isCalc) {
      body =
        '<h2 class="q__stem">' + rich(q.stem) + '</h2>' +
        figureHTML(q) +
        (q.given ? '<p class="q__given">' + rich(q.given) + '</p>' : '') +
        simCTA(q) +
        calcHTML(q, ans);
      mainLabel = !ans.shown
        ? q.type === 'fill'
          ? '对答案'
          : q.type === 'short'
            ? '看要点'
            : q.steps && q.steps.length
              ? '展开解题步骤'
              : '看答案'
        : last ? '完成' : '下一题';
      mainDisabled = false;
      canReset = !!ans.shown;
    } else {
      body =
        '<h2 class="q__stem">' + rich(q.stem) + '</h2>' +
        figureHTML(q) +
        '<ul class="opts">' +
        q.options
          .map(function (o) {
            return optionHTML(q, ans, o);
          })
          .join('') +
        '</ul>' +
        (ans.checked ? answerHTML(q, ans) : '');
      mainLabel = !ans.checked ? '对答案' : last ? '完成' : '下一题';
      mainDisabled = !ans.checked && ans.sel.length === 0;
      canReset = !!ans.checked;
    }

    return (
      '<article class="paper">' +
      '<div class="paper__progress"><span style="width:' + pct + '%"></span></div>' +
      '<header class="paper__head">' +
      '<button class="paper__idx" type="button" data-jump aria-label="打开题目目录">' +
        '第 ' + (i + 1) + ' 题 · 共 ' + total + ' 题' +
        (sample ? ' <em class="chip">样题</em>' : '') +
        '<span class="paper__idx-mark" aria-hidden="true">目录</span>' +
        '</button>' +
      '<span class="paper__meta-right">' +
        (q.from ? '<span class="paper__src">' + esc(q.from) + '</span>' : '') +
        '<span class="paper__type">' +
        (q.key ? '<em class="chip chip--key">重点</em> ' : '') +
        (q.source === 'self' ? '<em class="chip chip--self">自编</em> ' : '') +
        typeLabel + '</span>' +
      '</span>' +
      '</header>' +
      '<div class="paper__rule"></div>' +
      '<div class="paper__body">' +
      body +
      (book && (ans.checked || ans.shown)
        ? '<p class="paper__todo">' + wrongButton(book, q) + '</p>'
        : '') +
      '</div>' +
      '<footer class="paper__foot">' +
      '<button class="btn btn--quiet" data-prev' + (i === 0 ? ' disabled' : '') + '>上一题</button>' +
      '<div class="paper__actions">' +
      (canReset ? '<button class="btn btn--quiet" data-reset>重做</button>' : '') +
      '<button class="btn btn--primary" data-main' + (mainDisabled ? ' disabled' : '') + '>' + mainLabel + '</button>' +
      '</div>' +
      '</footer>' +
      '</article>'
    );
  }

  /* 计算题：按老师板书的顺序，一步步写成笔记 */
  function figureHTML(q) {
    if (!q.figure) {
      return q.figureNote
        ? '<p class="q__figure-note">' + rich(q.figureNote) + '</p>'
        : '';
    }
    return (
      '<figure class="q__figure">' +
      '<img src="' + esc(q.figure) + '" alt="题图" loading="lazy">' +
      (q.figureNote ? '<figcaption>' + rich(q.figureNote) + '</figcaption>' : '') +
      '</figure>'
    );
  }

  function calcHTML(q, ans) {
    if (!ans.shown) {
      var hint =
        q.type === 'fill'
          ? '先填，再对答案。'
          : q.type === 'short'
            ? '先写要点，再对照。'
            : (q.type === 'project'
                ? '先改工程，再对照参考。'
                : '先写，再展开。');
      var meta =
        q.type === 'fill'
          ? (q.blanks ? q.blanks.length : 0) + ' 空'
          : q.type === 'short'
            ? (q.points ? q.points.length : 0) + ' 个要点'
            : (q.steps && q.steps.length
                ? q.steps.length + ' 步' + (q.minutes ? ' · 建议 ' + q.minutes + ' 分钟' : '')
                : '参考答案 + 解析');
      return (
        '<div class="calc-hint">' +
        '<p class="calc-hint__text">' + hint + '</p>' +
        '<p class="calc-hint__meta">' + meta + '</p>' +
        '</div>'
      );
    }

    if (q.type === 'fill') {
      var blanks = (q.blanks || [])
        .map(function (b, k) {
          return (
            '<li class="blank">' +
            '<span class="blank__no" aria-hidden="true">' + (k + 1) + '</span>' +
            '<div class="blank__body">' + rich(b) + '</div>' +
            '</li>'
          );
        })
        .join('');
      return (
        '<div class="answer answer--calc">' +
        '<p class="answer__verdict is-ok">参考答案</p>' +
        '<ol class="blanks">' + blanks + '</ol>' +
        '</div>'
      );
    }

    if (q.type === 'short') {
      var points = (q.points || [])
        .map(function (p, k) {
          return (
            '<li class="point">' +
            '<span class="point__no" aria-hidden="true">' + (k + 1) + '</span>' +
            '<div class="point__body">' + rich(p) + '</div>' +
            '</li>'
          );
        })
        .join('');
      return (
        '<div class="answer answer--calc">' +
        '<p class="answer__verdict is-ok">答题要点</p>' +
        '<ol class="points">' + points + '</ol>' +
        (q.tip ? '<p class="calc-tip"><span>注意</span><em class="calc-tip__body">' + rich(q.tip) + '</em></p>' : '') +
        '</div>'
      );
    }

    if (!q.steps || !q.steps.length) {
      var ansSrc = (q.answer && q.answer.length) ? q.answer : (q.blanks || []);
      var ansLines = [].concat(ansSrc || [])
        .filter(Boolean)
        .map(function (a, k) {
          return (
            '<li class="blank">' +
            '<span class="blank__no" aria-hidden="true">' + (k + 1) + '</span>' +
            '<div class="blank__body">' + rich(a) + '</div>' +
            '</li>'
          );
        })
        .join('');
      return (
        '<div class="answer answer--calc">' +
        '<p class="answer__verdict is-ok">参考答案</p>' +
        (ansLines ? '<ol class="blanks">' + ansLines + '</ol>' : '') +
        (q.analysis
          ? '<div class="answer__block"><span class="answer__label">解析</span><p>' + rich(q.analysis) + '</p></div>'
          : '') +
        (q.note ? '<p class="calc-tip"><span>注意</span><em class="calc-tip__body">' + rich(q.note) + '</em></p>' : '') +
        '</div>'
      );
    }

    var steps = (q.steps || [])
      .map(function (st, k) {
        var t = st.t || st.title || '';
        var d = st.d || st.body || '';
        var m = st.m || st.math || '';
        return (
          '<li class="step">' +
          '<span class="step__no" aria-hidden="true">' + (k + 1) + '</span>' +
          '<div class="step__body">' +
          (t ? '<p class="step__title">' + rich(t) + '</p>' : '') +
          (d ? '<p class="step__note">' + rich(d) + '</p>' : '') +
          (m ? '<div class="step__math">' + (looksLikeCode(m) ? '<p class="step__code">' + rich(m) + '</p>' : mathHTML(m, true)) + '</div>' : '') +
          '</div>' +
          '</li>'
        );
      })
      .join('');

    var files = '';
    if (q.files && q.files.length) {
      files = '<div class="pj-files"><span class="pj-files__label">要动的文件</span><ul>' +
        q.files.map(function (f) {
          return '<li><code>' + esc(f.path) + '</code><span>' + rich(f.what || '') + '</span></li>';
        }).join('') + '</ul></div>';
    }
    var out = files + '<ol class="steps">' + steps + '</ol>';

    var verdict = q.result || (typeof q.answer === 'string' ? q.answer : '');
    if (verdict) {
      out += '<div class="calc-result"><span class="calc-result__label">结果</span><div class="calc-result__body">' + rich(verdict) + '</div></div>';
    }
    if (q.tip) {
      out += '<p class="calc-tip"><span>易错</span><em class="calc-tip__body">' + rich(q.tip) + '</em></p>';
    }
    if (q.checklist && q.checklist.length) {
      out += '<div class="pj-check"><span class="pj-check__label">验收清单</span><ul>' +
        q.checklist.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul></div>';
    }

    return '<div class="answer answer--calc">' + out + '</div>';
  }

  function optionHTML(q, ans, o) {
    var chosen = ans.sel.indexOf(o.key) >= 0;
    var correct = [].concat(q.answer || []).indexOf(o.key) >= 0;
    var cls = 'opt';
    var mark = '';

    if (ans.checked) {
      if (correct) {
        cls += ' is-correct';
        mark = '✓';
      } else if (chosen) {
        cls += ' is-wrong';
        mark = '✗';
      }
    } else if (chosen) {
      cls += ' is-chosen';
    }

    return (
      '<li class="' + cls + '" data-key="' + esc(o.key) + '" role="button"' +
      ' tabindex="' + (ans.checked ? -1 : 0) + '" aria-pressed="' + (chosen ? 'true' : 'false') + '">' +
      '<span class="opt__key">' + esc(q.type === 'judge'
        ? (/^(对|正确|√|T)$/.test(String(o.text || '').trim()) ? '√' : '×')
        : o.key) + '</span>' +
      '<span class="opt__text">' + rich(o.text) + '</span>' +
      '<span class="opt__mark" aria-hidden="true">' + mark + '</span>' +
      '</li>'
    );
  }

  function block(label, inner) {
    return (
      '<div class="answer__block">' +
      '<span class="answer__label">' + label + '</span>' +
      inner +
      '</div>'
    );
  }

  function answerHTML(q, ans) {
    var right = isRight(q, ans);
    var correctText = [].concat(q.answer || [])
      .slice()
      .sort()
      .map(function (k) {
        return answerLabel(q, k);
      })
      .join('、');

    var verdict = right
      ? '<p class="answer__verdict is-ok">回答正确</p>'
      : '<p class="answer__verdict is-no">回答错误 · 正确答案 <b>' + esc(correctText) + '</b></p>';

    var body = right
      ? ''
      : '<div class="answer__block"><span class="answer__label">正确答案</span><p>' +
        escapeAnswerText(q) +
        '</p></div>';

    var explain = q.explanation || q.analysis || '';
    if (explain) body += block('解析', '<p>' + rich(explain) + '</p>');

    if (q.translation) {
      body += block('译文', '<p>' + rich(q.translation) + '</p>');
    }

    if (q.optionNotes) {
      var notes = Object.keys(q.optionNotes)
        .map(function (k) {
          return '<div><dt>' + esc(k) + '</dt><dd>' + rich(q.optionNotes[k]) + '</dd></div>';
        })
        .join('');
      body += block('选项辨析', '<dl class="answer__notes">' + notes + '</dl>');
    }

    return '<div class="answer">' + verdict + body + '</div>';
  }

  function escapeAnswerText(q) {
    return [].concat(q.answer || [])
      .map(function (k) {
        var hit = null;
        (q.options || []).forEach(function (o) {
          if (o.key === k) hit = o;
        });
        if (q.type === 'judge') return esc(answerLabel(q, k));
        return esc(k) + (hit ? '．' + rich(hit.text) : '');
      })
      .join('<br>');
  }

  /* ---------- 知识点 / 每章重点 ---------- */
  function noteOf(book, no) {
    return (book.chapterNotes || {})[String(no)] || {};
  }

  function videoHTML(book, no) {
    var list = (book.videos || {})[String(no)] || [];
    if (!list.length) return '';
    return list
      .map(function (v) {
        var href = 'https://www.bilibili.com/video/' + v.b + (v.p ? '?p=' + v.p : '');
        var meta = [v.up || '哔哩哔哩', v.d, v.note].filter(Boolean).join(' · ');
        return (
          '<a class="video" href="' + href + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="video__mark" aria-hidden="true">B</span>' +
          '<span class="video__body">' +
          '<span class="video__title">' + esc(v.t) + '</span>' +
          '<span class="video__meta">' + esc(meta) + '</span>' +
          '</span>' +
          '<span class="video__go" aria-hidden="true">↗</span>' +
          '</a>'
        );
      })
      .join('');
  }

  var liquidExamIndexCache = null;
  function liquidExamMap() {
    if (liquidExamIndexCache) return liquidExamIndexCache;
    liquidExamIndexCache = {};
    var book = getBook('liquid');
    if (!book) return liquidExamIndexCache;
    var list = [].concat
      .apply([], (book.chapters || []).map(function (c) {
        return c.questions || [];
      }))
      .filter(function (q) {
        return (q.source || 'exam') === 'exam';
      });
    list.forEach(function (q, i) {
      liquidExamIndexCache[q.id] = { index: i, q: q };
    });
    return liquidExamIndexCache;
  }

  function relatedQuestionsHTML(book, chNo, key) {
    var ch = (book.chapters || []).filter(function (c) { return +c.no === +chNo; })[0];
    var list = (ch && ch.questions) || [];
    var pick = [];
    for (var i = 0; i < list.length && pick.length < 3; i++) {
      var q = list[i];
      if (q.type === 'single' || q.type === 'judge' || q.type === 'fill') pick.push({ q: q, i: i });
    }
    var pid = 'fxq-' + key;
    if (!pick.length) {
      return (
        '<button class="fx-q" type="button" data-acc="' + pid + '" aria-expanded="false">' +
        '<span>本主题的题</span><span class="fx-q__n">本章暂无题</span>' +
        '<span class="fx-q__sign" aria-hidden="true">+</span></button>' +
        '<div class="fx-q__panel" id="' + pid + '" hidden>' +
        '<p class="fx-q__none">暂无对题。</p></div>'
      );
    }
    var cards = pick.map(function (row) {
      var q = row.q;
      var ans;
      if (q.type === 'judge') ans = (q.answer || [])[0] === 'F' ? '错误' : '正确';
      else if (Array.isArray(q.blanks)) ans = q.blanks.join(' / ');
      else if (Array.isArray(q.answer)) ans = q.answer.join('、');
      else ans = String(q.answer || '见解析');
      return (
        '<a class="fx-qa" href="#/practice/' + esc(book.id) + '/c' + ch.no + '?i=' + row.i + '">' +
        '<span class="fx-qa__meta">' + esc(q.from || ('第 ' + (row.i + 1) + ' 题')) + ' · ' + (TYPE_LABEL[q.type] || '题') + '</span>' +
        '<span class="fx-qa__stem">' + rich(q.stem) + '</span>' +
        '<span class="fx-qa__ans">正确答案 ' + esc(ans) + '</span>' +
        (q.analysis ? '<span class="fx-qa__why">' + rich(q.analysis) + '</span>' : '') +
        '<span class="fx-qa__go">去原题 →</span>' +
        '</a>'
      );
    }).join('');
    return (
      '<button class="fx-q" type="button" data-acc="' + pid + '" aria-expanded="false">' +
      '<span>本主题的题</span><span class="fx-q__n">' + pick.length + ' 题</span>' +
      '<span class="fx-q__sign" aria-hidden="true">+</span></button>' +
      '<div class="fx-q__panel" id="' + pid + '" hidden>' +
      '<div class="fx-qa-list">' + cards + '</div></div>'
    );
  }

  function formulaExamplesHTML(key, book, chNo) {
    if (book && book.formulas !== 'liquid') return relatedQuestionsHTML(book, chNo, key);
    var map = (window.LIQUID_FORMULA_Q || {})[key] || [];
    var index = liquidExamMap();
    var items = map
      .map(function (id) {
        return index[id];
      })
      .filter(Boolean);
    if (!items.length) {
      return (
        '<button class="fx-q" type="button" data-acc="fxq-' + key + '" aria-expanded="false">' +
        '<span>对应原题</span><span class="fx-q__n">本章暂无原题</span>' +
        '<span class="fx-q__sign" aria-hidden="true">+</span></button>' +
        '<div class="fx-q__panel" id="fxq-' + key + '" hidden>' +
        '<p class="fx-q__none">这套卷暂无对应原题。</p>' +
        '</div>'
      );
    }
    var cards = items
      .map(function (row) {
        var q = row.q;
        var ans;
        if (q.type === 'judge') {
          ans = (q.answer || [])[0] === 'F' ? '错误' : '正确';
        } else if (Array.isArray(q.answer)) {
          ans = q.answer.join('、');
        } else if (q.answer) {
          ans = String(q.answer);
        } else if (q.blanks) {
          ans = [].concat(q.blanks).join(' / ');
        } else if (q.result) {
          ans = String(q.result);
        } else {
          ans = '见原题解析';
        }
        var why = q.analysis ? '<span class="fx-qa__why">' + rich(q.analysis) + '</span>' : '';
        return (
          '<a class="fx-qa" href="#/practice/liquid/exam?i=' + row.index + '">' +
          '<span class="fx-qa__meta">原卷 · 第 ' +
            (Number(String(q.id).replace(/[^0-9]/g, '')) || row.index + 1) +
            ' 题 · ' + (TYPE_LABEL[q.type] || '题') + '</span>' +
          '<span class="fx-qa__stem">' + rich(q.stem) + '</span>' +
          '<span class="fx-qa__ans">正确答案 ' + esc(ans) + '</span>' +
          why +
          '<span class="fx-qa__go">去原题 →</span>' +
          '</a>'
        );
      })
      .join('');
    return (
      '<button class="fx-q" type="button" data-acc="fxq-' + key + '" aria-expanded="false">' +
      '<span>对应原题</span><span class="fx-q__n">' + items.length + ' 题</span>' +
      '<span class="fx-q__sign" aria-hidden="true">+</span></button>' +
      '<div class="fx-q__panel" id="fxq-' + key + '" hidden>' + cards + '</div>'
    );
  }

  function formulaItemHTML(it, key, book, chNo) {
    var sym = (it.symbols || [])
      .map(function (row) {
        return (
          '<tr><td class="fx__sym">' + mathHTML(row[0], false) + '</td>' +
          '<td class="fx__mean">' + esc(row[1]) + '</td>' +
          (row[2] ? '<td class="fx__unit">' + esc(row[2]) + '</td>' : '<td></td>') +
          '</tr>'
        );
      })
      .join('');
    return (
      '<div class="fx">' +
      '<p class="fx__name">' + esc(it.name) + '</p>' +
      '<div class="fx__math">' + mathHTML(it.tex, true) + '</div>' +
      (sym ? '<table class="fx__table">' + sym + '</table>' : '') +
      (it.note ? '<p class="fx__note">' + rich(it.note) + '</p>' : '') +
      (it.steps && it.steps.length
        ? '<ol class="fx__steps">' + it.steps.map(function (st) {
            return '<li>' + rich(st) + '</li>';
          }).join('') + '</ol>'
        : '') +
      (key ? formulaExamplesHTML(key, book, chNo) : '') +
      '</div>'
    );
  }

  function formulaGroups(no, book) {
    var all = formulaSet(book);
    return all.filter(function (g) {
      return !no || g.ch === no;
    });
  }

  function formulasHTML(book, no) {
    var all = formulaSet(book);
    var groups = formulaGroups(no, book);
    if (!groups.length) return '';
    var items = [];
    groups.forEach(function (g) {
      var gi = all.indexOf(g);
      g.items.forEach(function (it, ii) {
        items.push(formulaItemHTML(it, gi + '-' + ii, book, g.ch));
      });
    });
    return '<div class="fx-list">' + items.join('') + '</div>';
  }

  function figureBlockHTML(fig) {
    if (!fig || !fig.src) return '';
    var parts = (fig.parts || [])
      .map(function (r) {
        return '<span class="fig__part"><b>' + esc(r[0]) + '</b>' + esc(r[1]) + '</span>';
      })
      .join('');
    var rows = (fig.table || [])
      .map(function (r) {
        return (
          '<tr>' + r.map(function (c, i) {
            return '<td' + (i === 0 ? ' class="fig__rowhead"' : '') + '>' + esc(c) + '</td>';
          }).join('') + '</tr>'
        );
      })
      .join('');
    var stages = (fig.stages || [])
      .map(function (st) {
        return '<li><b>' + esc(st[0]) + '</b><span>' + esc(st[1]) + '</span></li>';
      })
      .join('');
    return (
      '<figure class="fig">' +
      '<div class="fig__frame"><img src="' + esc(fig.src) + '" alt="' + esc(fig.caption || '') + '" loading="lazy"></div>' +
      (fig.caption ? '<figcaption class="fig__cap">' + esc(fig.caption) + '</figcaption>' : '') +
      (parts ? '<p class="fig__parts-label">元件</p><div class="fig__parts">' + parts + '</div>' : '') +
      (rows ? '<div class="fig__table-wrap"><table class="fig__table">' + rows + '</table></div>' : '') +
      (stages ? '<ol class="fig__stages">' + stages + '</ol>' : '') +
      (fig.extra || []).map(function (block) {
        return (
          '<p class="fig__parts-label">' + esc(block[0]) + '</p>' +
          '<ul class="fig__extra">' + block[1].map(function (li) {
            return '<li>' + esc(li) + '</li>';
          }).join('') + '</ul>'
        );
      }).join('') +
      '</figure>'
    );
  }

  function formulaSet(book) {
    if (!book || !book.formulas) return [];
    if (book.formulas === 'liquid') return window.LIQUID_FORMULAS || [];
    if (book.formulas === 'eda') {
      var base = (window.EDA_FORMULAS || []).map(function (g) {
        return { ch: g.ch, title: g.title, items: g.items.slice() };
      });
      (window.EDA_FORMULAS_EXTRA || []).forEach(function (ex) {
        var hit = null;
        for (var i = 0; i < base.length; i++) if (base[i].ch === ex.ch) hit = base[i];
        if (hit) {
          ex.items.forEach(function (it) { hit.items.push(it); });
        }
      });
      return base;
    }
    return [];
  }

  function formulasView(bookId) {
    var book = getBook(bookId) || BOOKS[0];
    if (!book) return shelfView();
    if (!formulaSet(book).length) return bookView(book.id);
    currentBookId = book.id;
    var all = formulaSet(book);
    if (!all.length) return bookView(book.id);
    var total = all.reduce(function (n, g) {
      return n + g.items.length;
    }, 0);
    var body = all
      .map(function (g, gi) {
        var pid = 'fxg-' + g.ch;
        var open = gi === 0;
        return (
          '<div class="acc">' +
          '<button class="entry acc__head fx-group" type="button" data-acc="' + pid + '"' +
          ' aria-expanded="' + (open ? 'true' : 'false') + '">' +
          '<span class="entry__num">' + (g.ch < 10 ? '0' : '') + g.ch + '</span>' +
          '<span class="entry__body">' +
          '<span class="entry__title">' + esc(g.title) + '</span>' +
          '<span class="entry__meta">' + g.items.length + ' 条公式 · 点开展开</span>' +
          '</span>' +
          '<span class="entry__arrow acc__sign" aria-hidden="true">+</span>' +
          '</button>' +
          '<div class="acc__panel" id="' + pid + '"' + (open ? '' : ' hidden') + '>' +
          '<div class="fx-list">' +
          g.items
            .map(function (it, ii) {
              return formulaItemHTML(it, gi + '-' + ii, book, g.ch);
            })
            .join('') +
          '</div></div></div>'
        );
      })
      .join('');
    return {
      title: book.title + ' · 必背公式',
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: '必背公式' }
      ],
      meta: total + ' 条',
      html:
        '<section class="note">' +
        '<div class="note__head">' +
        '<p class="eyebrow">' + esc(book.title) + ' · 公式表</p>' +
        '<h1 class="display">必背公式</h1>' +
        '</div>' +
        body +
        '</section>'
    };
  }

  function notesView(bookId, chId) {
    var book = getBook(bookId) || BOOKS[0];
    if (!book) return shelfView();
    currentBookId = book.id;

    var chapters = book.chapters || [];
    var no = parseInt(chId, 10);
    var chapter = null;
    chapters.forEach(function (c) {
      if (c.no === no) chapter = c;
    });
    if (!chapter) chapter = chapters[0];
    if (!chapter) return bookView(book.id);

    var note = noteOf(book, chapter.no);
    var count = (chapter.questions || []).length;

    function section(title, inner) {
      if (!inner) return '';
      return '<section class="topic"><h2 class="topic__title">' + title + '</h2>' + inner + '</section>';
    }

    var points = (note.points || [])
      .map(function (t, i) {
        return '<li><em class="topic__idx">' + ('0' + (i + 1)).slice(-2) + '</em><span>' + rich(t) + '</span></li>';
      })
      .join('');

    var calc = (note.calc || [])
      .map(function (t) {
        return '<li>' + rich(t) + '</li>';
      })
      .join('');

    var links = (note.links || [])
      .map(function (l) {
        return (
          '<li class="link-item">' +
          '<span class="link-item__from">' + rich(l[0]) + '</span>' +
          '<span class="link-item__arrow" aria-hidden="true">→</span>' +
          '<span class="link-item__to">' + rich(l[1]) + '</span>' +
          (l[2] ? '<span class="link-item__note">' + rich(l[2]) + '</span>' : '') +
          '</li>'
        );
      })
      .join('');

    var prev = null;
    var next = null;
    chapters.forEach(function (c) {
      if (c.no === chapter.no - 1) prev = c;
      if (c.no === chapter.no + 1) next = c;
    });

    var must = (note.must || [])
      .map(function (m) {
        return '<li>' + rich(m) + '</li>';
      })
      .join('');

    var emptyNote =
      '<p class="topic__empty">本章知识点待整理。</p>';

    var bodyHTML =
      (points || calc || links || note.figure || must
        ? section('本章要点', points ? '<ul class="topic__list">' + points + '</ul>' : '') +
          section('必会（考前扫这些）', must ? '<ul class="calc-list">' + must + '</ul>' : '') +
          section('必背公式', formulasHTML(book, chapter.no)) +
          section('必会计算', calc ? '<ul class="calc-list">' + calc + '</ul>' : '') +
          section('重点图', figureBlockHTML(note.figure)) +
          section('知识关系', links ? '<ul class="link-list">' + links + '</ul>' : '')
        : emptyNote) +
      section('推荐视频', videoHTML(book, chapter.no));

    return {
      title: book.title + ' · ' + chapter.title,
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/' + book.id },
        { label: '第 ' + chapter.no + ' 章' }
      ],
      meta: count ? count + ' 题' : '',
      html:
        '<section class="note">' +
        '<div class="note__head">' +
        '<p class="eyebrow">' + esc(book.title) + ' · 第 ' + chapter.no + ' 章</p>' +
        '<h1 class="display">' + esc(chapter.title) + '</h1>' +
        '</div>' +
        bodyHTML +
        (note.source
          ? '<p class="note__source' +
            (/缺|较略|未涉及|没有/.test(note.source) ? ' note__source--gap' : '') +
            '">资料依据：' + esc(note.source) + '</p>'
          : '') +
        '<div class="note__foot">' +
        (prev ? '<a class="btn btn--ghost" href="#/notes/' + book.id + '/' + prev.no + '">← 第 ' + prev.no + ' 章</a>' : '<span></span>') +
        '<a class="btn" href="#/practice/' + book.id + '/ch' + chapter.no + '">去刷这一章 ' + count + ' 题</a>' +
        (next ? '<a class="btn btn--ghost" href="#/notes/' + book.id + '/' + next.no + '">第 ' + next.no + ' 章 →</a>' : '<span></span>') +
        '</div>' +
        '</section>'
    };
  }

  /* ---------- 路由 ---------- */
  var routes = [
    {
      re: /^#?\/?$/,
      fn: function () {
        return shelfView();
      }
    },
    {
      re: /^#\/exam\/([^/?#]+)$/,
      fn: function (m) { return examView(decodeURIComponent(m[1])); }
    },
    {
      re: /^#\/textbook\/([^/?#]+)$/,
      fn: function (m) { return textbookView(decodeURIComponent(m[1])); }
    },
    {
      re: /^#\/design\/([^/?#]+)$/,
      fn: function (m) { return designIndexView(decodeURIComponent(m[1])); }
    },
    {
      re: /^#\/sim$/,
      fn: function () {
        return simIndexView();
      }
    },
    {
      re: /^#\/sim\/([^/?#]+)$/,
      fn: function (m) {
        return simView(decodeURIComponent(m[1]));
      }
    },
    {
      re: /^#\/book\/([^/?#]+)$/,
      fn: function (m) {
        return bookView(decodeURIComponent(m[1]));
      }
    },
    {
      re: /^#\/section\/([^/?#]+)\/([^/?#]+)$/,
      fn: function (m) { return sectionView(decodeURIComponent(m[1]), decodeURIComponent(m[2])); }
    },
    {
      re: /^#\/keypoints\/([^/?#]+)(?:\/([a-z]))?(?:\?[^#]*)?$/,
      fn: function (m) { return keypointsView(decodeURIComponent(m[1]), m[2] || ''); }
    },
    {
      re: /^#\/practice\/([^/?#]+)\/([^/?#]+)(?:\/([a-z]+))?(?:\?[^#]*)?$/,
      fn: function (m) {
        return practiceView(decodeURIComponent(m[1]), decodeURIComponent(m[2]), m[3]);
      }
    },
    {
      re: /^#\/xt\/([^/?#]+)(?:\/([^/?#]+))?(?:\?[^#]*)?$/,
      fn: function (m) {
        return m[2]
          ? xtUnitView(decodeURIComponent(m[1]), decodeURIComponent(m[2]))
          : xtView(decodeURIComponent(m[1]));
      }
    },
    {
      re: /^#\/lab\/([^/?#]+)(?:\/([^/?#]+))?(?:\/(\d+))?$/,
      fn: function (m) {
        return labView(decodeURIComponent(m[1]), m[2] ? decodeURIComponent(m[2]) : '', m[3]);
      }
    },
    {
      re: /^#\/formulas\/([^/?#]+)$/,
      fn: function (m) {
        return formulasView(decodeURIComponent(m[1]));
      }
    },
    {
      re: /^#\/wrong\/([^/?#]+)$/,
      fn: function (m) {
        return wrongView(decodeURIComponent(m[1]));
      }
    },
    {
      re: /^#\/notes\/([^/?#]+)(?:\/(\d+))?$/,
      fn: function (m) {
        return notesView(decodeURIComponent(m[1]), m[2]);
      }
    }
  ];

  function resolve() {
    var hash = location.hash || '#/';
    for (var i = 0; i < routes.length; i++) {
      var m = hash.match(routes[i].re);
      if (m) return routes[i].fn(m);
    }
    return null;
  }

  function navigate() {
    var result = resolve();
    if (!result) {
      if (location.hash !== '#/') {
        location.replace('#/');
        return;
      }
      result = shelfView();
    }

    cleanups.forEach(function (fn) {
      try {
        fn();
      } catch (e) {
        /* 清理失败不影响渲染 */
      }
    });
    cleanups = [];

    elTrail.innerHTML = trailHTML(result.trail || []);
    elMeta.textContent = result.meta || '';
    document.title = result.title || '期末复习';

    // 返回按钮：回到上一层（书页 / 书架）
    if (elBack) {
      var trail = result.trail || [];
      var parent = trail.length > 1 ? trail[trail.length - 2].href : '#/';
      var atRoot = (location.hash || '#/') === '#/' || (location.hash || '') === '';
      elBack.hidden = atRoot || !parent;
      elBack.setAttribute('data-href', parent || '#/');
    }
    syncNavWrong();

    elView.innerHTML = result.html;
    window.scrollTo(0, 0);

    if (result.mount) result.mount();
  }

  // 章节抽屉：一次只开一个，点开后再点收起
  document.addEventListener('click', function (e) {
    var head = e.target && e.target.closest ? e.target.closest('[data-acc]') : null;
    if (!head) return;
    e.preventDefault();
    var pid = head.getAttribute('data-acc');
    var panel = document.getElementById(pid);
    if (!panel) return;
    var isOpen = head.getAttribute('aria-expanded') === 'true';
    var scope = head.closest('[data-acc-scope]') || head.parentElement || document;
    Array.prototype.forEach.call(scope.querySelectorAll('[data-acc][aria-expanded="true"]'), function (h) {
      if (h === head) return;
      h.setAttribute('aria-expanded', 'false');
      var p = document.getElementById(h.getAttribute('data-acc'));
      if (p) p.hidden = true;
    });
    head.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    panel.hidden = isOpen;
  });

  var origNavigate = navigate;
  navigate = function () {
    origNavigate.apply(null, arguments);
    scheduleMarkWideMath();
  };
  window.addEventListener('hashchange', navigate);

  if (elBack) {
    elBack.addEventListener('click', function () {
      var target = elBack.getAttribute('data-href') || '#/';
      if (elBack.hidden) return;
      if (location.hash === target) {
        location.hash = '#/';
        return;
      }
      location.hash = target;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  restoreProg();
  onScroll();
  navigate();
})();
