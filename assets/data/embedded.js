/* 微控制器嵌入式系统 —— 题库（由 tools/build-embedded 生成；题型只有 project 工程设计）
   源：课程大纲、11 份课件、期中测试 1 上机题；代码只调用 AHL-MCU6 工程真实存在的构件 API。 */
window.EMBEDDED_APIS = [
  {
    "name": "gpio_init",
    "sig": "void gpio_init(uint_16 port_pin, uint_8 dir, uint_8 state)",
    "note": "初始化引脚：方向（GPIO_INPUT/GPIO_OUTPUT）与初态",
    "src": "gpio.h"
  },
  {
    "name": "gpio_set",
    "sig": "void gpio_set(uint_16 port_pin, uint_8 state)",
    "note": "输出电平，板上 LED 低电平点亮（LIGHT_ON=0）",
    "src": "gpio.h"
  },
  {
    "name": "gpio_get",
    "sig": "uint_8 gpio_get(uint_16 port_pin)",
    "note": "读引脚电平，按键输入用它",
    "src": "gpio.h"
  },
  {
    "name": "gpio_reverse",
    "sig": "void gpio_reverse(uint_16 port_pin)",
    "note": "翻转引脚电平，闪灯最省事",
    "src": "gpio.h"
  },
  {
    "name": "gpio_enable_int",
    "sig": "void gpio_enable_int(uint_16 port_pin, uint_8 irqtype)",
    "note": "引脚中断使能（上升沿/下降沿）",
    "src": "gpio.h"
  },
  {
    "name": "uart_init",
    "sig": "void uart_init(uint_8 uartNo, uint_32 baud_rate)",
    "note": "串口初始化：串口号 + 波特率",
    "src": "uart.h"
  },
  {
    "name": "uart_send1",
    "sig": "uint_8 uart_send1(uint_8 uartNo, uint_8 ch)",
    "note": "发送 1 个字节",
    "src": "uart.h"
  },
  {
    "name": "uart_send_string",
    "sig": "uint_8 uart_send_string(uint_8 uartNo, void *buff)",
    "note": "发字符串，上机题的上报就靠它",
    "src": "uart.h"
  },
  {
    "name": "uart_enable_re_int",
    "sig": "void uart_enable_re_int(uint_8 uartNo)",
    "note": "使能接收中断（中断方式收命令）",
    "src": "uart.h"
  },
  {
    "name": "flash_erase",
    "sig": "uint_8 flash_erase(uint_16 sect)",
    "note": "擦除一个扇区，写之前必须先擦",
    "src": "flash.h"
  },
  {
    "name": "flash_write",
    "sig": "uint_8 flash_write(uint_16 sect, uint_16 offset, uint_16 N, uint_8 *buf)",
    "note": "按扇区+偏移写 N 字节",
    "src": "flash.h"
  },
  {
    "name": "flash_read_logic",
    "sig": "void flash_read_logic(uint_8 *dest, uint_16 sect, uint_16 offset, uint_16 N)",
    "note": "按逻辑地址读回",
    "src": "flash.h"
  },
  {
    "name": "systick_init",
    "sig": "void systick_init(int int_ms)",
    "note": "SysTick 中断间隔，单位 ms（课件：1–349ms）",
    "src": "CH07-20231215/Systick-…/03_MCU/MCU_drivers/systick.h"
  },
  {
    "name": "adc_init / adc_read / adc_mcu_temp",
    "sig": "adc_init(通道, 单端) / adc_read(通道) / adc_mcu_temp(AD值)",
    "note": "通道号见 user.h（AD_MCU_TEMP=17、AD_TEMP=15）；单端用 AD_SINGLE、差分用 AD_DIFF",
    "src": "STM32L431基础构件/adc.h + 教材第 6 章"
  },
  {
    "name": "incapture_init / cap_enable_int",
    "sig": "incapture_init(通道, 时钟频率, 重载值, 触发沿) / cap_enable_int(通道)",
    "note": "输入捕捉：测外部信号周期/频率",
    "src": "课件 CH07-3"
  },
  {
    "name": "outcmp_init",
    "sig": "outcmp_init(通道, 时钟频率, 重载值, 相位, 模式)",
    "note": "输出比较：产生波形",
    "src": "课件 CH07-3"
  }
];
window.EMBEDDED_BOOK = {
  exam: '开卷、上机作答：给一个场景，写出用哪几个构件、怎么初始化、主循环与中断怎么写、串口发什么；另有选择/填空/判断/简答题。',
  "id": "embedded",
  "code": "B09303525",
  "title": "微控制器嵌入式系统",
  "short": "嵌入式",
  "head": "微控制器嵌入式系统",
  "semester": "2026 秋",
  "span": 3,
  "textbook": "嵌入式技术基础与实践（第6版）· 王宜怀 · 清华大学出版社",
  "notice": "先按六个构件各练一遍（每份作业就是一道仿真题），再做两道 50 分的结合题；客观题在「期中测试 · 模拟笔试卷」。",
  "source": "课程大纲、教案、11 份课件与期中测试 1 上机题；代码只引用本地工程真实存在的函数原型。",
  "chapters": [
    {
      "id": "e1",
      "no": 1,
      "title": "嵌入式系统与 ARM Cortex-M4",
      "sub": "嵌入式系统的定义、分类、与 MCU 的关系；Cortex-M4 的寄存器、寻址方式与指令分类",
      "points": [
        "嵌入式系统是隐含在各类产品中起核心控制作用的微型计算机，不单独以通用计算机面目出现。",
        "按应用范围分两类：以 MCU 为核心的微控制器类（测控）、计算机应用延伸的 MAP 应用处理器类。",
        "MCU 出现后，测控系统中大部分计算与判断由软件实现，电子线路退化为外围接口电路，这就是嵌入式控制技术。",
        "Cortex-M4 为 32 位（数据总线 32 条、地址总线 32 条），直接寻址 4GB；有 R0–R12、SP、LR、PC 与 xPSR。",
        "寻址方式四种：立即数寻址、寄存器寻址、直接寻址、偏移/寄存器间接寻址。",
        "指令三大类：数据传输、数据操作、跳转控制；另有其他指令（如 ADR 生成与 PC 相关地址）。"
      ],
      "must": [
        "能说出嵌入式系统与通用计算机的三点区别",
        "能按应用范围把嵌入式系统分成 MCU 类与 MAP 类并各举一例"
      ],
      "questions": []
    },
    {
      "id": "e2",
      "no": 2,
      "title": "存储器映像与硬件最小系统",
      "sub": "STM32L431 的 Flash/RAM 地址、中断向量与启动流程、GEC 与 BIOS/User 的关系",
      "points": [
        "STM32L431 片内 Flash：0x0800_0000–0x0803_FFFF，256KB，放中断向量、程序代码与常数。",
        "片内 RAM（SRAM）：0x2000_0000–0x2000_FFFF，64KB，放全局变量、静态变量与堆栈；前 48KB 为 SRAM1。",
        "硬件最小系统＝MCU＋电源＋晶振（时钟）＋复位＋调试接口；软件最小系统＝启动代码＋BIOS＋User 程序。",
        "GEC（通用嵌入式计算机）＝把最小系统与共性电路封装成可重用硬件实体，软件分 BIOS 与 User 两段。",
        "启动流程：上电取向量表首项 _estack 装入 SP，第二项 Reset_Handler 装入 PC，清零 BSS、SystemInit() 配时钟，最后 bl main。",
        "SWD 是不占用芯片内 BIOS、直接写片内 Flash 的调试方式。"
      ],
      "must": [
        "能写出 Flash/RAM 的起始地址与用途",
        "能按“取 SP→取 PC→SystemInit→main”复述启动流程"
      ],
      "questions": []
    },
    {
      "id": "e3",
      "no": 3,
      "title": "构件化设计与 GPIO",
      "sub": "软硬件构件的概念与分类、构件封装规范、GPIO 的 API 与点灯四步",
      "points": [
        "硬件构件按接口分三类：核心构件（只有供给接口）、中间构件（供给＋需求）、终端构件（只有需求）。",
        "软件构件三特性：封装性、可移植性、可复用性；目的是“不直接操作寄存器，上层只传参”。",
        "构件设计基本要求：接口与移植方便、统一的编码与注释规范、慎用宏、构件内禁止使用全局变量。",
        "内部函数必须加 static；.c 文件只包含自身头文件一次；头注释要复制到 .h 作为使用说明。",
        "GPIO 构件原型（本地 gpio.h）：gpio_init(port_pin, dir, state)、gpio_set(port_pin, state)、gpio_get(port_pin)、gpio_reverse(port_pin)。",
        "引脚用 16 位描述：高 8 位是端口号，低 8 位是引脚号，例如 LIGHT_BLUE=(PTB_NUM|9)；板上低电平点亮，LIGHT_ON=0、LIGHT_OFF=1。"
      ],
      "must": [
        "能写出 gpio_init/gpio_set 的原型与参数含义",
        "能默写“点亮蓝灯”的四步：起名、命名状态、初始化、改变状态"
      ],
      "questions": [
        {
          "id": "d03",
          "ch": "e3",
          "type": "project",
          "stem": "用三色灯做一个“状态机”：上电全灭，每按一次按键灯色按 蓝→绿→红→全灭 循环。要求用构件函数，不要直接写寄存器；按键要消抖。",
          "steps": [
            {
              "t": "引脚与状态定义",
              "d": "三灯用 PB7/PB8/PB9，按键接某个 GPIO 输入引脚并上拉。状态用 0–3 编码，灯名与亮灭用宏（LIGHT_ON=0、LIGHT_OFF=1）。",
              "m": "#define LIGHT_BLUE (PTB_NUM|9)"
            },
            {
              "t": "初始化",
              "d": "gpio_init 三个灯为输出并置灭；gpio_init 按键为输入（若需上拉用 gpio_pull）。",
              "m": "gpio_init(LIGHT_BLUE, GPIO_OUTPUT, LIGHT_OFF)"
            },
            {
              "t": "读取与消抖",
              "d": "主循环里 gpio_get 读按键；检测到电平变化后延时 10–20ms 再读一次，两次一致才认为真的按下（软件消抖）。延时用定时器或 SysTick 计数，不用死循环。",
              "m": "gpio_get(pin) 两次一致 = 有效按下"
            },
            {
              "t": "状态切换与显示",
              "d": "每次有效按下 state=(state+1)%4，再按 state 点亮对应灯；也可以用 gpio_reverse 做单灯翻转。",
              "m": "state = (state + 1) % 4"
            }
          ],
          "result": "gpio_init 初始化 → gpio_get 读键并消抖 → 状态取模切换 → gpio_set 点亮，全程只用构件 API。",
          "tip": "消抖不是“加个延时就行”，要“读—等—再读”；否则长按会连跳好几个状态。"
        }
      ]
    },
    {
      "id": "e4",
      "no": 4,
      "title": "串行通信与中断",
      "sub": "异步串行帧格式与波特率、UART 构件 API、printf 调试口、中断编程三步",
      "points": [
        "异步串行帧：1 位起始位＋8 位数据位＋1 位停止位（可加奇偶校验位），发送 0x56 即 01010110 按位串出。",
        "波特率＝每秒传输的二进制位数，单位 bps；收发双方必须一致，常用 9600/19200/38400/57600/115200。",
        "UART 构件原型（本地 uart.h）：uart_init(uartNo, baud)、uart_send1、uart_sendN、uart_send_string、uart_re1、uart_reN、uart_enable_re_int。",
        "printf 固定走 UART_3（#define UART_printf UART_3）；用户上报必须用 UART_User 调 uart_send_string，不能用 printf 代替。",
        "中断编程三步：user.h 定义串口与中断服务程序名 → main 里初始化、使能模块中断、ENABLE_INTERRUPTS → isr.c 写中断服务程序。",
        "NVIC 设优先级：NVIC_SetPriority(IRQn, priority)，SysTick 的优先级写成 15（最低）。"
      ],
      "must": [
        "能画出 1 起始＋8 数据＋1 停止的帧格式并解释波特率",
        "能说出中断编程的三个文件和各自要做的事"
      ],
      "questions": [
        {
          "id": "d04",
          "ch": "e4",
          "type": "project",
          "stem": "写一个“串口命令点灯”程序：PC 通过 User 串口发 1/2/3 分别点亮红/绿/蓝，发 0 全灭。用中断方式接收，说明三个文件各自写什么。",
          "steps": [
            {
              "t": "文件分工",
              "d": "user.h 里定义串口号 UART_User 与中断服务程序名；main.c 里做初始化、使能接收中断、开总中断；isr.c 里写中断服务程序。",
              "m": "user.h / main.c / isr.c 三处"
            },
            {
              "t": "初始化与使能",
              "d": "uart_init(UART_User, 115200) 初始化串口；再用构件函数使能接收中断（本地 uart.h 为 uart_enable_re_int）；最后 ENABLE_INTERRUPTS 开总中断。",
              "m": "uart_init → uart_enable_re_int → ENABLE_INTERRUPTS"
            },
            {
              "t": "中断服务程序",
              "d": "进中断先取字符（构件接收函数），按字符调用 gpio_set 点灯；处理完清中断标志，中断里不做耗时操作。",
              "m": "取字符 → 分支点灯 → 清标志"
            },
            {
              "t": "测试",
              "d": "串口助手发 1/2/3/0，灯随之变化；若收不到，先查波特率、引脚复用与总中断是否打开。",
              "m": "波特率一致、总中断已开"
            }
          ],
          "result": "三步走：user.h 定义 → main 初始化并开中断 → isr.c 处理，PC 发字符即可控制灯。",
          "tip": "只调 uart_init 不会进中断：必须再使能模块中断＋开总中断，两把“开关”都合上才行。"
        }
      ]
    },
    {
      "id": "e5",
      "no": 5,
      "title": "定时器、SysTick 与 PWM",
      "sub": "三种计数定时方式、SysTick 寄存器与最大间隔、定时器 PSC/ARR 计算、PWM 四项指标",
      "points": [
        "计数定时三种方式：完全硬件、完全软件（for 循环空转，只用于极短延时）、可编程定时器（CPU 不必等待）。",
        "SysTick 有 4 个 32 位寄存器，基地址 0xE000_E010；LOAD 低 24 位有效；systick_init(int_ms) 参数范围 1–349ms。",
        "SysTick 最大中断间隔：τ=(2ⁿ/f)×1000，f=48MHz、n=24 时约 394ms（工程上取 349ms 内更稳）。",
        "SysTick 初始化四步：禁 SysTick 并清 VAL、设 LOAD=MCU_SYSTEM_CLK_KHZ×int_ms 并选内核时钟、设优先级 15、使能 TICKINT 与 ENABLE。",
        "通用定时器（如 TIM7）中断间隔＝(PSC+1)×(ARR+1)/f；48MHz、PSC=48000−1 时计数频率 1kHz，即 1ms 一步，16 位 ARR 最大 65536ms。",
        "PWM 五要素：周期 T=8T_CLK、占空比=有效电平/周期、极性（正极性高有效）、脉宽 W、分辨率 ΔT=1/时钟频率（48MHz→20.8ns）。",
        "输入捕捉测外部信号（incapture_init + cap_enable_int），输出比较产生波形（outcmp_init(通道,时钟频率,重载值,相位,模式)）。"
      ],
      "must": [
        "能算 SysTick 最大间隔与定时器中断间隔",
        "能说出 PWM 周期/占空比/极性的定义并算占空比"
      ],
      "questions": [
        {
          "id": "d05",
          "ch": "e5",
          "type": "project",
          "stem": "用 PWM 做呼吸灯：LED 接 PWM 通道（如 PTA5），要求亮度由暗到亮再变暗循环。说明 PWM 的四个关键参数怎么定，并给出占空比与频率的关系。",
          "steps": [
            {
              "t": "参数四件事",
              "d": "要定：通道（哪个引脚）、时钟频率、周期（决定 PWM 频率）、占空比（决定亮度）、极性（高有效/低有效）。板上 LED 低电平点亮，所以极性要反过来。",
              "m": "通道 + 时钟频率 + 周期 + 占空比 + 极性"
            },
            {
              "t": "PWM 频率与周期",
              "d": "PWM 频率 f_PWM = 时钟频率 / 周期计数值；周期越大分辨率越高但频率越低。呼吸灯一般取 1kHz 左右（人眼不闪）。",
              "m": "f_PWM = f_clk / T_count"
            },
            {
              "t": "占空比与亮度",
              "d": "占空比=有效电平时间/周期。呼吸灯让占空比从 0 线性增到 100% 再降回 0，每步延时相同即“匀速呼吸”。",
              "m": "D = T_on / T_PWM"
            },
            {
              "t": "分辨率",
              "d": "分辨率 ΔT=1/f_clk，48MHz 时 20.8ns；周期取 1000 计数值时约占空比步进 0.1%。",
              "m": "ΔT = 1/48MHz = 20.8ns"
            },
            {
              "t": "实现要点",
              "d": "初始化 PWM 后，主循环里改占空比并延时；延时用 SysTick 或定时器，不用死循环空转。",
              "m": "改占空比 → 等一小段 → 再改"
            }
          ],
          "result": "定通道/频率/周期/极性 → 循环改占空比 → 得到呼吸效果；频率与分辨率是一对矛盾，按 1kHz、1000 级折中。",
          "tip": "板上 LED 是低电平点亮，PWM 极性若按“高有效”配，会出现“占空比越大越暗”的反效果。"
        },
        {
          "id": "d06",
          "ch": "e5",
          "type": "project",
          "stem": "用 SysTick 做一个秒表：按键开始/停止，串口每 100ms 输出一次“秒.毫秒”。说明 SysTick 的中断间隔怎么选、为什么中断里不能做耗时操作。",
          "steps": [
            {
              "t": "选中断间隔",
              "d": "取 10ms 一次最方便：既够细（百分秒精度靠累加），又不会太频繁。systick_init(10) 的参数就是中断间隔（ms，范围 1–349）。",
              "m": "systick_init(10)"
            },
            {
              "t": "累计与换算",
              "d": "中断里只做 ms 累加，主循环把 ms 换成“秒.毫秒”输出；避免在中断里做除法与串口发送。",
              "m": "ms → s = ms/1000, ms%1000"
            },
            {
              "t": "开始/停止",
              "d": "按键切换运行标志；停止时保留当前值，再按继续累加或清零（看需求）。",
              "m": "runFlag 取反即可"
            },
            {
              "t": "为什么中断要短",
              "d": "中断服务程序运行期间同级或更低级中断被屏蔽；若在里面耗时，会丢节拍、计时变慢甚至卡死。",
              "m": "中断内只置标志/累加"
            }
          ],
          "result": "10ms 节拍 + 一个 volatile 毫秒计数 + 主循环换算输出，就是最简秒表。",
          "tip": "共享变量要加 volatile，否则编译器优化后主循环读到的是旧值。"
        }
      ]
    },
    {
      "id": "e6",
      "no": 6,
      "title": "ADC 与 Flash 存储",
      "sub": "ADC 通道与分辨率、内部温度传感器换算、Flash 的擦写读与掉电保存",
      "points": [
        "ADC 把模拟量转成数字量；分辨率 n 位对应 LSB=参考电压/2ⁿ；芯片内部温度传感器走固定通道（作答用通道 17）。",
        "片内温度换算：T=55+100×(AD−AD_CAL1)/(AD_CAL2−AD_CAL1)，AD_CAL1/AD_CAL2 为出厂校准值。",
        "Flash 构件原型（本地 flash.h）：flash_init、flash_erase(sect)、flash_write(sect,offset,N,buf)、flash_read_logic(dest,sect,offset,N)。",
        "Flash 写前必须先擦除整扇区；只在扇区内做偏移读写，掉电后数据仍在，可存参数与标定值。",
        "驱动原型以 AHL-MCU6 资源包为准（基础构件 adc/gpio/uart/flash，CH07 systick/pwm/incapture/outcmp/timer），代码题只写构件调用，不写寄存器。"
      ],
      "must": [
        "能由 AD 值算出温度并说明校准值的作用",
        "能写出 Flash 保存参数的顺序：初始化→擦扇区→写→读回校验"
      ],
      "questions": [
        {
          "id": "d07",
          "ch": "e6",
          "type": "project",
          "stem": "用片内温度传感器做“超温报警”：温度超过 40℃ 时蜂鸣器响、红灯亮，回落到 38℃ 以下解除。写出采集、换算、判断与执行的流程。",
          "steps": [
            {
              "t": "采集",
              "d": "初始化 ADC 温度通道（单端），需要时连采多次取平均。",
              "m": "adc_init(通道, 单端) → adc_read(通道)"
            },
            {
              "t": "换算",
              "d": "用出厂校准值把 AD 值换算成摄氏度，不要自己写死斜率。",
              "m": "T = 55 + 100×(AD − AD_CAL1)/(AD_CAL2 − AD_CAL1)"
            },
            {
              "t": "双门限判断",
              "d": "报警门限 40℃、解除门限 38℃，形成 2℃ 回差；只用一个门限会在临界点反复响。",
              "m": "T>40 报警；T<38 解除"
            },
            {
              "t": "执行",
              "d": "蜂鸣器与红灯都通过 gpio_set 控制；报警时串口同时打印一条记录。",
              "m": "gpio_set(BEEP, LIGHT_ON)"
            }
          ],
          "result": "采集→换算→双门限判断→GPIO 执行，回差消除抖动。",
          "tip": "片内温度测的是芯片自身温度，比环境温度略高；答辩时要说明这一点，别当成环境温度。"
        },
        {
          "id": "d08",
          "ch": "e6",
          "type": "project",
          "stem": "把“报警门限”和“历史最高温度”保存到片内 Flash，掉电重启后仍能读回。写出数据结构与读写流程，并说明怎样保证数据可靠。",
          "steps": [
            {
              "t": "数据结构",
              "d": "用一个结构体装：门限、最高温度、版本号、校验字（如各字段异或）。",
              "m": "struct { uint16 thr; int16 maxT; uint16 ver; uint16 crc; }"
            },
            {
              "t": "写流程",
              "d": "Flash 写前必须擦除整扇区：flash_init → flash_erase(sect) → flash_write(sect, offset, N, buf)。",
              "m": "flash_erase(扇区) → flash_write(扇区,偏移,长度,buf)"
            },
            {
              "t": "读与校验",
              "d": "上电 flash_read_logic 读回，算校验字；不一致说明没写过或写坏了，用默认值。",
              "m": "flash_read_logic(dest,扇区,偏移,长度)"
            },
            {
              "t": "降低磨损",
              "d": "不要每帧都写；只在参数变化或每 N 分钟写一次，且写前判断值是否真的变了。",
              "m": "变化才写，减少擦写次数"
            }
          ],
          "result": "结构体＋校验字＋擦后写＋读回校验，是嵌入式存参数的通用套路。",
          "tip": "直接对一个字节做“改值”是写不进去的：Flash 只能整扇区擦除后重写。"
        }
      ]
    },
    {
      "id": "e7",
      "no": 7,
      "title": "综合应用与上机真题",
      "sub": "期中测试 1 的两道 50 分上机题、答题套路与工程结构",
      "points": [
        "工程目录七件套：01_Doc、02_CPU、03_MCU、04_GEC、05_UserBoard、06_SoftComponent、07_AppPrg（主程序在 07）。",
        "程序两条线：main 的永久循环线（采集—判断—指示—上报）与中断线（isr.c）。",
        "上机题评分点：4 个构件都用上、初始化顺序正确、中断只置标志、串口有固定格式、有调试与截图。",
        "答题模板：需求拆解→构件与引脚表→初始化顺序→主循环流程→中断设计→上报帧格式→验证方法。"
      ],
      "must": [
        "能把任意“采集—判断—执行—上报”场景拆成四段并配上构件",
        "能写出上机题的完整答题模板"
      ],
      "questions": [
        {
          "id": "d01",
          "ch": "e7",
          "type": "project",
          "from": "期中测试1 · 第1题（50分）",
          "stem": "设计「仓库温度实时监测与报警终端」：周期采集库内温度，用多色 LED 分级指示（偏低/正常/偏高/超限），并把温度值上传 PC。要求至少用到 ADC、GPIO、SysTick、UART 四个构件，写出程序并说明调试与验证方法。",
          "steps": [
            {
              "t": "需求拆解与构件选型",
              "d": "四件事对应四个构件：采集=ADC（内部温度传感器）、指示=GPIO（三色灯）、定时=SysTick、上报=UART。引脚表：PB7 红、PB8 绿、PB9 蓝（低电平点亮），PB2/PB3 为 User 串口（USART2）。",
              "m": "ADC + GPIO + SysTick + UART"
            },
            {
              "t": "初始化顺序",
              "d": "关总中断 → 变量赋初值 → GPIO 三灯初始化并熄灭 → ADC 初始化（单端、温度通道）→ UART 初始化 115200 → SysTick 设 10ms → 开总中断 → 上电提示。",
              "m": "DISABLE_INTERRUPTS → 初始化 → ENABLE_INTERRUPTS"
            },
            {
              "t": "定时基准（SysTick）",
              "d": "SysTick 中断里只做计数与置标志，不做 ADC、不做浮点、不发串口，保证中断短。10ms 中断累计 50 次即 500ms 采样一次。",
              "m": "gTickMs += 10; if (gTickMs >= 500) { gTickMs -= 500; gSampleFlag = 1; }"
            },
            {
              "t": "采集与换算",
              "d": "连采 8 次取算术平均抑制噪声，再用构件自带标定换算成摄氏度。",
              "m": "T = 55 + 100×(AD − AD_CAL1) / (AD_CAL2 − AD_CAL1)"
            },
            {
              "t": "分级判断（带迟滞）",
              "d": "门限 18/26/32℃，每级加 ±0.5℃ 迟滞带，避免温度在阈值附近抖动导致灯来回跳。",
              "m": "偏低<18 ≤正常<26 ≤偏高<32 <超限"
            },
            {
              "t": "指示与上报",
              "d": "偏低蓝灯、正常绿灯、偏高红+绿（视觉近黄）、超限红 1Hz 闪烁（每 500ms 翻转一次）。上报用 User 串口发定长帧，不要用 printf（printf 固定走 UART_3）。",
              "m": "uart_send_string(UART_User, buf)"
            },
            {
              "t": "调试与验证",
              "d": "编译 0 错 0 警 → 下载 → 串口助手每 0.5s 收一帧 → 手捂芯片使温度上升，四级指示依次出现且与串口文字一致；拍照留证。",
              "m": "现象与串口文字必须一一对应"
            }
          ],
          "result": "四构件齐全＋10ms 节拍置标志＋8 次平均＋迟滞分级＋User 串口定帧上报，即满足 50 分的评分点。",
          "tip": "最常丢分的三处：中断里做 ADC/发串口（堵中断）、用 printf 上报（走错串口）、没有迟滞判断（灯在阈值处乱跳）。"
        },
        {
          "id": "d02",
          "ch": "e7",
          "type": "project",
          "from": "期中测试1 · 第2题（50分）",
          "stem": "设计「机房环境温度采集上报终端」：SysTick 定时触发，ADC 采集温度，GPIO 指示状态，UART 上报，并把关键参数（如报警门限、累计最大值）保存到 Flash，掉电不丢。",
          "steps": [
            {
              "t": "功能与构件表",
              "d": "SysTick 定时、ADC 采集、GPIO 指示、UART 上报、Flash 存参数，共 5 个构件；引脚同题 1。",
              "m": "SysTick + ADC + GPIO + UART + Flash"
            },
            {
              "t": "参数存储（Flash）",
              "d": "先把参数放一个结构体（门限、最大值、校验字），上电先读回，校验不过则恢复默认值再写一次。写之前必须擦除整扇区。",
              "m": "flash_init → flash_read_logic → (校验失败) flash_erase → flash_write"
            },
            {
              "t": "采样与判断",
              "d": "沿用 10ms SysTick + 500ms 采样；每帧与门限比较，超限置报警态并记录时刻；最大温度实时更新到内存，每 N 帧落一次 Flash（减少擦写次数）。",
              "m": "擦写次数有限，不能每帧都写"
            },
            {
              "t": "上报格式",
              "d": "固定帧：帧号、AD 值、温度、状态、最大值。上行用 User 串口，PC 端串口助手按同一编码显示。",
              "m": "帧号,AD,T,状态,最大值"
            },
            {
              "t": "异常与自恢复",
              "d": "若 Flash 校验失败按默认参数运行并在串口打印提示；若串口未接，程序不能阻塞。",
              "m": "参数错→用默认值，不阻塞"
            }
          ],
          "result": "采集—判断—指示—上报—存储 五段闭环；参数掉电保存，靠结构体＋校验字保证可靠。",
          "tip": "Flash 只能“擦扇区再写”，不能就地改一个字节；写得太频繁会磨损，所以要“攒够再写”。"
        }
      ]
    }
  ],
  "chapterNotes": {
    "1": {
      "title": "嵌入式系统与 ARM Cortex-M4",
      "points": [
        "嵌入式系统是隐含在各类产品中起核心控制作用的微型计算机，不单独以通用计算机面目出现。",
        "按应用范围分两类：以 MCU 为核心的微控制器类（测控）、计算机应用延伸的 MAP 应用处理器类。",
        "MCU 出现后，测控系统中大部分计算与判断由软件实现，电子线路退化为外围接口电路，这就是嵌入式控制技术。",
        "Cortex-M4 为 32 位（数据总线 32 条、地址总线 32 条），直接寻址 4GB；有 R0–R12、SP、LR、PC 与 xPSR。",
        "寻址方式四种：立即数寻址、寄存器寻址、直接寻址、偏移/寄存器间接寻址。",
        "指令三大类：数据传输、数据操作、跳转控制；另有其他指令（如 ADR 生成与 PC 相关地址）。"
      ],
      "must": [
        "能说出嵌入式系统与通用计算机的三点区别",
        "能按应用范围把嵌入式系统分成 MCU 类与 MAP 类并各举一例"
      ],
      "source": "依据课件 嵌入式系统与 ARM Cortex-M4 与课程大纲整理"
    },
    "2": {
      "title": "存储器映像与硬件最小系统",
      "points": [
        "STM32L431 片内 Flash：0x0800_0000–0x0803_FFFF，256KB，放中断向量、程序代码与常数。",
        "片内 RAM（SRAM）：0x2000_0000–0x2000_FFFF，64KB，放全局变量、静态变量与堆栈；前 48KB 为 SRAM1。",
        "硬件最小系统＝MCU＋电源＋晶振（时钟）＋复位＋调试接口；软件最小系统＝启动代码＋BIOS＋User 程序。",
        "GEC（通用嵌入式计算机）＝把最小系统与共性电路封装成可重用硬件实体，软件分 BIOS 与 User 两段。",
        "启动流程：上电取向量表首项 _estack 装入 SP，第二项 Reset_Handler 装入 PC，清零 BSS、SystemInit() 配时钟，最后 bl main。",
        "SWD 是不占用芯片内 BIOS、直接写片内 Flash 的调试方式。"
      ],
      "must": [
        "能写出 Flash/RAM 的起始地址与用途",
        "能按“取 SP→取 PC→SystemInit→main”复述启动流程"
      ],
      "source": "依据课件 存储器映像与硬件最小系统 与课程大纲整理"
    },
    "3": {
      "title": "构件化设计与 GPIO",
      "points": [
        "硬件构件按接口分三类：核心构件（只有供给接口）、中间构件（供给＋需求）、终端构件（只有需求）。",
        "软件构件三特性：封装性、可移植性、可复用性；目的是“不直接操作寄存器，上层只传参”。",
        "构件设计基本要求：接口与移植方便、统一的编码与注释规范、慎用宏、构件内禁止使用全局变量。",
        "内部函数必须加 static；.c 文件只包含自身头文件一次；头注释要复制到 .h 作为使用说明。",
        "GPIO 构件原型（本地 gpio.h）：gpio_init(port_pin, dir, state)、gpio_set(port_pin, state)、gpio_get(port_pin)、gpio_reverse(port_pin)。",
        "引脚用 16 位描述：高 8 位是端口号，低 8 位是引脚号，例如 LIGHT_BLUE=(PTB_NUM|9)；板上低电平点亮，LIGHT_ON=0、LIGHT_OFF=1。"
      ],
      "must": [
        "能写出 gpio_init/gpio_set 的原型与参数含义",
        "能默写“点亮蓝灯”的四步：起名、命名状态、初始化、改变状态"
      ],
      "source": "依据课件 构件化设计与 GPIO 与课程大纲整理"
    },
    "4": {
      "title": "串行通信与中断",
      "points": [
        "异步串行帧：1 位起始位＋8 位数据位＋1 位停止位（可加奇偶校验位），发送 0x56 即 01010110 按位串出。",
        "波特率＝每秒传输的二进制位数，单位 bps；收发双方必须一致，常用 9600/19200/38400/57600/115200。",
        "UART 构件原型（本地 uart.h）：uart_init(uartNo, baud)、uart_send1、uart_sendN、uart_send_string、uart_re1、uart_reN、uart_enable_re_int。",
        "printf 固定走 UART_3（#define UART_printf UART_3）；用户上报必须用 UART_User 调 uart_send_string，不能用 printf 代替。",
        "中断编程三步：user.h 定义串口与中断服务程序名 → main 里初始化、使能模块中断、ENABLE_INTERRUPTS → isr.c 写中断服务程序。",
        "NVIC 设优先级：NVIC_SetPriority(IRQn, priority)，SysTick 的优先级写成 15（最低）。"
      ],
      "must": [
        "能画出 1 起始＋8 数据＋1 停止的帧格式并解释波特率",
        "能说出中断编程的三个文件和各自要做的事"
      ],
      "source": "依据课件 串行通信与中断 与课程大纲整理"
    },
    "5": {
      "title": "定时器、SysTick 与 PWM",
      "points": [
        "计数定时三种方式：完全硬件、完全软件（for 循环空转，只用于极短延时）、可编程定时器（CPU 不必等待）。",
        "SysTick 有 4 个 32 位寄存器，基地址 0xE000_E010；LOAD 低 24 位有效；systick_init(int_ms) 参数范围 1–349ms。",
        "SysTick 最大中断间隔：τ=(2ⁿ/f)×1000，f=48MHz、n=24 时约 394ms（工程上取 349ms 内更稳）。",
        "SysTick 初始化四步：禁 SysTick 并清 VAL、设 LOAD=MCU_SYSTEM_CLK_KHZ×int_ms 并选内核时钟、设优先级 15、使能 TICKINT 与 ENABLE。",
        "通用定时器（如 TIM7）中断间隔＝(PSC+1)×(ARR+1)/f；48MHz、PSC=48000−1 时计数频率 1kHz，即 1ms 一步，16 位 ARR 最大 65536ms。",
        "PWM 五要素：周期 T=8T_CLK、占空比=有效电平/周期、极性（正极性高有效）、脉宽 W、分辨率 ΔT=1/时钟频率（48MHz→20.8ns）。",
        "输入捕捉测外部信号（incapture_init + cap_enable_int），输出比较产生波形（outcmp_init(通道,时钟频率,重载值,相位,模式)）。"
      ],
      "must": [
        "能算 SysTick 最大间隔与定时器中断间隔",
        "能说出 PWM 周期/占空比/极性的定义并算占空比"
      ],
      "source": "依据课件 定时器、SysTick 与 PWM 与课程大纲整理"
    },
    "6": {
      "title": "ADC 与 Flash 存储",
      "points": [
        "ADC 把模拟量转成数字量；分辨率 n 位对应 LSB=参考电压/2ⁿ；芯片内部温度传感器走固定通道（作答用通道 17）。",
        "片内温度换算：T=55+100×(AD−AD_CAL1)/(AD_CAL2−AD_CAL1)，AD_CAL1/AD_CAL2 为出厂校准值。",
        "Flash 构件原型（本地 flash.h）：flash_init、flash_erase(sect)、flash_write(sect,offset,N,buf)、flash_read_logic(dest,sect,offset,N)。",
        "Flash 写前必须先擦除整扇区；只在扇区内做偏移读写，掉电后数据仍在，可存参数与标定值。",
        "驱动原型以 AHL-MCU6 资源包为准（基础构件 adc/gpio/uart/flash，CH07 systick/pwm/incapture/outcmp/timer），代码题只写构件调用，不写寄存器。"
      ],
      "must": [
        "能由 AD 值算出温度并说明校准值的作用",
        "能写出 Flash 保存参数的顺序：初始化→擦扇区→写→读回校验"
      ],
      "source": "依据课件 ADC 与 Flash 存储 与课程大纲整理"
    },
    "7": {
      "title": "综合应用与上机真题",
      "points": [
        "工程目录七件套：01_Doc、02_CPU、03_MCU、04_GEC、05_UserBoard、06_SoftComponent、07_AppPrg（主程序在 07）。",
        "程序两条线：main 的永久循环线（采集—判断—指示—上报）与中断线（isr.c）。",
        "上机题评分点：4 个构件都用上、初始化顺序正确、中断只置标志、串口有固定格式、有调试与截图。",
        "答题模板：需求拆解→构件与引脚表→初始化顺序→主循环流程→中断设计→上报帧格式→验证方法。"
      ],
      "must": [
        "能把任意“采集—判断—执行—上报”场景拆成四段并配上构件",
        "能写出上机题的完整答题模板"
      ],
      "source": "依据课件 综合应用与上机真题 与课程大纲整理"
    }
  }
};
window.SUBJECTS = window.SUBJECTS || [];
window.SUBJECTS.push(window.EMBEDDED_BOOK);
