/* 第 1 章补 2 道程序设计题（pg11 / pg12）：温度换算、f-string 成绩单 */
(function () {
  var extra = [
    {
      id: 'pg11',
      ch: 1,
      title: '温度换算表（while 循环）',
      level: '入门',
      brief: '用 while 循环输出 0℃、10℃、20℃ 对应的华氏温度，每行格式 cC = fF，华氏保留一位小数。',
      expect: ['0C = 32.0F', '10C = 50.0F', '20C = 68.0F'],
      starter: [
        'c = 0',
        '# 提示：while c <= 20，每轮算 f，打印，然后 c = c + 10'
      ].join('\n'),
      hints: [
        '循环条件写 c <= 20，这样 0、10、20 三个温度都会进循环。',
        '华氏公式 f = c * 9 / 5 + 32，Python 3 的 / 结果就是浮点数。',
        '打印用 len 时可以用 % 占位：print("%dC = %.1fF" % (c, f))'
      ],
      solution: [
        'c = 0',
        'while c <= 20:',
        '    f = c * 9 / 5 + 32',
        '    print("%dC = %.1fF" % (c, f))',
        '    c = c + 10'
      ].join('\n'),
      explain: 'while 适合"不知道要循环几次、靠条件停"的场景；%-格式化里 %d 取整、%.1f 保留一位小数。'
    },
    {
      id: 'pg12',
      ch: 1,
      title: 'f-string 拼成绩单',
      level: '入门',
      brief: '已知姓名与分数，用 f-string 输出一行：姓名：分数 分，等级 X。等级规则：>=90 A、>=80 B、>=60 C，其余 D。',
      expect: ['王小明：88.5 分，等级 B'],
      starter: [
        "name = '王小明'",
        'score = 88.5',
        '# 提示：先 if/elif 判断等级，再用 f"{name}：{score} 分，等级 {grade}"'
      ].join('\n'),
      hints: [
        '先按 >=90、>=80、>=60 的顺序判断，elif 天然是"以上都不满足时才看"。',
        'f-string 里直接写变量名，冒号、逗号等中文标点照抄即可。',
        '注意输出里分数后面有一个空格，和期望输出逐字对齐。'
      ],
      solution: [
        "name = '王小明'",
        'score = 88.5',
        'if score >= 90:',
        "    grade = 'A'",
        'elif score >= 80:',
        "    grade = 'B'",
        'elif score >= 60:',
        "    grade = 'C'",
        'else:',
        "    grade = 'D'",
        'print(f"{name}：{score} 分，等级 {grade}")'
      ].join('\n'),
      explain: 'elif 的顺序决定结果，必须从高到低判断；f-string 比 + 拼接更可读，也不会因为类型不同报错。'
    }
  ];

  // 只挂到 PY_PROGRAMS_EXTRA，由 py-book.js 统一合并，避免重复
  window.PY_PROGRAMS_EXTRA = (window.PY_PROGRAMS_EXTRA || []).concat(extra);
})();
