/* Python程序设计 · 题库（来源：学习通课堂作业，逐题转写）
   来源标记写在 from 字段；answers 为原题正确答案，analysis 为解析。 */
window.PY_QUESTIONS = [
  {
    id: 'py01',
    ch: 1,
    type: 'single',
    stem: '下面哪个是 Python 正确的整数二进制写法？',
    options: [
      { key: 'A', text: '`1010B`' },
      { key: 'B', text: '`0b1010`' },
      { key: 'C', text: '`01010`' },
      { key: 'D', text: '`0x1010`' }
    ],
    answer: ['B'],
    analysis: '二进制前缀是 0b（或 0B）；0x 是十六进制、0o 是八进制，前缀后的 1010 才是数字部分。',
    from: '作业1 · 第 1 题'
  },
  {
    id: 'py02',
    ch: 1,
    type: 'single',
    stem: '表达式 `7//2` 的运行结果是？',
    options: [
      { key: 'A', text: '3.5' },
      { key: 'B', text: '3' },
      { key: 'C', text: '1' },
      { key: 'D', text: '4' }
    ],
    answer: ['B'],
    analysis: '`//` 是整除（向下取整），7//2 = 3；`/` 才是真除法，7/2 得 3.5。',
    from: '作业1 · 第 2 题'
  },
  {
    id: 'py03',
    ch: 1,
    type: 'single',
    stem: '选出下面正确的 Python 变量名。',
    options: [
      { key: 'A', text: '`2name`' },
      { key: 'B', text: '`my-name`' },
      { key: 'C', text: '`student_age`' },
      { key: 'D', text: '`print`' }
    ],
    answer: ['C'],
    analysis: '变量名不能以数字开头、不能含 `-`、不能用关键字/内置函数名；下划线合法，所以 `student_age` 正确。',
    from: '作业1 · 第 3 题'
  },
  {
    id: 'py04',
    ch: 2,
    type: 'single',
    stem: 'Python 字符串属于不可变类型，下面描述正确的是？',
    options: [
      { key: 'A', text: '可以通过 `s[0]=\'A\'` 修改字符串第一个字符' },
      { key: 'B', text: '不能直接修改字符串里面单个字符' },
      { key: 'C', text: '字符串的值永远不能改变' },
      { key: 'D', text: '字符串和列表一样是可变类型' }
    ],
    answer: ['B'],
    analysis: '字符串不可变：`s[0]=\'A\'` 会报 TypeError。但变量可以重新赋值指向新字符串，所以说「值永远不能改变」也不对。',
    from: '作业1 · 第 4 题'
  },
  {
    id: 'py05',
    ch: 2,
    type: 'single',
    stem: '`s = "python"`，`s[-1]` 取到的字符是？',
    options: [
      { key: 'A', text: 'p' },
      { key: 'B', text: 'o' },
      { key: 'C', text: 'n' },
      { key: 'D', text: 'T' }
    ],
    answer: ['C'],
    analysis: '负下标从右往左数：-1 是最后一个字符 n，-2 是 o。',
    from: '作业1 · 第 5 题'
  },
  {
    id: 'py06',
    ch: 2,
    type: 'single',
    stem: '`s = "ABCDE"`，切片 `s[1:3]` 结果是？',
    options: [
      { key: 'A', text: '"ABC"' },
      { key: 'B', text: '"BC"' },
      { key: 'C', text: '"BCD"' },
      { key: 'D', text: '"AB"' }
    ],
    answer: ['B'],
    analysis: '切片「左闭右开」：从下标 1 取到下标 3 之前，即 B、C。',
    from: '作业1 · 第 6 题'
  },
  {
    id: 'py07',
    ch: 2,
    type: 'single',
    stem: '`s = "ababa"`，执行 `s.replace("a", "X", 2)` 的输出结果是？',
    options: [
      { key: 'A', text: 'XbXbX' },
      { key: 'B', text: 'XbXba' },
      { key: 'C', text: 'ababa' },
      { key: 'D', text: 'Xbaba' }
    ],
    answer: ['B'],
    analysis: '第三个参数 2 表示「最多替换 2 次」，从前往后替换：ababa → XbXba。',
    from: '作业1 · 第 7 题'
  },
  {
    id: 'py08',
    ch: 1,
    type: 'single',
    stem: '想要把整数 15 转为十六进制字符串，使用哪个函数？',
    options: [
      { key: 'A', text: '`bin(15)`' },
      { key: 'B', text: '`oct(15)`' },
      { key: 'C', text: '`hex(15)`' },
      { key: 'D', text: '`int(15)`' }
    ],
    answer: ['C'],
    analysis: '`hex()` 得 0xf、`oct()` 得 0o17、`bin()` 得 0b1111；`int(15)` 还是整数 15。',
    from: '作业1 · 第 8 题'
  },
  {
    id: 'py09',
    ch: 1,
    type: 'single',
    stem: '`print("a\\tb")` 里的 `\\t` 转义字符作用是？',
    options: [
      { key: 'A', text: '换行' },
      { key: 'B', text: '制表位（横向制表）' },
      { key: 'C', text: '输出反斜杠' },
      { key: 'D', text: '输出单引号' }
    ],
    answer: ['B'],
    analysis: '`\\n` 换行、`\\t` 横向制表、`\\\\` 输出一个反斜杠、`\\\'` 输出单引号。',
    from: '作业1 · 第 9 题'
  },
  {
    id: 'py10',
    ch: 1,
    type: 'single',
    stem: 'f-string 格式化写法，以下正确的是？',
    options: [
      { key: 'A', text: '`print("名字是 {name}")`' },
      { key: 'B', text: '`print(f"名字是 {name}")`' },
      { key: 'C', text: '`print(f"名字是 name")`' },
      { key: 'D', text: '`print(f\' 名字是 name\')`' }
    ],
    answer: ['B'],
    analysis: 'f-string 要在引号前加 `f`，变量要放进花括号 `{name}`；C、D 少了花括号，A 少了 f 前缀。',
    from: '作业1 · 第 10 题'
  },
  {
    id: 'py11',
    ch: 1,
    type: 'judge',
    stem: '`/` 除法运算，结果一定是浮点数。',
    options: [
      { key: 'A', text: '对' },
      { key: 'B', text: '错' }
    ],
    answer: ['A'],
    analysis: 'Python 3 的 `/` 永远返回 float，`4/2` 得 2.0；要整数结果得用 `//`。',
    from: '作业1 · 第 11 题'
  },
  {
    id: 'py12',
    ch: 1,
    type: 'judge',
    stem: 'Python 中 `0o12` 是八进制数字。',
    options: [
      { key: 'A', text: '对' },
      { key: 'B', text: '错' }
    ],
    answer: ['A'],
    analysis: '前缀 `0o`（小写 o）表示八进制，`0o12` 等于十进制 10；`0b` 二进制、`0x` 十六进制。',
    from: '作业1 · 第 12 题'
  },
  {
    id: 'py13',
    ch: 2,
    type: 'judge',
    stem: '字符串切片 `s[start:end]`，包含 end 下标对应的字符。',
    options: [
      { key: 'A', text: '对' },
      { key: 'B', text: '错' }
    ],
    answer: ['B'],
    analysis: '切片左闭右开，不含 end；`"ABCDE"[1:3]` 得 "BC"。',
    from: '作业1 · 第 13 题'
  },
  {
    id: 'py14',
    ch: 2,
    type: 'judge',
    stem: '`s.replace()` 会直接修改原字符串 `s` 的内容。',
    options: [
      { key: 'A', text: '对' },
      { key: 'B', text: '错' }
    ],
    answer: ['B'],
    analysis: '字符串不可变，`replace` 返回新字符串，必须写成 `s = s.replace(...)` 才会“变”。',
    from: '作业1 · 第 14 题'
  },
  {
    id: 'py15',
    ch: 1,
    type: 'judge',
    stem: '`float(False)` 运行结果是 `0.0`。',
    options: [
      { key: 'A', text: '对' },
      { key: 'B', text: '错' }
    ],
    answer: ['A'],
    analysis: '布尔值参与数值转换时 True 当 1、False 当 0，所以 `float(False)` 是 0.0。',
    from: '作业1 · 第 15 题'
  },
  {
    id: 'py16',
    ch: 2,
    type: 'judge',
    stem: 'r 字符串 `r"a\\nb"` 里面的 `\\n` 不会执行换行。',
    options: [
      { key: 'A', text: '对' },
      { key: 'B', text: '错' }
    ],
    answer: ['A'],
    analysis: '前缀 `r` 表示原始字符串，反斜杠不转义，`\\n` 就是两个字符反斜杠 + n。',
    from: '作业1 · 第 16 题'
  }
];
