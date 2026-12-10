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
        '<span class="entry__meta">自己写 · 运行后自动判对错</span></span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span></a>';
    }).join('');

    var qRows = qs.map(function (q) {
      var chObj = (book.chapters || []).filter(function (c) {
        return (c.questions || []).indexOf(q) >= 0;
      })[0];
      var idx = chObj ? (chObj.questions || []).indexOf(q) : 0;
      var href = '#/practice/' + esc(book.id) + '/' + esc(chObj ? chObj.id : 'all') + '?i=' + idx;
      return '<a class="entry" href="' + href + '">' +
        '<span class="entry__num">' + esc(typeLabel(q.type).slice(0, 3)) + '</span>' +
        '<span class="entry__body"><span class="entry__title">' + esc(clip(stemOf(q), 54)) + '</span>' +
        '<span class="entry__meta">' + esc(typeLabel(q.type)) + '</span></span>' +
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
          ? '<p class="topic__empty">这一节还没有录内容：先在书上过一遍，或用上一页的入口按章刷题。</p>'
          : '') +
        '</section>'
    };
  }

