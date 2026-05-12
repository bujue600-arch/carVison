const TypingIndicator = () => {
  return (
    <div className="flex items-end gap-2 max-w-[80%]">
      {/* AI头像 */}
      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-brand flex items-center justify-center">
        <span className="text-bg-primary text-[10px] font-bold leading-none">AI</span>
      </div>

      {/* 打字动画气泡 */}
      <div
        className="px-4 py-3 bg-bg-tertiary flex items-center gap-1.5"
        style={{ borderRadius: '12px 12px 12px 4px' }}
      >
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-brand inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-brand inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-brand inline-block" />
      </div>
    </div>
  )
}

export default TypingIndicator
