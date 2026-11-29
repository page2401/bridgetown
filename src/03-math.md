---
title: "03. 数学公式排版"
description: "实测 Bridgetown 单页 template_engine: none 阻断 Serbea 抢占双花括号 {{，配合 Kramdown math_engine 与本地 KaTeX 0.19.1 渲染。"
template_engine: none
---

# 03. 数学公式排版（`template_engine: none` + Kramdown + 本地 KaTeX 0.19.1）

实测揭示了 Bridgetown 启用全局 `template_engine "serbea"` 时的一个关键工程经验：**Serbea 会将文本中任何成对出现的双花括号 `{{ ... }}` 当作 Ruby 管道表达式求值**——一旦复杂 LaTeX 公式出现紧邻嵌套花括号（如 `\frac{{a_1}}{{b_1}}`），Serbea 预处理器就会抛出 Ruby `SyntaxError`！在公式密集章节的 Frontmatter 声明 **`template_engine: none`** 即可彻底绕开模板预处理器，直接交由 Kramdown 内置 `math_engine: mathjax` 无损保护多行 `$$...$$` 为 `\[...\]`（零 `\\\\` 双写改造），仅需在第 5 节对字面量价格转义作 `\\$` 处理。

## 1. 行内公式与中英文混排基线对齐

考察重点：行内公式在中文字号下的缩放比例、上下标是否撑乱行高，以及分数与根号在行内的紧凑度。

- 质能方程 $E = mc^2$ 与欧拉恒等式 $e^{i\pi} + 1 = 0$ 嵌入在连续中文段落中的视觉基线表现。
- 归并排序的平均时间复杂度为 $\mathcal{O}(n \log n)$，而空间复杂度为 $\Theta(n)$；当输入规模满足 $n \ge 2^{16}$ 时，常数因子差异显著。
- 贝叶斯条件概率公式行内排印：$P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}$，以及带根号的欧氏距离 $d(\mathbf{x}, \mathbf{y}) = \sqrt{\sum_{i=1}^{n}(x_i - y_i)^2}$。

## 2. 多行等式对齐推导（`aligned` 环境）

测试 `\begin{aligned} ... \end{aligned}` 多行对齐、积分算子与括号自动缩放 `\left( ... \right)`：

$$
\begin{aligned}
I^2 &= \left( \int_{-\infty}^{+\infty} e^{-x^2}\,\mathrm{d}x \right) \left( \int_{-\infty}^{+\infty} e^{-y^2}\,\mathrm{d}y \right) \\
    &= \iint_{\mathbb{R}^2} e^{-(x^2 + y^2)}\,\mathrm{d}x\,\mathrm{d}y \\
    &= \int_{0}^{2\pi} \int_{0}^{+\infty} e^{-r^2} r\,\mathrm{d}r\,\mathrm{d}\theta \\
    &= 2\pi \cdot \left[ -\frac{1}{2} e^{-r^2} \right]_{0}^{+\infty} = \pi \implies I = \sqrt{\pi}
\end{aligned}
$$

## 3. 矩阵运算与注意力机制（`bmatrix` 环境）

测试缩放点积注意力公式及矩阵乘法排版：

$$
\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V
$$

$$
\mathbf{J}_{\mathbf{f}}(\mathbf{x}) =
\begin{bmatrix}
\dfrac{\partial f_1}{\partial x_1} & \dfrac{\partial f_1}{\partial x_2} & \cdots & \dfrac{\partial f_1}{\partial x_n} \\[6pt]
\dfrac{\partial f_2}{\partial x_1} & \dfrac{\partial f_2}{\partial x_2} & \cdots & \dfrac{\partial f_2}{\partial x_n} \\[4pt]
\vdots & \vdots & \ddots & \vdots \\[4pt]
\dfrac{\partial f_m}{\partial x_1} & \dfrac{\partial f_m}{\partial x_2} & \cdots & \dfrac{\partial f_m}{\partial x_n}
\end{bmatrix}
$$

## 4. 分段函数与优化目标（`cases` 环境）

测试 Huber Loss 分段函数与花括号对齐：

$$
\mathcal{L}_{\delta}(y, \hat{y}) =
\begin{cases}
\dfrac{1}{2}(y - \hat{y})^2, & \text{if } |y - \hat{y}| \le \delta, \\[8pt]
\delta \cdot \left(|y - \hat{y}| - \dfrac{1}{2}\delta\right), & \text{otherwise.}
\end{cases}
$$

## 5. 字面量美元符号 `\$` 转义边界测试

在启用 `$...$` 行内数学公式后，同一段落出现两个价格数字（例如基础套餐 \\$29/月 与专业版 \\$99/月）时，因 Kramdown 将单反斜杠 `\$` 视为普通标点转义并在输出 HTML 时剥离反斜杠，派生文档须写作 `\\$` 才能把字面量转义透传给客户端渲染器；而在反引号代码片段中编写环境变量 `$HOME` 或 `awk '{print $1}'` 则应原样保留，无需反斜杠转义。
