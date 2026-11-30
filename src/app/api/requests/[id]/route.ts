import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const request = await prisma.request.findUnique({
      where: { id },
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            email: true,
            area: true,
            avatarUrl: true,
            avgRating: true,
            totalReviews: true,
            tasksCompleted: true,
            bio: true
          }
        },
        assignedHelper: {
          select: {
            id: true,
            name: true,
            email: true,
            area: true,
            avatarUrl: true,
            avgRating: true,
            totalReviews: true,
            tasksCompleted: true,
            bio: true
          }
        },
        offers: {
          include: {
            helper: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
                avgRating: true,
                tasksCompleted: true,
                area: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        },
        reviews: {
          include: {
            reviewer: {
              select: { id: true, name: true, avatarUrl: true }
            }
          }
        }
      }
    });

    if (!request) {
      return NextResponse.json({ error: 'Request tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ request });
  } catch (error: any) {
    console.error('Get single request error:', error);
    return NextResponse.json({ error: 'Gagal memuat detail request' }, { status: 500 });
  }
}
