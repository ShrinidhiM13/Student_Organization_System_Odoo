import { Request, Response } from "express";
import { cloudinaryService } from "../../infrastructure/storage/cloudinary.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";
import { BadRequestError } from "../../shared/errors/bad-request-error";

export class UploadController {
  public uploadImage = async (req: Request, res: Response): Promise<void> => {
    const folder = (req.body.folder as string) || "skyline/general";

    // 1. Check if multipart file was uploaded via Multer
    if (req.file) {
      const result = await cloudinaryService.uploadBuffer(
        req.file.buffer,
        folder,
        req.file.originalname
      );
      sendSuccess(res, result, HttpStatus.CREATED);
      return;
    }

    // 2. Check if image is provided as base64 or remote URL in body
    const image = req.body.image as string;
    if (image) {
      const result = await cloudinaryService.uploadImage(image, folder);
      sendSuccess(res, result, HttpStatus.CREATED);
      return;
    }

    throw new BadRequestError("No image provided. Supply a file or a base64/URL 'image' field.");
  };
}

export const uploadController = new UploadController();
