'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { Wrench, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [area, setArea] = useState('Tebet, Jakarta Selatan');
  const [bio, setBio] = useState('Siap saling bantu urusan rumah tangga.');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await register({ name, email, password, area, bio });
    setLoading(false);

    if (res.success) {
      router.push('/requests');
    } else {
      setError(res.error || 'Pendaftaran gagal.');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-orange-500 rounded-2xl mx-auto flex items-center justify-center text-white shadow-md">
          <Wrench className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-black text-gray-900">Daftar Akun BantuIn</h1>
        <p className="text-xs text-gray-500">
          Satu akun bisa menjadi Requester maupun Helper cukup dengan toggle mode.
        </p>
      </div>

      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-xs text-emerald-800 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>Pendaftaran baru otomatis mendapatkan <strong>bonus saldo simulasi Rp50.000</strong> di dompet untuk langsung coba buat request!</span>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
        <div>
          <label className="text-xs font-bold text-gray-700 uppercase">Nama Lengkap *</label>
          <input
            type="text"
            required
            placeholder="Contoh: Rian Hidayat"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs mt-1"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 uppercase">Email *</label>
          <input
            type="email"
            required
            placeholder="rian@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs mt-1"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 uppercase">Password (min 6 karakter) *</label>
          <input
            type="password"
            required
            minLength={6}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs mt-1"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 uppercase">Area / Lokasi Domisili *</label>
          <input
            type="text"
            required
            placeholder="Contoh: Kebayoran Baru, Jakarta Selatan"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs mt-1"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center justify-center gap-1.5"
        >
          {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'} <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="text-center text-xs text-gray-500">
        Sudah punya akun?{' '}
        <Link href="/login" className="text-orange-600 font-bold hover:underline">
          Masuk di sini
        </Link>
      </div>
    </div>
  );
}
