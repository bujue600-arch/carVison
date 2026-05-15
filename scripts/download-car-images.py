"""
车视界 - 车型图片批量下载脚本
从 Unsplash 免费图库下载高清车型图片

使用方法：
  python scripts/download-car-images.py

图片将下载到 car-vision-backend/uploads/images/
"""

import os
import sys
import urllib.request
import urllib.error
import time
import json
import ssl
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# 跳过 SSL 验证（某些网络环境需要）
ssl_ctx = ssl.create_default_context()
ssl_ctx.check_hostname = False
ssl_ctx.verify_mode = ssl.CERT_NONE

# 输出目录
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_DIR = os.path.join(BASE_DIR, "car-vision-backend", "uploads", "images")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# ============================================================
# Unsplash 图片配置
# 格式: (文件名, Unsplash URL)
# Unsplash License: 免费商用，无需署名
# ============================================================

CAR_IMAGES = [
    # === Tesla Model 3 ===
    ("tesla-model3-cover.jpg",
     "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1200&h=900&fit=crop&q=80"),
    ("tesla-model3-front.jpg",
     "https://images.unsplash.com/photo-1536104968055-4d61aa56f46a?w=1200&h=800&fit=crop&q=80"),
    ("tesla-model3-side.jpg",
     "https://images.unsplash.com/photo-1617886322168-72b886573c35?w=1200&h=800&fit=crop&q=80"),

    # === Tesla Model Y ===
    ("tesla-modely-cover.jpg",
     "https://images.unsplash.com/photo-1619317882551-f58fc8a5f3a7?w=1200&h=900&fit=crop&q=80"),
    ("tesla-modely-side.jpg",
     "https://images.unsplash.com/photo-1620891549027-942fdc95d3f5?w=1200&h=800&fit=crop&q=80"),

    # === Tesla Model S ===
    ("tesla-models-cover.jpg",
     "https://images.unsplash.com/photo-1562618817-6674a7e0a7a0?w=1200&h=900&fit=crop&q=80"),
    ("tesla-models-side.jpg",
     "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=1200&h=800&fit=crop&q=80"),

    # === BYD Han (比亚迪汉) ===
    ("byd-han-cover.jpg",
     "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=1200&h=900&fit=crop&q=80"),
    ("byd-han-side.jpg",
     "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=1200&h=800&fit=crop&q=80"),

    # === BYD Tang (比亚迪唐) ===
    ("byd-tang-cover.jpg",
     "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=1200&h=900&fit=crop&q=80"),
    ("byd-tang-side.jpg",
     "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200&h=800&fit=crop&q=80"),

    # === BYD Song PLUS (比亚迪宋PLUS) ===
    ("byd-song-cover.jpg",
     "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=1200&h=900&fit=crop&q=80"),
    ("byd-song-side.jpg",
     "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&h=800&fit=crop&q=80"),

    # === NIO ES6 (蔚来ES6) ===
    ("nio-es6-cover.jpg",
     "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=1200&h=900&fit=crop&q=80"),
    ("nio-es6-side.jpg",
     "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200&h=800&fit=crop&q=80"),

    # === NIO ET7 (蔚来ET7) ===
    ("nio-et7-cover.jpg",
     "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1200&h=900&fit=crop&q=80"),
    ("nio-et7-side.jpg",
     "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200&h=800&fit=crop&q=80"),

    # === NIO ET5 (蔚来ET5) ===
    ("nio-et5-cover.jpg",
     "https://images.unsplash.com/photo-1614200179396-2bdb77ebf81b?w=1200&h=900&fit=crop&q=80"),
    ("nio-et5-side.jpg",
     "https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=1200&h=800&fit=crop&q=80"),

    # === BMW 3 Series (宝马3系) ===
    ("bmw-3series-cover.jpg",
     "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200&h=900&fit=crop&q=80"),
    ("bmw-3series-front.jpg",
     "https://images.unsplash.com/photo-1556189250-72ba954cfc2b?w=1200&h=800&fit=crop&q=80"),
    ("bmw-3series-side.jpg",
     "https://images.unsplash.com/photo-1580274455191-1c62238ce452?w=1200&h=800&fit=crop&q=80"),

    # === BMW X3 ===
    ("bmw-x3-cover.jpg",
     "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=1200&h=900&fit=crop&q=80"),
    ("bmw-x3-side.jpg",
     "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1200&h=800&fit=crop&q=80"),

    # === BMW 5 Series (宝马5系) ===
    ("bmw-5series-cover.jpg",
     "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&h=900&fit=crop&q=80"),
    ("bmw-5series-side.jpg",
     "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200&h=800&fit=crop&q=80"),

    # === Mercedes C-Class (奔驰C级) ===
    ("mercedes-cclass-cover.jpg",
     "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200&h=900&fit=crop&q=80"),
    ("mercedes-cclass-side.jpg",
     "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200&h=800&fit=crop&q=80"),

    # === Mercedes GLC ===
    ("mercedes-glc-cover.jpg",
     "https://images.unsplash.com/photo-1612825173281-9a193378527e?w=1200&h=900&fit=crop&q=80"),
    ("mercedes-glc-side.jpg",
     "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200&h=800&fit=crop&q=80"),

    # === Mercedes E-Class (奔驰E级) ===
    ("mercedes-eclass-cover.jpg",
     "https://images.unsplash.com/photo-1616788494707-ec28f08d05a1?w=1200&h=900&fit=crop&q=80"),
    ("mercedes-eclass-side.jpg",
     "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200&h=800&fit=crop&q=80"),

    # === Xiaomi SU7 (小米SU7) ===
    ("xiaomi-su7-cover.jpg",
     "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1200&h=900&fit=crop&q=80"),
    ("xiaomi-su7-side.jpg",
     "https://images.unsplash.com/photo-1614200179396-2bdb77ebf81b?w=1200&h=800&fit=crop&q=80"),
    ("xiaomi-su7-interior.jpg",
     "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&h=800&fit=crop&q=80"),
]


