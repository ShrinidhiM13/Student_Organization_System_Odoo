import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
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
      cb(new BadRequestError('Only image files (JPEG, PNG, WebP) and PDFs are allowed.'));
    }
  },
});

router.post(
  '/id-card',
  upload.single('file'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new BadRequestError('No file provided in form data.');
      }

      // If Cloudinary configured, stream to Cloudinary
      if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
        try {
          const b64 = Buffer.from(req.file.buffer).toString('base64');
          const dataURI = `data:${req.file.mimetype};base64,${b64}`;
          const uploadResult = await cloudinary.uploader.upload(dataURI, {
            folder: 'skyline/id-cards',
            resource_type: req.file.mimetype === 'application/pdf' ? 'raw' : 'image',
          });

          return sendSuccess({
            res,
            statusCode: 201,
            message: 'ID Card uploaded successfully to cloud.',
            data: {
              url: uploadResult.secure_url,
              publicId: uploadResult.public_id,
              format: uploadResult.format,
              size: req.file.size,
            },
          });
        } catch (cloudErr) {
          console.warn('Cloudinary upload fallback to data URI:', cloudErr);
        }
      }

      // Fallback: Data URI
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;

      return sendSuccess({
        res,
        statusCode: 201,
        message: 'File processed successfully.',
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
);

// Generic upload endpoint
router.post(
  '/',
  upload.single('file'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new BadRequestError('No file provided in form data.');
      }

      if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
        try {
          const b64 = Buffer.from(req.file.buffer).toString('base64');
          const dataURI = `data:${req.file.mimetype};base64,${b64}`;
          const uploadResult = await cloudinary.uploader.upload(dataURI, {
            folder: 'skyline/uploads',
          });

          return sendSuccess({
            res,
            statusCode: 201,
            message: 'File uploaded successfully.',
            data: {
              url: uploadResult.secure_url,
              publicId: uploadResult.public_id,
              size: req.file.size,
            },
          });
        } catch (cloudErr) {
          console.warn('Cloudinary upload fallback to data URI:', cloudErr);
        }
      }

      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;

      return sendSuccess({
        res,
        statusCode: 201,
        message: 'File processed successfully.',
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
);

export default router;
