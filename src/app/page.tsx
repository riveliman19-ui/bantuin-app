import React from 'react';
import Link from 'next/link';
import { 
  Wrench, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  MessageSquare, 
  Coins, 
  Users, 
  Search,
  Hammer,
  Droplet,
  Tv,
  Boxes,
  Truck,
  Flame,
  Star
} from 'lucide-react';

const POPULAR_TASKS = [
  { icon: Droplet, title: 'Kran Wastafel Bocor', fee: 'Rp40.000', cat: 'Pipa dan air', area: 'Tebet' },
  { icon: Boxes, title: 'Rakit Lemari / Meja IKEA', fee: 'Rp60.000', cat: 'Perabot dan rakit', area: 'Kebayoran' },
  { icon: Hammer, title: 'Pasang Pigura & Cermin Bor', fee: 'Rp50.000', cat: 'Pasang dan bongkar', area: 'Depok' },
  { icon: Tv, title: 'Setting WiFi & Sambung Printer', fee: 'Rp45.000', cat: 'Elektronik dan gadget', area: 'Pancoran' },
  { icon: Truck, title: 'Bantu Angkat Kasur / Kulkas', fee: 'Rp35.000', cat: 'Pindahan ringan', area: 'Kukusan' },
  { icon: Sparkles, title: 'Kuras Toren Air Dak', fee: 'Rp80.000', cat: 'Bersih-bersih', area: 'Pasar Minggu' },
];

