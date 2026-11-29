---
title: "05. 高阶代码块与语法高亮"
description: "实测 Bridgetown 2.2 SiteBuilder 自定义 rouge_code Helper（支持 Ruby Range [3, 7..9] 行高亮）、Kramdown 围栏代码块与 Rouge 4.7.0 diff 着色。"
---

# 05. 高阶代码块与语法高亮（`SiteBuilder` Ruby Helper + Rouge `4.7.0`）

技术文档中超过 40% 的篇幅由代码块构成，但标准 CommonMark / GitHub Flavored Markdown **仅定义了围栏语言标识（```` ```ts ````）**，并未定义文件名标题栏、指定行高亮、带语法着色的行级 Diff 以及多语言 Tab 代码组。本文件由标准 GFM 母版派生适配至 **Bridgetown (`bridgetown@2.2.2` + `serbea@2.4.1` + `rouge@4.7.0`)**。

## 1. 代码块文件名标题栏与基础语法高亮（`SiteBuilder` Helper vs 围栏块）

深入阅读 `bridgetown-core@2.2.2` 源码可发现一个极具代表性的分叉演进细节：Bridgetown 虽保留了自 Jekyll 分叉而来的 `Bridgetown::Tags::HighlightBlock`，但该类**仅注册为旧式 Liquid 标签，且分叉早于 Jekyll 4 的 `mark_lines` 特性**（只支持 `linenos`）。而在现代 Bridgetown 体系中，借助招牌 **`SiteBuilder`（`plugins/builders/code_highlight_builder.rb`）** 仅需 25 行纯 Ruby 即可注册 Serbea `rouge_code` 助手，同时优雅支持 `filename:` 标题栏与 `HTMLTable` 行号列：

{%= rouge_code "typescript", filename: "scripts/resolve-route.ts", linenos: true do %}{% raw %}
export interface RouteContext {
  basePath: string
  slug: string
  cleanUrls: boolean
}

export function formatDocRoute(ctx: RouteContext): string {
  const prefix = ctx.basePath.endsWith('/') ? ctx.basePath : `${ctx.basePath}/`
  const normalized = ctx.slug.replace(/^\/+|\/+$/g, '')
  if (!normalized || normalized === 'index') return prefix
  return ctx.cleanUrls ? `${prefix}${normalized}/` : `${prefix}${normalized}.html`
}
{% endraw %}{% end %}

对比下方保持母版纯净写法的标准 ```` ```ts ```` 围栏块（由 Kramdown 默认调用 Rouge 静态分词，输出 `.language-ts.highlighter-rouge`）：

```ts
export function isCleanDirectoryRoute(route: string): boolean {
  return route.endsWith('/') && !route.endsWith('/index.html')
}
```

## 2. 关键行聚焦与高亮（原生 Ruby `Range` 参数 `[3, 7..9]`）

在 Jekyll 4 的 Liquid `highlight` 标签中，`mark_lines="3 7 8 9"` 受限于正则解析器而**不支持连字符范围简写**；而在 Bridgetown 的 Serbea 模板中，参数本身就是真正的 Ruby 表达式——直接传入 **`mark_lines: [3, 7..9]`** 即可利用 Ruby 原生 `Range` 展开并驱动 `Rouge::Formatters::HTMLLineHighlighter` 为第 `3` 行与第 `7–9` 行注入 `<span class="hll">`：

{%= rouge_code "json", filename: "bench.config.json", linenos: true, mark_lines: [3, 7..9] do %}{% raw %}
{
  "id": "ssg-benchmark",
  "routeStyle": "clean",
  "strictZeroCdn": true,
  "markdown": {
    "mathEngine": "katex",
    "diagramEngine": "mermaid",
    "lineHighlight": true,
    "codeTransformers": ["diff", "focus"]
  }
}
{% endraw %}{% end %}

## 3. 代码增删对比着色（Rouge `diff` 词法分析器）

