# OfferFit

这是一个纯本地浏览器使用的中文 AI 简历定制网页应用：上传原简历、个人照片和目标岗位 JD 后，在界面里填写 DeepSeek 或 OpenAI 兼容接口配置，系统会分析匹配度，生成岗位定制简历，并支持 36 套中文 A4 模板预览、导出和模拟面试训练。

## 技术栈

- Next.js App Router、TypeScript、Tailwind CSS
- DeepSeek / OpenAI 兼容接口
- PDF、DOCX、TXT 简历解析
- 浏览器本地保存模型配置，不做登录，不做云端数据库保存
- 支持部署到 Cloudflare Workers / 本地 Node.js

## 本地运行

```bash
npm install
npm run dev
```

打开 `/dashboard` 后，在“模型接入”里填写：

- API Key
- 接口地址，默认 `https://api.deepseek.com`
- 模型，默认 `deepseek-v4-flash`

也可以用 `.env.local` 提供默认值：

```bash
DEEPSEEK_API_KEY=
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-v4-flash
```

## 页面

- `/dashboard`：上传简历、上传照片、粘贴 JD、配置 API、分析匹配度、生成并预览、导出 PDF
- `/resume/[id]/preview`：单个模板的示例预览

PDF 导出通过服务端 Playwright 渲染生成，不再依赖浏览器打印。

## Cloudflare 部署

本项目按 Cloudflare Workers + OpenNext 方向配置。首次部署前需要先登录 Cloudflare：

```bash
npx wrangler login
npm run cf:deploy
```

如果只想在 Cloudflare 环境预览：

```bash
npm run cf:preview
```

注意：模型 API Key 由用户在浏览器界面填写并保存在本地 localStorage，不需要写入仓库或 Cloudflare 环境变量。
