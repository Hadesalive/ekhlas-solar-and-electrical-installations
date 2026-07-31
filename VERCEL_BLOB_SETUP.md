# Vercel Blob Storage Setup Guide

This guide explains how to set up Vercel Blob storage for handling image and video uploads in the UPS Systems Rescue application.

## What is Vercel Blob?

Vercel Blob is a serverless storage service that allows you to store and serve files (images, videos, documents) directly from your Vercel deployment. It's perfect for handling media uploads without managing a separate storage service.

## Setup Steps

### 1. Install Vercel Blob Package

```bash
npm install @vercel/blob
```

### 2. Get Your Blob Token

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project
3. Go to **Storage** → **Blob**
4. Click **Create Blob Store**
5. Give it a name (e.g., `ups-systems-media`)
6. Copy the **Read/Write Token**

### 3. Add Environment Variables

Add the following to your `.env.local` file:

```env
BLOB_READ_WRITE_TOKEN=your_vercel_blob_token_here
```

**Important:** Never commit this token to version control!

### 4. Deploy to Vercel

Make sure to add the environment variable in your Vercel project settings:

1. Go to your project in Vercel Dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add `BLOB_READ_WRITE_TOKEN` with your token value
4. Redeploy your project

## Features Implemented

### File Upload Components

- **`FileUpload`**: Generic drag-and-drop file upload component
- **`ProductMediaUpload`**: Specialized component for product images and videos
- **`useFileUpload`**: React hook for managing uploads with progress tracking

### API Endpoints

- **`/api/upload`**: Handles file uploads to Vercel Blob
- Supports single and multiple file uploads
- File validation (type, size)
- Organized folder structure

### Database Integration

- Enhanced products table with media support
- Primary image selection
- Video URL storage
- Media metadata support

## Usage Examples

### Basic File Upload

```tsx
import { FileUpload } from '@/components/ui/file-upload';

function MyComponent() {
  const handleFiles = (files: File[]) => {
    console.log('Selected files:', files);
  };

  return (
    <FileUpload
      onFilesSelected={handleFiles}
      multiple={true}
      accept="image/*,video/*"
      maxFiles={5}
      maxSize={10 * 1024 * 1024} // 10MB
    />
  );
}
```

### Product Media Upload

```tsx
import { ProductMediaUpload } from '@/components/ui/product-media-upload';

function ProductForm() {
  const handleMediaChange = (media: ProductMedia[]) => {
    console.log('Product media:', media);
  };

  return (
    <ProductMediaUpload
      onMediaChange={handleMediaChange}
      initialMedia={existingMedia}
    />
  );
}
```

### Using the Upload Hook

```tsx
import { useProductImageUpload } from '@/hooks/useFileUpload';

function MyComponent() {
  const { uploadProductImages, isUploading, uploads } = useProductImageUpload();

  const handleUpload = async (files: File[]) => {
    try {
      const results = await uploadProductImages(files);
      console.log('Upload successful:', results);
    } catch (error) {
      console.error('Upload failed:', error);
    }
  };

  return (
    <div>
      {/* Your upload UI */}
      {isUploading && <p>Uploading...</p>}
    </div>
  );
}
```

## File Structure

```
src/
├── lib/
│   └── blob.ts                 # Vercel Blob utilities
├── hooks/
│   └── useFileUpload.ts        # Upload management hooks
├── components/ui/
│   ├── file-upload.tsx         # Generic file upload component
│   └── product-media-upload.tsx # Product-specific media upload
└── app/api/
    └── upload/
        └── route.ts            # Upload API endpoint
```

## Database Migration

Run the product media migration to enhance your products table:

```sql
-- Run the migration file
\i database/product_media_migration.sql
```

This will add:
- `primary_image_url` column
- `video_urls` array column
- `media_metadata` JSON column
- Automatic primary image management
- Media summary functions

## Security Considerations

1. **File Validation**: All uploads are validated for type and size
2. **Access Control**: Files are stored with public access (adjust as needed)
3. **Rate Limiting**: Consider implementing rate limiting for production
4. **Authentication**: Add authentication to upload endpoints as needed

## Cost Considerations

Vercel Blob pricing:
- **Storage**: $0.20 per GB per month
- **Bandwidth**: $0.40 per GB
- **Operations**: $0.0004 per 1,000 operations

For a typical e-commerce site, costs are usually minimal.

## Troubleshooting

### Common Issues

1. **"Token not found" error**
   - Check your environment variable is set correctly
   - Ensure the token is added to Vercel project settings

2. **Upload fails**
   - Check file size limits (default: 10MB)
   - Verify file types are accepted
   - Check browser console for errors

3. **Files not displaying**
   - Verify the upload was successful
   - Check the returned URLs are accessible
   - Ensure proper CORS settings

### Debug Mode

Enable debug logging by adding to your environment:

```env
DEBUG=vercel:blob
```

## Next Steps

1. **Implement authentication** for upload endpoints
2. **Add image optimization** using Vercel's Image Optimization
3. **Implement CDN** for better global performance
4. **Add file compression** for videos
5. **Implement backup strategy** for important media

## Support

- [Vercel Blob Documentation](https://vercel.com/docs/storage/vercel-blob)
- [Vercel Blob Examples](https://github.com/vercel/vercel/tree/main/examples/blob)
- [Vercel Community](https://github.com/vercel/vercel/discussions)
