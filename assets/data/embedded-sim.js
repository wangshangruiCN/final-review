/* 微控制器嵌入式系统 —— 仿真题的起手代码
   每个 key 对应 embedded-project.js 里的题号；starter 直接在页面里可跑。
   这里的代码只用 mcu-sim.js 支持的构件函数，不写寄存器。 */
window.EMBED_SIM = {

  /* ---------- 工程题 1：GPIO 输出，两灯交替 ---------- */
  p1: {
    title: '三色灯交替闪',
    subtitle: '用 <code>gpio_init</code> 初始化，<code>gpio_set</code> 切换；<code>Delay_ms</code> 延时。看板子上的红灯、蓝灯是否 500 ms 交替。',
    temp: 25,
    starter: [
      'int main(void)',
      '{',
      '    gpio_init(LIGHT_RED,  GPIO_OUTPUT, LIGHT_OFF);',
      '    gpio_init(LIGHT_BLUE, GPIO_OUTPUT, LIGHT_OFF);',
      '',
      '    while (1)',
      '    {',
      '        gpio_set(LIGHT_RED,  LIGHT_ON);',
      '        gpio_set(LIGHT_BLUE, LIGHT_OFF);',
      '        Delay_ms(500);',
      '',
      '        gpio_set(LIGHT_RED,  LIGHT_OFF);',
      '        gpio_set(LIGHT_BLUE, LIGHT_ON);',
      '        Delay_ms(500);',
      '    }',
      '}'
    ].join('\n')
  },

  /* ---------- 工程题 2：串口发送 ---------- */
  p2: {
    title: '串口打印 48~100',
    subtitle: '先 <code>emuart_init(UART_User, 115200)</code>，再用 <code>uart_send1</code> 发字节（整数就是 ASCII 码，48 是 "0"）。串口终端在右侧。',
    temp: 25,
    starter: [
      'int main(void)',
      '{',
      '    uint8_t i;',
      '',
      '    emuart_init(UART_User, 115200);',
      '',
      '    while (1)',
      '    {',
      '        for (i = 48; i <= 100; i++)',
      '        {',
      '            uart_send1(UART_User, i);',
      '            Delay_ms(200);',
      '        }',
      '        uart_send_string(UART_User, "\\r\\n");',
      '        Delay_ms(800);',
      '        printf("一轮发完\\n");',
      '    }',
      '}'
    ].join('\n')
  },

  /* ---------- 工程题 3：SysTick 秒表 ---------- */
  p3: {
    title: 'SysTick 做秒表',
    subtitle: '<code>systick_init(10)</code> 每 10 ms 中断一次；在 <code>SysTick_Handler</code> 里累加到 100 次就 <code>SecAdd1()</code>。串口每秒打印一次时间。',
    temp: 25,
    starter: [
      'static uint16_t ms10 = 0;',
      '',
      'void SysTick_Handler(void)',
      '{',
      '    if (++ms10 >= 100)',
      '    {',
      '        ms10 = 0;',
      '        SecAdd1();',
      '    }',
      '}',
      '',
      'int main(void)',
      '{',
      '    emuart_init(UART_User, 115200);',
      '    systick_init(10);',
      '',
      '    while (1)',
      '    {',
      '        printf("time = %d:%d:%d\\n", hour(), min(), sec());',
      '        Delay_ms(1000);',
      '    }',
      '}'
    ].join('\n')
  },

  /* ---------- 工程题 4：PWM 呼吸灯 ---------- */
  p4: {
    title: 'PWM 呼吸灯',
    subtitle: '<code>pwm_init(pin, Hz, duty)</code> 起 PWM，<code>pwm_update</code> 改占空比。蓝灯亮度会跟着占空比连续变化。',
    temp: 25,
    starter: [
      'int main(void)',
      '{',
      '    int duty = 0;',
      '    int step = 5;',
      '',
      '    pwm_init(LIGHT_BLUE, 1000, 0.0);',
      '',
      '    while (1)',
      '    {',
      '        duty += step;',
      '        if (duty >= 100) { duty = 100; step = -5; }',
      '        if (duty <= 0)   { duty = 0;   step = 5;  }',
      '',
      '        pwm_update(LIGHT_BLUE, duty / 100.0);',
      '        Delay_ms(40);',
      '    }',
      '}'
    ].join('\n')
  },

  /* ---------- 工程题 5：ADC 测温度 ---------- */
  p5: {
    title: 'ADC 采内部温度',
    subtitle: '右侧「热敏温度」滑到多少，串口就报多少。<code>adc_init(ADC_CHANNEL_TEMPSENSOR, AD_SINGLE)</code> 后用 <code>adc_mcu_temp()</code> 取温度。',
    temp: 32,
    starter: [
      'int main(void)',
      '{',
      '    float t;',
      '',
      '    emuart_init(UART_User, 115200);',
      '    adc_init(ADC_CHANNEL_TEMPSENSOR, AD_SINGLE);',
      '',
      '    while (1)',
      '    {',
      '        t = adc_mcu_temp();',
      '        printf("MCU温度 = %.1f C\\n", t);',
      '',
      '        if (t > 40.0)',
      '        {',
      '            gpio_set(LIGHT_RED, LIGHT_ON);',
      '        }',
      '        else',
      '        {',
      '            gpio_set(LIGHT_RED, LIGHT_OFF);',
      '        }',
      '',
      '        Delay_ms(800);',
      '    }',
      '}'
    ].join('\n')
  },

  /* ---------- 扩展实验：热敏电阻测环境温度（对应 p7 自编题） ---------- */
  p7: {
    title: '热敏电阻测环境温度',
    subtitle: '板子左侧是 <code>10k NTC</code>（接 <code>PTB0</code> → <code>ADC 通道 15</code>）。拖动右侧「环境温度」，程序用 <code>adc_read(AD_TEMP)</code> 采到分压值，再用 <code>Regression_Ext_Temp()</code> 反算出温度。',
    temp: 25,
    starter: [
      'int main(void)',
      '{',
      '    uint16_t raw;',
      '    float t;',
      '',
      '    emuart_init(UART_User, 115200);',
      '    adc_init(ADC_CHANNEL_15, AD_DIFF);      // PTB0 上的热敏电阻',
      '',
      '    while (1)',
      '    {',
      '        raw = adc_ave(ADC_CHANNEL_15);       // 平均值更稳',
      '        t = Regression_Ext_Temp(raw);        // 分压值 → 温度',
      '',
      '        printf("raw=%d  环境温度=%.1f C\\n", raw, t);',
      '',
      '        if (t > 30.0)',
      '            gpio_set(LIGHT_RED, LIGHT_ON);   // 超过 30 ℃ 亮红灯',
      '        else',
      '            gpio_set(LIGHT_RED, LIGHT_OFF);',
      '',
      '        Delay_ms(800);',
      '    }',
      '}'
    ].join('\n')
  }
};
