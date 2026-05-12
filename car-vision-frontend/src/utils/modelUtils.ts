// 检查3D模型URL是否有效
export function isValidModelUrl(url: string | null | undefined): boolean {
  if (!url) return false
  return url.endsWith('.glb') || url.endsWith('.gltf')
}

// 将颜色名称映射到hex值（备用）
export const COLOR_MAP: Record<string, string> = {
  '珍珠白': '#F5F5F0',
  '极光银': '#C0C0C0',
  '曜石黑': '#1A1A1A',
  '中国红': '#C41E24',
  '天际蓝': '#4A90D9',
  '深海蓝': '#1B3A5C',
  '松林绿': '#2D5A3D',
  '沙漠金': '#C0A366',
  '星空灰': '#6B6B6B',
  '冰莓粉': '#E8B4B8',
}

// 获取模型加载超时时间（毫秒）
export const MODEL_LOAD_TIMEOUT = 60000
