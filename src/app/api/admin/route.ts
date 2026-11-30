import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = getAuthUser(req);
    if (!auth || auth.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Akses ditolak. Khusus Administrator.' }, { status: 403 });
    }

    // 1. Statistik total
    const totalRequests = await prisma.request.count();
    const completedRequests = await prisma.request.count({ where: { status: 'COMPLETED' } });
    const inProgressRequests = await prisma.request.count({ where: { status: 'IN_PROGRESS' } });
    const totalUsers = await prisma.user.count({ where: { role: 'USER' } });

    // 2. Hitung total komisi & total nilai transaksi dari transaksi selesai
    const allCompletedTxs = await prisma.transaction.findMany({
      where: { status: 'COMPLETED' }
    });

    const totalTransactionVolume = allCompletedTxs
      .filter(tx => tx.type === 'ESCROW_RELEASE')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const totalCommissionCollected = allCompletedTxs
      .filter(tx => tx.type === 'COMMISSION_DEDUCTION')
      .reduce((sum, tx) => sum + tx.commissionAmount, 0);

    // 3. Daftar pengguna terbaru
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        wallet: true,
        _count: {
          select: { requests: true, assignedTasks: true, offers: true }
        }
      },
      take: 20
    });

    // 4. Daftar laporan masalah
    const reports = await prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        reportedUser: { select: { id: true, name: true, email: true } },
        request: { select: { id: true, title: true } }
      }
    });

    // 5. Transaksi terbaru
    const recentTransactions = await prisma.transaction.findMany({
      orderBy: { createdAt: 'desc' },
      take: 15,
      include: {
        wallet: {
          include: {
            user: { select: { name: true, email: true } }
          }
        }
      }
    });

    return NextResponse.json({
      stats: {
        totalRequests,
        completedRequests,
        inProgressRequests,
        totalUsers,
        totalTransactionVolume,
        totalCommissionCollected
      },
      users,
      reports,
      recentTransactions
    });
  } catch (error: any) {
    console.error('Admin API error:', error);
    return NextResponse.json({ error: 'Gagal memuat data admin.' }, { status: 500 });
  }
}
