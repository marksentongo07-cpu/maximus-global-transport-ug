import React, { useState } from 'react';
import { Job, Currency, Language } from '../../types';
import { formatMoney } from '../../services/currency';
import { 
  Boxes, 
  MapPin, 
  Phone, 
  Coins, 
  ArrowRight, 
  CheckCircle2, 
  Share2, 
  ExternalLink, 
  Copy, 
  ShieldCheck, 
  Sparkles,
  Lock,
  MessageSquare
} from 'lucide-react';

interface PhonePostJobPageProps {
  currency: Currency;
  language?: Language;
  onJobCreated: (newJob: Job) => void;
  onOpenJobLink: (jobId: string) => void;
  onBackToHome: () => void;
}

export const PhonePostJobPage: React.FC<PhonePostJobPageProps> = ({
  currency,
  language = 'en',
  onJobCreated,
  onOpenJobLink,
  onBackToHome,
}) => {
  const [cargoType, setCargoType] = useState('Containers (20ft/40ft)');
  const [title, setTitle] = useState('20ft Import Container from Mombasa Port to Kampala');
  const [weightTons, setWeightTons] = useState(25);
  const [pickup, setPickup] = useState('Mombasa Port, Kenya');
  const [drop, setDrop] = useState('Kampala ICD, Namanve, Uganda');
  const [budgetUGX, setBudgetUGX] = useState('4500000');
  const [whatsappNumber, setWhatsappNumber] = useState('+256 701 982345');
  const [clientName, setClientName] = useState('East Africa Importer');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Success state with created private link
  const [createdJob, setCreatedJob] = useState<Job | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newJobId = `job-corridor-${randomSuffix}`;
    const budgetNum = parseInt(budgetUGX.replace(/[^0-9]/g, ''), 10) || 4500000;

    const newJob: Job = {
      id: newJobId,
      title: title.trim() || `${cargoType} - ${pickup} to ${drop}`,
      clientId: 'client-' + Date.now(),
      clientName: clientName.trim() || 'Cargo Owner',
      clientPhone: whatsappNumber.trim(),
      cargoDescription: `${weightTons}T ${cargoType}. Origin: ${pickup}. Delivery: ${drop}. WhatsApp: ${whatsappNumber}`,
      weightTons: Number(weightTons) || 20,
      category: cargoType.includes('Container') ? 'Manufactured Goods' : 'General Freight',
      pickupLocation: {
        name: pickup,
        address: pickup,
        lat: pickup.toLowerCase().includes('mombasa') ? -4.0435 : 0.3476,
        lng: pickup.toLowerCase().includes('mombasa') ? 39.6682 : 32.5825,
      },
      deliveryLocation: {
        name: drop,
        address: drop,
        lat: 0.3476,
        lng: 32.5825,
      },
      estimatedDistanceKm: 1160,
      marketPriceEstimateUGX: budgetNum,
      adminFeeUGX: Math.round(budgetNum * 0.08),
      clientBudgetUGX: budgetNum,
      isNegotiable: true,
      desiredVehicleType: cargoType.includes('20ft') ? 'semi_trailer_20ft' : 'semi_trailer_40ft',
      status: 'open',
      pickupDate: 'Immediate',
      escrowStatus: 'none',
      createdAt: 'Just now',
      offers: [],
    };

    if (typeof window !== 'undefined' && whatsappNumber.trim()) {
      localStorage.setItem('maximus_verified_phone', whatsappNumber.trim());
    }

    let persistedJob = newJob;
    try {
      const resp = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newJob),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.job) persistedJob = data.job;
      }
    } catch {
      // Offline fallback keeps local job active
    }

    setIsSubmitting(false);
    setCreatedJob(persistedJob);
    onJobCreated(persistedJob);
  };

  const jobLink = createdJob 
    ? `${typeof window !== 'undefined' ? window.location.origin : 'https://maximus.link'}/job/${createdJob.id}`
    : '';

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(jobLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={onBackToHome}
            className="text-xs text-[#C9A86A] hover:underline mb-1 font-bold flex items-center gap-1"
          >
            ← Back to Home
          </button>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Post Cargo / Need Transport
          </h2>
          <p className="text-xs text-slate-400">
            No login friction. Post your shipment in 60 seconds and receive blind carrier bids.
          </p>
        </div>
      </div>

      {/* Success Card with Private Link & 1-Click WhatsApp Share */}
      {createdJob ? (
        <div className="rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-[#0B192C] border border-emerald-500/50 p-6 shadow-2xl space-y-4 text-white animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                Job Posted Successfully
              </span>
              <h3 className="text-lg font-black text-white mt-1">
                Private Bidding Link Generated!
              </h3>
            </div>
          </div>

          <div className="p-3.5 bg-black/60 rounded-2xl border border-white/10 space-y-2">
            <div className="text-[11px] text-slate-400 uppercase font-mono font-bold flex items-center justify-between">
              <span>Your Private Job URL:</span>
              <span className="text-emerald-400">Share with Drivers &amp; Agents</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={jobLink}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-amber-300 font-mono select-all"
              />
              <button
                onClick={handleCopyLink}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold shrink-0 transition-colors"
                title="Copy Link"
              >
                {copied ? 'Copied!' : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Only verified carriers and clearing agents with this link can submit private blind bids. Competing drivers cannot see each other's offers.
          </p>

          {/* WhatsApp Share CTA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`📦 New Freight Job on MAXIMUS: ${createdJob.title}. Weight: ${createdJob.weightTons}T. Route: ${createdJob.pickupLocation.name} to ${createdJob.deliveryLocation.name}. Budget: ${formatMoney(createdJob.clientBudgetUGX, currency)}. Submit your blind bid directly via secret link: ${jobLink}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 text-center"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Share to WhatsApp Group</span>
            </a>

            <button
              onClick={() => onOpenJobLink(createdJob.id)}
              className="py-3 px-4 bg-[#C9A86A] hover:bg-[#d6b77c] text-slate-950 font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 text-center"
            >
              <span>Open Job &amp; View Bids</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* The Simple Form */
        <form onSubmit={handleSubmit} className="rounded-3xl bg-[#0E1E33] border border-white/10 p-5 sm:p-6 shadow-2xl space-y-4 text-white">
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Frictionless:</strong> No password or credit card needed to post. Verified transporters and customs forwarders will bid directly.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Cargo Type *
              </label>
              <select
                value={cargoType}
                onChange={(e) => {
                  setCargoType(e.target.value);
                  if (e.target.value.includes('Container')) {
                    setTitle(`20ft/40ft Maritime Container from ${pickup} to ${drop}`);
                  }
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C9A86A]"
              >
                <option value="Containers (20ft/40ft)">Containers (20ft/40ft Maritime CFS)</option>
                <option value="Agricultural Products">Agricultural Produce (Coffee, Maize, Tea)</option>
                <option value="Building Materials">Building Materials (Steel Rebar, Cement)</option>
                <option value="Machinery & Heavy Load">Heavy Machinery &amp; Excavators</option>
                <option value="Cold Chain & Perishables">Cold Chain / Refrigerated Meat &amp; Dairy</option>
                <option value="General Freight">General Commercial Merchandise</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Weight (Tons) *
              </label>
              <input
                type="number"
                min={1}
                max={60}
                required
                value={weightTons}
                onChange={(e) => setWeightTons(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Job Summary Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 20ft Import Container from Mombasa Port to Kampala"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C9A86A]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>Pickup Location *</span>
              </label>
              <input
                type="text"
                required
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder="e.g. Mombasa Port CFS / Nakawa Yard"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                <span>Drop Location *</span>
              </label>
              <input
                type="text"
                required
                value={drop}
                onChange={(e) => setDrop(e.target.value)}
                placeholder="e.g. Kampala ICD / Namanve Industrial Park"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span>Your Target Budget (UGX) *</span>
              </label>
              <input
                type="text"
                required
                value={budgetUGX}
                onChange={(e) => setBudgetUGX(e.target.value)}
                placeholder="e.g. 4,500,000"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono font-bold focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>Your WhatsApp Phone Number *</span>
              </label>
              <input
                type="text"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+256 701 982345"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Your Company / Shipper Name
            </label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. Uganda Grain Exporters Ltd"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C9A86A]"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-5 bg-gradient-to-r from-amber-500 to-[#C9A86A] hover:from-amber-400 hover:to-[#d6b77c] text-slate-950 font-black text-sm rounded-2xl shadow-xl transition-transform active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span>Generating Private Link...</span>
              ) : (
                <>
                  <span>Post Job &amp; Create Private Link</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
