import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        area: true,
        bio: true,
        avatarUrl: true,
        avgRating: true,
        totalReviews: true,
        tasksCompleted: true,
        createdAt: true,
        reviewsReceived: {
          include: {
            reviewer: {
              select: { id: true, name: true, avatarUrl: true }
            },
            request: {
              select: { id: true, title: true, category: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memuat profil' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthUser(req);
    const { id } = await params;

    if (!auth || auth.userId !== id) {
      return NextResponse.json({ error: 'Tidak memiliki izin mengubah profil ini' }, { status: 403 });
    }

    const { name, area, bio, avatarUrl } = await req.json();

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        name: name?.trim() || undefined,
        area: area?.trim() || undefined,
        bio: bio?.trim() || undefined,
        avatarUrl: avatarUrl?.trim() || undefined
      }
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memperbarui profil' }, { status: 500 });
  }
}
