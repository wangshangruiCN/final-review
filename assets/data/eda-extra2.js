/* 电子技术：两条老师划了要点、但题库里没有对应题的补充（自编，题头会标「自编」）
   e900 → 数字电路 8：T′ 触发器逻辑功能
   e901 → 模拟电路 10：反向饱和电流与温度 */
(function () {
  var b = window.EDA_BOOK;
  if (!b) return;
  var chs = b.chapters || [];
  function pushTo(chNo, q) {
    for (var i = 0; i < chs.length; i++) {
      if (chs[i].no === chNo) { (chs[i].questions = chs[i].questions || []).push(q); return; }
    }
  }

  pushTo(6, {
    id: 'e900',
    type: 'single',
    ch: 6,
    source: 'self',
    from: '自编 · 对照复习要点 8',
    stem: "T′ 触发器每来一个时钟脉冲（CP），输出状态（ ）。",
    options: [
      { key: 'A', text: '翻转一次' },
      { key: 'B', text: '保持不变' },
      { key: 'C', text: '置 1' },
      { key: 'D', text: '置 0' }
    ],
    answer: ['A'],
    analysis: "T′ 触发器就是 T=1 的 T 触发器：Q* = Q̄，每个 CP 翻转一次，所以常拿来做二分频；两级串起来就是四分频。"
  });

  pushTo(1, {
    id: 'e901',
    type: 'judge',
    ch: 1,
    source: 'self',
    from: '自编 · 对照复习要点 10',
    stem: '温度升高时，二极管的反向饱和电流会明显增大。',
    options: [{ key: 'T', text: '对' }, { key: 'F', text: '错' }],
    answer: ['T'],
    analysis: "反向饱和电流由少子决定，少子浓度随温度上升很快（约每升 10 ℃ 翻一倍），所以温度升高 I_S 明显变大，这也是直接耦合电路零点漂移的根源之一。"
  });
})();
