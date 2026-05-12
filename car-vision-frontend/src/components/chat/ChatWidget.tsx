import { useEffect, useState } from 'react'
import { useChatStore } from '@/stores/useChatStore'
import ChatWindow from './ChatWindow'

const ChatWidget = () => {
  const { isOpen, toggleChat, closeChat, messages } = useChatStore()
  const [isMobile, setIsMobile] = useState(false)
  const [hasNewMessage, setHasNewMessage] = useState(false)

  // 检测移动端
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 420)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  // 窗口关闭时有新消息则显示提示
  useEffect(() => {
    if (!isOpen && messages.length > 1) {
      setHasNewMessage(true)
    }
    if (isOpen) {
      setHasNewMessage(false)
    }
  }, [isOpen, messages.length])

  return (
    <>
      {/* 移动端遮罩 */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[999] animate-fade-in"
          onClick={closeChat}
        />
      )}

      {/* 聊天窗口 */}
      <div
        className={`fixed z-[1000] ${isOpen ? '' : 'pointer-events-none'}`}
        style={{
          bottom: isMobile ? 0 : 92,
          right: isMobile ? 0 : 24,
          width: isMobile ? '100vw' : 380,
          height: isMobile ? '100vh' : 520,
          transformOrigin: 'bottom right',
          opacity: isOpen ? 1 : 0,
          transform: isOpen ? 'scale(1)' : 'scale(0.8)',
          transition: 'opacity 0.25s ease-out, transform 0.25s ease-out',
        }}
      >
        <ChatWindow onClose={closeChat} />
      </div>

      {/* 悬浮按钮 */}
      <button
        onClick={toggleChat}
        className="fixed bottom-6 right-6 z-[1000] w-14 h-14 rounded-full bg-brand flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-105 hover:shadow-xl"
        style={{
          boxShadow: '0 4px 16px rgba(192, 163, 102, 0.4)',
        }}
      >
        {isOpen ? (
          // 关闭图标
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          // 对话气泡图标
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}

        {/* 未读提示 */}
        {!isOpen && hasNewMessage && (
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-error animate-pulse" />
        )}
      </button>
    </>
  )
}

export default ChatWidget
