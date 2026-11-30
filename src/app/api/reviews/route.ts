import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const auth = getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Harap login.' }, { status: 401 });
    }

    const { requestId, revieweeId, rating, comment } = await req.json();

    if (!requestId || !revieweeId || !rating) {
      return NextResponse.json({ error: 'Rating dan ulasan wajib diisi.' }, { status: 400 });
    }

    const numRating = Number(rating);
    if (numRating < 1 || numRating > 5) {
      return NextResponse.json({ error: 'Rating harus antara 1 sampai 5 bintang.' }, { status: 400 });
    }

    // Pastikan request sudah selesai
    const request = await prisma.request.findUnique({
      where: { id: requestId }
    });

    if (!request || request.status !== 'COMPLETED') {
      return NextResponse.json({ error: 'Ulasan hanya dapat diberikan setelah tugas selesai.' }, { status: 400 });
    }

    // Cek apakah sudah pernah review
    const existing = await prisma.review.findFirst({
      where: {
        requestId,
        reviewerId: auth.userId
      }
    });

    if (existing) {
      return NextResponse.json({ error: 'Anda sudah memberikan ulasan untuk tugas ini.' }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        requestId,
        reviewerId: auth.userId,
        revieweeId,
        rating: numRating,
        comment: comment?.trim() || 'Pelayanan memuaskan dan tepat waktu.'
      }
    });

    // Hitung rata-rata rating reviewee
    const allReviews = await prisma.review.findMany({
      where: { revieweeId }
    });

    const total = allReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = Number((total / allReviews.length).toFixed(1));

    await prisma.user.update({
      where: { id: revieweeId },
      data: {
        avgRating,
        totalReviews: allReviews.length
      }
    });

    return NextResponse.json({ success: true, review });
  } catch (error: any) {
    console.error('Review submit error:', error);
    return NextResponse.json({ error: 'Gagal mengirim ulasan.' }, { status: 500 });
  }
}
