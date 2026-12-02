# 给特别的你 · Special for You

一个温柔、轻松、可配置的互动式线下邀约网页。把链接发给朋友或喜欢的人，对方可以选择时间、餐饮和活动；也可以上传一张照片，在本地变成页面里的小人。在正式模式中，发起者可以通过密码后台查看结果，也可以把每份新回复发到自己的邮箱。

本项目参加了 **2026 Qoder 高校创造力大赛 · LifeHack 赛道**。

![分享预览](public/og.png)

## 在线体验

**公开演示：<https://special-for-you-bz68wjh3scq.qoder.zone>**

演示站是纯静态页面，不连接数据库，也不会调用提交接口。第一次进入会看到一段简短说明；页面顶部始终标注「演示模式 · 不保存、不发送」，走完整流程后可以重新体验。开场页还可以上传一张照片，把默认人物换成自己的照片小人；照片只在浏览器本地处理。

> 演示站与任何个人正式站是两个独立部署。你在演示站填写的内容不会进入任何人的后台。

## 这是什么

- 九步互动邀请流程：开场、邀请信、时间、餐饮、活动、留言、确认、送出、结束
- 会躲开有限次数、最终仍可点击的趣味按钮
- 演示版照片小人：上传照片后在浏览器内裁成圆头像，和手绘身体组成贴纸；自用正式版只显示默认人物
- 日期只接受明天及以后，也支持自由填写；餐饮和活动都可多选，也都可不选
- 补充留言可留空；确认页会把未选项显示为「都可以，你来安排」
- 手机与桌面自适应，支持键盘操作和减弱动画偏好
- 文案、选项、人物图片和主页链接集中在一个配置文件里
- 两种数据模式：公开演示不保存；正式模式用 Cloudflare D1 保存结果，并可发送邮件通知

## 三种运行方式

| 方式 | 命令 / 环境变量 | 数据行为 | 后台 |
| --- | --- | --- | --- |
| 本地静态演示 | `npm run dev:demo` | 无数据库、无密钥、无提交接口 | 无 |
| 部署演示 | `APP_MODE=demo` | 不创建本地标识、不保存草稿、不调用提交接口 | `/admin` 返回 404 |
| 正式模式 | `APP_MODE=live` + D1 | 草稿保存在访客浏览器；提交写入该部署自己的 D1，可选发送邮件 | `/admin` 可用 |

公开演示和正式收集务必使用两个独立部署，不要共用同一个 D1 数据库。

## 本地运行

需要 Node.js `>=22.13.0`。

```bash
npm install

# 只体验公开演示：不需要 .env、数据库或 API key
npm run dev:demo
```

打开终端显示的本地地址即可。演示模式的页面顶部会显示「演示模式 · 不保存、不发送」。

如果想运行完整正式模式（含 D1 和后台）：

```bash
cp .env.example .env
# 在 .env 中设置 APP_MODE=live 和 ADMIN_PASSWORD
npm run dev
```

后台位于 `/admin`。默认不发信；正式发信需要 Cloudflare 邮件绑定和已验证域名，配置见文末「正式站邮件通知」。

## 构建与验证

```bash
npm test          # vinext 构建 + 服务端/配置/演示隔离测试
npm run lint      # ESLint
npm run test:demo # 构建 dist-demo 并检查静态产物
```

静态演示的构建与预览：

```bash
npm run build:demo   # 输出到 dist-demo/
npm run preview:demo # 本地预览构建结果
```

## 个性化

编辑 [`config/invitation.ts`](config/invitation.ts)：

- 网站标题、简介和个人主页
- 开场、邀请、确认、结束和成功页文案
- 食物与活动选项、活动最多选择数
- 趣味按钮躲避次数

替换人物图片时保持文件名不变：

- `public/character.webp`：页面实际加载的默认人物图（当前 42 KB）
- `public/character.png`：高清源图，供后续重新导出
- `public/og.png`：分享卡片横图

公开演示的访客可以在开场页点「上传照片，变成小人」，把默认人物换成自己的照片贴纸。照片在浏览器内用 Canvas 裁成方形头像，和页面自带的手绘身体合成，不会上传到服务器，也不会写入浏览器存储；刷新页面或重新体验后恢复默认人物。建议使用一张清晰的单人正面照，当前裁切会取图片中心偏上的方形区域，不提供手动调整。

`config.site.profileUrl` 留空时，正式模式成功页不会显示主页按钮。

## 部署到 Qoder Sites（公开演示）

Qoder Sites 提供静态托管，不支持 Cloudflare Workers 和 D1。因此这里只部署**纯静态演示**，正式模式仍保留为 Cloudflare Workers + D1 的部署方式。

1. 构建静态产物：`npm run build:demo`，输出目录为 `dist-demo/`。
2. 在 Qoder 中把这个项目作为站点发布，站点目录选择项目根目录，网页目录选择 `dist-demo`。
3. 不需要配置 Function、数据库或任何 Secret。
4. 发布后将访问权限设为公开，得到形如 `https://special-for-you-xxxx.qoder.zone` 的链接。

`dist-demo/` 中的 `index.html` 使用相对路径，可直接部署在任何静态托管上；不要把项目根目录当作网页目录。

## 部署正式模式（Cloudflare）

自用版本支持只保存回复、通过密码后台查看，不需要邮件。免费测试站部署步骤见 [`docs/cloudflare-test-deployment.md`](docs/cloudflare-test-deployment.md)。自用版本不显示照片上传入口。

