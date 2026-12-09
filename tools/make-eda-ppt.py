import json
import pathlib

OUT = pathlib.Path(r"F:\ChatGPT\期末复习网站\assets\data\bank\eda-ppt.json")

ITEMS = [
    {
        "id": "p001", "src": "课件 第5章 · 例1", "srcKind": "ppt", "type": "calc",
        "stem": "单相桥式整流电路，交流电网电压 220V，负载电阻 RL=50Ω，负载电压 Uo=100V。求变压器的变比和容量，并选择二极管。",
        "options": [], "answer": None,
        "analysis": "变压器副边电压有效值 U2=Uo/0.9=111V；桥式整流每只二极管电流平均值 Io/2=1A，最高反向电压 √2U2=157V；变压器副边电流 I2=1.11Io=2.2A；考虑绕组与二极管压降，副边电压取 1.1×111≈122V，容量 S=UI=122×2.2≈208VA；可选用 2CZ11C（最大整流电流 1A、反向峰值电压 300V）。原题电路图见课件第5章。",
    },
    {
        "id": "p002", "src": "课件 第5章 · 例2", "srcKind": "ppt", "type": "short",
        "stem": "桥式整流电路中，若二极管 D2 或 D4 断开，负载电压波形如何？若 D2/D4 接反，或击穿短路，后果如何？",
        "options": [], "answer": None,
        "analysis": "D2 或 D4 断开后电路变成单相半波整流：正半周 D1、D3 导通，uo=u；负半周 D1、D3 截止，uo=0。接反会使该半周电源短路、烧坏二极管；击穿短路则另半周同样形成短路，整流桥失效并可能烧毁。",
    },
    {
        "id": "p003", "src": "课件 第5章 · 例3", "srcKind": "ppt", "type": "calc",
        "stem": "单相桥式整流滤波电路，交流电源频率 f=50Hz，负载电阻 RL=200Ω，要求直流输出电压 Uo=30V。选择整流二极管和滤波电容器。",
        "options": [], "answer": None,
        "analysis": "变压器副边电压 U2≈Uo/1.2=25V；流过二极管电流平均 Io/2，二极管最高反向电压 √2U2≈35V，可选 2CZ52B（IOM=100mA、URWM=50V）；滤波电容按 RLC≥(3~5)T/2，T=0.02s，可得 C≈250μF，耐压取 50V 的极性电容。",
    },
    {
        "id": "p004", "src": "课件 第4章 · 例1", "srcKind": "ppt", "type": "calc",
        "stem": "已知放大电路开环放大倍数 |A|=300，反馈系数 |F|=0.01，求闭环放大倍数 Af，以及放大倍数稳定性提高的倍数。",
        "options": [], "answer": None,
        "analysis": "反馈深度 1+AF=1+300×0.01=4；Af=A/(1+AF)=300/4=75；稳定性提高到原来的 1+AF=4 倍（放大倍数下降到 1/4）。",
    },
    {
        "id": "p005", "src": "课件 第4章 · 例2", "srcKind": "ppt", "type": "calc",
        "stem": "同相比例运算电路，R1=10kΩ，RF=300kΩ，开环电压放大倍数 Auo=10^4。求闭环电压放大倍数 Auf；并用深度负反馈近似验证。",
        "options": [], "answer": None,
        "analysis": "反馈系数 F=R1/(R1+RF)=10/310；闭环增益 Auf=Auo/(1+AuoF)≈1/F=1+RF/R1=31。因 AuoF≫1 属深度负反馈，闭环增益几乎只由电阻比决定。",
    },
    {
        "id": "p006", "src": "课件 第4章 · 例3", "srcKind": "ppt", "type": "judge",
        "stem": "判别反馈类型：反馈直接取自运算放大器输出端 → 电压反馈；输入信号与反馈信号分别加在反相、同相输入端 → 串联反馈；两者极性相同 → 负反馈。",
        "options": [{"key": "A", "text": "对"}, {"key": "B", "text": "错"}], "answer": "T",
        "analysis": "这就是课件给出的判别口诀：从输出端引出为电压反馈，分别加在两个输入端为串联反馈，极性相同为负反馈。",
    },
    {
        "id": "p007", "src": "课件 第8章 · 例1", "srcKind": "ppt", "type": "judge",
        "stem": "可控 RS 触发器在 CP 高电平时，状态由 R、S 的取值决定；R=S=1 时状态不定。",
        "options": [{"key": "A", "text": "对"}, {"key": "B", "text": "错"}], "answer": "T",
        "analysis": "可控 RS 在 CP 高电平期间才接受输入；R=S=1 违反约束条件，输出不确定，这也是引入 JK 触发器的原因。",
    },
    {
        "id": "p008", "src": "课件 第8章 · 例2", "srcKind": "ppt", "type": "judge",
        "stem": "下降沿触发的 JK 触发器，其输出状态由 CP 下降沿到来前瞬间的 J、K 状态决定。",
        "options": [{"key": "A", "text": "对"}, {"key": "B", "text": "错"}], "answer": "T",
        "analysis": "边沿触发的含义就是只在时钟边沿时刻采样输入：J=0、K=0 保持，J=1、K=0 置 1，J=0、K=1 置 0，J=K=1 翻转。",
    },
    {
        "id": "p009", "src": "课件 第8章 · 例3", "srcKind": "ppt", "type": "calc",
        "stem": "用一片 74LS290（异步清零）构成六进制计数器，写出清零条件并说明原理。",
        "options": [], "answer": None,
        "analysis": "反馈置 0 法：当状态 0110（即 6）出现时，令 RD=QC·QB=1，计数器立即清零，0110 只瞬时存在，计数序列 0000→0101 共六个状态，即六进制。",
    },
    {
        "id": "p010", "src": "课件 第8章 · 例4", "srcKind": "ppt", "type": "calc",
        "stem": "用两片 74LS290 构成二十四进制计数器，说明个位、十位如何级联以及清零信号如何取。",
        "options": [], "answer": None,
        "analysis": "两片十进制计数器级联成 100 进制（十位、个位）；当计入 24 即十位 0010、个位 0100 时取 RD=2Q1·1Q2 置零，使计数在 00~23 之间循环，得到二十四进制。",
    },
    {
        "id": "p011", "src": "课件 第1章 · 例1", "srcKind": "ppt", "type": "judge",
        "stem": "二极管两端加正向电压时，正向压降几乎不随电流变化（硅管约 0.7V），因此可近似看作恒压源。",
        "options": [{"key": "A", "text": "对"}, {"key": "B", "text": "错"}], "answer": "T",
        "analysis": "硅管导通后压降变化很小，工程上常按 0.7V 恒压处理，这也是二极管限幅、稳压等应用的基础。",
    },
    {
        "id": "p012", "src": "课件 第7章 · 例1", "srcKind": "ppt", "type": "calc",
        "stem": "用与非门实现三人表决器（三人中有两人及以上同意则输出 1），写出最简逻辑表达式。",
        "options": [], "answer": None,
        "analysis": "设三人为 A、B、C，真值表读出最小项 ABC'、AB'C、A'BC、ABC，化简得 Y=AB+AC+BC；把与或式两次取反即得与非-与非形式 Y=((AB)'(AC)'(BC)')'。",
    },
]

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(ITEMS, ensure_ascii=False, indent=2), encoding="utf-8")
print("写入", OUT, len(ITEMS), "题")
