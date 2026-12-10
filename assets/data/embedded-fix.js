/* 微控制器嵌入式系统 —— 第 1、2 章补题（自编简答，依据各章要点）
   历史原因：4d4e9b8 那次「删简答」把这两章仅有的 3 道题一起删了，书页就空了。
   这里在不改动生成文件的前提下补回去；题型仍用 short（概念题）。 */
(function () {
  var b = window.EMBEDDED_BOOK;
  if (!b || !b.chapters) return;

  var add = {
    1: [
      {
        id: 's01', ch: 'e1', type: 'short', source: 'self',
        from: '自编 · 第 1 章要点',
        stem: '嵌入式系统与通用计算机的主要区别是什么？按应用范围可分哪两类？',
        points: [
          '嵌入式系统是隐含在产品内部、起核心控制作用的专用计算机，不单独以计算机形态出现；通用计算机以计算与通用软件为主。',
          '开发要用专用工具与交叉编译，程序与数据常分存于 Flash/RAM，软硬件与行业知识耦合紧。',
          '按应用范围分两类：以 MCU 为核心的微控制器类（测控、家电、汽车电子）；以 MAP 应用处理器为核心的计算机应用延伸类（手机、平板）。'
        ],
        analysis: '抓住「专用 vs 通用、专用工具、软硬件协同」三点；分类各举一例。'
      }
    ],
    2: [
      {
        id: 's02', ch: 'e2', type: 'short', source: 'self',
        from: '自编 · 第 2 章要点',
        stem: '写出 STM32L431 片内 Flash 与 RAM 的地址范围及各自存放什么。',
        points: [
          'Flash：0x0800_0000–0x0803_FFFF，256KB，存中断向量表、程序代码与常数，掉电不丢。',
          'RAM（SRAM）：0x2000_0000–0x2000_FFFF，64KB，存全局变量、静态变量与堆栈，掉电丢失。',
          '程序放 Flash、运行时变量放 RAM，这是「程序与数据分存」的具体体现。'
        ],
        analysis: '地址与容量都要写；说明「掉电是否丢失」是加分点。'
      },
      {
        id: 's03', ch: 'e2', type: 'short', source: 'self',
        from: '自编 · 第 2 章要点',
        stem: '什么是硬件最小系统？什么是软件最小系统？',
        points: [
          '硬件最小系统：能让 MCU 正常跑起来的最少外围——电源、时钟（晶振）、复位电路、调试/下载接口。',
          '软件最小系统：启动代码（启动文件＋链接文件）＋BIOS（时钟与底层驱动）＋User 程序三部分。',
          'GEC 把最小系统与共性电路封装成可重用硬件实体；软件分 BIOS 与 User，BIOS 先运行再转 User。'
        ],
        analysis: '「最小」= 能跑起来所必需，不多不少。'
      }
    ]
  };

  (b.chapters || []).forEach(function (ch) {
    var extra = add[+ch.no];
    if (!extra) return;
    var have = {};
    (ch.questions || []).forEach(function (q) { have[q.id] = 1; });
    extra.forEach(function (q) { if (!have[q.id]) (ch.questions = ch.questions || []).push(q); });
  });
})();