正式模式依赖 Cloudflare Workers + D1，不能由 Qoder Sites 承载。仓库内的 `.openai/hosting.json` 声明了 `DB` 绑定，也可以在 Cloudflare 上自行配置：

1. 创建或绑定 D1 数据库，绑定名设为 `DB`。
2. 设置 `APP_MODE=live`。
3. 设置秘密环境变量 `ADMIN_PASSWORD`。
4. 执行 `npm run build`，部署 Worker 并将访问权限设为公开。

数据库结构见 `db/schema.ts` 和 `drizzle/0000_black_toxin.sql`。同一浏览器会生成一个本地匿名标识，再次提交时更新原记录。访客不需要填写姓名、手机号、微信或邮箱。

查看结果时打开 `https://你的站点/admin`，输入该部署设置的 `ADMIN_PASSWORD`。

### 邮件通知（可选）

当前提交接口使用 Cloudflare Email Service 和 D1 待发队列，配置见文末「正式站邮件通知」。免费测试站不绑定 `INVITATION_EMAIL`，也不配置补发定时任务，只保存回复。

原有 `lib/submission-email.ts` 保留供参考，当前提交接口不再调用 Resend。

## 已验证 / 未验证

已在本地构建和公开演示上验证：

- Chrome 桌面 1440×900 与移动端 390×844（DevTools 设备模拟）完整走通九步流程、重新体验、演示说明回看
- 照片上传、换一张、恢复默认和无效文件提示；照片小人在开场、邀请信和成功页持续显示，桌面与手机无横向溢出
- 上传照片前后都没有 `/api/` 请求，`localStorage` / `sessionStorage` 为空
- 键盘 Enter 操作、步骤切换后的焦点移动、日期输入
- 日期下限为本地时间的明天；今天和过去日期会提示并阻止进入下一步
- 餐饮与活动都可多选、可取消到 0 项，确认页会显示未选兜底文案；手机端计数在操作按钮上方可见
- `prefers-reduced-motion: reduce` 下滚动改为即时、动画缩短
- Qoder Sites 的手机端角标与「下一步」按钮保持间距，未遮挡按钮
- 邮件主题、纯文本正文、HTML 结构和 HTML 转义已用本地 mock 验证；未配置时返回 `skipped`
- 无横向溢出；`npm test`、`npm run lint`、`npm run test:demo` 通过

另已验证 Cloudflare 站点的 HTTPS 页面、完整表单提交、D1 保存、后台登录页和错误密码保护。

尚未验证：

- Safari、Firefox 和真实手机上的表现
- 真实手机相册/相机选图及 HEIC 等格式的兼容性
- 真实 Resend 邮件投递（本次没有 API key，只用 mock 验证了请求内容）
- 后台正确密码由站点所有者自行输入验证；真实手机兼容性以实际测试为准。

## 安全边界

访客上传的照片只在浏览器内存中处理（Canvas 裁剪后以 Data URL 显示），不会发送给服务器，也不会写入 `localStorage` / `sessionStorage`。公开演示本身不包含提交接口、数据库或邮件密钥。

后台采用单一密码保护，适合一对一邀请和低风险个人项目，不是完整的多用户认证系统。公开使用时请使用随机强密码、只通过秘密环境变量保存，并且不要把后台地址和密码发给被邀请者。若要面向大量用户，应增加限流、正式身份认证和审计。

## 项目结构

```text
app/                  页面、交互流程与 API
config/invitation.ts  主要个性化配置
demo/                 静态演示入口
db/                   D1 数据结构
drizzle/              数据库迁移
public/               人物图、分享图与图标
tests/                构建与演示隔离测试
vite.demo.config.ts   静态演示构建配置
worker/               Cloudflare Worker 入口
```

## License

[MIT](LICENSE)

## 正式站邮件通知

直接部署到自己的 Cloudflare Workers 时，可以让访客确认提交后自动把完整回复发到你的邮箱。演示模式和「暂未继续」不发信。现有的 Sites 部署和默认本地开发仍可保存回复，默认不开启邮件。

1. 在 [Cloudflare Email Service](https://developers.cloudflare.com/email-service/get-started/send-emails/) 启用发信域名，并[验证收件邮箱](https://developers.cloudflare.com/email-service/configuration/destination-addresses/)。发件地址应属于已启用的域名。
2. 创建名为 `special-for-you` 的 D1 数据库。使用现有 D1 时，填入其数据库名称和 ID。
3. 构建并通过 Wrangler 发布，随后设定发件地址、收件地址和后台密码。三个值由 Wrangler 交互读取。

   ```sh
   INVITATION_D1_DATABASE_ID=你的数据库ID npm run build
   npx wrangler deploy
   npx wrangler secret put INVITATION_EMAIL_FROM --name special-for-you
   npx wrangler secret put INVITATION_EMAIL_TO --name special-for-you
   npx wrangler secret put ADMIN_PASSWORD --name special-for-you
   ```

   如果数据库名不同，在构建时同时设置 `INVITATION_D1_DATABASE_NAME`。部署会配置名为 `INVITATION_EMAIL` 的发信绑定和每两分钟运行一次的重试任务。数据库表会按需初始化。
4. 在 Workers 控制台绑定正式域名。用实际收件邮箱测试一份正式邀请，再从大陆手机微信中确认页面能打开、可以提交并且邮箱收到完整回复。

邮件内容随回复一起入库。发信失败时会退避重试，最多尝试六次，并在 Worker 日志中留下任务编号和尝试次数。如果 Cloudflare 接受了邮件但 Worker 未能记录成功状态，后续重试仍有可能重复投递。
