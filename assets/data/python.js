/* Python程序设计 · 科目与「代码练习台」题库
   开卷考试科目：以「查得到 + 写得出」为主，练习台按「跟着打」设计。 */

window.PYTHON_BOOK = {
  
  textbook: 'Python自动化运维快速入门（第2版）',id: 'python',
  source: '《Python自动化运维快速入门（第2版）》第 1、2 章 + 学习通资料（课件、作业、期中测试）',
  exam: '开卷：范围是教材第 1、2 章。选择题、填空题、判断题、简答题都会考，另有编程题（读代码、写小段程序、查语法）。',
  title: 'Python程序设计',
  code: 'B0905xxx',
  term: '2026 秋',
  desc: '开卷考试 · 重点是读代码、写小段程序、查语法。先跟练，再自由写。',
  lab: true,
  chapters: [],
  notes: [],
  notice: '先把「代码知识」读熟，再做第 1、2 章的程序设计题；第 3、4 章标了「拓展」，时间紧可以先跳过。'
};

window.SUBJECTS = window.SUBJECTS || [];
window.SUBJECTS.push(window.PYTHON_BOOK);

window.PY_LAB = {
  exercises: [
    {
      id: 'p01',
      title: '第一个程序：print 输出',
      level: '入门 · 输出',
      goal: '用 print 输出三行文字：Hello、Python、我在学自动化运维。',
      hints: [
        '输出用 print(...)，文字要放在一对引号里。',
        'print("Hello") —— 引号用英文半角，别用中文引号。',
        '三行分别是：print("Hello") / print("Python") / print("我在学自动化运维")'
      ],
      lines: [
        { code: 'print("Hello")', note: 'print 是「输出到屏幕」的函数，括号里写要显示的内容；文字必须加引号，不加引号 Python 会当成变量名。' },
        { code: 'print("Python")', note: '每调用一次 print，就输出一行并自动换行，所以不需要自己写换行符。' },
        { code: 'print("我在学自动化运维")', note: '引号里可以是中文；中文标点也可以，但引号本身必须是英文半角 " 或 \'。' }
      ],
      expect: ['Hello', 'Python', '我在学自动化运维']
    },
    {
      id: 'p02',
      title: '变量与四则运算',
      level: '入门 · 变量',
      goal: '给 a 赋值 3、b 赋值 4，输出 a+b 和 a*b。',
      hints: [
        '赋值用等号：a = 3，等号左边是名字，右边是值。',
        'Python 里乘号是 *（星号），不是 ×。',
        '四行：a = 3 / b = 4 / print(a + b) / print(a * b)'
      ],
      lines: [
        { code: 'a = 3', note: '= 不是「等于」，是「把右边的值放进左边的名字里」；这一步叫赋值。' },
        { code: 'b = 4', note: '变量不需要提前声明类型，赋什么值就是什么类型，这里两个都是整数 int。' },
        { code: 'print(a + b)', note: '变量可以直接参与运算：3+4=7，print 会输出 7（数字，不带引号）。' },
        { code: 'print(a * b)', note: '* 是乘法；同理 / 是除法、** 是乘方、% 是求余数。' }
      ],
      expect: ['7', '12']
    },
    {
      id: 'p03',
      title: '字符串常用方法',
      level: '入门 · 字符串',
      goal: 's = "Hello Python"，输出它的全大写、把 Hello 换成 Hi、以及它的长度。',
      hints: [
        '字符串方法用点号调用：s.upper()、s.replace(旧, 新)。',
        '长度用 len(s)，注意是函数形式，不是 s.len()。',
        'print(s.upper()) / print(s.replace("Hello", "Hi")) / print(len(s))'
      ],
      lines: [
        { code: 's = "Hello Python"', note: '字符串用引号包起来；变量名 s 指向这段文字。' },
        { code: 'print(s.upper())', note: '.upper() 返回全大写的新字符串，原字符串 s 不变（字符串不可变）。' },
        { code: 'print(s.replace("Hello", "Hi"))', note: '.replace(旧, 新) 返回替换后的新字符串，同样不改原串。' },
        { code: 'print(len(s))', note: 'len() 是内置函数，返回字符个数；空格也算一个字符，所以是 12。' }
      ],
      expect: ['HELLO PYTHON', 'Hi Python', '12']
    },
    {
      id: 'p04',
      title: 'if 判断（含缩进）',
      level: '进阶 · 分支',
      goal: 'score = 85，若 score >= 60 输出「及格」，否则输出「不及格」。',
      hints: [
        'if 后面要写条件 + 英文冒号，下一行必须缩进 4 个空格。',
        'else 后面也要冒号，它没有条件。',
        'if score >= 60: / print("及格") / else: / print("不及格")'
      ],
      lines: [
        { code: 'score = 85', note: '先有数据再判断；这里 score 是整数。' },
        { code: 'if score >= 60:', note: 'if 行以冒号结尾；>= 是「大于等于」，注意别写成 =>。' },
        { code: '    print("及格")', note: '缩进的这行属于 if 的代码块。Python 靠缩进划分代码块，不用大括号。' },
        { code: 'else:', note: 'else 与 if 对齐（同一缩进层级），表示「以上条件都不成立时」。' },
        { code: '    print("不及格")', note: '这个分支这次不会执行，因为 85>=60 成立；但代码必须写全。' }
      ],
      expect: ['及格']
    },
    {
      id: 'p05',
      title: 'for 循环',
      level: '进阶 · 循环',
      goal: '用 for 循环输出 1、4、9（1 到 3 的平方）。',
      hints: [
        'range(1, 4) 产生 1、2、3（不含 4）。',
        '循环体要缩进。',
        'for i in range(1, 4): / print(i * i)'
      ],
      lines: [
        { code: 'for i in range(1, 4):', note: 'range(起, 止) 是「左闭右开」：1、2、3，不含 4；这是最容易错的地方。' },
        { code: '    print(i * i)', note: 'i 依次取 1、2、3，i*i 就是平方；print 每次输出一行。' }
      ],
      expect: ['1', '4', '9']
    },
    {
      id: 'p06',
      title: 'while 累加',
      level: '进阶 · 循环',
      goal: '用 while 求 1+2+3+4+5 的和并输出。',
      hints: [
        '需要一个累加变量 total 和一个计数器 n。',
        '每次循环：total += n，然后 n += 1，否则会死循环。',
        'total = 0 / n = 1 / while n <= 5: / total = total + n / n = n + 1 / print(total)'
      ],
      lines: [
        { code: 'total = 0', note: '累加前必须先把结果清零，否则会拿上一个值继续加。' },
        { code: 'n = 1', note: '计数器从 1 开始。' },
        { code: 'while n <= 5:', note: 'while 的条件每一轮都会重新判断，为 True 才继续。' },
        { code: '    total = total + n', note: '把当前 n 加到总和里；也可以写成 total += n。' },
        { code: '    n = n + 1', note: '别忘了让 n 增长，否则 n 永远是 1，条件永远成立 → 死循环。' },
        { code: 'print(total)', note: '循环结束后才执行；注意这行不缩进，表示不在循环里。' }
      ],
      expect: ['15']
    },
    {
      id: 'p07',
      title: '列表与遍历',
      level: '进阶 · 列表',
      goal: 'fruits = ["apple", "banana", "cherry"]，逐个输出，最后输出个数。',
      hints: [
        '列表用方括号，元素之间用逗号。',
        'for f in fruits: 直接遍历元素本身。',
        'print(f) / print(len(fruits))'
      ],
      lines: [
        { code: 'fruits = ["apple", "banana", "cherry"]', note: '列表用 [] 包起来，元素可以是字符串、数字、甚至别的列表。' },
        { code: 'for f in fruits:', note: '直接遍历列表里的元素，f 依次是每个水果名。' },
        { code: '    print(f)', note: '循环体缩进；每轮输出一个元素。' },
        { code: 'print(len(fruits))', note: 'len(列表) 得到元素个数；这行不缩进，循环结束后才执行。' }
      ],
      expect: ['apple', 'banana', 'cherry', '3']
    },
    {
      id: 'p08',
      title: '字典取值与遍历',
      level: '进阶 · 字典',
      goal: 'info = {"name": "王尚瑞", "course": "Python"}，输出 name 的值，再遍历输出所有键值。',
      hints: [
        '字典用 {键: 值, ...} 表示，取用 info["键"]。',
        '遍历字典用 for k in info:，k 是键。',
        'print(info["name"]) / for k in info: / print(k, info[k])'
      ],
      lines: [
        { code: 'info = {"name": "王尚瑞", "course": "Python"}', note: '字典是「键: 值」的集合，适合存有名字的数据；键必须是不可变类型（字符串常用来当键）。' },
        { code: 'print(info["name"])', note: '用方括号 + 键取值；键名要加引号，写成 info[name] 会被当成变量。' },
        { code: 'for k in info:', note: '遍历字典默认拿到的是「键」，不是值。' },
        { code: '    print(k, info[k])', note: 'print 里逗号会输出空格分隔的多个值：先键再值。' }
      ],
      expect: ['王尚瑞', 'name 王尚瑞', 'course Python']
    },
    {
      id: 'p09',
      title: '函数定义与调用',
      level: '进阶 · 函数',
      goal: '定义 add(a, b) 返回 a+b，调用两次分别输出 5 和 30。',
      hints: [
        '定义函数用 def 名字(参数):，函数体缩进。',
        'return 把结果交回给调用处，没有 return 会得到 None。',
        'def add(a, b): / return a + b / print(add(2, 3)) / print(add(10, 20))'
      ],
      lines: [
        { code: 'def add(a, b):', note: 'def 定义函数；a、b 是形参，调用时按位置对号入座。' },
        { code: '    return a + b', note: 'return 结束函数并交回结果；缩进表示这行属于函数体。' },
        { code: 'print(add(2, 3))', note: '调用函数：2→a、3→b，得到 5 后交给 print 输出。' },
        { code: 'print(add(10, 20))', note: '同一个人函数可以反复用不同参数调用，这就是「复用」。' }
      ],
      expect: ['5', '30']
    }
  ]
};

