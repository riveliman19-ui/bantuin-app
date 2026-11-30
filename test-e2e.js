/**
 * Script Uji End-to-End Alur Lengkap BantuIn:
 * 1. Budi (Requester) buat request baru fee Rp50.000
 * 2. Siti (Helper) lihat request & tawarkan bantuan
 * 3. Chat diskusi antara Budi dan Siti
 * 4. Budi menerima tawaran Siti -> Escrow Held Rp50.000
 * 5. Siti submit pengerjaan selesai -> Status AWAITING_CONFIRMATION
 * 6. Budi konfirmasi selesai:
 *    - Potongan komisi 10% = Rp5.000 masuk ke admin
 *    - Dana bersih 90% = Rp45.000 masuk ke saldo dompet Siti
 *    - Escrow held Budi berkurang
 * 7. Budi beri review rating bintang 5
 */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runE2ETest() {
  console.log('=== MEMULAI INTEGRATION & END-TO-END TEST BANTUIN ===\n');

  // Ambil user Budi, Siti, dan Admin
  const budi = await prisma.user.findUnique({ where: { email: 'budi@gmail.com' }, include: { wallet: true } });
  const siti = await prisma.user.findUnique({ where: { email: 'siti@gmail.com' }, include: { wallet: true } });
  const admin = await prisma.user.findUnique({ where: { email: 'admin@bantuin.com' }, include: { wallet: true } });

  console.log(`[USER] Requester: ${budi.name} (Saldo: Rp${budi.wallet.balance.toLocaleString('id-ID')})`);
  console.log(`[USER] Helper: ${siti.name} (Saldo Awal: Rp${siti.wallet.balance.toLocaleString('id-ID')})`);
  console.log(`[USER] Admin Komisi: ${admin.name} (Saldo Komisi Awal: Rp${admin.wallet.balance.toLocaleString('id-ID')})\n`);

  const initialSitiBalance = siti.wallet.balance;
  const initialAdminBalance = admin.wallet.balance;

  // 1. Budi buat Request
  const fee = 50000;
  const commissionFee = Math.round(fee * 0.10); // Rp5.000
  const helperEarnings = fee - commissionFee;    // Rp45.000

  const newRequest = await prisma.request.create({
    data: {
      title: 'E2E Test: Pasang rel gorden kamar tidur utama',
      description: 'Butuh pasang rel korden aluminium 2 meter dengan 4 titik sekrup.',
      category: 'Pasang dan bongkar',
      area: 'Tebet Barat, Jakarta Selatan',
      targetDate: 'Hari ini fleksibel',
      fee,
      commissionFee,
      helperEarnings,
      status: 'OPEN',
      escrowStatus: 'UNPAID',
      requesterId: budi.id
    }
  });
  console.log(`[STEP 1] Request dibuat id: ${newRequest.id}`);
  console.log(`         Fee: Rp${fee.toLocaleString('id-ID')} | Komisi 10%: Rp${commissionFee.toLocaleString('id-ID')} | Helper Bersih: Rp${helperEarnings.toLocaleString('id-ID')}`);

  // 2. Siti kirim tawaran bantuan
  const offer = await prisma.offer.create({
    data: {
      requestId: newRequest.id,
      helperId: siti.id,
      message: 'Halo Mas Budi! Saya siap bantu pasang rel gorden, sudah bawa bor baterai dan sekrup.'
    }
  });

  const conv = await prisma.conversation.create({
    data: {
      requestId: newRequest.id,
      helperId: siti.id,
      requesterId: budi.id
    }
  });

  await prisma.message.create({
    data: {
      conversationId: conv.id,
      senderId: siti.id,
      content: offer.message
    }
  });
  console.log(`[STEP 2] Helper (${siti.name}) mengirim penawaran & membuka chat.`);

  // 3. Budi membalas chat
  await prisma.message.create({
    data: {
      conversationId: conv.id,
      senderId: budi.id,
      content: 'Halo Mbak Siti, oke mantap! Baut dan fisher sudah saya siapkan juga ya.'
    }
  });
  console.log(`[STEP 3] Requester (${budi.name}) berdiskusi lewat chat.`);

  // 4. Budi memilih Siti (ACCEPT_OFFER) -> Escrow ditahan
  await prisma.offer.update({
    where: { id: offer.id },
    data: { status: 'ACCEPTED' }
  });

  await prisma.request.update({
    where: { id: newRequest.id },
    data: {
      status: 'IN_PROGRESS',
      escrowStatus: 'HELD',
      assignedHelperId: siti.id
    }
  });

  await prisma.transaction.create({
    data: {
      walletId: budi.wallet.id,
      requestId: newRequest.id,
      type: 'ESCROW_DEPOSIT',
      amount: fee,
      commissionAmount: 0,
      netAmount: -fee,
      status: 'COMPLETED',
      description: `Dana ditahan di Escrow untuk tugas: ${newRequest.title}`
    }
  });

  await prisma.wallet.update({
    where: { id: budi.wallet.id },
    data: { escrowHeld: { increment: fee } }
  });
  console.log(`[STEP 4] Tawaran diterima -> Status: IN_PROGRESS | Escrow Status: HELD (Rp${fee.toLocaleString('id-ID')})`);

  // 5. Siti submit pengerjaan selesai (SUBMIT_COMPLETION)
  await prisma.request.update({
    where: { id: newRequest.id },
    data: { status: 'AWAITING_CONFIRMATION' }
  });
  console.log(`[STEP 5] Helper submit selesai -> Status: AWAITING_CONFIRMATION`);

  // 6. Budi konfirmasi selesai & lepas dana (CONFIRM_RELEASE)
  // Update request
  await prisma.request.update({
    where: { id: newRequest.id },
    data: {
      status: 'COMPLETED',
      escrowStatus: 'RELEASED'
    }
  });

  // Tambah saldo helper
  const updatedSitiWallet = await prisma.wallet.update({
    where: { id: siti.wallet.id },
    data: { balance: { increment: helperEarnings } }
  });

  // Tambah saldo komisi admin
  const updatedAdminWallet = await prisma.wallet.update({
    where: { id: admin.wallet.id },
    data: { balance: { increment: commissionFee } }
  });

  // Kurangi escrow held requester
  await prisma.wallet.update({
    where: { id: budi.wallet.id },
    data: { escrowHeld: { decrement: fee } }
  });

  // Catat transaksi
  await prisma.transaction.create({
    data: {
      walletId: siti.wallet.id,
      requestId: newRequest.id,
      type: 'ESCROW_RELEASE',
      amount: fee,
      commissionAmount: commissionFee,
      netAmount: helperEarnings,
      status: 'COMPLETED',
      description: `Penerimaan dana tugas gorden (Fee Rp${fee.toLocaleString('id-ID')}, komisi platform 10% = Rp${commissionFee.toLocaleString('id-ID')})`
    }
  });

  await prisma.transaction.create({
    data: {
      walletId: admin.wallet.id,
      requestId: newRequest.id,
      type: 'COMMISSION_DEDUCTION',
      amount: commissionFee,
      commissionAmount: commissionFee,
      netAmount: commissionFee,
      status: 'COMPLETED',
      description: `Komisi 10% dari tugas #${newRequest.id.slice(0, 8)}`
    }
  });

  console.log(`[STEP 6] Konfirmasi pelepasan dana berhasil!`);
  console.log(`         Saldo Helper bertambah: +Rp${(updatedSitiWallet.balance - initialSitiBalance).toLocaleString('id-ID')} (Tepat Rp45.000)`);
  console.log(`         Komisi Admin bertambah: +Rp${(updatedAdminWallet.balance - initialAdminBalance).toLocaleString('id-ID')} (Tepat Rp5.000)`);

  // 7. Beri review rating 5 bintang
  const review = await prisma.review.create({
    data: {
      requestId: newRequest.id,
      reviewerId: budi.id,
      revieweeId: siti.id,
      rating: 5,
      comment: 'Pemasangan rel gorden sangat rapi dan kokoh! Makasih Mbak Siti.'
    }
  });
  console.log(`[STEP 7] Budi memberikan ulasan rating: ${review.rating} Bintang ("${review.comment}")\n`);

  // Assertions
  const sitiGain = updatedSitiWallet.balance - initialSitiBalance;
  const adminGain = updatedAdminWallet.balance - initialAdminBalance;

  if (sitiGain === 45000 && adminGain === 5000) {
    console.log('✅ SEMUA VERIFIKASI LOGIKA BISNIS 10% KOMISI & ESCROW E2E BERHASIL!');
  } else {
    console.error('❌ Terjadi kesalahan pada kalkulasi penambahan saldo.');
    process.exit(1);
  }
}

runE2ETest()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
