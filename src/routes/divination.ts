import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { generateDivination } from '../services/kimi';
import { getDb } from '../database';
import { ApiResponse, DivinationForm, DivinationResult } from '../types';

const router = Router();

// 生成测算
router.post('/generate', async (req, res) => {
  try {
    const userId = (req as any).userId;
    const form: DivinationForm = req.body;

    // 验证必填字段
    if (!form.nickname || !form.birthDate || !form.focus) {
      return res.status(400).json({
        code: 400,
        message: 'Missing required fields',
        data: null
      });
    }

    // 调用 Kimi 生成结果
    const result = await generateDivination(form);
    
    // 保存到数据库
    const db = getDb();
    const divinationId = uuidv4();
    const now = new Date().toISOString();

    await db.run(
      `INSERT INTO divinations (id, userId, keyword, title, summary, tags, trendText, suggestions, formData, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        divinationId,
        userId,
        result.keyword,
        result.title,
        result.summary,
        JSON.stringify(result.tags),
        result.trendText,
        JSON.stringify(result.suggestions),
        JSON.stringify(form),
        now
      ]
    );

    result.id = divinationId;
    result.userId = userId;

    const response: ApiResponse<DivinationResult> = {
      code: 200,
      message: 'Success',
      data: result
    };

    res.json(response);
  } catch (error: any) {
    console.error('Generate divination error:', error);
    res.status(500).json({
      code: 500,
      message: error.message || 'Generate failed',
      data: null
    });
  }
});

// 获取历史记录
router.get('/history', async (req, res) => {
  try {
    const userId = (req as any).userId;
    const db = getDb();
    
    const records = await db.all(
      'SELECT * FROM divinations WHERE userId = ? ORDER BY createdAt DESC',
      userId
    );

    const results = records.map(record => ({
      id: record.id,
      keyword: record.keyword,
      title: record.title,
      summary: record.summary,
      tags: JSON.parse(record.tags),
      trendText: record.trendText,
      suggestions: JSON.parse(record.suggestions),
      formData: JSON.parse(record.formData),
      createdAt: record.createdAt
    }));

    const response: ApiResponse = {
      code: 200,
      message: 'Success',
      data: results
    };

    res.json(response);
  } catch (error: any) {
    console.error('Get history error:', error);
    res.status(500).json({
      code: 500,
      message: error.message || 'Get history failed',
      data: null
    });
  }
});

export default router;