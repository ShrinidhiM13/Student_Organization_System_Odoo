import { v2 as cloudinary, UploadApiResponse } from "cloudinary";
import { env } from "../../config/env";
import { logger } from "../../config/logger";
import { BadRequestError } from "../../shared/errors/bad-request-error";

export interface UploadResult {
  url: string;
  secureUrl: string;
  publicId: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
}

export class CloudinaryService {
  private isConfigured: boolean = false;

  constructor() {
    this.configure();
  }

  private configure(): void {
    if (env.CLOUDINARY_URL) {
      cloudinary.config({
        cloudinary_url: env.CLOUDINARY_URL,
      });
      this.isConfigured = true;
      logger.info("Cloudinary configured via CLOUDINARY_URL");
      return;
    }

    if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
      cloudinary.config({
        cloud_name: env.CLOUDINARY_CLOUD_NAME,
        api_key: env.CLOUDINARY_API_KEY,
        api_secret: env.CLOUDINARY_API_SECRET,
        secure: true,
      });
      this.isConfigured = true;
      logger.info("Cloudinary configured via API credentials", {
        cloudName: env.CLOUDINARY_CLOUD_NAME,
      });
      return;
    }

    logger.warn("Cloudinary credentials are not configured. Uploads will fail until credentials are provided.");
  }

  public isAvailable(): boolean {
    return this.isConfigured;
  }

  /**
   * Upload image from a base64 Data URL, remote URL, or file path
   */
  public async uploadImage(
    fileSource: string,
    folder: string = "skyline/general"
  ): Promise<UploadResult> {
    if (!this.isConfigured) {
      throw new BadRequestError("Cloudinary storage is not configured on the server");
    }

    try {
      const result: UploadApiResponse = await cloudinary.uploader.upload(fileSource, {
        folder,
        resource_type: "image",
      });

      return {
        url: result.url,
        secureUrl: result.secure_url,
        publicId: result.public_id,
        format: result.format,
        bytes: result.bytes,
        width: result.width,
        height: result.height,
      };
    } catch (error) {
      logger.error("Failed to upload image to Cloudinary", {
        error: (error as Error).message,
        folder,
      });
      throw new BadRequestError(`Cloudinary upload failed: ${(error as Error).message}`);
    }
  }

  /**
   * Upload image buffer directly (e.g. from Multer memory storage)
   */
  public async uploadBuffer(
    buffer: Buffer,
    folder: string = "skyline/general",
    filename?: string
  ): Promise<UploadResult> {
    if (!this.isConfigured) {
      throw new BadRequestError("Cloudinary storage is not configured on the server");
    }

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
          public_id: filename ? filename.replace(/\.[^/.]+$/, "") : undefined,
        },
        (error, result) => {
          if (error || !result) {
            logger.error("Failed to stream image to Cloudinary", {
              error: error?.message,
              folder,
            });
            return reject(
              new BadRequestError(`Cloudinary upload failed: ${error?.message || "Unknown error"}`)
            );
          }

          resolve({
            url: result.url,
            secureUrl: result.secure_url,
            publicId: result.public_id,
            format: result.format,
            bytes: result.bytes,
            width: result.width,
            height: result.height,
          });
        }
      );

      uploadStream.end(buffer);
    });
  }

  /**
   * Delete an image by its Cloudinary public ID
   */
  public async deleteImage(publicId: string): Promise<boolean> {
    if (!this.isConfigured) {
      return false;
    }

    try {
      const result = await cloudinary.uploader.destroy(publicId);
      return result.result === "ok";
    } catch (error) {
      logger.error("Failed to delete image from Cloudinary", {
        publicId,
        error: (error as Error).message,
      });
      return false;
    }
  }
}

export const cloudinaryService = new CloudinaryService();
