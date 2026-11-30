'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { Wrench, ArrowRight, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, switchAccountFast } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      router.push('/requests');
    } else {
      setError(res.error || 'Login gagal.');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-orange-500 rounded-2xl mx-auto flex items-center justify-center text-white shadow-md">
          <Wrench className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-black text-gray-900">Masuk ke BantuIn</h1>
        <p className="text-xs text-gray-500">
          Selesaikan urusan rumah atau mulai bantu tetangga hari ini.
        </p>
      </div>

      {/* Demo Switch Box */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs space-y-2">
        <span className="font-bold text-amber-900 flex items-center gap-1">
          <ShieldCheck className="w-4 h-4 text-amber-600" /> Akun Demo Cepat (1 Klik):
        </span>
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            type="button"
            onClick={async () => {
              await switchAccountFast('budi@gmail.com');
              router.push('/requests');
            }}
            className="p-1.5 bg-white border border-amber-200 rounded-lg text-amber-900 font-semibold hover:bg-amber-100 text-[11px] text-left truncate"
          >
            Budi (Requester)
          </button>
          <button
            type="button"
            onClick={async () => {
              await switchAccountFast('siti@gmail.com');
              router.push('/requests');
            }}
            className="p-1.5 bg-white border border-amber-200 rounded-lg text-amber-900 font-semibold hover:bg-amber-100 text-[11px] text-left truncate"
          >
            Siti (Helper)
          </button>
          <button
            type="button"
            onClick={async () => {
              await switchAccountFast('agus@gmail.com');
              router.push('/requests');
            }}
            className="p-1.5 bg-white border border-amber-200 rounded-lg text-amber-900 font-semibold hover:bg-amber-100 text-[11px] text-left truncate"
          >
            Agus (Helper)
          </button>
          <button
            type="button"
            onClick={async () => {
              await switchAccountFast('admin@bantuin.com');
              router.push('/admin');
            }}
            className="p-1.5 bg-white border border-amber-200 rounded-lg text-amber-900 font-semibold hover:bg-amber-100 text-[11px] text-left truncate"
          >
            Admin Platform
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
        <div>
          <label className="text-xs font-bold text-gray-700 uppercase">Email</label>
          <input
            type="email"
            required
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs mt-1"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 uppercase">Password</label>
          <input
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs mt-1"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center justify-center gap-1.5"
        >
          {loading ? 'Memproses...' : 'Masuk Akun'} <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="text-center text-xs text-gray-500">
        Belum punya akun?{' '}
        <Link href="/register" className="text-orange-600 font-bold hover:underline">
          Daftar sekarang
        </Link>
      </div>
    </div>
  );
}
