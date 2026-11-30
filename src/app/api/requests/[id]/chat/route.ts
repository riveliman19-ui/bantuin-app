import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, checkRateLimit } from '@/lib/auth';

// GET: Ambil daftar pesan dalam percakapan
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Harap login.' }, { status: 401 });
    }

    const { id: requestId } = await params;
    const { searchParams } = new URL(req.url);
    const helperId = searchParams.get('helperId') || auth.userId;

    // Cari request
    const request = await prisma.request.findUnique({
      where: { id: requestId }
    });

    if (!request) {
      return NextResponse.json({ error: 'Request tidak ditemukan' }, { status: 404 });
    }

    // Pastikan percakapan ada
    const targetHelperId = request.requesterId === auth.userId ? helperId : auth.userId;

    let conversation = await prisma.conversation.findUnique({
      where: {
        requestId_helperId: {
          requestId,
          helperId: targetHelperId
        }
      },
      include: {
        messages: {
          include: {
            sender: {
              select: { id: true, name: true, avatarUrl: true, role: true }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!conversation) {
      // Buat percakapan baru jika belum ada
      conversation = await prisma.conversation.create({
        data: {
          requestId,
          helperId: targetHelperId,
          requesterId: request.requesterId
        },
        include: {
          messages: {
            include: {
              sender: {
                select: { id: true, name: true, avatarUrl: true, role: true }
              }
            },
            orderBy: { createdAt: 'asc' }
          }
        }
      });
    }

    return NextResponse.json({
      conversationId: conversation.id,
      messages: conversation.messages,
      requestTitle: request.title,
      requestStatus: request.status
    });
  } catch (error: any) {
    console.error('Chat GET error:', error);
    return NextResponse.json({ error: 'Gagal memuat pesan.' }, { status: 500 });
  }
}

// POST: Kirim pesan baru
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Harap login.' }, { status: 401 });
    }

    // Rate limiting pengiriman pesan: max 30 pesan / menit per user
    if (!checkRateLimit(`chat_${auth.userId}`, 30, 60000)) {
      return NextResponse.json({ error: 'Anda mengirim pesan terlalu cepat. Mohon tunggu sebentar.' }, { status: 429 });
    }

    const { id: requestId } = await params;
    const { content, helperId } = await req.json();

    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Pesan tidak boleh kosong.' }, { status: 400 });
    }

    const request = await prisma.request.findUnique({
      where: { id: requestId }
    });

    if (!request) {
      return NextResponse.json({ error: 'Request tidak ditemukan' }, { status: 404 });
    }

    const targetHelperId = request.requesterId === auth.userId ? (helperId || request.assignedHelperId) : auth.userId;

    if (!targetHelperId) {
      return NextResponse.json({ error: 'Target lawan bicara belum ditentukan.' }, { status: 400 });
    }

    let conversation = await prisma.conversation.findUnique({
      where: {
        requestId_helperId: {
          requestId,
          helperId: targetHelperId
        }
      }
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          requestId,
          helperId: targetHelperId,
          requesterId: request.requesterId
        }
      });
    }

    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: auth.userId,
        content: content.trim()
      },
      include: {
        sender: {
          select: { id: true, name: true, avatarUrl: true, role: true }
        }
      }
    });

    // Kirim notifikasi ke lawan bicara
    const recipientId = auth.userId === request.requesterId ? targetHelperId : request.requesterId;
    await prisma.notification.create({
      data: {
        userId: recipientId,
        title: `Pesan baru dari ${auth.name}`,
        message: content.length > 50 ? `${content.substring(0, 50)}...` : content,
        link: `/requests/${requestId}`
      }
    });

    return NextResponse.json({ success: true, message });
  } catch (error: any) {
    console.error('Chat POST error:', error);
    return NextResponse.json({ error: 'Gagal mengirim pesan.' }, { status: 500 });
  }
}
