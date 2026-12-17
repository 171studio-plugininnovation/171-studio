import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  MapPin,
  Settings2,
} from 'lucide-react';
import { PageId } from '../types';
import { useStudio } from '../context/StudioContext';
import { AudioVisualizer } from './AudioVisualizer';
import { SplineScene } from './SplineScene';
import { getAssetUrl } from '../utils/assetPath';
import { MixBeforeAfterSection } from './MixBeforeAfterSection';
import { Logo3D } from './Logo3D';

interface HeroHomeProps {
  onNavigate: (page: PageId, pluginId?: string | null) => void;
  hasEntered?: boolean;
  onEnterSite?: () => void;
}

interface SectionPhotoSlot {
  key: string;
  src: string;
  code: string;
  title: string;
  caption: string;
}

const DEFAULT_SECTION_PHOTOS: SectionPhotoSlot[] = [
  {
    key: 'hero',
    src: '/assets/studio-gallery/lewitt-control-room.jpg',
    code: 'ROOM A — CONTROL ROOM // LEWITT RAY + APOLLO TWIN X',
    title: 'Regia & Microfono Lewitt',
    caption: 'Control room acusticamente trattata con monitoraggio Kali LP-6 e Auratone C50A',
  },
  {
    key: 'services',
    src: '/assets/studio-gallery/sessione-regia.jpg',
    code: 'WORKFLOW // ANALOG + DIGITAL HYBRID MIX',
    title: 'Sessione Mix & Master in Regia',
    caption: 'Workflow ibrido analogico/digitale calibrato sulle produzioni 171 Studio',
  },
  {
    key: 'gear',
    src: '/assets/studio-gallery/apollo-twin-x.jpg',
    code: 'CONVERSION // UAD APOLLO TWIN X DUO HERITAGE',
    title: 'Universal Audio Apollo Twin X',
    caption: 'Conversione a 192 kHz / 24-bit e preamplificatori Unison per riprese vocali dirette',
  },
  {
    key: 'works',
    src: '/assets/studio-gallery/rode-nt1a-regia.jpg',
    code: 'VOCAL PATH // RØDE NT1-A SIGNATURE',
    title: 'Postazione RØDE NT1-A Signature',
    caption: 'Ripresa vocale diretta senza vetro isolante per feedback immediato col fonico',
  },
  {
    key: 'mix',
    src: '/assets/studio-gallery/production-desk.jpg',
    code: 'PRODUCTION DESK // MIDI & ARRANGEMENT',
    title: 'Production Desk & Controller MIDI',
    caption: 'Postazione dedicata per beatmaking, arrangiamento e sound design su misura',
  },
  {
    key: 'booking',
    src: '/assets/studio-gallery/lounge-messina.jpg',
    code: 'LOUNGE // VIA GIUSEPPE LA FARINA 171, MESSINA',
    title: 'Area Lounge Vista Messina',
    caption: "Spazio relax riservato agli artisti tra una take e l'altra",
  },
];

interface EditorialPhotoPlateProps {
  photo: SectionPhotoSlot;
  indexLabel: string;
  priority?: boolean;
  splineUrl?: string;
  aspectClass?: string;
  className?: string;
  badgePosition?: 'top-right' | 'bottom-right';
}

const EditorialPhotoPlate: React.FC<EditorialPhotoPlateProps> = ({
  photo,
  indexLabel,
  priority = false,
  splineUrl,
  aspectClass = 'aspect-[16/10]',
  className = '',
  badgePosition = 'top-right',
}) => (
  <figure className={`relative overflow-hidden border border-white/[0.12] bg-[#141414] ${className}`}>
    <div className={`relative w-full overflow-hidden bg-[#0A0A0A] ${aspectClass}`}>
      {splineUrl ? (
        <SplineScene
          sceneUrl={splineUrl}
          className="absolute inset-0 w-full h-full z-10"
        />
      ) : null}
      <img
        src={getAssetUrl(photo.src)}
        alt={`171 Studio Messina - ${photo.title}`}
        width={1600}
        height={1000}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className="w-full h-full object-cover contrast-105"
      />
      <div
        className={`absolute ${
          badgePosition === 'bottom-right' ? 'bottom-9 right-2.5' : 'top-2.5 right-2.5'
        } z-20 px-2 py-0.5 bg-[#0A0A0A]/85 border border-white/[0.12] font-mono text-[10px] uppercase tracking-widest text-[#EDEDEB]`}
      >
        {indexLabel} // PLATE
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0A0A0A]/90 via-[#0A0A0A]/45 to-transparent z-10"
      />
    </div>
    <figcaption className="flex items-center justify-between gap-3 px-3 py-2 bg-[#141414] border-t border-white/[0.12] font-mono">
      <span className="text-[10px] uppercase tracking-wider text-[#FF4D00] truncate">
        {photo.code}
      </span>
      <span className="hidden sm:inline text-[10px] text-[#888885] truncate max-w-[50%] text-right">
        {photo.caption}
      </span>
    </figcaption>
  </figure>
);

const SERVICES_LIST = [
  {
    num: '01',
    title: 'RECORDING',
    summary: 'Ripresa vocale e strumentale in regia diretta senza vetro isolante.',
    specs: '192KHZ / 24-BIT · LEWITT RAY / RØDE NT1-A · MONITORAGGIO ZERO-LATENCY UNISON',
  },
  {
    num: '02',
    title: 'MIXING',
    summary: 'Bilanciamento chirurgico, dinamica, automazioni e profondità su stems o multitraccia.',
    specs: 'HYBRID DSP + ANALOG MODELING · KALI LP-6 + AURATONE C50A · 3 REVISIONI INCLUSE',
  },
  {
    num: '03',
    title: 'MASTERING',
    summary: 'Finalizzazione stereo calibrata per Spotify, Apple Music, YouTube e club system.',
    specs: 'LUFS TARGET -9 / -14 · TRUE PEAK -1.0 DBTP · DDP / WAV 24-BIT + MP3 320',
  },
  {
    num: '04',
    title: 'PRODUZIONE',
    summary: 'Beat su misura, arrangiamento, direzione artistica e sound design da zero.',
    specs: 'CUSTOM INSTRUMENTAL · VOCAL PRODUCTION · CO-WRITING & TRACKOUT COMPLETO',
  },
];

