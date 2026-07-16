# 给特别的你 · Special for You

一个温柔、轻松、可配置的互动式约会邀请网页。把链接发给特别的人，对方可以选择时间、餐饮和活动；提交后，发起者通过密码后台查看结果。

![分享预览](public/og.png)

## 在线体验

[打开在线演示](https://special-for-you-demo.frank1020.chatgpt.site)。演示站顶部会显示“演示模式”，可以走完整流程，但不会保存草稿、提交内容或提供后台。

> 演示站与 Frank 的个人正式站是两个独立部署。你在演示站填写的内容不会进入任何人的后台。

## 功能

- 九步互动邀请流程，适配手机和桌面
- 会躲开有限次数、最终仍可点击的趣味按钮
- 日期自由填写、餐饮单选、活动多选和补充留言
- 本地草稿保留，返回修改不会丢失内容
- Cloudflare D1 持久化保存提交结果
- `/admin` 密码后台查看结果
- 文案、选项、人物图片和主页链接集中配置
- 分享卡片、减弱动画偏好和基础无障碍支持

## 两种运行模式

| 模式 | 环境变量 | 适合用途 | 数据行为 | 后台 |
| --- | --- | --- | --- | --- |
| 演示模式 | `APP_MODE=demo` | 公开展示、让别人体验模板 | 不创建本地标识、不保存草稿、不调用提交接口 | `/admin` 返回 404 |
| 正式模式 | `APP_MODE=live` | 自己发送邀请并收集结果 | 草稿保存在访客浏览器；提交写入该部署自己的 D1 | `/admin` 可用 |

每个部署都使用自己的环境变量和 D1 数据库。把这个模板部署到你的账户后，访客数据只会进入你自己的数据库，不会发送到模板作者或演示站。

## 快速开始

需要 Node.js `>=22.13.0`。

```bash
npm install
cp .env.example .env
npm run dev
```

打开终端显示的本地地址。后台位于 `/admin`。

默认 `.env.example` 使用正式模式。如果只想本地展示，把 `.env` 改成：

```env
APP_MODE=demo
```

发布前运行：

```bash
npm test
```

## 三步完成个性化

### 1. 修改文字与选项

编辑 [`config/invitation.ts`](config/invitation.ts)：

- 网站标题、简介和个人主页
- 开场、邀请、结束和成功页文案
- 食物与活动选项
- 活动最多选择数
- 趣味按钮躲避次数

### 2. 替换人物图片

替换以下文件，保持文件名不变即可：

- `public/character.png`：页面人物图，建议正方形 PNG
- `public/og.png`：微信、Slack 等场景使用的横版分享图

### 3. 设置后台密码

复制 `.env.example` 为 `.env`，设置一个强密码：

```env
APP_MODE=live
ADMIN_PASSWORD=replace-with-a-strong-password
```

不要提交 `.env`。线上部署时，也要把 `ADMIN_PASSWORD` 设置为秘密环境变量。

## 数据保存

只有正式模式会保存数据。项目使用 Cloudflare D1，逻辑绑定名是 `DB`。数据库结构位于：

- `db/schema.ts`
- `drizzle/0000_black_toxin.sql`

同一浏览器会生成一个本地匿名标识。再次提交时更新原记录，不会反复生成重复结果。项目不要求姓名、手机号、微信或邮箱。

查看结果时，打开你自己的部署地址并在末尾加 `/admin`，例如 `https://你的站点.example/admin`，然后输入该部署设置的 `ADMIN_PASSWORD`。

## 部署

项目使用 Vinext，构建产物兼容 Cloudflare Workers。仓库内的 `.openai/hosting.json` 声明了 D1 绑定，可直接交给 Codex Sites 创建站点、数据库和公开链接。

发布时需要：

1. 创建或绑定一个 D1 数据库，绑定名设为 `DB`。
2. 设置 `APP_MODE=live`。
3. 设置秘密环境变量 `ADMIN_PASSWORD`。
4. 执行 `npm run build`。
5. 部署并将访问权限设为公开。

如果不使用 Codex Sites，需要在自己的 Cloudflare Workers 配置中提供同名 D1 绑定。

如果只发布展示页，将 `APP_MODE` 设为 `demo`。这时页面不会写入 D1，提交 API 会返回 403，后台页面和后台 API 均不可用。建议把展示页与真正收集邀请结果的站点分别部署为两个项目，像本仓库的在线演示一样隔离。

## 安全边界

后台采用单一密码保护，适合一对一邀请和低风险个人项目，不是完整的多用户认证系统。公开使用时请：

- 使用随机强密码，并只通过秘密环境变量保存
- 不要把后台地址和密码发给被邀请者
- 若面向大量用户，增加限流、正式身份认证和审计
- 不要把同一个数据库绑定同时用于公开演示站和正式站

## 项目结构

```text
app/                  页面与 API
config/invitation.ts  主要个性化配置
db/                   D1 数据结构
drizzle/              数据库迁移
public/               人物图与分享图
worker/               Cloudflare Worker 入口
```

## License

[MIT](LICENSE)
