import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Share, PlusSquare } from 'lucide-react';

export const PwaInstallBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosInstructions, setShowIosInstructions] = useState(false);

  useEffect(() => {
    // Check if running in standalone mode (already installed)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    if (isStandalone) {
      return;
    }

    // Detect iOS Safari
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIos(isIosDevice);

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // If on iOS or mobile device and not dismissed, show prompt after a short delay
    const dismissed = localStorage.getItem('maximus_pwa_dismissed');
    if (!dismissed && isIosDevice) {
      const timer = setTimeout(() => setShowBanner(true), 2500);
      return () => clearTimeout(timer);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowBanner(false);
      }
      setDeferredPrompt(null);
    } else if (isIos) {
      setShowIosInstructions(true);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('maximus_pwa_dismissed', 'true');
  };

  if (!showBanner) return null;

  return (
    <>
      <div className="fixed bottom-0 inset-x-0 z-40 p-3 sm:p-4 bg-slate-950/95 border-t border-[#C9A86A]/40 backdrop-blur-md shadow-2xl animate-slide-up">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B192C] to-slate-900 border border-[#C9A86A]/50 flex items-center justify-center text-[#C9A86A] font-black shrink-0 shadow">
              <Smartphone className="w-5 h-5 text-[#C9A86A]" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white leading-tight">
                Install MAXIMUS to Home Screen
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Fast 1-tap website link on your smartphone, no app store download required.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleInstallClick}
              className="px-3.5 py-1.5 bg-[#C9A86A] hover:bg-[#d6b77c] text-slate-950 font-black text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-slate-950" />
              <span>Add</span>
            </button>
            <button
              onClick={handleDismiss}
              className="p-1 text-slate-400 hover:text-white rounded-lg"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* iOS Instructions Modal */}
      {showIosInstructions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-sm w-full text-white space-y-4 text-center">
            <h3 className="text-base font-bold text-[#C9A86A]">
              Add to iPhone Home Screen
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              In Safari, tap the <strong>Share</strong> button <Share className="inline w-3.5 h-3.5 mx-1 text-sky-400" /> at the bottom of your screen, then scroll down and tap <strong>"Add to Home Screen"</strong> <PlusSquare className="inline w-3.5 h-3.5 mx-1 text-emerald-400" />.
            </p>
            <button
              onClick={() => setShowIosInstructions(false)}
              className="w-full py-2 bg-[#C9A86A] text-slate-950 font-bold rounded-xl text-xs"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
