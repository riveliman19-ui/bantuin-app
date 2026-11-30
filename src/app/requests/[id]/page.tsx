'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { formatRupiah } from '@/lib/commission';
import {
  MapPin,
  Clock,
  Coins,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Send,
  Flag,
  UserCheck,
  Star,
  ArrowRight,
  Sparkles,
  CreditCard,
  X
} from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

function RequestDetailContent() {
  const params = useParams();
  const router = useRouter();
  const requestId = params.id as string;
  const { user } = useAuth();

  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Offer modal / state
  const [offerMsg, setOfferMsg] = useState('');
  const [showOfferModal, setShowOfferModal] = useState(false);

  // Escrow Payment Simulation Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedHelperToAccept, setSelectedHelperToAccept] = useState<any>(null);

  // Review Modal
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Report Modal
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Pekerjaan tidak sesuai');
  const [reportDetails, setReportDetails] = useState('');

  // Chat Drawer / Tab
  const [messages, setMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [activeChatHelperId, setActiveChatHelperId] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const fetchRequestDetails = async () => {
    try {
      const res = await fetch(`/api/requests/${requestId}`);
      const data = await res.json();
      if (data.request) {
        setRequest(data.request);
        if (data.request.assignedHelperId) {
          setActiveChatHelperId(data.request.assignedHelperId);
        } else if (data.request.offers?.length > 0) {
          setActiveChatHelperId(data.request.offers[0].helperId);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchChatMessages = async () => {
    if (!user || !activeChatHelperId) return;
    try {
      const res = await fetch(`/api/requests/${requestId}/chat?helperId=${activeChatHelperId}`);
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchRequestDetails();
  }, [requestId]);

  // Polling chat real-time setiap 3 detik
  useEffect(() => {
    if (!activeChatHelperId) return;
    fetchChatMessages();
    const interval = setInterval(fetchChatMessages, 3000);
    return () => clearInterval(interval);
  }, [activeChatHelperId, user]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handler kirim offer
  const handleSendOffer = async () => {
    if (!user) {
      router.push(`/login?redirect=/requests/${requestId}`);
      return;
    }
    setActionLoading(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch(`/api/requests/${requestId}/offer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: offerMsg })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim penawaran');

      setShowOfferModal(false);
      setOfferMsg('');
      setFeedbackMsg({ type: 'success', text: 'Penawaran bantuan terkirim! Chat langsung dimulai.' });
      fetchRequestDetails();
      setActiveChatHelperId(user.id);
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  // Handler Requester konfirmasi bayar simulasi & terima helper (Escrow Held)
  const handleConfirmAcceptOffer = async () => {
    if (!selectedHelperToAccept) return;
    setActionLoading(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch(`/api/requests/${requestId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ACCEPT_OFFER',
          helperId: selectedHelperToAccept.id,
          paymentMethod: 'SIMULASI_ESCROW'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menerima tawaran');

      setShowPaymentModal(false);
      setFeedbackMsg({
        type: 'success',
        text: `Pembayaran ${formatRupiah(request.fee)} berhasil ditahan di Escrow BantuIn! Helper siap mulai bekerja.`
      });
      fetchRequestDetails();
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  // Handler Helper submit pengerjaan selesai
  const handleSubmitCompletion = async () => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/requests/${requestId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'SUBMIT_COMPLETION' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengubah status');

      setFeedbackMsg({
        type: 'success',
        text: 'Pekerjaan berhasil diajukan selesai! Menunggu konfirmasi pembuat request.'
      });
      fetchRequestDetails();
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  // Handler Requester konfirmasi selesai & lepas dana (10% Komisi terpotong)
  const handleConfirmReleaseEscrow = async () => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/requests/${requestId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CONFIRM_RELEASE' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal melepaskan dana');

      setFeedbackMsg({
        type: 'success',
        text: `Tugas selesai! Dana sebesar ${formatRupiah(request.helperEarnings)} (setelah potongan komisi 10% ${formatRupiah(request.commissionFee)}) berhasil dilepas ke helper.`
      });
      fetchRequestDetails();
      setShowReviewModal(true); // Buka modal rating & review
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  // Handler kirim chat
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !user || !activeChatHelperId) return;

    const messageText = chatInput;
    setChatInput('');

    try {
      const res = await fetch(`/api/requests/${requestId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: messageText,
          helperId: activeChatHelperId
        })
      });
      const data = await res.json();
      if (data.message) {
        setMessages((prev) => [...prev, data.message]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handler kirim review
  const handleSubmitReview = async () => {
    setActionLoading(true);
    try {
      const revieweeId = user?.id === request.requesterId ? request.assignedHelperId : request.requesterId;
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId,
          revieweeId,
          rating: reviewRating,
          comment: reviewComment
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim ulasan');

      setShowReviewModal(false);
      setFeedbackMsg({ type: 'success', text: 'Terima kasih! Ulasan dan rating berhasil dikirim.' });
      fetchRequestDetails();
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  // Handler kirim report
  const handleSubmitReport = async () => {
    setActionLoading(true);
    try {
      const reportedUserId = user?.id === request.requesterId ? request.assignedHelperId : request.requesterId;
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId,
          reportedUserId,
          reason: reportReason,
          details: reportDetails
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim laporan');

      setShowReportModal(false);
      setReportDetails('');
      setFeedbackMsg({ type: 'success', text: 'Laporan masalah berhasil dikirim ke Admin BantuIn.' });
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center animate-pulse">
        <div className="h-6 bg-gray-200 rounded-md w-1/3 mx-auto mb-4" />
        <div className="h-4 bg-gray-100 rounded-md w-1/2 mx-auto" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <h2 className="text-xl font-bold text-gray-800">Request tidak ditemukan</h2>
        <Link href="/requests" className="text-orange-600 font-semibold underline text-sm">
          Kembali ke daftar request
        </Link>
      </div>
    );
  }

  const isRequester = user?.id === request.requesterId;
  const isAssignedHelper = user?.id === request.assignedHelperId;
  const hasOffered = request.offers?.some((o: any) => o.helperId === user?.id);

  const badgeMap: Record<string, { bg: string; text: string }> = {
    OPEN: { bg: 'bg-emerald-100 text-emerald-800 border-emerald-300', text: 'Terbuka Untuk Tawaran' },
    IN_PROGRESS: { bg: 'bg-blue-100 text-blue-800 border-blue-300', text: 'Sedang Dikerjakan' },
    AWAITING_CONFIRMATION: { bg: 'bg-amber-100 text-amber-800 border-amber-300', text: 'Menunggu Konfirmasi Selesai' },
    COMPLETED: { bg: 'bg-green-100 text-green-800 border-green-300', text: 'Selesai & Dana Dilepas' },
    CANCELLED: { bg: 'bg-red-100 text-red-800 border-red-300', text: 'Dibatalkan' }
  };
  const statusBadge = badgeMap[request.status] || { bg: 'bg-gray-100 text-gray-800 border-gray-300', text: request.status };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Feedback Banner */}
      {feedbackMsg && (
        <div className={`p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-between shadow-xs ${
          feedbackMsg.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <span>{feedbackMsg.text}</span>
          <button onClick={() => setFeedbackMsg(null)} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Request Details & Action Flows (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-6">
            
            {/* Header Status & Category */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
              <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold">
                {request.category}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusBadge.bg}`}>
                {statusBadge.text}
              </span>
            </div>

            {/* Title & Description */}
            <div className="space-y-3">
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 leading-tight">
                {request.title}
              </h1>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                {request.description}
              </p>
            </div>

            {/* Meta info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-600 shrink-0" />
                <span><strong>Area:</strong> {request.area}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-orange-600 shrink-0" />
                <span><strong>Waktu:</strong> {request.targetDate}</span>
              </div>
            </div>

            {/* Transparansi Komisi 10% & Escrow Breakdown */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-200/80 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-amber-950 flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-amber-600" />
                  Rincian Transparan Fee & Komisi
                </span>
                <span className="text-xs bg-amber-200/60 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                  Escrow: {request.escrowStatus}
                </span>
              </div>

              <div className="bg-white rounded-xl p-3.5 space-y-2 text-xs border border-amber-100">
                <div className="flex justify-between text-gray-700">
                  <span>Fee Total (Ditentukan Requester):</span>
                  <span className="font-bold text-gray-900">{formatRupiah(request.fee)}</span>
                </div>
                <div className="flex justify-between text-gray-500 text-[11px]">
                  <span>Potongan Komisi Platform (10%):</span>
                  <span className="text-red-600 font-semibold">- {formatRupiah(request.commissionFee)}</span>
                </div>
                <div className="pt-2 border-t border-gray-100 flex justify-between font-black text-emerald-600 text-sm">
                  <span>Helper Menerima Bersih:</span>
                  <span>{formatRupiah(request.helperEarnings)}</span>
                </div>
              </div>

              <p className="text-[11px] text-amber-800 leading-relaxed">
                Platform memegang fee di Escrow sampai pembuat request puas dan konfirmasi selesai.
              </p>
            </div>

            {/* Requester Info */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
              <div className="flex items-center gap-3">
                <img
                  src={request.requester.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                  alt={request.requester.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div className="text-xs text-gray-400">Pembuat Request</div>
                  <Link href={`/profile/${request.requester.id}`} className="font-bold text-sm text-gray-900 hover:text-orange-600">
                    {request.requester.name}
                  </Link>
                  <div className="text-xs text-gray-500">
                    ★ {request.requester.avgRating.toFixed(1)} • {request.requester.tasksCompleted} tugas selesai
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowReportModal(true)}
                className="text-gray-400 hover:text-red-600 p-2 text-xs flex items-center gap-1"
                title="Laporkan masalah"
              >
                <Flag className="w-3.5 h-3.5" /> Laporkan
              </button>
            </div>

            {/* ACTION BUTTONS BERDASARKAN STATUS DAN PERAN */}
            <div className="pt-2 space-y-3">
              {/* Jika masih OPEN dan user adalah Helper (bukan requester) */}
              {request.status === 'OPEN' && !isRequester && (
                <div>
                  {hasOffered ? (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      Anda telah menawarkan bantuan. Diskusikan detail pengerjaan di panel chat sebelah kanan!
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowOfferModal(true)}
                      className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl shadow-lg shadow-orange-500/25 text-sm flex items-center justify-center gap-2 transition"
                    >
                      <Sparkles className="w-4 h-4" /> Tawarkan Bantuan Sekarang
                    </button>
                  )}
                </div>
              )}

              {/* Jika status IN_PROGRESS dan user adalah assigned helper: Tombol Tandai Selesai */}
              {request.status === 'IN_PROGRESS' && isAssignedHelper && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl space-y-2">
                  <div className="text-xs font-bold text-blue-900">
                    Tugas ini sedang Anda kerjakan!
                  </div>
                  <p className="text-xs text-blue-700">
                    Jika pekerjaan sudah selesai dan dirapikan, tekan tombol di bawah agar requester bisa memeriksa dan melepas dana escrow ke saldo Anda.
                  </p>
                  <button
                    onClick={handleSubmitCompletion}
                    disabled={actionLoading}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {actionLoading ? 'Memproses...' : 'Tandai Pekerjaan Selesai'}
                  </button>
                </div>
              )}

              {/* Jika status AWAITING_CONFIRMATION (atau IN_PROGRESS) dan user adalah Requester: Tombol Konfirmasi Selesai & Lepas Dana */}
              {(request.status === 'AWAITING_CONFIRMATION' || request.status === 'IN_PROGRESS') && isRequester && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3">
                  <div className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Konfirmasi Selesai & Pelepasan Dana Escrow
                  </div>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    Periksa apakah pekerjaan sudah sesuai harapan. Menekan tombol konfirmasi akan langsung melepas saldo {formatRupiah(request.helperEarnings)} ke helper (setelah potongan komisi 10% {formatRupiah(request.commissionFee)}).
                  </p>
                  <button
                    onClick={handleConfirmReleaseEscrow}
                    disabled={actionLoading}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-sm shadow-md flex items-center justify-center gap-2 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {actionLoading ? 'Melepas Dana...' : 'Konfirmasi Selesai & Lepas Dana'}
                  </button>
                </div>
              )}

              {/* Jika status COMPLETED: Tampilkan Ulasan & Tombol Beri Ulasan */}
              {request.status === 'COMPLETED' && (
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl space-y-3 text-xs">
                  <div className="font-bold text-gray-900 flex items-center gap-1.5 text-emerald-600">
                    <CheckCircle2 className="w-4 h-4" /> Tugas Ini Telah Selesai
                  </div>
                  {request.reviews?.length > 0 ? (
                    <div className="space-y-2">
                      <div className="font-semibold text-gray-700">Ulasan & Rating:</div>
                      {request.reviews.map((rev: any) => (
                        <div key={rev.id} className="bg-white p-3 rounded-xl border border-gray-100 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-gray-800">{rev.reviewer.name}</span>
                            <span className="text-amber-500 font-bold">★ {rev.rating}/5</span>
                          </div>
                          <p className="text-gray-600 italic">"{rev.comment}"</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowReviewModal(true)}
                      className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5"
                    >
                      <Star className="w-4 h-4" /> Beri Ulasan & Rating
                    </button>
                  )}
                </div>
              )}
            </div>

          </div>

          {/* Daftar Penawaran Masuk (Khusus Requester saat OPEN) */}
          {isRequester && request.status === 'OPEN' && (
            <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center justify-between">
                <span>Penawaran Dari Helper Sekitar ({request.offers?.length || 0})</span>
              </h3>

              {request.offers?.length === 0 ? (
                <p className="text-xs text-gray-500 py-3">
                  Belum ada helper yang menawarkan bantuan. Permintaanmu sudah tampil di feed publik.
                </p>
              ) : (
                <div className="space-y-3">
                  {request.offers.map((offer: any) => (
                    <div key={offer.id} className="p-4 rounded-2xl border border-gray-200 hover:border-orange-200 transition space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={offer.helper.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                            alt={offer.helper.name}
                            className="w-9 h-9 rounded-full object-cover"
                          />
                          <div>
                            <Link href={`/profile/${offer.helper.id}`} className="font-bold text-sm text-gray-900 hover:text-orange-600">
                              {offer.helper.name}
                            </Link>
                            <div className="text-xs text-gray-500">
                              ★ {offer.helper.avgRating.toFixed(1)} • {offer.helper.tasksCompleted} tugas • {offer.helper.area}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedHelperToAccept(offer.helper);
                            setShowPaymentModal(true);
                          }}
                          className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
                        >
                          Pilih Helper Ini
                        </button>
                      </div>

                      <p className="text-xs text-gray-700 bg-slate-50 p-3 rounded-xl italic">
                        "{offer.message}"
                      </p>

                      <button
                        onClick={() => setActiveChatHelperId(offer.helperId)}
                        className="text-xs text-orange-600 font-semibold hover:underline flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Buka Percakapan Chat
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right Column: Real-time Chat Box (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-xs flex flex-col h-[600px] overflow-hidden">
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-100 bg-slate-50/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-sm text-gray-800">Chat Diskusi Bantuan</span>
              </div>
              <span className="text-[11px] text-gray-500 bg-white px-2 py-0.5 rounded-full border border-gray-200">
                Real-time
              </span>
            </div>

            {/* Chat Helper Tabs (jika ada lebih dari 1 penawaran untuk requester) */}
            {isRequester && request.offers?.length > 1 && (
              <div className="flex gap-1.5 p-2 bg-gray-100 overflow-x-auto text-xs">
                {request.offers.map((o: any) => (
                  <button
                    key={o.helperId}
                    onClick={() => setActiveChatHelperId(o.helperId)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                      activeChatHelperId === o.helperId ? 'bg-orange-600 text-white font-bold' : 'bg-white text-gray-700'
                    }`}
                  >
                    {o.helper.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            )}

            {/* Messages Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/30">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-xs text-gray-400 space-y-2 p-6">
                  <MessageSquare className="w-8 h-8 text-gray-300" />
                  <p>Belum ada pesan. Tanyakan kesiapan alat, waktu tiba, atau foto detail tugas di sini!</p>
                </div>
              ) : (
                messages.map((m: any) => {
                  const isMe = m.senderId === user?.id;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}
                    >
                      <span className="text-[10px] text-gray-400 font-medium">
                        {m.sender?.name || 'User'}
                      </span>
                      <div
                        className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                          isMe
                            ? 'bg-orange-600 text-white rounded-tr-xs'
                            : 'bg-white text-gray-800 border border-gray-200 rounded-tl-xs'
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Safety Reminder */}
            <div className="px-4 py-1.5 bg-amber-50/60 text-[10px] text-amber-800 text-center border-t border-amber-100">
              🔒 Jaga keamanan: jangan berikan PIN/password & dilarang bertransaksi di luar platform.
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-100 bg-white flex gap-2">
              <input
                type="text"
                placeholder={user ? "Ketik pesan untuk diskusi..." : "Login untuk berkirim pesan..."}
                disabled={!user}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-hidden focus:border-orange-500"
              />
              <button
                type="submit"
                disabled={!user || !chatInput.trim()}
                className="p-2.5 bg-orange-600 disabled:bg-gray-200 text-white rounded-xl hover:bg-orange-700 transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

      </div>

      {/* MODAL 1: OFFER BANTUAN (HELPER) */}
      {showOfferModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">Tawarkan Bantuan</h3>
              <button onClick={() => setShowOfferModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <p className="text-xs text-gray-600">
              Jelaskan pengalamanmu dan alat apa yang kamu miliki untuk membantu tugas ini.
            </p>
            <textarea
              rows={3}
              value={offerMsg}
              onChange={(e) => setOfferMsg(e.target.value)}
              placeholder="Contoh: Halo! Saya ada toolkit obeng dan kunci pas lengkap, lokasi saya dekat dan bisa datang sore ini."
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-hidden focus:border-orange-500"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowOfferModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600"
              >
                Batal
              </button>
              <button
                onClick={handleSendOffer}
                disabled={actionLoading}
                className="flex-1 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700"
              >
                {actionLoading ? 'Mengirim...' : 'Kirim Penawaran'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: SIMULASI BAYAR ESCROW (REQUESTER TERIMA HELPER) */}
      {showPaymentModal && selectedHelperToAccept && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-orange-600" />
                <h3 className="font-bold text-base text-gray-900">Simulasi Pembayaran Escrow</h3>
              </div>
              <button onClick={() => setShowPaymentModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              Kamu memilih <strong>{selectedHelperToAccept.name}</strong> untuk mengerjakan tugas ini.
              Dana sebesar <strong>{formatRupiah(request.fee)}</strong> akan ditahan aman di sistem Escrow BantuIn sampai kamu mengonfirmasi bahwa tugas sudah selesai.
            </p>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between font-bold text-gray-800">
                <span>Fee yang Dibayar:</span>
                <span>{formatRupiah(request.fee)}</span>
              </div>
              <div className="flex justify-between text-gray-500 text-[11px]">
                <span>Metode Simulasi:</span>
                <span className="font-mono text-emerald-600">SIMULASI PAYMENT GATEWAY (Midtrans/Xendit Mock)</span>
              </div>
            </div>

            <button
              onClick={handleConfirmAcceptOffer}
              disabled={actionLoading}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-md transition flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              {actionLoading ? 'Memproses Simulasi...' : 'Bayar Sekarang & Tahan di Escrow'}
            </button>
          </div>
        </div>
      )}

      {/* MODAL 3: REVIEW & RATING */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">Beri Ulasan & Rating</h3>
              <button onClick={() => setShowReviewModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <div className="flex justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className={`text-2xl transition ${star <= reviewRating ? 'text-amber-400 scale-110' : 'text-gray-200'}`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Ceritakan pengalaman kerjamu (ramah, tepat waktu, hasil rapi)..."
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-hidden focus:border-orange-500"
            />

            <button
              onClick={handleSubmitReview}
              disabled={actionLoading}
              className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs"
            >
              {actionLoading ? 'Menyimpan...' : 'Kirim Ulasan'}
            </button>
          </div>
        </div>
      )}

      {/* MODAL 4: LAPORAN MASALAH */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" /> Laporkan Masalah
              </h3>
              <button onClick={() => setShowReportModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-700">Alasan Pelaporan</label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
              >
                <option value="Pekerjaan tidak sesuai">Pekerjaan tidak sesuai kesepakatan</option>
                <option value="Perilaku tidak sopan">Perilaku atau perkataan tidak sopan</option>
                <option value="Mengajak bayar di luar aplikasi">Mengajak bertransaksi tunai di luar platform</option>
                <option value="Pekerjaan berbahaya berisiko tinggi">Tugas berisiko tinggi (dilarang platform)</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Berikan keterangan detail mengenai kejadian..."
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-hidden focus:border-orange-500"
            />

            <button
              onClick={handleSubmitReport}
              disabled={actionLoading || !reportDetails.trim()}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs"
            >
              {actionLoading ? 'Mengirim...' : 'Kirim Laporan ke Admin'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default function RequestDetailPage() {
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto px-4 py-12 text-center text-xs text-gray-400">Memuat detail request...</div>}>
      <RequestDetailContent />
    </Suspense>
  );
}
