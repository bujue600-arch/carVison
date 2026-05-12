import { useState, useRef, useEffect, useCallback } from 'react'
import { useChatStore } from '@/stores/useChatStore'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'

interface ChatWindowProps {
  onClose: () => void
}

const WELCOME_MESSAGE = `你好！我是车视界智能助手 🚗 我可以帮你：
• 了解车型详细信息
• 推荐适合你的车型
• 预约试驾

有什么可以帮你的？`

const ChatWindow = ({ onClose }: ChatWindowProps) => {
  const { messages, isLoading, sendMessage, clearMessages } = useChatStore()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const welcomeSentRef = useRef(false)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  // 发送欢迎消息
  useEffect(() => {
    if (!welcomeSentRef.current && messages.length === 0) {
      welcomeSentRef.current = true
      useChatStore.setState({
        messages: [
          {
            id: 'welcome',
            role: 'assistant',
            content: WELCOME_MESSAGE,
            timestamp: Date.now(),
          },
        ],
      })
    }
  }, [messages.length])

  // 自动滚动到底部
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: messages.length > 1 ? 'smooth' : 'auto',
      })
    }
  }, [messages, isLoading])

  // 聚焦输入框
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSend = useCallback(async () => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return
    setInput('')
    await sendMessage(trimmed)
  }, [input, isLoading, sendMessage])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleClear = () => {
    clearMessages()
    welcomeSentRef.current = false
  }

  const hasAiTyping =
    isLoading &&
    messages.length > 0 &&
    messages[messages.length - 1].role === 'assistant' &&
    messages[messages.length - 1].content === ''

  const lastAiMessage =
    messages.length > 0 && messages[messages.length - 1].role === 'assistant'
      ? messages[messages.length - 1]
      : null

  return (
    <div className="w-[380px] h-[520px] flex flex-col bg-bg-secondary rounded-xl border border-border overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="h-[52px] flex items-center justify-between px-4 bg-bg-tertiary border-b border-border flex-shrink-0">
        <div className="flex items-center gap-3">
          {/* 品牌图标 */}
          <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center flex-shrink-0">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <div>
            <div className="text-sm font-medium text-text-primary leading-tight">车视界智能助手</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-success inline-block" />
              <span className="text-[11px] text-text-secondary">在线</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleClear}
            className="text-xs text-text-tertiary hover:text-text-primary transition-colors"
          >
            清空对话
          </button>
          <button
            onClick={onClose}
            className="text-text-tertiary hover:text-text-primary transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* 消息列表 */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 chat-messages"
      >
        {messages.map((msg, i) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isLatest={i === messages.length - 1}
          />
        ))}

        {/* AI正在输入 */}
        {hasAiTyping && <TypingIndicator />}
        {!hasAiTyping && isLoading && lastAiMessage && lastAiMessage.content && (
          <TypingIndicator />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 输入区域 */}
      <div className="h-[56px] flex items-center px-3 bg-bg-primary border-t border-border flex-shrink-0">
        <div className="relative flex-1 h-full flex items-center">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入你的问题..."
            disabled={isLoading}
            rows={1}
            className="chat-input w-full bg-[#0A0A0A] text-sm text-text-primary placeholder-text-tertiary border border-border rounded-full py-3 pl-4 pr-12 resize-none focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            style={{ maxHeight: '120px' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-brand flex items-center justify-center transition-all disabled:bg-[#333] disabled:cursor-not-allowed hover:brightness-110"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="19" x2="12" y2="5" />
              <polyline points="5 12 12 5 19 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatWindow
