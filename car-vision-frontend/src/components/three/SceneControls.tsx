import { useState, useCallback, useRef, createContext, useContext, useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { UndoOutlined, FullscreenOutlined, ReloadOutlined } from '@ant-design/icons'

// ---- Context for bridging HTML buttons ↔ Canvas OrbitControls ----

interface SceneControlsContextValue {
  autoRotate: boolean
  toggleAutoRotate: () => void
  resetTrigger: number
  triggerReset: () => void
}

const SceneControlsContext = createContext<SceneControlsContextValue>({
  autoRotate: false,
  toggleAutoRotate: () => {},
  resetTrigger: 0,
  triggerReset: () => {},
})

export const useSceneControls = () => useContext(SceneControlsContext)

export const SceneControlsProvider = ({ children }: { children: React.ReactNode }) => {
  const [autoRotate, setAutoRotate] = useState(false)
  const [resetTrigger, setResetTrigger] = useState(0)

  const toggleAutoRotate = useCallback(() => setAutoRotate((v) => !v), [])
  const triggerReset = useCallback(() => setResetTrigger((n) => n + 1), [])

  return (
    <SceneControlsContext.Provider value={{ autoRotate, toggleAutoRotate, resetTrigger, triggerReset }}>
      {children}
    </SceneControlsContext.Provider>
  )
}

// ---- Canvas-internal component that applies context to OrbitControls ----

export const SceneControlsBridge = ({ orbitRef }: { orbitRef: React.RefObject<any> }) => {
  const { autoRotate, resetTrigger } = useSceneControls()
  const camera = useThree((s) => s.camera)
  const initialCameraPos = useRef<{ pos: [number, number, number]; target: [number, number, number] } | null>(null)

  // Store initial camera position on mount
  useEffect(() => {
    if (!initialCameraPos.current) {
      initialCameraPos.current = {
        pos: [camera.position.x, camera.position.y, camera.position.z],
        target: [0, 0, 0],
      }
    }
  }, [camera])

  // Apply auto-rotate
  useEffect(() => {
    if (orbitRef.current) {
      orbitRef.current.autoRotate = autoRotate
    }
  }, [autoRotate, orbitRef])

  // Handle reset
  useEffect(() => {
    if (resetTrigger === 0 || !orbitRef.current || !initialCameraPos.current) return
    const { pos, target } = initialCameraPos.current
    camera.position.set(...pos)
    orbitRef.current.target.set(...target)
    orbitRef.current.update()
  }, [resetTrigger, orbitRef, camera])

  return null
}

// ---- HTML overlay buttons (rendered outside Canvas) ----

const SceneControls = () => {
  const { autoRotate, toggleAutoRotate, triggerReset } = useSceneControls()
  const containerRef = useRef<HTMLDivElement>(null)

  const handleFullscreen = useCallback(() => {
    const el = containerRef.current?.closest('.relative')
    if (!el) return
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      el.requestFullscreen()
    }
  }, [])

  return (
    <div ref={containerRef} className="absolute bottom-4 right-4 z-20 flex flex-col gap-2">
      {/* 重置视角 */}
      <button
        onClick={triggerReset}
        className="w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200 group"
        style={{ background: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(4px)' }}
        title="重置视角"
      >
        <UndoOutlined className="text-white text-base group-hover:text-[#C0A366] transition-colors" />
      </button>

      {/* 全屏 */}
      <button
        onClick={handleFullscreen}
        className="w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200 group"
        style={{ background: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(4px)' }}
        title="全屏"
      >
        <FullscreenOutlined className="text-white text-base group-hover:text-[#C0A366] transition-colors" />
      </button>

      {/* 自动旋转 */}
      <button
        onClick={toggleAutoRotate}
        className="w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200 group"
        style={{
          background: autoRotate ? 'rgba(192, 163, 102, 0.3)' : 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
        }}
        title={autoRotate ? '停止旋转' : '自动旋转'}
      >
        <ReloadOutlined
          className={`text-base transition-colors ${autoRotate ? 'text-[#C0A366]' : 'text-white group-hover:text-[#C0A366]'}`}
          style={autoRotate ? { animation: 'spin 2s linear infinite' } : undefined}
        />
      </button>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default SceneControls
