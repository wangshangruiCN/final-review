/* 微控制器嵌入式系统 —— 金葫芦风格仿真面板
   McuSimUI.mount(host, cfg)
   cfg: { title, subtitle, starter, expect?, temp?:25 }
   依赖：assets/js/mcu-sim.js（window.McuSim）
*/
(function (global) {
  'use strict';

  var LED_COLORS = { red: '#e2483d', green: '#33b06a', blue: '#2f6fe0' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function boardHTML() {
    return '' +
      '<div class="sim-board">' +
        '<svg viewBox="0 0 240 170" class="sim-board__svg" role="img" aria-label="金葫芦开发板">' +
          '<rect x="6" y="6" width="228" height="158" rx="10" fill="#14332a" stroke="#0d241d"/>' +
          '<rect x="14" y="14" width="212" height="142" rx="6" fill="none" stroke="#2b5a49" stroke-dasharray="3 4"/>' +
          /* LED 灯 */
          '<circle class="sim-led" data-led="red" cx="70" cy="52" r="14" fill="#33191a" stroke="#00000055"/>' +
          '<circle class="sim-led" data-led="green" cx="120" cy="52" r="14" fill="#16261c" stroke="#00000055"/>' +
          '<circle class="sim-led" data-led="blue" cx="170" cy="52" r="14" fill="#141d33" stroke="#00000055"/>' +
          '<text x="70" y="82" fill="#9fc9b6" font-size="11" text-anchor="middle">RED</text>' +
          '<text x="120" y="82" fill="#9fc9b6" font-size="11" text-anchor="middle">GREEN</text>' +
          '<text x="170" y="82" fill="#9fc9b6" font-size="11" text-anchor="middle">BLUE</text>' +
          /* MCU */
          '<rect x="46" y="98" width="148" height="46" rx="6" fill="#1d2b33" stroke="#3a5563"/>' +
          '<text x="120" y="118" fill="#cfe7f5" font-size="11" text-anchor="middle">STM32L431</text>' +
          '<text x="120" y="134" fill="#7fa6b8" font-size="10" text-anchor="middle">GEC · 金葫芦</text>' +
          /* 串口 */
          '<rect x="198" y="98" width="28" height="18" rx="3" fill="#26333b" stroke="#3a5563"/>' +
          '<text x="212" y="111" fill="#7fa6b8" font-size="9" text-anchor="middle">UART</text>' +
        '</svg>' +
        '<div class="sim-board__temp">' +
          '<span class="sim-board__tlabel">热敏温度</span>' +
          '<input class="sim-board__trange" type="range" min="-20" max="85" step="0.5" value="25">' +
          '<span class="sim-board__tval">25.0 ℃</span>' +
        '</div>' +
      '</div>';
  }

  function treeHTML() {
    return '' +
      '<div class="sim-tree" role="tree">' +
        '<div class="sim-tree__root">AHL-MCU6</div>' +
        '<div class="sim-tree__group">01_Doc</div>' +
        '<div class="sim-tree__group">02_CPU</div>' +
        '<div class="sim-tree__group">03_MCU</div>' +
        '<div class="sim-tree__group">04_GEC</div>' +
        '<div class="sim-tree__group">05_UserBoard' +
          '<div class="sim-tree__file">user.h</div>' +
        '</div>' +
        '<div class="sim-tree__group">06_SoftComponent' +
          '<div class="sim-tree__file">gpio.c · uart.c · adc.c</div>' +
        '</div>' +
        '<div class="sim-tree__group sim-tree__group--open">07_NosPrg' +
          '<div class="sim-tree__file sim-tree__file--active">main.c</div>' +
          '<div class="sim-tree__file">isr.c</div>' +
          '<div class="sim-tree__file">includes.h</div>' +
        '</div>' +
      '</div>';
  }

  function mount(host, cfg) {
    cfg = cfg || {};
    var sim = McuSim.create({ temp: cfg.temp == null ? 25 : cfg.temp });
    var startTemp = cfg.temp == null ? 25 : cfg.temp;
    var playTimer = null;

    host.innerHTML = '' +
      '<div class="sim">' +
        '<div class="sim__main">' +
          '<div class="sim__head">' +
            '<div class="sim__eyebrow">仿真实验 · AHL-MCU6</div>' +
            '<h1 class="sim__title">' + esc(cfg.title || '仿真实验') + '</h1>' +
            (cfg.subtitle ? '<p class="sim__sub">' + cfg.subtitle + '</p>' : '') +
          '</div>' +
          '<div class="sim__editor">' +
            '<div class="sim__edbar">' +
              '<span class="sim__dot r"></span><span class="sim__dot y"></span><span class="sim__dot g"></span>' +
              '<span class="sim__file">main.c</span>' +
              '<span class="sim__chip">C · AHL-MCU6</span>' +
              '<button class="sim__run" type="button" data-sim-run>▶ 编译并运行</button>' +
            '</div>' +
            '<div class="sim__code">' +
              '<div class="sim__gutter" data-sim-gutter></div>' +
              '<textarea class="sim__ta" spellcheck="false" wrap="off" data-sim-ta></textarea>' +
            '</div>' +
            '<div class="sim__status" data-sim-status>就绪 · 先点「编译并运行」</div>' +
          '</div>' +
          '<div class="sim__serial">' +
            '<div class="sim__serialbar">' +
              '<span class="sim__stitle">串口工具</span>' +
              '<span class="sim__chip">UART_User · 115200 · 8N1</span>' +
              '<button class="sim__mini" type="button" data-sim-clear>清空</button>' +
            '</div>' +
            '<pre class="sim__term" data-sim-term></pre>' +
          '</div>' +
        '</div>' +
        '<aside class="sim__side">' +
          boardHTML() +
          '<div class="sim__sidecard"><div class="sim__sidetitle">工程文件</div>' + treeHTML() + '</div>' +
          '<div class="sim__hint">板子上的灯与温度会随程序变化；串口输出打在下方终端里。</div>' +
        '</aside>' +
      '</div>';

    var ta = host.querySelector('[data-sim-ta]');
    var gutter = host.querySelector('[data-sim-gutter]');
    var term = host.querySelector('[data-sim-term]');
    var statusEl = host.querySelector('[data-sim-status]');
    var runBtn = host.querySelector('[data-sim-run]');
    var clearBtn = host.querySelector('[data-sim-clear]');
    var range = host.querySelector('.sim-board__trange');
    var tval = host.querySelector('.sim-board__tval');
    var leds = {};
    ['red', 'green', 'blue'].forEach(function (k) {
      leds[k] = host.querySelector('[data-led="' + k + '"]');
    });

    range.value = startTemp;
    tval.textContent = Number(startTemp).toFixed(1) + ' ℃';
    sim.temp = startTemp;
    ta.value = cfg.starter || '';
    paint();

    function paint() {
      var n = ta.value.split('\n').length;
      var html = '';
      for (var i = 1; i <= Math.max(n, 14); i++) html += '<span>' + i + '</span>';
      gutter.innerHTML = html;
      gutter.scrollTop = ta.scrollTop;
    }

    function setLed(name, v) {
      var el = leds[name];
      if (!el) return;
      var base = LED_COLORS[name];
      el.setAttribute('fill', v > 0.02 ? base : shade(base, v > 0 ? 0.25 : 0.12));
      el.style.opacity = v > 0.02 ? String(0.55 + 0.45 * Math.min(1, v)) : '0.75';
    }

    function shade(hex, k) {
      var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
      return 'rgb(' + Math.round(r * k) + ',' + Math.round(g * k) + ',' + Math.round(b * k) + ')';
    }

    function resetBoard() {
      ['red', 'green', 'blue'].forEach(function (k) { setLed(k, 0); });
      term.textContent = '';
    }

    function writeTerm(text) {
      term.textContent += text;
      term.scrollTop = term.scrollHeight;
    }

    function stopPlay() {
      if (playTimer) { clearInterval(playTimer); playTimer = null; }
    }

    function play(events, totalMs) {
      stopPlay();
      if (!events || !events.length) return;
      var budget = 3600;
      var speed = totalMs > 0 ? Math.min(1, budget / totalMs) : 1;
      var t0 = Date.now();
      var idx = 0;
      // 用 setInterval 而不是 rAF：切到后台标签页/无头环境也能稳定播完
      playTimer = setInterval(function () {
        var vt = (Date.now() - t0) / speed;
        while (idx < events.length && events[idx].t <= vt) {
          var ev = events[idx++];
          if (ev.k === 'led') setLed(ev.name, ev.v);
          else if (ev.k === 'out') writeTerm(ev.text);
        }
        if (idx >= events.length) {
          stopPlay();
          var last = events[events.length - 1];
          if (last && last.k === 'led') setLed(last.name, last.v);
        }
      }, 16);
    }

    function run() {
      stopPlay();
      resetBoard();
      sim.reset();
      sim.temp = parseFloat(range.value);
      var res = sim.run(ta.value);
      if (!res.ok) {
        var where = res.line ? 'main.c(' + res.line + '): ' : '';
        var kind = res.phase === 'compile' ? 'error' : 'error';
        statusEl.className = 'sim__status sim__status--bad';
        statusEl.textContent = where + kind + ': ' + res.msg;
        return;
      }
      statusEl.className = 'sim__status sim__status--ok';
      statusEl.textContent = '编译 0 error, 0 warning · 运行结束，用时 ' + res.time + ' ms';
      var last = sim.events.length ? sim.events[sim.events.length - 1].t : 0;
      play(sim.events.slice(), Math.max(last, 1));
      if (!sim.events.length) {
        setLed('red', sim.leds.red); setLed('green', sim.leds.green); setLed('blue', sim.leds.blue);
        if (res.out) writeTerm(res.out);
      }
    }

    ta.addEventListener('input', paint);
    ta.addEventListener('scroll', function () { gutter.scrollTop = ta.scrollTop; });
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
    clearBtn.addEventListener('click', function () { term.textContent = ''; });
    range.addEventListener('input', function () {
      sim.temp = parseFloat(range.value);
      tval.textContent = parseFloat(range.value).toFixed(1) + ' ℃';
    });

    return { run: run, sim: sim, textarea: ta };
  }

  global.McuSimUI = { mount: mount };
})(window);
