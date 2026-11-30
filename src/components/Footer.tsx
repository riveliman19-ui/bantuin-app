import React from 'react';
import Link from 'next/link';
import { Wrench, ShieldAlert, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16 pt-10 pb-8 text-sm text-gray-500">
      <div className="max-w-6xl mx-auto px-4">
        {/* Safety Banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-3 text-amber-900">
          <div className="p-2 bg-amber-100 rounded-xl shrink-0">
            <ShieldAlert className="w-5 h-5 text-amber-700" />
          </div>
          <div className="text-xs sm:text-sm">
            <span className="font-bold">Keamanan & Keselamatan Komunitas:</span> BantuIn dikhususkan untuk <em>micro-task ringan</em> (pekerjaan sepele). Pekerjaan berisiko tinggi seperti instalasi listrik tegangan tinggi/gardu, gas elpiji bocor, atau konstruksi atap tinggi wajib menggunakan tenaga profesional berlisensi. Jangan pernah bertransaksi tunai di luar sistem Escrow platform.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white">
                <Wrench className="w-4 h-4" />
              </div>
              <span className="text-xl font-black text-gray-900">
                Bantu<span className="text-orange-500">In</span>
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Marketplace micro-task lokal untuk saling bantu urusan sepele rumah tangga dengan cepat, transparan, dan aman.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3 text-xs uppercase tracking-wider">Kategori Populer</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/requests?category=Listrik+ringan" className="hover:text-orange-600">Ganti Lampu & Saklar</Link></li>
              <li><Link href="/requests?category=Pipa+dan+air" className="hover:text-orange-600">Kran Wastafel Bocor</Link></li>
              <li><Link href="/requests?category=Perabot+dan+rakit" className="hover:text-orange-600">Rakit Lemari & Meja</Link></li>
              <li><Link href="/requests?category=Elektronik+dan+gadget" className="hover:text-orange-600">Setting Wifi & Printer</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3 text-xs uppercase tracking-wider">Navigasi Cepat</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/requests" className="hover:text-orange-600">Daftar Request Bantuan</Link></li>
              <li><Link href="/requests/new" className="hover:text-orange-600">Buat Request (Fee Bebas)</Link></li>
              <li><Link href="/wallet" className="hover:text-orange-600">Dompet & Escrow</Link></li>
              <li><Link href="/admin" className="hover:text-orange-600">Dashboard Admin (10% Komisi)</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3 text-xs uppercase tracking-wider">Transparansi Komisi</h4>
            <p className="text-xs text-gray-500 leading-relaxed mb-2">
              Platform memotong komisi tetap 10% untuk biaya operasional & perlindungan escrow. 90% fee diterima langsung oleh helper.
            </p>
            <div className="bg-slate-100 rounded-lg p-2.5 text-[11px] font-mono text-slate-700">
              Contoh: Fee Rp50.000<br/>
              Platform (10%): Rp5.000<br/>
              Helper terima: Rp45.000
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-2">
          <p>© 2026 BantuIn MVP - Solusi Gotong Royong Modern.</p>
          <p className="flex items-center gap-1">
            Dibangun dengan <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> untuk kenyamanan rumah tangga Indonesia.
          </p>
        </div>
      </div>
    </footer>
  );
}
