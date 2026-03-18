// 用户数据类型
export interface User {
  id: string;
  openid: string;
  unionid?: string;
  nickname?: string;
  avatarUrl?: string;
  gender?: number;
  createdAt: string;
  updatedAt: string;
}

// 测算表单数据
export interface DivinationForm {
  nickname: string;
  birthDate: string;
  gender: 'male' | 'female' | 'secret';
  focus: 'career' | 'emotion' | 'plan' | 'daily';
}

// 测算结果数据
export interface DivinationResult {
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

// API 响应格式
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

// 微信登录响应
export interface WechatLoginResponse {
  openid: string;
  session_key: string;
  unionid?: string;
}

// JWT Payload
export interface JwtPayload {
  userId: string;
  openid: string;
}