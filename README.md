# BantuIn 🛠️
> **Marketplace Micro-Task Lokal untuk Solusi Masalah Sepele Rumah Tangga**

BantuIn menghubungkan orang yang membutuhkan bantuan untuk masalah sepele di rumah (seperti lampu mati, kran bocor, engsel lepas, merakit perabot IKEA, setting wifi/printer, memindahkan barang) dengan tetangga sekitar atau helper yang siap membantu dengan bayaran yang wajar dan transparan.

---

## 🌟 Fitur Utama

1. **Fee Ditentukan Sendiri oleh Requester**:
   - Pembuat request bebas menentukan nominal fee mulai dari **Rp10.000**.
   - Dilengkapi *Live Fee Calculator* di form pendaftaran tugas: "Kamu bayar Rp50.000 → Komisi platform (10%) Rp5.000 → Helper menerima bersih Rp45.000".

2. **Model Bisnis Transparan (10% Platform Fee)**:
   - Komisi platform **tetap 10%** dihitung secara aman di sisi server (`COMMISSION_CONFIG.RATE = 0.10`).
   - Telah lulus unit test komprehensif (`test-commission.js`) dan integration test (`test-e2e.js`).

3. **Sistem Escrow Terlindungi**:
   - Saat requester menerima tawaran helper, fee masuk ke status **HELD** (simulasi payment gateway yang modular dan siap diganti Midtrans/Xendit).
   - Dana baru dilepaskan ke saldo dompet helper setelah requester mengonfirmasi tugas selesai.

4. **Chat Diskusi Real-Time**:
   - Menghubungkan Requester dan Helper per tugas secara real-time dengan riwayat pesan tersimpan di database SQLite/Prisma.
   - Dilengkapi proteksi rate-limiting untuk mencegah spam.

5. **Multi-Role & Satu Akun Bisa Keduanya**:
   - Satu akun pengguna dapat berperan sebagai **Requester** maupun **Helper** cukup dengan menekan tombol **Toggle Mode**.

6. **Dompet & Transaksi Lengkap**:
   - Saldo aktif hasil pengerjaan tugas, saldo tertahan di escrow, riwayat mutasi debit/kredit transparan, serta simulasi Tarik Saldo dan Top Up.

7. **Sistem Rating & Ulasan Dua Arah**:
   - Memberikan reputasi bintang 1–5 serta komentar setelah tugas terselesaikan.

8. **Dashboard Administrator**:
   - Pemantauan metrik total volume transaksi, total komisi 10% yang terkumpul, daftar pengguna terdaftar, serta moderasi laporan masalah (*reports*).

9. **Keamanan & Keselamatan Komunitas**:
   - Larangan pekerjaan berisiko tinggi (listrik tegangan tinggi, gas tabung elpiji bocor, atau atap tinggi).
   - Tombol laporkan masalah (*Report*) pada setiap request.

---

## 🚀 Cara Menjalankan Aplikasi

### Persyaratan Sistem:
- **Node.js** v18+ atau v20+ (telah diuji pada v26)
- **NPM**

### Langkah 1: Masuk ke direktori project
```bash
cd C:\Users\adolf\.gemini\antigravity\scratch\bantuin
```

### Langkah 2: Jalankan Database Migration & Seed Data (Jika belum)
```bash
npx prisma db push
node prisma/seed.js
```

### Langkah 3: Menjalankan Server Aplikasi
Jalankan salah satu dari dua perintah berikut:

**Mode Production (Rekomendasi Cepat & Stabil):**
```bash
npm run start
```
*Atau* **Mode Development:**
```bash
npm run dev
```

Buka browser dan akses: **`http://localhost:3000`**

---

## 🧪 Menjalankan Unit Test & E2E Test

Proyek ini dilengkapi script pengujian otomatis untuk memverifikasi perhitungan komisi 10% dan alur escrow dari ujung ke ujung:

```bash
# 1. Jalankan Unit Test Perhitungan Komisi (18 assertions)
node test-commission.js

# 2. Jalankan End-to-End Integration Test Escrow Lifecycle
node test-e2e.js
```

Hasil verifikasi:
- ✅ Perhitungan komisi 10% valid (contoh: Rp50.000 → komisi Rp5.000 → helper Rp45.000).
- ✅ Batas minimal Rp10.000 diterapkan ketat.
- ✅ Alur lengkap: Buat Request → Tawaran Helper → Chat Real-time → Terima Tawaran (Escrow Held) → Helper Tandai Selesai → Requester Konfirmasi Selesai → Komisi 10% terpotong ke Admin → Saldo 90% cair ke Helper → Rating Bintang 5.

---

## 👥 Akun Demo Siap Pakai

