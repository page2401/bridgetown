---
title: "嵌套子页 A：排序前缀与 URL 纯净度权衡"
---

# 嵌套子页 A：排序前缀与 URL 纯净度权衡

在母版目录 `docs/04-directory/nested/` 中，文件名使用 `01-order-and-url.md` 以保证在 Git 与代码编辑器中按阅读先后顺序排列。派生至 Bridgetown 2.2（`permalink "pretty"`）后，物理路径 `src/04-directory/nested/01-order-and-url.md` 确定性映射为干净目录路由 `/bridgetown/04-directory/nested/01-order-and-url/`，并通过 Serbea `url_for()` 助手在编译期强校验内部链接。

- [返回《04. 目录结构与路由取舍》]({{ url_for("04-directory/index.md") }})
- [下一篇：《嵌套子页 B：多级子目录与侧边栏同步机制》]({{ url_for("04-directory/nested/02-sidebar-sync.md") }})