def download_image(url: str, filepath: str) -> bool:
    """下载单张图片"""
    try:
        req = urllib.request.Request(url, headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        })
        with urllib.request.urlopen(req, context=ssl_ctx, timeout=30) as resp:
            data = resp.read()
            # 检查是否是有效图片（至少 10KB）
            if len(data) < 10240:
                print(f"  ⚠  文件过小 ({len(data)} bytes)，跳过")
                return False
            with open(filepath, "wb") as f:
                f.write(data)
            print(f"  ✓  {os.path.basename(filepath)} ({len(data)//1024} KB)")
            return True
    except Exception as e:
        print(f"  ✗  下载失败: {e}")
        return False


def main():
    print("=" * 55)
    print("  车视界 - 车型图片批量下载工具")
    print("=" * 55)
    print(f"  下载目录: {OUTPUT_DIR}")
    print(f"  共 {len(CAR_IMAGES)} 张图片待下载")
    print("=" * 55)

    success = 0
    failed = 0

    for filename, url in CAR_IMAGES:
        filepath = os.path.join(OUTPUT_DIR, filename)
        if os.path.exists(filepath):
            print(f"  →  已存在，跳过: {filename}")
            success += 1
            continue

        print(f"  下载中: {filename}")
        if download_image(url, filepath):
            success += 1
        else:
            failed += 1
        time.sleep(0.5)  # 避免请求过快

    print("\n" + "=" * 55)
    print(f"  下载完成！成功: {success}, 失败: {failed}")
    print("=" * 55)

    if failed > 0:
        print("\n  提示: 失败的图片可以手动替换后重新运行脚本")
        print("  也可以从以下网站手动下载:")
        print("  - https://unsplash.com/s/photos/tesla")
        print("  - https://www.pexels.com/search/tesla/")
        print("  - https://pixabay.com/images/search/car/")


if __name__ == "__main__":
    main()
