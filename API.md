# Future Super Vision API 文档

## 项目简介

未来展望师小程序后端 API，提供微信登录和未来趋势测算服务。

## 基础信息

- **基础 URL**: `http://localhost:3000/api`
- **Content-Type**: `application/json`
- **认证方式**: Bearer Token

## 接口列表

### 1. 健康检查

检查服务器运行状态。

- **URL**: `GET /health`
- **认证**: 不需要
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "OK",
    "data": {
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

### 2. 微信登录

通过微信小程序 code 获取用户登录态。

- **URL**: `POST /api/auth/wechat`
- **认证**: 不需要
- **请求参数**:
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | code | string | 是 | 微信小程序登录 code |

- **请求示例**:
  ```json
  {
    "code": "wx1234567890"
  }
  ```

- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "Login success",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIs...",
      "user": {
        "id": "uuid",
        "nickname": "用户昵称",
        "avatarUrl": "头像URL"
      }
    }
  }
  ```

- **错误响应**:
  - `400`: 缺少 code 参数
  - `500`: 登录失败

### 3. 生成测算

基于用户表单数据生成未来趋势测算结果。

- **URL**: `POST /api/divination/generate`
- **认证**: 需要 (Bearer Token)
- **请求参数**:
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | nickname | string | 是 | 用户昵称 |
  | birthDate | string | 是 | 出生日期 (YYYY-MM-DD) |
  | gender | string | 是 | 性别: male/female/secret |
  | focus | string | 是 | 关注领域: career/emotion/plan/daily |

- **请求示例**:
  ```json
  {
    "nickname": "小明",
    "birthDate": "1990-01-01",
    "gender": "male",
    "focus": "career"
  }
  ```

- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "Success",
    "data": {
      "id": "divination-uuid",
      "userId": "user-uuid",
      "keyword": "稳步上升",
      "title": "事业趋向 · 稳中见升",
      "summary": "当前阶段整体呈稳步上升趋势，适合稳扎稳打...",
      "tags": ["机遇", "贵人", "突破"],
      "trendText": "近期事业运势稳中有进，关键节点把握得当...",
      "suggestions": [
        "保持当前的工作节奏，不宜冒进",
        "注意与上级的沟通，表达想法要适度",
        "月底可能有新的机会出现，做好准备"
      ],
      "formData": {
        "nickname": "小明",
        "birthDate": "1990-01-01",
        "gender": "male",
        "focus": "career"
      },
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

- **限流**: 每分钟最多 5 次请求
- **错误响应**:
  - `400`: 缺少必填字段
  - `401`: 未授权/Token 无效
  - `429`: 请求过于频繁
  - `500`: 生成失败

### 4. 获取测算历史

获取当前用户的测算历史记录。

- **URL**: `GET /api/divination/history`
- **认证**: 需要 (Bearer Token)
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "Success",
    "data": [
      {
        "id": "divination-uuid",
        "keyword": "稳步上升",
        "title": "事业趋向 · 稳中见升",
        "summary": "当前阶段整体呈稳步上升趋势...",
        "tags": ["机遇", "贵人", "突破"],
        "trendText": "近期事业运势稳中有进...",
        "suggestions": ["建议1", "建议2", "建议3"],
        "formData": {
          "nickname": "小明",
          "birthDate": "1990-01-01",
          "gender": "male",
          "focus": "career"
        },
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
  ```

- **错误响应**:
  - `401`: 未授权/Token 无效
  - `500`: 获取失败

## 环境变量配置

在项目根目录创建 `.env` 文件:

```env
# 服务器配置
PORT=3000
NODE_ENV=development

# 微信小程序配置
WECHAT_APPID=your_wechat_appid
WECHAT_SECRET=your_wechat_secret

# Kimi API 配置
KIMI_API_KEY=your_kimi_api_key
KIMI_API_URL=https://api.moonshot.cn/v1/chat/completions
KIMI_MODEL=moonshot/kimi-k2.5

# JWT 配置
JWT_SECRET=your_random_jwt_secret_key

# 数据库配置
DB_PATH=./data/database.sqlite
```

## 本地开发

```bash
# 安装依赖
npm install

# 开发模式 (热重载)
npm run dev

# 编译
npm run build

# 生产模式
npm start
```

## 部署 (PM2)

```bash
# 使用 PM2 启动
npm run pm2:start

# 停止
npm run pm2:stop

# 重启
npm run pm2:restart
```

## 数据库结构

### users 表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT | 主键，UUID |
| openid | TEXT | 微信 OpenID，唯一 |
| unionid | TEXT | 微信 UnionID |
| nickname | TEXT | 用户昵称 |
| avatarUrl | TEXT | 头像 URL |
| gender | INTEGER | 性别 |
| createdAt | TEXT | 创建时间 |
| updatedAt | TEXT | 更新时间 |

### divinations 表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT | 主键，UUID |
| userId | TEXT | 用户 ID，外键 |
| keyword | TEXT | 核心关键词 |
| title | TEXT | 测算标题 |
| summary | TEXT | 总体摘要 |
| tags | TEXT | 标签，JSON 数组 |
| trendText | TEXT | 趋势解读 |
| suggestions | TEXT | 建议列表，JSON 数组 |
| formData | TEXT | 表单数据，JSON |
| createdAt | TEXT | 创建时间 |

## 错误码说明

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 400 | 请求参数错误 |
| 401 | 未授权，Token 无效或过期 |
| 429 | 请求过于频繁 |
| 500 | 服务器内部错误 |

## 技术栈

- Node.js 18+
- TypeScript
- Express.js
- SQLite3
- JWT 认证
- Axios

## 数据类型定义

### User
```typescript
{
  id: string;
  openid: string;
  unionid?: string;
  nickname?: string;
  avatarUrl?: string;
  gender?: number;
  createdAt: string;
  updatedAt: string;
}
```

### DivinationForm
```typescript
{
  nickname: string;
  birthDate: string;
  gender: 'male' | 'female' | 'secret';
  focus: 'career' | 'emotion' | 'plan' | 'daily';
}
```

### DivinationResult
```typescript
{
  id: string;
  userId: string;
  keyword: string;
  title: string;
  summary: string;
  tags: string[];
  trendText: string;
  suggestions: string[];
  formData: DivinationForm;
  createdAt: string;
}
```