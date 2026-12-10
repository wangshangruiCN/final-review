/* 微控制器嵌入式系统 —— Keil 风格仿真工作台
   McuSimUI.mount(host, cfg)
   cfg: { title, subtitle, starter, temp?:25 }
   依赖：assets/js/mcu-sim.js（window.McuSim）
*/
(function (global) {
  'use strict';

  var LED = { red: '#e2483d', green: '#33b06a', blue: '#2f6fe0' };

  var KW = {
    int: 1, char: 1, void: 1, float: 1, double: 1, long: 1, short: 1, signed: 1, unsigned: 1,
    const: 1, static: 1, volatile: 1, register: 1, return: 1, if: 1, else: 1, for: 1, while: 1,
    do: 1, break: 1, continue: 1, switch: 1, case: 1, default: 1, goto: 1, sizeof: 1, typedef: 1,
    struct: 1, union: 1, enum: 1, extern: 1, inline: 1
  };
  var TY = {
    uint8_t: 1, uint16_t: 1, uint32_t: 1, int8_t: 1, int16_t: 1, int32_t: 1,
    uint64_t: 1, size_t: 1, uint: 1, u8: 1, u16: 1, u32: 1
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------- C 语法高亮（Keil 配色） ---------- */
  function tokenise(src) {
    var out = '';
    var i = 0;
    var n = src.length;
    while (i < n) {
      var ch = src.charAt(i);

      if (ch === '/' && src.charAt(i + 1) === '/') {
        var e = src.indexOf('\n', i); if (e < 0) e = n;
        out += '<span class="tk-cm">' + esc(src.slice(i, e)) + '</span>';
        i = e; continue;
      }
      if (ch === '/' && src.charAt(i + 1) === '*') {
        var e2 = src.indexOf('*/', i + 2); e2 = e2 < 0 ? n : e2 + 2;
        out += '<span class="tk-cm">' + esc(src.slice(i, e2)) + '</span>';
        i = e2; continue;
      }
      if (ch === '"') {
        var j = i + 1;
        while (j < n && src.charAt(j) !== '"') { if (src.charAt(j) === '\\') j++; j++; }
        j = Math.min(j + 1, n);
        out += '<span class="tk-st">' + esc(src.slice(i, j)) + '</span>';
        i = j; continue;
      }
      if (ch === "'") {
        var k = i + 1;
        while (k < n && src.charAt(k) !== "'") { if (src.charAt(k) === '\\') k++; k++; }
        k = Math.min(k + 1, n);
        out += '<span class="tk-st">' + esc(src.slice(i, k)) + '</span>';
        i = k; continue;
      }
      if (ch === '#' && (i === 0 || src.charAt(i - 1) === '\n')) {
        var e3 = src.indexOf('\n', i); if (e3 < 0) e3 = n;
        out += '<span class="tk-pp">' + esc(src.slice(i, e3)) + '</span>';
        i = e3; continue;
      }
      if (/[0-9]/.test(ch)) {
        var m = /^[0-9][0-9a-fA-FxX.]*/.exec(src.slice(i));
        out += '<span class="tk-nu">' + esc(m[0]) + '</span>';
        i += m[0].length; continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        var m2 = /^[A-Za-z_]\w*/.exec(src.slice(i));
        var w = m2[0];
        if (KW[w]) out += '<span class="tk-kw">' + w + '</span>';
        else if (TY[w]) out += '<span class="tk-ty">' + w + '</span>';
        else if (/^[A-Z][A-Z0-9_]*$/.test(w) && w.length > 2) out += '<span class="tk-mc">' + w + '</span>';
        else out += esc(w);
        i += w.length; continue;
      }
      out += esc(ch);
      i++;
    }
    return out;
  }

  /* ---------- 结构 ---------- */
  function boardHTML() {
    return '' +
      '<div class="brd">' +
        '<svg viewBox="0 0 240 168" class="brd__svg" role="img" aria-label="金葫芦开发板">' +
          '<rect x="6" y="6" width="228" height="156" rx="10" fill="#1b4034" stroke="#0f2a21"/>' +
          '<rect x="14" y="14" width="212" height="140" rx="6" fill="none" stroke="#2f6152" stroke-dasharray="3 4"/>' +
          '<circle class="brd__led" data-led="red" cx="70" cy="50" r="14" fill="#3a1e1e" stroke="#0005"/>' +
          '<circle class="brd__led" data-led="green" cx="120" cy="50" r="14" fill="#182a20" stroke="#0005"/>' +
          '<circle class="brd__led" data-led="blue" cx="170" cy="50" r="14" fill="#161f36" stroke="#0005"/>' +
          '<text x="70" y="80" fill="#a7d2c0" font-size="11" text-anchor="middle">RED</text>' +
          '<text x="120" y="80" fill="#a7d2c0" font-size="11" text-anchor="middle">GREEN</text>' +
          '<text x="170" y="80" fill="#a7d2c0" font-size="11" text-anchor="middle">BLUE</text>' +
          '<rect x="46" y="96" width="148" height="46" rx="6" fill="#22323a" stroke="#3d5a68"/>' +
          '<text x="120" y="116" fill="#d5ebf7" font-size="11" text-anchor="middle">STM32L431</text>' +
          '<text x="120" y="132" fill="#82a9bb" font-size="10" text-anchor="middle">GEC · 金葫芦</text>' +
          '<rect x="198" y="96" width="28" height="18" rx="3" fill="#293740" stroke="#3d5a68"/>' +
          '<text x="212" y="109" fill="#82a9bb" font-size="9" text-anchor="middle">UART</text>' +
          // 热敏电阻 NTC：PTB0 分压
          '<rect x="24" y="96" width="16" height="34" rx="3" fill="#22323a" stroke="#3d5a68"/>' +
          '<path d="M32 96 L32 88 M32 130 L32 138" stroke="#4f7285" stroke-width="2"/>' +
          '<text x="32" y="118" fill="#cfe0ea" font-size="9" text-anchor="middle" transform="rotate(-90 32 118)">NTC</text>' +
          '<text x="46" y="150" fill="#7fa6b8" font-size="8.5">PTB0</text>' +
        '</svg>' +
        '<div class="brd__temp">' +
          '<span class="brd__tno">环境温度</span>' +
          '<input class="brd__range" type="range" min="-20" max="85" step="0.5" value="25">' +
          '<span class="brd__tval">25.0 ℃</span>' +
        '</div>' +
      '</div>';
  }

  function treeHTML() {
    return '' +
      '<div class="tree">' +
        '<div class="tree__root">Flash-STM32L431</div>' +
        '<div class="tree__g">01_Doc</div>' +
        '<div class="tree__g">02_CPU</div>' +
        '<div class="tree__g">03_MCU</div>' +
        '<div class="tree__g">04_GEC</div>' +
        '<div class="tree__g">05_UserBoard' +
          '<div class="tree__f">user.h</div>' +
        '</div>' +
        '<div class="tree__g">06_SoftComponent' +
          '<div class="tree__f">gpio.c</div><div class="tree__f">uart.c</div><div class="tree__f">adc.c</div>' +
        '</div>' +
        '<div class="tree__g tree__g--open">07_NosPrg' +
          '<div class="tree__f tree__f--on">main.c</div>' +
          '<div class="tree__f">isr.c</div>' +
          '<div class="tree__f">includes.h</div>' +
        '</div>' +
        '<div class="tree__g">Debug</div>' +
      '</div>';
  }

  function serialPaneHTML(i) {
    return '' +
      '<div class="uart__pane' + (i === 0 ? ' is-on' : '') + '" data-pane="' + i + '">' +
        '<div class="uart__row">' +
          '<label class="uart__lab">串口</label>' +
          '<select class="uart__sel" data-port>' +
            (i === 0
              ? '<option>COM3</option><option>COM4</option>'
              : '<option>COM5</option><option>COM6</option>') +
          '</select>' +
          '<label class="uart__lab">波特率</label>' +
          '<select class="uart__sel" data-baud><option>9600</option><option selected>115200</option></select>' +
          '<button class="uart__open" type="button" data-open>打开串口</button>' +
        '</div>' +
        '<div class="uart__row uart__row--send">' +
          '<input class="uart__in" data-send placeholder="发送给单片机（仿真里回显）">' +
          '<button class="uart__btn" type="button" data-tx>发送</button>' +
        '</div>' +
        '<div class="uart__row uart__row--opts">' +
          '<label class="uart__chk"><input type="checkbox" data-hex> 十六进制显示</label>' +
          '<button class="uart__btn uart__btn--mini" type="button" data-clear>清空接收</button>' +
        '</div>' +
        '<pre class="uart__rx" data-rx></pre>' +
      '</div>';
  }

  function serialHTML() {
    return '' +
      '<div class="uart">' +
        '<div class="uart__bar"><span class="uart__title">串口调试助手</span>' +
          '<span class="uart__tabs">' +
            '<button class="uart__tab is-on" type="button" data-tab="0">串口1</button>' +
            '<button class="uart__tab" type="button" data-tab="1">串口2</button>' +
          '</span>' +
        '</div>' +
        serialPaneHTML(0) + serialPaneHTML(1) +
      '</div>';
  }

  function mount(host, cfg) {
    cfg = cfg || {};
    var sim = McuSim.create({ temp: cfg.temp == null ? 25 : cfg.temp });
    var startTemp = cfg.temp == null ? 25 : cfg.temp;
    var timer = null;
    var isOpen = false;

    host.innerHTML = '' +
      '<div class="mcu">' +
        '<div class="mcu__bar">' +
          '<div class="mcu__title"><span class="mcu__badge">AHL-MCU6</span>' +
            '<span class="mcu__name">' + esc(cfg.title || '仿真实验') + '</span></div>' +
          '<div class="mcu__acts">' +
            '<button class="mcu__btn mcu__btn--go" type="button" data-run>▶ 编译并运行</button>' +
            '<button class="mcu__btn" type="button" data-reset>■ 停止</button>' +
            '<button class="mcu__btn" type="button" data-fs>⛶ 全屏</button>' +
          '</div>' +
        '</div>' +
        '<p class="mcu__tip">' + (cfg.subtitle || '') + '</p>' +
        '<p class="mcu__mobile">仿真实验建议用平板或电脑打开：手机屏幕放不下「编辑器 + 开发板 + 串口」。</p>' +
        '<div class="mcu__body">' +
          '<aside class="mcu__side">' + treeHTML() + '</aside>' +
          '<section class="mcu__main">' +
            '<div class="mcu__tabs"><span class="mcu__tab mcu__tab--on">main.c</span>' +
              '<span class="mcu__tab">isr.c</span><span class="mcu__tab">includes.h</span></div>' +
            '<div class="mcu__edit">' +
              '<div class="mcu__ln" data-ln></div>' +
              '<div class="mcu__wrap">' +
                '<pre class="mcu__hl" data-hl aria-hidden="true"></pre>' +
                '<textarea class="mcu__ta" spellcheck="false" wrap="off" data-ta></textarea>' +
              '</div>' +
            '</div>' +
            '<div class="mcu__out">' +
              '<div class="mcu__outbar"><span>编译输出</span><em data-outtag></em>' +
                '<button class="mcu__mini" type="button" data-outclear>清空</button></div>' +
              '<pre class="mcu__outbody" data-outbody></pre>' +
            '</div>' +
          '</section>' +
          '<aside class="mcu__dev">' + boardHTML() + serialHTML() + '</aside>' +
        '</div>' +
      '</div>';

    var ta = host.querySelector('[data-ta]');
    var hl = host.querySelector('[data-hl]');
    var ln = host.querySelector('[data-ln]');
    var outBody = host.querySelector('[data-outbody]');
    var outTag = host.querySelector('[data-outtag]');
    var runBtn = host.querySelector('[data-run]');
    var resetBtn = host.querySelector('[data-reset]');
    var fsBtn = host.querySelector('[data-fs]');
    var range = host.querySelector('.brd__range');
    var tval = host.querySelector('.brd__tval');
    var panes = [0, 1].map(function (i) {
      var pane = host.querySelector('[data-pane="' + i + '"]');
      return {
        el: pane,
        port: pane.querySelector('[data-port]'),
        baud: pane.querySelector('[data-baud]'),
        open: pane.querySelector('[data-open]'),
        send: pane.querySelector('[data-send]'),
        tx: pane.querySelector('[data-tx]'),
        clear: pane.querySelector('[data-clear]'),
        hex: pane.querySelector('[data-hex]'),
        rx: pane.querySelector('[data-rx]'),
        isOpen: false
      };
    });
    host.__sim = sim;
    host.__panes = null;
    var ledEls = {};
    ['red', 'green', 'blue'].forEach(function (k) { ledEls[k] = host.querySelector('[data-led="' + k + '"]'); });

    range.value = startTemp;
    tval.textContent = Number(startTemp).toFixed(1) + ' ℃';
    sim.temp = startTemp;
    ta.value = cfg.starter || '';
    paint();

    /* ---- 编辑器 ---- */
    function paint() {
      var v = ta.value;
      hl.innerHTML = tokenise(v) + '\n';
      var n = v.split('\n').length;
      var s = '';
      for (var i = 1; i <= Math.max(n, 18); i++) s += '<span>' + i + '</span>';
      ln.innerHTML = s;
      sync();
    }

    function sync() {
      hl.scrollTop = ta.scrollTop;
      hl.scrollLeft = ta.scrollLeft;
      ln.scrollTop = ta.scrollTop;
    }

    /* ---- 板子 ---- */
    function shade(hex, k) {
      var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
      return 'rgb(' + Math.round(r * k) + ',' + Math.round(g * k) + ',' + Math.round(b * k) + ')';
    }

    function setLed(name, v) {
      var el = ledEls[name];
      if (!el) return;
      if (v > 0.02) {
        el.setAttribute('fill', LED[name]);
        el.style.opacity = String(0.55 + 0.45 * Math.min(1, v));
      } else {
        el.setAttribute('fill', shade(LED[name], 0.16));
        el.style.opacity = '0.9';
      }
    }

    /* ---- 输出面板 ---- */
    function outClear() { outBody.textContent = ''; }
    function outLine(text, cls) {
      var sp = document.createElement('span');
      if (cls) sp.className = cls;
      sp.textContent = text + '\n';
      outBody.appendChild(sp);
      outBody.scrollTop = outBody.scrollHeight;
    }

    /* ---- 串口 ---- */
    function rxWrite(text, idx) {
      var p = panes[idx || 0];
      if (!p) return;
      if (p.hex.checked) {
        var arr = [];
        for (var i = 0; i < text.length; i++) arr.push(('0' + text.charCodeAt(i).toString(16)).slice(-2).toUpperCase());
        p.rx.textContent += arr.join(' ') + ' ';
      } else {
        p.rx.textContent += text;
      }
      p.rx.scrollTop = p.rx.scrollHeight;
    }

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    function resetBoard() {
      ['red', 'green', 'blue'].forEach(function (k) { setLed(k, 0); });
    }

    function play(events, totalMs) {
      stop();
      if (!events.length) return;
      var speed = totalMs > 0 ? Math.min(1, 3600 / totalMs) : 1;
      var t0 = Date.now();
      var idx = 0;
      timer = setInterval(function () {
        var vt = (Date.now() - t0) / speed;
        while (idx < events.length && events[idx].t <= vt) {
          var ev = events[idx++];
          if (ev.k === 'led') setLed(ev.name, ev.v);
          else if (ev.k === 'out') rxWrite(ev.text, ev.port === 3 ? 1 : 0);
        }
        if (idx >= events.length) stop();
      }, 16);
    }

    function run() {
      stop();
      resetBoard();
      outClear();
      outLine('*** 使用构件库 AHL-MCU6（网页仿真） ***', 'bo-dim');
      outLine("Build target 'Flash-STM32L431'", 'bo-dim');
      outLine('compiling main.c...', 'bo-dim');

      var res = sim.run(ta.value);
      if (!res.ok) {
        var where = res.line ? 'main.c(' + res.line + '): ' : 'main.c: ';
        outLine(where + 'error: ' + res.msg, 'bo-err');
        outLine('1 Error(s), 0 Warning(s).', 'bo-err');
        outTag.textContent = '1 error';
        outTag.className = 'is-bad';
        return;
      }
      outLine('linking...', 'bo-dim');
      outLine('Program Size: Code=' + (1200 + sim.events.length * 7) + ' RO-data=164 RW-data=12 ZI-data=1024', 'bo-dim');
      outLine('Build Time Elapsed: 00:00:01', 'bo-dim');
      outLine('0 Error(s), 0 Warning(s).', 'bo-ok');
      outTag.textContent = '0 error';
      outTag.className = 'is-ok';

      if (!panes[0].isOpen) {
        panes[0].isOpen = true;
        panes[0].open.textContent = '关闭串口';
        panes[0].open.classList.add('is-on');
      }

      var last = sim.events.length ? sim.events[sim.events.length - 1].t : 0;
      play(sim.events.slice(), Math.max(last, 1));
      if (!sim.events.length) {
        setLed('red', sim.leds.red); setLed('green', sim.leds.green); setLed('blue', sim.leds.blue);
        if (res.out) rxWrite(res.out, 0);
      }
    }

    /* ---- 交互 ---- */
    ta.addEventListener('input', paint);
    ta.addEventListener('scroll', sync);
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        var s = ta.selectionStart, en = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(en);
        ta.selectionStart = ta.selectionEnd = s + 4;
        paint();
      }
    });

    runBtn.addEventListener('click', run);
    resetBtn.addEventListener('click', function () {
      stop();
      resetBoard();
      rx.textContent = '';
      outLine('— 已停止 —', 'bo-dim');
    });
    host.querySelector('[data-outclear]').addEventListener('click', outClear);

    range.addEventListener('input', function () {
      sim.temp = parseFloat(range.value);
      tval.textContent = parseFloat(range.value).toFixed(1) + ' ℃';
    });

    panes.forEach(function (p) {
      p.open.addEventListener('click', function () {
        p.isOpen = !p.isOpen;
        p.open.textContent = p.isOpen ? '关闭串口' : '打开串口';
        p.open.classList.toggle('is-on', p.isOpen);
        p.rx.textContent += p.isOpen
          ? '[' + p.port.value + '] 已打开，' + p.baud.value + ' 8N1\n'
          : '串口已关闭\n';
        p.rx.scrollTop = p.rx.scrollHeight;
      });
      p.clear.addEventListener('click', function () { p.rx.textContent = ''; });
      p.tx.addEventListener('click', function () {
        var v = String(p.send.value || '');
        if (!v) return;
        p.rx.textContent += '→ ' + v + '\n';
        p.rx.scrollTop = p.rx.scrollHeight;
        p.send.value = '';
      });
      p.send.addEventListener('keydown', function (e) { if (e.key === 'Enter') p.tx.click(); });
    });

    host.__panes = panes;

    var tabBtns = host.querySelectorAll('[data-tab]');
    Array.prototype.forEach.call(tabBtns, function (b) {
      b.addEventListener('click', function () {
        var idx = Number(b.getAttribute('data-tab'));
        Array.prototype.forEach.call(tabBtns, function (x) { x.classList.toggle('is-on', x === b); });
        panes.forEach(function (p, i) { p.el.classList.toggle('is-on', i === idx); });
      });
    });

    var fsPlaceholder = null;

    function setFull(on) {
      var el = host.querySelector('.mcu') || (fsPlaceholder && fsPlaceholder.__mcu) || null;
      if (!el) return;
      if (on) {
        if (el.parentNode !== document.body) {
          fsPlaceholder = document.createComment('mcu-full');
          fsPlaceholder.__mcu = el;
          el.parentNode.insertBefore(fsPlaceholder, el);
          document.body.appendChild(el);
        }
      } else if (fsPlaceholder && fsPlaceholder.parentNode) {
        fsPlaceholder.parentNode.replaceChild(el, fsPlaceholder);
        fsPlaceholder = null;
      }
      el.setAttribute('data-full', on ? '1' : '0');
      document.documentElement.classList.toggle('mcu-fs', on);
      fsBtn.textContent = on ? '⤡ 退出全屏' : '⛶ 全屏';
      setTimeout(function () { paint(); }, 60);
    }

    document.addEventListener('fullscreenchange', function () {
      var el = host.querySelector('.mcu');
      var on = document.fullscreenElement === el;
      el.classList.toggle('mcu--fs', on);
      fsBtn.textContent = on ? '⤡ 退出全屏' : '⛶ 全屏';
      if (on) document.documentElement.classList.add('mcu-fs');
      else document.documentElement.classList.remove('mcu-fs');
      setTimeout(function () { paint(); }, 60);
    });

    fsBtn.addEventListener('click', function () {
      var el = host.querySelector('.mcu');
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      if (el.getAttribute('data-full') === '1') { setFull(false); return; }
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(function () { setFull(true); });
      } else {
        setFull(true);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var el = host.querySelector('.mcu') || document.body.querySelector('.mcu');
        if (el && el.getAttribute('data-full') === '1') setFull(false);
      }
    });

    outLine('*** 就绪：点「编译并运行」 ***', 'bo-dim');

    return { run: run, sim: sim, textarea: ta };
  }

  global.McuSimUI = { mount: mount };
})(window);
