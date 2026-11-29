---
title: "01. 专属标注与元数据"
description: "实测 Bridgetown 2.2 的 config/initializers.rb Ruby DSL、Serbea {%@ Callout %} 组件指令、Kramdown {: .callout} 与 ==mark== 扩展及 GFM Alerts 退化表现。"
---

# 01. 专属标注与元数据（`Bridgetown::Component` + Serbea + Kramdown）

不同静态网站生成器对“提示框 / 标注（Callouts / Admonitions）”和页面元数据的语法约定存在显著分歧。本文件由标准 GFM 母版派生适配至 **Bridgetown (`bridgetown@2.2.2` + `serbea@2.4.1` + `kramdown@2.6.1`)**。

## 1. Frontmatter 元数据与 `config/initializers.rb` 作用域机制

相比 Jekyll 依赖静态 YAML `_config.yml`，Bridgetown v2.2 将站点配置升级为纯正的 **`config/initializers.rb` Ruby DSL**，同时完整保留极简 YAML 头信息，并支持按需在单页声明 `template_engine` 覆盖引擎：

- **当前页标题字段**：`title: "01. 专属标注与元数据"`
- **页面摘要字段**：`description: "..."`
- **派生观察点**：通过在 `config/initializers.rb` 中声明 `config.defaults` 全局注入 `layout: "default"`，普通文档无需重复声明布局；更实用的是，Bridgetown 支持在单篇文档头信息设置 `template_engine: none` 彻底跳过模板预处理器（用于保护重度 LaTeX 公式页），甚至支持 `ruby_in_front_matter` 在头信息中直接执行动态计算。

## 2. 标准提示语义块（Kramdown IAL vs `Bridgetown::Component` + Serbea）

Bridgetown 兼具**轻量属性修饰**与**强类型 Ruby 视图组件**两套原生武器库，并且内置猴子补丁为 Kramdown GFM 额外增加了 ==双等号行内荧光笔标记（`mark_highlighting: true`）== 语法：

> **默认信息提示块（Kramdown IAL 属性列表）**：沿袭 Kramdown 招牌 `{: .callout .callout-info}` 行内属性列表，无需包裹任何 HTML 标签即可为生成的 `<blockquote>` 挂载语义类名；每个子模块均独立维护 `main`（源码）与 `page`（构建产物）双分支。
{: .callout .callout-info}

> **性能优化建议（Kramdown `{: .callout-tip}` + 原生 `<mark>` 扩展）**：Kramdown IAL 100% 在 Ruby 构建期完成属性注入，且 Bridgetown 默认扩展了 ==零插件 `<mark>` 高亮语法==（注意：该补丁同时匹配双冒号定界符，正文中书写框架语法示例时务必包裹在反引号代码片段内以防误触发）。
{: .callout .callout-tip}

{%= render Callout.new(type: "warning", title: "Zeitwerk 自动加载 Bridgetown::Component（render Callout.new do ... end）") do %}
对比 Jekyll 只能在 Liquid `include` 属性字符串中艰难拼接并转义双引号，Bridgetown 通过 **Zeitwerk (`2.8.3`)** 自动加载 `src/_components/callout.rb` 组件类，直接用原生 Ruby `do ... end` 块捕获多行 Markdown 内容并在 `callout.serb` 内经 `{% raw %}{{ content | markdownify }}{% endraw %}` 管道渲染！
{% end %}

{%@ Callout type: "danger", title: "Serbea @Callout 组件指令语法糖与分支覆盖警告" do %}
Serbea (`2.4.1`) 独创了 `@` 组件调用指令——编写 `{% raw %}{%@ Callout type: "danger", title: "..." do %}{% endraw %}` 即可在编译期自动展开为 `render Callout.new(...)`（注意属性值内部不可直接包含 `%}` 闭合符）；自动化流水线向 `page` 分支推送 `output/` 构建产物时会启用 `force_orphan: true`，切勿在 `page` 分支直接手工修改代码！
{% end %}

## 3. 可折叠详情容器（Kramdown `markdown="1"` + Serbea `raw` 保护块）

与 Jekyll 相同，Kramdown 默认跳过块级 HTML 内部语法，在原生 `<details>` 上补充 `markdown="1"` 即可激活内部 Rouge 代码块与公式解析；当代码块内需要原样展示 Serbea 模板定界符时，使用 `raw` / `endraw` 保护块包裹即可安全豁免求值：

<details markdown="1">
<summary>点击展开查看 Bridgetown Serbea 组件与 Kramdown IAL 折叠容器源码结构</summary>

{% raw %}
```markdown
> Kramdown 行内属性列表（IAL）与 ==Bridgetown 原生荧光标记==。
{: .callout .callout-tip}

{%@ Callout type: "warning", title: "Serbea 组件标题" do %}
多行 **Markdown** 正文直接写入 Ruby 块内，无需转义引号！
{% end %}
```
{% endraw %}

除了 Rouge 语法高亮代码块，声明 `markdown="1"` 后的折叠容器内同样支持列表、表格与数学公式 $f(x) = x^2 + 1$。

</details>

## 4. GitHub 风格引用警报（GFM Alerts）跨框架直通测试

以下三段**保持母版原文一字不改**！实测可见：由于 Bridgetown 2.2 底层同样依赖停更于 2019 年的 `kramdown-parser-gfm@1.1.0`（早于 GitHub 2023 年推出的 Alerts 规范），未加装自定义 AST 转换器时会与 Jekyll 一致**退化为普通 `<blockquote>` 引用块并原样露出 `[!NOTE]` / `[!CAUTION]` 字符串**：

> [!NOTE]
> 这是一段标准的 GitHub Flavored Markdown `[!NOTE]` 警报文本，用于检验各生成器对母版语法的零改造直通能力。

> [!IMPORTANT]
> 跨平台迁移 Markdown 文档时，是否原生兼容 `> [!IMPORTANT]` 与 `> [!WARNING]` 直接决定了母版文档的派生改造成本。

> [!CAUTION]
> 若目标生成器未内置 GFM Alert 解析器（如 VuePress v1、Starlight / SveltePress / Vocs 默认配置、MkDocs Material 未开扩展、Docsify v4 旧插件），上方标记会退化为普通引用块并原样露出 `[!CAUTION]` 字符串。
