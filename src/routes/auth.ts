import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { wechatLogin } from '../services/wechat';
import { generateToken } from '../utils/jwt';
import { getDb } from '../database';
import { ApiResponse, User } from '../types';

const router = Router();

// 微信登录
router.post('/wechat', async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        code: 400,
        message: 'Missing code',
        data: null
      });
    }

    // 调用微信接口获取 openid
    const wechatData = await wechatLogin(code);

    const db = getDb();
    
    // 查找或创建用户
    let user = await db.get('SELECT * FROM users WHERE openid = ?', wechatData.openid);
    
    if (!user) {
      const now = new Date().toISOString();
      const userId = uuidv4();
      
      await db.run(
        'INSERT INTO users (id, openid, unionid, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)',
        [userId, wechatData.openid, wechatData.unionid || null, now, now]
      );
      
      user = await db.get('SELECT * FROM users WHERE id = ?', userId);
    }

    // 生成 JWT
    const token = generateToken({
      userId: user.id,
      openid: user.openid
    });

    const response: ApiResponse = {
      code: 200,
      message: 'Login success',
      data: {
        token,
        user: {
          id: user.id,
          nickname: user.nickname,
          avatarUrl: user.avatarUrl
        }
      }
    };

    res.json(response);
  } catch (error: any) {
    console.error('Wechat login error:', error);
    res.status(500).json({
      code: 500,
      message: error.message || 'Login failed',
      data: null
    });
  }
});

export default router;