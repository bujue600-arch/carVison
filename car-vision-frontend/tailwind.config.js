/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 品牌色系
        brand: {
          DEFAULT: '#C0A366',
          hover: '#D4B87A',
          light: '#E8D5B0',
          dark: '#A68B52',
        },
        // 背景色系
        bg: {
          primary: '#0A0A0A',
          secondary: '#141414',
          tertiary: '#1A1A1A',
        },
        // 边框色系
        border: {
          DEFAULT: '#262626',
          light: '#333333',
        },
        // 文字色系
        text: {
          primary: '#F5F5F5',
          secondary: '#8C8C8C',
          tertiary: '#595959',
        },
        // 状态色系
        success: '#52C41A',
        warning: '#FAAD14',
        error: '#FF4D4F',
      },
      fontFamily: {
        sans: ['Inter', 'SF Pro Display', 'PingFang SC', 'Microsoft YaHei', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      borderRadius: {
        'card': '12px',
        'widget': '8px',
      },
      backdropBlur: {
        'header': '20px',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
