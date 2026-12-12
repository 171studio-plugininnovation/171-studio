import React, { useState, useEffect } from 'react';
import { Cookie, ShieldCheck, Sliders, X, Check } from 'lucide-react';
import { toast } from 'sonner';
import {
  getCookieConsent,
  saveCookieConsent,
} from '../utils/cookieConsent';

export const CookieConsentBanner: React.FC = () => {
  const [isBannerOpen, setIsBannerOpen] = useState(false);
  const [isPrefsModalOpen, setIsPrefsModalOpen] = useState(false);
  const [functional, setFunctional] = useState(true);
  const [analytics, setAnalytics] = useState(true);

  useEffect(() => {
    const existing = getCookieConsent();
    if (!existing) {
      setIsBannerOpen(true);
    } else {
      setFunctional(existing.functional);
      setAnalytics(existing.analytics);
    }

    const handleOpenSettings = () => {
      const current = getCookieConsent();
      if (current) {
        setFunctional(current.functional);
        setAnalytics(current.analytics);
      }
      setIsPrefsModalOpen(true);
    };

    window.addEventListener('171-open-cookie-settings', handleOpenSettings);
    return () => window.removeEventListener('171-open-cookie-settings', handleOpenSettings);
  }, []);

  const handleAcceptAll = () => {
    saveCookieConsent({ functional: true, analytics: true });
    setFunctional(true);
    setAnalytics(true);
    setIsBannerOpen(false);
    setIsPrefsModalOpen(false);
    toast.success('Preferenze cookie salvate (tutti accettati)');
  };

  const handleRejectOptional = () => {
    saveCookieConsent({ functional: false, analytics: false });
    setFunctional(false);
    setAnalytics(false);
    setIsBannerOpen(false);
    setIsPrefsModalOpen(false);
    toast.info('Salvati solo i cookie tecnici necessari');
  };

  const handleSaveCustom = () => {
    saveCookieConsent({ functional, analytics });
    setIsBannerOpen(false);
    setIsPrefsModalOpen(false);
    toast.success('Preferenze cookie aggiornate');
  };

  if (!isBannerOpen && !isPrefsModalOpen) return null;

  return (
    <>
      {/* Bottom Compact GDPR Banner */}
      {isBannerOpen && !isPrefsModalOpen && (
        <div
          role="dialog"
          aria-label="Informativa sui Cookie"
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-xl z-50 rounded-2xl bg-neutral-950/95 border border-amber-500/40 shadow-[0_12px_45px_rgba(0,0,0,0.9)] backdrop-blur-2xl p-4 sm:p-5 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
              <Cookie className="w-5 h-5" />
            </div>
            <div className="space-y-2.5 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading font-bold text-sm text-white">
                  Cookie & Privacy — 171 Studio
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  GDPR Ready
                </span>
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed font-light">
                Utilizziamo cookie tecnici indispensabili per autenticazione, prenotazioni e download dei plugin, oltre a cookie funzionali (player Spotify/YouTube) e statistiche anonime. Puoi accettare tutto, rifiutare i facoltativi o personalizzare le scelte.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-heading font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-amber-500/20"
                >
                  Accetta Tutti
                </button>
                <button
                  type="button"
                  onClick={handleRejectOptional}
                  className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 font-mono text-xs transition-all cursor-pointer"
                >
                  Solo Necessari
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrefsModalOpen(true)}
                  className="px-3 py-2 rounded-xl bg-transparent hover:bg-neutral-900 text-amber-400 hover:text-amber-300 font-mono text-xs flex items-center gap-1.5 transition-all cursor-pointer ml-auto"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Personalizza</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Preferences & Cookie Policy Modal */}
      {isPrefsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl bg-neutral-950 border border-amber-500/40 shadow-2xl p-6 space-y-5 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <h3 className="font-heading font-black text-lg text-white">
                  Preferenze Cookie & Privacy
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPrefsModalOpen(false)}
                className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
                aria-label="Chiudi preferenze cookie"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {/* Necessary */}
              <div className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 flex items-start justify-between gap-3">
                <div>
                  <div className="font-heading font-bold text-white flex items-center gap-2">
                    <span>Cookie Tecnici Necessari</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      Sempre Attivi
                    </span>
                  </div>
                  <p className="text-neutral-400 mt-1 leading-relaxed">
                    Indispensabili per il login Firebase, la gestione delle prenotazioni studio, i download dei plugin .ZIP e la sicurezza della sessione.
                  </p>
                </div>
                <div className="w-9 h-5 rounded-full bg-emerald-500/30 border border-emerald-500/50 flex items-center justify-end px-0.5 shrink-0 mt-1">
                  <div className="w-3.5 h-3.5 rounded-full bg-emerald-400" />
                </div>
              </div>

              {/* Functional */}
              <label className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-amber-500/40 flex items-start justify-between gap-3 cursor-pointer transition-colors">
                <div>
                  <span className="font-heading font-bold text-white block">
                    Cookie Funzionali & Media Esterni
                  </span>
                  <p className="text-neutral-400 mt-1 leading-relaxed">
                    Abilitano i player audio integrati (Spotify / YouTube) e ricordano le preferenze dell&apos;interfaccia studio.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={functional}
                  onChange={(e) => setFunctional(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-amber-500 cursor-pointer shrink-0"
                />
              </label>

              {/* Analytics */}
              <label className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-amber-500/40 flex items-start justify-between gap-3 cursor-pointer transition-colors">
                <div>
                  <span className="font-heading font-bold text-white block">
                    Cookie Analitici & Telemetria Studio
                  </span>
                  <p className="text-neutral-400 mt-1 leading-relaxed">
                    Misurano in forma aggregata e anonima le visite al sito e i download dei plugin per migliorare le prestazioni.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-amber-500 cursor-pointer shrink-0"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-neutral-800">
              <button
                type="button"
                onClick={handleRejectOptional}
                className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-700 font-mono text-xs cursor-pointer"
              >
                Rifiuta Facoltativi
              </button>
              <button
                type="button"
                onClick={handleSaveCustom}
                className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white border border-amber-500/40 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-amber-400" />
                <span>Salva Preferenze</span>
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-heading font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                Accetta Tutti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
