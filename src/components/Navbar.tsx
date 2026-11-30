'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { 
  Wrench, 
  Search, 
  PlusCircle, 
  Wallet, 
  User as UserIcon, 
  Bell, 
  ShieldCheck, 
  LogOut, 
  ArrowLeftRight,
  Menu,
  X,
  CheckCircle2
} from 'lucide-react';

export default function Navbar() {
  const { user, mode, toggleMode, logout, switchAccountFast } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetchUnread = async () => {
      try {
        const res = await fetch('/api/notifications');
        const data = await res.json();
        if (data.notifications) {
          const unread = data.notifications.filter((n: any) => !n.isRead).length;
          setUnreadNotifications(unread);
        }
      } catch (e) {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => clearInterval(interval);
  }, [user]);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-orange-100 shadow-xs">
      {/* Demo Switcher Banner Top */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white text-xs py-1.5 px-4 font-medium flex items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="bg-white/20 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> MVP BantuIn
          </span>
          <span className="hidden sm:inline text-amber-100">Ganti akun instan untuk coba alur:</span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => switchAccountFast('budi@gmail.com')}
              className={`px-2 py-0.5 rounded transition ${user?.email === 'budi@gmail.com' ? 'bg-white text-orange-700 font-bold' : 'hover:bg-white/20'}`}
              title="Requester (Budi)"
            >
              Budi (Requester)
            </button>
            <button
              onClick={() => switchAccountFast('siti@gmail.com')}
              className={`px-2 py-0.5 rounded transition ${user?.email === 'siti@gmail.com' ? 'bg-white text-orange-700 font-bold' : 'hover:bg-white/20'}`}
              title="Helper Serba Bisa (Siti)"
            >
              Siti (Helper)
            </button>
            <button
              onClick={() => switchAccountFast('agus@gmail.com')}
              className={`px-2 py-0.5 rounded transition ${user?.email === 'agus@gmail.com' ? 'bg-white text-orange-700 font-bold' : 'hover:bg-white/20'}`}
              title="Helper Pipa & Listrik (Agus)"
            >
              Agus (Helper)
            </button>
            <button
              onClick={() => switchAccountFast('admin@bantuin.com')}
              className={`px-2 py-0.5 rounded transition ${user?.email === 'admin@bantuin.com' ? 'bg-white text-orange-700 font-bold' : 'hover:bg-white/20'}`}
              title="Admin Platform"
            >
              Admin (Komisi 10%)
            </button>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-2">
            <span className="text-white/90 text-[11px] hidden md:inline">
              Login sbg: <strong>{user.name}</strong> ({user.role})
            </span>
            <button
              onClick={toggleMode}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-orange-700 font-semibold hover:bg-orange-50 transition shadow-xs text-[11px]"
            >
              <ArrowLeftRight className="w-3 h-3" />
              Mode: {mode === 'REQUESTER' ? 'Minta Bantuan' : 'Jadi Helper'}
            </button>
          </div>
        )}
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black text-gray-900 tracking-tight flex items-center">
              Bantu<span className="text-orange-500">In</span>
            </span>
            <p className="text-[10px] text-gray-500 -mt-1 font-medium hidden sm:block">
              Solusi Masalah Sepele Rumah
            </p>
          </div>
        </Link>

        {/* Center Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
          <Link href="/requests" className="hover:text-orange-600 transition flex items-center gap-1.5">
            <Search className="w-4 h-4" /> Cari Bantuan
          </Link>
          <Link href="/requests/new" className="hover:text-orange-600 transition flex items-center gap-1.5 font-semibold text-orange-600">
            <PlusCircle className="w-4 h-4" /> Buat Request
          </Link>
          {user && (
            <>
              <Link href="/my-tasks" className="hover:text-orange-600 transition">
                Tugas Saya
              </Link>
              <Link href="/wallet" className="hover:text-orange-600 transition flex items-center gap-1.5">
                <Wallet className="w-4 h-4" /> Dompet
              </Link>
              {user.role === 'ADMIN' && (
                <Link href="/admin" className="text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md hover:bg-amber-100 transition font-semibold">
                  Dashboard Admin
                </Link>
              )}
            </>
          )}
        </nav>

        {/* Right CTA / Auth Status */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/notifications"
                className="relative p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-full transition"
                title="Notifikasi"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                    {unreadNotifications}
                  </span>
                )}
              </Link>

              <Link
                href={`/profile/${user.id}`}
                className="flex items-center gap-2 p-1.5 pr-3 hover:bg-gray-100 rounded-full transition border border-gray-200"
              >
                <img
                  src={user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                  alt={user.name}
                  className="w-7 h-7 rounded-full object-cover border border-orange-200"
                />
                <span className="text-xs font-semibold text-gray-800 max-w-[100px] truncate">
                  {user.name.split(' ')[0]}
                </span>
              </Link>

              <button
                onClick={logout}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-orange-600 transition"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs transition"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-2">
          {user && (
            <Link href="/notifications" className="relative p-2 text-gray-600">
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </Link>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-gray-700 rounded-lg hover:bg-gray-100"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3 shadow-lg">
          {user ? (
            <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src={user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                  alt={user.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div className="font-bold text-sm text-gray-900">{user.name}</div>
                  <div className="text-xs text-gray-500">{user.area}</div>
                </div>
              </div>
              <button
                onClick={toggleMode}
                className="text-xs font-semibold px-2.5 py-1 bg-orange-100 text-orange-800 rounded-full"
              >
                Mode: {mode === 'REQUESTER' ? 'Requester' : 'Helper'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pb-3 border-b border-gray-100">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 text-sm font-semibold border border-gray-200 rounded-xl"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 text-sm font-semibold bg-orange-600 text-white rounded-xl"
              >
                Daftar
              </Link>
            </div>
          )}

          <div className="space-y-1 text-sm font-medium text-gray-700">
            <Link
              href="/requests"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-orange-50 hover:text-orange-600"
            >
              <Search className="w-4 h-4" /> Cari Bantuan
            </Link>
            <Link
              href="/requests/new"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-orange-50 text-orange-600 font-semibold"
            >
              <PlusCircle className="w-4 h-4" /> Buat Request Baru
            </Link>
            {user && (
              <>
                <Link
                  href="/my-tasks"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-orange-50 hover:text-orange-600"
                >
                  <CheckCircle2 className="w-4 h-4" /> Tugas Saya
                </Link>
                <Link
                  href="/wallet"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-orange-50 hover:text-orange-600"
                >
                  <Wallet className="w-4 h-4" /> Dompet & Saldo
                </Link>
                <Link
                  href={`/profile/${user.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-orange-50 hover:text-orange-600"
                >
                  <UserIcon className="w-4 h-4" /> Profil Saya
                </Link>
                {user.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-100 text-amber-900 font-semibold"
                  >
                    <ShieldCheck className="w-4 h-4" /> Dashboard Admin
                  </Link>
                )}
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <LogOut className="w-4 h-4" /> Keluar
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
