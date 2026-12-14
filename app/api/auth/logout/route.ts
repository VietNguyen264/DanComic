import { NextResponse } from 'next/server';
import { clearAdminSessionCookie } from '@/utils/admin-session';

export async function POST(): Promise<NextResponse> {
  const response = NextResponse.json({ success: true, message: 'Đăng xuất thành công' }, { status: 200 });
  clearAdminSessionCookie(response);
  return response;
}
