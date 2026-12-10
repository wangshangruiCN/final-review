/* Python程序设计 · 程序题补充（自编，全部只用内置语法，浏览器里能直接跑）
   依据：4.1 运维基础知识、4.2 相关代码、5.1 知识点运用；数值为固定样例，不依赖真实机器。 */
window.PY_PROGRAMS_EXTRA = [
  {
    id: 'pg5',
    ch: 3,
    title: '算网速：两次累计值相减',
    goal: '给定 t1、t2 两次网卡累计字节（单位 MB）与间隔秒数，算出 TX、RX 的速率，各保留两位小数。',
    starter: 't1 = {"tx": 10, "rx": 30}\nt2 = {"tx": 14, "rx": 38}\ninterval = 2\n\n# 1) 分别相减再除以 interval\n# 2) 用 %.2f 输出 "TX: x.xx MB/s" 与 "RX: x.xx MB/s"\n',
    expect: ['TX: 2.00 MB/s', 'RX: 4.00 MB/s'],
    hints: [
      '先算差值：t2["tx"] - t1["tx"]，rx 同理。',
      '速率 = 差值 / interval。',
      'print("TX: %.2f MB/s" % tx_rate) —— 注意 % 后面跟变量。'
    ],
    solution: 't1 = {"tx": 10, "rx": 30}\nt2 = {"tx": 14, "rx": 38}\ninterval = 2\n\ntx_rate = (t2["tx"] - t1["tx"]) / interval\nrx_rate = (t2["rx"] - t1["rx"]) / interval\nprint("TX: %.2f MB/s" % tx_rate)\nprint("RX: %.2f MB/s" % rx_rate)\n'
  },
  {
    id: 'pg6',
    ch: 3,
    title: '挑出占用率最高的分区',
    goal: 'disks 是 (分区名, 总量MB, 已用MB) 的列表。算出每个分区使用率（百分数），输出最高那行的「分区名 使用率」，使用率保留一位小数。',
    starter: 'disks = [("sda1", 256, 120), ("sda2", 512, 460), ("sda3", 128, 30)]\n\nbest = ""\nbest_pct = -1.0\n# 遍历 disks：算 used/total*100，比 best_pct 大就替换\n',
    expect: ['sda2 89.8%'],
    hints: [
      '用 for name, total, used in disks: 直接解包。',
      '百分数 = used / total * 100。',
      '输出用 print("%s %.1f%%" % (best, best_pct))，%% 才会打印出百分号。'
    ],
    solution: 'disks = [("sda1", 256, 120), ("sda2", 512, 460), ("sda3", 128, 30)]\n\nbest = ""\nbest_pct = -1.0\nfor name, total, used in disks:\n    pct = used / total * 100\n    if pct > best_pct:\n        best_pct = pct\n        best = name\nprint("%s %.1f%%" % (best, best_pct))\n'
  },
  {
    id: 'pg7',
    ch: 3,
    title: '一行日志拆成三个指标',
    goal: '把日志行 "2026-12-10 14:32 CPU=90 MEM=72 DISK=55" 里的三个指标拆出来，按 "CPU 90"、"MEM 72"、"DISK 55" 三行输出。',
    starter: 'line = "2026-12-10 14:32 CPU=90 MEM=72 DISK=55"\n\n# 1) 先按空格切分\n# 2) 取以 CPU=/MEM=/DISK= 开头的那几段\n# 3) 按 "=" 拆开，用空格拼成一行输出\n',
    expect: ['CPU 90', 'MEM 72', 'DISK 55'],
    hints: [
      'parts = line.split() 拿到所有片段。',
      '用 if p.startswith("CPU=") 这类判断挑出三段。',
      'p.split("=") 得到 ["CPU", "90"]，再 print(name + " " + value)。'
    ],
    solution: 'line = "2026-12-10 14:32 CPU=90 MEM=72 DISK=55"\n\nfor p in line.split():\n    if p.startswith(("CPU=", "MEM=", "DISK=")):\n        name, value = p.split("=")\n        print(name + " " + value)\n'
  },
  {
    id: 'pg8',
    ch: 4,
    title: '超过阈值就报警',
    goal: '给定指标 metrics 与阈值 limits（都是字典），把超阈值的指标名按 "磁盘告警" 的格式输出，每条形如 "DISK 告警"。',
    starter: 'metrics = {"CPU": 90, "MEM": 72, "DISK": 95}\nlimits = {"CPU": 85, "MEM": 80, "DISK": 90}\n\n# 遍历 metrics，用 limits 里同名阈值比较，超过就输出 "名字 告警"\n',
    expect: ['CPU 告警', 'DISK 告警'],
    hints: [
      '用 for name, value in metrics.items(): 遍历。',
      '阈值取 limits[name]，比较 value > limits[name]。',
      '输出顺序按字典插入顺序，即 CPU、MEM、DISK。'
    ],
    solution: 'metrics = {"CPU": 90, "MEM": 72, "DISK": 95}\nlimits = {"CPU": 85, "MEM": 80, "DISK": 90}\n\nfor name, value in metrics.items():\n    if value > limits[name]:\n        print(name + " 告警")\n'
  },
  {
    id: 'pg9',
    ch: 4,
    title: '拼一封报警邮件正文',
    goal: '用 f-string 把主机名与三项指标拼成一行正文，格式固定为："主机 web1：CPU 90% MEM 72% DISK 95%"。',
    starter: 'host = "web1"\ncpu, mem, disk = 90, 72, 95\n\n# 用 f-string 拼一行并打印\n',
    expect: ['主机 web1：CPU 90% MEM 72% DISK 95%'],
    hints: [
      'f-string 写法：f"主机 {host}：CPU {cpu}% MEM {mem}% DISK {disk}%"。',
      '中文冒号「：」直接写在字符串里即可。',
      '百分号是普通字符，不需要转义。'
    ],
    solution: 'host = "web1"\ncpu, mem, disk = 90, 72, 95\n\nprint(f"主机 {host}：CPU {cpu}% MEM {mem}% DISK {disk}%")\n'
  },
  {
    id: 'pg10',
    ch: 4,
    title: '浅复制踩坑：嵌套列表',
    goal: 'base = [[1, 2], [3, 4]]。先做浅复制 shallow = base.copy()，改 shallow[0][0] = 9；再对 base 做「逐行拷贝」deep = [row[:] for row in base]，改 deep[1][0] = 7。分两行输出 base 和 deep。',
    starter: 'base = [[1, 2], [3, 4]]\n\nshallow = base.copy()\nshallow[0][0] = 9\n# 此时 base 也被改了，先别修，观察现象\n\ndeep = [row[:] for row in base]\ndeep[1][0] = 7\n\nprint(base)\nprint(deep)\n',
    expect: ['[[9, 2], [3, 4]]', '[[9, 2], [7, 4]]'],
    hints: [
      'copy() 只复制外层，内层列表还是同一个对象，所以改 shallow 会连带 base。',
      '逐行 row[:] 才把内层也复制出来。',
      '输出直接用 print(列表)，格式就是原文。'
    ],
    solution: 'base = [[1, 2], [3, 4]]\n\nshallow = base.copy()\nshallow[0][0] = 9\n\ndeep = [row[:] for row in base]\ndeep[1][0] = 7\n\nprint(base)\nprint(deep)\n'
  }
];
