import { CarOutlined } from '@ant-design/icons'

interface ModelFallbackProps {
  coverImage?: string
}

const ModelFallback = ({ coverImage }: ModelFallbackProps) => {
  return (
    <div className="w-full h-full min-h-[500px] bg-[#0A0A0A] rounded-xl flex flex-col items-center justify-center p-8">
      <CarOutlined className="text-5xl text-[#333] mb-4" />
      <div className="text-text-secondary text-base mb-2">3D模型暂不可用</div>
      {coverImage ? (
        <div className="mt-4 w-full max-w-md">
          <img
            src={coverImage}
            alt="车型图片"
            className="w-full h-auto rounded-lg object-contain max-h-[360px]"
          />
        </div>
      ) : null}
      <div className="text-text-tertiary text-sm mt-4">您可以浏览车型图片</div>
    </div>
  )
}

export default ModelFallback
