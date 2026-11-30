import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const auth = getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Harap login.' }, { status: 401 });
    }

    const { reportedUserId, requestId, reason, details } = await req.json();

    if (!reason || !details) {
      return NextResponse.json({ error: 'Alasan dan detail laporan wajib diisi.' }, { status: 400 });
    }

    const report = await prisma.report.create({
      data: {
        reporterId: auth.userId,
        reportedUserId: reportedUserId || null,
        requestId: requestId || null,
        reason: reason.trim(),
        details: details.trim(),
        status: 'PENDING'
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Laporan berhasil dikirim. Tim admin BantuIn akan segera menindaklanjuti demi keamanan bersama.',
      report
    });
  } catch (error: any) {
    console.error('Report submit error:', error);
    return NextResponse.json({ error: 'Gagal mengirim laporan.' }, { status: 500 });
  }
}
