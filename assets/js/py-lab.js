/* 代码练习台：逐行「跟着打」+ 打对一行自动出注解 + 提示 + 浏览器内运行（Skulpt）
   设计原则：不引入编辑器框架、不做实时语法分析，输入即校验，页面永远不卡。 */
(function () {
  'use strict';

  var SKULPT = 'assets/vendor/skulpt/skulpt.min.js';
  var STDLIB = 'assets/vendor/skulpt/skulpt-stdlib.js';
  var state = null; // 当前练习的运行时状态

  /* ---------- 小工具 ---------- */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 宽松比较：忽略首尾空白、行内多余空格、全角/半角引号差异
  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[\u2018\u2019\u201c\u201d]/g, function (c) {
        return /[\u2018\u2019]/.test(c) ? "'" : '"';
      })
      .replace(/\s+/g, '')
      .replace(/["']/g, '"');
  }

  var KEYWORDS = /^(def|class|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|import|from|as|with|try|except|finally|raise|pass|break|continue|lambda|global|nonlocal|assert|del|yield)$/;
  var BUILTINS = /^(print|len|range|input|int|float|str|list|dict|set|tuple|sum|max|min|abs|round|sorted|enumerate|zip|open|type|isinstance)$/;

  // 极简 Python 高亮：够用即可，绝不做完整词法分析
  function hl(code) {
    var out = '';
    var i = 0;
    var n = code.length;
    while (i < n) {
      var ch = code.charAt(i);
      if (ch === '#') {
        out += '<span class="py-cm">' + esc(code.slice(i)) + '</span>';
        break;
      }
      if (ch === '"' || ch === "'") {
        var q = ch;
        var j = i + 1;
        while (j < n && code.charAt(j) !== q) {
          if (code.charAt(j) === '\\') j += 2;
          else j += 1;
        }
        out += '<span class="py-str">' + esc(code.slice(i, Math.min(j + 1, n))) + '</span>';
        i = j + 1;
        continue;
      }
      if (/[0-9]/.test(ch) && !/[A-Za-z_]/.test(code.charAt(i - 1) || '')) {
        var k = i;
        while (k < n && /[0-9._]/.test(code.charAt(k))) k += 1;
        out += '<span class="py-num">' + esc(code.slice(i, k)) + '</span>';
        i = k;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        var w = i;
        while (w < n && /[A-Za-z0-9_]/.test(code.charAt(w))) w += 1;
        var word = code.slice(i, w);
        if (KEYWORDS.test(word)) out += '<span class="py-kw">' + esc(word) + '</span>';
        else if (BUILTINS.test(word)) out += '<span class="py-bi">' + esc(word) + '</span>';
        else out += esc(word);
        i = w;
        continue;
      }
      out += esc(ch);
      i += 1;
    }
    return out;
  }

  function indentOf(code) {
    var m = /^(\s*)/.exec(code);
    return m ? m[1] : '';
  }

  /* ---------- Skulpt：用到才加载 ---------- */

  var skulptState = 0; // 0 未加载 1 加载中 2 就绪 3 失败
  var skulptWaiters = [];

  function ensureSkulpt(cb) {
    if (skulptState === 2) return cb(null);
    if (skulptState === 3) return cb('运行引擎加载失败');
    skulptWaiters.push(cb);
    if (skulptState === 1) return;
    skulptState = 1;

    var s = document.createElement('script');
    s.src = SKULPT;
    s.onload = function () {
      var st = document.createElement('script');
      st.src = STDLIB;
      st.onload = function () {
        skulptState = 2;
        flush(null);
      };
      st.onerror = function () {
        skulptState = 3;
        flush('标准库加载失败');
      };
      document.head.appendChild(st);
    };
    s.onerror = function () {
      skulptState = 3;
      flush('引擎加载失败');
    };
    document.head.appendChild(s);
  }

  function flush(err) {
    var list = skulptWaiters;
    skulptWaiters = [];
    list.forEach(function (fn) {
      fn(err);
    });
  }

  function runPython(code, done) {
    ensureSkulpt(function (err) {
      if (err) return done(err, '');
      var out = '';
      try {
        if (!window.Sk) return done('引擎未就绪', '');
        window.Sk.configure({
          output: function (text) {
            out += text;
          },
          inputfun: function () {
            return window.prompt('程序在等待输入：') || '';
          },
          inputfunTakesPrompt: true,
          __future__: window.Sk.python3
        });
        var t0 = performance.now();
        window.Sk.importMainWithBody('<stdin>', false, code, true);
        var ms = Math.round(performance.now() - t0);
        done(null, out, ms);
      } catch (e) {
        var msg = '';
        try {
          msg = String((e && (e.toString ? e.toString() : e)) || '运行出错');
          if (window.Sk && window.Sk.uncaughtError) msg = window.Sk.uncaughtError(e);
        } catch (ignored) {
          msg = '运行出错';
        }
        done(msg, out);
      }
    });
  }

  /* ---------- 视图 ---------- */

  function exerciseById(id) {
    var list = (window.PY_LAB && window.PY_LAB.exercises) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0] || null;
  }

  function lineHTML(ex, ln, i, done, active) {
    var ind = indentOf(ln.code);
    var body = ln.code.slice(ind.length);
    return (
      '<li class="lab-line' + (done ? ' is-done' : '') + (active ? ' is-active' : '') + '" data-i="' + i + '">' +
      '<span class="lab-line__no">' + (i + 1) + '</span>' +
      '<span class="lab-line__code">' +
      (ind ? '<span class="lab-line__indent">' + esc(ind) + '</span>' : '') +
      (done
        ? '<code class="lab-line__done">' + hl(body) + '</code>'
        : '<input class="lab-line__input" data-i="' + i + '" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" placeholder="' +
          esc(body) + '" value="">') +
      '</span>' +
      '<span class="lab-line__tick" aria-hidden="true">' + (done ? '✓' : '') + '</span>' +
      '<p class="lab-line__note"' + (done ? '' : ' hidden') + '>' + esc(ln.note || '') + '</p>' +
      '</li>'
    );
  }

  function view(book, exId, chArg) {
    var pg = programById(exId);
    if (pg) return programPage(book, pg);
    if (exId === 'progs') return progsIndex(book, chArg);
    if (!exId) return labIndex(book);

    var ex = exerciseById(exId);
    if (!ex) {
      var progs = (window.PY_LAB && window.PY_LAB.programs) || [];
      if (!progs.length) return '<section class="page"><p>练习还没准备好。</p></section>';
    }
    if (!ex) return '<section class="page"><p>练习还没准备好。</p></section>';
    var list = (window.PY_LAB && window.PY_LAB.exercises) || [];

    var picker = list
      .map(function (e) {
        return '<a class="lab-pick' + (e.id === ex.id ? ' is-on' : '') + '" href="#/lab/' + esc(book.id) + '/' + esc(e.id) + '">' +
          '<span class="lab-pick__lv">' + esc(e.level) + '</span>' +
          '<span class="lab-pick__t">' + esc(e.title) + '</span>' +
          '</a>';
      })
      .join('');

    var lines = ex.lines
      .map(function (ln, i) {
        return lineHTML(ex, ln, i, true, false);
      })
      .join('');

    return (
      '<section class="page lab-page">' +
      '<header class="head">' +
      '<p class="eyebrow">代码知识 · Python</p>' +
      '<h1 class="display">' + esc(ex.title) + '</h1>' +
      '<p class="lede">' + esc(ex.goal) + '</p>' +
      '<p class="lede lab-tip">先读：每行代码下面是对这行的解释；读完点「运行」看输出，再对着改自己的写法。</p>' +
      '</header>' +

      '<div class="lab-picker" role="list">' + picker + '</div>' +

      '<div class="lab lab--read" data-lab="' + esc(ex.id) + '">' +
      '<div class="lab__head">' +
      '<span class="lab__dots"><i></i><i></i><i></i></span>' +
      '<span class="lab__file">main.py</span>' +
      '<span class="lab__mode">代码知识</span>' +
      '<span class="lab__prog">' + ex.lines.length + ' 行</span>' +
      '</div>' +
      '<ol class="lab__lines">' + lines + '</ol>' +
      '<div class="lab__hint" hidden><span class="lab__hint-label">提示</span><span class="lab__hint-body"></span></div>' +
      '<div class="lab__bar">' +
      '<button class="btn btn--primary" type="button" data-lab-run>运行这段代码</button>' +
      '<a class="btn btn--quiet" href="#/lab/' + esc(book.id) + '/progs">去做程序设计题 →</a>' +
      '</div>' +
      '</div>' +

      '<section class="lab-console">' +
      '<div class="con">' +
      '<div class="con__bar">' +
      '<span class="con__prompt" aria-hidden="true">&gt;_</span>' +
      '<span class="con__name">输出</span>' +
      '<span class="con__tag">stdout</span>' +
      '<button class="con__clear" type="button" data-con-clear>清空</button>' +
      '</div>' +
      '<pre class="con__body" data-con>还没有运行。点上面的「运行」看结果。</pre>' +
      '<div class="con__status"><span data-con-state>就绪</span>' +
      '<span class="con__ms" data-con-ms></span></div>' +
      '</div>' +
      '</section>' +

      '</section>'
    );
  }

  /* ---------- 交互 ---------- */

  function mount(book, exId, chArg) {
    var pg = programById(exId);
    if (pg) return programMount(book, pg);

    var ex = exerciseById(exId);
    var root = document.querySelector('.lab[data-lab]');
    if (!ex || !root) return;

    state = {
      ex: ex,
      done: ex.lines.map(function () {
        return false;
      }),
      hintAt: 0,
      t0: Date.now()
    };

    var linesEl = root.querySelector('.lab__lines');

    function refreshActive() {
      var inputs = linesEl.querySelectorAll('.lab-line__input');
      Array.prototype.forEach.call(linesEl.querySelectorAll('.lab-line'), function (li) {
        li.classList.remove('is-active');
      });
      var first = null;
      Array.prototype.forEach.call(inputs, function (inp) {
        var i = +inp.getAttribute('data-i');
        if (!state.done[i] && !first) first = inp;
      });
      if (first) {
        first.closest('.lab-line').classList.add('is-active');
        try {
          first.focus();
        } catch (e) {
          /* 移动端可能不给聚焦 */
        }
      }
    }

    function completeLine(i) {
      var li = linesEl.querySelector('.lab-line[data-i="' + i + '"]');
      if (!li) return;
      state.done[i] = true;
      li.classList.add('is-done');
      li.classList.remove('is-active');
      var ind = indentOf(ex.lines[i].code);
      var body = ex.lines[i].code.slice(ind.length);
      var slot = li.querySelector('.lab-line__code');
      var input = li.querySelector('.lab-line__input');
      if (input && slot) {
        slot.innerHTML =
          (ind ? '<span class="lab-line__indent">' + esc(ind) + '</span>' : '') +
          '<code class="lab-line__done">' + hl(body) + '</code>';
      }
      li.querySelector('.lab-line__tick').textContent = '✓';
      updateProg();
      var note = li.querySelector('.lab-line__note');
      if (note) note.hidden = false;
      li.classList.add('is-flash');
      setTimeout(function () {
        li.classList.remove('is-flash');
      }, 420);
      refreshActive();
    }

    function updateProg() {
      var el = document.querySelector('[data-lab-prog]');
      if (!el) return;
      var done = state.done.filter(Boolean).length;
      el.textContent = done + ' / ' + state.done.length;
      el.className = 'lab__prog' + (done === state.done.length ? ' is-done' : '');
    }

    function checkInput(inp) {
      var i = +inp.getAttribute('data-i');
      var ind = indentOf(ex.lines[i].code);
      var target = ex.lines[i].code.slice(ind.length);
      if (norm(inp.value) === norm(target)) completeLine(i);
    }

    linesEl.addEventListener('input', function (e) {
      var inp = e.target;
      if (!inp || !inp.classList.contains('lab-line__input')) return;
      checkInput(inp);
    });

    linesEl.addEventListener('keydown', function (e) {
      var inp = e.target;
      if (!inp || !inp.classList.contains('lab-line__input')) return;
      if (e.key === 'Tab') {
        e.preventDefault();
        var s = inp.selectionStart;
        inp.value = inp.value.slice(0, s) + '    ' + inp.value.slice(inp.selectionEnd);
        inp.selectionStart = inp.selectionEnd = s + 4;
        checkInput(inp);
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        var i = +inp.getAttribute('data-i');
        if (state.done[i]) {
          var next = linesEl.querySelector('.lab-line__input');
          if (next) next.focus();
        }
      }
    });

    // 允许直接粘贴整行
    linesEl.addEventListener('paste', function (e) {
      var inp = e.target;
      if (!inp || !inp.classList.contains('lab-line__input')) return;
      var text = (e.clipboardData || window.clipboardData).getData('text') || '';
      var firstLine = text.split(/\r?\n/)[0];
      if (!firstLine) return;
      e.preventDefault();
      var i = +inp.getAttribute('data-i');
      var ind = indentOf(ex.lines[i].code);
      var target = ex.lines[i].code.slice(ind.length);
      var trimmed = firstLine.replace(/^\s+/, '');
      inp.value = target.slice(0, Math.min(target.length, trimmed.length));
      checkInput(inp);
    });

    var hintBtn = root.querySelector('[data-lab-hint]');
    var hintBox = root.querySelector('.lab__hint');
    var hintBody = root.querySelector('.lab__hint-body');
    var hintCount = root.querySelector('.lab__hint-count');

    function currentIndex() {
      for (var i = 0; i < state.done.length; i++) if (!state.done[i]) return i;
      return state.done.length - 1;
    }

    if (hintBtn) {
      hintBtn.addEventListener('click', function () {
        var hints = ex.hints || [];
        if (!hints.length) return;
        var at = Math.min(state.hintAt, hints.length - 1);
        hintBox.hidden = false;
        hintBody.textContent = hints[at] || '';
        state.hintAt = Math.min(state.hintAt + 1, hints.length);
        hintCount.textContent = '(' + at + '/' + (hints.length - 1) + ')';
      });
    }

    var fillBtn = root.querySelector('[data-lab-fill]');
    if (fillBtn) {
      fillBtn.addEventListener('click', function () {
        var i = currentIndex();
        var li = linesEl.querySelector('.lab-line[data-i="' + i + '"]');
        var inp = li && li.querySelector('.lab-line__input');
        if (!inp) return;
        var ind = indentOf(ex.lines[i].code);
        inp.value = ex.lines[i].code.slice(ind.length);
        checkInput(inp);
        inp.blur();
      });
    }

    var conBody = document.querySelector('[data-con]');
    var conState = document.querySelector('[data-con-state]');
    var conMs = document.querySelector('[data-con-ms]');
    var conClear = document.querySelector('[data-con-clear]');
    var runBtn = root.querySelector('[data-lab-run]');

    function setConState(text, tone) {
      if (conState) {
        conState.textContent = text;
        conState.className = 'con__state' + (tone ? ' is-' + tone : '');
      }
    }

    function showOutput(text, err, ms) {
      if (conMs) conMs.textContent = ms ? ms + ' ms' : '';
      if (conBody) conBody.textContent = err ? '运行出错：' + err : (text || '（没有输出）');
      if (err) {
        setConState('运行出错', 'bad');
        return;
      }
      var want = ex.expect || [];
      var got = (text || '').replace(/\r/g, '').split('\n');
      if (got.length && got[got.length - 1] === '') got.pop();
      if (!want.length) {
        setConState('运行完成', 'ok');
        return;
      }
      var ok = got.length === want.length && got.every(function (l, i) {
        return l.trim() === String(want[i]).trim();
      });
      setConState(ok ? '输出与预期一致 ✓' : '输出和预期不一致', ok ? 'good' : 'bad');
    }

    if (conClear) {
      conClear.addEventListener('click', function () {
        if (conBody) conBody.textContent = '还没有运行。点上面的「运行」看结果。';
        if (conMs) conMs.textContent = '';
        setConState('就绪', '');
      });
    }

    if (runBtn) {
      runBtn.addEventListener('click', function () {
        var code = ex.lines
          .map(function (ln, i) {
            return ln.code;
          })
          .join('\n');
        if (conBody) conBody.textContent = '正在运行…';
        if (conMs) conMs.textContent = '';
        setConState('运行中', '');
        runPython(code, function (err, out, ms) {
          showOutput(out, err, ms);
        });
      });
    }

    var resetBtn = root.querySelector('[data-lab-reset]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        location.hash = '#/lab/' + book.id + '/' + ex.id;
        navigateHard();
      });
    }

    refreshActive();
  }

  /* ---------- 练习台首页（跟练 + 程序题） ---------- */
  // 兼容 expect / starter 写成字符串或数组两种数据形态
  function toLines(v) {
    if (Array.isArray(v)) return v;
    if (v == null) return [];
    return String(v).split('\n');
  }

  function progsIndex(book, chArg) {
    var chNo = +chArg || 0;
    var all = (window.PY_LAB && window.PY_LAB.programs) || [];
    var progs = chNo ? all.filter(function (p) { return +p.ch === chNo; }) : all;
    var isFinal = chNo === 4;
    var rows = progs.map(function (p) {
      return '<a class="entry" href="#/lab/' + esc(book.id) + '/' + esc(p.id) + '">' +
        '<span class="entry__num">程序</span>' +
        '<span class="entry__body">' +
        '<span class="entry__title">' + esc(p.title) + '</span>' +
        '<span class="entry__meta">自己写 · 写完点运行自动判对错</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>';
    }).join('');

    return (
      '<section class="page lab-page">' +
      '<header class="head">' +
      '<p class="eyebrow">' + (chNo ? '第 ' + chNo + ' 章 · ' + (isFinal ? '综合题' : '程序设计题') : '程序设计题') + ' · Python</p>' +
      '<h1 class="display">' + (chNo ? (isFinal ? '综合题' : '第 ' + chNo + ' 章 · 程序设计题') : '程序设计题') + '</h1>' +
      '<p class="lede">给要求和期望输出，<b>你自己写</b>；点「运行」后浏览器里直接执行，并和期望输出逐字比对。卡住点「提示」；实在没有头绪，点「看参考答案」——答案不会藏起来。</p>' +
      '</header>' +
      '<div class="group"><p class="group__label">共 ' + progs.length + ' 题' + (chNo ? ' · 本章' : '') + '</p>' +
      '<div class="entries">' + (rows || '<p class="topic__empty">还没有程序题。</p>') + '</div></div>' +
      '</section>'
    );
  }

  function labIndex(book) {
    var drills = (window.PY_LAB && window.PY_LAB.exercises) || [];
    var progs = (window.PY_LAB && window.PY_LAB.programs) || [];

    function row(id, lv, title, desc) {
      return '<a class="entry" href="#/lab/' + esc(book.id) + '/' + esc(id) + '">' +
        '<span class="entry__num">' + esc(lv) + '</span>' +
        '<span class="entry__body">' +
        '<span class="entry__title">' + esc(title) + '</span>' +
        '<span class="entry__meta">' + esc(desc) + '</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>';
    }

    var drillRows = drills.map(function (e) {
      return row(e.id, '知识', e.title, (e.lines ? e.lines.length + ' 行代码 · 逐行注解' : ''));
    }).join('');

    var progRows = progs.map(function (p) {
      return row(p.id, '程序', p.title, '自己写 · 写完运行自动判对错');
    }).join('');

    return (
      '<section class="page lab-page">' +
      '<header class="head">' +
      '<p class="eyebrow">代码知识 · Python</p>' +
      '<h1 class="display">代码知识</h1>' +
      '<p class="lede">每段代码下面逐行写着它做什么、坑在哪；点「运行」直接看输出。先把这些读熟，再去写程序设计题。</p>' +
      '</header>' +
      '<div class="group"><p class="group__label">第 1、2 章 · ' + drills.length + ' 段</p>' +
      '<div class="entries">' + drillRows + '</div></div>' +
      '<div class="group"><p class="group__label">接着练</p><div class="entries">' +
      '<a class="entry entry--key" href="#/lab/' + esc(book.id) + '/progs">' +
      '<span class="entry__num">程序</span>' +
      '<span class="entry__body"><span class="entry__title">程序设计题</span>' +
      '<span class="entry__meta">' + progs.length + ' 道 · 自己写，运行后自动判对错</span></span>' +
      '<span class="entry__arrow" aria-hidden="true">→</span></a>' +
      '</div></div>' +
      '</section>'
    );
  }

  /* ---------- 程序设计题（自己写，不跟打） ---------- */
  function programById(id) {
    var progs = (window.PY_LAB && window.PY_LAB.programs) || [];
    for (var i = 0; i < progs.length; i++) if (progs[i].id === id) return progs[i];
    return null;
  }

  function programPage(book, pg) {
    var progs = (window.PY_LAB && window.PY_LAB.programs) || [];
    var picker = progs
      .map(function (p) {
        return '<a class="lab-pick' + (p.id === pg.id ? ' is-on' : '') + '" href="#/lab/' + esc(book.id) + '/' + esc(p.id) + '">' +
          '<span class="lab-pick__lv">' + esc(p.level || '程序题') + '</span>' +
          '<span class="lab-pick__t">' + esc(p.title) + '</span>' +
          '</a>';
      })
      .join('');

    var expect = toLines(pg.expect).join('\n');

    return (
      '<section class="page lab-page">' +
      '<header class="head">' +
      '<p class="eyebrow">程序设计题 · Python</p>' +
      '<h1 class="display">' + esc(pg.title) + '</h1>' +
      '<p class="lede">' + esc(pg.goal) + '</p>' +
      '</header>' +

      '<div class="lab-picker" role="list">' + picker + '</div>' +

      '<div class="py-task">' +
      '<div class="py-task__expect"><b>期望输出</b><pre>' + esc(expect) + '</pre></div>' +
      '<div class="ed" data-ped></div>' +
      '<div class="py-task__bar">' +
      '<button class="btn btn--primary" type="button" data-pg-run>运行</button>' +
      '<button class="btn" type="button" data-pg-hint>提示</button>' +
      '<button class="btn" type="button" data-pg-reset>重置代码</button>' +
      '<button class="btn btn--quiet" type="button" data-pg-answer>看参考答案</button>' +
      '</div>' +
      '<div class="py-task__hint" data-pg-hintbox hidden></div>' +
      '<details class="py-task__ref">' +
      '<summary>看参考答案（自己写不出来就直接看）</summary>' +
      '<pre>' + esc(pg.solution || '') + '</pre>' +
      '</details>' +
      '</div>' +

      '<section class="lab-console">' +
      '<div class="con">' +
      '<div class="con__bar">' +
      '<span class="con__prompt" aria-hidden="true">&gt;_</span>' +
      '<span class="con__name">输出</span>' +
      '<span class="con__tag">stdout</span>' +
      '<button class="con__clear" type="button" data-con-clear>清空</button>' +
      '</div>' +
      '<pre class="con__body" data-con>还没有运行。写完点「运行」。</pre>' +
      '<div class="con__status"><span data-con-state>就绪</span>' +
      '<span class="con__ms" data-con-ms></span></div>' +
      '</div>' +
      '</section>' +

      '</section>'
    );
  }

  // 输出判定：先严格，再宽松（格式/空格/大小写/数字写法不同不算错）
  function judgeOutput(got, want) {
    var g = String(got == null ? '' : got);
    var w = String(want == null ? '' : want);
    function lines(t) {
      return t.split('\n').map(function (l) { return l.replace(/\s+$/, ''); })
        .filter(function (l, i, arr) { return l !== '' || i < arr.length - 1; });
    }
    function flat(t) {
      return t.split('\n').map(function (l) {
        return l.trim().replace(/\s+/g, ' ');
      }).filter(Boolean).join('\n');
    }
    if (lines(g).join('\n').trim() === lines(w).join('\n').trim()) return { ok: true, kind: 'exact' };
    if (flat(g).toLowerCase() === flat(w).toLowerCase()) return { ok: true, kind: 'loose' };
    // 数字序列 + 文字序列都比较：允许 32 / 32.0、22.0 / 22、全角空格等差异
    function tokens(t) {
      var nums = [], words = [];
      String(t).replace(/[-+]?\d+(?:\.\d+)?/g, function (m) {
        nums.push(parseFloat(m));
        return ' ';
      }).replace(/[A-Za-z_]+/g, function (m) { words.push(m.toLowerCase()); return ' '; });
      return { nums: nums, words: words };
    }
    var gt = tokens(g), wt = tokens(w);
    if (gt.nums.length === wt.nums.length && gt.words.join(',') === wt.words.join(',')) {
      var same = gt.nums.every(function (n, i) { return Math.abs(n - wt.nums[i]) < 1e-6; });
      if (same && gt.nums.length) return { ok: true, kind: 'numbers' };
    }
    return { ok: false, kind: 'bad' };
  }

  function programMount(book, pg) {
    var host = document.querySelector('[data-ped]');
    if (!host || !window.pyEditor) return;

    var conBody = document.querySelector('[data-con]');
    var conState = document.querySelector('[data-con-state]');
    var conMs = document.querySelector('[data-con-ms]');
    var hintBox = document.querySelector('[data-pg-hintbox]');
    var attempts = 0;

    function revealRef() {
      var det = document.querySelector('.py-task__ref');
      if (!det) return;
      det.open = true;
      det.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    var ansBtn = document.querySelector('[data-pg-answer]');
    if (ansBtn) ansBtn.addEventListener('click', revealRef);

    function setState(text, tone) {
      if (!conState) return;
      conState.textContent = text;
      conState.className = 'con__state' + (tone ? ' is-' + tone : '');
    }

    function show(out, err, ms) {
      if (conMs) conMs.textContent = ms ? ms + ' ms' : '';
      if (err) {
        conBody.textContent = '运行出错：' + err;
        setState('运行出错', 'bad');
        return false;
      }
      conBody.textContent = out || '（没有输出）';
      var want = toLines(pg.expect).join('\n').trim();
      var verdict = judgeOutput(out, want);
      if (verdict.ok) {
        setState(verdict.kind === 'exact' ? '输出与预期一致 ✓' : '结果对得上（格式略有不同）✓', 'good');
      } else {
        attempts += 1;
        setState('输出和预期不一致，再对一下' + (attempts >= 3 ? '（参考答案已展开）' : ''), 'bad');
        if (attempts >= 3) revealRef();
      }
      return verdict.ok;
    }

    var ed = window.pyEditor.mount(host, {
      value: pg.starter || '',
      onRun: function (code, done) {
        runPython(code, function (err, out, ms) {
          show(out, err, ms);
          if (typeof done === 'function') done(ms);
        });
      }
    });

    var hintAt = 0;
    document.querySelector('[data-pg-run]').addEventListener('click', function () { ed.run(); });
    document.querySelector('[data-pg-reset]').addEventListener('click', function () {
      ed.val(pg.starter || '');
      setState('已重置', 'ok');
    });
    document.querySelector('[data-pg-hint]').addEventListener('click', function () {
      var hints = pg.hints || [];
      if (!hints.length) return;
      var at = Math.min(hintAt, hints.length - 1);
      hintBox.hidden = false;
      hintBox.textContent = '提示 ' + (at + 1) + '/' + hints.length + '：' + hints[at];
      hintAt = Math.min(hintAt + 1, hints.length);
    });
    var clearBtn = document.querySelector('[data-con-clear]');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      conBody.textContent = '还没有运行。写完点「运行」。';
      setState('就绪', '');
      if (conMs) conMs.textContent = '';
    });
  }

  function navigateHard() {
    // 让路由重新渲染（复用 app.js 的 hashchange 监听）
    var h = location.hash;
    location.hash = '#/';
    setTimeout(function () {
      location.hash = h;
    }, 0);
  }

  window.pyLab = { view: view, mount: mount };
})();
