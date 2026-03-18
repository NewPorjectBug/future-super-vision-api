// User type
export interface User {
  id: string;
  openid?: string;
  unionid?: string;
  phone?: string;
  nickname?: string;
  avatarUrl?: string;
  gender?: number;
  createdAt: string;
  updatedAt: string;
}

// Divination form
export interface DivinationForm {
  nickname: string;
  birthDate: string;
  gender: 'male' | 'female' | 'secret';
  focus: 'career' | 'emotion' | 'plan' | 'daily';
}

// Divination result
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

// API Response
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

// WeChat login response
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

// SMS Request
export interface SmsRequest {
  phone: string;
}

// SMS Response
export interface SmsResponse {
  phone: string;
  code?: string;
}

// Phone login request
export interface PhoneLoginRequest {
  phone: string;
  code: string;
}

// WeChat QR login request
export interface WechatQrLoginRequest {
  code: string;
}