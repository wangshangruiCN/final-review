/* 电子技术「复习要点」：20 条老师划的重点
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
            '<span>第 ' + (idx + 1) + ' / ' + KM_ROUNDS.length + ' 题 · 拖动框，把相邻的 1 圈成一组</span></div>' +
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

  function miniOf(kp) {
    if (kp.mini === 'kmap') { var k = kmapWidget(); return { html: k.html, bind: k.bind, wrap: '.km' }; }
    if (kp.mini === 'fb') return { html: fbWidget(), bind: bindFb, wrap: '.fb' };
    if (kp.mini === 'nbase') return { html: nbaseWidget(), bind: bindNb, wrap: '.nb' };
    return null;
  }

  function card(book, kp) {
    var ms = matchQuestions(book, kp.tags || []);
    var links = ms.map(function (m) {
      return '<a class="kp__q" href="#/practice/eda/c' + m.ch + '?i=' + m.i + '">' + esc(m.q.id) +
        ' · ' + esc(({ single: '单选', multi: '多选', judge: '判断', fill: '填空', short: '简答', calc: '计算' })[m.q.type] || '题') + '</a>';
    }).join('');
    var tips = (kp.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    var mini = miniOf(kp);
    return '' +
      '<article class="kp" data-part="' + kp.part + '">' +
        '<header class="kp__h"><span class="kp__no">' + kp.no + '</span><h3 class="kp__t">' + esc(kp.title) + '</h3>' +
          '<button class="kp__more" type="button" data-kp-more="' + kp.id + '">细节</button></header>' +
        '<p class="kp__g">' + esc(kp.gist) + '</p>' +
        (mini ? '<div class="kp-mini">' + mini.html + '</div>' : '') +
        '<ul class="kp__tips" hidden>' + tips + '</ul>' +
        (links ? '<div class="kp__qs"><span>练手</span>' + links + '</div>'
               : '<div class="kp__qs is-empty"><span>练手</span><i>题库里这题少，先记要点</i></div>') +
      '</article>';
  }

  function view(book) {
    var ks = KEY.filter(function (k) { return k.id !== 'skip'; });
    var d = ks.filter(function (k) { return k.part === 'd'; });
    var a = ks.filter(function (k) { return k.part === 'a'; });
    var body = '' +
      '<div class="doc-head">' +
        '<div class="doc-head__eyebrow">电子技术基础（I）· 老师划的</div>' +
        '<h1 class="doc-head__title">复习要点</h1>' +
        '<p class="doc-head__lede">就 20 条：数字电路 9 条、模拟电路 11 条。每条三行内看完，右边直接点题去练。</p>' +
      '</div>' +
      '<section class="kp-sec"><h2 class="kp-sec__t"><i>一</i>数字电路 · 9 条</h2>' +
        d.map(function (k) { return card(book, k); }).join('') + '</section>' +
      '<section class="kp-sec"><h2 class="kp-sec__t"><i>二</i>模拟电路 · 11 条</h2>' +
        a.map(function (k) { return card(book, k); }).join('') + '</section>';

    return {
      title: '复习要点 · ' + (book ? book.title : '电子技术基础（I）'),
      trail: [{ label: '书架', href: '#/' }, { label: '电子技术基础（I）', href: '#/book/eda' }, { label: '复习要点' }],
      html: '<section class="page page--kp" data-kp-host>' + body + '</section>',
      meta: KEY.length + ' 条要点',
      mount: function () {
        var host = document.querySelector('[data-kp-host]');
        if (host) mountInner(host);
      }
    };
  }

  function mountInner(host) {
    KEY.forEach(function (kp) {
      var m = miniOf(kp);
      if (!m) return;
      var box = host.querySelector('[data-kp-more="' + kp.id + '"]');
      var card = box && box.closest('.kp');
      var mini = card && card.querySelector('.kp-mini');
      if (mini) m.bind(mini);
    });
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kp-more]');
      if (!b) return;
      var card = b.closest('.kp');
      var ul = card.querySelector('.kp__tips');
      var on = ul.hasAttribute('hidden');
      if (on) ul.removeAttribute('hidden'); else ul.setAttribute('hidden', '');
      b.textContent = on ? '收起' : '细节';
    });
  }

  window.EDAKeypoints = { view: view };
})();
