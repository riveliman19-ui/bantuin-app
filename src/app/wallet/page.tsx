'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { formatRupiah } from '@/lib/commission';
import { 
  Wallet as WalletIcon, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Coins, 
  ShieldCheck, 
  Clock, 
  CreditCard,
  Building,
  CheckCircle2
} from 'lucide-react';
import Link from 'next/link';

export default function WalletPage() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Modal Topup & Withdraw
  const [showTopupModal, setShowTopupModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [amountInput, setAmountInput] = useState('50000');
  const [bankName, setBankName] = useState('BCA');
  const [accountNumber, setAccountNumber] = useState('1234567890');
  const [actionLoading, setActionLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchWallet = async () => {
    try {
      const res = await fetch('/api/wallet');
      const data = await res.json();
      if (data.wallet) {
        setWallet(data.wallet);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, [user]);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'WITHDRAW',
          amount: parseInt(amountInput, 10),
          bankName,
          accountNumber
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Penarikan gagal');

      setMsg({ type: 'success', text: data.message });
      setShowWithdrawModal(false);
      fetchWallet();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  const handleTopup = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'TOPUP',
          amount: parseInt(amountInput, 10)
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Topup gagal');

      setMsg({ type: 'success', text: data.message });
      setShowTopupModal(false);
      fetchWallet();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-gray-800">Silakan login untuk mengakses Dompet</h2>
        <Link href="/login?redirect=/wallet" className="inline-block px-5 py-2.5 bg-orange-600 text-white font-bold rounded-xl text-sm">
          Masuk Sekarang
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">Dompet & Transaksi</h1>
          <p className="text-sm text-gray-500">
            Kelola saldo hasil bantuan, dana escrow tertahan, dan riwayat komisi transparan.
          </p>
        </div>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-between ${
          msg.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <span>{msg.text}</span>
          <button onClick={() => setMsg(null)}>✕</button>
        </div>
      )}

      {/* Balance Card Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-tr from-orange-600 to-amber-500 rounded-3xl p-6 text-white shadow-lg space-y-3 col-span-1 md:col-span-2">
          <div className="flex items-center justify-between text-xs text-orange-100 font-semibold">
            <span>Saldo Aktif BantuIn</span>
            <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-[11px]">Siap Ditarik</span>
          </div>

          <div className="text-3xl sm:text-4xl font-black tracking-tight">
            {formatRupiah(wallet?.balance || 0)}
          </div>

          <p className="text-xs text-orange-100">
            Saldo bertambah otomatis ketika requester mengonfirmasi tugas selesai (setelah potongan 10% komisi platform).
          </p>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => {
                setAmountInput('50000');
                setShowWithdrawModal(true);
              }}
              className="px-4 py-2 bg-white text-orange-700 font-bold rounded-xl text-xs hover:bg-orange-50 shadow-xs transition"
            >
              Tarik Saldo (Simulasi)
            </button>
            <button
              onClick={() => {
                setAmountInput('50000');
                setShowTopupModal(true);
              }}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-bold rounded-xl text-xs transition"
            >
              + Top Up Simulasi
            </button>
          </div>
        </div>

        {/* Escrow Held Card */}
        <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-3 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
              <span>Dana Ditahan di Escrow</span>
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-gray-900">
              {formatRupiah(wallet?.escrowHeld || 0)}
            </div>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              Dana untuk request aktif yang sedang dikerjakan helper. Aman dan tidak bisa ditarik sepihak.
            </p>
          </div>

          <div className="text-[11px] text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-100 flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            Terlindungi sistem jaminan BantuIn
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
        <h3 className="font-bold text-base text-gray-900">Riwayat Transaksi</h3>

        {loading ? (
          <div className="py-8 text-center text-xs text-gray-400">Memuat transaksi...</div>
        ) : !wallet?.transactions || wallet.transactions.length === 0 ? (
          <div className="py-8 text-center text-xs text-gray-400">
            Belum ada transaksi di akun ini.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {wallet.transactions.map((tx: any) => {
              const isPositive = tx.netAmount > 0;
              return (
                <div key={tx.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-xl mt-0.5 ${
                      isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'
                    }`}>
                      {isPositive ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-gray-900">{tx.description}</div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        {new Date(tx.createdAt).toLocaleString('id-ID')} • Tipe: {tx.type}
                        {tx.commissionAmount > 0 && ` • Komisi Platform: ${formatRupiah(tx.commissionAmount)}`}
                      </div>
                    </div>
                  </div>

                  <div className={`text-xs font-bold whitespace-nowrap ${
                    isPositive ? 'text-emerald-600' : 'text-gray-900'
                  }`}>
                    {isPositive ? '+' : ''}{formatRupiah(tx.netAmount)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL WITHDRAW (SIMULASI) */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleWithdraw} className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-bold text-sm text-gray-900">Tarik Saldo ke Rekening Bank</h3>
              <button type="button" onClick={() => setShowWithdrawModal(false)} className="text-gray-400">✕</button>
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-700 uppercase">Pilih Bank</label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white mt-1"
              >
                <option value="BCA">BCA (Bank Central Asia)</option>
                <option value="Mandiri">Bank Mandiri</option>
                <option value="BRI">Bank Rakyat Indonesia (BRI)</option>
                <option value="BNI">Bank Negara Indonesia (BNI)</option>
                <option value="GoPay">GoPay / OVO / DANA</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-700 uppercase">Nomor Rekening / HP</label>
              <input
                type="text"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs mt-1"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-700 uppercase">Nominal Penarikan (Rp)</label>
              <input
                type="number"
                min={10000}
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold mt-1"
              />
              <div className="text-[10px] text-gray-400 mt-1">
                Saldo tersedia: {formatRupiah(wallet?.balance || 0)}
              </div>
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs transition"
            >
              {actionLoading ? 'Memproses...' : 'Konfirmasi Penarikan (Simulasi)'}
            </button>
          </form>
        </div>
      )}

      {/* MODAL TOPUP (SIMULASI) */}
      {showTopupModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleTopup} className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-bold text-sm text-gray-900">Top Up Saldo Akun (Simulasi)</h3>
              <button type="button" onClick={() => setShowTopupModal(false)} className="text-gray-400">✕</button>
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-700 uppercase">Nominal Top Up (Rp)</label>
              <input
                type="number"
                min={10000}
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold mt-1"
              />
            </div>

            <p className="text-[11px] text-gray-500">
              Ini adalah simulasi pengisian saldo untuk mencoba mendepositkan dana escrow ke tugas baru.
            </p>

            <button
              type="submit"
              disabled={actionLoading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition"
            >
              {actionLoading ? 'Memproses...' : 'Simulasi Pembayaran Berhasil'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
