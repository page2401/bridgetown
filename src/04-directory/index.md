---
title: "04. 目录结构与路由取舍"
description: "实测 Bridgetown 2.2 的 src/ → output/ 物理隔离（彻底告别 Jekyll exclude 黑名单）、base_path 子路径解耦与 url_for 编译期死链校验。"
---

# 04. 目录结构与路由取舍（`src/` 物理隔离 + `url_for` 编译期校验）

作为 Jekyll 在现代 Ruby 3.3+ 时代的架构重构分支，**Bridgetown v2.2** 最直观的目录工程进化就是终结了 Jekyll 自 2008 年延续至今的“仓库根目录混居扫描”历史包袱：

1. **`src/` → `output/` 天然物理隔离（零 `exclude:` 黑名单）**：
   - 在 Jekyll 中，整个仓库根目录默认都是站点源，一旦漏在 `_config.yml` `exclude` 数组中登记 `README.md`、`Gemfile`、`Rakefile` 或 `vendor/`，这些工程文件就会被误编译进最终发布的 `_site/`；
   - Bridgetown 默认将站点源严格收敛在 **`src/`** 目录下（构建产物输出至 `output/`），仓库根目录的 `README.md`、`Gemfile`、`Rakefile`、`config/initializers.rb` 与 `plugins/` 天然处于扫描范围之外，**无需编写哪怕一行 `exclude` 黑名单**。
2. **`base_path "/bridgetown"` 的路由与落盘解耦**：
   - 在 `config/initializers.rb` 中声明 `base_path "/bridgetown"` 后，`resource.relative_url` 与 `relative_url()` 会自动注入 `/bridgetown/...` 子路径前缀（区别于 Jekyll 中 `page.url` 不含 `baseurl` 的割裂设计），而写入磁盘时 `Bridgetown::Resource::Destination` 会自动剥离前缀保持 `output/` 扁平结构，方便直接推送至 GitHub Pages `page` 孤儿分支。
3. **`src/_data/nav.yml` 数据侧边栏与 Serbea `url_for()` 编译期死链校验**：
   - 侧边栏统一由 `src/_data/nav.yml` 驱动，`src/04-directory/nested/` 内部零控制文件污染；
   - 文档内链通过 Serbea 管道调用 `{% raw %}{{ url_for("04-directory/nested/01-order-and-url.md") }}{% endraw %}`，编译期自动解析 `permalink "pretty"` 与 `base_path`，一旦目标文档缺失或改名立即抛出 `ArgumentError: Could not find document` 阻断构建！

## 嵌套子文档入口（经 `url_for()` 编译期死链校验）

- [进入子文档 A：排序前缀与 URL 纯净度权衡]({{ url_for("04-directory/nested/01-order-and-url.md") }})
- [进入子文档 B：多级子目录与侧边栏同步机制]({{ url_for("04-directory/nested/02-sidebar-sync.md") }})
