/* 电子技术「复习要点」：30 条（数字 9 + 逻辑代数 7 + 模拟 14）
   - 每条：标题 + 一句 gist + 可展开的要点 + 直接去题库练（按 tags 匹配）
   - 三个小互动：数制分组(4 位一组) / 卡诺图找 1 / 负反馈 ri ro 四象限 */
(function () {
  var KEY = window.EDA_KEYPOINTS || [];

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---- 题库匹配：tags → 题（最多 3 道） ---- */
  function matchQuestions(book, tags) {
    var hits = [];
    (book.chapters || []).forEach(function (ch) {
      (ch.questions || []).forEach(function (q, i) {
        var stem = String(q.stem || '');
        var body = [stem, (q.options || []).map(function (o) { return o.text; }).join(' '), q.analysis || ''].join(' ');
        var score = 0;
        tags.forEach(function (t) {
          if (stem.indexOf(t) >= 0) score += 2;
          else if (body.indexOf(t) >= 0) score += 1;
        });
        if (!score) return;
        // 长综合题（一份卷里串联很多小题）降权，避免“什么都匹配”
        if (stem.length > 140 && score < 3) return;
        hits.push({ q: q, ch: ch.no, i: i, score: score, len: stem.length });
      });
    });
    hits.sort(function (a, b) { return b.score - a.score || a.len - b.len; });
    if (hits.length < 2) {
      // 兜底：按关键词逐个放宽，凑够 3 道，避免某条要点只剩一道题
      tags.forEach(function (t) {
        if (hits.length >= 3) return;
        (book.chapters || []).forEach(function (ch) {
          (ch.questions || []).forEach(function (q, i) {
            if (hits.length >= 3) return;
            var stem = String(q.stem || '');
            if (stem.indexOf(t) < 0) return;
            if (hits.some(function (h) { return h.q === q; })) return;
            hits.push({ q: q, ch: ch.no, i: i, score: 1, len: stem.length });
          });
        });
      });
    }
    return hits.slice(0, 3);
  }

  /* ---- 小互动 1：卡诺图找 1 ---- */
  /* 3 变量卡诺图（标准画法）：列 = BC 格雷码 00/01/11/10，行 = A(0/1)，
     左上角斜线分区；每格标最小项编号与 0/1；拖框圈组，圈里必须全是 1。 */
  var KM_COLS = ['00', '01', '11', '10'];      // BC
  var KM_BC = [0, 1, 3, 2];                    // 列 → BC 数值
  var KM_ROUNDS = [
    { ones: [4, 5, 7, 6], need: 1, expr: 'F = A', why: 'A=1 这一整行都是 1，B、C 都在变，只剩 A。' },
    { ones: [0, 1, 2, 3], need: 1, expr: "F = A′", why: 'A=0 这一整行都是 1，B、C 被消掉，只剩 A 的反。' },
    { ones: [1, 3, 5, 7], need: 1, expr: 'F = C', why: 'BC=01 和 11 两列连成 2×2（竖着跨两行），A、B 被消掉，只剩 C。' }
  ];
  var KM_GEOM = { cw: 64, ch: 54, left: 34, head: 28, pad: 6 };

  function kmM(r, c) { return r * 4 + KM_BC[c]; }
  function kmRC(m) {
    var bc = ((m >> 1) & 1) * 2 + (m & 1);
    return { r: (m >> 2) & 1, c: bc === 0 ? 0 : bc === 1 ? 1 : bc === 3 ? 2 : 3 };
  }

  function kmapWidget() {
    var idx = 0, groups = [], drag = null, done = false, msg = '', ok = false;

    function g() { return KM_GEOM; }
    function cellXY(r, c) {
      var G = g();
      return { x: G.pad + G.left + c * G.cw, y: G.pad + G.head + r * G.ch };
    }
    function svg() {
      var G = g(), W = G.pad * 2 + G.left + 4 * G.cw, H = G.pad * 2 + G.head + 2 * G.ch;
      var R = KM_ROUNDS[idx];
      var out = '<svg class="km__svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="三变量卡诺图">';
      // 坐标轴：左上斜线分区
      out += '<path d="M' + G.pad + ' ' + (G.pad + G.head) + ' L' + (G.pad + G.left) + ' ' + G.pad +
             '" stroke="currentColor" stroke-opacity=".38" fill="none"/>';
      out += '<text class="kmt kmt--ax" x="' + (G.pad + 4) + '" y="' + (G.pad + G.head + 12) + '">A</text>';
      out += '<text class="kmt kmt--ax" x="' + (G.pad + G.left - 6) + '" y="' + (G.pad + 13) +
             '" text-anchor="end">BC</text>';
      // 列标题
      KM_COLS.forEach(function (v, c) {
        var p = cellXY(0, c);
        out += '<text class="kmt kmt--head" x="' + (p.x + G.cw / 2) + '" y="' + (G.pad + 22) +
               '" text-anchor="middle">' + v + '</text>';
      });
      // 行标题
      ['0', '1'].forEach(function (v, r) {
        var p = cellXY(r, 0);
        out += '<text class="kmt kmt--head" x="' + (G.pad + G.left / 2) + '" y="' + (p.y + G.ch / 2 + 5) +
               '" text-anchor="middle">' + v + '</text>';
      });
      // 格
      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 4; c++) {
          var m = kmM(r, c), p = cellXY(r, c), on = R.ones.indexOf(m) >= 0;
          out += '<g class="kmc" data-r="' + r + '" data-c="' + c + '">';
          out += '<rect x="' + p.x + '" y="' + p.y + '" width="' + G.cw + '" height="' + G.ch +
                 '" class="kmc__bg' + (on ? ' is-on' : '') + '"/>';
          out += '<text class="kmt kmt--m" x="' + (p.x + 6) + '" y="' + (p.y + 14) + '">m' + m + '</text>';
          if (on) out += '<text class="kmt kmt--v" x="' + (p.x + G.cw - 10) + '" y="' + (p.y + G.ch / 2 + 7) +
                 '" text-anchor="end">1</text>';
          out += '</g>';
        }
      }
      // 已圈出的组
      groups.forEach(function (gp, gi) {
        var r0 = Math.min(gp.r0, gp.r1), r1 = Math.max(gp.r0, gp.r1);
        var c0 = Math.min(gp.c0, gp.c1), c1 = Math.max(gp.c0, gp.c1);
        var p0 = cellXY(r0, c0);
        out += '<rect class="kmg" data-kmg="' + gi + '" x="' + (p0.x + 5) + '" y="' + (p0.y + 5) +
               '" width="' + (G.cw * (c1 - c0 + 1) - 10) + '" height="' + (G.ch * (r1 - r0 + 1) - 10) +
               '" rx="10"/>';
      });
      // 拖动预览
      if (drag) {
        var r0 = Math.min(drag.r0, drag.r1), r1 = Math.max(drag.r0, drag.r1);
        var c0 = Math.min(drag.c0, drag.c1), c1 = Math.max(drag.c0, drag.c1);
        var p = cellXY(r0, c0);
        out += '<rect class="kmg kmg--pre" x="' + (p.x + 5) + '" y="' + (p.y + 5) +
               '" width="' + (G.cw * (c1 - c0 + 1) - 10) + '" height="' + (G.ch * (r1 - r0 + 1) - 10) + '" rx="10"/>';
      }
      // 外框压住格线，像教材那样有边框
      out += '<rect x="' + (G.pad + G.left) + '" y="' + (G.pad + G.head) + '" width="' + (4 * G.cw) +
             '" height="' + (2 * G.ch) + '" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="1.2"/>';
      out += '</svg>';
      return out;
    }

    function frame() {
      var R = KM_ROUNDS[idx];
      return '' +
        '<div class="km">' +
          '<div class="km__head"><b>卡诺图小游戏</b>' +
            '<span>第 ' + (idx + 1) + ' / ' + KM_ROUNDS.length + ' 题 · 拖框圈 1，圈越大项越短</span></div>' +
          '<div class="km__body">' + svg() + '</div>' +
          '<p class="km__legend">格内 mᵢ 是最小项编号，深色 = 1；拖框圈住相邻的 1，圈越大消掉的变量越多。</p>' +
          '<div class="km__bar">' +
            '<button class="btn btn--tiny" data-km-check type="button">检查</button>' +
            '<button class="btn btn--tiny btn--ghost" data-km-clear type="button">清空圈</button>' +
            '<span class="km__res' + (ok ? ' is-ok' : (msg ? ' is-bad' : '')) + '" data-km-res>' + msg + '</span>' +
          '</div>' +
        '</div>';
    }

    function commit(d) {
      var R = KM_ROUNDS[idx];
      var r0 = Math.min(d.r0, d.r1), r1 = Math.max(d.r0, d.r1);
      var c0 = Math.min(d.c0, d.c1), c1 = Math.max(d.c0, d.c1);
      var bad = false;
      for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) if (R.ones.indexOf(kmM(r, c)) < 0) bad = true;
      if (bad) { msg = '圈里混进了 0 —— 只有相邻的 1 才能圈在一起。'; return; }
      if ((r1 - r0 + 1) * (c1 - c0 + 1) < 2) { msg = '至少圈 2 格，单格不是最简。'; return; }
      var dup = groups.some(function (x) {
        return Math.min(x.r0, x.r1) === r0 && Math.max(x.r0, x.r1) === r1 &&
               Math.min(x.c0, x.c1) === c0 && Math.max(x.c0, x.c1) === c1;
      });
      if (dup) return;
      groups.push({ r0: r0, r1: r1, c0: c0, c1: c1 });
      msg = '';
    }

    function covered() {
      var R = KM_ROUNDS[idx], seen = {};
      groups.forEach(function (gp) {
        for (var r = Math.min(gp.r0, gp.r1); r <= Math.max(gp.r0, gp.r1); r++)
          for (var c = Math.min(gp.c0, gp.c1); c <= Math.max(gp.c0, gp.c1); c++) seen[kmM(r, c)] = 1;
      });
      return R.ones.every(function (m) { return seen[m]; });
    }

    function check() {
      var R = KM_ROUNDS[idx];
      if (!groups.length) { msg = '还没圈呢：按住鼠标拖一个框。'; return false; }
      if (!covered()) { msg = '还有 1 没被圈进去。'; return false; }
      if (groups.length > R.need) { msg = '圈数偏多：能用更少的圈覆盖吗？'; return false; }
      ok = true;
      msg = '对了：' + R.expr + ' —— ' + R.why;
      return true;
    }

    function bind(host) {
      var box = host;
      var body = box.querySelector('.km__body');
      if (!body) return;

      function paint() {
        body.innerHTML = svg();
        var res = box.querySelector('[data-km-res]');
        if (res) {
          res.textContent = msg;
          res.className = 'km__res' + (ok ? ' is-ok' : (msg ? ' is-bad' : ''));
        }
      }

      body.addEventListener('pointerdown', function (e) {
        var gEl = e.target.closest('[data-kmg]');
        if (gEl && !gEl.classList.contains('kmg--pre')) {
          groups.splice(+gEl.getAttribute('data-kmg'), 1); msg = ''; ok = false; paint(); return;
        }
        var c = e.target.closest('[data-r]');
        if (!c) return;
        drag = { r0: +c.getAttribute('data-r'), c0: +c.getAttribute('data-c'),
                 r1: +c.getAttribute('data-r'), c1: +c.getAttribute('data-c') };
        try { body.setPointerCapture(e.pointerId); } catch (err) {}
        paint();
      });
      body.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var el = document.elementFromPoint(e.clientX, e.clientY);
        var c = el && el.closest ? el.closest('[data-r]') : null;
        if (!c || !body.contains(c)) return;
        var r = +c.getAttribute('data-r'), col = +c.getAttribute('data-c');
        if (r === drag.r1 && col === drag.c1) return;
        drag.r1 = r; drag.c1 = col; paint();
      });
      body.addEventListener('pointerup', function () {
        if (!drag) return;
        commit(drag); drag = null; paint();
      });
      body.addEventListener('pointercancel', function () { drag = null; paint(); });

      function onBoxClick(e) {
        if (e.target.closest('[data-km-clear]')) { groups = []; msg = ''; ok = false; paint(); return; }
        if (e.target.closest('[data-km-check]')) {
          if (check()) {
            paint();
            setTimeout(function () {
              idx = (idx + 1) % KM_ROUNDS.length;
              groups = []; msg = ''; ok = false; drag = null;
              box.innerHTML = frame();
              bind(box);
            }, 1900);
          } else paint();
        }
      }
      if (box.__kmClick) box.removeEventListener('click', box.__kmClick);
      box.__kmClick = onBoxClick;
      box.addEventListener('click', onBoxClick);
    }

    return { html: frame(), bind: bind };
  }

  /* ---- 小互动 2：负反馈四象限 ---- */
  var FB = [
    { k: '串联电压', ri: 1, ro: -1, tip: '串得越大、电压把输出压得更稳' },
    { k: '串联电流', ri: 1, ro: 1, tip: '串联抬输入、电流抬输出' },
    { k: '并联电压', ri: -1, ro: -1, tip: '并联压输入、电压压输出' },
    { k: '并联电流', ri: -1, ro: 1, tip: '并联压输入、电流抬输出' }
  ];

  function fbWidget() {
    var btns = FB.map(function (f, i) {
      return '<button class="fb__b' + (i === 0 ? ' is-on' : '') + '" data-fb="' + i + '" type="button">' + f.k + '</button>';
    }).join('');
    return '' +
      '<div class="fb" data-fb-widget>' +
        '<div class="km__head"><b>负反馈 · 四象限</b><span>点一种，看 r<sub>i</sub>、r<sub>o</sub> 往哪走</span></div>' +
        '<div class="fb__bs">' + btns + '</div>' +
        '<div class="fb__out">' +
          '<div class="fb__row"><span>输入电阻 r<sub>i</sub></span><b data-fb-ri>↑</b></div>' +
          '<div class="fb__row"><span>输出电阻 r<sub>o</sub></span><b data-fb-ro>↓</b></div>' +
          '<p class="fb__tip" data-fb-tip>' + FB[0].tip + '</p>' +
        '</div>' +
      '</div>';
  }

  function bindFb(host) {
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fb]');
      if (!b) return;
      var f = FB[+b.getAttribute('data-fb')];
      host.querySelectorAll('[data-fb]').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      var ri = host.querySelector('[data-fb-ri]');
      var ro = host.querySelector('[data-fb-ro]');
      ri.textContent = f.ri > 0 ? '↑' : '↓';
      ro.textContent = f.ro > 0 ? '↑' : '↓';
      ri.className = f.ri > 0 ? 'is-up' : 'is-down';
      ro.className = f.ro > 0 ? 'is-up' : 'is-down';
      host.querySelector('[data-fb-tip]').textContent = f.tip;
    });
  }

  /* ---- 小互动 3：二进制分组 ---- */
  function nbaseWidget() {
    return '' +
      '<div class="nb" data-nb-widget>' +
        '<div class="km__head"><b>4 位一组</b><span>点一下，把二进制拆成十六进制</span></div>' +
        '<div class="nb__io"><code>1011 1010 0110</code>' +
          '<button class="btn btn--tiny" data-nb-go type="button">拆</button>' +
          '<span class="nb__out" data-nb-out>B A 6</span>' +
        '</div>' +
        '<p class="nb__tip">从右往左，每 4 位换一个十六进制数字；不足 4 位在左边补 0。</p>' +
      '</div>';
  }

  function bindNb(host) {
    host.addEventListener('click', function (e) {
      if (!e.target.closest('[data-nb-go]')) return;
      var out = host.querySelector('[data-nb-out]');
      out.textContent = 'B A 6';
      out.classList.add('is-flash');
      setTimeout(function () { out.classList.remove('is-flash'); }, 500);
    });
  }

  /* 小互动 0：按表达式填卡诺图 */
  var FILL_ROUNDS = [
    { expr: 'F = A + BC', ones: [3, 4, 5, 6, 7], why: 'A=1 的整行（m4~m7）再并上 BC=11 那一列（m3、m7），所以是 5 个格。' },
    { expr: 'F = A ⊕ B', ones: [1, 2, 4, 7], why: 'A 与 B 不相等的四格：m1(A0B0C1)、m2(A0B1C0)、m4(A1B0C0)、m7(A1B1C1)。' },
    { expr: "F = A′C′", ones: [0, 2], why: 'A=0 且 C=0：BC=00 的 m0、BC=10 的 m2。' }
  ];

  function fillWidget() {
    var idx = 0, picked = {}, msg = '', ok = false;

    function svg() {
      var G = KM_GEOM, W = G.pad * 2 + G.left + 4 * G.cw, H = G.pad * 2 + G.head + 2 * G.ch;
      function xy(r, c) { return { x: G.pad + G.left + c * G.cw, y: G.pad + G.head + r * G.ch }; }
      var out = '<svg class="km__svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="按表达式填卡诺图">';
      out += '<path d="M' + G.pad + ' ' + (G.pad + G.head) + ' L' + (G.pad + G.left) + ' ' + G.pad +
             '" stroke="currentColor" stroke-opacity=".38" fill="none"/>';
      out += '<text class="kmt kmt--ax" x="' + (G.pad + 4) + '" y="' + (G.pad + G.head + 12) + '">A</text>';
      out += '<text class="kmt kmt--ax" x="' + (G.pad + G.left - 6) + '" y="' + (G.pad + 13) + '" text-anchor="end">BC</text>';
      KM_COLS.forEach(function (v, c) {
        out += '<text class="kmt kmt--head" x="' + (G.pad + G.left + c * G.cw + G.cw / 2) + '" y="' + (G.pad + 22) +
               '" text-anchor="middle">' + v + '</text>';
      });
      ['0', '1'].forEach(function (v, r) {
        out += '<text class="kmt kmt--head" x="' + (G.pad + G.left / 2) + '" y="' + (G.pad + G.head + r * G.ch + G.ch / 2 + 5) +
               '" text-anchor="middle">' + v + '</text>';
      });
      for (var r = 0; r < 2; r++) for (var c = 0; c < 4; c++) {
        var m = kmM(r, c), p = xy(r, c), on = !!picked[m];
        out += '<g class="kmc" data-kr="' + r + '" data-kc="' + c + '">' +
          '<rect class="kmc__bg' + (on ? ' is-on' : '') + '" x="' + p.x + '" y="' + p.y + '" width="' + G.cw + '" height="' + G.ch + '"/>' +
          '<text class="kmt kmt--m" x="' + (p.x + 6) + '" y="' + (p.y + 14) + '">m' + m + '</text>' +
          (on ? '<text class="kmt kmt--v" x="' + (p.x + G.cw - 10) + '" y="' + (p.y + G.ch / 2 + 7) + '" text-anchor="end">1</text>' : '') +
          '</g>';
      }
      out += '<rect x="' + (G.pad + G.left) + '" y="' + (G.pad + G.head) + '" width="' + (4 * G.cw) + '" height="' + (2 * G.ch) +
             '" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="1.2"/></svg>';
      return out;
    }

    function head() {
      var R = FILL_ROUNDS[idx];
      return '<div class="km__head"><b>按表达式填 1</b><span>第 ' + (idx + 1) + ' / ' + FILL_ROUNDS.length +
        ' 题 · 点亮使表达式成立的格</span></div>';
    }
    function frame() {
      return '<div class="kw">' + head() +
        '<p class="kw__expr">' + esc(FILL_ROUNDS[idx].expr) + '</p>' +
        '<div class="kw__body">' + svg() + '</div>' +
        '<p class="km__legend">格内 mᵢ 是最小项编号；点一下 = 填 1，再点取消。</p>' +
        '<div class="km__bar"><button class="btn btn--tiny" data-kw-check type="button">检查</button>' +
        '<button class="btn btn--tiny btn--ghost" data-kw-clear type="button">清空</button>' +
        '<span class="km__res' + (ok ? ' is-ok' : (msg ? ' is-bad' : '')) + '" data-kw-res>' + msg + '</span></div></div>';
    }

    function paint(box) {
      var body = box.querySelector('.kw__body');
      if (body) body.innerHTML = svg();
      var hd = box.querySelector('.km__head');
      if (hd) hd.innerHTML = head().replace(/^<div class="km__head">|<\/div>$/g, '');
      var res = box.querySelector('[data-kw-res]');
      if (res) { res.textContent = msg; res.className = 'km__res' + (ok ? ' is-ok' : (msg ? ' is-bad' : '')); }
    }

    function check() {
      var R = FILL_ROUNDS[idx];
      var got = Object.keys(picked).filter(function (k) { return picked[k]; }).map(Number).sort(function (a, b) { return a - b; });
      var want = R.ones.slice().sort(function (a, b) { return a - b; });
      if (got.join() === want.join()) { ok = true; msg = '对了：' + R.expr + ' —— ' + R.why; return true; }
      var miss = want.filter(function (m) { return got.indexOf(m) < 0; });
      if (got.length > want.length || miss.length === 0) msg = '多点了：再看表达式，只填使 F=1 的格。';
      else msg = '还差 ' + miss.length + ' 个格（检查一下 A、B、C 取 0 的那些组合）。';
      return false;
    }

    function bind(host) {
      var box = host;
      box.addEventListener('click', function (e) {
        var c = e.target.closest('[data-kr]');
        if (c) {
          var m = kmM(+c.getAttribute('data-kr'), +c.getAttribute('data-kc'));
          picked[m] = !picked[m]; ok = false; msg = ''; paint(box); return;
        }
        if (e.target.closest('[data-kw-clear]')) { picked = {}; msg = ''; ok = false; paint(box); return; }
        if (e.target.closest('[data-kw-check]')) {
          if (check()) {
            paint(box);
            setTimeout(function () {
              idx = (idx + 1) % FILL_ROUNDS.length;
              picked = {}; msg = ''; ok = false;
              box.innerHTML = frame(); bind(box);
            }, 1900);
          } else paint(box);
        }
      });
    }
    return { html: frame(), bind: bind };
  }


  /* 逻辑代数三件套：长杠拆短杠 / 吸收 / 删冗余 */
  function morganWidget() {
    return '' +
      '<div class="law law--morgan" data-law="morgan">' +
      '<p class="law__title">摩根：长杠变短杠</p>' +
      '<div class="law__pair">' +
        '<div class="law__box law__box--from"><b>A·B</b><i>一个长杠管住全部</i></div>' +
        '<div class="law__mid">→</div>' +
        '<div class="law__box law__box--to"><b>Ā + B̄</b><i>杠断开，与变或</i></div>' +
      '</div>' +
      '<p class="law__tip">点按钮：左边暗下去、右边亮起来，再看一眼口诀「长杠变短杠，括号去光光」。</p>' +
      '<div class="law__acts"><button class="btn btn--sm" type="button" data-law-go>拆长杠</button>' +
      '<button class="btn btn--sm btn--ghost" type="button" data-law-reset>重来</button></div>' +
      '</div>';
  }

  function absorbWidget() {
    return '' +
      '<div class="law" data-law="absorb">' +
      '<p class="law__title">吸收：A + AB = A</p>' +
      '<div class="law__stage law__stage--wide">' +
        '<span class="law__term">A</span><span class="law__op">+</span>' +
        '<span class="law__term law__term--kill">A<span class="law__b">B</span></span>' +
        '<span class="law__op">=</span><span class="law__term law__term--win">A</span>' +
      '</div>' +
      '<p class="law__tip">AB 已经包含在 A 里了，点一下把它划掉</p>' +
      '<div class="law__acts"><button class="btn btn--sm" type="button" data-law-go>划掉 AB</button>' +
      '<button class="btn btn--sm btn--ghost" type="button" data-law-reset>重来</button></div>' +
      '</div>';
  }

  function redundWidget() {
    return '' +
      '<div class="law" data-law="redund">' +
      '<p class="law__title">冗余项：删掉 BC 式子不变</p>' +
      '<div class="law__stage law__stage--wide">' +
        '<span class="law__term">AB</span><span class="law__op">+</span>' +
        '<span class="law__term">ĀC</span><span class="law__op">+</span>' +
        '<span class="law__term law__term--kill">BC</span>' +
        '<span class="law__op">=</span><span class="law__term">AB</span><span class="law__op">+</span><span class="law__term">ĀC</span>' +
      '</div>' +
      '<p class="law__tip">AB 和 ĀC 已经把 BC 的所有情况都盖住了</p>' +
      '<div class="law__acts"><button class="btn btn--sm" type="button" data-law-go>删冗余项</button>' +
      '<button class="btn btn--sm btn--ghost" type="button" data-law-reset>重来</button></div>' +
      '</div>';
  }

  function bindLaw(host) {
    var box = host;
    var go = box.querySelector('[data-law-go]');
    var rs = box.querySelector('[data-law-reset]');
    if (go) go.addEventListener('click', function () { box.classList.add('is-on'); go.disabled = true; });
    if (rs) rs.addEventListener('click', function () { box.classList.remove('is-on'); if (go) go.disabled = false; });
  }

  function minisOf(kp) {
    var out = [];
    (kp.minis || (kp.mini ? [kp.mini] : [])).forEach(function (m) {
      if (m === 'fill') { var f = fillWidget(); out.push({ html: f.html, bind: f.bind }); }
      if (m === 'kmap') { var k = kmapWidget(); out.push({ html: k.html, bind: k.bind }); }
      if (m === 'fb') out.push({ html: fbWidget(), bind: bindFb });
      if (m === 'nbase') out.push({ html: nbaseWidget(), bind: bindNb });
      if (m === 'morgan') out.push({ html: morganWidget(), bind: bindLaw });
      if (m === 'absorb') out.push({ html: absorbWidget(), bind: bindLaw });
      if (m === 'redund') out.push({ html: redundWidget(), bind: bindLaw });
    });
    return out;
  }

  function videosFor(book, kp) {
    var out = [], seen = {};
    if (kp.vids && kp.vids.length) {
      kp.vids.forEach(function (v) {
        var full = { b: v.b, p: v.p, t: v.t, up: '蜂考 · 数电/模电系统课', d: '' };
        (kp.chs || []).forEach(function (c) {
          ((book.videos || {})[c] || []).forEach(function (x) {
            if (x.b === v.b && x.p === v.p) full = x;
          });
        });
        out.push(full);
      });
      return out.slice(0, 2);
    }
    (kp.chs || []).forEach(function (c) {
      ((book.videos || {})[c] || []).forEach(function (v) {
        var key = v.b + '#' + v.p;
        if (seen[key]) return;
        seen[key] = 1; out.push(v);
      });
    });
    return out.slice(0, 2);
  }

  /* 负反馈四格表（老师板书那张） */
  function fbTable() {
    return '' +
      '<table class="kptab"><thead><tr><th></th><th>串联电压</th><th>串联电流</th><th>并联电压</th><th>并联电流</th></tr></thead>' +
      '<tbody><tr><th>r<sub>i</sub></th><td class="up">增高</td><td class="up">增高</td><td class="down">减低</td><td class="down">减低</td></tr>' +
      '<tr><th>r<sub>o</sub></th><td class="down">减低</td><td class="up">增高</td><td class="down">减低</td><td class="up">增高</td></tr></tbody></table>';
  }

  /* 卡诺图四步法：表格式，不用画图 */
  function kmapSteps() {
    var rows = [
      ['① 列最小项', '3 个变量 A B C → 8 个最小项 m0…m7，按 ABC 从 000 到 111 编号', 'm0=000、m3=011、m7=111'],
      ['② 填格', '列用 BC 的格雷码 00/01/11/10（注意不是 00/01/10/11），行用 A=0/1', 'F=A+BC：A=1 整行填 1，BC=11 那列再填 1'],
      ['③ 圈组', '相邻的 2、4、8 个 1 圈成一块；可跨左右/上下边界，四角也能圈；圈越大，项越短', 'F 的 5 个 1 → 圈「A=1 整行」+「BC=11 那列」'],
      ['④ 读项', '圈内不变的变量留下，变过的丢掉；整行只剩 A，成对只剩一个变量', '整行 A=1 → A；竖列 BC=11 → BC；合起来 F=A+BC']
    ];
    return '<table class="kptab kptab--steps"><thead><tr><th>步骤</th><th>怎么做</th><th>拿 F = A + BC 走一遍</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td class="kptab__eg">' + esc(r[2]) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<p class="kptab__note">记不住就记三句：格雷码填格、圈 2ⁿ 个 1、变的丢掉。</p>';
  }

  /* 基本 RS 真值表 */
  function rsTable() {
    return '<table class="kptab"><thead><tr><th>S̄</th><th>R̄</th><th>Q</th><th>Q̄</th><th>说明</th></tr></thead><tbody>' +
      '<tr><td>0</td><td>0</td><td>1</td><td>1</td><td class="down">不允许：两门都想置 1</td></tr>' +
      '<tr><td>0</td><td>1</td><td>1</td><td>0</td><td>置 1</td></tr>' +
      '<tr><td>1</td><td>0</td><td>0</td><td>1</td><td>置 0</td></tr>' +
      '<tr><td>1</td><td>1</td><td>保持</td><td>保持</td><td>记忆上一状态</td></tr></tbody></table>';
  }

  function basicLaws() {
    var rows = [
      ['0 · A = 0', '与 0 相乘，一定是 0'],
      ['1 · A = A', '与 1 相乘，还是自己'],
      ['A · A = A', '自己与自己：乘还是加，都不变'],
      ['A · Ā = 0', '自己与自己的反，一定为 0'],
      ['0 + A = A', '或 0，还是自己'],
      ['1 + A = 1', '或 1，一定是 1'],
      ['A + A = A', '加自己，还是自己'],
      ['A + Ā = 1', '自己或自己的反，一定是 1'],
      ['Ā̄ = A', '取反两次回到自己']
    ];
    return '<table class="kptab"><thead><tr><th>式子</th><th>怎么记</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td></tr>'; }).join('') +
      '</tbody></table>';
  }

  function extraOf(kp) {
    if (kp.id === 'l1') return basicLaws();
    if (kp.id === 'd3') return kmapSteps();
    if (kp.id === 'd6') return rsTable();
    if (kp.id === 'a7') return fbTable();
    return '';
  }

  function chipsHTML(book, kp) {
    var ms = matchQuestions(book, kp.tags || []);
    if (!ms.length) return '<p class="kps__none">题库里没对上这题，先把要点记住。</p>';
    var LAB = { single: '单选', multi: '多选', judge: '判断', fill: '填空', short: '简答', calc: '计算' };
    return ms.map(function (m) {
      return '<a class="kp__q" target="_blank" rel="noopener" href="#/practice/eda/c' + m.ch + '?i=' + m.i + '">' +
        esc(m.q.id) + ' · ' + esc(LAB[m.q.type] || '题') + '</a>';
    }).join('');
  }

  function videosHTML(book, kp) {
    var vids = videosFor(book, kp).map(function (v) {
      return '<a class="kp__v" target="_blank" rel="noopener" href="https://www.bilibili.com/video/' + v.b + '?p=' + (v.p || 1) + '">' +
        'B站 · ' + esc(v.t) + ' <i>' + esc(v.up || '') + ' · ' + esc(v.d || '') + '</i></a>';
    });
    if (kp.id === 'd3') {
      vids.push('<a class="kp__v" target="_blank" rel="noopener" href="https://search.bilibili.com/all?keyword=' +
        encodeURIComponent('卡诺图 化简 数电') + '">B站搜「卡诺图 化简」</a>');
    }
    if (!vids.length) return '';
    return '<div class="kps__vids"><span>视频</span>' + vids.join('') + '</div>';
  }

  function partLabel(part) {
    return part === 'd' ? '数字电路' : part === 'l' ? '逻辑代数' : '模拟电路';
  }

  function listOf(part) {
    return KEY.filter(function (k) { return k.part === part; });
  }

  function hotChips(part) {
    var list = listOf(part);
    var picks = part === 'd' ? ['d1', 'd3', 'd8'] : ['a1', 'a4', 'a7'];
    return picks.map(function (id) {
      var i = -1;
      list.forEach(function (k, n) { if (k.id === id) i = n; });
      if (i < 0) return '';
      return '<a class="chip-link" href="#/keypoints/eda/' + part + '?i=' + i + '">' +
        esc(list[i].title) + '</a>';
    }).join('');
  }

  function indexView(book) {
    function card(part, title, desc) {
      var list = listOf(part);
      return '<a class="kpi" href="#/keypoints/eda/' + part + '?i=0">' +
        '<span class="kpi__top"><b>' + title + '</b><i>' + list.length + ' 条</i></span>' +
        '<span class="kpi__desc">' + desc + '</span>' +
        '<span class="kpi__go" aria-hidden="true">→</span>' +
        '</a>';
    }
    return {
      title: '复习要点 · ' + book.title,
      trail: [{ label: '书架', href: '#/' }, { label: book.title, href: '#/book/eda' }, { label: '复习要点' }],
      meta: KEY.length + ' 条',
      html: '<section class="page page--kp">' +
        '<header class="doc-head"><div class="doc-head__eyebrow">电子技术基础（I）· 老师划的</div>' +
        '<h1 class="doc-head__title">复习要点</h1>' +
        '<p class="doc-head__lede">数字 ' + listOf('d').length + ' 条 · 逻辑代数 ' + listOf('l').length + ' 条 · 模拟 ' + listOf('a').length + ' 条</p></header>' +
        '<div class="kpi-grid">' +
        card('d', '数字电路', '数制、写表达式、卡诺图、138/161、触发器、与非门实现或') +
        card('l', '逻辑代数', '教材 7.5：基本法则、交换结合分配、吸收、消去、冗余项、摩根') +
        card('a', '模拟电路', '运放、共射、桥式整流、稳压管、偏置与失真、四种负反馈') +
        '</div></section>'
    };
  }

  function singleView(book, part, idx) {
    var list = listOf(part);
    var i = Math.max(0, Math.min(list.length - 1, idx || 0));
    var kp = list[i];
    var prev = i > 0 ? '#/keypoints/eda/' + part + '?i=' + (i - 1) : '';
    var next = i < list.length - 1 ? '#/keypoints/eda/' + part + '?i=' + (i + 1) : '';
    var tips = (kp.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    var ex = extraOf(kp);
    var minis = minisOf(kp).map(function (m) { return '<div class="kp-mini">' + m.html + '</div>'; }).join('');

    return {
      title: kp.title + ' · 复习要点',
      trail: [
        { label: '书架', href: '#/' },
        { label: book.title, href: '#/book/eda' },
        { label: '复习要点', href: '#/keypoints/eda' },
        { label: partLabel(part) + ' ' + (i + 1) + '/' + list.length }
      ],
      meta: (i + 1) + ' / ' + list.length,
      html: '<section class="page page--kp">' +
        '<header class="kps__head">' +
          '<p class="eyebrow">' + partLabel(part) + ' · 第 ' + kp.no + ' 条 · ' + (i + 1) + ' / ' + list.length + '</p>' +
          '<h1 class="display">' + esc(kp.title) + '</h1>' +
          '<p class="lede">' + esc(kp.gist) + '</p>' +
        '</header>' +
        '<div class="kps__body" data-kp="' + esc(kp.id) + '">' +
          (tips ? '<ol class="kps__steps">' + tips + '</ol>' : '') +
          (ex ? '<div class="kps__table">' + ex + '</div>' : '') +
          (minis ? '<div class="kp-minis kp-minis--' + Math.min(2, minisOf(kp).length) + '">' + minis + '</div>' : '') +
          videosHTML(book, kp) +
          '<div class="kps__qs"><span>相关题</span>' + chipsHTML(book, kp) + '</div>' +
        '</div>' +
        '<div class="kps__foot">' +
          (prev ? '<a class="btn btn--ghost" href="' + prev + '">← 上一条</a>' : '<span></span>') +
          '<a class="btn" href="#/keypoints/eda">回目录</a>' +
          (next ? '<a class="btn btn--ghost" href="' + next + '">下一条 →</a>' : '<span></span>') +
        '</div>' +
        '</section>',
      mount: function () {
        var host = document.querySelector('.kps__body[data-kp]');
        if (!host) return;
        var boxes = host.querySelectorAll('.kp-mini');
        var ms = minisOf(kp);
        for (var n = 0; n < ms.length && n < boxes.length; n++) ms[n].bind(boxes[n]);
      }
    };
  }

  function view(book, part, idx) {
    if (!part) return indexView(book);
    return singleView(book, part, idx);
  }

  window.EDAKeypoints = { view: view };
})();
