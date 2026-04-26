# AGENT.md

## 项目概述

这是一个基于 `React + TypeScript + Vite` 的本地 Web 工具，用于将 Markdown 内容自动分页，渲染为适合小红书风格发布的图片，并导出为 PNG ZIP。

当前默认能力包括：

- Markdown 输入与实时预览
- 按块分页，尽量避免在段落中间硬切
- 根据建议张数自动选择更合适的排版密度
- 导出为连续命名的 PNG 图片 ZIP

## 启动与构建

```bash
npm install
npm run dev
npm run build
npm run preview
npm run check
```

本地开发地址默认是 `http://localhost:5173`。

## 目录结构

```text
src/
  App.tsx                      页面主流程，串联输入、分页、预览、导出
  main.tsx                     应用入口
  styles.css                   全局样式
  components/
    MarkdownCard.tsx           单页卡片渲染
  lib/
    exportImages.ts            导出图片与 ZIP
    markdownBlocks.ts          Markdown 分块
    pagination.ts              分页与密度策略
    sampleMarkdown.ts          示例内容
    types.ts                   共享类型定义
```

## 核心流程

1. 在 `App.tsx` 中读取 Markdown 输入。
2. 通过 `splitMarkdownIntoBlocks` 将内容拆成块。
3. 通过 `paginateMarkdownBlocks` 按风格密度估算分页结果。
4. 使用 `MarkdownCard` 渲染每一页预览。
5. 调用 `exportPagesAsZip` 导出 PNG 压缩包。

## 开发约定

- 优先保持“分页稳定”与“导出结果可用”，再做视觉优化。
- 新增 Markdown 能力时，优先检查是否会破坏现有分块和分页估算逻辑。
- 涉及页面尺寸、字体大小、留白、密度策略的修改，优先集中在 `src/lib/pagination.ts` 和样式层处理。
- UI 文案默认使用中文，与当前产品定位保持一致。
- 新增工具函数时，尽量放入 `src/lib/`，并保持纯函数风格，便于测试和复用。
- 如需新增配置项，先补充 `src/lib/types.ts` 中的类型定义，再接入页面状态。

## 修改建议

- 做功能改动时，先确认影响的是“输入解析”“分页策略”“卡片渲染”还是“图片导出”中的哪一层。
- 如果用户反馈分页不合理，优先排查 `getBlockWeight`、`packPages`、`pickBestProfile` 这几个函数。
- 如果用户反馈导出异常，优先检查 DOM 引用收集、图片生成库调用、ZIP 打包逻辑。

## 当前默认参数

- 画布尺寸：`1080 x 1440`
- 比例：`3:4`
- 默认主题：`magazine`
- 默认密度模式：`dense`
- 默认建议张数：`6`
- 导出格式：`png`
- ZIP 文件名：`xhs-post-images.zip`

## 后续可扩展方向

- 支持多主题模板
- 支持自定义封面页与结束页
- 支持图片、代码块、引用块的更精细分页策略
- 支持导出 JPEG / 单张下载 / 批量模板配置
