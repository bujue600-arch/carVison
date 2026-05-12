// Dify API 配置
const DIFY_API_BASE = import.meta.env.VITE_DIFY_API_BASE || 'https://api.dify.ai/v1';
const DIFY_API_KEY = import.meta.env.VITE_DIFY_APP_API_KEY || '';

export async function sendMessageStream(
  message: string,
  conversationId: string | null,
  onChunk: (text: string) => void,
  onComplete: (conversationId: string) => void,
  onError: (error: string) => void
): Promise<void> {
  try {
    if (!DIFY_API_KEY) {
      onError('未配置 Dify API Key');
      return;
    }

    const response = await fetch(`${DIFY_API_BASE}/chat-messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DIFY_API_KEY}`,
      },
      body: JSON.stringify({
        query: message,
        conversation_id: conversationId || '',
        user: `web-user-${Date.now()}`,
        inputs: {},
        response_mode: 'streaming',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      onError(errorData?.message || `请求失败: ${response.status}`);
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      onError('无法读取响应流');
      return;
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;

        const dataStr = line.slice(6).trim();
        if (!dataStr) continue;

        try {
          const data = JSON.parse(dataStr);

          if (data.event === 'message' && data.answer) {
            onChunk(data.answer);
          } else if (data.event === 'message_end') {
            onComplete(data.conversation_id || '');
          } else if (data.event === 'error') {
            onError(data.message || '对话出现错误');
          }
        } catch {
          // 跳过无法解析的行
        }
      }
    }
  } catch (error) {
    onError(error instanceof Error ? error.message : '网络连接失败');
  }
}
