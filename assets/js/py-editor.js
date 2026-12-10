/* Python 编辑器组件（简易 IDE：语法高亮 + 行号 + Tab/回车缩进 + Ctrl+Enter 运行）
   用法：pyEditor.mount(hostEl, { value, onRun(code), readOnly })
   不依赖任何第三方库，纯 <pre> + <textarea> 叠层实现。 */
(function () {
  var KW = '(?:and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with|yield)';
  var CONST = '(?:True|False|None)';
  var BUILTIN = '(?:print|len|range|int|str|float|bool|list|dict|set|tuple|sum|sorted|reversed|enumerate|zip|map|filter|open|input|isinstance|type|max|min|abs|round|any|all|format|repr|id|dir|help)';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // 逐行高亮：先切出字符串/注释，避免关键字被误伤
  function highlightLine(line) {
    var out = '';
    var i = 0;
    var n = line.length;
    while (i < n) {
      var ch = line[i];
      // 注释
      if (ch === '#') {
        out += '<span class="tok-com">' + esc(line.slice(i)) + '</span>';
        break;
      }
      // 字符串（含三引号、f-string、转义）
      if (ch === '"' || ch === "'") {
        var q = ch;
        var triple = line.slice(i, i + 3) === q + q + q;
        var j = i + (triple ? 3 : 1);
        while (j < n) {
          if (line[j] === '\\') { j += 2; continue; }
          if (triple ? line.slice(j, j + 3) === q + q + q : line[j] === q) { j += triple ? 3 : 1; break; }
          j++;
        }
        var raw = line.slice(i, j);
        var cls = /^[fFbBrRuU]{0,2}['"]/.test(raw) ? 'tok-str' : 'tok-str';
        // 前缀（f/r/b/u）单独染成关键字色
        var m = raw.match(/^([fFrRbBuU]+)([\s\S]*)$/);
        if (m) out += '<span class="tok-pre">' + esc(m[1]) + '</span><span class="' + cls + '">' + esc(m[2]) + '</span>';
        else out += '<span class="' + cls + '">' + esc(raw) + '</span>';
        i = j;
        continue;
      }
      // 数字
      if (/[0-9]/.test(ch) && !/[A-Za-z_]/.test(line[i - 1] || '')) {
        var k = i;
        while (k < n && /[0-9a-fA-FxXoObB._]/.test(line[k])) k++;
        out += '<span class="tok-num">' + esc(line.slice(i, k)) + '</span>';
        i = k;
        continue;
      }
      // 标识符 / 关键字
      if (/[A-Za-z_]/.test(ch)) {
        var w = i;
        while (w < n && /[A-Za-z0-9_]/.test(line[w])) w++;
        var word = line.slice(i, w);
        var isCall = /^\s*\(/.test(line.slice(w));
        var reK = new RegExp('^' + KW + '$');
        var reC = new RegExp('^' + CONST + '$');
        var reB = new RegExp('^' + BUILTIN + '$');
        var cls2 = reK.test(word) ? 'tok-kw' : reC.test(word) ? 'tok-const' : reB.test(word) ? 'tok-fn' : (isCall ? 'tok-fn' : '');
        out += cls2 ? '<span class="' + cls2 + '">' + esc(word) + '</span>' : esc(word);
        i = w;
        continue;
      }
      // 运算符
      if ('=+-*/%<>!&|^~'.indexOf(ch) >= 0) {
        var p = i;
        while (p < n && '=+-*/%<>!&|^~'.indexOf(line[p]) >= 0) p++;
        out += '<span class="tok-op">' + esc(line.slice(i, p)) + '</span>';
        i = p;
        continue;
      }
      out += esc(ch);
      i++;
    }
    return out;
  }

  function highlight(code) {
    return String(code == null ? '' : code).split('\n').map(highlightLine).join('\n');
  }

  function mount(host, opts) {
    if (!host || host.getAttribute('data-mounted') === '1') return host.__ed;
    opts = opts || {};
    host.setAttribute('data-mounted', '1');
    host.classList.add('ed');

    var value = opts.value || '';
    host.innerHTML =
      '<div class="ed__head">' +
      '<span class="ed__dots"><i></i><i></i><i></i></span>' +
      '<span class="ed__file">main.py</span>' +
      '<span class="ed__lang">Python 3</span>' +
      '<button class="ed__run" type="button" data-ed-run>▶ 运行</button>' +
      '</div>' +
      '<div class="ed__body">' +
      '<div class="ed__gutter" data-ed-gutter></div>' +
      '<div class="ed__code">' +
      '<pre class="ed__hl" data-ed-hl aria-hidden="true"></pre>' +
      '<textarea class="ed__ta" data-ed-ta spellcheck="false" wrap="off" autocapitalize="off" autocorrect="off" autocomplete="off"></textarea>' +
      '</div>' +
      '</div>' +
      '<div class="ed__status">' +
      '<span data-ed-pos>行 1，列 1</span>' +
      '<span>UTF-8</span>' +
      '<span>Tab = 4 空格</span>' +
      '<span class="ed__status-ms" data-ed-ms></span>' +
      '</div>';

    var ta = host.querySelector('[data-ed-ta]');
    var hl = host.querySelector('[data-ed-hl]');
    var gutter = host.querySelector('[data-ed-gutter]');
    var posEl = host.querySelector('[data-ed-pos]');
    var msEl = host.querySelector('[data-ed-ms]');
    var runBtn = host.querySelector('[data-ed-run]');

    ta.value = value;

    function rows() {
      return ta.value.split('\n').length;
    }

    function paint() {
      var code = ta.value;
      hl.innerHTML = highlight(code) + '\n';
      var lines = code.split('\n').length;
      var html = '';
      for (var i = 1; i <= Math.max(lines, 12); i++) html += '<span>' + i + '</span>';
      gutter.innerHTML = html;
      syncScroll();
    }

    function syncScroll() {
      hl.scrollTop = ta.scrollTop;
      hl.scrollLeft = ta.scrollLeft;
      gutter.scrollTop = ta.scrollTop;
    }

    function caret() {
      var v = ta.value.slice(0, ta.selectionStart).split('\n');
      var line = v.length;
      var col = v[v.length - 1].length + 1;
      posEl.textContent = '行 ' + line + '，列 ' + col;
    }

    function insert(text, caretShift) {
      var s = ta.selectionStart;
      var e = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + text + ta.value.slice(e);
      var at = s + (caretShift == null ? text.length : caretShift);
      ta.selectionStart = ta.selectionEnd = at;
      paint();
      caret();
    }

    ta.addEventListener('input', function () { paint(); caret(); });
    ta.addEventListener('click', caret);
    ta.addEventListener('keyup', caret);
    ta.addEventListener('scroll', syncScroll);

    function markCur() {
      var upto = String(ta.value).slice(0, ta.selectionStart);
      var idx = upto.split('\n').length - 1;
      Array.prototype.forEach.call(gutter.querySelectorAll('span'), function (sp, i) {
        sp.classList.toggle('is-cur', i === idx);
      });
    }
    // 输入/按键后也同步一次：内容变高时浏览器会自己滚，滚动事件偶尔不触发
    ['input', 'keyup', 'click', 'focus'].forEach(function (ev) {
      ta.addEventListener(ev, function () {
        syncScroll();
        markCur();
        if (typeof onState === 'function') onState();
      });
    });
    markCur();

    ta.addEventListener('keydown', function (ev) {
      if (ev.key === 'Tab') {
        ev.preventDefault();
        insert('    ');
        return;
      }
      if (ev.key === 'Enter') {
        // 自动缩进：沿用上一行缩进，若以冒号结尾再多缩进一级
        var s = ta.selectionStart;
        var before = ta.value.slice(0, s);
        var lineStart = before.lastIndexOf('\n') + 1;
        var cur = before.slice(lineStart);
        var ind = (cur.match(/^[ \t]*/) || [''])[0];
        var trimmed = cur.trim();
        var extra = /:\s*$/.test(trimmed) ? '    ' : '';
        if (trimmed === '') { extra = ''; ind = ''; }
        ev.preventDefault();
        insert('\n' + ind + extra);
        return;
      }
      if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
        ev.preventDefault();
        fire();
        return;
      }
      if (ev.key === 'Backspace') {
        // 光标前是 4 空格缩进时整体删掉
        var s2 = ta.selectionStart;
        if (s2 === ta.selectionEnd && s2 >= 4) {
          var head = ta.value.slice(0, s2);
          if (/(^|\n)    $/.test(head)) {
            ev.preventDefault();
            ta.value = ta.value.slice(0, s2 - 4) + ta.value.slice(s2);
            ta.selectionStart = ta.selectionEnd = s2 - 4;
            paint();
            caret();
          }
        }
      }
    });

    function fire() {
      if (typeof opts.onRun !== 'function') return;
      var t0 = performance.now();
      var ms = 0;
      opts.onRun(ta.value, function (elapsed) {
        ms = elapsed;
        if (msEl) msEl.textContent = ms ? ms + ' ms' : '';
      });
      ms = Math.max(1, Math.round(performance.now() - t0));
      if (msEl) msEl.textContent = ms + ' ms';
    }

    runBtn.addEventListener('click', fire);

    paint();
    caret();

    var api = {
      get value() { return ta.value; },
      set value(v) { ta.value = v; paint(); caret(); },
      val: function (v) {
        if (v === undefined) return ta.value;
        ta.value = v;
        paint();
        caret();
        return v;
      },
      focus: function () { ta.focus(); },
      run: fire
    };
    host.__ed = api;
    return api;
  }

  window.pyEditor = { mount: mount, highlight: highlight };
})();
