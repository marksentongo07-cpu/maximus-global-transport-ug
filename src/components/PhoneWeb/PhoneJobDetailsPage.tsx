import React, { useState } from 'react';
import { Job, JobOffer, Currency, Language } from '../../types';
import { formatMoney } from '../../services/currency';
import { 
  Boxes, 
  MapPin, 
  Coins, 
  Truck, 
  Lock, 
  Share2, 
  ArrowLeft, 
  CheckCircle2, 
  MessageSquare, 
  Phone,
  ShieldCheck,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { WhatsAppOtpModal } from './WhatsAppOtpModal';

interface PhoneJobDetailsPageProps {
  job: Job;
  currency: Currency;
  language?: Language;
  isAdmin?: boolean;
  onStartNegotiation: (job: Job, providerId: string, providerName: string, providerPhone: string) => void;
  onUpdateJob: (job: Job) => void;
  onBack: () => void;
}

export const PhoneJobDetailsPage: React.FC<PhoneJobDetailsPageProps> = ({
  job,
  currency,
  language = 'en',
  isAdmin = false,
  onStartNegotiation,
  onUpdateJob,
  onBack,
}) => {
  const [providerName, setProviderName] = useState('Ronald Kato (Transporter)');
  const [providerPhone, setProviderPhone] = useState('+256 772 842 110');
  const [vehicleOffered, setVehicleOffered] = useState('Semi-Trailer 28T Container Flatbed');
  const [bidPriceUGX, setBidPriceUGX] = useState(String(job.clientBudgetUGX || 4500000));
  const [pitchNote, setPitchNote] = useState('Clean flatbed trailer available for immediate dispatch at Mombasa Port CFS.');
  const [isSubmittingBid, setIsSubmittingBid] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [verifiedPhone, setVerifiedPhone] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('maximus_verified_phone') || '';
    }
    return '';
  });

  const shareableUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://maximus.link'}/job/${job.id}`;

  const normalizeTail = (ph?: string) => {
    const d = (ph || '').replace(/[^0-9]/g, '');
    return d.length >= 9 ? d.slice(-9) : d;
  };
  const viewerTail = normalizeTail(verifiedPhone);
  const clientTail = normalizeTail(job.clientPhone);
  const isJobOwnerOrAdmin =
    isAdmin || (viewerTail.length >= 7 && clientTail.length >= 7 && viewerTail === clientTail);

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareableUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handlePlaceBlindBid = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingBid(true);

    const priceNum = parseInt(bidPriceUGX.replace(/[^0-9]/g, ''), 10) || job.clientBudgetUGX;
    const providerId = 'prov-' + Date.now();

    const newOffer: JobOffer = {
      id: `${job.id}-${providerId}`,
      jobId: job.id,
      transporterId: providerId,
      transporterName: providerName.trim() || 'Verified Transporter',
      transporterRating: 4.9,
      transporterPhone: providerPhone.trim(),
      vehicleOffered: vehicleOffered.trim(),
      offeredPriceUGX: priceNum,
      isNegotiable: true,
      status: 'pending',
      createdAt: 'Just now',
      messages: [
        {
          id: 'msg-bid-1',
          senderRole: 'transporter',
          senderName: providerName,
          message: pitchNote.trim() || `Submitted bid of ${formatMoney(priceNum, currency)} for ${vehicleOffered}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          proposedPriceUGX: priceNum,
          isConfidentialToPartiesAndAdmin: true,
        }
      ],
    };

    let updatedJob: Job = {
      ...job,
      status: 'negotiating',
      offers: [newOffer, ...job.offers],
    };

    try {
      const resp = await fetch(`/api/jobs/${encodeURIComponent(job.id)}/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOffer),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.job) updatedJob = data.job;
      }
    } catch {
      // Offline fallback
    }

    onUpdateJob(updatedJob);

    // Save phone in localStorage so negotiation room recognizes provider
    localStorage.setItem('maximus_verified_phone', providerPhone.trim());

    setIsSubmittingBid(false);
    onStartNegotiation(updatedJob, providerId, providerName, providerPhone);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 text-white">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="text-xs text-[#C9A86A] hover:underline font-bold flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyLink}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copied ? 'Copied!' : 'Copy Job Link'}</span>
          </button>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(`📦 Check out freight shipment on MAXIMUS: ${job.title}. Route: ${job.pickupLocation.name} to ${job.deliveryLocation.name}. Target: ${formatMoney(job.clientBudgetUGX, currency)}. Submit blind bid: ${shareableUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Share to WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Cargo Job Summary Card */}
      <div className="rounded-3xl bg-[#0E1E33] border border-white/10 p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Shipment #{job.id}
              </span>
              <span className="text-xs text-slate-400">Shipper: {job.clientName}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
              {job.title}
            </h1>
          </div>

          <div className="text-right shrink-0">
            <div className="text-lg sm:text-xl font-black text-[#C9A86A] font-mono">
              {formatMoney(job.clientBudgetUGX, currency)}
            </div>
            <span className="text-[10px] text-slate-400">Target Budget</span>
          </div>
        </div>

        {/* Route Strip */}
        <div className="p-3 bg-black/40 rounded-2xl border border-white/5 space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5 text-amber-300 font-bold">
              <MapPin className="w-3.5 h-3.5" />
              <span>Origin: {job.pickupLocation.name}</span>
            </span>
            <span className="text-slate-500">➔</span>
            <span className="flex items-center gap-1.5 text-emerald-300 font-bold">
              <MapPin className="w-3.5 h-3.5" />
              <span>Destination: {job.deliveryLocation.name}</span>
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-white/5">
            <span>Weight: <strong>{job.weightTons} Tonnes</strong></span>
            <span>Category: <strong>{job.category}</strong></span>
            <span>Est. Distance: <strong>~{job.estimatedDistanceKm || 1160} km</strong></span>
          </div>
        </div>

        {/* Security Rule Note */}
        <div className="p-3 bg-slate-900 rounded-2xl border border-white/10 text-xs text-slate-300 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed text-[11px]">
            <strong>Strict Blind Bidding:</strong> Providers submit secret bids directly to the client. You will not see competitors' rates. When you submit your offer, you enter a private negotiation room with the shipper.
          </p>
        </div>
      </div>

      {/* Client / Owner Private Bids Panel (Blind to other providers) */}
      <div className="rounded-3xl bg-[#0E1E33] border border-white/10 p-5 shadow-xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Client Bids Inbox ({job.offers.length})</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              {isJobOwnerOrAdmin
                ? 'Verified Shipper/Admin access: tap any carrier offer to enter the secret 2-party negotiation room.'
                : 'Blind bidding active: only the cargo owner or MAXIMUS Admin can unlock incoming carrier quotes.'}
            </p>
          </div>
          {!isJobOwnerOrAdmin && (
            <button
              type="button"
              onClick={() => setShowOtpModal(true)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>I am the Client (Verify Phone)</span>
            </button>
          )}
        </div>

        {isJobOwnerOrAdmin && job.offers.length > 0 && (
          <div className="space-y-2.5 pt-1">
            {job.offers.map((offer) => (
              <div
                key={offer.id}
                className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-xs">{offer.transporterName}</span>
                    <span className="text-[10px] text-amber-400 font-bold">★ {offer.transporterRating}</span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {offer.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {offer.vehicleOffered} · Bid:{' '}
                    <strong className="text-[#C9A86A] font-mono">
                      {formatMoney(offer.counterPriceUGX || offer.offeredPriceUGX, currency)}
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onStartNegotiation(
                      job,
                      offer.transporterId,
                      offer.transporterName,
                      offer.transporterPhone || ''
                    )
                  }
                  className="px-3.5 py-2 bg-[#C9A86A] hover:bg-[#d6b77c] text-slate-950 font-black text-xs rounded-xl flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Open Secret Room</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Blind Bidding Form for Providers */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0B192C] to-slate-900 border border-[#C9A86A]/40 p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#C9A86A]" />
          <h3 className="text-base font-bold text-white">
            Submit Blind Carrier Bid / Request Negotiation
          </h3>
        </div>

        <form onSubmit={handlePlaceBlindBid} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Your Full Name / Fleet Name *</label>
              <input
                type="text"
                required
                value={providerName}
                onChange={(e) => setProviderName(e.target.value)}
                placeholder="e.g. Ronald Kato / Spedag Partner"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Your WhatsApp Phone Number *</label>
              <input
                type="text"
                required
                value={providerPhone}
                onChange={(e) => setProviderPhone(e.target.value)}
                placeholder="+256 772 842 110"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Vehicle / Service Offered *</label>
              <input
                type="text"
                required
                value={vehicleOffered}
                onChange={(e) => setVehicleOffered(e.target.value)}
                placeholder="e.g. Semi-Trailer 28T Container Flatbed"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Your Bid Price (UGX) *</label>
              <input
                type="text"
                required
                value={bidPriceUGX}
                onChange={(e) => setBidPriceUGX(e.target.value)}
                placeholder="e.g. 4,300,000"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-mono font-bold text-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Pitch Note / Schedule Terms</label>
            <textarea
              rows={2}
              value={pitchNote}
              onChange={(e) => setPitchNote(e.target.value)}
              placeholder="e.g. Truck stationed at Mombasa Port CFS. Ready for loading tomorrow morning."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmittingBid}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 to-[#C9A86A] hover:from-amber-400 hover:to-[#d6b77c] text-slate-950 font-black text-sm rounded-xl shadow-xl transition-transform active:scale-98 flex items-center justify-center gap-2"
          >
            {isSubmittingBid ? (
              <span>Opening Secret Room...</span>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Submit Blind Bid &amp; Open Secret Negotiation Room</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>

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
};
