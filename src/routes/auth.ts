import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { wechatLogin } from '../services/wechat';
import { generateToken } from '../utils/jwt';
import { getDb } from '../database';
import { ApiResponse } from '../types';

const router = Router();

// Store SMS codes in memory
const smsCodeStore: Map<string, string> = new Map();

// WeChat login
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

    const wechatData = await wechatLogin(code);
    const db = getDb();
    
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
          avatarUrl: user.avatarUrl,
          phone: user.phone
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

// Send SMS code
router.post('/sms', async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        code: 400,
        message: 'Invalid phone number',
        data: null
      });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    smsCodeStore.set(phone, code);
    
    console.log(`SMS code for ${phone}: ${code}`);

    const response: ApiResponse = {
      code: 200,
      message: 'SMS sent successfully',
      data: { 
        phone,
        ...(process.env.NODE_ENV !== 'production' && { code })
      }
    };

    res.json(response);
  } catch (error: any) {
    console.error('SMS error:', error);
    res.status(500).json({
      code: 500,
      message: error.message || 'Failed to send SMS',
      data: null
    });
  }
});

// Phone login
router.post('/phone', async (req, res) => {
  try {
    const { phone, code } = req.body;

    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        code: 400,
        message: 'Invalid phone number',
        data: null
      });
    }

    if (!code || code.length !== 6) {
      return res.status(400).json({
        code: 400,
        message: 'Invalid verification code',
        data: null
      });
    }

    const storedCode = smsCodeStore.get(phone);
    if (storedCode !== code) {
      return res.status(400).json({
        code: 400,
        message: 'Invalid verification code',
        data: null
      });
    }

    smsCodeStore.delete(phone);
    const db = getDb();
    
    let user = await db.get('SELECT * FROM users WHERE phone = ?', phone);
    
    if (!user) {
      const now = new Date().toISOString();
      const userId = uuidv4();
      
      await db.run(
        'INSERT INTO users (id, phone, nickname, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)',
        [userId, phone, `User${phone.slice(-4)}`, now, now]
      );
      
      user = await db.get('SELECT * FROM users WHERE id = ?', userId);
    }

    const token = generateToken({
      userId: user.id,
      openid: user.openid || ''
    });

    const response: ApiResponse = {
      code: 200,
      message: 'Login success',
      data: {
        token,
        user: {
          id: user.id,
          nickname: user.nickname,
          avatarUrl: user.avatarUrl,
          phone: user.phone
        }
      }
    };

    res.json(response);
  } catch (error: any) {
    console.error('Phone login error:', error);
    res.status(500).json({
      code: 500,
      message: error.message || 'Login failed',
      data: null
    });
  }
});

// WeChat QR login (PC)
router.post('/wechat-qr', async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        code: 400,
        message: 'Missing code',
        data: null
      });
    }

    const wechatData = await wechatLogin(code);
    const db = getDb();
    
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
          avatarUrl: user.avatarUrl,
          phone: user.phone
        }
      }
    };

    res.json(response);
  } catch (error: any) {
    console.error('Wechat QR login error:', error);
    res.status(500).json({
      code: 500,
      message: error.message || 'Login failed',
      data: null
    });
  }
});

export default router;