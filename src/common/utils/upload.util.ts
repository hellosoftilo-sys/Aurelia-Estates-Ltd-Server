import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, join } from 'path';

function ensureUploadDir(subFolder: 'images' | 'brochures'): string {
  const rootDir = process.env.VERCEL
    ? '/tmp/uploads'
    : join(process.cwd(), 'uploads');
  const dir = join(rootDir, subFolder);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function buildFilename(originalName: string): string {
  const ext = extname(originalName).toLowerCase();
  const base = originalName
    .replace(ext, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  return `${base || 'file'}-${uniqueSuffix}${ext}`;
}

export const imageUploadOptions: MulterOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => cb(null, ensureUploadDir('images')),
    filename: (_req, file, cb) => cb(null, buildFilename(file.originalname)),
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      cb(new BadRequestException('Only JPEG, PNG, and WebP images are allowed.'), false);
      return;
    }
    cb(null, true);
  },
};

export const brochureUploadOptions: MulterOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => cb(null, ensureUploadDir('brochures')),
    filename: (_req, file, cb) => cb(null, buildFilename(file.originalname)),
  }),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      cb(new BadRequestException('Only PDF files are allowed for brochures.'), false);
      return;
    }
    cb(null, true);
  },
};
