import React from 'react';
import { Mail, MapPin, ArrowUpRight, Eye, Cookie } from 'lucide-react';
import { PageId } from '../types';
import { useStudio } from '../context/StudioContext';
import { getAssetUrl } from '../utils/assetPath';
import { openCookieSettingsModal } from '../utils/cookieConsent';

interface FooterProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { siteContent, visitorCount, liveOnlineCount } = useStudio();
  const spotifyPlaylistUrl = `https://open.spotify.com/playlist/${siteContent.spotifyPlaylistId || '2nLiKk1RIeFhbMabi9iQ34'}`;

  return (
    <footer className="relative z-10 w-full border-t border-white/[0.12] bg-[#0A0A0A] mt-auto overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Col 1: Studio Brand & Coordinates */}
          <div className="md:col-span-5 flex flex-col items-start gap-4">
            <div className="flex items-center gap-3">
              <div className="h-9 rounded-sm bg-[#121212] border border-white/[0.12] px-2 py-1 flex items-center justify-center shrink-0">
                <img
                  src={getAssetUrl('/assets/171-logo-original-light.png')}
                  alt="171 Studio"
                  className="h-full w-auto object-contain"
                />
              </div>
              <div>
                <span className="font-heading font-bold text-base tracking-[0.14em] uppercase text-[#EDEDEB]">
                  171 STUDIO
                </span>
                <p className="text-[10px] font-mono tracking-[0.14em] text-neutral-400 uppercase">
                  Control Room · Messina
                </p>
              </div>
            </div>

            <div className="w-full max-w-sm border-l-2 border-[#FF4D00] pl-3 py-0.5">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#EDEDEB] uppercase">
                38.1938° N, 15.5540° E · VIA GIUSEPPE LA FARINA 171, 98123 MESSINA
              </p>
              {siteContent.contactAddress && (
                <p className="font-mono text-[10px] text-neutral-400 mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-[#FF4D00] shrink-0" />
                  <span>{siteContent.contactAddress}</span>
                </p>
              )}
            </div>
            
            <p className="text-xs text-neutral-400 font-light max-w-sm leading-relaxed">
              Studio di registrazione professionale a Messina, acustica di precisione e progettazione DSP 171PluginInnovation.
            </p>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="md:col-span-3 flex flex-col gap-2">
            <span className="text-[10px] font-mono font-bold tracking-[0.14em] uppercase text-neutral-500 mb-1">
              [01] Navigazione
            </span>
            <div className="flex flex-col gap-2 text-xs font-mono text-neutral-300">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="text-left hover:text-[#FF4D00] switch-transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00] rounded-sm cursor-pointer"
              >
                Frontpage
              </button>
              <button
                type="button"
                onClick={() => onNavigate('chi-siamo')}
                className="text-left hover:text-[#FF4D00] switch-transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00] rounded-sm cursor-pointer"
              >
                Studio &amp; Gear
              </button>
              <button
                type="button"
                onClick={() => onNavigate('prenota-sessione')}
                className="text-left hover:text-[#FF4D00] switch-transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00] rounded-sm cursor-pointer"
              >
                Prenota Sessione
              </button>
              <button
                type="button"
                onClick={() => onNavigate('plugin-innovation')}
                className="text-left hover:text-[#FF4D00] switch-transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00] rounded-sm cursor-pointer"
              >
                171PluginInnovation
              </button>
              <button
                type="button"
                onClick={() => onNavigate('strumenti-online')}
                className="text-left hover:text-[#FF4D00] switch-transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00] rounded-sm cursor-pointer"
              >
                Key &amp; BPM Finder
              </button>
              <button
                type="button"
                onClick={() => onNavigate('il-mio-account')}
                className="text-left text-[#EDEDEB] hover:text-[#FF4D00] switch-transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00] rounded-sm font-semibold cursor-pointer"
              >
                Il Mio Account
              </button>
            </div>
          </div>

          {/* Col 3: Direct Studio Contact & Social */}
          <div className="md:col-span-4 flex flex-col gap-3">
            <span className="text-[10px] font-mono font-bold tracking-[0.14em] uppercase text-neutral-500 mb-1">
              [02] Contatti &amp; Credits
            </span>

            <a
              href={`mailto:${siteContent.contactEmail}`}
              className="flex items-center gap-2 text-xs text-neutral-300 hover:text-[#FF4D00] switch-transition group"
            >
              <Mail className="w-3.5 h-3.5 text-[#FF4D00] shrink-0" />
              <span className="font-mono">{siteContent.contactEmail}</span>
              <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 switch-transition" />
            </a>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href="https://www.instagram.com/171studiomessina/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#121212] border border-white/[0.12] hover:border-[#FF4D00] text-[11px] font-mono uppercase tracking-wider text-neutral-200 hover:text-[#FF4D00] switch-transition"
              >
                <span>Instagram</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
              <a
                href={spotifyPlaylistUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#121212] border border-white/[0.12] hover:border-[#FF4D00] text-[11px] font-mono uppercase tracking-wider text-neutral-200 hover:text-[#FF4D00] switch-transition"
              >
                <span>Spotify Credits</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-400 mt-1">
              <span className="w-2 h-2 rounded-full bg-[#E52521] motion-safe:animate-pulse shrink-0" />
              <span>Control Room attiva · Prenotazioni aperte</span>
            </div>
          </div>

        </div>

        {/* Bottom telemetry & legal row */}
        <div className="mt-10 pt-5 border-t border-white/[0.12] flex flex-col lg:flex-row items-center justify-between gap-4 text-[11px] font-mono text-neutral-400">
          <div className="flex flex-wrap items-center gap-2 text-center lg:text-left">
            <p>© {new Date().getFullYear()} 171 Studio. Tutti i diritti riservati.</p>
            {siteContent.fiscalVatNumber && (
              <>
                <span className="text-neutral-600">·</span>
                <span>P.IVA {siteContent.fiscalVatNumber}</span>
              </>
            )}
          </div>

          {/* Real-time Studio Telemetry Counter */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-sm bg-[#111111] border border-white/[0.12] text-neutral-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse shrink-0" />
            <Eye className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold">{liveOnlineCount} Online</span>
            <span className="text-neutral-600 text-[10px]">·</span>
            <span className="text-[10px] uppercase tracking-wider text-neutral-400">Visite:</span>
            <span className="text-xs font-bold font-mono text-[#EDEDEB] tracking-wide">
              {visitorCount.toLocaleString('it-IT')}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={openCookieSettingsModal}
              className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-[#FF4D00] switch-transition cursor-pointer underline-offset-4 hover:underline"
            >
              <Cookie className="w-3.5 h-3.5 text-[#FF4D00]" />
              <span>Gestisci Cookie</span>
            </button>
            <span className="text-neutral-600">·</span>
            <button
              type="button"
              onClick={() => onNavigate('privacy-termini')}
              className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-[#FF4D00] switch-transition cursor-pointer underline-offset-4 hover:underline"
            >
              <span>Privacy &amp; Termini</span>
            </button>
            <span className="text-neutral-600">·</span>
            <span className="text-neutral-500">171PluginInnovation</span>
          </div>
        </div>

        {/* Oversized Typographic "171" Watermark */}
        <div className="mt-6 pt-4 border-t border-white/[0.06] flex items-end justify-between select-none pointer-events-none" aria-hidden="true">
          <span className="font-heading font-bold text-[clamp(4.5rem,17vw,12rem)] leading-[0.8] tracking-[-0.06em] text-white/[0.045]">
            171
          </span>
          <span className="hidden sm:inline-block font-mono text-[10px] tracking-[0.2em] uppercase text-neutral-600 pb-2">
            ANALOG / DSP CONTROL ROOM · MESSINA
          </span>
        </div>
      </div>
    </footer>
  );
};
