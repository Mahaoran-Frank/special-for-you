# Cloudflare 自用站部署（不发邮件）

自用版本由 Cloudflare Workers 承载页面和 API，D1 保存回复。
发起者在 `/admin` 输入后台密码查看时间、餐饮、活动和留言。
默认人物固定，照片上传入口只在演示版显示。

数据库不包含预置回复；部署验证产生的测试记录应在验证结束后清理。
邮件代码保留为可选能力，本部署方式不启用发信或定时补发，无需购买域名。

## 首次创建测试资源

需要 Node.js 22.13 或更新版本，以及自己的 Cloudflare 账号。

```sh
npm ci
./node_modules/.bin/wrangler login
./node_modules/.bin/wrangler whoami
./node_modules/.bin/wrangler d1 create special-for-you-test --update-config=false
```

记录命令返回的 `database_id`，在下一步替换占位值。
首次部署时若提示创建 `workers.dev` 子域名，按终端提示设置即可。

## 构建与部署

每次构建都会重新生成配置。请先使用测试 D1 构建，再生成关闭邮件的独立测试配置，
不要直接部署默认的正式邮件配置。

```sh
INVITATION_D1_DATABASE_ID=替换为自己的测试数据库ID \
INVITATION_D1_DATABASE_NAME=special-for-you-test npm test

node --input-type=module <<'JS'
import fs from 'node:fs';
const config = JSON.parse(fs.readFileSync('dist/server/wrangler.json', 'utf8'));
if (config.d1_databases?.[0]?.database_name !== 'special-for-you-test') {
  throw new Error('请先使用测试 D1 数据库重新构建');
}
config.name = 'special-for-you-test';
config.workers_dev = true;
delete config.send_email;
delete config.triggers;
fs.writeFileSync('dist/server/wrangler.test.json', JSON.stringify(config, null, 2));
JS

./node_modules/.bin/wrangler deploy --dry-run --config dist/server/wrangler.test.json
./node_modules/.bin/wrangler deploy --config dist/server/wrangler.test.json
./node_modules/.bin/wrangler secret put ADMIN_PASSWORD --config dist/server/wrangler.test.json
```

后台密码在 Wrangler 交互提示中输入，不写入源码、提交记录或聊天。
数据库表会在首次请求时初始化。数据库和密码配置完成后，才将链接发给访客。

后续更新时重复构建、生成测试配置和部署即可，通常不需要重新设置密码。

## 验证与查看回复

```sh
npm run lint
npm run test:demo
./node_modules/.bin/wrangler d1 execute special-for-you-test --remote \
  --config dist/server/wrangler.test.json \
  --command 'SELECT id, submission_time, invitation_status FROM submissions ORDER BY id DESC LIMIT 5'
```

打开 Wrangler 输出的 HTTPS 地址完成一份测试表单，再打开同一地址的 `/admin`，
输入自己设置的密码核对结果。也可通过上面的只读 D1 查询确认记录已保存。

新地址首次启用可能需要等待 HTTPS 生效；本项目部署时曾短暂遇到 TLS 握手失败，随后恢复。
大陆手机微信的访问和提交应从聊天中的实际链接进行验证，桌面浏览器测试不能代替该步骤。

## 已完成的验证

- `npm test`：应用构建及 6 项测试通过。
- `npm run lint`、`npm run test:demo` 通过。
- 测试配置的 Wrangler 发布预检和实际部署成功。
- 公网 HTTPS 页面完成完整表单流程，远程 D1 核对四项回复内容。
- 线上无效提交返回 400，错误后台密码返回 401，后台登录页正常。
- 测试流程未创建邮件待发队列表；发信绑定和补发定时任务均已移除。

登录凭证、数据库回复、浏览器草稿、构建产物和本地测试备份不提交到 Git。
