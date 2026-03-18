# Future Super Vision API

未来超级展望师 - 后端 API 服务

## 功能特性

- 微信小程序登录（code2Session）
- Kimi AI 测算生成
- JWT 用户认证
- SQLite 数据存储
- 请求限流保护

## 技术栈

- Node.js + Express
- TypeScript
- SQLite3
- Axios
- JWT

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 .env.example 为 .env

```bash
cp .env.example .env
```

编辑 .env 文件，填写以下配置：

```
# 微信小程序配置（必填）
WECHAT_APPID=your_wechat_appid
WECHAT_SECRET=your_wechat_secret

# Kimi API 配置（必填）
KIMI_API_KEY=your_kimi_api_key

# JWT 密钥（必填，随机字符串）
JWT_SECRET=your_random_secret_key
```

### 3. 开发模式运行

```bash
npm run dev
```

### 4. 生产构建

```bash
npm run build
npm start
```

## API 接口文档

### 1. 微信登录

```http
POST /api/auth/wechat
Content-Type: application/json

{
  "code": "wechat_login_code"
}
```

响应：
```json
{
  "code": 200,
  "message": "Login success",
  "data": {
    "token": "jwt_token",
    "user": {
      "id": "user_id",
      "nickname": "nickname",
      "avatarUrl": "avatar_url"
    }
  }
}
```

### 2. 生成测算

```http
POST /api/divination/generate
Authorization: Bearer {token}
Content-Type: application/json

{
  "nickname": "小明",
  "birthDate": "1995-05-20",
  "gender": "male",
  "focus": "career"
}
```

响应：
```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "id": "divination_id",
    "keyword": "蓄势而发",
    "title": "事业趋向 · 稳中见升",
    "summary": "总体摘要...",
    "tags": ["事业上升期", "宜稳不宜急", "本周重心明确"],
    "trendText": "趋势解读...",
    "suggestions": ["建议1", "建议2", "建议3"],
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 3. 获取历史记录

```http
GET /api/divination/history
Authorization: Bearer {token}
```

## 部署指南

### PM2 部署

```bash
npm install -g pm2
npm run build
npm run pm2:start
```

### Docker 部署

```bash
docker build -t future-super-vision-api .
docker run -d -p 3000:3000 --env-file .env future-super-vision-api
```

## 小程序端配置

修改小程序请求地址：

```typescript
// src/services/api.ts
const API_BASE_URL = 'https://your-domain.com/api';
```

## License

MIT