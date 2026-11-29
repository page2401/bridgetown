---
title: "00. 概览与版本档案 (Bridgetown v2.2)"
description: "Jekyll 现代 Ruby 3.3+ 演进分支 Bridgetown (v2.2.2 · Serbea 2.4 + SiteBuilder + Component + Kramdown) 基准实测子站。"
---

# Bridgetown (`2.2.2` · Modern Ruby 3.3 + Serbea) 基准实测子站

本子模块由主仓 `page2401.github.io/docs/` 标准 GFM 母版**最小化派生适配**而来，实测 2020 年自 Jekyll 4 分叉重塑的现代 Ruby Web 与静态站点框架 **Bridgetown (`bridgetown@2.2.2` "Verdant River City")** 在 **Ruby `3.3.6` 强制现代运行时**、**Serbea (`2.4.1`) 管道组件模板**、**`config/initializers.rb` 纯 Ruby 配置 DSL**、**Zeitwerk (`2.8.3`) 自动加载 `Bridgetown::Component`** 以及 **`SiteBuilder` 构建期插件体系**下的真实工程表现，并与同源鼻祖 **Jekyll (`4.4.1`)** 形成深度对照。

<div class="hero-grid">
  <div class="hero-card">
    <h3><a href="{{ url_for('01-annotations.md') }}">01. 专属标注与元数据 →</a></h3>
    <p>对比 Kramdown <code>{: .callout}</code>、Bridgetown 扩展 <code>==荧光标记==</code> 与 Zeitwerk 自动加载的 <code>Bridgetown::Component</code> + Serbea <code>{% raw %}{%@ Callout %}{% endraw %}</code> 指令。</p>
  </div>
  <div class="hero-card">
    <h3><a href="{{ url_for('02-diagrams.md') }}">02. 流程图与时序图 →</a></h3>
    <p>通过单页 <code>template_engine: none</code> 零开销直通母版三段 Mermaid 围栏块，挂载本地 <code>mermaid@12.3.0</code> 随深浅色重绘。</p>
  </div>
  <div class="hero-card">
    <h3><a href="{{ url_for('03-math.md') }}">03. 数学公式排版 →</a></h3>
    <p>实测开启 <code>template_engine: none</code> 阻断 Serbea 抢占嵌套双花括号 <code>{% raw %}{{{% endraw %}</code>，配合 Kramdown <code>math_engine</code> 与本地 <code>katex@0.19.1</code>。</p>
  </div>
  <div class="hero-card">
    <h3><a href="{{ url_for('04-directory/index.md') }}">04. 目录结构与路由取舍 →</a></h3>
    <p>以 <code>src/</code> → <code>output/</code> 物理目录隔离彻底告别 Jekyll 根级混居与 <code>exclude:</code> 黑名单，搭配 <code>url_for()</code> 编译期死链校验。</p>
  </div>
  <div class="hero-card">
    <h3><a href="{{ url_for('05-code-blocks.md') }}">05. 高阶代码块与语法高亮 →</a></h3>
    <p>揭秘 Bridgetown 分叉遗留的 Liquid <code>highlight</code> 局限，并以 25 行 <code>SiteBuilder</code> Ruby Helper 实现原生 <code>Range</code>（<code>[3, 7..9]</code>）行高亮。</p>
  </div>
</div>

## Bridgetown v2.2 vs Jekyll v4.4 核心架构演进实测对照

| 工程维度 | Jekyll (`4.4.1`) 经典范式 | Bridgetown (`2.2.2`) 现代重塑 | 实测工程收益与边界 |
| :--- | :--- | :--- | :--- |
| **Ruby 运行时下限** | 兼容旧版 Ruby `3.2`（需手动补齐 `csv`/`logger`/`base64`/`webrick`） | **强制要求 `Ruby >= 3.3.0`**（`gemspec` 内置声明 `csv`/`base64`/`bigdecimal`） | 拥抱 YJIT / Prism 现代 Ruby 3.3+ 生态，免手写标准库补丁 Gem |
| **目录物理隔离** | 仓库根目录平铺扫描 → `_site/`，须手写 `exclude:` 屏蔽 `README.md`/`Gemfile` | **`src/` 源码根 → `output/` 产物根** | 根级 `README.md`、`Gemfile`、`Rakefile`、`config/` 天然隔离，零 `exclude` 样板 |
| **配置与插件体系** | 静态 `_config.yml` + 零散 `Liquid::Tag` | **`config/initializers.rb` Ruby DSL + `SiteBuilder` (`plugins/builders/`)** | 编译期 30 行 Ruby 即可直出 `output/search_index.json` 全文离线索引 |
| **模板与组件模型** | 锁死 `liquid@4.0.4` 无逻辑模板 + `_includes/*.html` 字符串传参 | **Serbea `2.4.1`（Ruby ERB + `\|` 管道 + `{% raw %}{%@ Comp %}{% endraw %}`）+ `Bridgetown::Component`** | Zeitwerk 自动加载 `src/_components/callout.rb`，原生支持 `do ... end` 多行块捕获 |
| **子路径 `base_path`** | `baseurl: "/jekyll"`（`page.url` 不含前缀，需手动拼 `relative_url`） | **`base_path "/bridgetown"`**（`resource.relative_url` 自动内聚前缀且 `output/` 保持扁平） | 静态文件落盘自动剥离 `base_path` 前缀，直接推至 GitHub Pages 孤儿分支零嵌套冲突 |
| **CSS 与服务端栈** | 内置 `jekyll-sass-converter`（需顶部双空行 `---` 触发编译）+ WEBrick | 移除内置 Sass 耦合（推荐原生现代 CSS 或 esbuild）+ **Roda `3.110` / Rack `3.2`** | 纯标准 CSS 零预处理器包袱；需要动态路由时可一键 `init :ssr` 切换 Roda 全栈模式 |

## 精确锁定版本档案（`Gemfile` + 本地静态资源）

实测发现：与 `jekyll@4.4.1` 被锁死在 `liquid ~> 4.0` 不同，**`bridgetown-core@2.2.2` 已平滑升级至 `liquid@5.4.0` 并默认主推自家基于 Erubi 构建的 `serbea@2.4.1` 模板引擎**；但在语法高亮侧，Bridgetown 与 Jekyll 一样仍声明 `rouge (>= 3.0, < 5.0)`，锁定在 `rouge@4.7.0`。全站公式字体、图表脚本与全文检索索引均同源离线托管，零外部 CDN 请求：

| 依赖包 / 资源名称 | 精确锁定版本 | 在本子站中的职责与实测边界 |
| :--- | :--- | :--- |
| `bridgetown` / `bridgetown-core` / `bridgetown-builder` | `2.2.2` | 现代 Ruby 3.3+ 静态与全栈生成器核心、Resource 内容引擎与 `SiteBuilder` 插件框架 |
| `serbea` / `streamlined` | `2.4.1` / `0.6.2` | 融合 ERB Ruby 执行力与 Liquid `{% raw %}{{ val \| filter }}{% endraw %}` 管道语法的新一代模板引擎及组件层 |
| `zeitwerk` / `signalize` | `2.8.3` / `1.3.1` | 自动加载 `src/_components/*.rb` Ruby 组件类，并为局部模板缓存提供响应式信号追踪 |
| `kramdown` / `kramdown-parser-gfm` | `2.6.1` / `1.1.0` | Markdown 解析内核（Bridgetown 额外注入 `mark_highlighting` 补丁原生支持 `==荧光标记==`） |
| `rouge` | `4.7.0` | 纯 Ruby 构建期代码语法高亮器（受 `< 5.0` 约束锁定于 `4.7.0`，经 `SiteBuilder` 扩展支持 `Range` 行高亮） |
| `liquid` / `roda` | `5.4.0` / `3.110.0` | 升级版 Liquid 5 兼容层（供旧标签过渡）与基于 Rack 3.2 的轻量级 Roda Web 路由内核 |
| `katex` / `mermaid` (`src/assets/vendor/`) | `0.19.1` / `12.3.0` | 同源离线托管 `katex.min.js`、`auto-render.min.js`、`woff2` 字体与 `mermaid.min.js` |