Gunakan tombol **Masuk** di navbar untuk mencoba akun demo. Pilih akun lalu masukkan password `password123`.

| Peran | Nama | Email | Password | Keterangan |
|---|---|---|---|---|
| **Requester** | Budi Santoso | `budi@gmail.com` | `password123` | Pembuat request aktif di Tebet |
| **Helper 1** | Siti Rahma | `siti@gmail.com` | `password123` | Helper perabot, rakit IKEA, pasang bor |
| **Helper 2** | Agus Pratama | `agus@gmail.com` | `password123` | Helper pipa air & kelistrikan ringan |
| **Requester 2** | Dewi Lestari | `dewi@gmail.com` | `password123` | Mahasiswi di Depok (pindahan & perabot) |
| **Admin** | Admin BantuIn | `admin@bantuin.com` | `password123` | Memantau transaksi & total komisi 10% |

---

## 🧩 Status Fitur Simulasi (Catatan Arsitektur)

1. **Payment Gateway (Simulasi)**:
   - Saat ini proses pembayaran escrow dan penarikan saldo menggunakan modal simulasi instan (`SIMULASI_ESCROW`).
   - Kode backend di `src/app/api/requests/[id]/status/route.ts` dan `src/app/api/wallet/route.ts` telah dirancang modular dengan pemisahan status pembayaran sehingga dapat langsung diintegrasikan dengan webhook Midtrans (`Snap API`) atau Xendit.
2. **Chatting**:
   - Menggunakan model *high-efficiency polling* 3 detik dengan persistensi penuh pada tabel `Conversation` dan `Message` di database Prisma SQLite. Struktur skema sepenuhnya kompatibel untuk ditingkatkan ke WebSocket (`Socket.IO`) atau server-sent events (SSE).
3. **Database**:
   - Menggunakan SQLite lokal (`prisma/dev.db`) yang siap dimigrasikan ke PostgreSQL/MySQL cukup dengan mengubah provider di `schema.prisma`.

---

## 📁 Struktur Folder Project

```
bantuin/
├── prisma/
│   ├── schema.prisma        # Skema database: User, Wallet, Transaction, Request, Offer, Conversation, Message, Review, Report, Notification
│   └── seed.js              # Seed data: 5 pengguna, 10+ request, transaksi, chat, review
├── src/
│   ├── app/
│   │   ├── api/             # REST API backend: auth, requests, status, chat, wallet, reviews, reports, admin
│   │   ├── requests/        # Halaman feed request, form buat request baru, dan detail request + chat
│   │   ├── wallet/          # Halaman dompet, saldo, riwayat transaksi & komisi
│   │   ├── my-tasks/        # Halaman tugas saya (mode Requester & Helper)
│   │   ├── profile/[id]/    # Halaman profil pengguna & rating ulasan
│   │   ├── admin/           # Dashboard administrator
│   │   ├── login/ & register/ # Autentikasi
│   │   ├── layout.tsx       # Root layout + Navbar + Footer
│   │   └── page.tsx         # Landing page ramah & mobile-first
│   ├── components/
│   │   ├── Navbar.tsx       # Header navigasi (tanpa banner demo)
│   │   └── Footer.tsx       # Footer + Banner Keselamatan & Disclaimer
│   ├── context/
│   │   └── AuthContext.tsx  # Global state autentikasi & toggle mode
│   └── lib/
│       ├── commission.ts    # Logika komisi 10% server-side & formater Rupiah
│       ├── auth.ts          # JWT helper & rate limiting in-memory
│       └── prisma.ts        # Singleton instance Prisma Client
├── test-commission.js       # Unit test komisi 10%
├── test-e2e.js              # Integration test end-to-end
├── vercel-static/           # Versi HTML/CSS/JS statis untuk deployed demo
├── bantuin-vercel.zip       # Zip versi statis siap deploy ke Vercel
└── package.json
```

---

## 🌐 Deploy Cepat ke Vercel (Versi Statis)

Ingin langsung punya URL publik tanpa server/database? Gunakan folder `vercel-static/` atau download `bantuin-vercel.zip`.

**Lewat dashboard Vercel:**
1. Buka https://vercel.com/new
2. Import repository `riveliman19-ui/bantuin-app`
3. Set **Root Directory** menjadi `vercel-static`
4. Framework preset: **Other / Static**
5. Klik **Deploy**

**Lewat Vercel CLI:**
```bash
cd vercel-static
npx vercel login
npx vercel deploy --prod
```

Catatan: versi statis adalah demo front-end. Data request, akun, dan penawaran hanya disimpan di browser pengunjung (`localStorage`), tidak tersinkron antar pengguna. Untuk aplikasi penuh dengan database dan auth, jalankan source Next.js di atas dengan database yang sesuai.
