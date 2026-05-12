import { useState, useEffect, useCallback } from 'react'

const HINT_STORAGE_KEY = 'car-3d-hint-seen'

const InteractionHint = () => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const seen = localStorage.getItem(HINT_STORAGE_KEY)
    if (!seen) {
      setVisible(true)
    }
  }, [])

  const dismiss = useCallback(() => {
    setVisible(false)
    localStorage.setItem(HINT_STORAGE_KEY, '1')
  }, [])

  useEffect(() => {
    if (!visible) return

    const timer = setTimeout(dismiss, 3000)

    const handleInteraction = () => {
      dismiss()
    }

    window.addEventListener('mousedown', handleInteraction, { once: true })
    window.addEventListener('touchstart', handleInteraction, { once: true })
    window.addEventListener('wheel', handleInteraction, { once: true })

    return () => {
      clearTimeout(timer)
      window.removeEventListener('mousedown', handleInteraction)
      window.removeEventListener('touchstart', handleInteraction)
      window.removeEventListener('wheel', handleInteraction)
    }
  }, [visible, dismiss])

  if (!visible) return null

  return (
    <div
      className="absolute bottom-6 left-1/2 z-20 flex items-center gap-4 px-5 py-2.5 rounded-full whitespace-nowrap select-none pointer-events-none"
      style={{
        transform: 'translateX(-50%)',
        background: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(8px)',
        animation: 'hintFadeIn 0.4s ease-out',
      }}
    >
      <span className="text-white/90 text-sm">
        <span className="text-[#C0A366] font-medium">左键拖拽</span> 旋转
      </span>
      <span className="w-px h-3 bg-white/20" />
      <span className="text-white/90 text-sm">
        <span className="text-[#C0A366] font-medium">滚轮</span> 缩放
      </span>
      <span className="w-px h-3 bg-white/20" />
      <span className="text-white/90 text-sm">
        <span className="text-[#C0A366] font-medium">双击</span> 重置视角
      </span>

      <style>{`
        @keyframes hintFadeIn {
          from { opacity: 0; transform: translateX(-50%) translateY(8px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </div>
  )
}

export default InteractionHint
