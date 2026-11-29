# Bridgetown (`v2.2.2`) 静态网站生成基准子站

本仓库为 [`page2401.github.io`](https://github.com/page2401/page2401.github.io) 多生成器横向对比工作台的 **Bridgetown (`2.2.2` "Verdant River City" · Ruby 3.3+ + Serbea + SiteBuilder + Kramdown + Rouge)** 派生子模块（挂载路径 `/bridgetown/`）。

## 核心栈与精确锁定版本 (`Gemfile`)

- **Ruby 运行时要求**：`Ruby >= 3.3.0`（实测基于 `Ruby 3.3.6`）
- **核心生成器与构建器**：`bridgetown` `2.2.2` + `bridgetown-core` `2.2.2` + `bridgetown-builder` `2.2.2`
- **模板与组件引擎**：`serbea` `2.4.1` + `streamlined` `0.6.2` + `zeitwerk` `2.8.3` + `signalize` `1.3.1` + `liquid` `5.4.0`
- **Markdown 与代码高亮**：`kramdown` `2.6.1` + `kramdown-parser-gfm` `1.1.0` + `rouge` `4.7.0`
- **本地离线前端资源与检索**：`src/assets/vendor/` 内置 `katex@0.19.1`（含 `auto-render.min.js` 与 `woff2` 字体）与 `mermaid@12.3.0`；构建期由 `plugins/builders/search_index_builder.rb` 自动生成 `output/search_index.json` 全文离线检索索引，严格零外部 CDN 请求

## 本地构建与预览

```bash
bundle config set --local path 'vendor/bundle'
bundle install
bundle exec bridgetown build
```

构建产物输出至 `output/`（因源码位于 `src/`，根目录 `README.md`、`Gemfile`、`Rakefile` 天然隔离无需 `exclude`），线上由 `.github/workflows/deploy-page.yml` 自动构建并强制推送至孤儿分支 `page`。
