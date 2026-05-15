"""
车视界 - 品牌 Logo 下载脚本
从 WorldVectorLogo / CDN 下载 SVG 格式品牌 Logo

使用方法：
  python scripts/download-logos.py

Logo 将下载到 car-vision-frontend/public/logos/
"""

import os
import sys
import urllib.request
import urllib.error
import ssl
import time
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ssl_ctx = ssl.create_default_context()
ssl_ctx.check_hostname = False
ssl_ctx.verify_mode = ssl.CERT_NONE

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_DIR = os.path.join(BASE_DIR, "car-vision-frontend", "public", "logos")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# SVG Logo 配置 - 使用多个备选源
LOGOS = [
    {
        "filename": "tesla.svg",
        "urls": [
            "https://upload.wikimedia.org/wikipedia/commons/e/e8/Tesla_logo.png",
            "https://cdn.worldvectorlogo.com/logos/tesla-9.svg",
            "https://logo.clearbit.com/tesla.com",
        ]
    },
    {
        "filename": "byd.svg",
        "urls": [
            "https://cdn.worldvectorlogo.com/logos/byd-1.svg",
            "https://logo.clearbit.com/byd.com",
            "https://upload.wikimedia.org/wikipedia/commons/4/4a/BYD_Auto_logo.svg",
        ]
    },
    {
        "filename": "nio.svg",
        "urls": [
            "https://cdn.worldvectorlogo.com/logos/nio-2.svg",
            "https://logo.clearbit.com/nio.com",
            "https://upload.wikimedia.org/wikipedia/commons/5/5e/NIO_logo.svg",
        ]
    },
    {
        "filename": "bmw.svg",
        "urls": [
            "https://cdn.worldvectorlogo.com/logos/bmw-6.svg",
            "https://logo.clearbit.com/bmw.com",
            "https://upload.wikimedia.org/wikipedia/commons/4/44/BMW.svg",
        ]
    },
    {
        "filename": "mercedes.svg",
        "urls": [
            "https://cdn.worldvectorlogo.com/logos/mercedes-benz-7.svg",
            "https://logo.clearbit.com/mercedes-benz.com",
            "https://upload.wikimedia.org/wikipedia/commons/9/90/Mercedes-Logo.svg",
        ]
    },
    {
        "filename": "xiaomi.svg",
        "urls": [
            "https://cdn.worldvectorlogo.com/logos/xiaomi-2.svg",
            "https://logo.clearbit.com/xiaomi.com",
            "https://upload.wikimedia.org/wikipedia/commons/2/29/Xiaomi_logo.svg",
        ]
    },
]


def download(url: str, filepath: str) -> bool:
    try:
        req = urllib.request.Request(url, headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        })
        with urllib.request.urlopen(req, context=ssl_ctx, timeout=15) as resp:
            data = resp.read()
            if len(data) < 100:
                return False
            with open(filepath, "wb") as f:
                f.write(data)
            print(f"  ✓  {os.path.basename(filepath)} ({len(data)} bytes)")
            return True
    except Exception:
        return False


def main():
    print("=" * 50)
    print("  车视界 - 品牌 Logo 下载工具")
    print("=" * 50)
    print(f"  下载目录: {OUTPUT_DIR}")
    print(f"  共 {len(LOGOS)} 个 Logo")
    print("=" * 50)

    success = 0
    for logo in LOGOS:
        filepath = os.path.join(OUTPUT_DIR, logo["filename"])
        if os.path.exists(filepath):
            print(f"  →  已存在: {logo['filename']}")
            success += 1
            continue

        print(f"  下载中: {logo['filename']}")
        downloaded = False
        for url in logo["urls"]:
            if download(url, filepath):
                downloaded = True
                break
            time.sleep(0.3)

        if downloaded:
            success += 1
        else:
            print(f"  ✗  {logo['filename']} 所有源均失败，请手动下载")

    print(f"\n  完成！成功: {success}/{len(LOGOS)}")
    print(f"  手动备选: https://worldvectorlogo.com 搜索品牌名")


if __name__ == "__main__":
    main()
