import { Router, Request, Response } from 'express';
import { Readable } from 'stream';
import fetch from 'node-fetch';
import { config } from '../config';

const router = Router();

router.post('/messages', async (req: Request, res: Response) => {
  const { message, conversationId, userId } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ code: 400, message: '消息内容不能为空' });
  }

  if (!config.difyApiKey) {
    return res.status(500).json({ code: 500, message: '智能客服未配置' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  try {
    const response = await fetch(`${config.difyBaseUrl}/chat-messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.difyApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: {},
        query: message.trim(),
        response_mode: 'streaming',
        conversation_id: conversationId || undefined,
        user: userId || `user-${Date.now()}`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      res.write(`data: ${JSON.stringify({ event: 'error', message: `Dify API错误: ${response.status}` })}\n\n`);
      res.end();
      return;
    }

    const stream = response.body as Readable | null;
    if (!stream) {
      res.write(`data: ${JSON.stringify({ event: 'error', message: '无法获取响应流' })}\n\n`);
      res.end();
      return;
    }

    let buffer = '';

    stream.on('data', (chunk: Buffer) => {
      buffer += chunk.toString();
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          res.write(line + '\n\n');
        }
      }
    });

    stream.on('end', () => {
      if (buffer.startsWith('data: ')) {
        res.write(buffer + '\n\n');
      }
      res.end();
    });

    stream.on('error', () => {
      res.write(`data: ${JSON.stringify({ event: 'error', message: '流读取错误' })}\n\n`);
      res.end();
    });

    req.on('close', () => {
      stream.destroy();
    });

  } catch (error) {
    console.error('Dify代理错误:', error);
    res.write(`data: ${JSON.stringify({ event: 'error', message: '服务连接失败' })}\n\n`);
    res.end();
  }
});

export default router;
