"""公式卡增加「对应原题」抽屉；必背公式的章节也做成抽屉。"""
import pathlib

app = pathlib.Path('assets/js/app.js')
s = app.read_text(encoding='utf-8')

# ---------- 1) 原题索引 + 示例抽屉 ----------
anchor = "  function formulaItemHTML(it) {"
helper = '''  var liquidExamIndexCache = null;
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

  function formulaExamplesHTML(key) {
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
        '<p class="fx-q__none">这套卷子里没有直接考这条公式的题，先记住式子与适用条件。</p>' +
        '</div>'
      );
    }
    var cards = items
      .map(function (row) {
        var q = row.q;
        var ans = q.type === 'judge'
          ? (q.answer[0] === 'T' ? '正确' : '错误')
          : q.answer.join('、');
        var why = q.analysis ? '<span class="fx-qa__why">' + rich(q.analysis) + '</span>' : '';
        return (
          '<a class="fx-qa" href="#/practice/liquid/exam?i=' + row.index + '">' +
          '<span class="fx-qa__meta">原卷 · 第 ' + (row.index + 1) + ' 题 · ' + (TYPE_LABEL[q.type] || '题') + '</span>' +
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

'''
assert anchor in s
s = s.replace(anchor, helper + anchor, 1)

# ---------- 2) formulaItemHTML 接收 key 并插入抽屉 ----------
old_item = """  function formulaItemHTML(it) {"""
new_item = """  function formulaItemHTML(it, key) {"""
s = s.replace(old_item, new_item, 1)

old_tail = """      (it.note ? '<p class="fx__note">' + rich(it.note) + '</p>' : '') +
      '</div>'
    );
  }"""
new_tail = """      (it.note ? '<p class="fx__note">' + rich(it.note) + '</p>' : '') +
      (key ? formulaExamplesHTML(key) : '') +
      '</div>'
    );
  }"""
assert old_tail in s
s = s.replace(old_tail, new_tail, 1)

# ---------- 3) formulasView：章节改抽屉 ----------
old_view = """    var body = all
      .map(function (g) {
        return (
          '<section class="topic">' +
          '<h2 class="topic__title">' + esc(g.title) + '</h2>' +
          '<div class="fx-list">' +
          g.items.map(formulaItemHTML).join('') +
          '</div></section>'
        );
      })
      .join('');"""
new_view = """    var body = all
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
              return formulaItemHTML(it, gi + '-' + ii);
            })
            .join('') +
          '</div></div></div>'
        );
      })
      .join('');"""
assert old_view in s
s = s.replace(old_view, new_view, 1)

# ---------- 4) 科目页的公式段落也带 key ----------
old_note = """    groups.forEach(function (g) {
      g.items.forEach(function (it) {
        items.push(formulaItemHTML(it));"""
new_note = """    groups.forEach(function (g) {
      var gi = (window.LIQUID_FORMULAS || []).indexOf(g);
      g.items.forEach(function (it, ii) {
        items.push(formulaItemHTML(it, gi + '-' + ii));"""
assert old_note in s
s = s.replace(old_note, new_note, 1)

# ---------- 5) 抽屉作用域：同级独立，不再互相关闭 ----------
old_scope = """    var scope = head.closest('.entries') || document;"""
new_scope = """    var scope = head.closest('[data-acc-scope]') || head.parentElement || document;"""
assert old_scope in s
s = s.replace(old_scope, new_scope, 1)

app.write_text(s, encoding='utf-8')
print('app.js patched')

# ---------- 6) 数据文件 ----------
mapping = {
  '0-0': ['le19'],
  '0-1': ['le19', 'le26'],
  '0-2': ['le11'],
  '0-3': ['le05'],
  '0-4': ['le05'],
  '0-5': ['le04', 'le28'],
  '0-6': ['le04', 'le28'],
  '0-7': [],
  '0-8': [],
  '0-9': ['le12'],
  '0-10': ['le12'],
  '0-11': ['le13'],
  '0-12': ['le13'],
  '0-13': ['le15'],
  '1-0': ['le06', 'le35'],
  '1-1': ['le06', 'le14'],
  '1-2': ['le06'],
  '1-3': ['le35'],
  '1-4': ['le06', 'le35'],
  '2-0': ['le16', 'le24', 'le34'],
  '2-1': ['le24', 'le34'],
  '2-2': ['le20', 'le34'],
  '2-3': ['le16', 'le20', 'le24'],
  '3-0': ['le08', 'le31', 'le32'],
  '3-1': ['le09', 'le13'],
  '3-2': ['le31', 'le33'],
  '4-0': ['le09'],
  '4-1': ['le09', 'le27'],
  '4-2': ['le09'],
  '4-3': ['le27'],
}
lines = ['/* 公式 → 原卷真题的对应关系（key = 分组序号-条目序号） */',
         'window.LIQUID_FORMULA_Q = {']
for k, v in mapping.items():
    lines.append("  '%s': [%s]," % (k, ', '.join("'%s'" % x for x in v)))
lines.append('};')
pathlib.Path('assets/data/liquid-formula-q.js').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('liquid-formula-q.js written')

# ---------- 7) index.html 引入 ----------
h = pathlib.Path('index.html')
t = h.read_text(encoding='utf-8')
if 'liquid-formula-q.js' not in t:
    t = t.replace('<script src="assets/data/liquid-formulas.js"></script>',
                  '<script src="assets/data/liquid-formulas.js"></script>\n  <script src="assets/data/liquid-formula-q.js"></script>')
    h.write_text(t, encoding='utf-8')
    print('index.html wired')
else:
    print('index.html already wired')