与 Jekyll 一脉相承，Bridgetown 底层 Rouge 内置 `Rouge::Lexers::Diff` 处理标准 ```` ```diff ```` 围栏块，将删除行包裹为 `<span class="gd">`、新增行包裹为 `<span class="gi">`（兼容 GitHub 原版写法，但不保留底层 TypeScript 语法高亮）：

```diff
 export function mountSubsite(baseDir: string, subPath: string): string | null {
-  const cleanRel = decodeURIComponent(subPath).replace(/\.\./g, '')
-  return `${baseDir}/${cleanRel}`
+  const resolvedBase = path.resolve(baseDir)
+  const target = path.resolve(resolvedBase, decodeURIComponent(subPath).replace(/^\/+/, ''))
+  return target.startsWith(`${resolvedBase}${path.sep}`) ? target : null
 }
```

## 4. 多语言运行时命令组（Kramdown `<details markdown="1">` 零脚本折叠组）

在不额外引入前端 Web Components / Stimulus 控制器的纯静态基准场景下，使用声明了 `markdown="1"` 的原生 `<details>` 折叠组即可零 JS 实现多语言工具链命令切换（注意 Ruby 分支此处要求 **Ruby 3.3+**）：

<details markdown="1" open>
<summary>Ruby 3.3+ (<code>Gemfile</code> · Bridgetown 2.2)</summary>

```bash
bundle install && bundle exec bridgetown build
```

</details>

<details markdown="1">
<summary>Node.js (<code>package.json</code>)</summary>

```bash
npm ci && npm run build
```

</details>

<details markdown="1">
<summary>Deno 2 (<code>deno.json</code>)</summary>

```bash
deno task build
```

</details>

<details markdown="1">
<summary>Python (<code>requirements.txt</code>)</summary>

```bash
pip install -r requirements.txt && sphinx-build -b dirhtml . _build/dirhtml
```

</details>

## 5. 五大底层高亮与交互沙盒引擎能力对照小结

| 高亮 / 沙盒引擎代表 | 典型采用框架 | 构建期零运行时 JS | 原生行号 / 行高亮 | 保留词法着色的 Diff / 特色能力 |
| :--- | :--- | :--- | :--- | :--- |
| **Shiki / Expressive Code / Twoslash** | VitePress、Starlight、Fumadocs、Nextra、Rspress、**Vocs**、**SveltePress**、Jupyter Book v2 | ✅ 纯静态内联样式 | ✅ `{1,3-5}` / `[!code hl]` / `[svp! hl]` | ✅ `// [!code ++]`；Vocs 内置 `@vocs/twoslash-rust` 静态类型悬浮推导 |
| **交互式组件沙盒 (Live Code)** | **dumi** (React/Umi)、**SveltePress** (`svelte live`) | ⚡ 按需水合交互岛 | ✅ 内置源码展开面板 | ⚡ dumi 默认将 `tsx` 编译为实时组件（纯静态展示反而须加 `\| pure`）；SveltePress 直接运行 `$state` |
| **Prism.js** | Docusaurus、VuePress、Eleventy (plugin)、Gatsby | ✅ 静态 Token 类名 | ✅ `{1,3-5}` / 魔法注释 | ⚠️ 需配 diff-highlight 插件 |
| **Pygments / Rouge / Skylighting** | MkDocs Material、**Zensical**、Sphinx、Pelican、Jekyll、**Bridgetown**、**Quarto** | ✅ 编译期静态直出 | ✅ Bridgetown Serbea `[3, 7..9]` / `hl_lines` | ⚠️ 仅标准 `diff` 块红绿 |
| **Chroma / Giallo / Syntect / hljs** | Hugo (Chroma)、Zola (Giallo)、**Shiroa** (Typst `syntect` + `zebraw`)、**Antora** / mdBook (hljs) | ✅ (mdBook/Antora 为 hljs) | ✅ `zebraw` `hl: (3, 7)` / Antora `<1>` 气泡 | ✅ Shiroa `@preview/zebraw` 纯 Typst 保留词法着色 Diff；Antora 原生 `<1>` 行尾气泡注解 |
