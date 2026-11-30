'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { calculateCommission, formatRupiah, COMMISSION_CONFIG } from '@/lib/commission';
import { 
  PlusCircle, 
  ShieldAlert, 
  Coins, 
  MapPin, 
  Calendar, 
  Tag, 
  FileText, 
  Sparkles,
  ArrowRight,
  Info
} from 'lucide-react';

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

export default function NewRequestPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [area, setArea] = useState(user?.area || 'Jakarta Selatan');
  const [targetDate, setTargetDate] = useState('Hari ini');
  const [feeInput, setFeeInput] = useState('50000');
  const [photoUrl, setPhotoUrl] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Live calculator komisi
  const feeNumber = parseInt(feeInput, 10) || 0;
  const calc = calculateCommission(feeNumber);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      router.push('/login?redirect=/requests/new');
      return;
    }

    if (!calc.isValid) {
      setError(calc.errorMessage || 'Fee tidak valid');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          category,
          area,
          targetDate,
          fee: calc.fee,
          photos: photoUrl.trim() ? [photoUrl.trim()] : []
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal membuat request');
      }

      router.push(`/requests/${data.request.id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
          Buat Request Bantuan Baru
        </h1>
        <p className="text-sm text-gray-500">
          Form sederhana 1 layar: tentukan fee-mu sendiri, sistem otomatis menghitung transparansi komisi.
        </p>
      </div>

      {/* Safety Warning */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-900 text-xs">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Peraturan Keselamatan:</span> BantuIn hanya untuk <em>pekerjaan ringan & aman</em>. Dilarang membuat request listrik tegangan tinggi/gardu, gas tabung elpiji bocor, atau pekerjaan atap tinggi yang membutuhkan sertifikasi profesional.
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
            Judul Tugas Singkat *
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Bantu rakit meja belajar anak atau ganti kran bocor"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          />
        </div>

        {/* Category & Area */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Kategori Tugas *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white font-medium text-gray-700"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Lokasi / Area *
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Tebet, Jakarta Selatan"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Waktu yang diinginkan */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
            Waktu Pengerjaan yang Diinginkan *
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Hari ini sore jam 16:00, atau Besok pagi fleksibel"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
            Deskripsi Detail & Kebutuhan Alat *
          </label>
          <textarea
            required
            rows={3}
            placeholder="Jelaskan kondisi tugas, apakah alat (obeng/tangga) sudah tersedia atau perlu dibawa helper..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          />
        </div>

        {/* Optional Photo URL */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
            Foto Kondisi / Contoh (Opsional)
          </label>
          <input
            type="url"
            placeholder="https://images.unsplash.com/... (URL gambar opsional)"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          />
        </div>

        {/* FEE & LIVE CALCULATOR (FITUR WAJIB SPESIFIKASI) */}
        <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black text-orange-950 uppercase tracking-wider flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-orange-600" />
              Tentukan Fee Bantuan Sendiri (Rp)
            </label>
            <span className="text-[11px] text-orange-700 font-semibold">Min: Rp10.000</span>
          </div>

          <div className="relative">
            <span className="absolute left-3.5 top-2.5 text-gray-500 font-bold text-sm">Rp</span>
            <input
              type="number"
              min={10000}
              step={1000}
              required
              value={feeInput}
              onChange={(e) => setFeeInput(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-orange-300 font-bold text-gray-900 bg-white focus:outline-hidden focus:border-orange-600 focus:ring-1 focus:ring-orange-600"
            />
          </div>

          {/* Quick preset chips */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[11px] text-gray-500">Cepat:</span>
            {['25000', '50000', '75000', '100000'].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setFeeInput(amt)}
                className="px-2.5 py-1 rounded-lg bg-white border border-orange-200 text-xs font-semibold text-orange-800 hover:bg-orange-100 transition"
              >
                Rp{parseInt(amt).toLocaleString('id-ID')}
              </button>
            ))}
          </div>

          {/* Rincian Transparan Komisi 10% */}
          {calc.isValid ? (
            <div className="bg-white rounded-xl p-3 border border-orange-100 space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-700 font-medium">
                <span>Fee yang kamu bayarkan:</span>
                <span className="font-bold">{formatRupiah(calc.fee)}</span>
              </div>
              <div className="flex justify-between text-gray-500 text-[11px]">
                <span>Biaya Platform BantuIn (10%):</span>
                <span>- {formatRupiah(calc.commissionFee)}</span>
              </div>
              <div className="pt-1.5 border-t border-gray-100 flex justify-between font-black text-emerald-600 text-sm">
                <span>Helper menerima bersih:</span>
                <span>{formatRupiah(calc.helperEarnings)}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-red-600 font-semibold">{calc.errorMessage}</p>
          )}

          <div className="flex items-center gap-1.5 text-[11px] text-orange-800">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>Dana baru ditahan setelah kamu memilih helper, dan aman di Escrow BantuIn sampai tugas selesai.</span>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !calc.isValid}
          className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 text-white font-bold rounded-2xl shadow-lg shadow-orange-500/20 text-sm flex items-center justify-center gap-2 transition"
        >
          {loading ? 'Menyimpan Request...' : 'Terbitkan Request Bantuan'} <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
