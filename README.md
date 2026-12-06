# YANG FAN — Portfolio V5.0

原 Work V4.1、About、WHIZZ 视觉及页面素材保留，新增一个常驻的音乐外壳。首页 `/` 默认显示 Work；`/work/` 作为旧入口兼容；`/about/`、`/work/whizz/` 保持可访问。站内链接在同一个顶层页面切换独立 iframe，保留原页面 CSS、JS 及独立滚动，不销毁背景音乐。

## 音乐
Cat Walk · Arulo，与 Work V4.1 使用同一在线 MP3 地址、26% 音量、循环播放。访客首次点击播放后，当前标签页内的站内切换不会中断音乐。刷新、关闭标签页或直接新开标签页并不保证连续播放。音乐依赖 CDN 和浏览器网络。来源说明见 `work/MUSIC-CREDITS.txt`。

## 上传
优先使用单独的 V5 更新包，只上传其中的文件到现有 GitHub 仓库根目录，保留路径。其余原始文件无需重新上传。不需要删除已有的 work/whizz、assets、about 等目录。

## 本地测试
在解压后的项目根目录启动 `python3 -m http.server 8000`，打开 `http://localhost:8000/`。不要通过 file:// 双击测试跨页音乐，因为本地文件协议限制跨 iframe 访问。

## 后续维护
- `index.html`、`shell.js`、`shell.css` 是常驻外壳，不要用 About 或 Work 页面覆盖根 index.html。
- `shell-entry.js` 是直接访问子页时的入口桥接。
- Work 原页面在 `work/index.html`；About 在 `about.html` 与 `about/index.html`，可运行 `python sync_about.py` 同步（不会再覆盖根首页）；WHIZZ 在 `work/whizz/index.html`。
- Playground 尚未提供源码，当前点击入口只显示 coming soon 提示。以后将其文件放到 `playground/`，加入 `shell.js` 的 ROUTES 并从 pending 移除对应路径，同时在该页面 head 加入 `<script src="../shell-entry.js"></script>`。新项目详情页也按此方式接入。
- 该方案属于同源 iframe 外壳，并非 React SPA。每页自身滚动和动画可独立工作；跨页滚动及浏览器历史由外壳负责。