export default function HomePage() {
  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-14 md:py-20 bg-gradient-to-b from-orange-50/70 via-white to-slate-50">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          
          <div className="md:col-span-7 space-y-6 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-100 text-orange-800 text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-orange-600" />
              Micro-task marketplace lokal pertama untuk rumah tangga
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-5xl font-black text-gray-900 leading-[1.15] tracking-tight">
              Malas panggil tukang untuk <span className="text-orange-600 underline decoration-orange-300">urusan sepele?</span>
            </h1>

            <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-xl mx-auto md:mx-0">
              Lampu mati, kran rembes, engsel lepas, atau butuh bantuan angkat lemari?
              Buat request dalam 1 menit, tentukan fee-mu sendiri, dan temukan tetangga sekitar yang siap membantu!
            </p>

            {/* Quick Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center md:justify-start">
              <Link
                href="/requests/new"
                className="px-6 py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 text-base transition transform hover:-translate-y-0.5"
              >
                Buat Request Sekarang <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/requests"
                className="px-6 py-3.5 bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 font-semibold rounded-2xl flex items-center justify-center gap-2 text-base shadow-xs transition"
              >
                <Search className="w-5 h-5 text-gray-500" /> Lihat Request Terbuka
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="pt-4 flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-medium text-gray-500">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Rekber Escrow Aman
              </div>
              <div className="flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-500" /> Fee Ditentukan Requester
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-500" /> Rata-rata 15 Menit Direspons
              </div>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="md:col-span-5 relative">
            <div className="bg-white rounded-3xl p-6 shadow-xl border border-orange-100 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-bold text-gray-700">Simulasi Alur Kerja</span>
                </div>
                <span className="text-[11px] font-semibold bg-orange-50 text-orange-700 px-2.5 py-0.5 rounded-full">
                  Komisi Platform 10%
                </span>
              </div>

              {/* Step preview card */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800">Bantu Rakit Meja Kerja</span>
                  <span className="text-xs font-black text-orange-600">Rp50.000</span>
                </div>
                <p className="text-xs text-gray-500">Kebayoran Baru • Budi Santoso</p>

                {/* Calculation breakdown */}
                <div className="bg-white rounded-xl p-3 text-xs space-y-1.5 border border-gray-100">
                  <div className="flex justify-between text-gray-600">
                    <span>Fee yang kamu bayar:</span>
                    <span className="font-semibold">Rp50.000</span>
                  </div>
                  <div className="flex justify-between text-gray-400 text-[11px]">
                    <span>Komisi BantuIn (10%):</span>
                    <span>- Rp5.000</span>
                  </div>
                  <div className="pt-1.5 border-t border-gray-100 flex justify-between font-bold text-emerald-600">
                    <span>Helper menerima bersih:</span>
                    <span>Rp45.000</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-gray-500 bg-amber-50 p-2 rounded-lg">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Dana ditahan di Escrow dan baru cair saat kamu konfirmasi puas!</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-orange-50/60 border border-orange-100">
                  <div className="font-black text-base text-orange-600">100+</div>
                  <div className="text-gray-500 text-[11px]">Helper Aktif</div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
                  <div className="font-black text-base text-emerald-600">100%</div>
                  <div className="text-gray-500 text-[11px]">Dana Aman Garansi</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 3 Langkah Mudah */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center space-y-2 mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
            Cara Kerja Sederhana
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
            Selesaikan Masalah Rumah Hanya Dalam 3 Langkah
          </h2>
          <p className="text-sm text-gray-500 max-w-lg mx-auto">
            Tidak perlu negosiasi rumit, tidak ada biaya tersembunyi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs relative space-y-4 hover:border-orange-200 transition">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center font-black text-xl">
              1
            </div>
            <h3 className="text-lg font-bold text-gray-900">Tulis Request & Pasang Fee</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Jelaskan tugas kecilmu (misal: ganti 2 lampu downlight), pilih lokasi, dan tentukan fee yang kamu inginkan (mulai Rp10.000).
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs relative space-y-4 hover:border-orange-200 transition">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-black text-xl">
              2
            </div>
            <h3 className="text-lg font-bold text-gray-900">Helper Merespons via Chat</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Orang sekitar yang siap dan punya alat akan mengirim penawaran. Kamu bisa ngobrol langsung via chat untuk memastikan detail.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs relative space-y-4 hover:border-orange-200 transition">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-black text-xl">
              3
            </div>
            <h3 className="text-lg font-bold text-gray-900">Beres, Konfirmasi, & Cair!</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Setelah helper menyelesaikan tugas, kamu konfirmasi. Dana escrow dipotong komisi 10% dan langsung masuk ke saldo helper.
            </p>
          </div>
        </div>
      </section>

      {/* Populer Micro-Tasks */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-black text-gray-900">Contoh Masalah Sepele Yang Sering Dibantu</h2>
            <p className="text-sm text-gray-500">Pekerjaan ringan yang biasanya kemahalan kalau panggil tukang borongan.</p>
          </div>
          <Link href="/requests" className="text-sm font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1">
            Lihat Semua Request <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {POPULAR_TASKS.map((task, i) => {
            const Icon = task.icon;
            return (
              <Link
                key={i}
                href={`/requests?category=${encodeURIComponent(task.cat)}`}
                className="bg-white p-5 rounded-2xl border border-gray-200 hover:border-orange-300 hover:shadow-md transition group flex items-start gap-4"
              >
                <div className="p-3 rounded-xl bg-orange-50 text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-gray-900 group-hover:text-orange-600 transition">
                    {task.title}
                  </h4>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{task.cat}</span>
                    <span>•</span>
                    <span>{task.area}</span>
                  </div>
                  <div className="text-xs font-semibold text-orange-600 pt-1">
                    Kisaran Fee: {task.fee}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* CTA Box */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="bg-gradient-to-r from-orange-600 to-amber-600 rounded-3xl p-8 sm:p-12 text-white text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="space-y-3 max-w-xl">
            <h3 className="text-2xl sm:text-3xl font-black">
              Ada yang perlu dibenahi di rumahmu hari ini?
            </h3>
            <p className="text-orange-100 text-sm sm:text-base leading-relaxed">
              Jangan tunda lagi! Pasang request bantuan sekarang. Tentukan fee sendiri, bayar secara aman dengan garansi simulasi escrow.
            </p>
          </div>
          <div className="shrink-0 flex flex-col sm:flex-row gap-3">
            <Link
              href="/requests/new"
              className="px-6 py-3.5 bg-white text-orange-700 font-bold rounded-2xl shadow-lg hover:bg-orange-50 transition text-center"
            >
              Minta Bantuan Sekarang
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
