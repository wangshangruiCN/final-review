/* 微控制器嵌入式系统 —— 模拟笔试题入库（可作答）
   把 EMBED_EXAM.written 的 8 道题变成真正的题库题（single/short），
   这样在刷题页能像其他科目一样选答案、看解析、进错题本。 */
(function () {
  var b = window.EMBEDDED_BOOK;
  var ex = window.EMBED_EXAM;
  if (!b || !ex || !Array.isArray(ex.written)) return;

  var CH = { gpio: 'e3', uart: 'e4', systick: 'e5', pwm: 'e5', flash: 'e6', adc: 'e6' };

  var list = ex.written.map(function (w) {
    var q = {
      id: w.id,
      ch: CH[w.mod] || 'e3',
      type: w.type,
      source: 'self',
      from: '模拟 · 笔试（自编）',
      stem: w.q
    };
    if (w.type === 'single') {
      q.options = (w.options || []).map(function (t, i) {
        return { key: 'ABCD'[i], text: t };
      });
      q.answer = ['ABCD'[w.answer]];
      q.analysis = w.why || '';
    } else {
      q.points = w.points || [];
    }
    return q;
  });

  var byCh = {};
  list.forEach(function (q) { (byCh[q.ch] = byCh[q.ch] || []).push(q); });
  (b.chapters || []).forEach(function (ch) {
    var extra = byCh[ch.id];
    if (!extra) return;
    var have = {};
    (ch.questions || []).forEach(function (q) { have[q.id] = 1; });
    extra.forEach(function (q) { if (!have[q.id]) (ch.questions = ch.questions || []).push(q); });
  });

  window.EMBED_WRITTEN_READY = list.length;
})();
