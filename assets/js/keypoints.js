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
  var KMAP_ROUNDS = [
    { n: 3, ones: [1, 3, 7, 5], expr: 'F = C', why: '下面一整行都是 1，A、B 都变过，只剩 C。' },
    { n: 3, ones: [0, 2, 6, 4], expr: "F = C′", why: '上面一整行都是 1，A、B 被消掉，剩 C 的反。' },
    { n: 3, ones: [0, 1, 2, 3], expr: "F = A′", why: '左边两列（A=0）连成 4 格，B、C 都在变，只留 A′。' }
  ];

  function kmapWidget() {
    var idx = 0;
    var picked = {};
    // 3 变量：列按 AB 的格雷码 00,01,11,10；行按 C = 0,1
    function cells() {
      return [0, 2, 6, 4, 1, 3, 7, 5];
    }
    function render() {
      var r = KMAP_ROUNDS[idx];
      var cs = cells().map(function (n) {
        var on = picked[n] ? ' is-on' : '';
        var lab = 'm' + n;
        var ab = ((n >> 2) & 1) + '' + ((n >> 1) & 1);
        return '<button class="km__c' + on + '" data-km="' + n + '" type="button">' +
          '<span class="km__ab">' + ab + '</span><span class="km__m">' + lab + '</span></button>';
      }).join('');
      return '' +
        '<div class="km">' +
          '<div class="km__head"><b>卡诺图小游戏</b><span>第 ' + (idx + 1) + ' / ' + KMAP_ROUNDS.length + ' 题 · 把 1 点亮成一组</span></div>' +
          '<div class="km__grid">' + cs + '</div>' +
          '<div class="km__bar">' +
            '<button class="btn btn--tiny" data-km-check type="button">检查</button>' +
            '<button class="btn btn--tiny btn--ghost" data-km-clear type="button">清空</button>' +
            '<span class="km__res" data-km-res></span>' +
          '</div>' +
        '</div>';
    }
    function bind(host) {
      host.addEventListener('click', function (e) {
        var c = e.target.closest('[data-km]');
        if (c) {
          var n = +c.getAttribute('data-km');
          picked[n] = !picked[n];
          c.classList.toggle('is-on', picked[n]);
          return;
        }
        if (e.target.closest('[data-km-clear]')) {
          picked = {};
          host.querySelectorAll('.km__c').forEach(function (b) { b.classList.remove('is-on'); });
          host.querySelector('[data-km-res]').textContent = '';
          return;
        }
        if (e.target.closest('[data-km-check]')) {
          var r = KMAP_ROUNDS[idx];
          var want = r.ones.slice().sort().join(',');
          var got = Object.keys(picked).filter(function (k) { return picked[k]; }).map(Number).sort().join(',');
          var res = host.querySelector('[data-km-res]');
          if (want === got) {
            res.className = 'km__res is-ok';
            res.textContent = '对了：' + r.expr + ' —— ' + r.why;
            setTimeout(function () {
              idx = (idx + 1) % KMAP_ROUNDS.length;
              picked = {};
              host.querySelector('.kp-mini').innerHTML = render();
            }, 1600);
          } else {
            res.className = 'km__res is-bad';
            res.textContent = '再看一眼：这题要圈的格子在' + r.ones.length + '个位置（相邻才能成圈）';
          }
        }
      });
    }
    return { html: render(), bind: bind };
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
