/* 微控制器嵌入式系统 —— 工程题（type: project）
   每道题对应 AHL-MCU6 资源包里的一个真实工程：
   C:\Users\G15\Desktop\CDJC\2\AHL-MCU6-V2.0-20240118\04-Software\...
   题型特点：上面是题，下面按步骤告诉你「改哪个文件、填什么、为什么」，
   末尾给验收清单。代码只使用工程里真实存在的构件 API。 */
(function () {
  var book = window.EMBEDDED_BOOK;
  if (!book || !book.chapters) return;

  var MAIN = '07_NosPrg/main.c';
  var USER = '05_UserBoard/user.h';

  var list = [
    {
      id: 'p1',
      ch: 'e7',
      type: 'project',
      from: 'CH04 GPIO-Output',
      stem: '在 AHL-MCU6 工程里做「三色灯交替闪」：红灯亮 500ms → 蓝灯亮 500ms，循环。要求只用构件函数，不直接写寄存器。',
      files: [
        { path: USER, what: '确认三个灯的名字（LIGHT_RED/GREEN/BLUE）和亮灭宏（LIGHT_ON=0、LIGHT_OFF=1）' },
        { path: MAIN, what: '初始化灯 → 主循环里点亮/熄灭 + 延时' }
      ],
      steps: [
        { t: '看 user.h 起名', d: '灯已经起好名：LIGHT_RED=(PTB_NUM|7)、LIGHT_BLUE=(PTB_NUM|9)。写代码时用名字，不写 PTB|9 这种裸值。', m: '#define  LIGHT_RED    (PTB_NUM|7)\n#define  LIGHT_BLUE   (PTB_NUM|9)' },
        { t: '初始化成输出、默认灭', d: '放在【1.5】用户函数初始化里。三个参数依次是：引脚、方向、初态。', m: 'gpio_init(LIGHT_RED,  GPIO_OUTPUT, LIGHT_OFF);\ngpio_init(LIGHT_BLUE, GPIO_OUTPUT, LIGHT_OFF);' },
        { t: '主循环里点亮/熄灭', d: '【2】主循环：先把一个灯点亮、另一个熄灭，延时 500ms，再反过来。', m: 'for(;;)\n{\n    gpio_set(LIGHT_RED,  LIGHT_ON);\n    gpio_set(LIGHT_BLUE, LIGHT_OFF);\n    Delay_ms(500);\n    gpio_set(LIGHT_RED,  LIGHT_OFF);\n    gpio_set(LIGHT_BLUE, LIGHT_ON);\n    Delay_ms(500);\n}' },
        { t: '只想让灯翻转？', d: '如果当前状态不重要、只想取反，用 gpio_reverse() 一行搞定。', m: 'gpio_reverse(LIGHT_BLUE);' },
        { t: '编译下载验证', d: 'IDE 里依次：编译 → 连接金葫芦 → 下载 → 复位。观察灯是否 500ms 交替；不对就先量引脚电平，再回看 gpio_init 的方向参数。' }
      ],
      result: '关键就两件事：**起名（user.h）+ 初始化（方向/初态）**，之后 gpio_set/gpio_reverse 随便切。',
      checklist: [
        '编译 0 error、0 warning',
        '下载后红灯/蓝灯 500ms 交替',
        '拔掉下载器重新上电（复位）依然工作',
        '试着把 500 改成 100，看速度变化——说明参数真的生效'
      ],
      tip: '最常见错误：忘了 gpio_init 就 gpio_set（引脚还是输入，灯不亮）；或者 LIGHT_ON/OFF 记反（这个板子是低电平点亮）。'
    },

    {
      id: 'p2',
      ch: 'e7',
      type: 'project',
      from: 'CH06 串口通信',
      stem: '用用户串口（UART_User）从 48 开始，每秒发一个数字，一直发到 100，每个数字后面跟一个逗号。要求：用户的串口助手能看到 "48,49,…,100,"。',
      files: [
        { path: USER, what: 'UART_User 已经定义成 UART_2（调试口 UART_3 留给 printf），中断入口 UART_User_Handler=USART2_IRQHandler' },
        { path: MAIN, what: '初始化串口 → for 循环逐个数发送 → 发送延时' }
      ],
      steps: [
        { t: '分清两个串口', d: 'printf 走的是 UART_3（调试口）；发给电脑串口助手的是 UART_User=UART_2。别把 printf 当成用户串口。', m: '#define UART_Debug   UART_3\n#define UART_User    UART_2' },
        { t: '初始化波特率', d: '【1.5】里初始化，电脑端串口助手要设成一样的 115200、8 位、无校验、1 位停止。', m: 'uart_init(UART_User, 115200);' },
        { t: '逐个数发送', d: '数字是 48~100，超过 9 就要发两位/三位，所以先拆成字符再逐个 uart_send1。', m: 'uint16_t i;\nfor(i = 48; i <= 100; i++)\n{\n    if(i >= 100) uart_send1(UART_User, (uint8_t)(\'0\' + i / 100));\n    if(i >= 10)  uart_send1(UART_User, (uint8_t)(\'0\' + i / 10 % 10));\n    uart_send1(UART_User, (uint8_t)(\'0\' + i % 10));\n    uart_send1(UART_User, \',\');\n    Delay_ms(1000);\n}' },
        { t: '也可以发字符串', d: '一次发一串用 uart_send_string（以 \\0 结尾）；要发定长二进制用 uart_sendN。', m: 'uint8_t msg[] = "hello\\r\\n";\nuart_send_string(UART_User, msg);' },
        { t: '验证', d: '打开串口助手（CH343 驱动已在 05-Tool 里）→ 选对 COM 口 → 115200 → 应看到 48,49,…,100, 每秒一个。' }
      ],
      result: '串口三件事：**选对口号（UART_User）+ 波特率一致 + 一位一位发**。发送不会自动换行，换行要自己发 `\\r\\n`。',
      checklist: [
        '串口助手收到 48, 49 … 100（每个后面有逗号）',
        '波特率改成 9600 后是乱码——说明两边必须一致',
        '把 Delay_ms(1000) 去掉，观察发送速度上限'
      ],
      tip: 'uart_send1 的参数是 uint8_t；直接把数字 100 当字符发会变成 ASCII 的 \'d\'。要先转字符（\'0\'+n）。'
    },

    {
      id: 'p3',
      ch: 'e7',
      type: 'project',
      from: 'CH07 Systick',
      stem: '做一块「秒表 + 呼吸灯」：SysTick 每 10ms 中断一次，中断里累加到 1 秒就给秒计数 +1；主循环每秒翻转一次蓝灯，并把 hh:mm:ss 打到调试串口。',
      files: [
        { path: MAIN, what: '初始化 systick(10) → 主循环按 gTime[2] 变化翻转灯' },
        { path: '07_NosPrg/isr.c', what: '写 SysTick_Handler：累加 10ms、满 100 次调用 SecAdd1' },
        { path: '05_UserBoard/user.h', what: '中断相关的宏都放这里，方便移植' }
      ],
      steps: [
        { t: '设置节拍', d: 'int_ms=10 表示 10ms 一次中断。【1.6】之后记得开总中断。', m: 'systick_init(10);\nENABLE_INTERRUPTS;' },
        { t: '中断里只做计数', d: '中断要短：只累加计数，满 100 次（=1 秒）进位一次，顺手喂狗。', m: 'void SysTick_Handler(void)\n{\n    static uint8_t cnt = 0;\n    cnt++;\n    wdog_feed();\n    if (cnt >= 100) { cnt = 0; SecAdd1(gTime); }\n}' },
        { t: '秒进位函数', d: '时/分/秒都在 0–59（时 0–23）内循环，注意先处理低位。', m: 'void SecAdd1(uint8_t *p)\n{\n    p[2]++;\n    if (p[2] >= 60) { p[2] = 0; p[1]++;\n        if (p[1] >= 60) { p[1] = 0; p[0]++;\n            if (p[0] >= 24) p[0] = 0; } }\n}' },
        { t: '主循环按秒动作', d: '主循环不忙等：只有秒变了才翻转灯 + 打印，其余时间空转。', m: 'uint8_t last = 255;\nfor(;;)\n{\n    if (gTime[2] == last) continue;\n    last = gTime[2];\n    gpio_reverse(LIGHT_BLUE);\n    printf("%d:%d:%d\\n", gTime[0], gTime[1], gTime[2]);\n}' },
        { t: '调试串口看时间', d: 'printf 走 UART_3（调试口），串口助手选调试口那一路 COM。' }
      ],
      result: '**中断只计数、主循环做显示**。节拍 10ms×100=1s，秒进位在中断尾或主循环里都行，但绝不能在上电时把初始化写在中断里。',
      checklist: [
        '蓝灯约 1 秒翻转一次',
        '调试串口每秒打一行 0:0:1、0:0:2 …',
        '把 100 改成 200（周期 2 秒），时间应走慢一倍',
        '拔掉下载器复位，秒表从 0 重新开始（说明没有依赖调试器）'
      ],
      tip: '中断里不要放 Delay 或 printf 大量输出；static 计数器必须用 static，否则每次进中断都会被重置。'
    },

    {
      id: 'p4',
      ch: 'e7',
      type: 'project',
      from: 'CH07 PWM',
      stem: '用 PWM 让蓝灯「呼吸」：1kHz 周期，占空比从 0% 慢慢加到 100%，再加回到 0%，循环往复，每步停 20ms。',
      files: [
        { path: MAIN, what: 'pwm_init 初始化一个通道 → 主循环按步长改占空比' },
        { path: '03_MCU/MCU_drivers/pwm.h', what: 'pwm_init / pwm_update 原型，参数顺序别弄反' }
      ],
      steps: [
        { t: '算周期计数值', d: '1kHz 周期 = 1ms。时钟 48MHz 时，计数值 = 48MHz / 1kHz = 48000（可以再减 1）。', m: 'pwm_init(PWM_1, 48000000, 48000, 0, PWM_POLARITY);' },
        { t: '初始化时给 0', d: 'duty 是 0~1 的小数，0 表示全灭、1 表示全亮（极性取决于硬件接法）。', m: 'pwm_init(PWM_1, 48000000, 48000, 0.0, PWM_POLARITY);' },
        { t: '主循环改占空比', d: 'pwm_update 只改比较值，不用重新初始化，所以可以做呼吸。', m: 'float d = 0.0f;\nint8_t dir = 1;\nfor(;;)\n{\n    d += 0.02f * dir;\n    if (d >= 1.0f) { d = 1.0f; dir = -1; }\n    if (d <= 0.0f) { d = 0.0f; dir =  1; }\n    pwm_update(PWM_1, d);\n    Delay_ms(20);\n}' },
        { t: '用示波器/万用表验证', d: '示波器看引脚：周期 1ms 方波，占空比随时间变大变小；没示波器就看灯亮度是否平滑变化。' }
      ],
      result: 'PWM 三个量：**频率（周期值）、占空比（0~1）、极性**。改亮度只用 pwm_update，不要反复 init。',
      checklist: [
        '灯亮度循环变化，没有明显跳变',
        '把 1kHz 改成 10Hz，肉眼能看到闪烁（说明频率生效）',
        '把步长 0.02 改成 0.1，呼吸变快'
      ],
      tip: '占空比写成 50（以为 50%）会让亮度永远最大；这里 duty 是小数 0~1。'
    },

    {
      id: 'p5',
      ch: 'e7',
      type: 'project',
      from: 'CH08 ADC',
      stem: '每 1 秒采集一次 STM32L431 的内部温度传感器，把电压值（mV）和温度值（℃）发到用户串口，格式 "ADC:xxxxmV T:xx.xC"。',
      files: [
        { path: USER, what: 'AD_MCU_TEMP=17、AD_TEMP=15 两个通道号；adc.h 已包含' },
        { path: MAIN, what: 'adc_init(通道, 单端/差分) → adc_read → adc_mcu_temp → 串口发送' }
      ],
      steps: [
        { t: '选通道、选单端', d: '内部温度是特殊通道 ADC_CHANNEL_TEMPSENSOR，用单端采集 AD_SINGLE；外部传感器才是 AD_DIFF。', m: 'adc_init(ADC_CHANNEL_TEMPSENSOR, AD_SINGLE);' },
        { t: '读原始值', d: 'adc_read 返回 12 位原始码（0~4095）。要稳定可以多次平均：adc_ave(通道, n)。', m: 'uint16_t raw = adc_read(ADC_CHANNEL_TEMPSENSOR);\nuint16_t raw2 = adc_ave(ADC_CHANNEL_TEMPSENSOR, 8);' },
        { t: '转成温度', d: '构造函数已经把公式封好了，直接喂原始码。', m: 'float celsius = adc_mcu_temp(raw);' },
        { t: '换算电压（可选）', d: '参考电压 3.3V、12 位：mV = raw × 3300 / 4095。', m: 'uint16_t mv = (uint16_t)((uint32_t)raw * 3300 / 4095);' },
        { t: '格式化后发出去', d: '先 sprintf 到缓冲区，再用 uart_send_string 发（printf 是调试口）。', m: 'uint8_t buf[48];\nsprintf((char *)buf, "ADC:%umV T:%.1fC\\r\\n", mv, celsius);\nuart_send_string(UART_User, buf);' }
      ],
      result: 'ADC 五步：**初始化（通道+单端）→ 读数 → 平均 → 换算 → 显示**。温度直接用 `adc_mcu_temp()`，不要自己推公式。',
      checklist: [
        '串口每秒一行 ADC:xxxxmV T:xx.xC',
        '用手捏住芯片，温度值缓慢上升（说明采的是内部温度）',
        '把平均值次数从 8 改成 1，观察数值跳动变大'
      ],
      tip: '常见坑：通道号用错（内部温度 17、外部 15）；忘了 AD_SINGLE 导致读出来是 0；buf 太小导致 sprintf 溢出。'
    },

    {
      id: 'p6',
      ch: 'e7',
      type: 'project',
      from: 'CH08 Flash',
      stem: '把「开机次数」存进内部 Flash：每次上电读取计数 +1，再写回去，并通过串口打印 "Boot: N"。要求写之前先擦除，写完打印校验结果。',
      files: [
        { path: MAIN, what: 'flash_init → 读 → +1 → 擦除 → 写 → 校验' },
        { path: '03_MCU/MCU_drivers/flash.h', what: 'flash_read_logic / flash_write / flash_erase 原型' }
      ],
      steps: [
        { t: '先初始化', d: '使用 Flash 之前必须 flash_init()，否则读写都会失败。', m: 'flash_init();' },
        { t: '读上一次的值', d: '按「扇区 + 偏移」读逻辑地址，长度是字节数。', m: 'uint16_t cnt = 0;\nflash_read_logic(&cnt, FLASH_SECTOR, 0, sizeof(cnt));' },
        { t: '擦除再写', d: 'Flash 只能整扇区擦除，写之前必须先擦；写入长度不能超过扇区。', m: 'cnt++;\nflash_erase(FLASH_SECTOR);\nflash_write(FLASH_SECTOR, 0, sizeof(cnt), (uint8_t *)&cnt);' },
        { t: '读回来校验', d: '写完立刻读一次对比，不一致就报错——这是嵌入式的基本习惯。', m: 'uint16_t back = 0;\nflash_read_logic(&back, FLASH_SECTOR, 0, sizeof(back));\nprintf("Boot: %u  check:%s\\n", back, (back == cnt) ? "ok" : "FAIL");' },
        { t: '验证', d: '下载 → 断电 → 重新上电，串口里的 Boot 计数应该递增；再按复位键（不断电）也会 +1。' }
      ],
      result: 'Flash 三步：**擦除 → 写 → 读回校验**。顺序反了（先写后擦）会写不进去。',
      checklist: [
        '第一次上电 Boot: 1',
        '断电重启后 Boot: 2、3 … 递增',
        '写校验显示 ok',
        '把 FLASH_SECTOR 换成别的扇区号，计数从 0 重新开始（说明确实写在不同扇区）'
      ],
      tip: '别把扇区号写死成工程量产的地址；写之前务必 erase，且注意 Flash 写入会短暂阻塞 CPU。'
    }
  ];

  var target = book.chapters[book.chapters.length - 1];
  if (!target) return;
  list.forEach(function (q) { target.questions.push(q); });
})();
