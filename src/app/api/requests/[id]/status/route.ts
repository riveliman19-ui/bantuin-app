import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

/**
 * Endpoint utama pengelolaan siklus status request & escrow:
 * - action: 'ACCEPT_OFFER' -> Requester memilih helper & mendepositkan dana (simulasi bayar / escrow hold)
 * - action: 'SUBMIT_COMPLETION' -> Helper menandai bahwa pekerjaan selesai (status -> AWAITING_CONFIRMATION)
 * - action: 'CONFIRM_RELEASE' -> Requester mengonfirmasi selesai -> potong komisi 10% -> lepas saldo 90% ke helper
 * - action: 'CANCEL_REQUEST' -> Batalkan request & kembalikan dana escrow jika belum dikerjakan
 */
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
    const body = await req.json();
    const { action, helperId, paymentMethod = 'SIMULATION_TRANSFER' } = body;

    const request = await prisma.request.findUnique({
      where: { id: requestId },
      include: {
        requester: { include: { wallet: true } },
        assignedHelper: { include: { wallet: true } }
      }
    });

    if (!request) {
      return NextResponse.json({ error: 'Request tidak ditemukan.' }, { status: 404 });
    }

    // 1. ACCEPT_OFFER: Requester memilih helper & simulasi pembayaran escrow
    if (action === 'ACCEPT_OFFER') {
      if (request.requesterId !== auth.userId) {
        return NextResponse.json({ error: 'Hanya pembuat request yang dapat menerima tawaran.' }, { status: 403 });
      }

      if (request.status !== 'OPEN') {
        return NextResponse.json({ error: 'Request ini sudah tidak berstatus terbuka.' }, { status: 400 });
      }

      if (!helperId) {
        return NextResponse.json({ error: 'Helper wajib dipilih.' }, { status: 400 });
      }

      const helper = await prisma.user.findUnique({
        where: { id: helperId },
        include: { wallet: true }
      });

      if (!helper) {
        return NextResponse.json({ error: 'Helper tidak ditemukan.' }, { status: 404 });
      }

      // Pastikan requester memiliki dompet
      let requesterWallet = request.requester.wallet;
      if (!requesterWallet) {
        requesterWallet = await prisma.wallet.create({
          data: { userId: request.requesterId, balance: 100000 }
        });
      }

      // Update offer status
      await prisma.offer.updateMany({
        where: { requestId, helperId },
        data: { status: 'ACCEPTED' }
      });
      await prisma.offer.updateMany({
        where: { requestId, NOT: { helperId } },
        data: { status: 'REJECTED' }
      });

      // Update status request & simpan dana ke Escrow
      const updatedReq = await prisma.request.update({
        where: { id: requestId },
        data: {
          status: 'IN_PROGRESS',
          escrowStatus: 'HELD',
          assignedHelperId: helperId
        }
      });

      // Catat transaksi escrow deposit
      await prisma.transaction.create({
        data: {
          walletId: requesterWallet.id,
          requestId,
          type: 'ESCROW_DEPOSIT',
          amount: request.fee,
          commissionAmount: 0,
          netAmount: -request.fee,
          status: 'COMPLETED',
          description: `Pembayaran ditahan di Escrow (${paymentMethod}) untuk tugas: ${request.title}`
        }
      });

      // Tambahkan escrowHeld pada wallet requester
      await prisma.wallet.update({
        where: { id: requesterWallet.id },
        data: {
          escrowHeld: { increment: request.fee }
        }
      });

      // Kirim notifikasi ke helper
      await prisma.notification.create({
        data: {
          userId: helperId,
          title: 'Tawaran Bantuan Diterima!',
          message: `Selamat! Anda terpilih untuk mengerjakan "${request.title}". Dana telah aman di Escrow platform. Silakan mulai kerjakan.`,
          link: `/requests/${requestId}`
        }
      });

      return NextResponse.json({
        success: true,
        message: 'Tawaran berhasil diterima dan pembayaran escrow berhasil ditahan.',
        request: updatedReq
      });
    }

    // 2. SUBMIT_COMPLETION: Helper menandai pekerjaan selesai
    if (action === 'SUBMIT_COMPLETION') {
      if (request.assignedHelperId !== auth.userId) {
        return NextResponse.json({ error: 'Hanya helper yang ditugaskan yang dapat menandai tugas selesai.' }, { status: 403 });
      }

      if (request.status !== 'IN_PROGRESS') {
        return NextResponse.json({ error: 'Hanya tugas yang sedang dikerjakan yang dapat diajukan selesai.' }, { status: 400 });
      }

      const updatedReq = await prisma.request.update({
        where: { id: requestId },
        data: { status: 'AWAITING_CONFIRMATION' }
      });

      await prisma.notification.create({
        data: {
          userId: request.requesterId,
          title: 'Helper Telah Menyelesaikan Tugas!',
          message: `${auth.name} telah menandai tugas "${request.title}" selesai. Mohon periksa dan konfirmasi pelepasan dana.`,
          link: `/requests/${requestId}`
        }
      });

      return NextResponse.json({
        success: true,
        message: 'Pekerjaan berhasil diajukan selesai. Menunggu konfirmasi pembuat request.',
        request: updatedReq
      });
    }

    // 3. CONFIRM_RELEASE: Requester mengonfirmasi selesai -> Pelepasan dana ke dompet helper & potong komisi 10%
    if (action === 'CONFIRM_RELEASE') {
      if (request.requesterId !== auth.userId) {
        return NextResponse.json({ error: 'Hanya pembuat request yang dapat mengonfirmasi pelepasan dana.' }, { status: 403 });
      }

      if (request.status !== 'AWAITING_CONFIRMATION' && request.status !== 'IN_PROGRESS') {
        return NextResponse.json({ error: 'Status request tidak valid untuk dikonfirmasi selesai.' }, { status: 400 });
      }

      if (!request.assignedHelperId) {
        return NextResponse.json({ error: 'Tidak ada helper yang ditugaskan.' }, { status: 400 });
      }

      // Pastikan wallet helper ada
      let helperWallet = request.assignedHelper?.wallet;
      if (!helperWallet) {
        helperWallet = await prisma.wallet.create({
          data: { userId: request.assignedHelperId, balance: 0 }
        });
      }

      // Pastikan wallet admin ada untuk mencatat komisi
      let admin = await prisma.user.findFirst({
        where: { role: 'ADMIN' },
        include: { wallet: true }
      });

      if (!admin) {
        admin = await prisma.user.create({
          data: {
            name: 'Admin Platform BantuIn',
            email: 'admin_sys@bantuin.com',
            passwordHash: 'dummy',
            role: 'ADMIN',
            wallet: { create: { balance: 0 } }
          },
          include: { wallet: true }
        });
      }

      // 1. Update status request
      const updatedReq = await prisma.request.update({
        where: { id: requestId },
        data: {
          status: 'COMPLETED',
          escrowStatus: 'RELEASED'
        }
      });

      // 2. Lepas dana ke saldo helper (helperEarnings = 90% dari fee)
      await prisma.wallet.update({
        where: { id: helperWallet.id },
        data: {
          balance: { increment: request.helperEarnings }
        }
      });

      // 3. Catat transaksi untuk Helper
      await prisma.transaction.create({
        data: {
          walletId: helperWallet.id,
          requestId,
          type: 'ESCROW_RELEASE',
          amount: request.fee,
          commissionAmount: request.commissionFee,
          netAmount: request.helperEarnings,
          status: 'COMPLETED',
          description: `Penerimaan dana tugas "${request.title}" (Fee: Rp${request.fee.toLocaleString('id-ID')}, Komisi Platform 10%: Rp${request.commissionFee.toLocaleString('id-ID')})`
        }
      });

      // 4. Catat komisi platform ke admin
      if (admin.wallet) {
        await prisma.wallet.update({
          where: { id: admin.wallet.id },
          data: {
            balance: { increment: request.commissionFee }
          }
        });

        await prisma.transaction.create({
          data: {
            walletId: admin.wallet.id,
            requestId,
            type: 'COMMISSION_DEDUCTION',
            amount: request.commissionFee,
            commissionAmount: request.commissionFee,
            netAmount: request.commissionFee,
            status: 'COMPLETED',
            description: `Komisi 10% platform dari tugas #${requestId.slice(0, 8)}: ${request.title}`
          }
        });
      }

      // 5. Update requester wallet escrow hold
      if (request.requester.wallet) {
        await prisma.wallet.update({
          where: { id: request.requester.wallet.id },
          data: {
            escrowHeld: { decrement: Math.min(request.requester.wallet.escrowHeld, request.fee) }
          }
        });
      }

      // 6. Update tasksCompleted counter helper & requester
      await prisma.user.update({
        where: { id: request.assignedHelperId },
        data: { tasksCompleted: { increment: 1 } }
      });
      await prisma.user.update({
        where: { id: request.requesterId },
        data: { tasksCompleted: { increment: 1 } }
      });

      // 7. Notifikasi ke helper
      await prisma.notification.create({
        data: {
          userId: request.assignedHelperId,
          title: 'Dana Telah Dilepas!',
          message: `Selamat! Pembuat tugas mengonfirmasi selesai. Saldo sebesar Rp${request.helperEarnings.toLocaleString('id-ID')} telah masuk ke dompetmu.`,
          link: `/requests/${requestId}`
        }
      });

      return NextResponse.json({
        success: true,
        message: 'Tugas telah selesai dan dana berhasil dilepas ke dompet helper.',
        request: updatedReq
      });
    }

    // 4. CANCEL_REQUEST
    if (action === 'CANCEL_REQUEST') {
      if (request.requesterId !== auth.userId && auth.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Tidak memiliki izin membatalkan request ini.' }, { status: 403 });
      }

      if (request.status === 'COMPLETED') {
        return NextResponse.json({ error: 'Request yang sudah selesai tidak dapat dibatalkan.' }, { status: 400 });
      }

      const updatedReq = await prisma.request.update({
        where: { id: requestId },
        data: {
          status: 'CANCELLED',
          escrowStatus: request.escrowStatus === 'HELD' ? 'REFUNDED' : request.escrowStatus
        }
      });

      if (request.escrowStatus === 'HELD' && request.requester.wallet) {
        await prisma.wallet.update({
          where: { id: request.requester.wallet.id },
          data: {
            escrowHeld: { decrement: Math.min(request.requester.wallet.escrowHeld, request.fee) }
          }
        });

        await prisma.transaction.create({
          data: {
            walletId: request.requester.wallet.id,
            requestId,
            type: 'REFUND',
            amount: request.fee,
            commissionAmount: 0,
            netAmount: request.fee,
            status: 'COMPLETED',
            description: `Pengembalian dana escrow untuk request yang dibatalkan: ${request.title}`
          }
        });
      }

      return NextResponse.json({
        success: true,
        message: 'Request berhasil dibatalkan.',
        request: updatedReq
      });
    }

    return NextResponse.json({ error: 'Action tidak valid.' }, { status: 400 });
  } catch (error: any) {
    console.error('Request status update error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui status request.' }, { status: 500 });
  }
}
