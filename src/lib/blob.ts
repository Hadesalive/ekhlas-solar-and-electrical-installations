import { put, del, list } from '@vercel/blob';

export interface BlobUploadResult {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: Date;
}

export interface BlobDeleteResult {
  success: boolean;
  message: string;
}

/**
 * Upload a file to Vercel Blob
 * @param file - File object from form data
 * @param folder - Optional folder path within the blob storage
 * @returns Promise<BlobUploadResult>
 */
export async function uploadToBlob(
  file: File,
  folder: string = 'uploads'
): Promise<BlobUploadResult> {
  try {
    // Create a temporary file path
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Generate a unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = file.name.split('.').pop();
    const filename = `${timestamp}-${randomString}.${extension}`;
    const pathname = `${folder}/${filename}`;
    
    // Upload to Vercel Blob
    const blob = await put(pathname, buffer, {
      access: 'public',
      addRandomSuffix: false,
    });
    
    return {
      url: blob.url,
      pathname: blob.pathname,
      size: file.size, // Use the original file size
      uploadedAt: new Date(), // Use current timestamp
    };
  } catch {
    // console.error('Error uploading to blob:', error);
    throw new Error('Failed to upload file to blob storage');
  }
}

/**
 * Upload multiple files to Vercel Blob
 * @param files - Array of File objects
 * @param folder - Optional folder path within the blob storage
 * @returns Promise<BlobUploadResult[]>
 */
export async function uploadMultipleToBlob(
  files: File[],
  folder: string = 'uploads'
): Promise<BlobUploadResult[]> {
  try {
    const uploadPromises = files.map(file => uploadToBlob(file, folder));
    return await Promise.all(uploadPromises);
  } catch {
    // console.error('Error uploading multiple files to blob:', error);
    throw new Error('Failed to upload multiple files to blob storage');
  }
}

/**
 * Delete a file from Vercel Blob
 * @param url - The blob URL to delete
 * @returns Promise<BlobDeleteResult>
 */
export async function deleteFromBlob(url: string): Promise<BlobDeleteResult> {
  try {
    await del(url);
    return {
      success: true,
      message: 'File deleted successfully',
    };
  } catch {
    // console.error('Error deleting from blob:', error);
    return {
      success: false,
      message: 'Failed to delete file from blob storage',
    };
  }
}

/**
 * Delete multiple files from Vercel Blob
 * @param urls - Array of blob URLs to delete
 * @returns Promise<BlobDeleteResult[]>
 */
export async function deleteMultipleFromBlob(urls: string[]): Promise<BlobDeleteResult[]> {
  try {
    const deletePromises = urls.map(url => deleteFromBlob(url));
    return await Promise.all(deletePromises);
  } catch {
    // console.error('Error deleting multiple files from blob:', error);
    throw new Error('Failed to delete multiple files from blob storage');
  }
}

/**
 * List files in a specific folder
 * @param folder - Folder path to list
 * @returns Promise<any>
 */
export async function listBlobFiles(folder: string = 'uploads') {
  try {
    const { blobs } = await list({ prefix: folder });
    return blobs;
  } catch {
    // console.error('Error listing blob files:', error);
    throw new Error('Failed to list files from blob storage');
  }
}

/**
 * Validate file type and size
 * @param file - File object to validate
 * @param maxSize - Maximum file size in bytes (default: 10MB)
 * @param allowedTypes - Array of allowed MIME types
 * @returns boolean
 */
export function validateFile(
  file: File,
  maxSize: number = 10 * 1024 * 1024, // 10MB
  allowedTypes: string[] = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/ogg']
): boolean {
  // Check file size
  if (file.size > maxSize) {
    return false;
  }
  
  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return false;
  }
  
  return true;
}

/**
 * Get file type category (image, video, document, etc.)
 * @param file - File object
 * @returns string
 */
export function getFileTypeCategory(file: File): string {
  if (file.type.startsWith('image/')) {
    return 'image';
  } else if (file.type.startsWith('video/')) {
    return 'video';
  } else if (file.type.startsWith('application/')) {
    return 'document';
  } else {
    return 'other';
  }
}
