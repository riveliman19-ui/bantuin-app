import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Harap login terlebih dahulu.' }, { status: 401 });
    }

    const { id: requestId } = await params;
    const { message } = await req.json();

    const request = await prisma.request.findUnique({
      where: { id: requestId }
    });

    if (!request) {
      return NextResponse.json({ error: 'Request tidak ditemukan.' }, { status: 404 });
    }

    if (request.status !== 'OPEN') {
      return NextResponse.json({ error: 'Request ini sudah tidak menerima tawaran baru.' }, { status: 400 });
    }

    if (request.requesterId === auth.userId) {
      return NextResponse.json({ error: 'Anda tidak dapat menawarkan bantuan pada request buatan Anda sendiri.' }, { status: 400 });
    }

    // Cek apakah sudah pernah mengajukan tawaran
    const existingOffer = await prisma.offer.findFirst({
      where: {
        requestId,
        helperId: auth.userId
      }
    });

    if (existingOffer) {
      return NextResponse.json({ error: 'Anda sudah mengirim penawaran untuk request ini.' }, { status: 400 });
    }

    // Buat Offer
    const offer = await prisma.offer.create({
      data: {
        requestId,
        helperId: auth.userId,
        message: message?.trim() || 'Halo! Saya siap membantu menyelesaikan tugas ini dengan baik.'
      }
    });

    // Otomatis buat / temukan conversation antara Helper dan Requester
    let conversation = await prisma.conversation.findUnique({
      where: {
        requestId_helperId: {
          requestId,
          helperId: auth.userId
        }
      }
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          requestId,
          helperId: auth.userId,
          requesterId: request.requesterId
        }
      });
    }

    // Kirim pesan otomatis pertama dari penawaran
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: auth.userId,
        content: `[PENAWARAN BANTUAN] ${offer.message}`
      }
    });

    // Kirim notifikasi ke requester
    await prisma.notification.create({
      data: {
        userId: request.requesterId,
        title: 'Penawaran Bantuan Baru!',
        message: `${auth.name} menawarkan bantuan untuk tugas "${request.title}".`,
        link: `/requests/${requestId}`
      }
    });

    return NextResponse.json({
      success: true,
      offer,
      conversationId: conversation.id
    });
  } catch (error: any) {
    console.error('Offer create error:', error);
    return NextResponse.json({ error: 'Gagal mengirim penawaran bantuan.' }, { status: 500 });
  }
}
