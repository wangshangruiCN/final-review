# 期末复习 · FINAL REVIEW

**在线版：<https://wangshangruiCN.github.io/final-review/>**
（GitHub Pages，推送到 `main` 后 1 分钟左右自动更新）

把期末复习资料做成一个能“逐题过”的静态小站：书架选科目 → 科目书页 → 按章节/题型刷题 → 答完展开答案与解题步骤。

纯 HTML / CSS / JS，**没有框架、没有构建、没有后端**，所有页面由 `assets/js/app.js` 在浏览器里渲染，题库与渲染完全分离。

---

## 目录

```
index.html                 入口（唯一的 HTML 页面，hash 路由）
assets/css/style.css       全部样式（白纸 + 发丝玻璃顶栏）
assets/js/app.js           路由、渲染、判题、错题本、KaTeX 公式
assets/data/subjects.js    构建产物：科目 / 章节 / 题库（不要手改）
assets/data/bank/          题库源文件（按题型分文件，改这里再构建）
  fill-*.json              填空题
  judge-*.json             判断题
  choice-*.json            选择题
  short-*.json             简答题
  calc-*.json              计算 / 分析题（含分步解答）
  notes-control.json       每章知识点（要点 / 必会计算 / 知识关系 / 资料依据）
assets/img/control/        从原卷里裁下来的题图（方框图、机械系统、响应曲线）
assets/vendor/katex/       KaTeX（本地内置，公式离线可用）
tools/build-data.py        把 bank/*.json 合并进 subjects.js
tools/extract-figures.py   从 PDF 按文字簇自动裁图
tools/crop-figure.py       指定区域裁图
资料/                       学习通下载的原始资料（**不纳入 git**，见版权说明）
```

## 本地运行

浏览器直接打开 `index.html` 也能用；想稳妥一点就起一个静态服务：

```bash
python -m http.server 4321
# 打开 http://127.0.0.1:4321
```

## 编辑题库

1. 改 `assets/data/bank/*.json`（字段见任一文件的现有条目）；
2. 跑构建：

```bash
python tools/build-data.py
```

脚本会按题型顺序合并所有 `bank/<题型>-*.json`、按题号数字排序、去重，然后把结果写进 `assets/data/subjects.js`。**不要直接改 `subjects.js`**，下次构建会被覆盖。

### 题目字段速查

```jsonc
{
  "id": "c042",              // 类型前缀 + 三位序号，必须在同一题型内唯一
  "type": "single",          // single | multi | judge | fill | short | calc | design
  "ch": 2,                   // 章号，对应 subjects.js 里的 chapters[].no
  "stem": "题干，支持 $\\LaTeX$ 与 **粗体**",
  "figure": "p13-2",         // 可选：assets/img/control/ 下的图名，不带扩展名
  "options": [{ "key": "A", "text": "…" }],   // 选择 / 判断题用
  "answer": "B",             // 选择：单字母或字母数组；判断："对"/"错"
  "blanks": ["…"],           // 填空：按空位顺序给答案
  "points": ["…"],           // 简答：要点
  "steps": [{ "title": "…", "body": "…", "math": "…", "d": "…" }],  // 计算/设计题分步
  "result": "…",             // 计算题结论
  "tip": "…"                 // 易错提示
}
```

## 数据来源与版权

- 题目来自课程下发的复习卷《控制工程学期末复习》，逐页转写，未改动题干与选项；
- 原卷只给题目，**答案与解题步骤按教材整理**，页面底部也写了这句话；
- 教案、教学大纲、原卷 PDF 等课程材料放在 `资料/`，已加入 `.gitignore`，不随仓库公开；
- 公式用 KaTeX 渲染，字体与脚本都内置在仓库里，离线可用。

## 部署

站点是纯静态文件，任何静态托管都能放，把仓库根目录当发布目录即可。

**GitHub Pages**：推到 GitHub → Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)` → 几分钟后得到 `https://<用户名>.github.io/<仓库名>/`。

**Gitee Pages**：推到 Gitee → 仓库「服务」→ Gitee Pages → 部署分支 `master`/`main`，部署目录留空 → 得到 `https://<用户名>.gitee.io/<仓库名>/`（需实名认证，首次审核约几分钟）。

**局域网**：`python -m http.server 4321 --bind 0.0.0.0`，同一 Wi-Fi 下的手机访问 `http://<电脑内网IP>:4321/` 即可；Windows 首次运行需在防火墙弹窗里允许。

> 注意：hash 路由（`#/…`）不需要服务端 rewrite；换成 history 路由才需要 404 回退配置。
