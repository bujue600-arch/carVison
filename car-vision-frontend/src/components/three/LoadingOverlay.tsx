interface LoadingOverlayProps {
  visible: boolean
  progress: number
}

const RADIUS = 40
const STROKE_WIDTH = 4
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const LoadingOverlay = ({ visible, progress }: LoadingOverlayProps) => {
  const offset = CIRCUMFERENCE - (progress / 100) * CIRCUMFERENCE

  return (
    <div
      className="absolute inset-0 z-10 flex flex-col items-center justify-center transition-opacity duration-500"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      {/* 圆形进度环 */}
      <div className="relative w-24 h-24 mb-5">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          {/* 背景轨道 */}
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth={STROKE_WIDTH}
          />
          {/* 进度弧 */}
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="#C0A366"
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.3s ease' }}
          />
        </svg>
        {/* 百分比数字 */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white text-lg font-semibold tabular-nums">
            {Math.round(progress)}%
          </span>
        </div>
      </div>

      {/* 加载文字 */}
      <div className="text-white/70 text-sm tracking-wide">正在加载3D模型...</div>
    </div>
  )
}

export default LoadingOverlay
