/* Python程序设计 · 教材 1.6「多个例子实战 Python 编程」的代码知识与程序题
   按《Python自动化运维快速入门（第2版）》1.6.1 / 1.6.2 / 1.6.4 的例题整理。 */
(function () {
  var LAB = window.PY_LAB;
  if (!LAB) return;

  // ── 代码知识（阅读模式：每行都有注解） ──
  LAB.exercises.push({
    id: 'p12',
    title: '实战1：九九乘法表',
    level: '入门 · 循环',
    goal: '用两层 for 打印九九乘法表，每行一个式子。',
    hints: ['外层 i 控制行（1~9），内层 j 控制列（1~i）。', 'print 的 end 参数可以决定换不换行。'],
    lines: [
      { code: 'for i in range(1, 10):', note: 'range(1,10) 是 1~9，控制"行"，一共 9 行。' },
      { code: '    for j in range(1, i + 1):', note: '内层只到 i，所以第 i 行正好有 i 个式子（三角形）。' },
      { code: '        print(f"{j}x{i}={i * j}", end=" ")', note: 'f-string 拼式子；end=" " 表示打完后不换行，空一格接着打。' },
      { code: '    print()', note: '一行打完，单独 print() 输出一个换行。注意它和 for j 同级。' }
    ],
    expect: ['1x1=1',
      '1x2=2 2x2=4',
      '1x3=3 2x3=6 3x3=9',
      '1x4=4 2x4=8 3x4=12 4x4=16',
      '1x5=5 2x5=10 3x5=15 4x5=20 5x5=25',
      '1x6=6 2x6=12 3x6=18 4x6=24 5x6=30 6x6=36',
      '1x7=7 2x7=14 3x7=21 4x7=28 5x7=35 6x7=42 7x7=49',
      '1x8=8 2x8=16 3x8=24 4x8=32 5x8=40 6x8=48 7x8=56 8x8=64',
      '1x9=9 2x9=18 3x9=27 4x9=36 5x9=45 6x9=54 7x9=63 8x9=72 9x9=81']
  });

  LAB.exercises.push({
    id: 'p13',
    title: '实战2：发奖金的梯度',
    level: '进阶 · 条件',
    goal: '按利润分档算奖金：10 万及以下提 10%，10~20 万提 7.5%，超过 20 万提 5%。',
    hints: ['用 if / elif / else 从大到小判档。', '每一档只算"这一段"的钱，再相加。'],
    lines: [
      { code: 'profit = 250000', note: '利润，单位元；改这个数就能算不同情况。' },
      { code: 'if profit <= 100000:', note: '第一档：10 万以内全额按 10%。' },
      { code: '    bonus = profit * 0.10', note: '这一档只有一个区间，直接乘。' },
      { code: 'elif profit <= 200000:', note: '第二档：10~20 万，前 10 万照旧算，超出部分才提 7.5%。' },
      { code: '    bonus = 100000 * 0.10 + (profit - 100000) * 0.075', note: '分段计算是这题的关键，不能整段乘 7.5%。' },
      { code: 'else:', note: '超过 20 万又是两种累加。' },
      { code: '    bonus = 100000 * 0.10 + 100000 * 0.075 + (profit - 200000) * 0.05', note: '前两段固定，最后一段提 5%。' },
      { code: 'print(f"奖金 {bonus:.2f} 元")', note: ':,.2f 可以保留两位小数；这里用 .2f 即可。' }
    ],
    expect: ['奖金 20000.00 元']
  });

  LAB.exercises.push({
    id: 'p14',
    title: '实战4：找出 3 或 5 的倍数',
    level: '进阶 · 列表推导',
    goal: '输出 1~100 里所有能被 3 或 5 整除的数，并且求和。',
    hints: ['判断用 n % 3 == 0 or n % 5 == 0。', '列表推导式一行就能生成结果列表。'],
    lines: [
      { code: 'nums = [n for n in range(1, 101) if n % 3 == 0 or n % 5 == 0]',
        note: '列表推导式：先写要放的元素 n，再写 for，最后写 if 条件。' },
      { code: 'print(nums)', note: '直接打印整个列表，注意它是一对方括号。' },
      { code: 'print(sum(nums))', note: 'sum() 对列表求和；这题经常接着问"合计是多少"。' }
    ],
    expect: ['[3, 5, 6, 9, 10', '2318']
  });

  // ── 程序设计题（自己写，运行后判分） ──
  LAB.programs.push({
    id: 'pg13',
    title: '打印九九乘法表（9 行）',
    level: '入门 · 循环',
    goal: '用两层循环打印九九乘法表，一行为一行，式子之间用空格隔开。',
    hints: ['外层 for i in range(1,10)，内层 for j in range(1,i+1)。', 'print(..., end=" ") 不换行，内层结束后再 print() 换行。'],
    expect: ['1x1=1',
      '1x2=2 2x2=4',
      '1x3=3 2x3=6 3x3=9',
      '1x4=4 2x4=8 3x4=12 4x4=16',
      '1x5=5 2x5=10 3x5=15 4x5=20 5x5=25',
      '1x6=6 2x6=12 3x6=18 4x6=24 5x6=30 6x6=36',
      '1x7=7 2x7=14 3x7=21 4x7=28 5x7=35 6x7=42 7x7=49',
      '1x8=8 2x8=16 3x8=24 4x8=32 5x8=40 6x8=48 7x8=56 8x8=64',
      '1x9=9 2x9=18 3x9=27 4x9=36 5x9=45 6x9=54 7x9=63 8x9=72 9x9=81'],
    starter: 'for i in range(1, 10):\n    for j in range(1, i + 1):\n        # 打印 j x i = 积，末尾不换行\n        pass\n    print()\n',
    answer: 'for i in range(1, 10):\n    for j in range(1, i + 1):\n        print(f"{j}x{i}={i * j}", end=" ")\n    print()\n'
  });

  LAB.programs.push({
    id: 'pg14',
    title: '分段算奖金',
    level: '进阶 · 条件',
    goal: '利润 profit = 250000 元，按 10 万以内 10%、10~20 万 7.5%、20 万以上 5% 分段提成，输出奖金（保留两位小数）。',
    hints: ['三档用 if / elif / else。', '每档都是"前面几段固定 + 本段按比例"。'],
    expect: ['奖金 20000.00 元'],
    starter: 'profit = 250000\n# 按档位算 bonus，最后打印\n',
    answer: 'profit = 250000\nif profit <= 100000:\n    bonus = profit * 0.10\nelif profit <= 200000:\n    bonus = 100000 * 0.10 + (profit - 100000) * 0.075\nelse:\n    bonus = 100000 * 0.10 + 100000 * 0.075 + (profit - 200000) * 0.05\nprint(f"奖金 {bonus:.2f} 元")\n'
  });
})();
