'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { formatRupiah } from '@/lib/commission';
import Link from 'next/link';
import { 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  UserCheck, 
  Tag, 
  ArrowLeftRight 
} from 'lucide-react';

export default function MyTasksPage() {
  const { user, mode, toggleMode } = useAuth();
  const [data, setData] = useState<any>({ myRequests: [], assigned: [], offers: [] });
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/my-tasks?mode=${mode}`);
      const resData = await res.json();
      setData(resData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchTasks();
  }, [user, mode]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-gray-800">Silakan login terlebih dahulu</h2>
        <Link href="/login?redirect=/my-tasks" className="inline-block px-5 py-2.5 bg-orange-600 text-white font-bold rounded-xl text-sm">
          Masuk Sekarang
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">Tugas Saya</h1>
          <p className="text-sm text-gray-500">
            Lihat daftar permintaan bantuan yang kamu buat atau tugas yang sedang kamu kerjakan.
          </p>
        </div>

        {/* Mode Switcher Toggle */}
        <button
          onClick={toggleMode}
          className="px-4 py-2 bg-white border border-orange-200 text-orange-700 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-xs hover:bg-orange-50 transition"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          Mode Aktif: <strong>{mode === 'REQUESTER' ? 'Pembuat Request (Requester)' : 'Pemberi Bantuan (Helper)'}</strong>
        </button>
      </div>

      {mode === 'REQUESTER' ? (
        /* REQUESTER VIEW */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-gray-800">
              Request Bantuan Buatan Saya ({data.myRequests?.length || 0})
            </h3>
            <Link href="/requests/new" className="text-xs font-bold text-orange-600 hover:underline">
              + Buat Request Baru
            </Link>
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-gray-400 animate-pulse">Memuat...</div>
          ) : data.myRequests?.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-gray-200 space-y-3">
              <p className="text-xs text-gray-500">Kamu belum pernah membuat request bantuan.</p>
              <Link href="/requests/new" className="inline-block px-4 py-2 bg-orange-600 text-white text-xs font-bold rounded-xl">
                Buat Request Sekarang
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.myRequests.map((req: any) => (
                <Link
                  key={req.id}
                  href={`/requests/${req.id}`}
                  className="bg-white p-5 rounded-3xl border border-gray-200 hover:border-orange-300 transition space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full">
                        {req.category}
                      </span>
                      <span className="font-bold text-gray-500 text-[11px]">{req.status}</span>
                    </div>
                    <h4 className="font-bold text-sm text-gray-900 line-clamp-1">{req.title}</h4>
                    <p className="text-xs text-gray-500 line-clamp-2">{req.description}</p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-orange-600 font-black">{formatRupiah(req.fee)}</span>
                    <span className="text-gray-400">{req._count?.offers || 0} Penawaran Masuk</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* HELPER VIEW */
        <div className="space-y-6">
          {/* Assigned tasks */}
          <div className="space-y-3">
            <h3 className="font-bold text-base text-gray-800">
              Tugas Yang Ditugaskan Ke Saya ({data.assigned?.length || 0})
            </h3>
            {data.assigned?.length === 0 ? (
              <p className="text-xs text-gray-500 bg-white p-4 rounded-2xl border border-gray-100">
                Belum ada tugas yang sedang Anda kerjakan. Cari tugas di Feed dan tawarkan bantuan!
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.assigned.map((req: any) => (
                  <Link
                    key={req.id}
                    href={`/requests/${req.id}`}
                    className="bg-white p-5 rounded-3xl border border-blue-200 hover:border-blue-300 transition space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
                        {req.status}
                      </span>
                      <span className="font-black text-emerald-600">{formatRupiah(req.helperEarnings)} (Bersih)</span>
                    </div>
                    <h4 className="font-bold text-sm text-gray-900">{req.title}</h4>
                    <div className="text-xs text-gray-500">
                      Pembuat: {req.requester?.name} • Area: {req.area}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Pending Offers */}
          <div className="space-y-3">
            <h3 className="font-bold text-base text-gray-800">
              Riwayat Tawaran Saya ({data.offers?.length || 0})
            </h3>
            {data.offers?.map((offer: any) => (
              <div key={offer.id} className="bg-white p-4 rounded-2xl border border-gray-200 flex items-center justify-between gap-4 text-xs">
                <div>
                  <div className="font-bold text-gray-900">{offer.request.title}</div>
                  <div className="text-gray-500 mt-0.5">Pesan: "{offer.message}"</div>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                    offer.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {offer.status}
                  </span>
                  <div className="mt-1 font-bold text-orange-600">
                    {formatRupiah(offer.request.fee)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
