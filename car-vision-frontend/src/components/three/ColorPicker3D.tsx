interface ColorOption {
  name: string
  hexCode: string
}

interface ColorPicker3DProps {
  colors: ColorOption[]
  currentColor: string
  onColorChange: (hexCode: string) => void
}

const ColorPicker3D = ({ colors, currentColor, onColorChange }: ColorPicker3DProps) => {
  const selectedName = colors.find((c) => c.hexCode === currentColor)?.name ?? ''

  return (
    <div
      className="absolute bottom-4 left-4 z-10"
      style={{
        backgroundColor: 'rgba(20, 20, 20, 0.8)',
        backdropFilter: 'blur(8px)',
        borderRadius: 8,
        padding: 12,
      }}
    >
      <div className="text-text-tertiary text-xs mb-2">车身颜色</div>
      <div className="flex items-center gap-2">
        {colors.map((color) => (
          <button
            key={color.hexCode}
            onClick={() => onColorChange(color.hexCode)}
            className="w-7 h-7 rounded-full shrink-0 transition-all duration-200 hover:scale-110"
            style={{
              backgroundColor: color.hexCode,
              boxShadow:
                currentColor === color.hexCode
                  ? '0 0 0 2px rgba(20, 20, 20, 0.8), 0 0 0 4px #fff'
                  : 'none',
            }}
            title={color.name}
          />
        ))}
      </div>
      {selectedName && (
        <div className="text-text-tertiary text-xs mt-2">{selectedName}</div>
      )}
    </div>
  )
}

export default ColorPicker3D
