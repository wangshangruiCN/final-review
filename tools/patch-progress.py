"""进度持久化 + 题目目录（跳题）"""
import pathlib

p = pathlib.Path('assets/js/app.js')
s = p.read_text(encoding='utf-8')

# 1) 进度存储工具
old_state = "  var state = { index: Object.create(null), answers: Object.create(null) };"
new_state = """  var state = { index: Object.create(null), answers: Object.create(null) };

  /* ---------- 进度（答题 + 当前位置）---------- */
  var PROG_KEY = 'final-review:progress:v1';

  function progSnapshot() {
    return { answers: state.answers, index: state.index };
  }

  function saveProg() {
    try {
      localStorage.setItem(PROG_KEY, JSON.stringify(progSnapshot()));
    } catch (e) {
      /* 隐私模式等场景静默失败 */
    }
  }

  function restoreProg() {
    var raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(PROG_KEY) || 'null');
    } catch (e) {
      raw = null;
    }
    if (!raw) return;
    var a = raw.answers || {};
    Object.keys(a).forEach(function (id) {
      var v = a[id] || {};
      state.answers[id] = {
        sel: Array.isArray(v.sel) ? v.sel : [],
        checked: !!v.checked,
        shown: !!v.shown
      };
    });
    var idx = raw.index || {};
    Object.keys(idx).forEach(function (k) {
      var n = parseInt(idx[k], 10);
      if (!isNaN(n)) state.index[k] = n;
    });
  }"""
assert old_state in s
s = s.replace(old_state, new_state, 1)

# 2) 启动时恢复
anchor_boot = "  var currentBookId = null;"
assert anchor_boot in s
s = s.replace(anchor_boot, anchor_boot, 1)

# 3) paint 末尾保存
old_paint = """      bindPaper();
      elMeta.textContent = (i + 1) + ' / ' + list.length;
    }"""
new_paint = """      bindPaper();
      elMeta.textContent = (i + 1) + ' / ' + list.length;
      state.index[key] = i;
      saveProg();
    }"""
assert old_paint in s
s = s.replace(old_paint, new_paint, 1)

# 4) sync 末尾保存
old_sync = """      var main = wrap.querySelector('[data-main]');
      if (main) {
        main.disabled =
          ['calc', 'design', 'fill', 'short'].indexOf(q.type) >= 0 ? false : !ans.checked && ans.sel.length === 0;
      }
    }"""
new_sync = """      var main = wrap.querySelector('[data-main]');
      if (main) {
        main.disabled =
          ['calc', 'design', 'fill', 'short'].indexOf(q.type) >= 0 ? false : !ans.checked && ans.sel.length === 0;
      }
      saveProg();
    }"""
assert old_sync in s
s = s.replace(old_sync, new_sync, 1)

# 5) 题目目录：footer 按钮 + 浮层
old_head = """      '<span>第 ' + (i + 1) + ' 题 · 共 ' + total + ' 题' +
        (sample ? ' <em class="chip">样题</em>' : '') + '</span>' +"""
new_head = """      '<button class="paper__idx" type="button" data-jump aria-label="打开题目目录">' +
        '第 ' + (i + 1) + ' 题 · 共 ' + total + ' 题' +
        (sample ? ' <em class="chip">样题</em>' : '') +
        '<span class="paper__idx-mark" aria-hidden="true">目录</span>' +
        '</button>' +"""
if old_head in s:
    s = s.replace(old_head, new_head, 1)
else:
    raise SystemExit('head anchor not found')

# 6) 绑定目录按钮
old_bind = """      var prev = paper.querySelector('[data-prev]');
      if (prev) prev.addEventListener('click', goPrev);"""
new_bind = """      var prev = paper.querySelector('[data-prev]');
      if (prev) prev.addEventListener('click', goPrev);

      var jumpBtn = paper.querySelector('[data-jump]');
      if (jumpBtn) jumpBtn.addEventListener('click', openJump);"""
assert old_bind in s
s = s.replace(old_bind, new_bind, 1)

# 7) openJump 实现（放在 bindPaper 之前）
old_mount = "    function bindPaper() {"
new_mount = """    function jumpStatus(idx) {
      var ans = state.answers[list[idx].id];
      if (!ans) return 'todo';
      if (ans.checked || ans.shown) {
        if (list[idx].type === 'calc' || list[idx].type === 'design' || list[idx].type === 'fill' || list[idx].type === 'short') {
          return 'done';
        }
        return isRight(list[idx], ans) ? 'right' : 'wrong';
      }
      return ans.sel && ans.sel.length ? 'doing' : 'todo';
    }

    function openJump() {
      var old = document.querySelector('.jump');
      if (old) old.remove();

      var cells = list
        .map(function (q, idx) {
          var st = jumpStatus(idx);
          return (
            '<button type="button" class="jump__cell is-' + st + (idx === i ? ' is-now' : '') + '"' +
            ' data-go="' + idx + '">' + (idx + 1) + '</button>'
          );
        })
        .join('');

      var box = document.createElement('div');
      box.className = 'jump';
      box.innerHTML =
        '<div class="jump__sheet" role="dialog" aria-label="题目目录">' +
        '<header class="jump__head">' +
        '<span class="jump__title">题目目录</span>' +
        '<span class="jump__legend">' +
        '<i class="is-right"></i>对<i class="is-wrong"></i>错<i class="is-done"></i>已看<i class="is-doing"></i>在答<i class="is-todo"></i>未做' +
        '</span>' +
        '<button type="button" class="jump__close" data-close aria-label="关闭">×</button>' +
        '</header>' +
        '<div class="jump__grid">' + cells + '</div>' +
        '</div>';
      document.body.appendChild(box);
      document.body.classList.add('is-locked');

      box.addEventListener('click', function (e) {
        var cell = e.target.closest('[data-go]');
        if (cell) {
          var idx = parseInt(cell.getAttribute('data-go'), 10);
          if (!isNaN(idx)) {
            i = idx;
            state.index[key] = i;
            saveProg();
            paint(true);
            close();
          }
          return;
        }
        if (e.target === box || e.target.closest('[data-close]')) close();
      });

      function close() {
        box.remove();
        document.body.classList.remove('is-locked');
        document.removeEventListener('keydown', onEsc);
      }

      function onEsc(e) {
        if (e.key === 'Escape') close();
      }

      document.addEventListener('keydown', onEsc);
    }

    function bindPaper() {"""
assert old_mount in s
s = s.replace(old_mount, new_mount, 1)

p.write_text(s, encoding='utf-8')
print('app.js patched: progress + jump')
