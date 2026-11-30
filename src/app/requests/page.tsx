'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  Coins, 
  Tag, 
  AlertCircle,
  PlusCircle,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { formatRupiah } from '@/lib/commission';

const CATEGORIES = [
  'Semua',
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

export default function RequestsFeedPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('OPEN');
  const [minFee, setMinFee] = useState<number | ''>('');
  const [maxFee, setMaxFee] = useState<number | ''>('');

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'Semua') {
        params.append('category', selectedCategory);
      }
      if (searchQuery.trim()) {
        params.append('q', searchQuery.trim());
      }
      if (statusFilter) {
        params.append('status', statusFilter);
      }
      if (minFee) {
        params.append('minFee', minFee.toString());
      }
      if (maxFee) {
        params.append('maxFee', maxFee.toString());
      }

      const res = await fetch(`/api/requests?${params.toString()}`);
      const data = await res.json();
      if (data.requests) {
        setRequests(data.requests);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [selectedCategory, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRequests();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black">Feed Request Bantuan</h1>
          <p className="text-orange-100 text-sm mt-1">
            Temukan tetangga yang butuh bantuanmu, atau cari inspirasi tugas yang bisa kamu buat!
          </p>
        </div>
        <Link
          href="/requests/new"
          className="bg-white text-orange-700 font-bold px-5 py-2.5 rounded-2xl text-sm shadow-md hover:bg-orange-50 transition flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" /> Buat Request Baru
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari tugas (misal: lemari, kran, pasang bor, wifi)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm bg-white text-gray-700 font-medium"
            >
              <option value="OPEN">Terbuka (Bisa Ditawar)</option>
              <option value="IN_PROGRESS">Sedang Dikerjakan</option>
              <option value="COMPLETED">Sudah Selesai</option>
              <option value="ALL">Semua Status</option>
            </select>

            <button
              type="submit"
              className="px-5 py-2.5 bg-orange-600 text-white font-semibold text-sm rounded-xl hover:bg-orange-700 transition"
            >
              Cari
            </button>
          </div>
        </form>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Request Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white rounded-3xl p-5 border border-gray-200 space-y-3 animate-pulse">
              <div className="h-4 bg-gray-200 rounded-sm w-3/4" />
              <div className="h-3 bg-gray-100 rounded-sm w-1/2" />
              <div className="h-16 bg-gray-50 rounded-xl" />
              <div className="h-8 bg-gray-200 rounded-xl" />
            </div>
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 space-y-3">
          <AlertCircle className="w-10 h-10 text-gray-400 mx-auto" />
          <h3 className="text-lg font-bold text-gray-800">Tidak ada request yang cocok</h3>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Coba ganti filter atau kata kunci pencarian, atau buat request bantuan baru sekarang.
          </p>
          <Link
            href="/requests/new"
            className="inline-block mt-2 px-5 py-2 bg-orange-600 text-white text-xs font-bold rounded-xl"
          >
            Buat Request Baru
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {requests.map((req) => {
            const feedBadgeMap: Record<string, { bg: string; label: string }> = {
              OPEN: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Terbuka' },
              IN_PROGRESS: { bg: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Dikerjakan' },
              AWAITING_CONFIRMATION: { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Menunggu Konfirmasi' },
              COMPLETED: { bg: 'bg-gray-100 text-gray-700 border-gray-200', label: 'Selesai' },
              CANCELLED: { bg: 'bg-red-50 text-red-700 border-red-200', label: 'Dibatalkan' }
            };
            const statusBadge = feedBadgeMap[req.status] || { bg: 'bg-gray-50 text-gray-700 border-gray-200', label: req.status };

            return (
              <Link
                key={req.id}
                href={`/requests/${req.id}`}
                className="bg-white rounded-3xl p-5 border border-gray-200 hover:border-orange-300 hover:shadow-md transition flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  {/* Category & Status */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 font-semibold flex items-center gap-1">
                      <Tag className="w-3 h-3" /> {req.category}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusBadge.bg}`}>
                      {statusBadge.label}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="font-bold text-gray-900 text-base group-hover:text-orange-600 transition line-clamp-2">
                      {req.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                      {req.description}
                    </p>
                  </div>

                  {/* Location & Time */}
                  <div className="space-y-1 text-xs text-gray-500 pt-1 border-t border-gray-50">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="truncate">{req.area}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span>Target: {req.targetDate}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Fee & Requester */}
                <div className="pt-4 mt-3 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src={req.requester.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                      alt={req.requester.name}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div className="text-[11px]">
                      <div className="font-semibold text-gray-800">{req.requester.name.split(' ')[0]}</div>
                      <div className="text-gray-400">★ {req.requester.avgRating.toFixed(1)}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] text-gray-400 uppercase font-medium">Fee Ditentukan</div>
                    <div className="text-base font-black text-orange-600">
                      {formatRupiah(req.fee)}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
