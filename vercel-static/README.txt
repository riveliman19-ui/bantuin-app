BANTUIN — VERSI STATIS UNTUK VERCEL
===================================

Folder ini berisi website BantuIn versi HTML/CSS/JS murni (tanpa server, tanpa database).
Cocok untuk langsung dipublikasikan ke Vercel.

CARA DEPLOY KE VERCEL
---------------------
Cara A — lewat dashboard (paling mudah):
1. Buka https://vercel.com/new
2. Import repository GitHub: riveliman19-ui/bantuin-app
3. Saat konfigurasi project, set **Root Directory** menjadi: vercel-static
4. Framework preset: Other / Static
5. Klik Deploy

Cara B — lewat Vercel CLI:
1. cd ke folder ini
2. Jalankan: npx vercel login
3. Jalankan: npx vercel deploy --prod

CATATAN PENTING
---------------
- Ini adalah DEMO front-end. Data request bawaan diambil dari seed proyek asli.
- Data yang dibuat pengunjung (buat request, pilih akun, kirim penawaran) hanya tersimpan
  di browser masing-masing melalui localStorage — TIDAK tersinkron antar pengunjung.
- Tidak ada login sungguhan, pembayaran sungguhan, chat real-time, atau database.
- Jika ingin versi aplikasi penuh (Next.js + Prisma + API + auth), gunakan source Next.js
  di folder utama repo dan siapkan database yang didukung (SQLite tidak persisten di Vercel).

FILE
----
index.html   struktur halaman
styles.css   tampilan responsif
app.js       data demo + interaksi (filter, akun, buat request, penawaran)
