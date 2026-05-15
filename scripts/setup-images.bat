@echo off
chcp 65001 >nul
echo ============================================================
echo   车视界 - 图片资源一键配置工具
echo ============================================================
echo.

REM 切换到项目根目录
cd /d "%~dp0.."

echo [步骤 1/3] 下载品牌 Logo...
python scripts/download-logos.py
echo.

echo [步骤 2/3] 下载车型图片...
python scripts/download-car-images.py
echo.

echo [步骤 3/3] 更新 seed.ts 图片路径...
python scripts/update-seed-images.py
echo.

echo ============================================================
echo   全部完成！
echo.
echo   下一步操作:
echo   1. 检查 uploads/images/ 目录中的图片
echo   2. 重新运行 seed: cd car-vision-backend ^&^& npx prisma db seed
echo   3. 启动项目查看效果
echo ============================================================
pause
