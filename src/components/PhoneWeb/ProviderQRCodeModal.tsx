import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ServiceProviderItem } from '../../data/serviceProvidersData';
import { X, QrCode, Phone, Mail, Share2, CheckCircle2, ShieldCheck, Download } from 'lucide-react';

interface ProviderQRCodeModalProps {
  provider: ServiceProviderItem;
  onClose: () => void;
}

export const ProviderQRCodeModal: React.FC<ProviderQRCodeModalProps> = ({ provider, onClose }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Link that someone scans on their phone
  const shareableUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://maximus.link'}/directory?provider=${provider.id}`;

  useEffect(() => {
    QRCode.toDataURL(shareableUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#0B192C',
        light: '#FFFFFF',
      },
    })
      .then(url => setQrDataUrl(url))
      .catch(err => console.error('QR code generation error:', err));
  }, [provider.id, shareableUrl]);

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareableUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm">
      <div className="relative w-full max-w-sm bg-slate-900 border border-[#C9A86A]/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-white">
        
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-[#0B192C] to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[#C9A86A]" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Digital Business Card QR
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col items-center text-center space-y-4">
          {/* Provider Badge */}
          <div className="space-y-1">
            <div className={`w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br ${provider.colorScheme || 'from-[#C9A86A] to-amber-700'} flex items-center justify-center text-white font-black text-lg shadow-lg border border-white/20`}>
              {provider.logoInitial}
            </div>
            <h3 className="text-base font-extrabold text-white mt-2 leading-tight">
              {provider.name}
            </h3>
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
              <ShieldCheck className="w-3 h-3" />
              <span>Verified Partner · {provider.categoryLabel}</span>
            </div>
          </div>

          {/* QR Code Container */}
          <div className="p-3 bg-white rounded-2xl shadow-xl border-4 border-[#C9A86A]/30">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt={`QR Code for ${provider.name}`} className="w-52 h-52 object-contain" />
            ) : (
              <div className="w-52 h-52 flex items-center justify-center text-slate-500 text-xs">
                Generating QR...
              </div>
            )}
          </div>

          <p className="text-[11px] text-slate-300 max-w-xs leading-relaxed">
            Scan with any phone camera to instantly open {provider.name}'s verified profile and initiate secret bilateral negotiations on <strong>maximus.link</strong>.
          </p>

          {/* Actions */}
          <div className="w-full pt-1 space-y-2">
            <button
              onClick={handleCopyLink}
              className="w-full py-2.5 px-4 bg-[#C9A86A] hover:bg-[#d6b77c] text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-slate-950" />
                  <span>Link Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-slate-950" />
                  <span>Copy Direct Secret Link</span>
                </>
              )}
            </button>

            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Check out verified provider ${provider.name} on MAXIMUS Global Transport Link: ${shareableUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-4 bg-emerald-700/40 hover:bg-emerald-700/60 text-emerald-200 border border-emerald-500/40 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Share to WhatsApp</span>
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};