const GEAR_SHEET = [
  {
    category: 'MICROFONO',
    model: 'RØDE NT1-A Signature',
    role: 'Condensatore cardioide a diaframma largo · Ultra-low self-noise 5 dBA',
  },
  {
    category: 'MICROFONO',
    model: 'Lewitt RAY',
    role: 'Condensatore con tecnologia AURA auto-focus · Ripresa vocale dinamica',
  },
  {
    category: 'CONVERSIONE',
    model: 'Universal Audio Apollo Twin X Duo Heritage',
    role: 'Interfaccia Thunderbolt 3 · Preamp Unison · Conversione 192 kHz / 24-bit',
  },
  {
    category: 'CONTROLLER',
    model: 'Palmer Monicon L',
    role: 'Controller passivo da studio · Selezione monitor A/B e somma Mono',
  },
  {
    category: 'MONITOR',
    model: 'Kali Audio LP-6 2nd Wave',
    role: 'Nearfield bi-amplificati 6.5" · Risposta lineare per mix critico',
  },
  {
    category: 'REFERENCE',
    model: 'Auratone C50A',
    role: 'Single-driver cube reference · Controllo midrange e traduzione mono',
  },
  {
    category: 'CUFFIE',
    model: 'Sennheiser HD 600 / ATH-M50x',
    role: 'Open-back reference per mix/master + closed-back tracking in ripresa',
  },
  {
    category: 'POWER',
    model: 'Black Lion Audio PG-1 Type F',
    role: 'Power conditioner PG-90 filtering · Protezione e pulizia linea elettrica',
  },
];

const SELECTED_WORKS: Array<{
  side: string;
  artist: string;
  title: string;
  role: string;
  hrefType?: 'spotify' | 'youtube';
  pageId?: PageId;
}> = [
  {
    side: 'A1',
    artist: 'IGOR ROZANOV',
    title: 'MOSCA-MESSINA',
    role: 'MIXED BY US · REC & PROD',
    hrefType: 'spotify',
  },
  {
    side: 'A2',
    artist: 'IGOR ROZANOV',
    title: "UN PO' COME TE",
    role: 'MIXED BY US · VOCAL & MIX',
    hrefType: 'spotify',
  },
  {
    side: 'A3',
    artist: 'EUGENIO MARICCHIOLO & IGOR ROZANOV',
    title: 'STRETTO CYPHER',
    role: 'MIXED BY US · REC & MASTER',
    hrefType: 'youtube',
  },
  {
    side: 'B1',
    artist: 'EUGENIO MARICCHIOLO FEAT. SKILLA',
    title: 'DUE PASSI',
    role: 'MIXED BY US · MIX & MASTER',
    hrefType: 'spotify',
  },
  {
    side: 'B2',
    artist: 'EUGENIO MARICCHIOLO',
    title: 'A MESSINA',
    role: 'MIXED BY US · MIX & MASTER',
    hrefType: 'youtube',
  },
  {
    side: 'B3',
    artist: '171 STUDIO',
    title: 'THE GOD CYPHER',
    role: 'MIXED BY US · FULL ALBUM',
    pageId: 'the-god-cypher',
  },
];

