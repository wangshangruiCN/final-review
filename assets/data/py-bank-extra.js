/* Python程序设计 · 补充题库（自编）
   依据：2026 秋课程章节里的 3.1 python语法、3.2 字符串内建函数、3.3 字典常用函数、
   4.1 运维基础知识、4.2 相关代码、5.1 知识点运用；教材《Python自动化运维快速入门》第2版。
   每题带 from 标注来源，答案与解析按教材与课件整理。 */
window.PY_QUESTIONS_EXTRA = [
  /* ===== 第 1 章 ===== */
  {
    id: 'px1-01', ch: 1, type: 'single',
    stem: '下列变量名中，合法的是（　）。',
    options: [
      { key: 'A', text: '2num' },
      { key: 'B', text: 'num_2' },
      { key: 'C', text: 'num-2' },
      { key: 'D', text: 'for' }
    ],
    answer: ['B'],
    analysis: '标识符只能由字母、数字、下划线组成，且不能以数字开头；num-2 里有减号，for 是关键字。',
    from: '自编 · 3.1 课件 第 13 页（变量命名）'
  },
  {
    id: 'px1-02', ch: 1, type: 'single',
    stem: '表达式 7 // 2 与 7 % 2 的结果分别是（　）。',
    options: [
      { key: 'A', text: '3.5 和 1' },
      { key: 'B', text: '3 和 1' },
      { key: 'C', text: '3 和 3' },
      { key: 'D', text: '4 和 1' }
    ],
    answer: ['B'],
    analysis: '// 是整除（向下取整），7//2=3；% 取余，7%2=1。单斜杠 / 才是浮点除法。',
    from: '自编 · 3.1 课件 第 18 页（运算符）'
  },
  {
    id: 'px1-03', ch: 1, type: 'single',
    stem: 'print("a", "b", sep="-") 的输出是（　）。',
    options: [
      { key: 'A', text: 'a b' },
      { key: 'B', text: 'ab' },
      { key: 'C', text: 'a-b' },
      { key: 'D', text: 'a\nb' }
    ],
    answer: ['C'],
    analysis: 'sep 指定多个参数之间的分隔符，默认是一个空格；改成 "-" 就是 a-b。',
    from: '自编 · 3.1 课件 第 25 页（print 输出）'
  },
  {
    id: 'px1-04', ch: 1, type: 'single',
    stem: '下列属于不可变类型的是（　）。',
    options: [
      { key: 'A', text: '列表 list' },
      { key: 'B', text: '字典 dict' },
      { key: 'C', text: '元组 tuple' },
      { key: 'D', text: '集合 set' }
    ],
    answer: ['C'],
    analysis: '数字、字符串、布尔、元组不可变；列表、字典、集合可变。',
    from: '自编 · 3.1 课件 第 20 页（数据类型）'
  },
  {
    id: 'px1-05', ch: 1, type: 'judge',
    stem: 'Python 里 int("3.5") 能得到整数 3。',
    options: [{ key: 'A', text: '对' }, { key: 'B', text: '错' }],
    answer: ['B'],
    analysis: 'int("3.5") 会抛 ValueError，因为字符串本身不是整数写法；要先用 float("3.5") 再 int()。',
    from: '自编 · 3.1 课件 第 19 页（类型转换）'
  },
  {
    id: 'px1-06', ch: 1, type: 'judge',
    stem: '字符串前加 r（如 r"a\\nb"）后，反斜杠不再被当作转义符。',
    options: [{ key: 'A', text: '对' }, { key: 'B', text: '错' }],
    answer: ['A'],
    analysis: 'r 前缀是原始字符串，反斜杠按原样保留，常用于写路径和正则。',
    from: '自编 · 3.1 课件 第 22 页（字符串）'
  },
  {
    id: 'px1-07', ch: 1, type: 'fill',
    stem: '要把 0.5 显示成保留两位小数的百分数 50.00%，用旧式格式化应写成 `format="%.____f%%"`。',
    blanks: ['2'],
    analysis: '%.2f 表示保留两位小数，%% 输出一个百分号本身。',
    from: '自编 · 3.1 课件 第 24 页（格式化输出）'
  },
  {
    id: 'px1-08', ch: 1, type: 'fill',
    stem: '查看 Python 版本、并在命令行确认解释器可用的命令是 `python ____`。',
    blanks: ['--version', '-V'],
    analysis: 'python --version 或 python -V 都可以；装好解释器后先验证这一步。',
    from: '自编 · 2.2 安装教程 第 2 页'
  },
  {
    id: 'px1-09', ch: 1, type: 'short',
    stem: '自动化运维相比手工运维，主要解决了哪几个问题？至少写三点。',
    points: [
      '重复操作交给脚本：一次编写、批量执行，省掉逐台登录。',
      '降低人为失误：命令与参数固化在脚本里，不会手抖打错。',
      '经验可沉淀：排障步骤写成脚本/工具，团队复用，不依赖个人记忆。',
      '响应更快：监控+告警+自愈可以做到分钟级甚至秒级。'
    ],
    analysis: '答题抓「效率、准确、可复用、响应速度」四条中的三条即可。',
    from: '自编 · 1.2 教案 第 1 次课（自动化运维定义/痛点）'
  },

  /* ===== 第 2 章 ===== */
  {
    id: 'px2-01', ch: 2, type: 'single',
    stem: 's = "a,b,c"，s.split(",") 的结果是（　）。',
    options: [
      { key: 'A', text: '字符串 "abc"' },
      { key: 'B', text: '列表 ["a", "b", "c"]' },
      { key: 'C', text: '元组 ("a", "b", "c")' },
      { key: 'D', text: '报错' }
    ],
    answer: ['B'],
    analysis: 'split 返回列表；不传分隔符时按任意空白切分。',
    from: '自编 · 3.2 字符串内建函数'
  },
  {
    id: 'px2-02', ch: 2, type: 'single',
    stem: '去掉字符串两端空格与换行，应使用（　）。',
    options: [
      { key: 'A', text: 's.trim()' },
      { key: 'B', text: 's.strip()' },
      { key: 'C', text: 's.replace(" ")' },
      { key: 'D', text: 's.split()' }
    ],
    answer: ['B'],
    analysis: 'strip() 去两端空白；Python 没有 trim()。replace 只能替换指定字符。',
    from: '自编 · 3.2 字符串内建函数'
  },
  {
    id: 'px2-03', ch: 2, type: 'single',
    stem: 'd = {"a": 1}，执行 d.get("b", 0) 的结果是（　）。',
    options: [
      { key: 'A', text: '报 KeyError' },
      { key: 'B', text: 'None' },
      { key: 'C', text: '0' },
      { key: 'D', text: '1' }
    ],
    answer: ['C'],
    analysis: 'get(key, 默认值) 在键不存在时返回默认值，不抛异常。',
    from: '自编 · 3.3 字典常用函数'
  },
  {
    id: 'px2-04', ch: 2, type: 'single',
    stem: '[x * 2 for x in range(3)] 的结果是（　）。',
    options: [
      { key: 'A', text: '[0, 2, 4]' },
      { key: 'B', text: '[0, 1, 2]' },
      { key: 'C', text: '[2, 4, 6]' },
      { key: 'D', text: '[0, 2, 4, 6]' }
    ],
    answer: ['A'],
    analysis: 'range(3) 是 0、1、2，各乘 2 得 0、2、4。',
    from: '自编 · 3.1 课件（推导式）'
  },
  {
    id: 'px2-05', ch: 2, type: 'judge',
    stem: 'while 循环里忘了让循环变量变化，程序会变成死循环。',
    options: [{ key: 'A', text: '对' }, { key: 'B', text: '错' }],
    answer: ['A'],
    analysis: '条件一直为真就会一直转，必须保证循环体内有让条件最终为假的语句。',
    from: '自编 · 3.1 课件（循环）'
  },
  {
    id: 'px2-06', ch: 2, type: 'judge',
    stem: '函数里用 return 返回多个值，Python 实际返回的是一个元组。',
    options: [{ key: 'A', text: '对' }, { key: 'B', text: '错' }],
    answer: ['A'],
    analysis: 'return a, b 等价于 return (a, b)，可以用两个变量同时接收。',
    from: '自编 · 3.1 课件（函数）'
  },
  {
    id: 'px2-07', ch: 2, type: 'fill',
    stem: '统计列表 lst 里某元素出现次数，用方法是 `lst.____(x)`。',
    blanks: ['count'],
    analysis: 'count(x) 返回出现次数；in 只能判断是否存在。',
    from: '自编 · 3.2 字符串/列表方法'
  },
  {
    id: 'px2-08', ch: 2, type: 'fill',
    stem: '遍历字典的键和值，标准写法是 `for k, v in d.____():`。',
    blanks: ['items'],
    analysis: 'items() 返回 (键, 值) 对；只遍历键可用 keys()，只遍历值用 values()。',
    from: '自编 · 3.3 字典常用函数'
  },
  {
    id: 'px2-09', ch: 2, type: 'short',
    stem: '写出把字符串 "cpu=90;mem=72" 拆成 CPU 与内存两个数值的步骤。',
    points: [
      '先用 split(";") 切成 ["cpu=90", "mem=72"]。',
      '再对每段 split("=") 取下标 1，得到 "90"、"72"。',
      '最后用 int() 转成整数，或 float() 转成小数。'
    ],
    analysis: '这就是运维脚本里解析一行指标的标准套路：切分 → 取字段 → 转类型。',
    from: '自编 · 4.2 相关代码'
  },

  /* ===== 第 3 章 ===== */
  {
    id: 'px3-01', ch: 3, type: 'single',
    stem: 'psutil 里取某块磁盘已用容量，正确的是（　）。',
    options: [
      { key: 'A', text: 'psutil.disk_partitions("/")' },
      { key: 'B', text: 'psutil.disk_usage("/")' },
      { key: 'C', text: 'psutil.disk_io_counters()' },
      { key: 'D', text: 'psutil.cpu_percent()' }
    ],
    answer: ['B'],
    analysis: 'disk_usage(path) 返回 total/used/free/percent；disk_partitions 只列分区。',
    from: '自编 · 4.1 运维基础知识（监控指标）'
  },
  {
    id: 'px3-02', ch: 3, type: 'single',
    stem: 'psutil.virtual_memory().percent 表示（　）。',
    options: [
      { key: 'A', text: '内存总量' },
      { key: 'B', text: '内存使用率（百分数）' },
      { key: 'C', text: '交换分区总量' },
      { key: 'D', text: 'CPU 占用率' }
    ],
    answer: ['B'],
    analysis: 'virtual_memory 返回 total/available/used/percent；percent 是使用率。',
    from: '自编 · 4.1 运维基础知识'
  },
  {
    id: 'px3-03', ch: 3, type: 'single',
    stem: '要取 1 秒内的平均 CPU 使用率，应写成（　）。',
    options: [
      { key: 'A', text: 'psutil.cpu_percent()' },
      { key: 'B', text: 'psutil.cpu_percent(1)' },
      { key: 'C', text: 'psutil.cpu_count()' },
      { key: 'D', text: 'psutil.cpu_times()' }
    ],
    answer: ['B'],
    analysis: '传 interval=1 表示采样 1 秒再算平均；不传参时按上次调用到现在的间隔算，第一次往往不准。',
    from: '自编 · 4.1 运维基础知识'
  },
  {
    id: 'px3-04', ch: 3, type: 'single',
    stem: '容量按字节给出，要换算成 GB 应除以（　）。',
    options: [
      { key: 'A', text: '1000' },
      { key: 'B', text: '1024' },
      { key: 'C', text: '1024 ** 2' },
      { key: 'D', text: '1024 ** 3' }
    ],
    answer: ['D'],
    analysis: '1 KB=1024 B，1 MB=1024²，1 GB=1024³。',
    from: '自编 · 4.2 相关代码'
  },
  {
    id: 'px3-05', ch: 3, type: 'single',
    stem: '用 with open(...) as f 打开文件的主要好处是（　）。',
    options: [
      { key: 'A', text: '读得更快' },
      { key: 'B', text: '离开代码块自动关闭文件' },
      { key: 'C', text: '可以省略 encoding' },
      { key: 'D', text: '能同时写多个文件' }
    ],
    answer: ['B'],
    analysis: 'with 保证异常时也能关闭文件；否则 f.close() 容易漏写导致内容没落盘。',
    from: '自编 · 4.1 运维基础知识（文件）'
  },
  {
    id: 'px3-06', ch: 3, type: 'single',
    stem: '以 "w" 模式打开一个已存在的文件，结果是（　）。',
    options: [
      { key: 'A', text: '在文件末尾追加' },
      { key: 'B', text: '清空原内容再写' },
      { key: 'C', text: '只读' },
      { key: 'D', text: '报错' }
    ],
    answer: ['B'],
    analysis: 'w 会截断；追加要用 a；只读是 r。',
    from: '自编 · 4.1 运维基础知识（文件模式）'
  },
  {
    id: 'px3-07', ch: 3, type: 'judge',
    stem: 'psutil.net_io_counters() 直接返回的就是瞬时网速。',
    options: [{ key: 'A', text: '对' }, { key: 'B', text: '错' }],
    answer: ['B'],
    analysis: '它返回累计字节数，要取两次再相减、除以时间间隔才是网速。',
    from: '自编 · 4.1 运维基础知识'
  },
  {
    id: 'px3-08', ch: 3, type: 'judge',
    stem: 'text 模式读写中文时指定 encoding="utf-8" 可以避免乱码。',
    options: [{ key: 'A', text: '对' }, { key: 'B', text: '错' }],
    answer: ['A'],
    analysis: 'Windows 默认编码常是 GBK，不指定 utf-8 容易乱码。',
    from: '自编 · 4.1 运维基础知识（编码）'
  },
  {
    id: 'px3-09', ch: 3, type: 'judge',
    stem: 'try/except 捕获异常后，程序会直接终止。',
    options: [{ key: 'A', text: '对' }, { key: 'B', text: '错' }],
    answer: ['B'],
    analysis: '捕获后程序继续往下走；不捕获才会抛出去终止。',
    from: '自编 · 4.1 运维基础知识（异常）'
  },
  {
    id: 'px3-10', ch: 3, type: 'judge',
    stem: 'configparser 读 ini 后，getint(section, key) 可以直接拿到整数。',
    options: [{ key: 'A', text: '对' }, { key: 'B', text: '错' }],
    answer: ['A'],
    analysis: 'ini 里存的都是字符串，getint/getfloat 会自动转换。',
    from: '自编 · 4.2 相关代码（ini 配置）'
  },
  {
    id: 'px3-11', ch: 3, type: 'fill',
    stem: '取内存总量的属性是 `psutil.virtual_memory().____`（单位字节）。',
    blanks: ['total'],
    analysis: 'total 总量、used 已用、percent 使用率。',
    from: '自编 · 4.1 运维基础知识'
  },
  {
    id: 'px3-12', ch: 3, type: 'fill',
    stem: '一次性读出文件全部内容，用 `f.____()`；读一行用 readline()。',
    blanks: ['read'],
    analysis: 'read() 读全部，readlines() 读成列表，readline() 读一行。',
    from: '自编 · 4.1 运维基础知识（文件）'
  },
  {
    id: 'px3-13', ch: 3, type: 'fill',
    stem: '写文件后要让内容立刻落盘，用 `f.____()`（之后仍建议 close）。',
    blanks: ['flush'],
    analysis: 'flush 把缓冲区推到磁盘；with 退出时也会 close 并刷新。',
    from: '自编 · 4.1 运维基础知识（文件）'
  },
  {
    id: 'px3-14', ch: 3, type: 'short',
    stem: '写一个取 CPU、内存、磁盘三项指标并打印的脚本，说出每一步用什么函数。',
    points: [
      'CPU：psutil.cpu_percent(1) 取 1 秒平均占用率。',
      '内存：psutil.virtual_memory().percent 取使用率。',
      '磁盘：psutil.disk_usage("/").percent 取根分区使用率（Windows 用 "C:\\\\"）。',
      '用 f-string 一次打印三项，便于日志检索。'
    ],
    analysis: '三步取证 → 一次输出，是最小监控脚本的骨架。',
    from: '自编 · 4.2 相关代码'
  },
  {
    id: 'px3-15', ch: 3, type: 'short',
    stem: '读取 ini 配置文件里的阈值，需要注意哪几点？',
    points: [
      '用 configparser.ConfigParser() 实例化后 read(路径)。',
      'ini 内容都是字符串，数值要 getint/getfloat 转换。',
      '先判断 节(section) 与 键(key) 是否存在，避免异常。',
      '路径用绝对路径或基于脚本目录拼接，避免工作目录变化找不到文件。'
    ],
    analysis: '配置文件最常见的坑是「类型」和「路径」。',
    from: '自编 · 4.2 相关代码（ini）'
  },

  /* ===== 第 4 章 ===== */
  {
    id: 'px4-01', ch: 4, type: 'single',
    stem: '发送邮件时，负责「投递」的模块是（　）。',
    options: [
      { key: 'A', text: 'email' },
      { key: 'B', text: 'smtplib' },
      { key: 'C', text: 'poplib' },
      { key: 'D', text: 'json' }
    ],
    answer: ['B'],
    analysis: 'email 负责构造邮件内容与头部，smtplib 负责连 SMTP 服务器发送。',
    from: '自编 · 5.1 知识点运用（邮件报警）'
  },
  {
    id: 'px4-02', ch: 4, type: 'single',
    stem: '用网易 163 邮箱发信，login() 第二个参数应填（　）。',
    options: [
      { key: 'A', text: '登录密码' },
      { key: 'B', text: '授权码' },
      { key: 'C', text: '手机号' },
      { key: 'D', text: '空字符串' }
    ],
    answer: ['B'],
    analysis: '163/126 等要求用客户端授权码代替登录密码，否则认证失败。',
    from: '自编 · 5.1 知识点运用（smtplib 登录）'
  },
  {
    id: 'px4-03', ch: 4, type: 'single',
    stem: '构造纯文本正文应使用（　）。',
    options: [
      { key: 'A', text: 'MIMEText(正文, "plain", "utf-8")' },
      { key: 'B', text: 'MIMEText(正文, "html", "utf-8")' },
      { key: 'C', text: 'MIMEMultipart()' },
      { key: 'D', text: 'Header()' }
    ],
    answer: ['A'],
    analysis: 'subtype 选 plain 是纯文本，html 渲染网页；带附件用 MIMEMultipart 组合。',
    from: '自编 · 5.1 知识点运用（MIMEText）'
  },
  {
    id: 'px4-04', ch: 4, type: 'single',
    stem: 'b = a 之后修改 b 的元素，a 会（　）。',
    options: [
      { key: 'A', text: '不变' },
      { key: 'B', text: '跟着变' },
      { key: 'C', text: '报错' },
      { key: 'D', text: '变成 None' }
    ],
    answer: ['B'],
    analysis: '这是引用赋值，两个名字指向同一个对象；要互不影响得用 copy/deepcopy 或切片复制。',
    from: '自编 · 5.1 知识点运用（深浅拷贝）'
  },
  {
    id: 'px4-05', ch: 4, type: 'single',
    stem: '浅复制（copy.copy）对嵌套列表的处理是（　）。',
    options: [
      { key: 'A', text: '内层也复制一份' },
      { key: 'B', text: '内层仍共享同一个对象' },
      { key: 'C', text: '直接报错' },
      { key: 'D', text: '自动变成元组' }
    ],
    answer: ['B'],
    analysis: '浅复制只复制外层，内层还是引用；改嵌套元素两边都变，要用 deepcopy。',
    from: '自编 · 5.1 知识点运用（深浅拷贝）'
  },
  {
    id: 'px4-06', ch: 4, type: 'single',
    stem: '磁盘使用率超过阈值就发邮件的脚本，判断逻辑应写成（　）。',
    options: [
      { key: 'A', text: 'if percent > 90: 发邮件' },
      { key: 'B', text: 'while percent > 90: 发邮件' },
      { key: 'C', text: 'try: 发邮件' },
      { key: 'D', text: 'for percent in 90: 发邮件' }
    ],
    answer: ['A'],
    analysis: '「取指标 → 比阈值 → 触发动作」用 if 一次判断即可；while 会反复发信。',
    from: '自编 · 5.1 知识点运用（报警脚本）'
  },
  {
    id: 'px4-07', ch: 4, type: 'judge',
    stem: 'SMTP 默认端口是 25，SSL 加密常用 465。',
    options: [{ key: 'A', text: '对' }, { key: 'B', text: '错' }],
    answer: ['A'],
    analysis: '25 是明文端口，465 是 SMTP_SSL，587 是 STARTTLS。',
    from: '自编 · 5.1 知识点运用（SMTP）'
  },
  {
    id: 'px4-08', ch: 4, type: 'judge',
    stem: '发完邮件不调用 quit()，连接可能一直挂着。',
    options: [{ key: 'A', text: '对' }, { key: 'B', text: '错' }],
    answer: ['A'],
    analysis: 'quit() 会发送 QUIT 并关闭连接，良好习惯；也可以用 with 语法自动关闭。',
    from: '自编 · 5.1 知识点运用（smtplib）'
  },
  {
    id: 'px4-09', ch: 4, type: 'judge',
    stem: 'deepcopy 之后，改新对象里的嵌套元素，原对象不受影响。',
    options: [{ key: 'A', text: '对' }, { key: 'B', text: '错' }],
    answer: ['A'],
    analysis: 'deepcopy 递归复制，内外层都不共享。',
    from: '自编 · 5.1 知识点运用（深浅拷贝）'
  },
  {
    id: 'px4-10', ch: 4, type: 'fill',
    stem: '设置邮件主题用 `msg["____"] = "磁盘告警"`。',
    blanks: ['Subject'],
    analysis: '常用头部字段：Subject、From、To、Date。',
    from: '自编 · 5.1 知识点运用（邮件头部）'
  },
  {
    id: 'px4-11', ch: 4, type: 'fill',
    stem: '把 MIMEText 对象真正发出去，调用 smtp 对象的 `____(msg)`。',
    blanks: ['send_message'],
    analysis: 'send_message 会按头部里的 From/To 自动填充信封地址；老写法是 sendmail。',
    from: '自编 · 5.1 知识点运用（smtplib）'
  },
  {
    id: 'px4-12', ch: 4, type: 'fill',
    stem: '带附件的邮件要用 `____()` 把正文与附件组合起来。',
    blanks: ['MIMEMultipart'],
    analysis: 'MIMEMultipart 作为容器，再 attach 正文与附件。',
    from: '自编 · 5.1 知识点运用（附件）'
  },
  {
    id: 'px4-13', ch: 4, type: 'short',
    stem: '写一个「磁盘使用率超 90% 就发告警邮件」的思路，按步骤说明。',
    points: [
      '取指标：psutil.disk_usage("/").percent。',
      '比阈值：if percent > 90 时进入告警分支。',
      '构造邮件：MIMEText 写正文，设置 Subject/From/To。',
      '发送：smtplib.SMTP(host, 25) → login(账号, 授权码) → send_message → quit。',
      '异常处理：包 try/except，网络或认证失败时打印日志而不是崩掉。'
    ],
    analysis: '考点是「取-判-发-收尾」四段式，缺任何一段都不完整。',
    from: '自编 · 5.1 知识点运用（综合）'
  },
  {
    id: 'px4-14', ch: 4, type: 'short',
    stem: '为什么运维脚本里要区分浅复制和深复制？举一个会出问题的例子。',
    points: [
      '赋值 b = a 只是多了一个名字，改 b 会影响 a。',
      '浅复制只复制外层，内层列表仍共享。',
      '例：base = [[1, 2]]；b = base.copy()；b[0][0] = 9 后 base 也变成 [[9, 2]]。',
      '需要完全独立时用 copy.deepcopy。'
    ],
    analysis: '配置模板、默认参数这类场景最容易踩这个坑。',
    from: '自编 · 5.1 知识点运用（深浅拷贝）'
  }
];
