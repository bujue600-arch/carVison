import { create } from 'zustand';
import { sendMessageStream } from '@/services/chat';
import type { ChatMessage } from '@/types';

interface ChatState {
  messages: ChatMessage[];
  conversationId: string | null;
  isLoading: boolean;
  isOpen: boolean;
  error: string | null;

  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
  clearError: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  conversationId: null,
  isLoading: false,
  isOpen: false,
  error: null,

  openChat: () => set({ isOpen: true }),
  closeChat: () => set({ isOpen: false }),
  toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),

  clearMessages: () => set({ messages: [], conversationId: null }),
  clearError: () => set({ error: null }),

  sendMessage: async (content: string) => {
    const { messages, conversationId } = get();

    // 添加用户消息
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    // 添加AI占位消息（空内容，用于流式填充）
    const aiMessage: ChatMessage = {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    set({
      messages: [...messages, userMessage, aiMessage],
      isLoading: true,
      error: null,
    });

    await sendMessageStream(
      content,
      conversationId,
      // onChunk: 流式更新AI回复
      (chunk: string) => {
        set((state) => ({
          messages: state.messages.map((msg) =>
            msg.id === aiMessage.id
              ? { ...msg, content: msg.content + chunk }
              : msg
          ),
        }));
      },
      // onComplete: 对话完成
      (newConversationId: string) => {
        set({ conversationId: newConversationId, isLoading: false });
      },
      // onError: 错误处理
      (error: string) => {
        set((state) => ({
          error,
          isLoading: false,
          messages: state.messages.map((msg) =>
            msg.id === aiMessage.id
              ? { ...msg, content: `抱歉，出现了错误：${error}` }
              : msg
          ),
        }));
      }
    );
  },
}));
