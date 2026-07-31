import { useState, useCallback } from 'react';

export interface UploadProgress {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
}

export interface UploadResult {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: Date;
}

export interface UseFileUploadReturn {
  uploads: UploadProgress[];
  isUploading: boolean;
  // eslint-disable-next-line no-unused-vars
  uploadFiles: (files: File[], folder?: string) => Promise<UploadResult[]>;
  clearUploads: () => void;
  // eslint-disable-next-line no-unused-vars
  removeUpload: (index: number) => void;
}

export function useFileUpload(): UseFileUploadReturn {
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const uploadFiles = useCallback(async (files: File[], folder: string = 'uploads'): Promise<UploadResult[]> => {
    setIsUploading(true);
    
    // Initialize upload progress for all files
    const initialUploads: UploadProgress[] = files.map(file => ({
      file,
      progress: 0,
      status: 'pending' as const,
    }));
    
    setUploads(initialUploads);

    try {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));
      formData.append('folder', folder);

      // Simulate progress updates (in a real app, you'd use XMLHttpRequest or fetch with progress)
      const progressInterval = setInterval(() => {
        setUploads(prev => prev.map(upload => {
          if (upload.status === 'pending') {
            return { ...upload, status: 'uploading' as const, progress: 0 };
          } else if (upload.status === 'uploading' && upload.progress < 90) {
            return { ...upload, progress: upload.progress + Math.random() * 30 };
          }
          return upload;
        }));
      }, 200);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const result = await response.json();
      
      // Mark all uploads as completed
      setUploads(prev => prev.map(upload => ({
        ...upload,
        status: 'completed' as const,
        progress: 100,
      })));

      setIsUploading(false);
      return result.data;

    } catch (error) {
      // console.error('Upload error:', error);
      
      // Mark all uploads as failed
      setUploads(prev => prev.map(upload => ({
        ...upload,
        status: 'error' as const,
        error: error instanceof Error ? error.message : 'Upload failed',
      })));

      setIsUploading(false);
      throw error;
    }
  }, []);

  const clearUploads = useCallback(() => {
    setUploads([]);
  }, []);

  const removeUpload = useCallback((index: number) => {
    setUploads(prev => prev.filter((_, i) => i !== index));
  }, []);

  return {
    uploads,
    isUploading,
    uploadFiles,
    clearUploads,
    removeUpload,
  };
}

// Specialized hook for product image uploads
export function useProductImageUpload() {
  const { uploads, isUploading, uploadFiles, clearUploads, removeUpload } = useFileUpload();

  const uploadProductImages = useCallback(async (files: File[]) => {
    return uploadFiles(files, 'products');
  }, [uploadFiles]);

  const uploadProductVideos = useCallback(async (files: File[]) => {
    return uploadFiles(files, 'products/videos');
  }, [uploadFiles]);

  return {
    uploads,
    isUploading,
    uploadProductImages,
    uploadProductVideos,
    clearUploads,
    removeUpload,
  };
}

// Specialized hook for portfolio media uploads
export function usePortfolioMediaUpload() {
  const { uploads, isUploading, uploadFiles, clearUploads, removeUpload } = useFileUpload();

  const uploadPortfolioImages = useCallback(async (files: File[]) => {
    return uploadFiles(files, 'portfolio');
  }, [uploadFiles]);

  const uploadPortfolioVideos = useCallback(async (files: File[]) => {
    return uploadFiles(files, 'portfolio/videos');
  }, [uploadFiles]);

  return {
    uploads,
    isUploading,
    uploadPortfolioImages,
    uploadPortfolioVideos,
    clearUploads,
    removeUpload,
  };
}
