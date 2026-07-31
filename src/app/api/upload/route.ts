import { NextRequest, NextResponse } from 'next/server';
import { uploadToBlob, uploadMultipleToBlob, validateFile } from '@/lib/blob';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    const folder = formData.get('folder') as string || 'uploads';
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      );
    }

    // Validate all files
    for (const file of files) {
      if (!validateFile(file)) {
        return NextResponse.json(
          { error: `Invalid file: ${file.name}. File must be an image or video under 10MB.` },
          { status: 400 }
        );
      }
    }

    let uploadResults;
    
    if (files.length === 1) {
      // Single file upload
      uploadResults = await uploadToBlob(files[0], folder);
    } else {
      // Multiple files upload
      uploadResults = await uploadMultipleToBlob(files, folder);
    }

    return NextResponse.json({
      success: true,
      message: 'Files uploaded successfully',
      data: uploadResults,
    });

  } catch {
    return NextResponse.json(
      { error: 'Failed to upload files' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const folder = searchParams.get('folder') || 'uploads';
    
    // This would typically require authentication
    // For now, we'll return a simple response
    return NextResponse.json({
      message: 'Upload endpoint ready',
      folder: folder,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to get upload info' },
      { status: 500 }
    );
  }
}
