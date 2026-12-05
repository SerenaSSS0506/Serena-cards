# Serena字卡

基于言序 mochi 二改。原作者：小红书 @言序（1842523578）、抖音 @言序（58334080131）。免费使用，原项目许可见 [LICENSE](site/LICENSE)。

本次改动：删除入站问卷与原版应用锁、内置字卡密码锁；新增每次打开、刷新和从历史缓存恢复时显示的入站密码。保留系统预设字卡、词典与互动内容、原作者署名、免责声明和本地数据存储。用户已声明取得作者公开部署授权。

## 本机运行

安装 Node.js 后，在此目录执行 `npm start`，打开 http://localhost:8080 。仅在当前电脑提供服务。

## GitHub Pages

将本目录上传到自己的 GitHub 仓库（建议仓库名 `Serena-cards`；GitHub 仓库名仅支持英文字母、数字、点、下划线和连字符，`Serena字卡` 可用作显示名称和仓库描述）。分支使用 `main`。

仓库 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**。推送后，本项目的 `.github/workflows/pages.yml` 将发布 `site/`。网站地址由 Actions 的 Deploy 步骤返回。

网站为纯静态应用，不需要后端、数据库、密钥或付费服务器。必须通过 HTTPS 或 localhost 打开才能使用离线安装功能。所有聊天数据保存在使用者浏览器内，注意自行导出备份。

`site/README.md` 为原项目说明，描述的是原版；本版本的操作以此文档为准。

入站密码为 `0506`，不保存放行状态。GitHub Pages 是静态托管，前端密码只能阻挡日常进入，不能作为服务端身份认证或保护公开源码。
