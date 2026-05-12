import type { ChatMessage } from '@/types'

interface MessageBubbleProps {
  message: ChatMessage
  isLatest: boolean
}

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp)
  const h = date.getHours().toString().padStart(2, '0')
  const m = date.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

const MessageBubble = ({ message, isLatest }: MessageBubbleProps) => {
  const isUser = message.role === 'user'

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} ${isLatest ? (isUser ? 'animate-slide-in-right' : 'animate-slide-in-left') : ''}`}>
      <div className={`flex items-end gap-2 max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* AI头像 */}
        {!isUser && (
          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-brand flex items-center justify-center">
            <span className="text-bg-primary text-[10px] font-bold leading-none">AI</span>
          </div>
        )}

        {/* 消息气泡 */}
        <div
          className={`px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
            isUser
              ? 'bg-brand text-bg-primary'
              : 'bg-bg-tertiary text-text-primary'
          }`}
          style={{
            borderRadius: isUser
              ? '12px 12px 4px 12px'
              : '12px 12px 12px 4px',
          }}
        >
          {message.content}
        </div>
      </div>

      {/* 时间 */}
      <span
        className={`text-xs text-text-tertiary mt-1 ${isUser ? 'mr-0' : 'ml-8'}`}
      >
        {formatTime(message.timestamp)}
      </span>
    </div>
  )
}

export default MessageBubble
