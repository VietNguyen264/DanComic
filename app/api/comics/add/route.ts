import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/utils/admin-session';

interface AddComicRequest {
  comicName?: string;
  comicCover?: string;
  comicDescription?: string;
  comicAuthor?: string;
  comicGenre?: string;
  chapter?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    if (!isAdminRequest(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized - Admin access required' },
        { status: 401 }
      );
    }

    const comicData: AddComicRequest = await request.json();

    // Validate comic data
    if (!comicData.comicName?.trim() || !comicData.comicGenre?.trim()) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Call MockAPI directly
    const mockApiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://69d6fefd9c5ebb0918c6e261.mockapi.io';
    const response = await fetch(`${mockApiUrl}/comic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(comicData),
    });

    if (!response.ok) {
      throw new Error('MockAPI error');
    }

    const data = await response.json();
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to add comic' },
      { status: 500 }
    );
  }
}
