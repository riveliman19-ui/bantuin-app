import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const auth = getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ requests: [] });
    }

    const { searchParams } = new URL(req.url);
    const mode = searchParams.get('mode') || 'REQUESTER'; // REQUESTER atau HELPER

    if (mode === 'HELPER') {
      // Ambil tugas yang ditugaskan ke user ini ATAU tawaran yang pernah diajukan
      const assigned = await prisma.request.findMany({
        where: { assignedHelperId: auth.userId },
        include: {
          requester: { select: { id: true, name: true, area: true, avatarUrl: true } }
        },
        orderBy: { updatedAt: 'desc' }
      });

      const myOffers = await prisma.offer.findMany({
        where: { helperId: auth.userId },
        include: {
          request: {
            include: {
              requester: { select: { id: true, name: true, area: true, avatarUrl: true } }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return NextResponse.json({ assigned, offers: myOffers });
    } else {
      // Mode REQUESTER: Semua request yang dibuat oleh user ini
      const myRequests = await prisma.request.findMany({
        where: { requesterId: auth.userId },
        include: {
          assignedHelper: { select: { id: true, name: true, avatarUrl: true, avgRating: true } },
          _count: { select: { offers: true } }
        },
        orderBy: { createdAt: 'desc' }
      });

      return NextResponse.json({ myRequests });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memuat tugas saya' }, { status: 500 });
  }
}
