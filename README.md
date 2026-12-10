# koldblog

基于 Hexo 的静态博客，使用自定义 Ink 主题。

## 本地开发

```sh
npm install
npm run server
```

构建与启动预览时会自动清理 Hexo 渲染缓存，避免沿用旧的提示块标题。修改 Markdown 解析脚本后，请重新启动预览服务器：

```sh
npm run build
npm run server
```

## 部署到自有服务器与 GitHub 备份

写作流程不变：在 `source/_posts/` 或 `source/_shuoshuo/` 写完后，执行一条命令即可构建、上线到 `kasumi`（`https://blog.redkold.xin`），并自动将最新源码备份推送到 GitHub 的 `source` 分支：

```sh
npm run deploy
# 可选：自定义本次 GitHub 备份提交说明
npm run deploy -- "发布新文章"
```

- 服务器静态文件位于 `kasumi:~/apps/koldblog`，由 `~/apps/fatloss-journal/Caddyfile` 中的 Caddy 容器提供 HTTPS 与静态托管。
- 如只需同步服务器、不推 GitHub，可执行 `npm run deploy:server`。
- GitHub 仓库 `RedKold/redkold.github.io` 的 `main` 分支仅保留用于将 `https://redkold.github.io/*` 自动跳转到 `https://blog.redkold.xin/*` 的迁移页，请勿覆盖。

提示块解析回归测试：`node --test tests/callouts.test.js`。

## 静谧阅读风格

视觉调整位于 `themes/ink/source/css/serenity.css`，在原主题样式之后加载。
日间使用暖纸与雾青，夜间使用深松绿；首页展示本地 Poppin’Party 星空合影，背景保留原图色彩与人物轮廓。
背景的模糊、透明度和饱和度可通过 `themes/ink/_config.yml` 调整。

## Markdown 提示块

支持大小写及 `>[!note]`、`> [! note]` 两种写法。标记后同一行的文字作为标题，有无空格均可，如 `>[!note]自定义标题`。只有标题留空时才使用默认的“注释”“图注”等类型名称；自定义标题不会在正文重复显示。

```markdown
> [!note] **温故而知新**
> 正文可以包含链接、列表、公式和图片。
>
> - 一个列表项

> [!tip]- 点击展开
> 默认收起的内容。

> [!important]+ 重点
> 默认展开，也可以手动折叠。

> [!note] 外层
>
> > [!question] 嵌套问题
> > 内层正文。
```

支持 note / info、tip / hint、important / summary / abstract、warning、danger / caution / error / failure / bug、success / done / check、question / faq、example、update / todo、help、figure 等类型。未知类型保留为普通引用。

原有 `{% note type %}…{% endnote %}` 和 `subnote` 标签继续支持，代码示例内的提示块标记不会被转换。

## 图片阅览

文章、普通内容页和说说中的图片可点击放大，支持：

- 加减按钮、滚轮、双击与触屏双指缩放；缩放后拖动查看。
- 左右按钮、方向键或触屏左右滑动切换图片。
- Esc 或关闭按钮退出，焦点返回原图片；原图链接可独立打开。
- 延迟加载正文图片，图片说明优先采用 title、可读 alt 或所在提示块标题。
- Obsidian 的 `![说明|400](url)` 宽度标记；文件名不显示为图注。

图片添加 `class="no-zoom"` 可以禁用阅览增强；指向其他页面的图片链接保留导航行为。
