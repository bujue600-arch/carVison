import { useState, useEffect, useCallback } from 'react'
import { useProgress } from '@react-three/drei'
import { PictureOutlined, ReloadOutlined, WarningOutlined, GlobalOutlined } from '@ant-design/icons'
import SceneEnvironment from './SceneEnvironment'
import CarModel from './CarModel'
import ColorPicker3D from './ColorPicker3D'
import LoadingOverlay from './LoadingOverlay'
import InteractionHint from './InteractionHint'
import SceneControls, { SceneControlsProvider } from './SceneControls'
import { isValidModelUrl, MODEL_LOAD_TIMEOUT } from '../../utils/modelUtils'

interface ColorOption {
  name: string
  hexCode: string
}

interface Car3DViewerProps {
  modelUrl: string
  coverImage?: string
  colors: ColorOption[]
  currentColor?: string
  onColorChange?: (color: string) => void
}

// 错误类型枚举
type ErrorType = 'not_found' | 'format' | 'webgl' | 'timeout' | 'unknown'

interface ErrorInfo {
  icon: React.ReactNode
  title: string
  description: string
}

const ERROR_MAP: Record<ErrorType, ErrorInfo> = {
  not_found: {
    icon: <WarningOutlined className="text-3xl text-yellow-500/80" />,
    title: '模型文件不存在',
    description: '该3D模型文件可能已被移除，请切换到图片模式浏览',
  },
  format: {
    icon: <WarningOutlined className="text-3xl text-orange-500/80" />,
    title: '模型文件格式不支持',
    description: '请使用 glTF 或 GLB 格式的3D模型文件',
  },
  webgl: {
    icon: <GlobalOutlined className="text-3xl text-red-500/80" />,
    title: '您的浏览器不支持3D显示',
    description: '请尝试使用 Chrome、Firefox 或 Edge 浏览器的最新版本',
  },
  timeout: {
    icon: <ReloadOutlined className="text-3xl text-blue-400/80" />,
    title: '模型加载超时',
    description: '请检查网络连接后重试，或切换到图片模式',
  },
  unknown: {
    icon: <WarningOutlined className="text-3xl text-red-400/80" />,
    title: '加载出错',
    description: '3D模型加载过程中发生未知错误',
  },
}

// 检测 WebGL 支持
function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
  } catch {
    return false
  }
}

/** Canvas 内部组件，用于追踪加载进度并通知父组件 */
const ProgressTracker = ({ onProgress, onLoaded }: {
  onProgress: (p: number) => void
  onLoaded: () => void
}) => {
  const { progress, active } = useProgress()

  useEffect(() => {
    onProgress(progress)
  }, [progress, onProgress])

  useEffect(() => {
    if (!active && progress >= 100) {
      onLoaded()
    }
  }, [active, progress, onLoaded])

  return null
}

const Car3DViewer = ({ modelUrl, coverImage, colors, currentColor: externalColor, onColorChange }: Car3DViewerProps) => {
  const [internalColor, setInternalColor] = useState<string>(
    externalColor ?? colors[0]?.hexCode ?? '#FFFFFF'
  )
  const [isLoading, setIsLoading] = useState(true)
  const [errorType, setErrorType] = useState<ErrorType | null>(null)
  const [showFallback, setShowFallback] = useState(false)
  const [progress, setProgress] = useState(0)
  const [retryKey, setRetryKey] = useState(0)

  // 同步外部颜色
  useEffect(() => {
    if (externalColor) {
      setInternalColor(externalColor)
    }
  }, [externalColor])

  // 初始化：检测 WebGL 和模型 URL
  useEffect(() => {
    if (!isWebGLSupported()) {
      setErrorType('webgl')
      setIsLoading(false)
      return
    }

    if (!modelUrl) {
      setErrorType('not_found')
      setIsLoading(false)
      return
    }

    if (!isValidModelUrl(modelUrl)) {
      setErrorType('format')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setErrorType(null)
    setShowFallback(false)
    setProgress(0)

    // 加载超时检测
    const timeout = setTimeout(() => {
      setErrorType('timeout')
      setIsLoading(false)
    }, MODEL_LOAD_TIMEOUT)

    return () => clearTimeout(timeout)
  }, [modelUrl, retryKey])

  const handleLoaded = useCallback(() => {
    setIsLoading(false)
  }, [])

  const handleProgress = useCallback((p: number) => {
    setProgress(p)
  }, [])

  const handleColorChange = useCallback(
    (hexCode: string) => {
      setInternalColor(hexCode)
      onColorChange?.(hexCode)
    },
    [onColorChange]
  )

  const handleRetry = useCallback(() => {
    setErrorType(null)
    setIsLoading(true)
    setProgress(0)
    setRetryKey((k) => k + 1)
  }, [])

  const handleShowFallback = useCallback(() => {
    setShowFallback(true)
  }, [])

  // 用户选择降级到图片模式
  if (showFallback || (!isLoading && errorType && !modelUrl)) {
    return <ModelFallbackWithSwitch coverImage={coverImage} />
  }

  // 有错误但未降级：显示错误页面
  if (errorType && !isLoading) {
    const error = ERROR_MAP[errorType]
    return (
      <div className="relative w-full h-full rounded-xl overflow-hidden flex flex-col items-center justify-center p-8" style={{ background: '#0A0A0A' }}>
        <div className="flex flex-col items-center gap-4 max-w-sm text-center">
          {error.icon}
          <div className="text-white text-base font-medium">{error.title}</div>
          <div className="text-white/50 text-sm leading-relaxed">{error.description}</div>
          <div className="flex gap-3 mt-2">
            {errorType === 'timeout' && (
              <button
                onClick={handleRetry}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-[#C0A366] text-black hover:bg-[#D4B87A] transition-colors"
              >
                重新加载
              </button>
            )}
            <button
              onClick={handleShowFallback}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-white/20 text-white/80 hover:border-[#C0A366] hover:text-[#C0A366] transition-colors flex items-center gap-1.5"
            >
              <PictureOutlined /> 切换到图片模式
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <SceneControlsProvider>
      <div
        className="relative w-full h-full rounded-xl overflow-hidden"
        style={{ background: '#0A0A0A' }}
      >
        <SceneEnvironment key={retryKey}>
          <ProgressTracker onProgress={handleProgress} onLoaded={handleLoaded} />
          <CarModel
            modelUrl={retryKey > 0 ? `${modelUrl}?_retry=${retryKey}` : modelUrl}
            currentColor={internalColor}
          />
        </SceneEnvironment>

        <ColorPicker3D
          colors={colors}
          currentColor={internalColor}
          onColorChange={handleColorChange}
        />

        <SceneControls />
        <InteractionHint />
        <LoadingOverlay visible={isLoading} progress={progress} />
      </div>
    </SceneControlsProvider>
  )
}

// 带"切换回3D"按钮的降级组件
const ModelFallbackWithSwitch = ({ coverImage }: { coverImage?: string }) => {
  return (
    <div className="w-full h-full min-h-[500px] bg-[#0A0A0A] rounded-xl flex flex-col items-center justify-center p-8">
      <PictureOutlined className="text-4xl text-[#333] mb-4" />
      <div className="text-white/60 text-base mb-2">已切换到图片模式</div>
      {coverImage ? (
        <div className="mt-4 w-full max-w-md">
          <img
            src={coverImage}
            alt="车型图片"
            className="w-full h-auto rounded-lg object-contain max-h-[360px]"
          />
        </div>
      ) : (
        <div className="mt-4 text-white/30 text-sm">暂无车型图片</div>
      )}
    </div>
  )
}

export default Car3DViewer
