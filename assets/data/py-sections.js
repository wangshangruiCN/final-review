/* Python程序设计 · 教材小节（按《Python自动化运维快速入门（第2版）》第 1、2 章目录）
   用途：把代码知识、程序设计题、测验题都挂到对应小节上，书页按"章 → 小节"展开。 */
(function () {
  var SEC = [
    { id: '1.1', ch: 1, no: '1.1', title: '自动化运维概述',
      note: '为什么要自动化、成熟平台长什么样、为什么用 Python 做运维',
      kw: ['自动化运维', '运维平台', '手工', '痛点', '效率', '运维工作'] },
    { id: '1.2', ch: 1, no: '1.2', title: '初识 Python',
      note: '解释型语言、胶水语言、语法简洁、库多',
      kw: ['解释型', '胶水语言', '面向对象', '可移植', '跨平台'] },
    { id: '1.3', ch: 1, no: '1.3', title: 'Python 环境搭建',
      note: 'Windows / Linux 安装解释器，勾选环境变量',
      kw: ['安装', '环境变量', '解释器', 'windows', 'linux', 'cmd'] },
    { id: '1.4', ch: 1, no: '1.4', title: '开发工具介绍',
      note: 'PyCharm 建项目、写 .py、运行；vim 基本操作',
      kw: ['pycharm', 'vim', 'ide', '项目', '运行'] },
    { id: '1.5', ch: 1, no: '1.5', title: 'Python 基础语法',
      note: '数字运算、字符串、列表与元组、字典、集合、函数、条件与循环、深浅拷贝',
      kw: ['变量', '运算', '字符串', '列表', '元组', '字典', '集合', '函数', '循环', '条件', '复制', '拷贝', '格式化', '输入', '输出', '类型'] },
    { id: '1.6', ch: 1, no: '1.6', title: '实战编程',
      note: '九九乘法表、奖金梯度、遍历目录取修改时间、查倍数',
      kw: ['乘法表', '奖金', '目录', '倍数', '实战', '综合'] },
    { id: '1.7', ch: 1, no: '1.7', title: 'pip 工具的使用',
      note: 'pip install 装第三方库、换源、导出依赖',
      kw: ['pip', '第三方库', '依赖', 'install'] },
    { id: '2.1', ch: 2, no: '2.1', title: '文本处理',
      note: '编码解码、文件读写、配置文件 ini、XML 解析',
      kw: ['编码', '解码', 'utf-8', '文件', 'open', '读', '写', 'configparser', 'ini', 'xml'] },
    { id: '2.2', ch: 2, no: '2.2', title: '系统信息监控',
      note: 'psutil 取 CPU、内存、磁盘、网卡',
      kw: ['psutil', '内存', '磁盘', 'cpu', '网卡', '监控', '利用率'] },
    { id: '2.3', ch: 2, no: '2.3', title: '文件系统监控',
      note: '遍历目录、看文件修改时间、判断变化',
      kw: ['目录', '文件系统', '修改时间', '遍历', 'os.walk'] },
    { id: '2.4', ch: 2, no: '2.4', title: '执行外部命令',
      note: 'subprocess.run 与 Popen，取返回值和输出',
      kw: ['subprocess', '命令', 'popen', '外部', 'shell'] },
    { id: '2.5', ch: 2, no: '2.5', title: '日志记录',
      note: 'logging 的级别、格式、输出到文件',
      kw: ['日志', 'logging', '级别', '记录', 'error', 'info'] },
    { id: '2.6', ch: 2, no: '2.6', title: 'FTP 服务器与客户端',
      note: 'pyftpdlib 起服务、ftplib 上传下载',
      kw: ['ftp', 'ftplib', 'pyftpdlib', '上传', '下载'] },
    { id: '2.7', ch: 2, no: '2.7', title: '邮件提醒',
      note: 'smtplib 发信、MIMEText 组正文、附件',
      kw: ['邮件', 'smtp', 'email', '发送', '提醒'] },
    { id: '2.8', ch: 2, no: '2.8', title: '微信提醒',
      note: '企业微信 / itchat 推送告警消息',
      kw: ['微信', '告警', '推送', '企业微信'] }
  ];

  // 代码知识段 → 小节
  var DRILL_SEC = {
    p01: '1.5', p02: '1.5', p03: '1.5', p04: '1.5', p05: '1.5', p06: '1.5',
    p07: '1.5', p08: '1.5', p09: '1.5', p10: '1.5', p11: '1.5',
    p12: '1.6', p13: '1.6', p14: '1.6'
  };
  // 程序设计题 → 小节
  var PROG_SEC = {
    pg1: '2.5', pg2: '2.2', pg3: '2.2', pg4: '1.5', pg5: '2.2', pg6: '2.2',
    pg7: '2.5', pg8: '2.5', pg9: '1.5', pg10: '1.5', pg11: '1.6', pg12: '1.5',
    pg13: '1.6', pg14: '1.6'
  };

  function byId(id) {
    for (var i = 0; i < SEC.length; i++) if (SEC[i].id === id) return SEC[i];
    return null;
  }

  // 题干关键字 → 小节（先看代码里写死的，再按关键词打分）
  function secOfQuestion(q) {
    if (q.sec && byId(q.sec)) return q.sec;
    var text = String(q.stem || '') + ' ' + String(q.analysis || '');
    var low = text.toLowerCase();
    var STRONG = [
      ['psutil', '2.2'], ['subprocess', '2.4'], ['logging', '2.5'], ['ftp', '2.6'],
      ['smtp', '2.7'], ['邮件', '2.7'], ['微信', '2.8'], ['pip', '1.7'],
      ['pycharm', '1.4'], ['环境变量', '1.3'], ['解释器', '1.3'], ['安装', '1.3'],
      ['configparser', '2.1'], ['xml', '2.1'], ['文件', '2.1'], ['编码', '2.1'],
      ['目录', '2.3'], ['修改时间', '2.3'], ['乘法表', '1.6'], ['奖金', '1.6'],
      ['字典', '1.5'], ['列表', '1.5'], ['元组', '1.5'], ['集合', '1.5'],
      ['字符串', '1.5'], ['循环', '1.5'], ['函数', '1.5'], ['运算符', '1.5'],
      ['变量', '1.5'], ['类型', '1.5'], ['f-string', '1.5'], ['格式化', '1.5']
    ];
    var hit = null;
    STRONG.forEach(function (pair) {
      if (!hit && low.indexOf(pair[0]) >= 0) hit = pair[1];
    });
    if (hit) return hit;
    var best = null, bestScore = 0;
    SEC.forEach(function (s) {
      var score = 0;
      s.kw.forEach(function (k) {
        if (low.indexOf(String(k).toLowerCase()) >= 0) score += k.length > 2 ? 2 : 1;
      });
      if (score > bestScore) { bestScore = score; best = s; }
    });
    if (best && bestScore >= 2) return best.id;
    return (String(q.ch) === 'c2' || String(q.ch) === 'c3' || String(q.ch) === 'c4') ? '2.1' : '1.5';
  }

  window.PY_SECTIONS = {
    list: SEC,
    byId: byId,
    secOfQuestion: secOfQuestion,
    drillSec: function (id) { return DRILL_SEC[id] || '1.5'; },
    progSec: function (id) { return PROG_SEC[id] || '2.1'; }
  };
})();
