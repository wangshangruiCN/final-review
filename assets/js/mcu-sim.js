/* ============================================================
   金葫芦仿真（AHL-GEC-IDE 简化版）
   - 一个受限 C 解释器：够跑这门课的实验（GPIO / UART / ADC / PWM / SysTick / 延时）
   - 板子面板：RGB 三灯、温度旋钮（驱动内部温度通道）、串口终端
   - 语法/类型错误按 IDE 风格报：main.c(行): error: ...
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------------- 常量与宏 ---------------- */
  var MACROS = {
    PTB_NUM: 0x100, PTA_NUM: 0x200, PTC_NUM: 0x300,
    LIGHT_RED: 0x107, LIGHT_GREEN: 0x108, LIGHT_BLUE: 0x109,
    GPIO_OUTPUT: 1, GPIO_INPUT: 0,
    LIGHT_ON: 0, LIGHT_OFF: 1,
    UART_Debug: 3, UART_User: 2,
    AD_MCU_TEMP: 17, AD_TEMP: 15,
    ADC_CHANNEL_TEMPSENSOR: 17,
    ADC_CHANNEL_0: 0, ADC_CHANNEL_1: 1, ADC_CHANNEL_2: 2, ADC_CHANNEL_3: 3, ADC_CHANNEL_4: 4, ADC_CHANNEL_5: 5, ADC_CHANNEL_6: 6, ADC_CHANNEL_7: 7, ADC_CHANNEL_8: 8, ADC_CHANNEL_9: 9, ADC_CHANNEL_10: 10, ADC_CHANNEL_11: 11, ADC_CHANNEL_12: 12, ADC_CHANNEL_13: 13, ADC_CHANNEL_14: 14, ADC_CHANNEL_15: 15,
    AD_SINGLE: 0, AD_DIFF: 1,
    PWM_1: 1, PWM_2: 2, PWM_POLARITY: 0
  };

  /* ---------------- 词法 ---------------- */
  var RE_TOKEN = /\s+|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|((?:0[xX][0-9a-fA-F]+)|(?:\d+\.\d*)|(?:\.\d+)|(?:\d+))|("(?:\\.|[^"\\])*")|('(?:\\.|[^'\\])*')|([A-Za-z_]\w*)|(<<=|>>=|\+\+|--|\+=|-=|\*=|\/=|%=|==|!=|<=|>=|&&|\|\||<<|>>|->|[-+*/%&|^~!<>=?:;,.(){}\[\]])/g;

  function tokenize(src, lineBase) {
    var toks = [], m, line = lineBase || 1, last = 0;
    RE_TOKEN.lastIndex = 0;
    while ((m = RE_TOKEN.exec(src))) {
      if (m.index > last) {
        var gap = src.slice(last, m.index);
        line += (gap.match(/\n/g) || []).length;
      }
      last = RE_TOKEN.lastIndex;
      if (m[1]) { line += (m[1].match(/\n/g) || []).length; continue; }
      if (m[2]) toks.push({ t: 'num', v: parseNum(m[2]), line: line, raw: m[2] });
      else if (m[3]) toks.push({ t: 'str', v: unescape(m[3].slice(1, -1)), line: line, raw: m[3] });
      else if (m[4]) toks.push({ t: 'num', v: unescape(m[4].slice(1, -1)).charCodeAt(0), line: line, raw: m[4] });
      else if (m[5]) toks.push({ t: 'id', v: m[5], line: line });
      else if (m[6]) toks.push({ t: 'op', v: m[6], line: line });
    }
    if (last < src.length) line += ((src.slice(last).match(/\n/g) || []).length);
    toks.push({ t: 'eof', v: '', line: line });
    return toks;
  }
  function parseNum(s) {
    if (/^0[xX]/.test(s)) return parseInt(s, 16);
    if (/\./.test(s)) return parseFloat(s);
    return parseInt(s, 10);
  }
  function unescape(s) {
    return s.replace(/\\(n|r|t|0|\\|"|')/g, function (_, c) {
      return { n: '\n', r: '\r', t: '\t', 0: '\0', '\\': '\\', '"': '"', "'": "'" }[c];
    });
  }

  /* ---------------- 语法分析 ---------------- */
  var TYPES = { int: 1, char: 1, float: 1, double: 1, void: 1, uint8_t: 1, uint16_t: 1, uint32_t: 1, int8_t: 1, int16_t: 1, int32_t: 1, uint64_t: 1, size_t: 1, static: 1, const: 1, unsigned: 1, signed: 1, long: 1, short: 1 };

  function Parser(toks) { this.toks = toks; this.i = 0; this.macros = {}; }

  Parser.prototype.pe = function () { return this.toks[this.i]; };
  Parser.prototype.next = function () { return this.toks[this.i++]; };
  Parser.prototype.err = function (msg, extra) {
    var t = this.pe();
    var e = new Error(msg);
    e.line = t.line; e.ide = extra || null; e.isParse = true;
    throw e;
  };
  Parser.prototype.is = function (v) { var t = this.pe(); return (t.t === 'op' || t.t === 'id') && t.v === v; };
  Parser.prototype.eat = function (v) { if (this.is(v)) { this.i++; return true; } return false; };
  Parser.prototype.expect = function (v) {
    if (!this.eat(v)) this.err('expected "' + v + '"', 'expected a "' + v + '"');
  };

  Parser.prototype.parseProgram = function () {
    var body = [];
    while (this.pe().t !== 'eof') body.push(this.parseStatement());
    return { k: 'block', body: body };
  };

  Parser.prototype.parseType = function () {
    var parts = [], saw = false;
    this._static = false;
    while (this.pe().t === 'id' && TYPES[this.pe().v]) {
      var w = this.next().v;
      if (w === 'static') this._static = true; else parts.push(w);
      saw = true;
      if (this.pe().t === 'id' && !TYPES[this.pe().v]) break;
    }
    return saw ? (parts[parts.length - 1] || 'int') : null;
  };

  Parser.prototype.parseStatement = function () {
    var t = this.pe();
    if (t.t === 'op' && t.v === '{') return this.parseBlock();
    if (t.t === 'op' && t.v === ';') { this.i++; return { k: 'empty', line: t.line }; }
    if (t.t === 'id') {
      if (t.v === 'if') return this.parseIf();
      if (t.v === 'while') return this.parseWhile();
      if (t.v === 'for') return this.parseFor();
      if (t.v === 'return') { this.i++; var rv = this.is(';') ? null : this.parseExpr(); this.expect(';'); return { k: 'return', e: rv, line: t.line }; }
      var save = this.i;
      var ty = this.parseType();
      if (ty) {
        if (this.pe().t === 'op' && this.pe().v === '*') this.i++;
        if (this.pe().t === 'id') return this.parseDecl(ty);
        this.i = save;
      }
    }
    var e = this.parseExpr();
    this.expect(';');
    return { k: 'expr', e: e, line: t.line };
  };

  Parser.prototype.parseBlock = function () {
    var line = this.next().line;
    var body = [];
    while (!(this.pe().t === 'op' && this.pe().v === '}')) {
      if (this.pe().t === 'eof') this.err('unexpected end of file', 'expected a "}"');
      body.push(this.parseStatement());
    }
    this.next();
    return { k: 'block', body: body, line: line };
  };

  Parser.prototype.parseIf = function () {
    var line = this.next().line;
    this.expect('(');
    var c = this.parseExpr();
    this.expect(')');
    var then = this.parseStatement();
    var els = null;
    if (this.is('else')) { this.i++; els = this.parseStatement(); }
    return { k: 'if', c: c, then: then, els: els, line: line };
  };
  Parser.prototype.parseWhile = function () {
    var line = this.next().line;
    this.expect('(');
    var c = this.parseExpr();
    this.expect(')');
    var body = this.parseStatement();
    return { k: 'while', c: c, body: body, line: line };
  };
  Parser.prototype.parseFor = function () {
    var line = this.next().line;
    this.expect('(');
    var init = null, cond = null, step = null;
    if (!this.is(';')) {
      var ty = this.parseType();
      if (ty) init = this.parseDecl(ty, true); else { init = { k: 'expr', e: this.parseExpr(), line: line }; this.expect(';'); }
    } else this.expect(';');
    if (!this.is(';')) cond = this.parseExpr();
    this.expect(';');
    if (!this.is(')')) step = this.parseExpr();
    this.expect(')');
    var body = this.parseStatement();
    return { k: 'for', init: init, cond: cond, step: step, body: body, line: line };
  };

  Parser.prototype.parseDecl = function (ty, inFor) {
    var line = this.pe().line, decls = [];
    for (;;) {
      if (this.pe().t !== 'id') this.err('expected identifier', 'expected an identifier');
      var name = this.next().v;
      var arr = 0, init = null;
      if (this.is('[')) { this.i++; if (!this.is(']')) arr = this.parseExpr(); this.expect(']'); }
      if (this.eat('=')) init = this.parseExpr();
      decls.push({ name: name, arr: arr, init: init });
      if (!this.eat(',')) break;
    }
    if (!inFor) this.expect(';');
    return { k: 'decl', ty: ty, decls: decls, line: line, static: !!this._static };
  };

  /* 表达式（优先级） */
  Parser.prototype.parseExpr = function () { return this.parseAssign(); };
  Parser.prototype.parseAssign = function () {
    var left = this.parseCond();
    var t = this.pe();
    if (t.t === 'op' && ['=', '+=', '-=', '*=', '/=', '%='].indexOf(t.v) >= 0) {
      this.i++;
      var right = this.parseAssign();
      return { k: 'assign', op: t.v, l: left, r: right, line: t.line };
    }
    return left;
  };
  Parser.prototype.parseCond = function () {
    var c = this.parseBinary(0);
    if (this.is('?')) {
      this.i++;
      var a = this.parseAssign();
      this.expect(':');
      var b = this.parseAssign();
      return { k: 'cond', c: c, a: a, b: b };
    }
    return c;
  };
  var LEVELS = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '<=', '>', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
  Parser.prototype.parseBinary = function (lv) {
    if (lv >= LEVELS.length) return this.parseUnary();
    var left = this.parseBinary(lv + 1);
    for (;;) {
      var t = this.pe();
      if (t.t !== 'op' || LEVELS[lv].indexOf(t.v) < 0) return left;
      this.i++;
      var right = this.parseBinary(lv + 1);
      left = { k: 'bin', op: t.v, l: left, r: right, line: t.line };
    }
  };
  Parser.prototype.parseUnary = function () {
    var t = this.pe();
    if (t.t === 'op' && ['-', '+', '!', '~', '++', '--', '*', '&'].indexOf(t.v) >= 0) {
      this.i++;
      return { k: 'un', op: t.v, e: this.parseUnary(), line: t.line };
    }
    return this.parsePostfix();
  };
  Parser.prototype.parsePostfix = function () {
    var e = this.parsePrimary();
    for (;;) {
      var t = this.pe();
      if (t.t === 'op' && (t.v === '++' || t.v === '--')) {
        this.i++;
        e = { k: 'post', op: t.v, e: e, line: t.line };
      } else if (t.t === 'op' && t.v === '[') {
        this.i++; var idx = this.parseExpr(); this.expect(']');
        e = { k: 'index', obj: e, idx: idx, line: t.line };
      } else if (t.t === 'op' && t.v === '(') {
        this.i++;
        var args = [];
        if (!this.is(')')) { do { args.push(this.parseAssign()); } while (this.eat(',')); }
        this.expect(')');
        e = { k: 'call', fn: e, args: args, line: t.line };
      } else if (t.t === 'op' && (t.v === '.' || t.v === '->')) {
        this.i++; this.next();
        e = e;
      } else return e;
    }
  };
  Parser.prototype.parsePrimary = function () {
    var t = this.next();
    if (t.t === 'num') return { k: 'num', v: t.v, line: t.line };
    if (t.t === 'str') return { k: 'str', v: t.v, line: t.line };
    if (t.t === 'id') {
      if (MACROS.hasOwnProperty(t.v)) return { k: 'num', v: MACROS[t.v], line: t.line };
      return { k: 'id', v: t.v, line: t.line };
    }
    if (t.t === 'op' && t.v === '(') { var e = this.parseExpr(); this.expect(')'); return e; }
    this.i--;
    this.err('unexpected token "' + (t.v || t.t) + '"', 'expected an expression');
  };

  /* ---------------- 解释器 ---------------- */
  function Env(parent) { this.vars = Object.create(null); this.parent = parent; this.frame = parent ? parent.frame : null; }
  Env.prototype.get = function (n) {
    if (n in this.vars) return this.vars[n];
    if (this.parent) return this.parent.get(n);
    throw new Error('undefined:' + n);
  };
  Env.prototype.has = function (n) { return n in this.vars || (this.parent && this.parent.has(n)); };
  Env.prototype.def = function (n, v) { this.vars[n] = v; };
  Env.prototype.set = function (n, v) {
    if (n in this.vars) { this.vars[n] = v; return; }
    if (this.parent && this.parent.has(n)) { this.parent.set(n, v); return; }
    throw new Error('undefined:' + n);
  };

  function Sim(opts) {
    this.board = opts.board || {};
    this.serial = opts.serial || { write: function () {} };
    this.out = '';
    this.temp = (opts.temp == null || isNaN(opts.temp)) ? 25 : Number(opts.temp);
    this.reset();
  }

  Sim.prototype.reset = function () {
    this.time = 0;
    this.leds = { red: 0, green: 0, blue: 0 };       // 0 灭 1 亮，pwm 用 0~1
    this.pins = {};                                   // pin -> state
    // 温度是「实验环境」，编译/复位都保留，只有显式改才变
    if (typeof this.temp !== 'number') this.temp = 25;
    this.systick = 0;                                 // 中断间隔 ms
    this.steps = 0;
    this.funcs = {};
    this.frozen = false;
    this.pwm = {};
    this.events = [];
    this.stubs = [];
    this.allowStubs = true;
    this.consts = {
      FlashSector0: 0, FlashSector1: 1, FlashSector2: 2, FlashSector3: 3,
      FlashPage0: 0, FlashPage1: 1,
      PWM_USER: 0, PWM_PLUS: 0, PWM_MINUS: 1, PWM_CENTER: 2,
      GPIO_OUTPUT: 1, GPIO_INPUT: 0, LIGHT_ON: 0, LIGHT_OFF: 1
    };
    this.sec = 0;
  };

  Sim.prototype.now = function () { return this.time; };

  Sim.prototype.setLed = function (name, v) {
    v = (v === 1 || v === true) ? 1 : Math.max(0, Math.min(1, Number(v) || 0));
    if (this.leds[name] === v) return;
    this.leds[name] = v;
    if (this.events.length < 4000) this.events.push({ t: this.time, k: 'led', name: name, v: v });
  };

  Sim.prototype.ledOf = function (pin) {
    var low = pin & 0xf;
    if (low === 7) return 'red';
    if (low === 8) return 'green';
    if (low === 9) return 'blue';
    return null;
  };

  Sim.prototype.advance = function (ms) {
    var t = ms;
    while (t > 0 && this.systick > 0) {
      var next = this.systick - (this.time % this.systick);
      var d = Math.min(t, next);
      this.time += d; t -= d;
      if (this.time % this.systick === 0) this.fireSystick();
    }
    if (t > 0) this.time += t;
    if (this.time % (this.systick || 1) === 0 && this.systick > 0) { /* already handled */ }
  };

  Sim.prototype.fireSystick = function () {
    var f = this.funcs['SysTick_Handler'];
    if (f) {
      var saved = this.tickCounter;
      this.runFunc(f, []);
    }
  };

  Sim.prototype.runFunc = function (node, args) {
    var prevFunc = this.currentFunc;
    this.currentFunc = node.name || prevFunc;
    var params = node.params || [];
    if (!node.frame) { node.frame = new Env(this.global); node.frame.frame = node.frame; }
    var env = new Env(node.frame);
    params.forEach(function (p, k) { env.def(p.name, args[k] || 0); });
    var self = this;
    try {
      this.exec(node.body, env);
    } catch (e) {
      if (e && e.kind === 'return') { this.currentFunc = prevFunc; return e.v; }
      this.currentFunc = prevFunc;
      throw e;
    }
    this.currentFunc = prevFunc;
    return 0;
  };

  Sim.prototype.builtinCall = function (name, a) {
    switch (name) {
      case 'gpio_init':
        this.pins[a[0]] = a[2];
        var led = this.ledOf(a[0]);
        if (led && a[1] === 1) this.setLed(led, a[2] === MACROS.LIGHT_ON ? 1 : 0);
        return 0;
      case 'gpio_set':
        this.pins[a[0]] = a[1];
        var l1 = this.ledOf(a[0]);
        if (l1) this.setLed(l1, (a[1] === MACROS.LIGHT_ON) ? 1 : 0);
        return 0;
      case 'gpio_get':
        return (this.pins[a[0]] === 1) ? 1 : 0;
      case 'gpio_reverse':
        this.pins[a[0]] = (this.pins[a[0]] === 1) ? 0 : 1;
        var l2 = this.ledOf(a[0]);
        if (l2) this.setLed(l2, this.pins[a[0]] === 0 ? 1 : 0);   // LIGHT_ON=0
        return 0;
      case 'gpio_pull': case 'gpio_enable_int': case 'gpio_disable_int':
        return 0;
      case 'uart_init': case 'emuart_init':
        return 0;
      case 'uart_send1': case 'emuart_send1':
        this.emit(a[0], String.fromCharCode(a[1] & 0xff));
        return 0;
      case 'uart_send_string': case 'emuart_send_string':
        this.emit(a[0], String(a[1]));
        return 0;
      case 'uart_sendN': case 'emuart_sendN':
        return 0;
      case 'printf':
        this.emit(3, formatStr(a));
        return 0;
      case 'wdog_stop': case 'wdog_feed':
        return 0;
      case 'Delay_ms': case 'delay_ms':
        this.advance(a[0] || 0);
        return 0;
      case 'systick_init':
        this.systick = a[0] || 0;
        return 0;
      case 'adc_init':
        return 0;
      case 'adc_read':
        return this.adcRaw(a[0]);
      case 'adc_ave':
        return this.adcRaw(a[0]);
      case 'Regression_Ext_Temp': case 'adc_ext_temp': case 'adc_temp_ext':
        return this.ntcTemp(a[0]);
      case 'Regression_MCU_Temp':
        return -50 + (Number(a[0]) || 0) * 165 / 4095;
      case 'adc_mcu_temp':
        // 不带参数就返回仿真板上的温度；带参数时按真机的线性换算
        return a.length ? (-50 + a[0] * 165 / 4095) : this.temp;
      case 'SecAdd1': case 'secadd1':
        this.sec++;
        return 0;
      case 'hour':
        return Math.floor(this.sec / 3600) % 24;
      case 'min':
        return Math.floor(this.sec / 60) % 60;
      case 'sec':
        return this.sec % 60;
      case 'pwm_init':
        this.pwm[a[0]] = a[3] || 0;
        this.setLed('blue', Math.max(0, Math.min(1, a[3] || 0)));
        return 0;
      case 'pwm_update':
        this.pwm[a[0]] = a[1];
        this.setLed('blue', Math.max(0, Math.min(1, a[1] || 0)));
        return 0;
      case 'flash_init': case 'flash_erase': case 'flash_write': case 'flash_read_logic':
        return 0;
    }
    return undefined;
  };

  // 热敏电阻（PTB0 / ADC 通道 15）：10k NTC + 10k 上拉，3.3 V 供电
  // R(T) = R25 * exp(B * (1/(T+273.15) - 1/298.15))，分压后进 ADC
  Sim.prototype.ntcRaw = function (tC) {
    var R25 = 10000, B = 3950, RM = 10000, VREF = 3.3;
    var tC2 = (tC === undefined || tC === null || isNaN(tC)) ? 25 : Number(tC);
    var tK = tC2 + 273.15;
    var R = R25 * Math.exp(B * (1 / tK - 1 / 298.15));
    var v = VREF * R / (R + RM);
    var raw = Math.round(v / VREF * 4095);
    return Math.max(0, Math.min(4095, raw));
  };

  // 由 AD 值反推温度（和 Regression_Ext_Temp 同一个模型）
  Sim.prototype.ntcTemp = function (raw) {
    var R25 = 10000, B = 3950, RM = 10000;
    var v = (Number(raw) || 0) / 4095;
    if (v <= 0.001) return -40;
    if (v >= 0.999) return 125;
    var R = RM * v / (1 - v);
    var tK = 1 / (Math.log(R / R25) / B + 1 / 298.15);
    return tK - 273.15;
  };

  Sim.prototype.adcRaw = function (ch) {
    if (ch === MACROS.AD_TEMP || ch === 15) return this.ntcRaw(this.temp);        // 热敏：环境温度
    if (ch === MACROS.AD_MCU_TEMP || ch === MACROS.ADC_CHANNEL_TEMPSENSOR || ch === 17) {
      return Math.round((this.temp + 50) * 4095 / 165);                            // 片内温度传感器
    }
    return Math.round((this.temp + 50) * 4095 / 165);
  };

  Sim.prototype.emit = function (port, text) {
    this.out += text;
    if (this.events.length < 4000) this.events.push({ t: this.time, k: 'out', port: port, text: text });
    if (this.serial && this.serial.write) this.serial.write(text, port);
  };

  Sim.prototype.exec = function (node, env, skipInit) {
    this.steps++;
    // 仿真不是真跑：虚拟时间到 8 s 或步数到 12 万就先停，当作「跑完这一小段」
    if (this.steps > 120000 || this.time > 8000) { var stop = new Error('__SIM_STOP__'); stop.line = node.line; stop.isStop = true; throw stop; }
    if (!node) return;
    switch (node.k) {
      case 'block':
        var inner = new Env(env);
        for (var i = 0; i < node.body.length; i++) {
          var s = node.body[i];
          if (s.k === 'decl') this.exec(s, inner);
          else if (s.k === 'expr' && s.e && s.e.k === 'assign' && s.e.l.k === 'call' && s.e.l.fn.k === 'id' && this.isFuncDef(s.e)) { this.defineFunc(s.e); }
          else this.exec(s, inner);
        }
        return;
      case 'empty': return;
      case 'decl':
        var target = env;
        if (node.static) target = env.frame || env;
        for (var d = 0; d < node.decls.length; d++) {
          var dc = node.decls[d];
          var val = 0;
          if (dc.arr) {
            var n = Math.min(256, this.eval(dc.arr, env) || 0);
            val = new Array(n).fill(0);
            if (dc.init && dc.init.k === 'str') {
              var str = dc.init.v;
              for (var c = 0; c < Math.min(n - 1, str.length); c++) val[c] = str.charCodeAt(c);
            }
          } else if (dc.init) val = this.eval(dc.init, env);
          if (node.static) {
            if (!(dc.name in target.vars)) target.def(dc.name, val);
            continue;
          }
          env.def(dc.name, val);
        }
        return;
      case 'expr':
        this.eval(node.e, env);
        return;
      case 'if':
        if (truthy(this.eval(node.c, env))) this.exec(node.then, env);
        else if (node.els) this.exec(node.els, env);
        return;
      case 'while':
        var guard = 0;
        while (truthy(this.eval(node.c, env))) {
          this.exec(node.body, env);
          if (++guard > 200000) throw runtime(node.line, 'while 循环次数过多');
        }
        return;
      case 'for':
        var fenv = new Env(env);
        if (node.init) this.exec(node.init, fenv);
        var g2 = 0;
        while (node.cond ? truthy(this.eval(node.cond, fenv)) : true) {
          this.exec(node.body, fenv);
          if (node.step) this.eval(node.step, fenv);
          this.time += 0;                    // 纯计算不推进时间
          if (++g2 > 200000) throw runtime(node.line, 'for 循环次数过多');
        }
        return;
      case 'return':
        throw { kind: 'return', v: node.e ? this.eval(node.e, env) : 0 };
      default:
        this.eval(node, env);
    }
  };

  Sim.prototype.isFuncDef = function () { return false; };

  Sim.prototype.defineFunc = function () {};

  Sim.prototype.eval = function (n, env) {
    if (!n) return 0;
    switch (n.k) {
      case 'num': return n.v;
      case 'str': return n.v;
      case 'id':
        if (env.has(n.v)) return env.get(n.v);
        if (this.consts && Object.prototype.hasOwnProperty.call(this.consts, n.v)) return this.consts[n.v];
        if (this.funcs[n.v]) return { fn: n.v };
        // 真实工程里的宏/寄存器名：给 0，不炸（只影响画面，不影响学习写法）
        if (this.allowStubs && /^[A-Z_][A-Z0-9_]*$/.test(n.v)) return 0;
        throw runtime(n.line, 'undefined symbol "' + n.v + '"');
      case 'assign':
        var name = n.l.k === 'id' ? n.l.v : null;
        if (n.l.k === 'index') {
          var arr = this.eval(n.l.obj, env), idx = this.eval(n.l.idx, env);
          var rv = this.eval(n.r, env);
          if (!Array.isArray(arr)) throw runtime(n.line, 'not an array');
          arr[idx] = n.op === '=' ? rv : applyOp(n.op[0], arr[idx], rv);
          return arr[idx];
        }
        if (!name) throw runtime(n.line, 'left side is not assignable');
        var cur = env.has(name) ? env.get(name) : 0;
        var val = n.op === '=' ? this.eval(n.r, env) : applyOp(n.op[0], cur, this.eval(n.r, env));
        if (!env.has(name)) env.def(name, val); else env.set(name, val);
        return val;
      case 'bin':
        if (n.op === '&&') return truthy(this.eval(n.l, env)) && truthy(this.eval(n.r, env)) ? 1 : 0;
        if (n.op === '||') return truthy(this.eval(n.l, env)) || truthy(this.eval(n.r, env)) ? 1 : 0;
        return applyOp(n.op, this.eval(n.l, env), this.eval(n.r, env), n.line);
      case 'un':
        var v = this.eval(n.e, env);
        if (n.op === '-') return -v;
        if (n.op === '+') return +v;
        if (n.op === '!') return truthy(v) ? 0 : 1;
        if (n.op === '~') return ~v;
        if (n.op === '++') { this.eval({ k: 'assign', op: '+=', l: n.e, r: { k: 'num', v: 1 }, line: n.line }, env); return this.eval(n.e, env); }
        if (n.op === '--') { this.eval({ k: 'assign', op: '-=', l: n.e, r: { k: 'num', v: 1 }, line: n.line }, env); return this.eval(n.e, env); }
        if (n.op === '*') return v;
        if (n.op === '&') return v;
        return v;
      case 'post':
        var old = this.eval(n.e, env);
        this.eval({ k: 'assign', op: n.op === '++' ? '+=' : '-=', l: n.e, r: { k: 'num', v: 1 }, line: n.line }, env);
        return old;
      case 'cond':
        return truthy(this.eval(n.c, env)) ? this.eval(n.a, env) : this.eval(n.b, env);
      case 'index':
        var a2 = this.eval(n.obj, env), i2 = this.eval(n.idx, env);
        if (Array.isArray(a2)) return a2[i2] || 0;
        return 0;
      case 'call': {
        var fname = n.fn.k === 'id' ? n.fn.v : (n.fn.v || '');
        var args = n.args.map(function (x) { return this.eval(x, env); }, this);
        if (this.funcs[fname]) return this.runFunc(this.funcs[fname], args);
        if (/^todo_/.test(fname)) {
          throw runtime(n.line, '这一行的空还没填（' + fname + '），按上面注释补上');
        }
        var r = this.builtinCall(fname, args);
        if (r === undefined) {
          if (this.allowStubs) {
            if (this.stubs.indexOf(fname) < 0) this.stubs.push(fname);
            return 0;
          }
          throw runtime(n.line, 'undefined function "' + fname + '()"');
        }
        return r;
      }
      default:
        return 0;
    }
  };

  function truthy(v) { return Array.isArray(v) ? v.length > 0 : !!v; }
  function applyOp(op, a, b, line) {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/':
        if (b === 0) throw runtime(line, 'divide by zero');
        return a / b;
      case '%':
        if (b === 0) throw runtime(line, 'divide by zero');
        return a % b;
      case '<': return a < b ? 1 : 0;
      case '<=': return a <= b ? 1 : 0;
      case '>': return a > b ? 1 : 0;
      case '>=': return a >= b ? 1 : 0;
      case '==': return a == b ? 1 : 0;
      case '!=': return a != b ? 1 : 0;
      case '&': return (a | 0) & (b | 0);
      case '|': return (a | 0) | (b | 0);
      case '^': return (a | 0) ^ (b | 0);
      case '<<': return (a | 0) << (b | 0);
      case '>>': return (a | 0) >> (b | 0);
    }
    return 0;
  }
  function runtime(line, msg) {
    var e = new Error(msg); e.line = line; e.isRuntime = true; return e;
  }

  function formatStr(args) {
    var f = String(args[0] || ''), k = 1;
    return f.replace(/%(-?\d*)(?:\.(\d+))?([diusxXcf%])/g, function (m, w, p, c) {
      if (c === '%') return '%';
      var v = args[k++];
      if (c === 's') return String(v);
      if (c === 'c') return String.fromCharCode(v);
      if (c === 'x' || c === 'X') return (v | 0).toString(16);
      if (c === 'f') return Number(v).toFixed(p == null ? 6 : +p);
      if (c === 'i' || c === 'd' || c === 'u') {
        var s = String(Math.trunc(Number(v)));
        while (w && s.length < Math.abs(w)) s = (w[0] === '-' ? ' ' : '0') + s;
        return s;
      }
      return m;
    });
  }

  /* ---------------- 编译与运行 ---------------- */
  function extractFuncs(src) {
    var re = /(?:^|[\n;}])\s*(?:static\s+)?(?:void|int|char|float|uint8_t|uint16_t|uint32_t)\s+(\w+)\s*\(([^)]*)\)\s*\{/g;
    var funcs = [], m, masked = src;
    while ((m = re.exec(src))) {
      var brace = src.indexOf('{', m.index + m[0].length - 1);
      if (brace < 0) break;
      var depth = 0, end = -1;
      for (var i = brace; i < src.length; i++) {
        if (src[i] === '{') depth++;
        else if (src[i] === '}') { depth--; if (depth === 0) { end = i; break; } }
      }
      if (end < 0) break;
      var line = (src.slice(0, brace).match(/\n/g) || []).length + 1;
      funcs.push({ name: m[1], params: m[2], body: src.slice(brace + 1, end), line: line });
      var from = /[\n;}]/.test(src.charAt(m.index)) ? m.index + 1 : m.index;
      masked = masked.slice(0, from) + src.slice(from, end + 1).replace(/[^\n]/g, ' ') + masked.slice(end + 1);
      re.lastIndex = end + 1;
    }
    masked = masked.replace(/^[ \t]*(?:void|int|char|float|uint8_t|uint16_t|uint32_t|static)[^;{}\n]*\([^)]*\)[ \t]*;[ \t]*$/gm, function (x) { return x.replace(/[^\n]/g, ' '); });
    return { masked: masked, funcs: funcs };
  }

  Sim.prototype.compile = function (src) {
    this.reset();
    this.global = new Env(null);
    var src2 = String(src || '').replace(/\r\n/g, '\n');
    var ex = extractFuncs(src2);
    var self = this;
    ex.funcs.forEach(function (f) {
      var params = [];
      f.params.trim().split(',').forEach(function (p) {
        p = p.trim();
        if (!p || p === 'void') return;
        var mm = p.match(/(\w+)\s*$/);
        if (mm) params.push({ name: mm[1] });
      });
      var parser = new Parser(tokenize(f.body, f.line));
      var body = parser.parseProgram();
      self.funcs[f.name] = { name: f.name, params: params, body: body, line: f.line };
    });
    var parser2 = new Parser(tokenize(ex.masked, 1));
    return parser2.parseProgram();
  };

  Sim.prototype.run = function (src) {
    var prog;
    try { prog = this.compile(src); }
    catch (e) { return { ok: false, phase: 'compile', line: e.line || 1, msg: e.ide || e.message }; }
    try {
      // 顶层语句（通常是全局变量声明）先进全局作用域
      for (var ti = 0; ti < prog.body.length; ti++) this.exec(prog.body[ti], this.global);
      if (this.funcs['main']) this.runFunc(this.funcs['main'], []);
      return { ok: true, out: this.out, time: this.time };
    } catch (e) {
      if (e && e.kind === 'return') return { ok: true, out: this.out, time: this.time };
      if (e && e.isStop) return { ok: true, out: this.out, time: this.time, stopped: true };
      return { ok: false, phase: e.isParse ? 'compile' : 'runtime', line: e.line || 1, msg: e.message, out: this.out };
    }
  };

  global.McuSim = {
    create: function (opts) { return new Sim(opts || {}); },
    formatStr: formatStr,
    MACROS: MACROS
  };
})(window);
