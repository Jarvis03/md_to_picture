# Markdown to Picture (Xiaohongshu)

本地 Web 工具：把 Markdown 自动分页渲染成小红书风格图片，并一键导出 PNG ZIP。

## 功能

- Markdown 输入与实时预览
- 按块分页（不会在段落中间硬切）
- 支持建议张数（系统自动贴近建议值）
- 支持标题/段落/列表/引用/代码块/图片
- 一键导出 `xhs-post-images.zip`，文件名按 `01.png, 02.png...`

## 快速开始

```bash
npm install
npm run dev
```

访问 `http://localhost:5173`。

## 构建

```bash
npm run build
npm run preview
```

## 说明

- 默认尺寸：`1080x1440`（3:4）
- 导出格式：`PNG`
- 建议张数是软约束，内容过多或过少时会提示并自动调整实际张数
