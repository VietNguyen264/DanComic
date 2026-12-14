import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/utils/admin-session';

interface AddBookRequest {
  bookName?: string;
  bookCover?: string;
  bookDescription?: string;
  bookPrice?: string;
  bookGenre?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    if (!isAdminRequest(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized - Admin access required' },
        { status: 401 }
      );
    }

    const bookData: AddBookRequest = await request.json();

    // Validate book data
    if (!bookData.bookName?.trim() || !bookData.bookPrice?.trim() || !bookData.bookGenre?.trim()) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Call MockAPI directly
    const mockApiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://69d6fefd9c5ebb0918c6e261.mockapi.io';
    const response = await fetch(`${mockApiUrl}/book`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookData),
    });

    if (!response.ok) {
      throw new Error('MockAPI error');
    }

    const data = await response.json();
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to add book' },
      { status: 500 }
    );
  }
}
