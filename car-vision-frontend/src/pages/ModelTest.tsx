import { useState } from 'react'
import { Input, Button, Slider, Space, Card } from 'antd'
import { PlayCircleOutlined } from '@ant-design/icons'
import Car3DViewer from '../components/three/Car3DViewer'

const DEFAULT_MODEL = '/models/xiaomi-su7/scene.gltf'

const ModelTest = () => {
  const [modelUrl, setModelUrl] = useState(DEFAULT_MODEL)
  const [inputUrl, setInputUrl] = useState(DEFAULT_MODEL)
  const [loadKey, setLoadKey] = useState(0)
  const [bgColor, setBgColor] = useState('#0A0A0A')
  const [lightIntensity, setLightIntensity] = useState(1.0)

  const testColors = [
    { name: '海湾蓝', hexCode: '#1E3A5F' },
    { name: '雅灰', hexCode: '#8C8C8C' },
    { name: '橄榄绿', hexCode: '#4A5D23' },
    { name: '霞光紫', hexCode: '#7B2D8B' },
    { name: '珍珠白', hexCode: '#F5F5F5' },
    { name: '中国红', hexCode: '#E60012' },
  ]

  const [currentColor, setCurrentColor] = useState(testColors[0].hexCode)

  const handleLoad = () => {
    setModelUrl(inputUrl)
    setLoadKey((k) => k + 1)
  }

  return (
    <div className="min-h-screen bg-[#111] text-white p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-xl font-bold mb-1">3D 模型测试工具</h1>
        <p className="text-white/40 text-sm mb-6">仅开发环境使用 · 测试3D模型加载和展示效果</p>

        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
          {/* 左侧控制面板 */}
          <div className="space-y-4">
            {/* 模型URL */}
            <Card
              title="模型加载"
              size="small"
              styles={{ header: { color: 'rgba(255,255,255,0.85)', borderBottom: '1px solid rgba(255,255,255,0.08)' }, body: { background: 'rgba(255,255,255,0.04)' } }}
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <div className="space-y-3">
                <div className="text-white/50 text-xs">模型 URL（支持 .glb / .gltf）</div>
                <Input
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="/models/xiaomi-su7/scene.gltf"
                  className="bg-[#1A1A1A] border-[#333] text-white"
                />
                <Button
                  type="primary"
                  icon={<PlayCircleOutlined />}
                  onClick={handleLoad}
                  block
                  style={{ background: '#C0A366', borderColor: '#C0A366' }}
                >
                  加载模型
                </Button>
                <div className="text-white/30 text-xs">
                  当前: {modelUrl || '未设置'}
                </div>
              </div>
            </Card>

            {/* 颜色选择 */}
            <Card
              title="车身颜色"
              size="small"
              styles={{ header: { color: 'rgba(255,255,255,0.85)', borderBottom: '1px solid rgba(255,255,255,0.08)' }, body: { background: 'rgba(255,255,255,0.04)' } }}
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <div className="flex flex-wrap gap-2">
                {testColors.map((c) => (
                  <button
                    key={c.hexCode}
                    onClick={() => setCurrentColor(c.hexCode)}
                    className="w-8 h-8 rounded-full border-2 transition-all"
                    style={{
                      background: c.hexCode,
                      borderColor: currentColor === c.hexCode ? '#C0A366' : 'transparent',
                      transform: currentColor === c.hexCode ? 'scale(1.15)' : 'scale(1)',
                    }}
                    title={c.name}
                  />
                ))}
              </div>
            </Card>

            {/* 光照和背景 */}
            <Card
              title="场景设置"
              size="small"
              styles={{ header: { color: 'rgba(255,255,255,0.85)', borderBottom: '1px solid rgba(255,255,255,0.08)' }, body: { background: 'rgba(255,255,255,0.04)' } }}
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <div className="space-y-4">
                <div>
                  <div className="text-white/50 text-xs mb-2">光照强度: {lightIntensity.toFixed(1)}</div>
                  <Slider
                    min={0.1}
                    max={3.0}
                    step={0.1}
                    value={lightIntensity}
                    onChange={setLightIntensity}
                    styles={{ track: { background: '#C0A366' }, handle: { borderColor: '#C0A366' } }}
                  />
                </div>
                <div>
                  <div className="text-white/50 text-xs mb-2">背景色</div>
                  <Space>
                    {['#0A0A0A', '#1A1A2E', '#2D2D2D', '#F5F5F5'].map((c) => (
                      <button
                        key={c}
                        onClick={() => setBgColor(c)}
                        className="w-7 h-7 rounded border transition-all"
                        style={{
                          background: c,
                          borderColor: bgColor === c ? '#C0A366' : 'rgba(255,255,255,0.15)',
                        }}
                      />
                    ))}
                  </Space>
                </div>
              </div>
            </Card>
          </div>

          {/* 右侧3D预览区 */}
          <div className="rounded-xl overflow-hidden" style={{ background: bgColor, minHeight: 600 }}>
            {modelUrl ? (
              <Car3DViewer
                key={loadKey}
                modelUrl={modelUrl}
                colors={testColors}
                currentColor={currentColor}
                onColorChange={setCurrentColor}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/30 text-sm">
                请输入模型URL并点击"加载模型"
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ModelTest
