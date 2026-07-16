# 给特别的你 · Special for You

一个温柔、轻松、可配置的互动式约会邀请网页。把链接发给特别的人，对方可以选择时间、餐饮和活动；提交后，发起者通过密码后台查看结果。

![分享预览](public/og.png)

## 功能

- 九步互动邀请流程，适配手机和桌面
- 会躲开有限次数、最终仍可点击的趣味按钮
- 日期自由填写、餐饮单选、活动多选和补充留言
- 本地草稿保留，返回修改不会丢失内容
- Cloudflare D1 持久化保存提交结果
- `/admin` 密码后台查看结果
- 文案、选项、人物图片和主页链接集中配置
- 分享卡片、减弱动画偏好和基础无障碍支持

## 快速开始

需要 Node.js `>=22.13.0`。

```bash
npm install
cp .env.example .env
npm run dev
```

打开终端显示的本地地址。后台位于 `/admin`。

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
ADMIN_PASSWORD=replace-with-a-strong-password
```

不要提交 `.env`。线上部署时，也要把 `ADMIN_PASSWORD` 设置为秘密环境变量。

## 数据保存

项目使用 Cloudflare D1，逻辑绑定名是 `DB`。数据库结构位于：

- `db/schema.ts`
- `drizzle/0000_black_toxin.sql`

同一浏览器会生成一个本地匿名标识。再次提交时更新原记录，不会反复生成重复结果。项目不要求姓名、手机号、微信或邮箱。

## 部署

项目使用 Vinext，构建产物兼容 Cloudflare Workers。仓库内的 `.openai/hosting.json` 声明了 D1 绑定，可直接交给 Codex Sites 创建站点、数据库和公开链接。

发布时需要：

1. 创建或绑定一个 D1 数据库，绑定名设为 `DB`。
2. 设置秘密环境变量 `ADMIN_PASSWORD`。
3. 执行 `npm run build`。
4. 部署并将访问权限设为公开。

如果不使用 Codex Sites，需要在自己的 Cloudflare Workers 配置中提供同名 D1 绑定。

## 安全边界

后台采用单一密码保护，适合一对一邀请和低风险个人项目，不是完整的多用户认证系统。公开使用时请：

- 使用随机强密码，并只通过秘密环境变量保存
- 不要把后台地址和密码发给被邀请者
- 若面向大量用户，增加限流、正式身份认证和审计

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
