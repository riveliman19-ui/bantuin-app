'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Bell, CheckCheck, Clock } from 'lucide-react';
import Link from 'next/link';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (data.notifications) {
        setNotifications(data.notifications);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await fetch('/api/notifications', { method: 'PATCH' });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (user) fetchNotifs();
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-gray-800">Silakan login</h2>
        <Link href="/login" className="inline-block px-4 py-2 bg-orange-600 text-white text-xs font-bold rounded-xl">
          Masuk
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900">Notifikasi</h1>
            <p className="text-xs text-gray-500">Pemberitahuan tawaran, pesan baru, dan status escrow</p>
          </div>
        </div>

        <button
          onClick={markAllRead}
          className="text-xs font-semibold text-orange-600 hover:underline flex items-center gap-1"
        >
          <CheckCheck className="w-4 h-4" /> Tandai Semua Dibaca
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-xs divide-y divide-gray-100 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-gray-400">Memuat notifikasi...</div>
        ) : notifications.length === 0 ? (
          <div className="py-12 text-center text-xs text-gray-400">
            Belum ada notifikasi baru.
          </div>
        ) : (
          notifications.map((n) => (
            <Link
              key={n.id}
              href={n.link || '/requests'}
              className={`p-4 block transition hover:bg-orange-50/50 ${
                !n.isRead ? 'bg-orange-50/30' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-gray-900 flex items-center gap-2">
                    {!n.isRead && <span className="w-2 h-2 rounded-full bg-orange-600" />}
                    {n.title}
                  </div>
                  <p className="text-xs text-gray-600">{n.message}</p>
                </div>
                <span className="text-[10px] text-gray-400 whitespace-nowrap">
                  {new Date(n.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
