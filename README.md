# 音乐直达 · 带网易云后端（Netlify Functions）

这是「自建后端中转」版本：前端网页 + 一个网易云中转接口（Netlify 函数）。

## 文件说明

| 路径 | 作用 |
|------|------|
| `site/` | 前端网页（部署后发布到网站根目录） |
| `netlify/functions/music.mjs` | 网易云中转后端（搜索 + 拿播放地址） |
| `package.json` | 后端依赖（NeteaseCloudMusicApi） |
| `netlify.toml` | Netlify 配置（发布目录、函数目录、接口路由） |

## 部署步骤（GitHub + Netlify，全程免费）

1. **注册 GitHub**（如没有）：https://github.com → Sign up。

2. **新建仓库**：
   - 登录后点右上角「+」→「New repository」
   - 仓库名填 `music-direct`，选 Public，点「Create repository」

3. **上传文件**：
   - 进入新建的仓库，点「Add file」→「Upload files」
   - 打开本文件夹，把**里面的内容**拖进去（注意：是 `deploy` 文件夹里的内容，不是 `deploy` 文件夹本身）
   - 也就是仓库根目录里应该是：`site/`、`netlify/`、`package.json`、`netlify.toml`、`README.md`
   - 点「Commit changes」

4. **连接 Netlify**：
   - 打开 https://app.netlify.com（你已登录）
   - 「Add new site」→「Import an existing project」→「GitHub」
   - 授权后选中 `music-direct` 仓库
   - Netlify 会自动读取 `netlify.toml`，直接点「Deploy」

5. **等部署完成**，得到网址（如 `https://music-direct.netlify.app`），打开即可。

## 工作原理

- 网页搜索时，先请求 `/api/music`（网易云后端）拿完整歌曲；
- 若后端没部署或拿不到结果，自动退回 iTunes 30 秒试听；
- 所以网页即使后端失效也能正常用（只是退化成试听）。

## 可能的问题

- **网易云风控**：NetEase 可能拦截海外服务器（Netlify 在美国），导致搜索返回空。若遇到，可把后端换到有亚洲节点的平台（如 Vercel 香港/新加坡区域）。
- **VIP / 版权歌曲**：部分歌曲网易云接口不给播放地址，会被自动过滤掉，属正常。
- **更新网站**：以后改了 `site/` 里的文件，重新上传到 GitHub 仓库提交，Netlify 会自动重新部署。
