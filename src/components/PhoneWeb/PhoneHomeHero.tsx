import React from 'react';
import { Truck, ShieldCheck, ArrowRight, Boxes, CheckCircle2, Coins, Phone, Globe, Lock, Share2, Sparkles, MapPin } from 'lucide-react';
import { Currency, Language, Job, Transporter, EscrowTransaction } from '../../types';
import { formatMoney } from '../../services/currency';

interface PhoneHomeHeroProps {
  currency: Currency;
  language?: Language;
  trucksCount: number;
  jobsDoneCount: number;
  escrowSecuredUGX: number;
  onNeedTransport: () => void;
  onOfferServices: () => void;
  onBrowseDirectory: () => void;
  onOpenGpsRadar: () => void;
  onOpenOpsHub?: () => void;
}

export const PhoneHomeHero: React.FC<PhoneHomeHeroProps> = ({
  currency,
  language = 'en',
  trucksCount,
  jobsDoneCount,
  escrowSecuredUGX,
  onNeedTransport,
  onOfferServices,
  onBrowseDirectory,
  onOpenGpsRadar,
  onOpenOpsHub,
}) => {
  const [copiedAppLink, setCopiedAppLink] = React.useState(false);
  const liveOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://maximus.link';
  const liveHost = typeof window !== 'undefined' ? window.location.host : 'maximus.link';

  const handleCopyAppLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(liveOrigin);
      setCopiedAppLink(true);
      setTimeout(() => setCopiedAppLink(false), 2500);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B192C] via-[#0E2744] to-[#0A1628] border border-[#C9A86A]/40 p-5 sm:p-8 shadow-2xl text-white">
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#C9A86A]/10 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />

        <div className="relative z-10 space-y-4">
          {/* Top Corridor Pill & Live Share Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A86A]/20 text-[#e6cb96] border border-[#C9A86A]/40 text-[11px] font-bold tracking-wide uppercase">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C9A86A]" />
                {liveHost} · Live Web Portal
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                No Download Needed
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyAppLink}
                className="px-3 py-1 rounded-full bg-slate-900/90 hover:bg-slate-800 text-amber-300 border border-amber-500/30 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Share2 className="w-3 h-3" />
                <span>{copiedAppLink ? 'Link Copied!' : 'Copy Link'}</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`🚚 Open MAXIMUS Global Transport Link (No download needed): ${liveOrigin}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
              >
                <Phone className="w-3 h-3" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Title & Subtitle Requested by User */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              MAXIMUS Global Transport Link Ltd - FinTech + Logistics
            </h1>
            <p className="text-sm sm:text-base text-amber-200/90 font-medium">
              Mombasa to Kampala Corridor | Escrow via MTN MoMo
            </p>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            Directly connect shippers, container haulage trucks, clearing agents, and warehouses. Secret 2-party negotiations, blind bidding, and guaranteed escrow protection via MTN MoMo and Equity Till 031801.
          </p>

          {/* 2 Big Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <button
              onClick={onNeedTransport}
              className="w-full py-4 px-5 bg-gradient-to-r from-amber-500 to-[#C9A86A] hover:from-amber-400 hover:to-[#d6b77c] text-slate-950 font-black text-sm rounded-2xl shadow-xl shadow-amber-900/30 transition-all active:scale-[0.98] flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-950/20 flex items-center justify-center">
                  <Boxes className="w-5 h-5 text-slate-950" />
                </div>
                <div className="text-left">
                  <div className="text-xs uppercase tracking-wider text-slate-900 font-extrabold">I Am A Shipper</div>
                  <div className="text-base font-black">I Need Transport</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-slate-950 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={onOfferServices}
              className="w-full py-4 px-5 bg-slate-900/90 hover:bg-slate-850 text-white border border-[#C9A86A]/50 font-black text-sm rounded-2xl shadow-xl transition-all active:scale-[0.98] flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#C9A86A]/20 flex items-center justify-center">
                  <Truck className="w-5 h-5 text-[#C9A86A]" />
                </div>
                <div className="text-left">
                  <div className="text-xs uppercase tracking-wider text-[#C9A86A] font-extrabold">Driver / Agent</div>
                  <div className="text-base font-black">I Offer Services</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Stats Bar (Trucks, Jobs Done, Escrow Secured) */}
          <div className="pt-3">
            <div className="grid grid-cols-3 gap-2.5 p-3 rounded-2xl bg-black/40 border border-white/10 font-mono text-center">
              <div className="space-y-0.5">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Trucks Available</div>
                <div className="text-lg sm:text-xl font-black text-[#C9A86A]">
                  {trucksCount}
                </div>
              </div>

              <div className="space-y-0.5 border-x border-white/10">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Jobs Done</div>
                <div className="text-lg sm:text-xl font-black text-emerald-400">
                  {jobsDoneCount}
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Escrow Secured</div>
                <div className="text-sm sm:text-base font-black text-cyan-300 truncate px-1">
                  {formatMoney(escrowSecuredUGX, currency)}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Corridor Quick Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-2xl bg-slate-900 border border-white/10 flex items-center gap-2.5">
          <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <div className="font-bold text-white">Mombasa ➔ Malaba</div>
            <div className="text-[10px] text-slate-400">Container Transit Corridor</div>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900 border border-white/10 flex items-center gap-2.5">
          <Coins className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <div className="font-bold text-white">MTN MoMo Escrow</div>
            <div className="text-[10px] text-slate-400">*165*3*031801# Till</div>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900 border border-white/10 flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-sky-400 shrink-0" />
          <div>
            <div className="font-bold text-white">Blind Bilateral Chat</div>
            <div className="text-[10px] text-slate-400">2-Party Secret Room</div>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900 border border-white/10 flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
          <div>
            <div className="font-bold text-white">Admin Arbitrator</div>
            <div className="text-[10px] text-slate-400">POD Auto Release</div>
          </div>
        </div>
      </div>

      {onOpenOpsHub && (
        <button
          type="button"
          onClick={onOpenOpsHub}
          className="w-full p-3.5 rounded-2xl bg-[#0E1E33] hover:bg-[#132944] border border-[#C9A86A]/35 flex flex-wrap items-center justify-between gap-2 text-left transition-all cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#C9A86A]/15 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#C9A86A]" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-white">Freight Ops Hub — Rates, Charge Calculators & Document AI</div>
              <div className="text-[10px] text-slate-400">Parse BL / AWB / AP Invoices, triage WhatsApp/Email threads, track transit legs & audit logs</div>
            </div>
          </div>
          <span className="text-xs font-bold text-[#C9A86A] flex items-center gap-1">
            Open Hub <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      )}
    </div>
  );
};
