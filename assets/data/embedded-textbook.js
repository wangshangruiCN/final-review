/* 微控制器嵌入式系统 —— 教材实验一/二/三 的实践问答题（来源：教材 P91 / P135 / P166）
   题是教材原文的思考/实验要求；答案要点依据本机工程源码与教材当页整理（教材只给题不给答案）。
   数据自我挂载：直接插到第 3、4、5 章的 questions 里，题型 short。 */
(function () {
  var b = window.EMBEDDED_BOOK;
  if (!b || !b.chapters) return;

  var Q = [
    /* ---------- 实验一（P91） ---------- */
    {
      id: 't101', ch: 'e3', type: 'short', source: 'self',
      from: '教材 P91 · 实验一 第1题',
      stem: '`X &= ~(1<<3)` 与 `X |= (1<<3)` 各自完成什么操作？各举一个工程里的实例。',
      points: [
        '`1<<3` = 0x08 = 0000 1000B；`~0x08` = 0xF7 → `X & 0xF7` 把 bit3 清 0、其余位不变，是清位（清零）。',
        '`X | 0x08` 把 bit3 置 1、其余位不变，是置位。',
        '工程实例：`*RCC_AHB2 |= (1<<1);` 置位打开 GPIOB 时钟；`*gpio_mode &= ~(3<<18);` 再 `|= (1<<18);` 因为 MODER 每个引脚占 2 位，先清两位再写 01。'
      ],
      analysis: '记住「与 0 清位、或 1 置位」，清多位要先造掩码再取反。'
    },
    {
      id: 't102', ch: 'e3', type: 'short', source: 'self',
      from: '教材 P91 · 实验一 第2题',
      stem: '`volatile` 是什么作用？工程里哪些变量该加？',
      points: [
        '告诉编译器该变量可能被程序流程之外的因素改变（中断、硬件寄存器），禁止优化进寄存器，每次都从内存重新读。',
        '该加的地方：① 中断与主程序共享的变量，如 Systick 工程里的 `gTime[3]`；② 直接地址访问寄存器的指针，如 `main.c` 里声明的 5 个 `volatile uint32_t *`。'
      ],
      analysis: '一句话：可能被“外部”改的变量要 volatile，否则编译器可能读到旧值。'
    },
    {
      id: 't103', ch: 'e3', type: 'short', source: 'self',
      from: '教材 P91 · 实验一 第3题',
      stem: '如何给出一个全局变量的地址？写出代码。',
      points: [
        '用取地址符 `&`，配合 printf 打印：`printf("addr = 0x%08X\\n", (unsigned int)&mMainLoopCount);`',
        '`mMainLoopCount` 是 main.c 里的文件级全局变量，地址在链接后就固定了。'
      ],
      analysis: '变量地址 ≠ 变量值；打印地址要转成整型再 %08X。'
    },
    {
      id: 't104', ch: 'e3', type: 'short', source: 'self',
      from: '教材 P91 · 实验一 第4题',
      stem: '板上三色灯最多能组合出几种颜色？分别是哪些？',
      points: [
        '每色只有亮/灭两态，2³ = 8 种组合。',
        '分别是：全灭（暗）、红、绿、蓝、红+绿（黄）、红+蓝（紫）、绿+蓝（青）、红+绿+蓝（白）。',
        '依据教材 P90「红、蓝、绿及组合颜色交替闪烁」与 P69 练习「三色灯以紫色形式闪烁」（紫 = 红+蓝）。'
      ],
      analysis: '注意灯是低电平点亮（LIGHT_ON=0），组合时每个灯各自 gpio_set 即可。'
    },
    {
      id: 't105', ch: 'e3', type: 'short', source: 'self',
      from: '教材 P91 · 实验一 第5题',
      stem: '获得一个开关量状态的基本编程步骤是什么？',
      points: [
        '① 确定引脚：`(端口号|引脚号)` 或 GEC 编号；② `gpio_init(引脚, GPIO_INPUT, 初始状态)`。',
        '③ `gpio_get(引脚)` 读回 0/1；④ 按需处理：去抖、状态机判断。',
        '与 P68-P69 的输出五步同构：只是把 GPIO_OUTPUT 换 GPIO_INPUT、gpio_set 换 gpio_get。'
      ],
      analysis: '输入输出都要先 init；读键一定要消抖。'
    },

    /* ---------- 实验二（P135） ---------- */
    {
      id: 't201', ch: 'e4', type: 'short', source: 'self',
      from: '教材 P135 · 实验二 第1题',
      stem: '在给定波特率下，发送 1 个字节需要多长时间？算 9600 与 115200 两个值。',
      points: [
        '1 字节帧 = 起始位 1 + 数据位 8 + 停止位 1 = 10 位（无校验）。',
        '9600 b/s：10 ÷ 9600 ≈ 1.042 ms；115200 b/s：10 ÷ 115200 ≈ 86.8 µs。',
        '依据 P135 本章小结：从开始位到停止位结束的时间间隔称为 1 字节帧。'
      ],
      analysis: '先数位数再除波特率；加校验位就是 11 位。'
    },
    {
      id: 't202', ch: 'e4', type: 'short', source: 'self',
      from: '教材 P135 · 实验二 第2题',
      stem: '如何测试串口的 TX 引脚是否真的发出了信号？给出至少两种简单方法。',
      points: [
        '示波器/逻辑分析仪直接看波形；接 USB-TTL 用串口助手接收。',
        '把 TX 与 RX 短接做回环自收；用万用表测 TX 平均电压（有数据时略低于 3.3V）。',
        '本仿真的做法：串口1 收 MCU 的 User 口输出，串口2 收 Debug 口，可直接对照。'
      ],
      analysis: '优先示波器看首字节；没有仪器就回环自收。'
    },
    {
      id: 't203', ch: 'e4', type: 'short', source: 'self',
      from: '教材 P135 · 实验二 第3题',
      stem: '用 RS-485/RS-232 电平转换芯片后，程序需要改吗？',
      points: [
        '数据帧层面不用改：转换芯片只做电气电平变换，波特率、帧格式、0/1 逻辑都不变。',
        '但 RS-485 是半双工，需要方向控制引脚（DE/RE），收发切换要写进程序——这一点必须改。',
        '教材未给答案，按原理作答。'
      ],
      analysis: '区分“电气层变了”和“协议层没变”。'
    },
    {
      id: 't204', ch: 'e4', type: 'short', source: 'self',
      from: '教材 P135 · 实验二 第4题',
      stem: '组帧时怎么加校验字段？常用哪些校验方法？',
      points: [
        '教材帧格式是「帧头 + 数据长度 + 有效数据 + 帧尾」（P134 进阶实验提示），校验字段加在有效数据之后、帧尾之前。',
        '常用：硬件奇偶校验（1 位）、累加和（所有字节相加取低 8 位）、异或校验、CRC16（Modbus 常用）、海明码。',
      ],
      analysis: '串口通信题常考“帧头+长度+数据+校验+帧尾”。'
    },
    {
      id: 't205', ch: 'e4', type: 'short', source: 'self',
      from: '教材 P135 · 实验二 第5题',
      stem: 'MCU 方的串口接收中断，在 C# 上位机里对应什么？',
      points: [
        'C# 用 `SerialPort.DataReceived` 事件（事件驱动、后台线程回调），不是真正的中断。',
        '在事件处理函数里 `Read` / `ReadExisting` 取数据，等价于 MCU 的 `UART_User_Handler` 里调 `uart_re1`。',
        '依据 P134 参考样例 `..\\06-Other\\C# 2019 串口测试程序`。'
      ],
      analysis: '中断 ↔ 事件；缓冲区别忘清。'
    },

    /* ---------- 实验三（P166） ---------- */
    {
      id: 't301', ch: 'e5', type: 'short', source: 'self',
      from: '教材 P166 · 实验三 第1题',
      stem: 'PWM 的分辨率由什么决定？本实验的分辨率是多少？',
      points: [
        '由 period（ARR 计数值）决定，分辨率 = 1/period；改 period 即改分辨率，也可改 clockFre。',
        '实验调用 `pwm_init(PWM_USER,1500,1000,10.0,PWM_CENTER,PWM_MINUS)`，period = 1000 → 分辨率 1000 级 = 0.1%。',
        '依据：CH07 的 PWM 工程 main.c 第 37 行；pwm.h 注释「period 范围 1~65536」。'
      ],
      analysis: '占空比 = CCR/ARR；分辨率看 ARR 有多少级。'
    },
    {
      id: 't302', ch: 'e5', type: 'short', source: 'self',
      from: '教材 P166 · 实验三 第2题',
      stem: 'PWM 用到的结构体是什么？基地址宏与常用寄存器地址怎么算？',
      points: [
        '结构体是 ST 官方 CMSIS 的 `TIM_TypeDef`（不是工程自定义），含 CR1/CR2/SMCR/DIER/SR/EGR/CCMR1/CCMR2/CCER/CNT/PSC/ARR/CCR1~CCR4/BDTR。',
        '基地址宏：`#define TIM2 ((TIM_TypeDef *) TIM2_BASE)`，`TIM2_BASE = APB1PERIPH_BASE + 0x0 = 0x40000000`。',
        '工程用法：`pwm.c` 里 `TIM_TypeDef *PWM_ARR[]={TIM2};`，之后都是 `PWM_ARR[i]->CCR1 = temp;`；常用偏移 CR1=0x40000000、PSC=0x40000028、ARR=0x4000002C、CCR1=0x40000034、CCR2=0x40000038。'
      ],
      analysis: '外设基址 + 寄存器偏移，是结构体映射的本质。'
    },
    {
      id: 't303', ch: 'e5', type: 'short', source: 'self',
      from: '教材 P166 · 实验三 第3题',
      stem: 'Timer 中断的最小、最大定时时间是多少？想更大怎么做？',
      points: [
        '工程里 `TIM7->PSC = MCU_SYSTEM_CLK_KHZ-1;`（48 MHz → 48 kHz，1 计数 = 1 ms）、`TIM7->ARR = time_ms-1;`。',
        '最小 = 1 ms（ARR=0）；想更小必须减小 PSC（如 PSC=47 → 1 计数 = 1 µs）。',
        '最大 = 65536 ms ≈ 65.5 s（ARR 是 16 位，最大 65535）；想更大可用软件计数器累加，或加大 PSC 让每个计数更长。',
        '注意：Timer 实验用 TIM7，PWM 用 TIM2，别混答。'
      ],
      analysis: '定时 = PSC 决定计数周期 × ARR 决定计数值，两者都受寄存器位宽限制。'
    }
  ];

  var byCh = {};
  Q.forEach(function (q) { (byCh[q.ch] = byCh[q.ch] || []).push(q); });
  (b.chapters || []).forEach(function (ch) {
    var extra = byCh[ch.id];
    if (!extra) return;
    var have = {};
    (ch.questions || []).forEach(function (q) { have[q.id] = 1; });
    extra.forEach(function (q) { if (!have[q.id]) (ch.questions = ch.questions || []).push(q); });
  });

  window.EMBED_TEXTBOOK_QS = Q;
  window.EMBED_TEXTBOOK = {
    source: '教材 P91 / P135 / P166 · 实验一/二/三',
    note: '题是教材原文的思考与实践要求；要点依据本机工程源码整理（教材只给题不给答案）。',
    count: Q.length
  };
})();
