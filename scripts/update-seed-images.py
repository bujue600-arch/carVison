"""
车视界 - 更新 seed.ts 中的图片路径

使用方法（先下载图片，再运行此脚本）:
  python scripts/download-car-images.py
  python scripts/download-logos.py
  python scripts/update-seed-images.py

此脚本会修改 prisma/seed.ts，将 coverImage 和 images 字段写入对应车型。
"""

import os
import re
import json
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEED_FILE = os.path.join(BASE_DIR, "car-vision-backend", "prisma", "seed.ts")
IMAGES_DIR = os.path.join(BASE_DIR, "car-vision-backend", "uploads", "images")

# seed.ts 中的车型名称 -> 图片文件映射
# 只映射实际存在于 uploads/images/ 目录中的文件
CAR_IMAGE_MAP = {
    "Model 3": ["tesla-model3-cover.jpg", "tesla-model3-front.jpg", "tesla-model3-side.jpg"],
    "Model Y": ["tesla-modely-cover.jpg", "tesla-modely-side.jpg"],
    "Model S": ["tesla-models-cover.jpg", "tesla-models-side.jpg"],
    "汉": ["byd-han-cover.jpg", "byd-han-side.jpg"],
    "唐": ["byd-tang-cover.jpg", "byd-tang-side.jpg"],
    "宋PLUS": ["byd-song-cover.jpg", "byd-song-side.jpg"],
    "ES6": ["nio-es6-cover.jpg", "nio-es6-side.jpg"],
    "ET7": ["nio-et7-cover.jpg", "nio-et7-side.jpg"],
    "ET5": ["nio-et5-cover.jpg", "nio-et5-side.jpg"],
    "3系": ["bmw-3series-cover.jpg", "bmw-3series-front.jpg", "bmw-3series-side.jpg"],
    "X3": ["bmw-x3-cover.jpg", "bmw-x3-side.jpg"],
    "5系": ["bmw-5series-cover.jpg", "bmw-5series-side.jpg"],
    "C级": ["mercedes-cclass-cover.jpg", "mercedes-cclass-side.jpg"],
    "GLC": ["mercedes-glc-cover.jpg", "mercedes-glc-side.jpg"],
    "E级": ["mercedes-eclass-cover.jpg", "mercedes-eclass-side.jpg"],
    "SU7": ["xiaomi-su7-cover.jpg", "xiaomi-su7-side.jpg", "xiaomi-su7-interior.jpg"],
}


def find_existing_images(filenames):
    """返回实际存在的图片文件列表"""
    existing = []
    for f in filenames:
        if os.path.exists(os.path.join(IMAGES_DIR, f)):
            existing.append(f"/uploads/images/{f}")
    return existing


def update_seed():
    if not os.path.exists(SEED_FILE):
        print(f"  ✗ 找不到: {SEED_FILE}")
        return

    with open(SEED_FILE, "r", encoding="utf-8") as f:
        content = f.read()

    lines = content.split("\n")
    result = []
    current_car = None
    in_data_block = False
    data_start_idx = -1
    updated_count = 0

    i = 0
    while i < len(lines):
        line = lines[i]

        # 检测 prisma.car.create 调用
        if "prisma.car.create" in line:
            in_data_block = True
            data_start_idx = len(result)

        # 在 data 块中检测车型名称
        if in_data_block:
            for car_name in CAR_IMAGE_MAP:
                if f'name: "{car_name}"' in line or f"name: '{car_name}'" in line:
                    current_car = car_name
                    break

        # 检测 data 块结束（遇到 status: CarStatus.ACTIVE 后的 },）
        if in_data_block and current_car and "status: CarStatus.ACTIVE" in line:
            # 检查该车型是否有可用图片
            img_files = CAR_IMAGE_MAP.get(current_car, [])
            existing = find_existing_images(img_files)

            if existing:
                cover = existing[0]
                images = existing

                # 检查是否已有 coverImage
                has_cover = "coverImage:" in "\n".join(result[data_start_idx:])
                has_images = "images:" in "\n".join(result[data_start_idx:])

                if not has_cover and not has_images:
                    # 在 status 行后插入图片字段
                    result.append(line)  # status 行
                    indent = "      "
                    result.append(f'{indent}coverImage: "{cover}",')
                    result.append(f'{indent}images: {json.dumps(images)},')
                    updated_count += 1
                    print(f"  ✓ {current_car}: coverImage + {len(images)} images")
                    i += 1
                    in_data_block = False
                    current_car = None
                    continue

        # 检测 data 块关闭
        if in_data_block and current_car is None and re.match(r'\s*\}\)', line):
            in_data_block = False
            data_start_idx = -1

        result.append(line)
        i += 1

    # 写回
    with open(SEED_FILE, "w", encoding="utf-8") as f:
        f.write("\n".join(result))

    print(f"\n  完成！共更新 {updated_count} 个车型")

    # 统计缺失图片
    missing = []
    for car_name, files in CAR_IMAGE_MAP.items():
        for f in files:
            if not os.path.exists(os.path.join(IMAGES_DIR, f)):
                missing.append(f)
    if missing:
        print(f"\n  ⚠ 缺失 {len(missing)} 张图片（未写入 seed）:")
        for m in missing[:5]:
            print(f"    - {m}")
        if len(missing) > 5:
            print(f"    ... 等 {len(missing)} 张")


if __name__ == "__main__":
    print("=" * 50)
    print("  车视界 - 更新 seed.ts 图片路径")
    print("=" * 50)
    update_seed()
