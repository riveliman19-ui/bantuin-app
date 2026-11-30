const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const CATEGORIES = [
  'Listrik ringan',
  'Pipa dan air',
  'Perabot dan rakit',
  'Pasang dan bongkar',
  'Pindahan ringan',
  'Elektronik dan gadget',
  'Kebun dan halaman',
  'Bersih-bersih',
  'Lain-lain'
];

async function main() {
  console.log('--- SEEDING DATABASE BANTUIN ---');

  // Bersihkan database lama jika ada
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.review.deleteMany();
  await prisma.report.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.request.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Buat Pengguna
  // Admin
  const admin = await prisma.user.create({
    data: {
      name: 'Admin BantuIn',
      email: 'admin@bantuin.com',
      passwordHash,
      role: 'ADMIN',
      area: 'Pusat Operasional Jakarta',
      bio: 'Administrator resmi platform BantuIn. Memantau keamanan dan transaksi komunitas.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      wallet: {
        create: {
          balance: 250000 // Komisi platform terkumpul
        }
      }
    }
  });

  // User 1: Budi Santoso (Requester aktif)
  const budi = await prisma.user.create({
    data: {
      name: 'Budi Santoso',
      email: 'budi@gmail.com',
      passwordHash,
      role: 'USER',
      area: 'Tebet, Jakarta Selatan',
      bio: 'Keluarga muda di Tebet. Sering butuh bantuan cepat urusan rumah.',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      avgRating: 4.9,
      totalReviews: 8,
      tasksCompleted: 8,
      wallet: {
        create: {
          balance: 200000,
          escrowHeld: 50000
        }
      }
    }
  });

  // User 2: Siti Rahma (Helper handal & serba bisa)
  const siti = await prisma.user.create({
    data: {
      name: 'Siti Rahma',
      email: 'siti@gmail.com',
      passwordHash,
      role: 'USER',
      area: 'Kebayoran Baru, Jakarta Selatan',
      bio: 'Suka DIY, rakit lemari, pasang rak dinding, dan setting gadget rumah tangga.',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      avgRating: 5.0,
      totalReviews: 12,
      tasksCompleted: 14,
      wallet: {
        create: {
          balance: 315000 // Saldo hasil bantu orang
        }
      }
    }
  });

  // User 3: Agus Pratama (Tukang cekatan & helper)
  const agus = await prisma.user.create({
    data: {
      name: 'Agus Pratama',
      email: 'agus@gmail.com',
      passwordHash,
      role: 'USER',
      area: 'Mampang Prapatan, Jakarta Selatan',
      bio: 'Ahli ganti kran bocor, ganti saklar lampu, dan pindahan barang kos/apartemen.',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      avgRating: 4.8,
      totalReviews: 9,
      tasksCompleted: 11,
      wallet: {
        create: {
          balance: 180000
        }
      }
    }
  });

  // User 4: Dewi Lestari (Requester & Mahasiswi)
  const dewi = await prisma.user.create({
    data: {
      name: 'Dewi Lestari',
      email: 'dewi@gmail.com',
      passwordHash,
      role: 'USER',
      area: 'Depok, Jawa Barat',
      bio: 'Anak kosan UI, butuh bantuan angkat kasur dan rakit meja belajar.',
      avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      avgRating: 4.7,
      totalReviews: 5,
      tasksCompleted: 5,
      wallet: {
        create: {
          balance: 75000
        }
      }
    }
  });

  // User 5: Hendra Wijaya (Helper Elektronik)
  const hendra = await prisma.user.create({
    data: {
      name: 'Hendra Wijaya',
      email: 'hendra@gmail.com',
      passwordHash,
      role: 'USER',
      area: 'Kelapa Gading, Jakarta Utara',
      bio: 'Teknisi IT lepas. Bantu setting router wifi, sambung printer, troubleshoot PC.',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      avgRating: 4.9,
      totalReviews: 7,
      tasksCompleted: 8,
      wallet: {
        create: {
          balance: 135000
        }
      }
    }
  });

  console.log('5 Pengguna & Dompet berhasil dibuat.');

  // 2. Buat Request Contoh (10 request dari berbagai kategori)
  // Request 1: Selesai (Budi -> Siti)
  const req1 = await prisma.request.create({
    data: {
      title: 'Bantu rakit lemari pakaian 2 pintu IKEA',
      description: 'Baru beli lemari 2 pintu flatpack IKEA, baut dan part lengkap. Butuh bantuan merakit sampai tegak dan rapi.',
      category: 'Perabot dan rakit',
      area: 'Tebet, Jakarta Selatan',
      targetDate: 'Kemarin, 14:00',
      fee: 60000,
      commissionFee: 6000,
      helperEarnings: 54000,
      status: 'COMPLETED',
      escrowStatus: 'RELEASED',
      requesterId: budi.id,
      assignedHelperId: siti.id,
      photos: JSON.stringify(['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500'])
    }
  });

  // Review untuk Req 1
  await prisma.review.create({
    data: {
      requestId: req1.id,
      reviewerId: budi.id,
      revieweeId: siti.id,
      rating: 5,
      comment: 'Mbak Siti kerjanya rapi banget dan cekatan! Lemari selesai kurang dari 1 jam. Sangat rekomendasi!'
    }
  });

  // Transaksi untuk Req 1
  const budiWallet = await prisma.wallet.findUnique({ where: { userId: budi.id } });
  const sitiWallet = await prisma.wallet.findUnique({ where: { userId: siti.id } });
  const adminWallet = await prisma.wallet.findUnique({ where: { userId: admin.id } });

  await prisma.transaction.create({
    data: {
      walletId: budiWallet.id,
      requestId: req1.id,
      type: 'ESCROW_RELEASE',
      amount: 60000,
      commissionAmount: 6000,
      netAmount: -60000,
      status: 'COMPLETED',
      description: 'Pembayaran tugas "Bantu rakit lemari pakaian" selesai'
    }
  });

  await prisma.transaction.create({
    data: {
      walletId: sitiWallet.id,
      requestId: req1.id,
      type: 'ESCROW_RELEASE',
      amount: 60000,
      commissionAmount: 6000,
      netAmount: 54000,
      status: 'COMPLETED',
      description: 'Penerimaan dana tugas lemari (Potongan komisi 10% = Rp6.000)'
    }
  });

  await prisma.transaction.create({
    data: {
      walletId: adminWallet.id,
      requestId: req1.id,
      type: 'COMMISSION_DEDUCTION',
      amount: 6000,
      commissionAmount: 6000,
      netAmount: 6000,
      status: 'COMPLETED',
      description: 'Komisi 10% platform dari tugas #lemari-ikea'
    }
  });

  // Request 2: IN_PROGRESS (Budi -> Agus)
  const req2 = await prisma.request.create({
    data: {
      title: 'Ganti kran wastafel bocor dan pasang selang fleksibel',
      description: 'Kran air di wastafel dapur rembes terus dari drat bawah. Sudah ada kran pengganti dan seal tape, butuh bantuan pasang dan kunci pipa.',
      category: 'Pipa dan air',
      area: 'Tebet Barat, Jakarta Selatan',
      targetDate: 'Hari ini, sore jam 16:30',
      fee: 45000,
      commissionFee: 4500,
      helperEarnings: 40500,
      status: 'IN_PROGRESS',
      escrowStatus: 'HELD',
      requesterId: budi.id,
      assignedHelperId: agus.id,
      photos: JSON.stringify(['https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=500'])
    }
  });

  // Chat untuk Request 2
  const conv1 = await prisma.conversation.create({
    data: {
      requestId: req2.id,
      helperId: agus.id,
      requesterId: budi.id
    }
  });

  await prisma.message.createMany({
    data: [
      {
        conversationId: conv1.id,
        senderId: agus.id,
        content: 'Halo Mas Budi, saya ada kunci inggris dan seal tape tebal. Lokasi saya di Mampang dekat ke Tebet.',
        createdAt: new Date(Date.now() - 3600000 * 2)
      },
      {
        conversationId: conv1.id,
        senderId: budi.id,
        content: 'Boleh Mas Agus! Nanti jam 16:30 bisa langsung mampir ke rumah ya, shareloc via chat.',
        createdAt: new Date(Date.now() - 3600000)
      },
      {
        conversationId: conv1.id,
        senderId: agus.id,
        content: 'Siap Mas Budi, meluncur jam 16:15 nanti.',
        createdAt: new Date(Date.now() - 1800000)
      }
    ]
  });

  // Request 3 - 10: Terbuka untuk publik
  const openRequests = [
    {
      title: 'Bantu pasang 3 bingkai foto & cermin dinding (butuh bor beton)',
      description: 'Mau pasang pigura besar dan 1 cermin oval di dinding ruang tamu. Dinding bata plester, butuh bor beton mata 6mm dan fischer.',
      category: 'Pasang dan bongkar',
      area: 'Kebayoran Baru, Jakarta Selatan',
      targetDate: 'Besok pagi (09:00 - 11:00)',
      fee: 50000,
      photos: JSON.stringify(['https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500']),
      requesterId: dewi.id
    },
    {
      title: 'Bantu angkat kulkas 1 pintu & mesin cuci pindah antar kamar kos',
      description: 'Pindah kamar dari lantai 1 ke lantai 2 di kosan yang sama. Butuh 1 orang tenaga untuk bantu gotong bareng saya.',
      category: 'Pindahan ringan',
      area: 'Kukusan, Beji, Depok',
      targetDate: 'Hari ini fleksibel',
      fee: 35000,
      photos: JSON.stringify([]),
      requesterId: dewi.id
    },
    {
      title: 'Setting printer WiFi Epson L3250 ke 2 laptop',
      description: 'Printer baru beli, sudah isi tinta tapi bingung setting koneksi wireless ke MacBook dan laptop Windows supaya bisa print tanpa kabel.',
      category: 'Elektronik dan gadget',
      area: 'Pancoran, Jakarta Selatan',
      targetDate: 'Malam ini setelah maghrib',
      fee: 40000,
      photos: JSON.stringify([]),
      requesterId: budi.id
    },
    {
      title: 'Bantu ganti 4 lampu downlight plafon tinggi ruang tamu',
      description: 'Lampu LED downlight putus di plafon tinggi sekitar 3.2 meter. Lampu baru sudah ada, kami ada tangga lipat aluminium, butuh yang berani naik.',
      category: 'Listrik ringan',
      area: 'Cinere, Depok',
      targetDate: 'Sabtu pagi',
      fee: 50000,
      photos: JSON.stringify(['https://images.unsplash.com/photo-1565814636199-ae8133055c1c?w=500']),
      requesterId: dewi.id
    },
    {
      title: 'Potong rumput halaman depan rumah dan rapihkan tanaman liar',
      description: 'Halaman ukuran sekitar 3x4 meter rumputnya sudah agak tinggi. Butuh dibersihkan dan dimasukkan ke karung sampah (karung kami sediakan).',
      category: 'Kebun dan halaman',
      area: 'Cilandak, Jakarta Selatan',
      targetDate: 'Minggu pagi jam 08:00',
      fee: 70000,
      photos: JSON.stringify([]),
      requesterId: budi.id
    },
    {
      title: 'Bongkar lemari pakaian lama untuk dibuang ke TPS',
      description: 'Lemari partikel board lama sudah lapuk mau dibongkar jadi papan-papan agar muat diangkut gerobak sampah.',
      category: 'Pasang dan bongkar',
      area: 'Tebet Timur, Jakarta Selatan',
      targetDate: 'Besok siang',
      fee: 45000,
      photos: JSON.stringify([]),
      requesterId: budi.id
    },
    {
      title: 'Bantu bersihkan toren air kapasitas 500L di dak atas',
      description: 'Toren air ada lumut tipis, butuh disikat dan dikuras sampai jernih kembali. Tangga dak aman.',
      category: 'Bersih-bersih',
      area: 'Pasar Minggu, Jakarta Selatan',
      targetDate: 'Sabtu sore',
      fee: 80000,
      photos: JSON.stringify([]),
      requesterId: budi.id
    },
    {
      title: 'Pasang gorden jendela 2 kamar (rel kawat / spiral)',
      description: 'Pasang rel kawat gorden di kusen kayu jendela kamar tidur. Kusen kayu lunak cukup obeng/sekrup kecil.',
      category: 'Lain-lain',
      area: 'Margonda, Depok',
      targetDate: 'Lusa sore',
      fee: 30000,
      photos: JSON.stringify([]),
      requesterId: dewi.id
    }
  ];

  for (const item of openRequests) {
    const fee = item.fee;
    const commissionFee = Math.round(fee * 0.10);
    const helperEarnings = fee - commissionFee;

    const req = await prisma.request.create({
      data: {
        title: item.title,
        description: item.description,
        category: item.category,
        area: item.area,
        targetDate: item.targetDate,
        fee,
        commissionFee,
        helperEarnings,
        status: 'OPEN',
        escrowStatus: 'UNPAID',
        requesterId: item.requesterId,
        photos: item.photos
      }
    });

    // Tambahkan 1 penawaran contoh pada request pasang bingkai foto
    if (item.title.includes('bingkai foto')) {
      await prisma.offer.create({
        data: {
          requestId: req.id,
          helperId: siti.id,
          message: 'Halo Kak Dewi! Saya punya bor Bosch lengkap dengan mata bor beton dan waterpass biar cerminnya lurus tegak.',
          status: 'PENDING'
        }
      });

      const convOffer = await prisma.conversation.create({
        data: {
          requestId: req.id,
          helperId: siti.id,
          requesterId: dewi.id
        }
      });

      await prisma.message.create({
        data: {
          conversationId: convOffer.id,
          senderId: siti.id,
          content: 'Halo Kak Dewi, besok pagi jam 09:30 saya ready bantu pasang pigura dan cerminnya.'
        }
      });
    }
  }

  // Notifikasi contoh untuk user
  await prisma.notification.createMany({
    data: [
      {
        userId: budi.id,
        title: 'Penawaran Diterima!',
        message: 'Agus Pratama sedang menuju lokasimu untuk tugas kran wastafel.',
        isRead: false
      },
      {
        userId: siti.id,
        title: 'Tugas Selesai & Dana Masuk!',
        message: 'Budi Santoso telah mengonfirmasi selesai. Dana Rp54.000 masuk ke dompetmu.',
        isRead: true
      },
      {
        userId: dewi.id,
        title: 'Ada Penawaran Baru!',
        message: 'Siti Rahma menawarkan bantuan untuk tugas pasang bingkai foto.',
        isRead: false
      }
    ]
  });

  // Contoh laporan masalah untuk dashboard admin
  await prisma.report.create({
    data: {
      reporterId: budi.id,
      reportedUserId: hendra.id,
      reason: 'Komunikasi tidak ramah',
      details: 'Pengguna sempat membatalkan jadwal sepihak tanpa konfirmasi di awal.',
      status: 'PENDING'
    }
  });

  console.log('Seed database berhasil diisi dengan 10+ request, transaksi, chat, review, & notifikasi!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
