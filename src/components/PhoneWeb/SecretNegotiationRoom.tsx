import React, { useState, useEffect } from 'react';
import { Job, JobOffer, Currency, Language, UserRole } from '../../types';
import { formatMoney } from '../../services/currency';
import { 
  Lock, 
  Send, 
  CheckCircle2, 
  Coins, 
  Truck, 
  Clock, 
  ShieldCheck, 
  ShieldAlert, 
  X, 
  MapPin, 
  MessageSquare, 
  Phone, 
  Check, 
  ArrowLeft,
  Share2,
  AlertTriangle,
  Sparkles,
  Smartphone
} from 'lucide-react';
import { WhatsAppOtpModal } from './WhatsAppOtpModal';

interface SecretNegotiationRoomProps {
  job: Job;
  providerId: string;
  providerName?: string;
  providerPhone?: string;
  currentViewerPhone?: string;
  isAdmin?: boolean;
  currency: Currency;
  language?: Language;
  onUpdateJob: (updatedJob: Job) => void;
  onOpenEscrow: (job: Job, amountUGX: number) => void;
  onBack: () => void;
}

export const SecretNegotiationRoom: React.FC<SecretNegotiationRoomProps> = ({
  job,
  providerId,
  providerName = 'Moses Ochen (Transporter)',
  providerPhone = '+256 782 994 321',
  currentViewerPhone = '',
  isAdmin = false,
  currency,
  language = 'en',
  onUpdateJob,
  onOpenEscrow,
  onBack,
}) => {
  // Find or create bilateral offer thread between this client & this provider
  const existingOffer = job.offers.find(
    o => o.transporterId === providerId || o.id === `${job.id}-${providerId}`
  );

  const [activeOffer, setActiveOffer] = useState<JobOffer>(() => {
    if (existingOffer) return existingOffer;
    return {
      id: `${job.id}-${providerId}`,
      jobId: job.id,
      transporterId: providerId,
      transporterName: providerName,
      transporterRating: 4.9,
      transporterPhone: providerPhone,
      vehicleOffered: 'Semi-Trailer 28T Container Flatbed',
      offeredPriceUGX: job.clientBudgetUGX || 4500000,
      counterPriceUGX: undefined,
      isNegotiable: true,
      status: 'pending',
      createdAt: 'Just now',
      messages: [
        {
          id: 'init-1',
          senderRole: 'client',
          senderName: job.clientName,
          message: `Hello ${providerName}, I have ${job.weightTons}T cargo (${job.title}) from ${job.pickupLocation.name} to ${job.deliveryLocation.name}. My target budget is ${formatMoney(job.clientBudgetUGX, currency)}. Let's negotiate terms securely.`,
          timestamp: '10:00 AM',
          proposedPriceUGX: job.clientBudgetUGX,
          isConfidentialToPartiesAndAdmin: true,
        }
      ],
    };
  });

  const [messages, setMessages] = useState(activeOffer.messages);
  const [newMessage, setNewMessage] = useState('');
  const [counterPriceInput, setCounterPriceInput] = useState<string>(
    activeOffer.counterPriceUGX 
      ? String(activeOffer.counterPriceUGX) 
      : String(activeOffer.offeredPriceUGX)
  );
  const [copiedRoomLink, setCopiedRoomLink] = useState(false);

  const normalizeTail = (ph?: string) => {
    const digits = (ph || '').replace(/[^0-9]/g, '');
    return digits.length >= 9 ? digits.slice(-9) : digits;
  };

  // Participant Phones
  const clientPhoneClean = normalizeTail(job.clientPhone);
  const providerPhoneClean = normalizeTail(activeOffer.transporterPhone || providerPhone);

  // Active verified phone (from props, localStorage, or OTP modal)
  const [verifiedPhone, setVerifiedPhone] = useState<string>(() => {
    if (currentViewerPhone) return currentViewerPhone;
    if (typeof window !== 'undefined') {
      return localStorage.getItem('maximus_verified_phone') || '';
    }
    return '';
  });

  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showMomoPrompt, setShowMomoPrompt] = useState(false);
  const [momoSuccess, setMomoSuccess] = useState(false);

  const roomId = `${job.id}-${providerId}`;
  const roomShareUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://maximus.link'}/negotiate/${roomId}`;

  // Access Verification Logic:
  // Only 3 people can open this link: client phone number, provider phone number, admin login
  const viewerPhoneClean = normalizeTail(verifiedPhone);

  const isClientViewer =
    viewerPhoneClean.length >= 7 &&
    clientPhoneClean.length >= 7 &&
    (clientPhoneClean === viewerPhoneClean || verifiedPhone === job.clientPhone);

  const isProviderViewer =
    viewerPhoneClean.length >= 7 &&
    providerPhoneClean.length >= 7 &&
    (providerPhoneClean === viewerPhoneClean || verifiedPhone === (activeOffer.transporterPhone || providerPhone));

  const isAuthorized = isAdmin || isClientViewer || isProviderViewer;

  // Determine current role in this room
  const effectiveRole: 'client' | 'transporter' | 'admin' = isAdmin 
    ? 'admin' 
    : isProviderViewer 
    ? 'transporter' 
    : 'client';

  // Live poll backend room state so client & provider see messages across devices
  useEffect(() => {
    if (!isAuthorized) return;
    let active = true;

    const syncRoom = async () => {
      try {
        const params = new URLSearchParams();
        if (verifiedPhone) params.set('phone', verifiedPhone);
        if (isAdmin) params.set('admin', 'true');
        const resp = await fetch(`/api/negotiate/${encodeURIComponent(roomId)}?${params.toString()}`);
        if (!resp.ok || !active) return;
        const data = await resp.json();
        if (data.offer && active) {
          setActiveOffer(data.offer);
          setMessages(data.offer.messages || []);
        }
        if (data.job && active) {
          onUpdateJob(data.job);
        }
      } catch {
        // Offline fallback
      }
    };

    syncRoom();
    const timer = setInterval(syncRoom, 4000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [roomId, isAuthorized, verifiedPhone, isAdmin]);

  const handleCopyRoomLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(roomShareUrl);
      setCopiedRoomLink(true);
      setTimeout(() => setCopiedRoomLink(false), 2500);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() && !counterPriceInput) return;

    const numPrice = parseInt(counterPriceInput.replace(/[^0-9]/g, ''), 10) || undefined;

    let senderName = job.clientName;
    if (effectiveRole === 'admin') {
      senderName = 'Super Admin Mark Sentongo (Escrow Arbitrator)';
    } else if (effectiveRole === 'transporter') {
      senderName = activeOffer.transporterName;
    }

    const msgText = newMessage.trim() || `Proposed Price Update: ${numPrice ? formatMoney(numPrice, currency) : ''}`;
    const newMsg = {
      id: 'm-' + Date.now(),
      senderRole: effectiveRole,
      senderName,
      message: msgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      proposedPriceUGX: numPrice,
      isConfidentialToPartiesAndAdmin: true,
    };

    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    setNewMessage('');

    let updatedOffer: JobOffer = {
      ...activeOffer,
      counterPriceUGX: numPrice || activeOffer.counterPriceUGX,
      status: 'countered',
      messages: updatedMessages,
    };

    setActiveOffer(updatedOffer);

    // Sync into parent job
    let updatedJob: Job = {
      ...job,
      status: 'negotiating',
      offers: job.offers.some(o => o.id === updatedOffer.id)
        ? job.offers.map(o => o.id === updatedOffer.id ? updatedOffer : o)
        : [updatedOffer, ...job.offers],
    };

    try {
      const resp = await fetch(`/api/negotiate/${encodeURIComponent(roomId)}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          viewerPhone: verifiedPhone,
          isAdmin,
          message: msgText,
          proposedPriceUGX: numPrice,
          senderName,
          providerName: activeOffer.transporterName,
          providerPhone: activeOffer.transporterPhone || providerPhone,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.offer) {
          updatedOffer = data.offer;
          setActiveOffer(data.offer);
          setMessages(data.offer.messages || updatedMessages);
        }
        if (data.job) updatedJob = data.job;
      }
    } catch {
      // Offline fallback
    }

    onUpdateJob(updatedJob);
  };

  const handleAcceptAndLock = async () => {
    const finalPrice = activeOffer.counterPriceUGX || activeOffer.offeredPriceUGX || job.clientBudgetUGX;

    const acceptedOffer: JobOffer = {
      ...activeOffer,
      status: 'accepted',
    };

    let updatedJob: Job = {
      ...job,
      status: 'escrow_pending',
      agreedPriceUGX: finalPrice,
      assignedTransporterId: activeOffer.transporterId,
      offers: job.offers.map(o => o.id === acceptedOffer.id ? acceptedOffer : o),
    };

    try {
      const resp = await fetch(`/api/negotiate/${encodeURIComponent(roomId)}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          viewerPhone: verifiedPhone,
          isAdmin,
          agreedPriceUGX: finalPrice,
          escrowFunded: false,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.job) updatedJob = data.job;
      }
    } catch {
      // Offline fallback
    }

    onUpdateJob(updatedJob);
    setShowMomoPrompt(true);
  };

  const handleConfirmMomoEscrow = async () => {
    const finalPrice = activeOffer.counterPriceUGX || activeOffer.offeredPriceUGX || job.clientBudgetUGX;
    setMomoSuccess(true);
    try {
      const resp = await fetch(`/api/negotiate/${encodeURIComponent(roomId)}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          viewerPhone: verifiedPhone,
          isAdmin,
          agreedPriceUGX: finalPrice,
          escrowFunded: true,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.job) onUpdateJob(data.job);
      }
    } catch {
      // Offline fallback
    }
    setTimeout(() => {
      setShowMomoPrompt(false);
      onOpenEscrow(job, finalPrice);
    }, 1500);
  };

  // -------------------------------------------------------------
  // ACCESS DENIED SCREEN IF UNAUTHORIZED (SECURITY RULE ENFORCED)
  // -------------------------------------------------------------
  if (!isAuthorized && verifiedPhone.length > 0) {
    return (
      <div className="max-w-lg mx-auto py-12 px-4 text-white text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 shadow-2xl">
          <ShieldAlert className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[11px] font-bold uppercase tracking-wider">
            Access Denied
          </span>
          <h2 className="text-2xl font-black text-white">
            Private Negotiation - Access Denied
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed max-w-sm mx-auto">
            This negotiation room is strictly private and secret to only 2 parties:
          </p>
          <div className="p-3 bg-slate-900 rounded-2xl border border-white/10 font-mono text-xs text-left space-y-1 max-w-xs mx-auto">
            <div>1. Client Phone: <span className="text-cyan-400 font-bold">{job.clientPhone}</span></div>
            <div>2. Provider Phone: <span className="text-amber-400 font-bold">{providerPhone}</span></div>
            <div>3. MAXIMUS Super Admin</div>
          </div>
          <p className="text-[11px] text-slate-400">
            Your current phone <strong className="text-white">{verifiedPhone}</strong> is not an authorized participant in this room. All bids remain completely blind.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => setShowOtpModal(true)}
            className="w-full sm:w-auto px-5 py-2.5 bg-[#C9A86A] text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-transform active:scale-95"
          >
            Switch / Verify Participant Phone
          </button>
          <button
            onClick={onBack}
            className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl"
          >
            Return to Directory
          </button>
        </div>

        {showOtpModal && (
          <WhatsAppOtpModal
            onSuccess={(ph) => {
              setVerifiedPhone(ph);
              localStorage.setItem('maximus_verified_phone', ph);
              setShowOtpModal(false);
            }}
            onClose={() => setShowOtpModal(false)}
          />
        )}
      </div>
    );
  }

  // If user hasn't identified their phone yet, prompt them to verify
  if (!isAuthorized && verifiedPhone.length === 0) {
    return (
      <div className="max-w-md mx-auto py-10 px-4 text-white text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-[#C9A86A]">
          <Lock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-black text-white">
            Encrypted Bilateral Negotiation Room
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Please enter your WhatsApp phone number to unlock this private channel.
          </p>
        </div>

        <button
          onClick={() => setShowOtpModal(true)}
          className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Verify via WhatsApp to Enter</span>
        </button>

        {showOtpModal && (
          <WhatsAppOtpModal
            initialPhone={job.clientPhone}
            onSuccess={(ph) => {
              setVerifiedPhone(ph);
              localStorage.setItem('maximus_verified_phone', ph);
              setShowOtpModal(false);
            }}
            onClose={() => setShowOtpModal(false)}
          />
        )}
      </div>
    );
  }

  // -------------------------------------------------------------
  // AUTHORIZED SECRET NEGOTIATION ROOM (WHATSAPP WEB STYLE)
  // -------------------------------------------------------------
  const isAgreed = job.status === 'escrow_pending' || job.status === 'booked' || job.status === 'in_transit' || job.status === 'delivered';
  const lockedAmount = activeOffer.counterPriceUGX || activeOffer.offeredPriceUGX || job.clientBudgetUGX;

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[85vh] bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl text-white">
      {/* Top Header */}
      <div className="p-3.5 sm:p-4 bg-gradient-to-r from-[#0B192C] via-slate-900 to-[#0B192C] border-b border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-white text-sm sm:text-base leading-tight">
                {activeOffer.transporterName}
              </span>
              <span className="text-[10px] text-amber-400 font-bold">★ {activeOffer.transporterRating}</span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
              <span>{job.title}</span>
              <span>·</span>
              <span className="text-[#C9A86A] font-mono font-bold">
                Target: {formatMoney(job.clientBudgetUGX, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Security Badge & Secret Link Share */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyRoomLink}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-[10px] font-bold flex items-center gap-1 transition-colors"
            title="Copy private room URL (only works for Client, Provider & Admin)"
          >
            <Share2 className="w-3 h-3" />
            <span>{copiedRoomLink ? 'Copied!' : 'Secret Link'}</span>
          </button>

          <div className="text-right">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
              <Lock className="w-3 h-3" />
              <span>End-to-End Secret</span>
            </span>
            <div className="text-[9px] text-slate-400 mt-0.5">
              You: <strong className="text-white capitalize">{effectiveRole}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Mandatory Confidentiality Banner */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-[11px] text-amber-200 flex items-center justify-between">
        <span className="line-clamp-1">
          🔒 <strong>Note:</strong> This negotiation is private between you two + MAXIMUS admin for security.
        </span>
        <span className="font-mono font-bold text-amber-400 shrink-0 ml-2">8% Escrow Fee</span>
      </div>

      {/* WhatsApp Web Style Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#081220]/70">
        {messages.map((m) => {
          const isMe = (effectiveRole === 'client' && m.senderRole === 'client') ||
                       (effectiveRole === 'transporter' && m.senderRole === 'transporter') ||
                       (effectiveRole === 'admin' && m.senderRole === 'admin');

          return (
            <div
              key={m.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <div className="text-[10px] text-slate-400 mb-0.5 px-1 font-medium">
                {m.senderName} · {m.timestamp}
              </div>
              <div
                className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-3 text-xs shadow-md ${
                  isMe 
                    ? 'bg-gradient-to-r from-amber-500 to-[#C9A86A] text-slate-950 font-medium rounded-tr-none' 
                    : m.senderRole === 'admin'
                    ? 'bg-purple-950/80 text-purple-200 border border-purple-500/40 rounded-tl-none'
                    : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-tl-none'
                }`}
              >
                <p className="leading-relaxed whitespace-pre-wrap">{m.message}</p>
                {m.proposedPriceUGX && (
                  <div className={`mt-2 pt-1.5 border-t flex items-center justify-between font-mono font-extrabold text-xs ${
                    isMe ? 'border-black/20 text-black' : 'border-white/10 text-amber-400'
                  }`}>
                    <span>Offered Price:</span>
                    <span>{formatMoney(m.proposedPriceUGX, currency)}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Action Area: Price Bar + MoMo Escrow Acceptance */}
      <div className="p-3.5 bg-slate-950 border-t border-slate-800 space-y-2.5">
        {isAgreed ? (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-300">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <span className="font-bold">Agreed Locked Price:</span>{' '}
                <span className="font-mono font-black text-sm text-white">
                  {formatMoney(lockedAmount, currency)}
                </span>
                <span className="block text-[11px] text-slate-400 mt-0.5">
                  Escrow holds funds safely until signed digital POD confirmation.
                </span>
              </div>
            </div>

            {effectiveRole === 'client' && (
              <button
                onClick={() => setShowMomoPrompt(true)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl shadow-lg transition-transform active:scale-95 whitespace-nowrap"
              >
                Pay via MTN MoMo (*165#)
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Price Offer & Accept Bar */}
            <div className="flex flex-wrap items-center gap-2 bg-slate-900 p-2 rounded-2xl border border-slate-800">
              <Coins className="w-4 h-4 text-amber-400 shrink-0 ml-1" />
              <span className="text-xs font-semibold text-slate-300 whitespace-nowrap">
                {effectiveRole === 'transporter' ? 'Your Bid (UGX):' : 'Counter Offer (UGX):'}
              </span>
              <input
                type="text"
                value={counterPriceInput}
                onChange={(e) => setCounterPriceInput(e.target.value)}
                placeholder="e.g. 4,200,000"
                className="flex-1 min-w-[130px] bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white font-mono font-bold focus:outline-none focus:border-amber-400"
              />

              {/* Accept & Pay to Escrow Button */}
              <button
                type="button"
                onClick={handleAcceptAndLock}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md transition-all active:scale-95 whitespace-nowrap"
                title="Accept price and proceed to escrow hold"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Accept &amp; Pay to Escrow</span>
              </button>
            </div>

            {/* Message Input & Send */}
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type negotiation terms, transit schedule, or counter-price..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="p-2.5 bg-[#C9A86A] hover:bg-[#d6b77c] text-slate-950 rounded-2xl font-bold transition-transform active:scale-95 shadow-md shrink-0"
                title="Send Counter Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MTN MoMo Escrow Payment Modal Prompt */}
      {/* ========================================================================= */}
      {showMomoPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
          <div className="bg-slate-900 border border-amber-500/40 rounded-3xl p-5 sm:p-6 max-w-sm w-full text-white space-y-4 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Coins className="w-7 h-7" />
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded">
                Official Escrow Gateway
              </span>
              <h3 className="text-lg font-black text-white mt-1">
                Pay to MAXIMUS Escrow
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Amount to Hold: <strong className="text-amber-400 font-mono text-base">{formatMoney(lockedAmount, currency)}</strong>
              </p>
            </div>

            {momoSuccess ? (
              <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl text-emerald-300 text-xs font-bold animate-pulse">
                ✓ Escrow deposit confirmed! Funds held safely in trust.
              </div>
            ) : (
              <div className="p-3 bg-black/60 rounded-2xl border border-white/10 text-xs text-slate-300 text-left font-mono space-y-1.5">
                <div>Merchant Till: <strong className="text-white">Equity Till 031801</strong></div>
                <div>MTN MoMo USSD: <strong className="text-amber-400 font-bold">*165*3*031801#</strong></div>
                <div>Airtel Money USSD: <strong className="text-red-400 font-bold">*185*9*031801#</strong></div>
                <div className="text-[10px] text-slate-400 pt-1 border-t border-white/10">
                  Transporter is dispatched only after escrow is locked.
                </div>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                disabled={momoSuccess}
                onClick={handleConfirmMomoEscrow}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg transition-transform active:scale-95"
              >
                {momoSuccess ? 'Processing Escrow Hold...' : 'Confirm MoMo Payment & Lock'}
              </button>

              <button
                onClick={() => setShowMomoPrompt(false)}
                className="w-full py-2 text-slate-400 hover:text-white text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
