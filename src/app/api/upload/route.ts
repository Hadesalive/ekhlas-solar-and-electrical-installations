import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { uploadToBlob, uploadMultipleToBlob, validateFile } from '@/lib/blob';

async function getAuthenticatedUser(request: NextRequest) {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll() {
          // No-op: route handlers can't set response cookies on this shared
          // helper; auth state is refreshed by the middleware for
          // /dashboard requests, and uploads don't need to persist cookies.
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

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
