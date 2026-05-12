import { Suspense, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, ContactShadows, PerspectiveCamera } from '@react-three/drei'
import type { ReactNode } from 'react'
import { SceneControlsBridge } from './SceneControls'

interface SceneEnvironmentProps {
  children: ReactNode
}

const SceneContent = ({ children, orbitRef }: SceneEnvironmentProps & { orbitRef: React.RefObject<any> }) => {
  return (
    <>
      {/* 相机 */}
      <PerspectiveCamera makeDefault position={[5, 3, 5]} fov={45} />

      {/* 光照 */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.0}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-5, 3, -5]} intensity={0.3} />

      {/* 地面阴影 */}
      <ContactShadows
        position={[0, -0.001, 0]}
        opacity={0.4}
        scale={20}
        blur={2.5}
        far={10}
      />

      {/* 模型内容 */}
      {children}

      {/* 场景控制桥接 */}
      <SceneControlsBridge orbitRef={orbitRef} />

      {/* 轨道控制器 */}
      <OrbitControls
        ref={orbitRef}
        enablePan={false}
        enableZoom={true}
        enableRotate={true}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.2}
        minDistance={3}
        maxDistance={12}
        autoRotate={false}
        autoRotateSpeed={0.5}
        mouseButtons={{
          LEFT: 0 as any,
          MIDDLE: 2 as any,
          RIGHT: undefined as any,
        }}
        touches={{
          ONE: 0 as any,
          TWO: 2 as any,
        }}
      />
    </>
  )
}

const SceneEnvironment = ({ children }: SceneEnvironmentProps) => {
  const orbitRef = useRef<any>(null)

  return (
    <div className="w-full h-full min-h-[500px] rounded-xl overflow-hidden" style={{ background: '#0A0A0A' }}>
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false }}
        style={{ width: '100%', height: '100%' }}
      >
        <color attach="background" args={['#0A0A0A']} />
        <Suspense fallback={null}>
          <SceneContent orbitRef={orbitRef}>{children}</SceneContent>
        </Suspense>
      </Canvas>
    </div>
  )
}

export default SceneEnvironment
