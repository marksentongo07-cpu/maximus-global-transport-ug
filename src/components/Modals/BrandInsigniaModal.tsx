import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Download,
  Copy,
  Check,
  ShieldCheck,
  Gem,
  Layers,
  Eye,
  Crown,
} from 'lucide-react';

interface BrandInsigniaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BrandInsigniaModal: React.FC<BrandInsigniaModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [previewBg, setPreviewBg] = useState<'obsidian' | 'navy' | 'light' | 'emerald'>('obsidian');
  const [activeTab, setActiveTab] = useState<'crest' | 'vector' | 'reference'>('crest');

  if (!isOpen) return null;

  const handleCopySvg = async () => {
    try {
      const response = await fetch('/logo.svg');
      const svgText = await response.text();
      await navigator.clipboard.writeText(svgText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = (href: string, filename: string) => {
    const link = document.createElement('a');
    link.href = href;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const bgStyles = {
    obsidian: 'bg-[#030712] border-white/10 text-white',
    navy: 'bg-[#0A192F] border-blue-900/40 text-white',
    light: 'bg-[#F8FAFC] border-slate-300 text-slate-900 shadow-inner',
    emerald: 'bg-[#052219] border-emerald-900/50 text-white',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-gradient-to-b from-[#0F172A] via-[#090D16] to-[#03060B] border border-[#C9A86A]/40 rounded-3xl shadow-2xl shadow-black/90 overflow-hidden text-slate-200 my-8">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#9E7835] via-[#FFEAA8] to-[#9E7835]" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Crown className="w-5 h-5 text-[#F3DE9C]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">
                MAXIMUS Imperial Crest
              </h2>
              <p className="text-xs text-amber-200/70">
                24K Champagne Gold · Brushed Chrome · Smoked Sapphire Glass
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left Showcase */}
            <div className="lg:col-span-7 flex flex-col items-center">
              <div className="flex items-center gap-1.5 p-1 bg-black/50 border border-white/10 rounded-xl mb-4 w-full max-w-md justify-center">
                <button
                  onClick={() => setActiveTab('crest')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'crest'
                      ? 'bg-gradient-to-r from-[#C9A86A] to-[#9E7835] text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  3D Gold Crest
                </button>
                <button
                  onClick={() => setActiveTab('vector')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'vector'
                      ? 'bg-gradient-to-r from-[#C9A86A] to-[#9E7835] text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Vector SVG
                </button>
                <button
                  onClick={() => setActiveTab('reference')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'reference'
                      ? 'bg-gradient-to-r from-[#C9A86A] to-[#9E7835] text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Original Sketch
                </button>
              </div>

              <div
                className={`w-full aspect-square max-w-[340px] sm:max-w-[360px] rounded-3xl border flex items-center justify-center relative p-5 transition-all duration-300 shadow-2xl overflow-hidden ${bgStyles[previewBg]}`}
              >
                {activeTab === 'crest' && (
                  <img
                    src="/assets/maximus-imperial-emblem.jpg"
                    alt="MAXIMUS Imperial Gold Heavy-Truck Crest"
                    className="w-full h-full object-cover rounded-2xl shadow-xl border border-[#C9A86A]/35"
                  />
                )}

                {activeTab === 'vector' && (
                  <div className="flex flex-col items-center justify-center text-center">
                    <img
                      src="/logo.svg"
                      alt="MAXIMUS Scalable Vector Emblem"
                      className="w-56 h-56 drop-shadow-[0_15px_30px_rgba(0,0,0,0.65)]"
                    />
                  </div>
                )}

                {activeTab === 'reference' && (
                  <div className="w-full h-full bg-white rounded-2xl flex items-center justify-center p-4">
                    <img
                      src="/assets/aistudio/image_911f9360.png"
                      alt="Original truck reference silhouette"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Backing Switcher */}
              <div className="flex items-center gap-2 mt-3.5">
                <span className="text-[11px] text-slate-400 uppercase font-mono tracking-wider mr-1">
                  Backing:
                </span>
                {(['obsidian', 'navy', 'light', 'emerald'] as const).map((bg) => (
                  <button
                    key={bg}
                    onClick={() => setPreviewBg(bg)}
                    className={`w-5 h-5 rounded-full border transition-all cursor-pointer ${
                      previewBg === bg ? 'ring-2 ring-[#C9A86A] scale-110' : 'opacity-60 hover:opacity-100'
                    } ${
                      bg === 'obsidian'
                        ? 'bg-[#030712] border-slate-700'
                        : bg === 'navy'
                          ? 'bg-[#0A192F] border-blue-700'
                          : bg === 'light'
                            ? 'bg-[#F8FAFC] border-slate-400'
                            : 'bg-[#052219] border-emerald-700'
                    }`}
                    title={`Switch to ${bg}`}
                  />
                ))}
              </div>
            </div>

            {/* Right Info & Export Controls */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Gem className="w-4 h-4 text-amber-400" />
                  Luxury Emblem Refinements
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                  <li>
                    <strong className="text-white">Preserved Silhouette:</strong> Built directly from your front-facing heavy-haulage truck, twin stacks, and stylized overhead S-link crest.
                  </li>
                  <li>
                    <strong className="text-white">Sculpted 24K Bullion Finish:</strong> Distressed ink noise replaced by brushed champagne gold, chamfered chrome stacks, and satin obsidian recesses.
                  </li>
                  <li>
                    <strong className="text-white">Shield & Optical Glass:</strong> Framed inside a dual-tone armored bezel with smoked sapphire windshield glazing and warm crystal headlights.
                  </li>
                  <li>
                    <strong className="text-white">Fast Everywhere:</strong> Deployed simultaneously to the header, favicon, PWA home-screen icons, invoices, and social link previews.
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <button
                  onClick={() => handleDownload('/pwa-512x512.png', 'maximus-imperial-crest-512.png')}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AC5B] via-[#FFE28A] to-[#B38734] text-slate-950 font-bold text-xs hover:brightness-110 transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-900/30 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download High-Res PNG (512px)
                </button>
                <div className="flex gap-2.5">
                  <button
                    onClick={() => handleDownload('/logo.svg', 'maximus-imperial-crest.svg')}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs border border-white/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-300" />
                    SVG File
                  </button>
                  <button
                    onClick={handleCopySvg}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs border border-white/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-amber-300" />
                        Copy SVG
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/15 flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
                <p className="text-[11px] text-amber-100/80 leading-relaxed">
                  Compact 12 KB WebP used in the live navbar for instant loading on 2G/3G mobile networks.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 bg-black/60 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono text-[11px] text-amber-300/80">
            © 2026 MAXIMUS GLOBAL TRANSPORT LINK
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BrandInsigniaModal;
