"""一次性改动：章节行改手风琴抽屉，去掉整套刷题下方的题型胶囊。"""
import pathlib
import re

app = pathlib.Path('assets/js/app.js')
s = app.read_text(encoding='utf-8')

# 1) 去掉「整套刷题」下面的题型胶囊
old_chips = """        '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>' +
        typeChips('#/practice/' + book.id + '/all', allQuestions(book)) +
        '</div>' +
"""
new_chips = """        '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>' +
        '</div>' +
"""
assert old_chips in s, '整套 chips block not found'
s = s.replace(old_chips, new_chips, 1)

# 2) 章节行 -> 手风琴
old_rows = """    var rows = (book.chapters || []).map(function (ch, i) {
      var href = '#/practice/' + book.id + '/' + ch.id;
      return (
        '<div class="chapter">' +
        '<a class="entry" href="' + href + '">' +
        '<span class="entry__num">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
        '<span class="entry__body">' +
        '<span class="entry__title">' + esc(ch.title) + '</span>' +
        '<span class="entry__meta">' + (ch.questions || []).length + ' 题</span>' +
        '</span>' +
        '<span class="entry__arrow" aria-hidden="true">→</span>' +
        '</a>' +
        typeChips(href, ch.questions || []) +
        '</div>'
      );
    }).join('');
"""
new_rows = """    var rows = (book.chapters || []).map(function (ch, i) {
      var href = '#/practice/' + book.id + '/' + ch.id;
      var n = (ch.questions || []).length;
      var pid = 'acc-' + book.id + '-' + ch.id;
      return (
        '<div class="acc">' +
        '<button class="entry acc__head" type="button" data-acc="' + pid + '"' +
        ' aria-expanded="false" aria-controls="' + pid + '">' +
        '<span class="entry__num">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
        '<span class="entry__body">' +
        '<span class="entry__title">' + esc(ch.title) + '</span>' +
        '<span class="entry__meta">' + n + ' 题 · 点开选题型</span>' +
        '</span>' +
        '<span class="entry__arrow acc__sign" aria-hidden="true">+</span>' +
        '</button>' +
        '<div class="acc__panel" id="' + pid + '" hidden>' +
        typeChips(href, ch.questions || []) +
        '</div>' +
        '</div>'
      );
    }).join('');
"""
assert old_rows in s, 'rows block not found'
s = s.replace(old_rows, new_rows, 1)

# 3) 委托监听
anchor = "  window.addEventListener('hashchange', navigate);"
assert anchor in s
listener = """  // 章节抽屉：一次只开一个，点开后再点收起
  document.addEventListener('click', function (e) {
    var head = e.target && e.target.closest ? e.target.closest('[data-acc]') : null;
    if (!head) return;
    e.preventDefault();
    var pid = head.getAttribute('data-acc');
    var panel = document.getElementById(pid);
    if (!panel) return;
    var isOpen = head.getAttribute('aria-expanded') === 'true';
    var scope = head.closest('.entries') || document;
    Array.prototype.forEach.call(scope.querySelectorAll('[data-acc][aria-expanded="true"]'), function (h) {
      if (h === head) return;
      h.setAttribute('aria-expanded', 'false');
      var p = document.getElementById(h.getAttribute('data-acc'));
      if (p) p.hidden = true;
    });
    head.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    panel.hidden = isOpen;
  });

""" + anchor
s = s.replace(anchor, listener, 1)

app.write_text(s, encoding='utf-8')
print('app.js patched')

css = pathlib.Path('assets/css/style.css')
c = css.read_text(encoding='utf-8')
block = """
/* 章节抽屉 */
.acc__head {
  width: 100%;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
  appearance: none;
}
.acc__sign {
  width: 22px;
  text-align: right;
  font-size: 15px;
  color: var(--ink-4);
  transition: transform 0.22s var(--ease), color 0.22s var(--ease);
}
.acc__head[aria-expanded="true"] {
  border-color: var(--line);
  box-shadow: 0 12px 26px -22px rgba(20, 34, 48, 0.45);
}
.acc__head[aria-expanded="true"] .acc__sign {
  transform: rotate(45deg);
  color: var(--ink-2);
}
.acc__panel {
  padding: 2px 0 18px 72px;
  animation: fadeUp 0.22s var(--ease) both;
}
.acc__panel .chips {
  margin: 0;
}
"""
anchor_css = ".chip-link {"
assert anchor_css in c
c = c.replace(anchor_css, block.strip() + "\n\n" + anchor_css, 1)
css.write_text(c, encoding='utf-8')
print('style.css patched')
