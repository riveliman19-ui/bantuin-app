BANTUIN — VERSI STATIS UNTUK NETLIFY
====================================

Folder ini berisi website BantuIn versi HTML/CSS/JS murni (tanpa server, tanpa database).
Cocok untuk langsung dipublikasikan ke Netlify.

CARA DEPLOY (paling mudah)
--------------------------
1. Buka https://app.netlify.com/drop
2. Drag & drop FOLDER "deploy-netlify" ke halaman tersebut
3. Netlify akan langsung membuat site dan memberikan URL publik (mis. https://random-name.netlify.app)
4. Ganti nama site di Netlify → Site settings → Change site name

ALTERNATIF (Netlify CLI)
-----------------------
netlify deploy --dir=. --prod

CATATAN PENTING
---------------
- Ini adalah DEMO front-end. Data request bawaan diambil dari seed proyek asli.
- Data yang dibuat pengunjung (buat request, pilih akun, kirim penawaran) hanya tersimpan
  di browser masing-masing melalui localStorage — TIDAK tersinkron antar pengunjung.
- Tidak ada login sungguhan, pembayaran sungguhan, chat real-time, atau database.
- Jika ingin versi aplikasi penuh (Next.js + Prisma + API + auth), gunakan folder
  Project-Rivel/bantuin dan deploy dengan backend/database yang sesuai. Netlify tidak
  mendukung file SQLite persisten untuk produksi.

FILE
----
index.html   struktur halaman
styles.css   tampilan responsif
app.js       data demo + interaksi (filter, akun, buat request, penawaran)
