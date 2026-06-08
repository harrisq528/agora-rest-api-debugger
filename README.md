# Agora REST API Debugger

一个从 Agora Solutions 演示仓库精简出的 REST API 调试工具。

## 保留能力

- 媒体服务 REST API 调试
- 对话式 AI REST API 调试
- 实时转译翻译 REST API 调试
- Customer Key / Customer Secret Basic Auth 代理
- 请求参数编辑、响应查看、curl 复制
- RTC Token 自动填充（需要配置 App Certificate）

## 本地运行

```bash
cp apps/portal/.env.example apps/portal/.env.local
pnpm install
pnpm dev
```

默认访问 `http://localhost:3000`。

## 环境变量

```bash
NEXT_PUBLIC_AGORA_APP_ID=your_app_id
AGORA_APP_CERTIFICATE=your_app_certificate
```

Customer Key 和 Customer Secret 在调试页面中临时输入，不会写入项目配置。

## 校验

```bash
pnpm type-check
pnpm build
```

## Docker

```bash
docker build -t agora-rest-api-debugger .
docker run --rm -p 3000:3000 \
  -e NEXT_PUBLIC_AGORA_APP_ID=your_app_id \
  -e AGORA_APP_CERTIFICATE=your_app_certificate \
  agora-rest-api-debugger
```
