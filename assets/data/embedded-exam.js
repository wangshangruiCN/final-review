/* 微控制器嵌入式系统 —— 真題板数据
   来源：学习通「期中测试1」（2026-11-16 18:59 至 11-17 19:00）
   真題 = d01/d02（在 assets/data/embedded.js 第 7 章，type=project）
   模拟笔试题 = 本文件 written（自编，按大纲 6 个构件出，标注「模拟·自编」） */
window.EMBED_EXAM = {
  meta: {
    source: '学习通 · 期中测试1',
    when: '2026-11-16 18:59 — 11-17 19:00',
    rules: '2 道工程设计题，每题 50 分，合计 100 分；开卷、可查资料；答案提交在学习通。',
    scope: '工程设计考 GPIO / UART / SysTick / PWM / FLASH / ADC 六个构件，单独考 + 结合考。'
  },

  /* 真題：chapter e7 的第 1、2 题 */
  realDesign: [
    { id: 'd01', title: '仓库温度实时监测与报警终端', score: 50, mods: ['ADC', 'GPIO', 'SysTick', 'UART'] },
    { id: 'd02', title: '机房环境温度采集上报终端（Flash 存参数）', score: 50, mods: ['SysTick', 'ADC', 'GPIO', 'UART', 'FLASH'] }
  ],

  /* 模拟工程设计（自编）：p1..p7 */
  mockDesign: [
    { id: 'p1', mod: 'gpio', title: '三色灯交替闪' },
    { id: 'p2', mod: 'uart', title: '串口打印 48~100' },
    { id: 'p3', mod: 'systick', title: 'SysTick 做秒表' },
    { id: 'p4', mod: 'pwm', title: 'PWM 呼吸灯' },
    { id: 'p5', mod: 'adc', title: 'ADC 采内部温度' },
    { id: 'p6', mod: 'flash', title: 'Flash 存开机次数' },
    { id: 'p7', mod: 'adc', title: '热敏电阻测环境温度' }
  ],

  /* 六个构件 */
  modules: [
    { key: 'gpio', name: 'GPIO', sim: 'p1', desc: '引脚方向/初态、低电平点亮、读键消抖', design: ['p1'], written: ['w1','w2','w9','w13'], text: ['t101', 't102', 't103', 't104', 't105'] },
    { key: 'uart', name: 'UART', sim: 'p2', desc: 'emuart_init、uart_send1 / uart_send_string、printf 走 UART_3', design: ['p2'], written: ['w3','w12','w16'], text: ['t201', 't202', 't203', 't204', 't205'] },
    { key: 'systick', name: 'SysTick', sim: 'p3', desc: 'systick_init、SysTick_Handler、SecAdd1、中断里只置标志', design: ['p3'], written: ['w4','w10','w18'], text: ['t303'] },
    { key: 'pwm', name: 'PWM', sim: 'p4', desc: 'pwm_init / pwm_update、占空比与亮度', design: ['p4'], written: ['w5','w14'], text: ['t301', 't302'] },
    { key: 'flash', name: 'FLASH', sim: 'p6', desc: '扇区擦除、写、读回校验、掉电保存', design: ['p6'], written: ['w6','w11','w17'] },
    { key: 'adc', name: 'ADC', sim: 'p5', desc: 'adc_init / adc_read / adc_ave / adc_mcu_temp', design: ['p5', 'p7'], written: ['w7','w8','w15'] }
  ],

  /* 模拟笔试题（自编）：type single 有 options/answer；type short 有 points */
  written: [
    {
      id: 'w1', mod: 'gpio', type: 'single',
      q: '板上三色灯接 PB7/PB8/PB9，user.h 里 LIGHT_ON 定义成 0。要让红灯亮，正确写法是？',
      options: ['gpio_init(LIGHT_RED, GPIO_OUTPUT, LIGHT_ON)', 'gpio_set(LIGHT_RED, LIGHT_ON)', 'gpio_set(LIGHT_RED, LIGHT_OFF)', 'gpio_reverse(LIGHT_RED); gpio_reverse(LIGHT_RED)'],
      answer: 1,
      why: '灯要先 gpio_init 成输出（初态可设 LIGHT_OFF），运行中改电平用 gpio_set。A 只是初始化，不保证亮；C 是灭；D 翻两次等于没动。'
    },
    {
      id: 'w2', mod: 'gpio', type: 'short',
      q: '按键接在某个 GPIO 输入引脚，为什么必须消抖？给出一种软件消抖的写法。',
      points: [
        '机械按键按下/松开时触点会弹跳几毫秒，单次读到的电平可能是抖动中间的随机值。',
        '软件消抖：读到变化后延时 10~20 ms 再读一次，两次一致才认为有效。',
        '延时不要用死循环，用 SysTick 计数或 Delay_ms；按键处理放在主循环而不是中断里。'
      ]
    },
    {
      id: 'w3', mod: 'uart', type: 'single',
      q: '关于 printf 与 uart_send_string，下列说法正确的是？',
      options: ['printf 默认走 UART_User（USART2）', 'printf 固定走 UART_Debug（UART_3），要给 PC 发数据应该用 uart_send_string(UART_User, buf)', 'uart_send1 一次发一个字符串', 'emuart_init 只需要给波特率，不用给串口号'],
      answer: 1,
      why: 'printf 在调试串口 UART_3；用户串口是 UART_User（USART2，PB2/PB3）。uart_send1 发一个字节（整数就是 ASCII 码），uart_send_string 发字符串。emuart_init(串口号, 波特率) 两个参数都要。'
    },
    {
      id: 'w4', mod: 'systick', type: 'short',
      q: 'SysTick 中断服务函数里为什么只做计数和置标志？如果要 500 ms 采一次样，怎么写？',
      points: [
        '中断要短：ADC 采集、浮点换算、串口发送都放到主循环，中断里只累加计数和置标志，避免抢占延长、时序抖动。',
        'systick_init(10) 表示 10 ms 一次；每次 +10，累计到 500 就把标志置 1 并减掉 500。',
        '主循环看到标志才采样，采完清标志；标志用 volatile 修饰。'
      ]
    },
    {
      id: 'w5', mod: 'pwm', type: 'single',
      q: '用 PWM 做呼吸灯，占空比从 0 到 100% 再回到 0。下面哪种做法是对的？',
      options: ['每次改完占空比都重新 pwm_init 一次', 'pwm_init 一次设好频率，循环里用 pwm_update 改占空比', '占空比越大灯越暗，所以从 100 开始', 'PWM 频率必须等于 50 Hz 才能调光'],
      answer: 1,
      why: 'pwm_init 设引脚/频率/初占空比，之后只用 pwm_update 改占空比。占空比越大越亮。调光频率一般几百 Hz 以上，50 Hz 会看到闪。'
    },
    {
      id: 'w6', mod: 'flash', type: 'short',
      q: '要把“开机次数”存进 Flash，每次上电加 1。写出关键步骤，并说明为什么不能直接改一个字节。',
      points: [
        '读：flash_init 后从固定地址读出上次的值（首次上电读到 0xFF 要当 0 处理）。',
        '擦：Flash 只能整扇区擦除，先 flash_erase_sector(扇区号) 把扇区清成 0xFF。',
        '写：flash_write(地址, 缓冲区, 长度) 写入新值，再 flash_read 读回校验。',
        '不能直接改字节：NOR Flash 写只能把 1 变 0，不擦除无法把 0 变 1，所以要“读出—擦除—重写”。'
      ]
    },
    {
      id: 'w7', mod: 'adc', type: 'single',
      q: '要采 MCU 内部温度传感器，初始化和读取分别是？',
      options: ['adc_init(ADC_CHANNEL_15, AD_SINGLE); adc_mcu_temp()', 'adc_init(ADC_CHANNEL_TEMPSENSOR, AD_SINGLE); adc_mcu_temp()', 'adc_init(ADC_CHANNEL_TEMPSENSOR, AD_DIFF); adc_read(15)', '不需要初始化，直接 adc_mcu_temp()'],
      answer: 1,
      why: '内部温度传感器用 ADC_CHANNEL_TEMPSENSOR（单端 AD_SINGLE），构件里有 adc_mcu_temp() 直接给摄氏度；外部热敏电阻才用 ADC_CHANNEL_15（PTB0，差分 AD_DIFF）配 adc_read/adc_ave。'
    },
    {
      id: 'w8', mod: 'adc', type: 'short',
      q: 'ADC 采集为什么要连采多次取平均？如果读数偶尔跳到 0 或满量程，你会怎么排查？',
      points: [
        '单次采样有随机噪声，连采 8 次求平均能压噪声、读数更稳（构件 adc_ave 就是干这个）。',
        '跳到 0/满量程先查引脚与通道号是否对、是否配置成差分（AD_DIFF）却接成单端。',
        '再查参考电压与采样时间、是否在中断里采、以及电源/地线干扰。',
        '程序上可加中值滤波或限幅：明显越界的值丢弃。'
      ]
    }
    ,
    {
      id: 'w9', mod: 'gpio', type: 'judge',
      q: 'gpio_init(引脚, 方向, 初态) 里，第二个参数决定引脚是输入还是输出。',
      answer: 'T',
      why: '第二个参数是方向（GPIO_OUTPUT / GPIO_INPUT），第三个才是初态（LIGHT_ON / LIGHT_OFF）。'
    },
    {
      id: 'w10', mod: 'systick', type: 'judge',
      q: 'SysTick 中断服务函数里可以直接 printf 打印时间，方便调试。',
      answer: 'F',
      why: '中断要短。printf 走串口、耗时且不可重入，应该只在中断里置标志，主循环再打印。'
    },
    {
      id: 'w11', mod: 'flash', type: 'judge',
      q: 'Flash 写之前必须先擦除，而且擦除的最小单位是扇区（整片擦），不能只擦一个字节。',
      answer: 'T',
      why: 'NOR Flash 写入只能 1→0；要把 0 变 1 只能按扇区擦除，所以流程是“读出—擦除—重写”。'
    },
    {
      id: 'w12', mod: 'uart', type: 'judge',
      q: 'uart_send1(UART_User, 48) 发出去的是一个字符 "48"。',
      answer: 'F',
      why: 'uart_send1 发一个字节，48 是 ASCII 码，对应字符 "0"；要发字符串用 uart_send_string。'
    },
    {
      id: 'w13', mod: 'gpio', type: 'fill',
      q: '板上三色灯是低电平点亮，user.h 里 LIGHT_ON 的值是 ______。',
      blanks: ['0'],
      why: '低电平点亮 → LIGHT_ON=0、LIGHT_OFF=1。'
    },
    {
      id: 'w14', mod: 'pwm', type: 'fill',
      q: 'pwm_init 只负责设引脚、频率和初占空比，运行中改亮度要用 ______ 函数。',
      blanks: ['pwm_update'],
      why: 'pwm_update(pin, 占空比) 改占空比；重复 pwm_init 会重启通道。'
    },
    {
      id: 'w15', mod: 'adc', type: 'fill',
      q: '采集内部温度传感器，adc_init 的通道宏是 ______。',
      blanks: ['ADC_CHANNEL_TEMPSENSOR'],
      why: '外部热敏电阻是 ADC_CHANNEL_15（PTB0，差分 AD_DIFF）；内部温度是 ADC_CHANNEL_TEMPSENSOR（单端 AD_SINGLE）。'
    },
    {
      id: 'w16', mod: 'uart', type: 'fill',
      q: '115200 波特率、8N1 下，发 1 个字节大约需要 ______ µs（保留一位小数）。',
      blanks: ['86.8（约 87）'],
      why: '1 位约 8.68 µs，一帧 10 位（1 起始 + 8 数据 + 1 停止）≈ 86.8 µs。'
    },
    {
      id: 'w17', mod: 'flash', type: 'single',
      q: '上电后从 Flash 读“开机次数”，首次上电读到的值是 0xFF，程序应该怎么处理？',
      options: ['直接当 255 用', '当成 0 处理，再写 1', '判定芯片损坏并报错', '把 0xFF 减 1 得到 254'],
      answer: 1,
      why: '擦除后整片是 0xFF，表示“还没写过”，要按 0 处理再写入新的计数。'
    },
    {
      id: 'w18', mod: 'systick', type: 'single',
      q: '要 500 ms 采一次样，下面哪种做法最稳？',
      options: ['主循环里 Delay_ms(500) 再采', 'systick_init(10)，中断里累加计数、到 500 置标志，主循环看标志采集', '定时器中断里直接采 ADC 并 printf', '用 while 死等 500 ms'],
      answer: 1,
      why: '中断只计数置标志，采集放主循环：既不阻塞，也不会在中断里做耗时操作。'
    }
  ]
};
