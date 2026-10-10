import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { cloudinary } from '../../config/cloudinary';
import { env } from '../../config/env';
import { sendSuccess } from '../../shared/utils/response';
import { BadRequestError } from '../../shared/errors/AppError';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new BadRequestError('Only image files (JPEG, PNG, WebP, GIF) and PDFs are allowed.'));
    }
  },
});

async function handleFileUpload(req: Request, res: Response, next: NextFunction, folder: string) {
  try {
    if (!req.file) {
      throw new BadRequestError('No file provided in form data.');
    }

    const isPdf = req.file.mimetype === 'application/pdf';

    // Upload to Cloudinary if configured
    if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
      try {
        const b64 = Buffer.from(req.file.buffer).toString('base64');
        const dataURI = `data:${req.file.mimetype};base64,${b64}`;
        const uploadResult = await cloudinary.uploader.upload(dataURI, {
          folder,
          resource_type: isPdf ? 'raw' : 'image',
        });

        return sendSuccess({
          res,
          statusCode: 201,
          message: 'File uploaded successfully to cloud.',
          data: {
            url: uploadResult.secure_url,
            publicId: uploadResult.public_id,
            format: uploadResult.format,
            size: req.file.size,
            filename: req.file.originalname,
          },
        });
      } catch (cloudErr) {
        console.warn(`[Cloudinary Warning] Falling back to persistent data URI for ${folder}:`, cloudErr);
      }
    }

    // Reliable fallback: Data URI persisted cleanly in database
    const b64 = Buffer.from(req.file.buffer).toString('base64');
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    return sendSuccess({
      res,
      statusCode: 201,
      message: 'File processed and saved successfully.',
      data: {
        url: dataURI,
        size: req.file.size,
        filename: req.file.originalname,
      },
    });
  } catch (err) {
    return next(err);
  }
}

// Student ID Card upload
router.post('/id-card', upload.single('file'), (req, res, next) =>
  handleFileUpload(req, res, next, 'skyline/id-cards')
);

// Profile avatar image upload
router.post('/profile', upload.single('file'), (req, res, next) =>
  handleFileUpload(req, res, next, 'skyline/profiles')
);

// Expense receipt document upload
router.post('/receipt', upload.single('file'), (req, res, next) =>
  handleFileUpload(req, res, next, 'skyline/receipts')
);

// Event banner image upload
router.post('/event', upload.single('file'), (req, res, next) =>
  handleFileUpload(req, res, next, 'skyline/events')
);

// Generic upload endpoint
router.post('/', upload.single('file'), (req, res, next) =>
  handleFileUpload(req, res, next, 'skyline/uploads')
);

export default router;
