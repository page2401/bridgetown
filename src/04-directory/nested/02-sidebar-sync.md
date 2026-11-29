---
title: "嵌套子页 B：多级子目录与侧边栏同步机制"
---

# 嵌套子页 B：多级子目录与侧边栏同步机制

在纯 Markdown 母版仓库中，新增一篇子目录文档无需修改任何外部配置文件；而在 Bridgetown 2.2 中，由于不绑定特定文档主题框架，最清晰的工程范式是在 `src/_data/nav.yml` 维护结构化导航树（由 `src/_layouts/default.serb` 渲染并对比 `resource.relative_url` 高亮当前路由），从而让 `src/04-directory/nested/` 保持纯粹内容目录、零额外索引文件侵入。

- [返回上一篇：《嵌套子页 A：排序前缀与 URL 纯净度权衡》]({{ url_for("04-directory/nested/01-order-and-url.md") }})
- [返回《04. 目录结构与路由取舍》]({{ url_for("04-directory/index.md") }})
