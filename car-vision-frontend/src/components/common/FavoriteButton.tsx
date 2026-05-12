import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { HeartOutlined, HeartFilled } from '@ant-design/icons'
import { message } from 'antd'
import { checkFavorite, addFavorite, removeFavoriteByCarId } from '@/services/car'
import { useAuthStore } from '@/stores/useAuthStore'

interface FavoriteButtonProps {
  carId: number
  size?: 'small' | 'default' | 'large'
  showText?: boolean
  className?: string
}

const FavoriteButton = ({ carId, size = 'default', showText = false, className = '' }: FavoriteButtonProps) => {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const [isFavorite, setIsFavorite] = useState(false)
  const [loading, setLoading] = useState(false)
  const [animating, setAnimating] = useState(false)

  useEffect(() => {
    if (!isAuthenticated || !carId) return
    checkFavorite(carId)
      .then((res) => setIsFavorite(res.isFavorite))
      .catch(() => {})
  }, [carId, isAuthenticated])

  const handleClick = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()

      if (!isAuthenticated) {
        message.warning('请先登录')
        navigate('/login')
        return
      }

      if (loading) return
      setLoading(true)
      setAnimating(true)

      try {
        if (isFavorite) {
          await removeFavoriteByCarId(carId)
          setIsFavorite(false)
          message.success('已取消收藏')
        } else {
          await addFavorite(carId)
          setIsFavorite(true)
          message.success('已收藏')
        }
      } catch {
        // 接口已处理重复收藏提示
      } finally {
        setLoading(false)
        setTimeout(() => setAnimating(false), 400)
      }
    },
    [carId, isAuthenticated, isFavorite, loading, navigate]
  )

  const iconSize = size === 'small' ? 16 : size === 'large' ? 22 : 18

  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center justify-center transition-all duration-200 ${className}`}
      style={{ fontSize: iconSize }}
    >
      <span
        className={`inline-block transition-transform duration-300 ${
          animating ? 'animate-heart-bounce' : ''
        } ${isFavorite ? 'text-[#C0A366]' : 'text-[#595959] hover:text-[#C0A366]'}`}
        style={{ transform: animating ? 'scale(0.8)' : 'scale(1)' }}
      >
        {isFavorite ? <HeartFilled /> : <HeartOutlined />}
      </span>
      {showText && (
        <span
          className={`ml-1.5 text-sm ${
            isFavorite ? 'text-[#C0A366]' : 'text-text-secondary'
          }`}
        >
          {isFavorite ? '已收藏' : '收藏'}
        </span>
      )}
    </button>
  )
}

export default FavoriteButton
