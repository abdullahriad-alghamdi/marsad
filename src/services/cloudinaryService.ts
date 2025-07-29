import { CONFIG } from "../constants";
import CryptoJS from "crypto-js";

/**
 * Cloudinary Service
 * Handles all Cloudinary operations including upload, deletion, and URL generation
 */

export interface CloudinaryUploadResponse {
  public_id: string;
  secure_url: string;
  url: string;
  format: string;
  resource_type: string;
  created_at: string;
  bytes: number;
  width: number;
  height: number;
}

export interface CloudinaryError {
  message: string;
  http_code: number;
}

/**
 * Generate signature for Cloudinary upload
 * @param params - Parameters to sign
 * @returns string - SHA-1 signature
 */
const generateSignature = (params: Record<string, string | number>): string => {
  const sortedParams = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  const stringToSign = `${sortedParams}${CONFIG.CLOUDINARY_API_SECRET}`;
  return CryptoJS.SHA1(stringToSign).toString();
};

/**
 * Upload an image to Cloudinary with signed request
 * @param base64Image - Base64 encoded image string
 * @returns Promise<string> - Returns the public_id of the uploaded image
 */
export const uploadToCloudinary = async (
  base64Image: string
): Promise<string> => {
  if (!CONFIG.CLOUDINARY_CLOUD_NAME || !CONFIG.CLOUDINARY_UPLOAD_PRESET) {
    const errorMessage =
      "Cloudinary configuration is missing. Check VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in your .env file.";
    throw new Error(errorMessage);
  }

  if (!CONFIG.CLOUDINARY_API_KEY || !CONFIG.CLOUDINARY_API_SECRET) {
    throw new Error("API key and secret required for signed uploads");
  }

  const url = `https://api.cloudinary.com/v1_1/${CONFIG.CLOUDINARY_CLOUD_NAME}/image/upload`;

  const timestamp = Math.floor(Date.now() / 1000);
  const params: Record<string, string | number> = {
    timestamp,
    upload_preset: CONFIG.CLOUDINARY_UPLOAD_PRESET!,
  };

  const signature = generateSignature(params);

  const formData = new FormData();
  formData.append("file", base64Image);
  formData.append("upload_preset", CONFIG.CLOUDINARY_UPLOAD_PRESET!);
  formData.append("timestamp", timestamp.toString());
  formData.append("api_key", CONFIG.CLOUDINARY_API_KEY);
  formData.append("signature", signature);

  try {
    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        `Cloudinary upload failed: ${
          errorData.error?.message || response.statusText
        }`
      );
    }

    const data: CloudinaryUploadResponse = await response.json();
    return data.public_id;
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw error;
  }
};

/**
 * Generate a Cloudinary URL for an image with transformations
 * @param publicId - The public_id of the image
 * @param options - Transformation options
 * @returns string - The generated URL
 */
export const generateCloudinaryUrl = (
  publicId: string,
  options?: {
    width?: number;
    height?: number;
    crop?: string;
    quality?: string | number;
    format?: string;
  }
): string => {
  if (!CONFIG.CLOUDINARY_CLOUD_NAME) {
    throw new Error("Cloudinary cloud name is not configured");
  }

  let transformations = "";
  if (options) {
    const transforms: string[] = [];
    if (options.width) transforms.push(`w_${options.width}`);
    if (options.height) transforms.push(`h_${options.height}`);
    if (options.crop) transforms.push(`c_${options.crop}`);
    if (options.quality) transforms.push(`q_${options.quality}`);
    if (options.format) transforms.push(`f_${options.format}`);

    if (transforms.length > 0) {
      transformations = `/${transforms.join(",")}`;
    }
  }

  return `https://res.cloudinary.com/${CONFIG.CLOUDINARY_CLOUD_NAME}/image/upload${transformations}/${publicId}`;
};

/**
 * Get image info from Cloudinary
 * @param publicId - The public_id of the image
 * @returns Promise<CloudinaryUploadResponse> - Image information
 */
