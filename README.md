# AI 超级玩家活动报名

活动页为 `https://builderclub.io/event/superplayer`，访问主域根路径会跳转到活动页。名单管理入口为 `https://builderclub.io/event/superplayer/admin`。网页保留原型的 3D 手柄、体验场景、报名表和邀请函。页面及导出的海报、邀请函使用系统字体。原型位于 `prototype/h5`。

项目使用 React、Vite、Cloudflare Workers Static Assets 和 D1。一次中小型活动可以从 Workers Free 和 D1 Free 开始，服务量受当期免费额度限制。 [Workers 定价](https://developers.cloudflare.com/workers/platform/pricing/) · [D1 定价](https://developers.cloudflare.com/d1/platform/pricing/)

## 本地开发和测试

在项目根目录执行。使用 Node.js 22.13 或更新版本。

```sh
npm ci
cp .env.example .env
openssl rand -hex 32
```

把最后一条命令输出填进 `.env` 的 `ADMIN_KEY`。本地测试时其余项可以留空。

```sh
npm run db:local
npm run dev
```

打开终端打印的地址，默认是 `http://127.0.0.1:8787/event/superplayer`。开发命令先构建前端，再启动本地 Worker。改前端后可在另一个终端跑 `npm run build` 并刷新。首次运行的迁移与开发服务器共用 `.wrangler` 下的本地 D1。

- 用测试称呼和微信号或手机号报名，选择兴趣并勾选同意。确认获得邀请函，刷新后仍能看到邀请函，并试一次保存图片。
- 用相同联系方式重复报名，确认提示已报名。在 `/event/superplayer/admin` 输入本地口令，确认名单、报名时间和 CSV。用错误口令验证名单无法读取。
- 打开页尾的「查看活动海报」，核对二维码。它始终指向正式站点，本地测试和发布用同一份二维码。
- 报名截止时间在 [活动配置](src/shared/event.ts) 的 `registrationClosesAt`。如果在报名截止后做本地回归，可在本地把 `registrationClosesAt` 临时改到未来，测试后恢复。

## 首次部署到 Cloudflare

1. 在 Cloudflare 确认 `builderclub.io` 的 Zone 已激活，且和 Worker、D1 位于同一个账号。此项目通过 Custom Domain 接管整个主域。若绑定时提示已有冲突的 DNS 记录，先在 Dashboard 确认该记录用途，再处理冲突。 [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
2. 在 `.env` 填写 `CLOUDFLARE_ACCOUNT_ID`、`CLOUDFLARE_API_TOKEN` 和 `PRODUCTION_ADMIN_KEY`。Token 使用自定义权限。账号级授予 **Workers Scripts Write**（或 Worker **Editor**）和 **D1 Write**，Zone 级授予 **Zone Read** 和 **Workers Routes Write**，资源范围限定为目标账号与 `builderclub.io`。再运行一次 `openssl rand -hex 32` 生成独立的生产管理口令。 [Workers 权限](https://developers.cloudflare.com/workers/authorization/workers/) · [Wrangler 环境变量](https://developers.cloudflare.com/workers/wrangler/system-environment-variables/)
3. 核对登录账号并创建生产数据库。创建只需做一次。

   ```sh
   npx wrangler whoami
   npx wrangler d1 create builderclub-superplayer
   ```

4. 把返回的 `database_id` 填进 [wrangler.jsonc](wrangler.jsonc) 的 `d1_databases`，替换全零占位值。数据库 ID 是资源标识，运维凭证和管理口令则留在已忽略的 `.env`。
5. 应用生产迁移，再部署。

   ```sh
   npm run db:remote
   npm run deploy
   ```

   部署脚本只将 `PRODUCTION_ADMIN_KEY` 上传为 Worker Secret `ADMIN_KEY`。`CLOUDFLARE_API_TOKEN` 用于 Wrangler 认证。以后有新迁移时先跑 `npm run db:remote`，再跑 `npm run deploy`。轮换管理口令时，更新 `.env` 中的生产口令并重新部署。

6. 打开主域确认跳转。检查活动页、海报扫码和管理入口。管理页会显示口令表单，服务端只有在口令正确时才返回名单。部署后一时无法打开主域时，在 Cloudflare 检查 Worker 的 **Domains & Routes** 和证书状态。

## 二维码与活动内容

内置海报使用 `public/registration-qr.png`。发布地址变更时，同步更新 [路由常量](src/shared/paths.ts)、[Wrangler 配置](wrangler.jsonc) 和 [二维码命令](package.json)，再执行 `npm run qr`。已导出的海报需要重新导出；已有独立宣传图则用新二维码更新后再发布。

## 亲子射箭小游戏工作坊

报名页为 `https://builderclub.io/event/webgame1`，管理页为 `https://builderclub.io/event/webgame1/admin`。管理页沿用现有管理口令，名单和 CSV 按活动区分。工作坊截止时间在 [活动配置](src/shared/archery.ts) 的 `registrationClosesAt`。已有数据库完成初始迁移后，本活动可直接用 `npm run deploy` 发布。