/* ---------- 程序设计题（自己写，不跟打） ---------- */
window.PY_LAB.programs = [
  {
    id: 'pg1',
    ch: 2,
    level: '程序题',
    title: '统计日志里各级别的条数',
    goal: '给定日志列表 lines，统计 INFO / WARNING / ERROR 各出现多少次，按 "INFO:3 WARNING:1 ERROR:2" 的格式输出（级别顺序固定）。',
    starter: 'lines = [\n    "INFO start",\n    "WARNING disk 90%",\n    "INFO ok",\n    "ERROR disk full",\n    "WARNING mem 80%",\n    "ERROR io fail",\n    "INFO done"\n]\n\n# 提示：用一个字典计数，key 是级别\ncount = {}\n\n# 在这里写循环\n\n# 按固定顺序输出\nprint("INFO:%d WARNING:%d ERROR:%d" % (count.get("INFO", 0), count.get("WARNING", 0), count.get("ERROR", 0)))\n',
    expect: ['INFO:3 WARNING:2 ERROR:2'],
    hints: [
      '每行用 split() 取第一个词，就是日志级别。',
      '字典取值用 count.get(级别, 0) 先累加：count[k] = count.get(k, 0) + 1。',
      '最后用 % 格式化或 f-string 拼成一行输出。'
    ],
    solution: 'lines = [\n    "INFO start", "WARNING disk 90%", "INFO ok",\n    "ERROR disk full", "WARNING mem 80%", "ERROR io fail", "INFO done"\n]\n\ncount = {}\nfor line in lines:\n    level = line.split()[0]\n    count[level] = count.get(level, 0) + 1\n\nprint("INFO:%d WARNING:%d ERROR:%d" % (count.get("INFO", 0), count.get("WARNING", 0), count.get("ERROR", 0)))\n'
  },
  {
    id: 'pg2',
    ch: 3,
    level: '程序题',
    title: '找出占用率最高的磁盘分区',
    goal: '给定分区使用率列表 disks（每组是 "分区名, 百分比" 的字符串），找出百分比最高的分区，输出 "sda2 91.5%"（百分比保留一位小数）。',
    starter: 'disks = ["sda1, 62.5", "sda2, 91.47", "sdb1, 40.0"]\n\n# 提示：解析出 (名字, 百分比) 后比较\nbest_name = ""\nbest_pct = -1\n\n# 在这里写循环\n\nprint("%s %.1f%%" % (best_name, best_pct))\n',
    expect: ['sda2 91.5%'],
    hints: [
      '用 item.split(", ") 拆成名字和数字两段。',
      '字符串要转成浮点数才能比较大小：float(part)。',
      '输出用 "%.1f%%" 控制一位小数和一个百分号。'
    ],
    solution: 'disks = ["sda1, 62.5", "sda2, 91.47", "sdb1, 40.0"]\n\nbest_name = ""\nbest_pct = -1.0\nfor item in disks:\n    name, pct = item.split(", ")\n    value = float(pct)\n    if value > best_pct:\n        best_pct = value\n        best_name = name\n\nprint("%s %.1f%%" % (best_name, best_pct))\n'
  },
  {
    id: 'pg3',
    ch: 3,
    level: '程序题',
    title: '写一个监控报告函数',
    goal: '写函数 build_report(cpu, mem, disk)，返回形如 "CPU:90% MEM:72% DISK:55%" 的字符串；再调用它打印一行结果（cpu=90, mem=72, disk=55）。',
    starter: 'def build_report(cpu, mem, disk):\n    # 返回一行字符串，格式见题面\n    return ""\n\nprint(build_report(90, 72, 55))\n',
    expect: ['CPU:90% MEM:72% DISK:55%'],
    hints: [
      '函数里用 f-string 拼：f"CPU:{cpu}% MEM:{mem}% DISK:{disk}%"。',
      'return 放在函数最后，print 放在函数外面。',
      '注意百分号紧跟在数值后面，中间不要空格。'
    ],
    solution: 'def build_report(cpu, mem, disk):\n    return f"CPU:{cpu}% MEM:{mem}% DISK:{disk}%"\n\nprint(build_report(90, 72, 55))\n'
  },
  {
    id: 'pg4',
    ch: 3,
    level: '程序题',
    title: '安全转整数（异常处理）',
    goal: '写函数 safe_int(s)：能转成整数就返回整数，转不了返回 0。对 ["12", "abc", " 7 ", "3.9"] 逐个调用并输出结果，每行一个。',
    starter: 'def safe_int(s):\n    # 用 try/except 实现\n    return 0\n\nfor s in ["12", "abc", " 7 ", "3.9"]:\n    print(safe_int(s))\n',
    expect: ['12', '0', '7', '0'],
    hints: [
      'try: return int(s) ，except ValueError: return 0。',
      'int(" 7 ") 会自动去掉两边空格，能转成功。',
      'int("3.9") 会报 ValueError，所以结果是 0。'
    ],
    solution: 'def safe_int(s):\n    try:\n        return int(s)\n    except ValueError:\n        return 0\n\nfor s in ["12", "abc", " 7 ", "3.9"]:\n    print(safe_int(s))\n'
  }
];
