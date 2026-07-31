"use client";

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { Button } from './button';
import { FileUpload } from './file-upload';
import { useProductImageUpload } from '@/hooks/useFileUpload';
import { cn } from '@/lib/utils';

export interface ProductMedia {
  id: string;
  url: string;
  type: 'image' | 'video';
  alt?: string;
  isPrimary?: boolean;
}

export interface ProductMediaUploadProps {
  // eslint-disable-next-line no-unused-vars
  onMediaChange: (_media: ProductMedia[]) => void;
  initialMedia?: ProductMedia[];
  className?: string;
  disabled?: boolean;
}

export function ProductMediaUpload({
  onMediaChange,
  initialMedia = [],
  className,
  disabled = false
}: ProductMediaUploadProps) {
  const [media, setMedia] = useState<ProductMedia[]>(initialMedia);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  
  const { uploadProductImages, uploadProductVideos, isUploading: blobUploading } = useProductImageUpload();

  // Update media state when initialMedia changes (for editing)
  useEffect(() => {
    setMedia(initialMedia);
  }, [initialMedia]);

  const handleFilesSelected = useCallback((files: File[]) => {
    setSelectedFiles(files);
  }, []);

  const handleUpload = useCallback(async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    try {
      // Separate images and videos
      const images = selectedFiles.filter(file => file.type.startsWith('image/'));
      const videos = selectedFiles.filter(file => file.type.startsWith('video/'));

      const uploadPromises: Promise<any>[] = [];

      // Upload images
      if (images.length > 0) {
        uploadPromises.push(uploadProductImages(images));
      }

      // Upload videos
      if (videos.length > 0) {
        uploadPromises.push(uploadProductVideos(videos));
      }

      const results = await Promise.all(uploadPromises);
      
      // Flatten results and create media objects
      const newMedia: ProductMedia[] = results.flat().map((result: any, index: number) => ({
        id: `media-${Date.now()}-${index}`,
        url: result.url,
        type: result.pathname.includes('/videos/') ? 'video' : 'image',
        alt: `Product media ${index + 1}`,
        isPrimary: media.length === 0 && index === 0 // First uploaded media becomes primary
      }));

      const updatedMedia = [...media, ...newMedia];
      setMedia(updatedMedia);
      onMediaChange(updatedMedia);
      setSelectedFiles([]);
    } catch {
      // Handle upload error silently
      alert('Failed to upload media. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [selectedFiles, media, uploadProductImages, uploadProductVideos, onMediaChange]);

  const removeMedia = useCallback((id: string) => {
    const updatedMedia = media.filter(m => m.id !== id);
    setMedia(updatedMedia);
    onMediaChange(updatedMedia);
  }, [media, onMediaChange]);

  const setPrimaryMedia = useCallback((id: string) => {
    const updatedMedia = media.map(m => ({
      ...m,
      isPrimary: m.id === id
    }));
    setMedia(updatedMedia);
    onMediaChange(updatedMedia);
  }, [media, onMediaChange]);

  const reorderMedia = useCallback((_fromIndex: number, _toIndex: number) => {
    const updatedMedia = [...media];
    const [movedItem] = updatedMedia.splice(_fromIndex, 1);
    updatedMedia.splice(_toIndex, 0, movedItem);
    setMedia(updatedMedia);
    onMediaChange(updatedMedia);
  }, [media, onMediaChange]);

  return (
    <div className={cn("space-y-6", className)}>
      {/* Upload Section */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            Product Media
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Upload images and videos to showcase your product. First image will be the primary image.
          </p>
        </div>

        <FileUpload
          onFilesSelected={handleFilesSelected}
          multiple={true}
          accept="image/*,video/*"
          maxFiles={10}
          maxSize={10 * 1024 * 1024} // 10MB
          disabled={disabled || isUploading}
          placeholder="Drop product images and videos here"
        />

        {selectedFiles.length > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {selectedFiles.length} file(s) selected
            </span>
            <Button
              onClick={handleUpload}
              disabled={isUploading || blobUploading}
              className="bg-orange-500 hover:bg-orange-600"
            >
              {isUploading || blobUploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Media
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      {/* Media Preview */}
      {media.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-md font-medium text-gray-900 dark:text-gray-100">
              Media ({media.length})
            </h4>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setMedia([]);
                onMediaChange([]);
              }}
            >
              Clear All
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            <AnimatePresence>
              {media.map((item, index) => (
                <ProductMediaItem
                  key={item.id}
                  media={item}
                  index={index}
                  onRemove={() => removeMedia(item.id)}
                  onSetPrimary={() => setPrimaryMedia(item.id)}
                  onReorder={reorderMedia}
                  totalItems={media.length}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

interface ProductMediaItemProps {
  media: ProductMedia;
  index: number;
  onRemove: () => void;
  onSetPrimary: () => void;
  // eslint-disable-next-line no-unused-vars
  onReorder: (_fromIndex: number, _toIndex: number) => void;
  totalItems: number;
}

function ProductMediaItem({
  media,
  index,
  onRemove,
  onSetPrimary,
  onReorder,
  totalItems
}: ProductMediaItemProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const handlePlayPause = useCallback(() => {
    if (media.type === 'video' && videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [media.type, isPlaying]);

  const handleMuteToggle = useCallback(() => {
    if (media.type === 'video' && videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  }, [media.type, isMuted]);

  const moveUp = useCallback(() => {
    if (index > 0) {
      onReorder(index, index - 1);
    }
  }, [index, onReorder]);

  const moveDown = useCallback(() => {
    if (index < totalItems - 1) {
      onReorder(index, index + 1);
    }
  }, [index, totalItems, onReorder]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className={cn(
        "relative group bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden border-2",
        media.isPrimary ? "border-orange-500" : "border-transparent"
      )}
    >
      {/* Media Content */}
      <div className="relative aspect-square">
        {media.type === 'image' ? (
          <img
            src={media.url}
            alt={media.alt || 'Product image'}
            className="w-full h-full object-cover"
          />
        ) : (
          <video
            ref={videoRef}
            src={media.url}
            className="w-full h-full object-cover"
            onEnded={() => setIsPlaying(false)}
            muted={isMuted}
          />
        )}

        {/* Overlay Controls */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-200 flex items-center justify-center">
          {media.type === 'video' && (
            <div className="opacity-0 group-hover:opacity-100 transition-opacity space-x-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={handlePlayPause}
                className="w-8 h-8 p-0 rounded-full"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleMuteToggle}
                className="w-8 h-8 p-0 rounded-full"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>
            </div>
          )}
        </div>

        {/* Primary Badge */}
        {media.isPrimary && (
          <div className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
            Primary
          </div>
        )}

        {/* Remove Button */}
        <button
          onClick={onRemove}
          className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Media Info */}
      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600 dark:text-gray-400 capitalize">
            {media.type}
          </span>
          <div className="flex items-center space-x-1">
            {index > 0 && (
              <button
                onClick={moveUp}
                className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                ↑
              </button>
            )}
            {index < totalItems - 1 && (
              <button
                onClick={moveDown}
                className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                ↓
              </button>
            )}
          </div>
        </div>

        {/* Set Primary Button */}
        {!media.isPrimary && (
          <Button
            size="sm"
            variant="outline"
            onClick={onSetPrimary}
            className="w-full text-xs"
          >
            Set as Primary
          </Button>
        )}
      </div>
    </motion.div>
  );
}
