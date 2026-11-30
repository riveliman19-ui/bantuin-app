'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { formatRupiah } from '@/lib/commission';
import { 
  ShieldCheck, 
  Users, 
  Coins, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      const res = await fetch('/api/admin');
      const resData = await res.json();
      if (res.ok) {
        setData(resData);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchAdminData();
    }
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-gray-900">Akses Ditolak</h2>
        <p className="text-xs text-gray-500">Halaman ini hanya dapat diakses oleh akun Administrator BantuIn.</p>
        <p className="text-xs text-orange-600 font-semibold">
          Tip: Gunakan tombol 'Admin (Komisi 10%)' di bar atas untuk login instan sebagai admin.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold mb-2">
          <ShieldCheck className="w-4 h-4 text-amber-700" /> Pusat Kendali Platform
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
          Dashboard Admin BantuIn
        </h1>
        <p className="text-sm text-gray-500">
          Monitoring transaksi mikro, perolehan komisi 10%, audit pengguna, dan laporan masalah.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-gray-400 animate-pulse">Memuat data analitik...</div>
      ) : !data ? (
        <div>Gagal memuat data admin</div>
      ) : (
        <>
          {/* Key Metric Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Total Komisi Platform (10%) */}
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-5 text-white shadow-lg space-y-2">
              <div className="flex items-center justify-between text-xs text-amber-100 font-semibold">
                <span>Total Komisi Terkumpul</span>
                <Coins className="w-4 h-4" />
              </div>
              <div className="text-2xl sm:text-3xl font-black">
                {formatRupiah(data.stats?.totalCommissionCollected || 0)}
              </div>
              <p className="text-[11px] text-amber-100">
                10% tetap dari seluruh transaksi selesai.
              </p>
            </div>

            {/* Total Volume Transaksi */}
            <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-500 font-semibold">
                <span>Total Volume Transaksi</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-gray-900">
                {formatRupiah(data.stats?.totalTransactionVolume || 0)}
              </div>
              <p className="text-[11px] text-gray-400">
                Nilai kotor tugas yang telah terselesaikan.
              </p>
            </div>

            {/* Total Request & Selesai */}
            <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-500 font-semibold">
                <span>Total Request Dibuat</span>
                <FileText className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-gray-900">
                {data.stats?.totalRequests || 0}
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold">
                {data.stats?.completedRequests || 0} tugas selesai sukses
              </p>
            </div>

            {/* Total Komunitas Pengguna */}
            <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-500 font-semibold">
                <span>Total Pengguna Terdaftar</span>
                <Users className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-gray-900">
                {data.stats?.totalUsers || 0}
              </div>
              <p className="text-[11px] text-gray-400">
                Requester & Helper aktif dalam sistem.
              </p>
            </div>

          </div>

          {/* Laporan Masalah (Reports) */}
          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                Laporan Masalah Komunitas ({data.reports?.length || 0})
              </h3>
            </div>

            {data.reports?.length === 0 ? (
              <p className="text-xs text-gray-500 py-3">Tidak ada laporan masalah pending.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {data.reports.map((rep: any) => (
                  <div key={rep.id} className="py-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md">
                        {rep.reason}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {new Date(rep.createdAt).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <p className="text-gray-800 font-medium">"{rep.details}"</p>
                    <div className="text-[11px] text-gray-500">
                      Pelapor: <strong>{rep.reporter?.name}</strong> ({rep.reporter?.email})
                      {rep.reportedUser && ` • Terlapor: ${rep.reportedUser.name}`}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Daftar Pengguna Terdaftar */}
          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
            <h3 className="font-bold text-base text-gray-900">Daftar Pengguna & Saldo Dompet</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-600">
                <thead className="bg-gray-50 text-gray-700 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Nama & Email</th>
                    <th className="p-3">Area</th>
                    <th className="p-3">Rating</th>
                    <th className="p-3">Tugas Selesai</th>
                    <th className="p-3">Saldo Dompet</th>
                    <th className="p-3">Peran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.users?.map((u: any) => (
                    <tr key={u.id} className="hover:bg-gray-50/60">
                      <td className="p-3 font-semibold text-gray-900">
                        {u.name}
                        <div className="text-[11px] text-gray-400 font-normal">{u.email}</div>
                      </td>
                      <td className="p-3">{u.area}</td>
                      <td className="p-3 font-bold text-amber-500">★ {u.avgRating.toFixed(1)}</td>
                      <td className="p-3 font-bold">{u.tasksCompleted}</td>
                      <td className="p-3 font-bold text-emerald-600">
                        {formatRupiah(u.wallet?.balance || 0)}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.role === 'ADMIN' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
