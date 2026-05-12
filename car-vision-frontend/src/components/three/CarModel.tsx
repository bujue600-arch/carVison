import { useRef, useEffect, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

interface CarModelProps {
  modelUrl: string
  currentColor: string
}

const BODY_PART_NAMES = ['body', 'Body', 'car_body', 'paint', 'Paint', 'exterior', 'shell', 'Shell', 'body_paint']
const BODY_MATERIAL_KEYWORDS = ['paint', 'body', 'carpaint', 'exterior', 'shell']

function isBodyPart(node: THREE.Object3D): boolean {
  const name = node.name.toLowerCase()
  return BODY_PART_NAMES.some((n) => name === n.toLowerCase()) ||
    BODY_MATERIAL_KEYWORDS.some((kw) => name.includes(kw))
}

function isBodyMaterial(material: THREE.Material): boolean {
  const name = material.name.toLowerCase()
  return BODY_MATERIAL_KEYWORDS.some((kw) => name.includes(kw))
}

const CarModel = ({ modelUrl, currentColor }: CarModelProps) => {
  const groupRef = useRef<THREE.Group>(null)
  const targetColor = useMemo(() => new THREE.Color(currentColor), [currentColor])
  const bodyMeshes = useRef<THREE.Mesh[]>([])
  const allMaterials = useRef<THREE.Material[]>([])

  // 渐显和初始旋转状态
  const [opacity, setOpacity] = useState(0)
  const introRotationRef = useRef(0)
  const introDoneRef = useRef(false)

  const { scene } = useGLTF(modelUrl)

  // 查找车身部件 & 收集所有材质
  useEffect(() => {
    if (!scene) return

    const meshes: THREE.Mesh[] = []
    const mats: THREE.Material[] = []

    scene.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return

      // 收集所有材质
      const materials = Array.isArray(child.material) ? child.material : [child.material]
      materials.forEach((m) => {
        if (!mats.includes(m)) mats.push(m)
        // 启用透明度以支持渐显
        m.transparent = true
        m.opacity = 0
        m.needsUpdate = true
      })

      // 通过节点名称匹配
      if (isBodyPart(child)) {
        meshes.push(child)
        return
      }

      // 通过材质名称匹配
      if (materials.some(isBodyMaterial)) {
        meshes.push(child)
      }
    })

    bodyMeshes.current = meshes
    allMaterials.current = mats

    // 自动居中 + 缩放
    const box = new THREE.Box3().setFromObject(scene)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())

    // 移动到原点
    scene.position.sub(center)

    // 确保底部着地
    const boxAfterCenter = new THREE.Box3().setFromObject(scene)
    scene.position.y -= boxAfterCenter.min.y

    // 缩放到合适大小
    const maxDim = Math.max(size.x, size.y, size.z)
    if (maxDim > 0) {
      const scale = 3 / maxDim
      scene.scale.setScalar(scale)
    }

    // 重置渐显和旋转状态
    setOpacity(0)
    introRotationRef.current = 0
    introDoneRef.current = false
  }, [scene])

  // 动画循环：渐显 + 初始旋转 + 颜色过渡
  useFrame((_, delta) => {
    // 渐显效果 (0→1, 约0.8秒)
    if (opacity < 1) {
      const newOpacity = Math.min(1, opacity + delta / 0.8)
      setOpacity(newOpacity)
    }

    // 应用透明度到所有材质
    allMaterials.current.forEach((mat) => {
      if (mat.opacity !== opacity) {
        mat.opacity = opacity
      }
    })

    // 初始缓慢旋转一圈 (2π ≈ 6.283)
    if (!introDoneRef.current && groupRef.current) {
      const rotationSpeed = 0.4 // 弧度/秒，一圈约15秒
      const step = rotationSpeed * delta
      groupRef.current.rotation.y += step
      introRotationRef.current += step

      if (introRotationRef.current >= Math.PI * 2) {
        groupRef.current.rotation.y = 0
        introDoneRef.current = true
      }
    }

    // 颜色平滑过渡（只对车身部件）
    bodyMeshes.current.forEach((mesh) => {
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      materials.forEach((mat) => {
        if ('color' in mat && mat.color instanceof THREE.Color) {
          mat.color.lerp(targetColor, 1 - Math.pow(0.001, delta))
        }
      })
    })
  })

  return <primitive ref={groupRef} object={scene} />
}

export default CarModel
