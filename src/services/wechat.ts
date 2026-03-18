import axios from 'axios';
import { WechatLoginResponse } from '../types';

const WECHAT_API_URL = 'https://api.weixin.qq.com/sns/jscode2session';

export async function wechatLogin(code: string): Promise<WechatLoginResponse> {
  const appid = process.env.WECHAT_APPID;
  const secret = process.env.WECHAT_SECRET;

  if (!appid || !secret) {
    throw new Error('Wechat appid or secret not configured');
  }

  const response = await axios.get(WECHAT_API_URL, {
    params: {
      appid,
      secret,
      js_code: code,
      grant_type: 'authorization_code'
    }
  });

  if (response.data.errcode) {
    throw new Error('Wechat API error: ' + response.data.errmsg);
  }

  return {
    openid: response.data.openid,
    session_key: response.data.session_key,
    unionid: response.data.unionid
  };
}