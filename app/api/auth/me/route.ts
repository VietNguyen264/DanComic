import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminSessionToken } from '@/utils/admin-session';

export async function GET(request: NextRequest): Promise<NextResponse> {
  const token = request.cookies.get('dancomic_admin_session')?.value;
  const session = verifyAdminSessionToken(token);

  if (session) {
    return NextResponse.json({ isAdmin: true, email: session.email }, { status: 200 });
  }

  return NextResponse.json({ isAdmin: false, email: null }, { status: 200 });
}
