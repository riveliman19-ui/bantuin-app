import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

// POST: Tarik saldo (Simulasi) atau Top Up (Simulasi)
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Harap login.' }, { status: 401 });
    }

    const { action, amount, bankName, accountNumber } = await req.json();

    const wallet = await prisma.wallet.findUnique({
      where: { userId: auth.userId }
    });

    if (!wallet) {
      return NextResponse.json({ error: 'Dompet tidak ditemukan.' }, { status: 404 });
    }

    if (action === 'WITHDRAW') {
      const withdrawAmount = Number(amount);
      if (!withdrawAmount || withdrawAmount < 10000) {
        return NextResponse.json({ error: 'Minimal penarikan saldo adalah Rp10.000.' }, { status: 400 });
      }

      if (wallet.balance < withdrawAmount) {
        return NextResponse.json({ error: 'Saldo Anda tidak mencukupi untuk penarikan ini.' }, { status: 400 });
      }

      await prisma.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: { decrement: withdrawAmount }
        }
      });

      const tx = await prisma.transaction.create({
        data: {
          walletId: wallet.id,
          type: 'WITHDRAWAL',
          amount: withdrawAmount,
          commissionAmount: 0,
          netAmount: -withdrawAmount,
          status: 'COMPLETED',
          description: `Penarikan saldo (Simulasi Transfer ke ${bankName || 'BCA'} - ${accountNumber || '1234567890'})`
        }
      });

      return NextResponse.json({
        success: true,
        message: `Penarikan Rp${withdrawAmount.toLocaleString('id-ID')} berhasil diproses (Simulasi). Saldo dikirim ke rekening tujuan.`,
        transaction: tx
      });
    }

    if (action === 'TOPUP') {
      const topupAmount = Number(amount);
      if (!topupAmount || topupAmount < 10000) {
        return NextResponse.json({ error: 'Minimal top up saldo adalah Rp10.000.' }, { status: 400 });
      }

      await prisma.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: { increment: topupAmount }
        }
      });

      const tx = await prisma.transaction.create({
        data: {
          walletId: wallet.id,
          type: 'TOPUP',
          amount: topupAmount,
          commissionAmount: 0,
          netAmount: topupAmount,
          status: 'COMPLETED',
          description: `Top up saldo (Simulasi Pembayaran Virtual Account / QRIS)`
        }
      });

      return NextResponse.json({
        success: true,
        message: `Top up Rp${topupAmount.toLocaleString('id-ID')} berhasil (Simulasi).`,
        transaction: tx
      });
    }

    return NextResponse.json({ error: 'Action dompet tidak dikenali.' }, { status: 400 });
  } catch (error: any) {
    console.error('Wallet error:', error);
    return NextResponse.json({ error: 'Gagal memproses transaksi dompet.' }, { status: 500 });
  }
}

// GET: Ambil detail dompet & riwayat transaksi
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Harap login.' }, { status: 401 });
    }

    const wallet = await prisma.wallet.findUnique({
      where: { userId: auth.userId },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    return NextResponse.json({ wallet });
  } catch (error: any) {
    console.error('Wallet fetch error:', error);
    return NextResponse.json({ error: 'Gagal memuat dompet.' }, { status: 500 });
  }
}