export const HeroHome: React.FC<HeroHomeProps> = ({
  onNavigate,
  hasEntered: controlledHasEntered,
  onEnterSite,
}) => {
  const {
    siteContent,
    updateSiteContent,
    isMaster,
    visitorCount,
    liveOnlineCount,
    currentUser,
    openAuthModal,
    createSupportThread,
  } = useStudio();

  const [internalHasEntered, setInternalHasEntered] = useState(false);
  const hasEntered = controlledHasEntered ?? internalHasEntered;
  const [isEntering, setIsEntering] = useState(false);
  const [isBookingTransition, setIsBookingTransition] = useState(false);

  const [hoveredService, setHoveredService] = useState<string | null>(null);
  const [showMediaEmbeds, setShowMediaEmbeds] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [isSpotifyPlaying, setIsSpotifyPlaying] = useState<boolean>(() =>
    Boolean((window as unknown as { __spotifyIsPlaying?: boolean }).__spotifyIsPlaying)
  );

  // Inline info-request form state (requires authenticated account)
  const [contactProjectType, setContactProjectType] = useState('Recording + Mix & Master');
  const [contactDemoLink, setContactDemoLink] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactAuthNotice, setContactAuthNotice] = useState(false);

  const landingSectionRef = useRef<HTMLElement | null>(null);
  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const [vinylCenter, setVinylCenter] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onSpotifyState = (e: Event) => {
      const custom = e as CustomEvent<{ isPlaying?: boolean }>;
      setIsSpotifyPlaying(Boolean(custom.detail?.isPlaying));
    };
    window.addEventListener('171-spotify-state', onSpotifyState);
    return () => window.removeEventListener('171-spotify-state', onSpotifyState);
  }, []);

  useEffect(() => {
    if (hasEntered) return;
    const updateCenter = () => {
      const sec = landingSectionRef.current;
      const logo = logoWrapRef.current;
      if (!sec || !logo) return;
      const secRect = sec.getBoundingClientRect();
      const logoRect = logo.getBoundingClientRect();
      setVinylCenter({
        x: logoRect.left - secRect.left + logoRect.width / 2,
        y: logoRect.top - secRect.top + logoRect.height / 2,
      });
    };
    updateCenter();
    const ro = new ResizeObserver(updateCenter);
    if (landingSectionRef.current) ro.observe(landingSectionRef.current);
    if (logoWrapRef.current) ro.observe(logoWrapRef.current);
    window.addEventListener('resize', updateCenter);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateCenter);
    };
  }, [hasEntered]);

  const handleEnterSite = () => {
    setIsEntering(true);
    window.setTimeout(() => {
      if (onEnterSite) {
        onEnterSite();
      } else {
        setInternalHasEntered(true);
      }
      setIsEntering(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 550);
  };

  const handleSpinningLogoToBooking = () => {
    setIsBookingTransition(true);
    window.setTimeout(() => {
      setIsBookingTransition(false);
      onNavigate('prenota-sessione');
    }, 900);
  };

  const scrollToSetup = () => {
    const el = document.getElementById('gear-setup');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const cleanSpotifyId = (raw?: string) => {
    if (!raw) return '2nLiKk1RIeFhbMabi9iQ34';
    const trimmed = raw.trim();
    const match = trimmed.match(/(?:playlist|album|track)[/:]([a-zA-Z0-9]+)/);
    if (match) return match[1];
    return trimmed.split('?')[0];
  };

  const cleanYoutubeId = (raw?: string) => {
    if (!raw) return 'PLXK7O-W_io4CCKTgd_kyDOh_jgFYmMyfj';
    const trimmed = raw.trim();
    const match = trimmed.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    if (match) return match[1];
    return trimmed.split('?')[0];
  };

  const spotifyId = cleanSpotifyId(siteContent.spotifyPlaylistId);
  const youtubeId = cleanYoutubeId(siteContent.youtubePlaylistId);
  const splineLandingUrl = (siteContent as { splineLandingUrl?: string }).splineLandingUrl || '';

  const handleQuickContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setContactAuthNotice(true);
      openAuthModal(
        'Registrati o accedi per inviare una richiesta di informazioni allo Staff di 171 Studio.',
        { initialMode: 'register' }
      );
      return;
    }

    const trimmedMsg = contactMessage.trim();
    if (!trimmedMsg || contactSending) return;

    setContactSending(true);
    setContactAuthNotice(false);
    try {
      const demoLine = contactDemoLink.trim() ? `\nLink demo: ${contactDemoLink.trim()}` : '';
      await createSupportThread({
        reason: 'Richiesta Informazioni',
        subject: `Richiesta Info — ${contactProjectType}`,
        message: `Tipo di progetto: ${contactProjectType}${demoLine}\n\nDescrizione progetto:\n${trimmedMsg}`,
      });
      setContactMessage('');
      setContactDemoLink('');
      setContactSent(true);
    } finally {
      setContactSending(false);
    }
  };

  const getSectionPhoto = (index: number): SectionPhotoSlot => {
    const fallback = DEFAULT_SECTION_PHOTOS[index];
    const rawPhotos = (siteContent as { homeSectionPhotos?: unknown }).homeSectionPhotos;
    if (!rawPhotos || typeof rawPhotos !== 'object') return fallback;

    let entry: unknown;
    if (Array.isArray(rawPhotos)) {
      entry = rawPhotos[index];
    } else {
      const record = rawPhotos as Record<string, unknown>;
      entry = record[fallback.key] ?? record[String(index)] ?? record[String(index).padStart(2, '0')];
    }

    if (!entry || typeof entry !== 'object') return fallback;
    const slot = entry as { url?: string; src?: string; code?: string; title?: string; caption?: string };
    return {
      key: fallback.key,
      src: slot.url?.trim() || slot.src?.trim() || fallback.src,
      code: slot.code?.trim() || fallback.code,
      title: slot.title?.trim() || fallback.title,
      caption: slot.caption?.trim() || fallback.caption,
    };
  };

  const sectionPhotos = DEFAULT_SECTION_PHOTOS.map((_, idx) => getSectionPhoto(idx));

  return (
    <div className="relative z-10 w-full bg-[#0A0A0A] text-[#EDEDEB]">
      {/* SPINNING 3D 171 LOGO LOADING TRANSITION TO BOOKING */}
      <AnimatePresence>
        {isBookingTransition && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-[150] bg-[#0A0A0A]/95 flex flex-col items-center justify-center gap-4"
          >
            <Logo3D size="sm" spinSpeed={2.8} />
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#FF4D00]">
              Apertura Desk Prenotazioni...
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* PHASE 1: LANDING GATE ("ENTRA NEL SITO" + 3D LOGO + VINYL)            */}
      {/* ===================================================================== */}
      <AnimatePresence mode="wait">
        {!hasEntered ? (
          <motion.section
            ref={landingSectionRef}
            key="landing-curtain"
            initial={{ opacity: 1, scale: 1 }}
            animate={isEntering ? { opacity: 0, scale: 1.08 } : { opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between pt-5 pb-6 px-4 sm:pt-8 sm:pb-8 sm:px-8 overflow-hidden bg-[#0A0A0A]"
            aria-label="Ingresso 171 Studio"
          >
            {/* Interactive 3D Spline background (when .splinecode URL is configured) */}
            {splineLandingUrl && (
              <SplineScene
                sceneUrl={splineLandingUrl}
                className="absolute inset-0 w-full h-full z-0"
              />
            )}

            {/* Realistic 33 RPM Control Room vinyl strictly in z-0 background, centered on 171 STUDIO */}
            <div
              className={`absolute inset-0 z-0 pointer-events-none overflow-hidden transition-opacity duration-700 ${
                isSpotifyPlaying ? 'opacity-85' : 'opacity-60'
              }`}
              aria-hidden="true"
            >
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: vinylCenter ? `${vinylCenter.x}px` : '50%',
                  top: vinylCenter ? `${vinylCenter.y}px` : '42%',
                }}
              >
                <div
                  className="relative w-[195vmax] h-[195vmax] rounded-full will-change-transform animate-spin border border-white/[0.1] shadow-[inset_0_0_140px_rgba(0,0,0,0.95)]"
                  style={{
                    animationDuration: '18s',
                    animationTimingFunction: 'linear',
                    animationPlayState: isSpotifyPlaying ? 'running' : 'paused',
                    backgroundColor: '#08080A',
                    backgroundImage: `
                      conic-gradient(
                        from 34deg,
                        transparent 0deg,
                        rgba(237,237,235,0.16) 14deg,
                        rgba(255,77,0,0.24) 30deg,
                        rgba(237,237,235,0.07) 48deg,
                        transparent 74deg,
                        transparent 180deg,
                        rgba(229,37,33,0.20) 202deg,
                        rgba(237,237,235,0.13) 220deg,
                        rgba(255,77,0,0.09) 238deg,
                        transparent 265deg
                      ),
                      radial-gradient(circle at center,
                        rgba(10,10,11,0) 0%,
                        rgba(10,10,11,0) 15.8%,
                        rgba(255,77,0,0.18) 16.0%,
                        rgba(10,10,11,0.95) 16.4%,
                        rgba(10,10,11,0.92) 24.5%,
                        rgba(237,237,235,0.10) 24.7%,
                        rgba(10,10,11,0.92) 25.0%,
                        rgba(10,10,11,0.92) 33.4%,
                        rgba(255,77,0,0.10) 33.6%,
                        rgba(10,10,11,0.92) 33.9%,
                        rgba(10,10,11,0.92) 42.2%,
                        rgba(237,237,235,0.09) 42.4%,
                        rgba(10,10,11,0.92) 42.7%,
                        rgba(10,10,11,0.98) 50%
                      ),
                      repeating-radial-gradient(
                        circle at center,
                        rgba(237,237,235,0.065) 0px,
                        rgba(237,237,235,0.065) 1px,
                        rgba(9,9,11,0.96) 1px,
                        rgba(9,9,11,0.96) 3.2px
                      )
                    `,
                  }}
                >
                  {/* Realistic track breaks (matte bands) & run-out groove */}
                  <div className="absolute inset-[15.5%] rounded-full border border-[#FF4D00]/25" />
                  <div className="absolute inset-[23.5%] rounded-full border border-white/[0.09]" />
                  <div className="absolute inset-[32%] rounded-full border border-white/[0.08]" />
                  <div className="absolute inset-[39.5%] rounded-full border border-[#E52521]/30" />

                  {/* White Center Vinyl Label with circular "171STUDIO2026" border text */}
                  <div className="absolute inset-[41.8%] rounded-full bg-[#EDEDEB] border-2 border-[#0A0A0A] flex items-center justify-center shadow-[0_0_40px_rgba(0,0,0,0.9),inset_0_0_20px_rgba(0,0,0,0.12)]">
                    <svg
                      viewBox="0 0 200 200"
                      className="w-full h-full"
                      aria-hidden="true"
                    >
                      <defs>
                        <path
                          id="vinylLabelCirclePath"
                          d="M 100,100 m -82,0 a 82,82 0 1,1 164,0 a 82,82 0 1,1 -164,0"
                        />
                      </defs>
                      <circle
                        cx="100"
                        cy="100"
                        r="93"
                        fill="none"
                        stroke="#0A0A0A"
                        strokeWidth="1"
                        strokeOpacity="0.25"
                      />
                      <circle
                        cx="100"
                        cy="100"
                        r="68"
                        fill="none"
                        stroke="#FF4D00"
                        strokeWidth="1.2"
                        strokeOpacity="0.7"
                      />
                      <text
                        fill="#0A0A0A"
                        fontSize="10.2"
                        fontWeight="800"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        letterSpacing="2.8"
                      >
                        <textPath href="#vinylLabelCirclePath" startOffset="0%">
                          171STUDIO2026 • 171STUDIO2026 • 171STUDIO2026 •
                        </textPath>
                      </text>
                      <circle cx="100" cy="100" r="14" fill="#0A0A0A" />
                      <circle cx="100" cy="100" r="18" fill="none" stroke="#E52521" strokeWidth="1.5" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Top telemetry bar (preserves LIVE REACH for E2E verification) */}
            <div className="relative z-10 w-full max-w-6xl flex items-center justify-between gap-3 text-[11px] font-mono text-[#888885] border-b border-white/[0.12] pb-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={getAssetUrl('/assets/171-logo-original-light.png')}
                  alt="171 Studio Logo"
                  width={72}
                  height={24}
                  className="h-5 w-auto object-contain opacity-90 shrink-0"
                />
                <span className="uppercase tracking-widest text-[#EDEDEB] truncate">
                  171 STUDIO • STUDIO DI REGISTRAZIONE MESSINA
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline">
                  LIVE REACH: <strong className="text-[#EDEDEB]">{visitorCount.toLocaleString('it-IT')}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#EDEDEB] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E52521]" aria-hidden="true" />
                  {liveOnlineCount} online
                </span>
              </div>
            </div>

            {/* Center 3D Metallic Logo + Enter CTA */}
            <div className="relative z-20 flex flex-col items-center text-center w-full max-w-2xl my-auto py-2 sm:py-4">
              <div ref={logoWrapRef} className="mb-2 sm:mb-3 flex items-center justify-center">
                <Logo3D size="lg" spinSpeed={0.55} onClick={handleEnterSite} />
              </div>

              <p className="text-base sm:text-2xl font-heading font-black uppercase tracking-wider text-[#EDEDEB] max-w-xs sm:max-w-lg mb-5 sm:mb-8 px-2 leading-snug">
                {!siteContent.heroTagline ||
                siteContent.heroTagline.toLowerCase().includes('acustica trattata') ||
                siteContent.heroTagline.toLowerCase().includes('acusticamente trattat') ||
                siteContent.heroTagline === 'La tua voce merita un suono che resta. Entra, registra, lascia il segno.' ||
                siteContent.heroTagline === 'Entra. Registra. Lascia il segno.'
                  ? "A MESSINA NON C'È NENTI."
                  : siteContent.heroTagline}
              </p>

              <button
                type="button"
                onClick={handleEnterSite}
                className="px-6 py-3.5 sm:px-8 sm:py-4 bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] hover:text-[#0A0A0A] font-heading font-black text-xs sm:text-sm uppercase tracking-[0.18em] transition-colors duration-[140ms] flex items-center gap-2.5 cursor-pointer active:scale-[0.98]"
              >
                <span className="w-2 h-2 rounded-full bg-[#E52521]" aria-hidden="true" />
                <span>Entra nel Sito</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="mt-4 sm:mt-5 w-full flex justify-center">
                <AudioVisualizer interactive={true} instanceId="landing-spotify" autoPlay={true} hideMenu={true} />
              </div>
            </div>

            <h1 className="sr-only">171 Studio Messina — Studio di Registrazione, Mix e Master</h1>
            <span className="relative z-10 text-[10px] font-mono uppercase tracking-[0.25em] text-[#888885] text-center">
              VIA GIUSEPPE LA FARINA 171 • MESSINA • 192KHZ / 24-BIT
            </span>
          </motion.section>
        ) : (
          /* ================================================================= */
          /* PHASE 2: CONTROL ROOM EDITORIAL / ANALOG-INDUSTRIAL LANDING PAGE  */
          /* ================================================================= */
          <motion.div
            key="studio-inside"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 space-y-12 sm:space-y-16 overflow-x-clip"
          >
            {/* TOP TELEMETRY BAR */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#888885] border-b border-white/[0.12] pb-2.5">
              <div className="flex items-center gap-3">
                <img
                  src={getAssetUrl('/assets/171-logo-original-light.png')}
                  alt="171 Studio Logo"
                  width={72}
                  height={24}
                  className="h-5 w-auto object-contain opacity-90 shrink-0"
                />
                <span>171 STUDIO · VIA GIUSEPPE LA FARINA 171 · MESSINA</span>
              </div>
              <span className="flex items-center gap-3">
                <span>
                  LIVE REACH: <strong className="text-[#EDEDEB]">{visitorCount.toLocaleString('it-IT')}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#EDEDEB]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E52521]" aria-hidden="true" />
                  {liveOnlineCount} online
                </span>
              </span>
            </div>

            {/* =============================================================== */}
            {/* 00 · EDITORIAL COLLAGE HERO (TEXT OVERLAPPING PHOTO PLATE)      */}
            {/* =============================================================== */}
            <section
              className="border-b border-white/[0.12] pb-10 sm:pb-12"
              aria-label="171 Studio Control Room"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0">
                {/* Right/Back Photo Plate (overlapped on its left edge by Hero Copy) */}
                <div className="lg:col-span-8 lg:col-start-5 lg:row-start-1 relative order-2 lg:order-none">
                  <EditorialPhotoPlate
                    photo={sectionPhotos[0]}
                    indexLabel="00"
                    priority
                    splineUrl={splineLandingUrl}
                    aspectClass="aspect-[16/10]"
                  />
                  {/* Directional scrim on desktop so overlapping headline remains 100% legible */}
                  <div
                    aria-hidden="true"
                    className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent z-10"
                  />
                </div>

                {/* Left Headline + Subtitle + CTAs overlapping photo */}
                <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1 relative z-20 space-y-5 lg:py-4 lg:pr-6 order-1 lg:order-none">
                  <div className="space-y-3.5 bg-[#0A0A0A]/85 lg:bg-gradient-to-r lg:from-[#0A0A0A] lg:via-[#0A0A0A]/90 lg:to-[#0A0A0A]/65 p-4 sm:p-5 lg:p-6 border border-white/[0.12] backdrop-blur-[2px]">
                    <span className="inline-block text-[11px] font-mono uppercase tracking-[0.18em] text-[#FF4D00]">
                      [00 // CONTROL ROOM · MESSINA · 192KHZ / 24-BIT]
                    </span>

                    <h1 className="text-2xl sm:text-4xl xl:text-[2.85rem] font-heading font-black uppercase tracking-[-0.03em] leading-[0.98] text-[#EDEDEB]">
                      171 STUDIO — REGISTRAZIONE, MIX &amp; MASTER A MESSINA.
                    </h1>

                    <p className="text-sm text-[#888885] font-normal leading-relaxed max-w-lg">
                      Via Giuseppe La Farina 171 · Catena ibrida analogico/digitale senza vetro tra artista e fonico.
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleSpinningLogoToBooking}
                        className="px-5 py-3 bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-[0.14em] transition-colors duration-[140ms] flex items-center gap-2 cursor-pointer active:scale-[0.98]"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#E52521]" aria-hidden="true" />
                        <span>Prenota una sessione</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={scrollToSetup}
                        className="px-4 py-3 bg-[#141414] hover:bg-[#1E1E1E] text-[#EDEDEB] border border-white/[0.12] hover:border-white/30 font-mono text-xs uppercase tracking-[0.14em] transition-colors duration-[140ms] cursor-pointer"
                      >
                        Scopri il Setup
                      </button>
                    </div>

                    {/* Hardware Quick Telemetry */}
                    <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/[0.12] font-mono text-[10px] sm:text-[11px]">
                      <div>
                        <span className="text-[#888885] block">CONVERSIONE</span>
                        <span className="text-[#EDEDEB]">192 KHZ / 24-BIT</span>
                      </div>
                      <div>
                        <span className="text-[#888885] block">MICROFONI</span>
                        <span className="text-[#EDEDEB]">LEWITT + RØDE</span>
                      </div>
                      <div>
                        <span className="text-[#888885] block">MONITOR</span>
                        <span className="text-[#EDEDEB]">KALI + AURATONE</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* 01 · SEZIONE SERVIZI (ASYMMETRIC COLLAGE + TECHNICAL LIST)      */}
            {/* =============================================================== */}
            <section className="studio-scroll-reveal" aria-label="Servizi di Studio">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                {/* Left: Overlapping Header + Compact Technical Service List */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="relative z-10 lg:-mr-12 bg-[#0A0A0A]/90 border border-white/[0.12] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
                        [01 // SERVIZI DI REGIA]
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]">
                        Workflow Operativo
                      </h2>
                    </div>
                    <span className="text-[10px] font-mono text-[#888885] uppercase">
                      Seleziona un servizio per prenotare
                    </span>
                  </div>

                  <div className="border-t border-white/[0.12]">
                    {SERVICES_LIST.map((service) => {
                      const isActive = hoveredService === service.num;
                      return (
                        <button
                          key={service.num}
                          type="button"
                          onClick={() => onNavigate('prenota-sessione')}
                          onMouseEnter={() => setHoveredService(service.num)}
                          onMouseLeave={() => setHoveredService(null)}
                          onFocus={() => setHoveredService(service.num)}
                          onBlur={() => setHoveredService(null)}
                          className="w-full text-left border-b border-white/[0.12] py-3.5 sm:py-4 px-2.5 sm:px-4 bg-[#0A0A0A] hover:bg-[#141414] transition-colors duration-[140ms] cursor-pointer group"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-baseline gap-2.5">
                                <span className="font-mono text-xs text-[#FF4D00] shrink-0">
                                  {service.num} //
                                </span>
                                <h3 className="text-lg sm:text-xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB] group-hover:text-[#FF4D00] transition-colors duration-[140ms]">
                                  {service.title}
                                </h3>
                              </div>
                              <p className="text-xs sm:text-sm text-[#EDEDEB]/90">
                                {service.summary}
                              </p>
                              <p
                                className={`font-mono text-[10px] sm:text-[11px] uppercase tracking-wider transition-colors duration-[140ms] ${
                                  isActive ? 'text-[#FF4D00]' : 'text-[#888885]'
                                }`}
                              >
                                {service.specs}
                              </p>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#888885] group-hover:text-[#FF4D00] transition-colors duration-[140ms] shrink-0 mt-1" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Editorial Photo Plate */}
                <div className="lg:col-span-5 lg:pt-6">
                  <EditorialPhotoPlate
                    photo={sectionPhotos[1]}
                    indexLabel="01"
                    aspectClass="aspect-[4/3] lg:aspect-[4/5]"
                  />
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* 02 · THE GEAR / SETUP (LEFT PHOTO PLATE + OVERLAPPING SPEC)     */}
            {/* =============================================================== */}
            <section id="gear-setup" className="studio-scroll-reveal" aria-label="The Gear e Setup">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                {/* Left: Editorial Photo Plate */}
                <div className="lg:col-span-5 order-2 lg:order-1 lg:pt-6">
                  <EditorialPhotoPlate
                    photo={sectionPhotos[2]}
                    indexLabel="02"
                    aspectClass="aspect-[4/3] lg:aspect-[4/5]"
                  />
                </div>

                {/* Right: Overlapping Header + Compact Spec Sheet Table */}
                <div className="lg:col-span-7 order-1 lg:order-2 space-y-4">
                  <div className="relative z-10 lg:-ml-12 bg-[#0A0A0A]/90 border border-white/[0.12] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
                        [02 // THE GEAR &amp; SIGNAL CHAIN]
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]">
                        Hardware Spec Sheet
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate('chi-siamo')}
                      className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#EDEDEB] hover:text-[#FF4D00] border border-white/[0.12] hover:border-[#FF4D00] bg-[#141414] px-3 py-1.5 transition-colors duration-[140ms] cursor-pointer self-start sm:self-auto"
                    >
                      <span>Schede 3D &amp; Filosofia</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="border border-white/[0.12] bg-[#0A0A0A] overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/[0.12] bg-[#141414] font-mono text-[10px] uppercase tracking-widest text-[#888885]">
                          <th className="py-2.5 px-3">CAT</th>
                          <th className="py-2.5 px-3">HARDWARE</th>
                          <th className="py-2.5 px-3">RUOLO IN REGIA</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.12] text-xs">
                        {GEAR_SHEET.map((item) => (
                          <tr
                            key={item.model}
                            className="hover:bg-[#141414] transition-colors duration-[140ms]"
                          >
                            <td className="py-2.5 px-3 font-mono text-[10px] uppercase tracking-wider text-[#FF4D00] whitespace-nowrap">
                              {item.category}
                            </td>
                            <td className="py-2.5 px-3 font-heading font-bold text-[#EDEDEB] whitespace-nowrap">
                              {item.model}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px] text-[#888885]">
                              {item.role}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* 03 · SELECTED WORKS / CREDITI (COMPACT TRACKLIST + PHOTO PLATE) */}
            {/* =============================================================== */}
            <section className="space-y-4 studio-scroll-reveal" aria-label="Selected Works e Crediti">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                {/* Left: Overlapping Header + Compact Vinyl Tracklist */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="relative z-10 lg:-mr-12 bg-[#0A0A0A]/90 border border-white/[0.12] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
                        [03 // SELECTED WORKS · VINYL TRACKLIST]
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]">
                        Crediti &amp; Produzioni
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowMediaEmbeds((v) => !v)}
                        className="px-3 py-1.5 border border-white/[0.12] bg-[#141414] hover:border-[#FF4D00] text-[11px] font-mono uppercase tracking-wider text-[#EDEDEB] transition-colors duration-[140ms] cursor-pointer"
                      >
                        {showMediaEmbeds ? 'Chiudi Player' : 'Player Spotify / YT'}
                      </button>

                      {isMaster && (
                        <button
                          type="button"
                          onClick={() => setShowConfig((v) => !v)}
                          className="p-1.5 bg-[#141414] border border-white/[0.12] text-[#888885] hover:text-[#FF4D00] transition-colors duration-[140ms] cursor-pointer"
                          title="Configura ID Playlist (Solo Master)"
                          aria-label="Configura playlist"
                        >
                          <Settings2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {showConfig && isMaster && (
                    <div className="p-3.5 bg-[#141414] border border-[#FF4D00]/40 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={siteContent.spotifyPlaylistId || ''}
                        onChange={(e) => updateSiteContent({ spotifyPlaylistId: e.target.value.trim() })}
                        placeholder="ID Playlist Spotify"
                        className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] font-mono"
                      />
                      <input
                        type="text"
                        value={siteContent.youtubePlaylistId || ''}
                        onChange={(e) => updateSiteContent({ youtubePlaylistId: e.target.value.trim() })}
                        placeholder="ID Playlist YouTube"
                        className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] font-mono"
                      />
                      <input
                        type="text"
                        value={splineLandingUrl}
                        onChange={(e) => updateSiteContent({ splineLandingUrl: e.target.value.trim() } as Record<string, unknown>)}
                        placeholder="URL Scena Spline (.splinecode)"
                        className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] font-mono"
                      />
                    </div>
                  )}

                  {/* Compact Vinyl Tracklist */}
                  <div className="border-t border-b border-white/[0.12] divide-y divide-white/[0.12]">
                    {SELECTED_WORKS.map((work) => {
                      const externalHref =
                        work.hrefType === 'spotify'
                          ? `https://open.spotify.com/playlist/${spotifyId}`
                          : work.hrefType === 'youtube'
                            ? `https://www.youtube.com/playlist?list=${youtubeId}`
                            : null;

                      return (
                        <div
                          key={work.side}
                          className="grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-3 items-center py-2.5 px-3 bg-[#0A0A0A] hover:bg-[#141414] transition-colors duration-[140ms]"
                        >
                          <div className="md:col-span-1 font-mono text-xs text-[#FF4D00]">
                            {work.side}
                          </div>
                          <div className="md:col-span-3 font-mono text-[11px] uppercase tracking-wider text-[#888885] truncate">
                            {work.artist}
                          </div>
                          <div className="md:col-span-4 font-heading font-bold uppercase text-sm text-[#EDEDEB] truncate">
                            {work.title}
                          </div>
                          <div className="md:col-span-2 font-mono text-[10px] uppercase tracking-wider text-[#FF4D00] truncate">
                            {work.role}
                          </div>
                          <div className="md:col-span-2 flex md:justify-end">
                            {externalHref ? (
                              <a
                                href={externalHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#EDEDEB] hover:text-[#FF4D00] transition-colors duration-[140ms]"
                              >
                                <span>ASCOLTA</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => work.pageId && onNavigate(work.pageId)}
                                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#EDEDEB] hover:text-[#FF4D00] transition-colors duration-[140ms] cursor-pointer"
                              >
                                <span>ASCOLTA</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Editorial Works Photo Plate */}
                <div className="lg:col-span-4 lg:pt-6">
                  <EditorialPhotoPlate
                    photo={sectionPhotos[3]}
                    indexLabel="03"
                    aspectClass="aspect-[4/3] lg:aspect-[3/4]"
                  />
                </div>
              </div>

              {/* Optional Inline Spotify & YouTube Embeds */}
              {showMediaEmbeds && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                  <div className="border border-white/[0.12] bg-[#141414] p-4 space-y-3">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="uppercase text-[#EDEDEB]">SPOTIFY // MASTER 171 STUDIO</span>
                      <a
                        href={`https://open.spotify.com/playlist/${spotifyId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#FF4D00] hover:underline inline-flex items-center gap-1"
                      >
                        Apri <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <iframe
                      title="171 Studio Spotify Playlist"
                      src={`https://open.spotify.com/embed/playlist/${spotifyId}?utm_source=generator&theme=0`}
                      width="100%"
                      height="352"
                      frameBorder="0"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      className="border border-white/[0.12]"
                    />
                  </div>

                  <div className="border border-white/[0.12] bg-[#141414] p-4 space-y-3">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="uppercase text-[#EDEDEB]">YOUTUBE // VIDEOCLIP &amp; SESSIONI</span>
                      <a
                        href={`https://www.youtube.com/playlist?list=${youtubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#FF4D00] hover:underline inline-flex items-center gap-1"
                      >
                        Guarda <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="aspect-video w-full border border-white/[0.12] bg-[#0A0A0A]">
                      <iframe
                        title="171 Studio YouTube Playlist"
                        src={`https://www.youtube.com/embed/videoseries?list=${youtubeId}&loop=1`}
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        loading="lazy"
                        className="w-full h-full"
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* =============================================================== */}
            {/* 04 · MIX BEFORE / AFTER A-B SWITCH (OVERLAPPING PHOTO STRIP)    */}
            {/* =============================================================== */}
            <section className="space-y-4 studio-scroll-reveal" aria-label="Mix Before After">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-0">
                <div className="lg:col-span-6 lg:col-start-1 lg:row-start-1 relative z-10 bg-[#0A0A0A]/90 border border-white/[0.12] p-4 sm:p-5">
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
                    [04 // CONFRONTO SONORO IN REGIA]
                  </span>
                  <h2 className="text-xl sm:text-2xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]">
                    Production Desk · Raw vs Mastered
                  </h2>
                </div>
                <div className="lg:col-span-8 lg:col-start-5 lg:row-start-1 relative">
                  <EditorialPhotoPlate
                    photo={sectionPhotos[4]}
                    indexLabel="04"
                    aspectClass="aspect-[21/9] sm:aspect-[24/9]"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/75 to-transparent z-10"
                  />
                </div>
              </div>

              <MixBeforeAfterSection />
            </section>

            {/* =============================================================== */}
            {/* 05 · PRENOTA SESSIONE O RICHIEDI INFORMAZIONI                   */}
            {/* =============================================================== */}
            <section
              className="studio-scroll-reveal"
              aria-label="Prenota Sessione o Richiedi Informazioni"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 border border-white/[0.12] bg-[#141414] p-5 sm:p-7">
              <div className="lg:col-span-5 relative overflow-hidden border border-white/[0.12] bg-[#0A0A0A] flex flex-col justify-between p-5 sm:p-6 space-y-5 min-h-[320px]">
                {/* Integrated Lounge Photo Layer with Partial Text Overlap */}
                <img
                  src={getAssetUrl(sectionPhotos[5].src)}
                  alt={`171 Studio Messina - ${sectionPhotos[5].title}`}
                  width={1200}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover opacity-55 contrast-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/85 to-[#0A0A0A]/35"
                />

                <div className="relative z-10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] bg-[#0A0A0A]/85 px-2 py-0.5 border border-white/[0.12]">
                      [05 // PRENOTA O RICHIEDI INFORMAZIONI]
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB] leading-tight">
                    Prenota una sessione o chiedi allo Staff.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#EDEDEB]/80 leading-relaxed">
                    Per prenotare una sessione o inviare una richiesta di informazioni sul tuo progetto è necessario registrarsi o accedere al proprio Account 171 Studio.
                  </p>
                </div>

                <div className="relative z-10 space-y-3 border-t border-white/[0.12] pt-4 font-mono text-xs">
                  <div className="flex items-start gap-2.5 text-[#EDEDEB]">
                    <MapPin className="w-4 h-4 text-[#FF4D00] shrink-0 mt-0.5" />
                    <span>Via Giuseppe La Farina 171, 98123 Messina (ME)</span>
                  </div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#888885] truncate">
                    {sectionPhotos[5].code}
                  </span>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleSpinningLogoToBooking}
                      className="px-4 py-2.5 bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-[0.14em] transition-colors duration-[140ms] flex items-center gap-2 cursor-pointer"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#E52521]" aria-hidden="true" />
                      <span>Prenota Sessione</span>
                    </button>

                    {!currentUser ? (
                      <button
                        type="button"
                        onClick={() =>
                          openAuthModal('Crea il tuo account 171 Studio per prenotare o richiedere informazioni.', {
                            initialMode: 'register',
                          })
                        }
                        className="px-3.5 py-2.5 bg-[#0A0A0A]/90 hover:border-white/30 text-[#EDEDEB] border border-white/[0.12] font-mono text-xs uppercase tracking-wider transition-colors duration-[140ms] cursor-pointer"
                      >
                        Registrati / Accedi
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigate('il-mio-account')}
                        className="px-3.5 py-2.5 bg-[#0A0A0A]/90 hover:border-white/30 text-[#EDEDEB] border border-white/[0.12] font-mono text-xs uppercase tracking-wider transition-colors duration-[140ms] cursor-pointer"
                      >
                        Il Mio Account
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Essential Info Request Form (Account Required) */}
              <form
                onSubmit={handleQuickContactSubmit}
                className="lg:col-span-7 space-y-3.5 lg:pl-2"
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.12] pb-2.5">
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#EDEDEB]">
                    Richiedi Informazioni
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#888885]">
                    {currentUser ? `ACCOUNT: ${currentUser.name}` : 'REGISTRAZIONE OBBLIGATORIA'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="block space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#888885]">
                      TIPO DI PROGETTO
                    </span>
                    <select
                      value={contactProjectType}
                      onChange={(e) => {
                        setContactProjectType(e.target.value);
                        setContactSent(false);
                      }}
                      className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] focus:border-[#FF4D00] focus:outline-none text-sm text-[#EDEDEB] font-sans"
                    >
                      <option value="Recording + Mix & Master">Recording + Mix &amp; Master</option>
                      <option value="Solo Recording">Solo Recording</option>
                      <option value="Mixing & Mastering Online">Mixing &amp; Mastering Online</option>
                      <option value="Produzione Custom / Beat">Produzione Custom / Beat</option>
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#888885]">
                      LINK DEMO (OPZIONALE)
                    </span>
                    <input
                      type="url"
                      value={contactDemoLink}
                      onChange={(e) => {
                        setContactDemoLink(e.target.value);
                        setContactSent(false);
                      }}
                      placeholder="https://..."
                      className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] focus:border-[#FF4D00] focus:outline-none text-sm text-[#EDEDEB] placeholder:text-[#888885]/60 font-mono"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#888885]">
                    DESCRIVI IL TUO PROGETTO *
                  </span>
                  <textarea
                    rows={3}
                    required
                    value={contactMessage}
                    onChange={(e) => {
                      setContactMessage(e.target.value);
                      setContactSent(false);
                      setContactAuthNotice(false);
                    }}
                    placeholder="Descrivi il tuo progetto (numero di tracce, genere, reference, disponibilità o domande per lo staff)..."
                    className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] focus:border-[#FF4D00] focus:outline-none text-sm text-[#EDEDEB] placeholder:text-[#888885]/60 font-sans resize-none"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={contactSending}
                    className="px-5 py-2.5 bg-[#FF4D00] hover:bg-[#EDEDEB] disabled:opacity-60 text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-[0.14em] transition-colors duration-[140ms] cursor-pointer"
                  >
                    {contactSending
                      ? 'Invio in corso...'
                      : currentUser
                        ? 'Richiedi Informazioni'
                        : 'Registrati per Richiedere Info'}
                  </button>

                  {contactAuthNotice && !currentUser && (
                    <span role="status" className="font-mono text-xs text-[#FF4D00]">
                      Registrati o accedi prima di inviare la richiesta.
                    </span>
                  )}

                  {contactSent && (
                    <span role="status" className="font-mono text-xs text-[#EDEDEB]">
                      ✓ Richiesta inviata allo Staff! Trovi la chat in{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('il-mio-account')}
                        className="underline text-[#FF4D00] cursor-pointer"
                      >
                        Il Mio Account
                      </button>
                      .
                    </span>
                  )}
                </div>
              </form>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
