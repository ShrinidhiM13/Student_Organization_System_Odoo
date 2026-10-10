import { Router } from "express";
import multer from "multer";
import { uploadController } from "./upload.controller";
import { authenticate } from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

// Configure Multer for in-memory handling up to 10MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are permitted"));
    }
  },
});

// Protected upload route
router.post(
  "/image",
  authenticate,
  upload.single("file"),
  asyncHandler(uploadController.uploadImage)
);

export default router;
