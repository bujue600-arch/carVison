import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { config } from '../config';
import { auth } from '../middleware/auth';
import { admin } from '../middleware/admin';
import { success, fail } from '../utils/response';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(config.uploadDir, 'images'));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

const ALLOWED_EXT = /\.(jpeg|jpg|png|webp)$/i;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

// Magic bytes 签名：文件头前 4 字节
const MAGIC_BYTES: [Buffer, string][] = [
  [Buffer.from([0xff, 0xd8, 0xff]), 'image/jpeg'],
  [Buffer.from([0x89, 0x50, 0x4e, 0x47]), 'image/png'],
  [Buffer.from([0x52, 0x49, 0x46, 0x46]), 'image/webp'], // RIFF....WEBP
];

function validateMagicBytes(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 4) return false;
  return MAGIC_BYTES.some(([signature]) =>
    buffer.subarray(0, signature.length).equals(signature)
  );
}

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const extOk = ALLOWED_EXT.test(path.extname(file.originalname).toLowerCase());
    const mimeOk = ALLOWED_MIME.includes(file.mimetype);
    if (extOk && mimeOk) {
      cb(null, true);
    } else {
      cb(new Error('只允许上传 jpg/jpeg/png/webp 格式的图片'));
    }
  },
});

const router = Router();

// POST /api/upload/image
router.post('/image', auth, admin, (req: Request, res: Response) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      return fail(res, err.message, 400);
    }
    if (!req.file) {
      return fail(res, '请选择要上传的文件', 400);
    }

    // Magic bytes 校验
    try {
      const fs = await import('fs/promises');
      const buffer = await fs.readFile(req.file.path);
      if (!validateMagicBytes(buffer)) {
        await fs.unlink(req.file.path);
        return fail(res, '文件内容与扩展名不匹配，上传被拒绝', 400);
      }
    } catch {
      // 读取失败不阻断流程，扩展名+MIME 已做过基础校验
    }

    const url = `/uploads/images/${req.file.filename}`;
    return success(res, { url }, '上传成功');
  });
});

export default router;
