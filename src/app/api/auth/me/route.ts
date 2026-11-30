import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const auth = getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ user: null });
    }

    const user = await prisma.user.findUnique({
      where: { id: auth.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        area: true,
        bio: true,
        avatarUrl: true,
        avgRating: true,
        totalReviews: true,
        tasksCompleted: true,
        wallet: true
      }
    });

    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json({ user: null });
  }
}

export async function POST(req: NextRequest) {
  // Logout
  const response = NextResponse.json({ success: true, message: 'Berhasil logout' });
  response.cookies.delete('bantuin_token');
  return response;
}
