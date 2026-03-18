import axios from 'axios';
import { DivinationForm, DivinationResult } from '../types';

const KIMI_API_URL = process.env.KIMI_API_URL || 'https://api.moonshot.cn/v1/chat/completions';
const KIMI_MODEL = process.env.KIMI_MODEL || 'moonshot/kimi-k2.5';

export async function generateDivination(form: DivinationForm): Promise<DivinationResult> {
  const apiKey = process.env.KIMI_API_KEY;
  
  if (!apiKey) {
    throw new Error('Kimi API key not configured');
  }

  const focusMap: Record<string, string> = {
    career: '事业成长',
    emotion: '情感关系',
    plan: '近期规划',
    daily: '今日启示'
  };

  const genderMap: Record<string, string> = {
    male: '男',
    female: '女',
    secret: '保密'
  };

  const prompt = `你是一位精通东方智慧的"未来展望师"，擅长以东方哲学为灵感，结合现代心理学，为用户提供有温度的趋势解读和行动建议。

请根据以下用户信息，生成一份专属的未来展望报告：

【用户信息】
- 昵称：${form.nickname}
- 出生日期：${form.birthDate}
- 性别：${genderMap[form.gender]}
- 当前关注领域：${focusMap[form.focus]}

【输出要求】
请以 JSON 格式返回以下字段：
{
  "keyword": "核心关键词（2-4字，有东方韵味）",
  "title": "标题（如：事业趋向 · 稳中见升）",
  "summary": "总体摘要（50-80字，给出整体方向判断）",
  "tags": ["标签1", "标签2", "标签3"],
  "trendText": "趋势解读（100-150字，分析当前阶段特点）",
  "suggestions": ["建议1", "建议2", "建议3"]
}

【风格要求】
1. 语言要有东方智慧感，但不迷信
2. 建议要具体可执行，避免空泛
3. 整体基调积极向上，给人信心
4. 避免使用绝对化表述，保持开放性`;

  const response = await axios.post(KIMI_API_URL, {
    model: KIMI_MODEL,
    messages: [
      {
        role: 'system',
        content: '你是一位东方智慧与现代心理学结合的"未来展望师"，用温暖而有洞察力的语言为用户提供趋势解读。'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.7,
    max_tokens: 1500
  }, {
    headers: {
      'Authorization': 'Bearer ' + apiKey,
      'Content-Type': 'application/json'
    }
  });

  const content = response.data.choices[0].message.content;
  
  // 提取 JSON
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse Kimi response');
  }

  const result = JSON.parse(jsonMatch[0]);
  
  return {
    id: '',
    userId: '',
    keyword: result.keyword,
    title: result.title,
    summary: result.summary,
    tags: result.tags,
    trendText: result.trendText,
    suggestions: result.suggestions,
    formData: form,
    createdAt: new Date().toISOString()
  };
}