'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { formatRupiah } from '@/lib/commission';
import { 
  User as UserIcon, 
  MapPin, 
  Star, 
  CheckCircle2, 
  Calendar, 
  Edit3, 
  Save, 
  ShieldCheck 
} from 'lucide-react';

export const dynamic = 'force-dynamic';

function ProfileContent() {
  const params = useParams();
  const userId = params.id as string;
  const { user: currentUser, refreshUser } = useAuth();

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Form edit
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`/api/users/${userId}`);
      const data = await res.json();
      if (data.user) {
        setProfile(data.user);
        setName(data.user.name);
        setArea(data.user.area);
        setBio(data.user.bio || '');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, area, bio })
      });
      if (res.ok) {
        setIsEditing(false);
        fetchProfile();
        refreshUser();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-xs text-gray-400">Memuat profil...</div>;
  }

  if (!profile) {
    return <div className="py-16 text-center text-xs text-gray-400">Pengguna tidak ditemukan</div>;
  }

  const isOwner = currentUser?.id === profile.id;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Profile Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={profile.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
              alt={profile.name}
              className="w-20 h-20 rounded-full object-cover border-2 border-orange-200 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-gray-900">{profile.name}</h1>
                <span title="Terverifikasi"><ShieldCheck className="w-5 h-5 text-emerald-600" /></span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                <MapPin className="w-3.5 h-3.5 text-orange-600" />
                <span>{profile.area}</span>
              </div>
              <div className="text-[11px] text-gray-400 mt-0.5">
                Bergabung {new Date(profile.createdAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>

          {isOwner && (
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-semibold text-gray-700 flex items-center gap-1.5 transition"
            >
              <Edit3 className="w-3.5 h-3.5" /> {isEditing ? 'Batal' : 'Edit Profil'}
            </button>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 p-4 bg-orange-50/50 rounded-2xl border border-orange-100 text-center">
          <div>
            <div className="text-xl font-black text-orange-600">★ {profile.avgRating.toFixed(1)}</div>
            <div className="text-[11px] text-gray-500">Rating Rata-rata ({profile.totalReviews || 0})</div>
          </div>
          <div>
            <div className="text-xl font-black text-gray-900">{profile.tasksCompleted}</div>
            <div className="text-[11px] text-gray-500">Tugas Diselesaikan</div>
          </div>
          <div>
            <div className="text-xl font-black text-emerald-600">100%</div>
            <div className="text-[11px] text-gray-500">Tingkat Penyelesaian</div>
          </div>
        </div>

        {/* Bio Section / Form */}
        {isEditing ? (
          <form onSubmit={handleSaveProfile} className="space-y-4 pt-2 border-t border-gray-100">
            <div>
              <label className="text-xs font-bold text-gray-700">Nama Lengkap</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700">Area Domisili</label>
              <input
                type="text"
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700">Bio & Keahlian</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs mt-1"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-orange-600 text-white font-bold rounded-xl text-xs hover:bg-orange-700 transition"
            >
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </form>
        ) : (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Tentang Saya & Keahlian</h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {profile.bio || 'Belum ada bio singkat.'}
            </p>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-3 pt-4 border-t border-gray-100">
          <h3 className="font-bold text-base text-gray-900">Ulasan & Rating Dari Tetangga</h3>
          {profile.reviewsReceived?.length === 0 ? (
            <p className="text-xs text-gray-500 py-2">Belum ada ulasan untuk pengguna ini.</p>
          ) : (
            <div className="space-y-3">
              {profile.reviewsReceived?.map((rev: any) => (
                <div key={rev.id} className="p-4 rounded-2xl border border-gray-100 bg-white space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">{rev.reviewer?.name}</span>
                    <span className="font-black text-amber-500">★ {rev.rating}/5</span>
                  </div>
                  <p className="text-gray-600 italic">"{rev.comment}"</p>
                  <div className="text-[10px] text-gray-400 pt-1">
                    Tugas: {rev.request?.title} • {new Date(rev.createdAt).toLocaleDateString('id-ID')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function UserProfilePage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-xs text-gray-400">Memuat profil...</div>}>
      <ProfileContent />
    </Suspense>
  );
}