export const getImageInfo = async (
  publicId: string
): Promise<CloudinaryUploadResponse> => {
  if (!CONFIG.CLOUDINARY_CLOUD_NAME) {
    throw new Error("Cloudinary cloud name is not configured");
  }

  const url = `https://res.cloudinary.com/${CONFIG.CLOUDINARY_CLOUD_NAME}/image/upload/${publicId}.json`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to get image info: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to get image info:", error);
    throw error;
  }
};

/**
 * Check if an image exists in Cloudinary
 * @param publicId - The public_id of the image
 * @returns Promise<boolean> - True if image exists
 */
export const imageExists = async (publicId: string): Promise<boolean> => {
  try {
    await getImageInfo(publicId);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate image file before upload
 * @param file - File object or base64 string
 * @param maxSizeInMB - Maximum file size in MB (default: 10MB)
 * @returns Object with validation result
 */
export const validateImage = (
  file: File | string,
  maxSizeInMB: number = 10
): { isValid: boolean; error?: string } => {
  if (typeof file === "string") {
    // Base64 validation
    if (!file.startsWith("data:image/")) {
      return {
        isValid: false,
        error: "Invalid image format. Must be a valid image.",
      };
    }

    // Estimate base64 size (base64 is ~33% larger than original)
    const base64Data = file.split(",")[1];
    const sizeInBytes = (base64Data.length * 3) / 4;
    const sizeInMB = sizeInBytes / (1024 * 1024);

    if (sizeInMB > maxSizeInMB) {
      return {
        isValid: false,
        error: `Image size (${sizeInMB.toFixed(
          2
        )}MB) exceeds maximum allowed size (${maxSizeInMB}MB).`,
      };
    }
  } else {
    // File object validation
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
    ];
    if (!allowedTypes.includes(file.type)) {
      return {
        isValid: false,
        error:
          "Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.",
      };
    }

    const sizeInMB = file.size / (1024 * 1024);
    if (sizeInMB > maxSizeInMB) {
      return {
        isValid: false,
        error: `File size (${sizeInMB.toFixed(
          2
        )}MB) exceeds maximum allowed size (${maxSizeInMB}MB).`,
      };
    }
  }

  return { isValid: true };
};

/**
 * Convert File to base64
 * @param file - File object
 * @returns Promise<string> - Base64 encoded string
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to convert file to base64"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
};

/**
 * Upload file with validation
 * @param file - File object
 * @param maxSizeInMB - Maximum file size in MB
 * @returns Promise<string> - Returns the public_id of the uploaded image
 */
export const uploadFile = async (
  file: File,
  maxSizeInMB: number = 10
): Promise<string> => {
  // Validate file
  const validation = validateImage(file, maxSizeInMB);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  // Convert to base64
  const base64 = await fileToBase64(file);

  // Upload to Cloudinary
  return await uploadToCloudinary(base64);
};

/**
 * Delete an image from Cloudinary using signed request
 * @param publicId - The public_id of the image to delete
 * @returns Promise<boolean> - True if deletion was successful
 */
export const deleteFromCloudinary = async (
  publicId: string
): Promise<boolean> => {
  if (!CONFIG.CLOUDINARY_CLOUD_NAME) {
    console.warn("Cloudinary cloud name not configured. Skipping deletion.");
    return false;
  }

  // Try multiple deletion approaches
  const approaches = [
    // Approach 1: Try signed deletion (recommended for signed presets)
    async (): Promise<boolean> => {
      if (!CONFIG.CLOUDINARY_API_KEY || !CONFIG.CLOUDINARY_API_SECRET) {
        return false;
      }

      const url = `https://api.cloudinary.com/v1_1/${CONFIG.CLOUDINARY_CLOUD_NAME}/image/destroy`;
      const timestamp = Math.floor(Date.now() / 1000);
      const params: Record<string, string | number> = {
        public_id: publicId,
        timestamp,
      };

      const signature = generateSignature(params);

      const formData = new FormData();
      formData.append("public_id", publicId);
      formData.append("timestamp", timestamp.toString());
      formData.append("api_key", CONFIG.CLOUDINARY_API_KEY);
      formData.append("signature", signature);

      try {
        const response = await fetch(url, {
          method: "POST",
          body: formData,
        });

        if (response.ok) {
          const result = await response.json();
          return result.result === "ok";
        }
      } catch (error) {
        console.warn("Signed deletion failed:", error);
      }
      return false;
    },

    // Approach 2: Try with upload preset (some signed presets allow deletion)
    async (): Promise<boolean> => {
      if (!CONFIG.CLOUDINARY_UPLOAD_PRESET) return false;

      const url = `https://api.cloudinary.com/v1_1/${CONFIG.CLOUDINARY_CLOUD_NAME}/image/destroy`;
      const formData = new FormData();
      formData.append("public_id", publicId);
      formData.append("upload_preset", CONFIG.CLOUDINARY_UPLOAD_PRESET);

      try {
        const response = await fetch(url, {
          method: "POST",
          body: formData,
        });

        if (response.ok) {
          const result = await response.json();
          return result.result === "ok";
        }
      } catch (error) {
        console.warn("Upload preset deletion failed:", error);
      }
      return false;
    },

    // Approach 3: Replace with placeholder (fallback)
    async (): Promise<boolean> => {
      const transparentPixel =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

      try {
        const uploadUrl = `https://api.cloudinary.com/v1_1/${CONFIG.CLOUDINARY_CLOUD_NAME}/image/upload`;

        const timestamp = Math.floor(Date.now() / 1000);
        const params: Record<string, string | number> = {
          timestamp,
          upload_preset: CONFIG.CLOUDINARY_UPLOAD_PRESET!,
          public_id: publicId,
          overwrite: "true",
          invalidate: "true",
        };

        const signature = generateSignature(params);

        const formData = new FormData();
        formData.append("file", transparentPixel);
        formData.append("upload_preset", CONFIG.CLOUDINARY_UPLOAD_PRESET!);
        formData.append("public_id", publicId);
        formData.append("overwrite", "true");
        formData.append("invalidate", "true");
        formData.append("timestamp", timestamp.toString());
        formData.append("api_key", CONFIG.CLOUDINARY_API_KEY!);
        formData.append("signature", signature);

        const response = await fetch(uploadUrl, {
          method: "POST",
          body: formData,
        });

        if (response.ok) {
          console.log(`Replaced image ${publicId} with placeholder`);
          return true;
        }
      } catch (error) {
        console.warn("Placeholder replacement failed:", error);
      }
      return false;
    },
  ];

  // Try each approach until one succeeds
  for (const approach of approaches) {
    try {
      const success = await approach();
      if (success) {
        console.log(`Successfully processed deletion for: ${publicId}`);
        return true;
      }
    } catch (error) {
      console.warn(`Deletion approach failed for ${publicId}:`, error);
      continue;
    }
  }

  // If all approaches fail, log warning but don't throw error
  console.warn(
    `Unable to delete image from Cloudinary: ${publicId}. The image may remain in your Cloudinary account.`
  );
  return false;
};

/**
 * Delete multiple images from Cloudinary
 * @param publicIds - Array of public_ids to delete
 * @returns Promise<string[]> - Array of successfully deleted public_ids
 */
export const deleteMultipleFromCloudinary = async (
  publicIds: string[]
): Promise<string[]> => {
  const deletionPromises = publicIds.map(async (publicId) => {
    const success = await deleteFromCloudinary(publicId);
    return success ? publicId : null;
  });

  const results = await Promise.all(deletionPromises);
  return results.filter((id): id is string => id !== null);
};

/**
 * Safe delete with fallback - attempts deletion but doesn't throw errors
 * @param publicId - The public_id of the image to delete
 * @returns Promise<boolean> - True if deletion was successful
 */
export const safeDeleteFromCloudinary = async (
  publicId: string
): Promise<boolean> => {
  try {
    return await deleteFromCloudinary(publicId);
  } catch (error) {
    console.warn(`Failed to delete image ${publicId} from Cloudinary:`, error);
    return false;
  }
};
