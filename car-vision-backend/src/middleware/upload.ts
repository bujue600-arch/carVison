import multer from 'multer';
import path from 'path';
import { config } from '../config';

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    const sub = file.fieldname === 'model' ? 'models' : 'images';
    cb(null, path.join(config.uploadDir, sub));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

const ALLOWED_EXT = /\.(jpeg|jpg|png|gif|webp|glb|gltf)$/i;

const ALLOWED_MIME = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'model/gltf-binary', 'model/gltf+json',
  'application/octet-stream', // glb sometimes served as generic binary
];

export const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const extOk = ALLOWED_EXT.test(path.extname(file.originalname).toLowerCase());
    const mimeOk = ALLOWED_MIME.includes(file.mimetype);
    if (extOk && mimeOk) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件格式，仅允许 jpg/png/gif/webp/glb/gltf'));
    }
  },
});
