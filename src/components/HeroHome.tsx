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

interface ControlRoomPhotoFrameProps {
  photo: SectionPhotoSlot;
  indexLabel: string;
  priority?: boolean;
  splineUrl?: string;
}

const ControlRoomPhotoFrame: React.FC<ControlRoomPhotoFrameProps> = ({
  photo,
  indexLabel,
  priority = false,
  splineUrl,
}) => (
  <figure className="border border-white/[0.12] bg-[#141414]">
    <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden bg-[#0A0A0A] border-b border-white/[0.12]">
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
        height={686}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className="w-full h-full object-cover contrast-105"
      />
      <div className="absolute top-3 left-3 z-20 px-2.5 py-1 bg-[#0A0A0A]/90 border border-white/[0.12] font-mono text-[10px] uppercase tracking-widest text-[#EDEDEB]">
        {indexLabel} // CONTROL ROOM
      </div>
    </div>
    <figcaption className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 px-3.5 py-2.5 bg-[#141414] font-mono">
      <span className="text-[11px] uppercase tracking-wider text-[#FF4D00] truncate">
        {photo.code}
      </span>
      <span className="text-[11px] text-[#888885] leading-snug sm:text-right">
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
                isSpotifyPlaying ? 'opacity-80' : 'opacity-50'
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
                  className="relative w-[175vmax] h-[175vmax] rounded-full will-change-transform animate-spin border border-white/[0.08] shadow-[inset_0_0_120px_rgba(0,0,0,0.95)]"
                  style={{
                    animationDuration: '18s',
                    animationTimingFunction: 'linear',
                    animationPlayState: isSpotifyPlaying ? 'running' : 'paused',
                    backgroundColor: '#09090B',
                    backgroundImage: `
                      conic-gradient(
                        from 32deg,
                        transparent 0deg,
                        rgba(237,237,235,0.13) 14deg,
                        rgba(255,77,0,0.22) 30deg,
                        rgba(237,237,235,0.06) 48deg,
                        transparent 74deg,
                        transparent 180deg,
                        rgba(229,37,33,0.18) 202deg,
                        rgba(237,237,235,0.11) 220deg,
                        rgba(255,77,0,0.08) 238deg,
                        transparent 265deg
                      ),
                      radial-gradient(circle at center,
                        rgba(20,20,20,0) 0%,
                        rgba(20,20,20,0) 14.5%,
                        rgba(255,77,0,0.14) 14.7%,
                        rgba(10,10,11,0.95) 15.1%,
                        rgba(10,10,11,0.92) 23.8%,
                        rgba(237,237,235,0.09) 24.0%,
                        rgba(10,10,11,0.92) 24.3%,
                        rgba(10,10,11,0.92) 32.8%,
                        rgba(255,77,0,0.08) 33.0%,
                        rgba(10,10,11,0.92) 33.3%,
                        rgba(10,10,11,0.92) 41.8%,
                        rgba(237,237,235,0.08) 42.0%,
                        rgba(10,10,11,0.92) 42.3%,
                        rgba(10,10,11,0.98) 50%
                      ),
                      repeating-radial-gradient(
                        circle at center,
                        rgba(237,237,235,0.055) 0px,
                        rgba(237,237,235,0.055) 1px,
                        rgba(10,10,11,0.96) 1px,
                        rgba(10,10,11,0.96) 3.5px
                      )
                    `,
                  }}
                >
                  {/* Realistic track breaks (matte bands) & run-out groove */}
                  <div className="absolute inset-[14%] rounded-full border border-[#FF4D00]/25" />
                  <div className="absolute inset-[22%] rounded-full border border-white/[0.08]" />
                  <div className="absolute inset-[31%] rounded-full border border-white/[0.07]" />
                  <div className="absolute inset-[39%] rounded-full border border-[#E52521]/25" />
                  {/* Center Vinyl Label in Control Room palette */}
                  <div className="absolute inset-[43.5%] rounded-full bg-[#141414] border border-white/[0.14] flex items-center justify-center shadow-[inset_0_0_24px_rgba(0,0,0,0.85)]">
                    <div className="w-[74%] h-[74%] rounded-full border border-[#FF4D00]/35 flex items-center justify-center">
                      <div className="w-3 h-3 rounded-full bg-[#0A0A0A] border border-white/25" />
                    </div>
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
            className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-24 space-y-20 sm:space-y-24"
          >
            {/* TOP TELEMETRY BAR */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#888885] border-b border-white/[0.12] pb-3">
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
            {/* 00 · ASYMMETRIC LEFT-ALIGNED EDITORIAL HERO                     */}
            {/* =============================================================== */}
            <section
              className="space-y-8 border-b border-white/[0.12] pb-16"
              aria-label="171 Studio Control Room"
            >
              {/* Full-width Asymmetric Editorial Headline + Concrete Subtitle + CTAs */}
              <div className="space-y-7 max-w-4xl">
                <div className="space-y-5">
                  <span className="inline-block text-[11px] font-mono uppercase tracking-[0.18em] text-[#FF4D00]">
                    [00 // CONTROL ROOM · MESSINA · 192KHZ / 24-BIT]
                  </span>

                  <h1 className="text-3xl sm:text-5xl xl:text-[3.5rem] font-heading font-black uppercase tracking-[-0.03em] leading-[0.98] text-[#EDEDEB]">
                    171 STUDIO — REGISTRAZIONE, MIX &amp; MASTER A MESSINA.
                  </h1>

                  <p className="text-sm sm:text-base text-[#888885] font-normal leading-relaxed max-w-xl">
                    Via Giuseppe La Farina 171 · Catena ibrida analogico/digitale senza vetro tra artista e fonico.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleSpinningLogoToBooking}
                    className="px-6 py-3.5 bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-black text-xs sm:text-sm uppercase tracking-[0.14em] transition-colors duration-[140ms] flex items-center gap-2.5 cursor-pointer active:scale-[0.98]"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#E52521]" aria-hidden="true" />
                    <span>Prenota una sessione</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={scrollToSetup}
                    className="px-5 py-3.5 bg-[#141414] hover:bg-[#1E1E1E] text-[#EDEDEB] border border-white/[0.12] hover:border-white/30 font-mono text-xs uppercase tracking-[0.14em] transition-colors duration-[140ms] cursor-pointer"
                  >
                    Scopri il Setup
                  </button>
                </div>

                {/* Hardware Quick Telemetry */}
                <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/[0.12] font-mono text-[11px] max-w-2xl">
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

              {/* Widescreen Control Room Photo Frame (+ Spline when configured) */}
              <ControlRoomPhotoFrame
                photo={sectionPhotos[0]}
                indexLabel="00"
                priority
                splineUrl={splineLandingUrl}
              />
            </section>

            {/* =============================================================== */}
            {/* 01 · SEZIONE SERVIZI (INTERACTIVE TECHNICAL LIST, NO CARDS)     */}
            {/* =============================================================== */}
            <section className="space-y-6 studio-scroll-reveal" aria-label="Servizi di Studio">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
                    [01 // SERVIZI DI REGIA]
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]">
                    Workflow Operativo
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-[#888885] uppercase">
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
                      className="w-full text-left border-b border-white/[0.12] py-5 sm:py-6 px-3 sm:px-5 bg-[#0A0A0A] hover:bg-[#141414] transition-colors duration-[140ms] cursor-pointer group"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline">
                        <div className="md:col-span-4 flex items-baseline gap-3">
                          <span className="font-mono text-xs text-[#FF4D00]">
                            {service.num} //
                          </span>
                          <h3 className="text-xl sm:text-2xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB] group-hover:text-[#FF4D00] transition-colors duration-[140ms]">
                            {service.title}
                          </h3>
                        </div>

                        <div className="md:col-span-7 space-y-1.5">
                          <p className="text-sm text-[#EDEDEB]/90">
                            {service.summary}
                          </p>
                          <p
                            className={`font-mono text-[11px] uppercase tracking-wider transition-colors duration-[140ms] ${
                              isActive ? 'text-[#FF4D00]' : 'text-[#888885]'
                            }`}
                          >
                            {service.specs}
                          </p>
                        </div>

                        <div className="md:col-span-1 flex md:justify-end items-center">
                          <ArrowUpRight className="w-4 h-4 text-[#888885] group-hover:text-[#FF4D00] transition-colors duration-[140ms]" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <ControlRoomPhotoFrame photo={sectionPhotos[1]} indexLabel="01" />
            </section>

            {/* =============================================================== */}
            {/* 02 · THE GEAR / SETUP (TECHNICAL SPEC SHEET TABLE)              */}
            {/* =============================================================== */}
            <section id="gear-setup" className="space-y-6 studio-scroll-reveal" aria-label="The Gear e Setup">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
                    [02 // THE GEAR &amp; SIGNAL CHAIN]
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]">
                    Hardware Spec Sheet
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('chi-siamo')}
                  className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#EDEDEB] hover:text-[#FF4D00] border border-white/[0.12] hover:border-[#FF4D00] bg-[#141414] px-3.5 py-2 transition-colors duration-[140ms] cursor-pointer self-start sm:self-auto"
                >
                  <span>Schede 3D &amp; Filosofia</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="border border-white/[0.12] bg-[#0A0A0A] overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.12] bg-[#141414] font-mono text-[10px] uppercase tracking-widest text-[#888885]">
                      <th className="py-3 px-4">CATEGORIA</th>
                      <th className="py-3 px-4">HARDWARE</th>
                      <th className="py-3 px-4">SPECIFICHE / RUOLO IN REGIA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.12] text-xs sm:text-sm">
                    {GEAR_SHEET.map((item) => (
                      <tr
                        key={item.model}
                        className="hover:bg-[#141414] transition-colors duration-[140ms]"
                      >
                        <td className="py-3.5 px-4 font-mono text-[11px] uppercase tracking-wider text-[#FF4D00] whitespace-nowrap">
                          {item.category}
                        </td>
                        <td className="py-3.5 px-4 font-heading font-bold text-[#EDEDEB] whitespace-nowrap">
                          {item.model}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#888885]">
                          {item.role}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ControlRoomPhotoFrame photo={sectionPhotos[2]} indexLabel="02" />
            </section>

            {/* =============================================================== */}
            {/* 03 · SELECTED WORKS / CREDITI (VINYL TRACKLIST STYLE)           */}
            {/* =============================================================== */}
            <section className="space-y-6 studio-scroll-reveal" aria-label="Selected Works e Crediti">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
                    [03 // SELECTED WORKS · VINYL TRACKLIST]
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]">
                    Crediti &amp; Produzioni
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMediaEmbeds((v) => !v)}
                    className="px-3.5 py-2 border border-white/[0.12] bg-[#141414] hover:border-[#FF4D00] text-xs font-mono uppercase tracking-wider text-[#EDEDEB] transition-colors duration-[140ms] cursor-pointer"
                  >
                    {showMediaEmbeds ? 'Chiudi Player' : 'Player Spotify / YT'}
                  </button>

                  {isMaster && (
                    <button
                      type="button"
                      onClick={() => setShowConfig((v) => !v)}
                      className="p-2 bg-[#141414] border border-white/[0.12] text-[#888885] hover:text-[#FF4D00] transition-colors duration-[140ms] cursor-pointer"
                      title="Configura ID Playlist (Solo Master)"
                      aria-label="Configura playlist"
                    >
                      <Settings2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {showConfig && isMaster && (
                <div className="p-4 bg-[#141414] border border-[#FF4D00]/40 grid grid-cols-1 sm:grid-cols-3 gap-3">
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

              {/* Asymmetric Vinyl Tracklist */}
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
                      className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center py-4 px-3 bg-[#0A0A0A] hover:bg-[#141414] transition-colors duration-[140ms]"
                    >
                      <div className="md:col-span-1 font-mono text-xs text-[#FF4D00]">
                        {work.side}
                      </div>
                      <div className="md:col-span-3 font-mono text-xs uppercase tracking-wider text-[#888885]">
                        {work.artist}
                      </div>
                      <div className="md:col-span-3 font-heading font-bold uppercase text-sm sm:text-base text-[#EDEDEB]">
                        {work.title}
                      </div>
                      <div className="md:col-span-3 font-mono text-[11px] uppercase tracking-wider text-[#FF4D00]">
                        {work.role}
                      </div>
                      <div className="md:col-span-2 flex md:justify-end">
                        {externalHref ? (
                          <a
                            href={externalHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#EDEDEB] hover:text-[#FF4D00] transition-colors duration-[140ms]"
                          >
                            <span>ASCOLTA</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => work.pageId && onNavigate(work.pageId)}
                            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#EDEDEB] hover:text-[#FF4D00] transition-colors duration-[140ms] cursor-pointer"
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

              <ControlRoomPhotoFrame photo={sectionPhotos[3]} indexLabel="03" />
            </section>

            {/* =============================================================== */}
            {/* 04 · MIX BEFORE / AFTER A-B SWITCH                              */}
            {/* =============================================================== */}
            <section className="space-y-6 studio-scroll-reveal" aria-label="Mix Before After">
              <MixBeforeAfterSection />
              <ControlRoomPhotoFrame photo={sectionPhotos[4]} indexLabel="04" />
            </section>

            {/* =============================================================== */}
            {/* 05 · PRENOTA SESSIONE O RICHIEDI INFORMAZIONI                   */}
            {/* =============================================================== */}
            <section
              className="space-y-6 studio-scroll-reveal"
              aria-label="Prenota Sessione o Richiedi Informazioni"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border border-white/[0.12] bg-[#141414] p-6 sm:p-10">
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block">
                    [05 // PRENOTA O RICHIEDI INFORMAZIONI]
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB] leading-tight">
                    Prenota una sessione o chiedi allo Staff.
                  </h2>
                  <p className="text-sm text-[#888885] leading-relaxed">
                    Per prenotare una sessione o inviare una richiesta di informazioni sul tuo progetto è necessario registrarsi o accedere al proprio Account 171 Studio.
                  </p>
                </div>

                <div className="space-y-3 border-t border-white/[0.12] pt-5 font-mono text-xs">
                  <div className="flex items-start gap-2.5 text-[#EDEDEB]">
                    <MapPin className="w-4 h-4 text-[#FF4D00] shrink-0 mt-0.5" />
                    <span>Via Giuseppe La Farina 171, 98123 Messina (ME)</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleSpinningLogoToBooking}
                    className="px-5 py-3 bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-[0.14em] transition-colors duration-[140ms] flex items-center gap-2 cursor-pointer"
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
                      className="px-4 py-3 bg-[#0A0A0A] hover:border-white/30 text-[#EDEDEB] border border-white/[0.12] font-mono text-xs uppercase tracking-wider transition-colors duration-[140ms] cursor-pointer"
                    >
                      Registrati / Accedi
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate('il-mio-account')}
                      className="px-4 py-3 bg-[#0A0A0A] hover:border-white/30 text-[#EDEDEB] border border-white/[0.12] font-mono text-xs uppercase tracking-wider transition-colors duration-[140ms] cursor-pointer"
                    >
                      Il Mio Account
                    </button>
                  )}
                </div>
              </div>

              {/* Essential Info Request Form (Account Required) */}
              <form
                onSubmit={handleQuickContactSubmit}
                className="lg:col-span-7 space-y-4 border-t lg:border-t-0 lg:border-l border-white/[0.12] pt-6 lg:pt-0 lg:pl-8"
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.12] pb-3">
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#EDEDEB]">
                    Richiedi Informazioni
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#888885]">
                    {currentUser ? `ACCOUNT: ${currentUser.name}` : 'REGISTRAZIONE OBBLIGATORIA'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#888885]">
                      TIPO DI PROGETTO
                    </span>
                    <select
                      value={contactProjectType}
                      onChange={(e) => {
                        setContactProjectType(e.target.value);
                        setContactSent(false);
                      }}
                      className="w-full px-3.5 py-2.5 bg-[#0A0A0A] border border-white/[0.12] focus:border-[#FF4D00] focus:outline-none text-sm text-[#EDEDEB] font-sans"
                    >
                      <option value="Recording + Mix & Master">Recording + Mix &amp; Master</option>
                      <option value="Solo Recording">Solo Recording</option>
                      <option value="Mixing & Mastering Online">Mixing &amp; Mastering Online</option>
                      <option value="Produzione Custom / Beat">Produzione Custom / Beat</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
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
                      className="w-full px-3.5 py-2.5 bg-[#0A0A0A] border border-white/[0.12] focus:border-[#FF4D00] focus:outline-none text-sm text-[#EDEDEB] placeholder:text-[#888885]/60 font-mono"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#888885]">
                    DESCRIVI IL TUO PROGETTO *
                  </span>
                  <textarea
                    rows={4}
                    required
                    value={contactMessage}
                    onChange={(e) => {
                      setContactMessage(e.target.value);
                      setContactSent(false);
                      setContactAuthNotice(false);
                    }}
                    placeholder="Descrivi il tuo progetto (numero di tracce, genere, reference, disponibilità o domande per lo staff)..."
                    className="w-full px-3.5 py-2.5 bg-[#0A0A0A] border border-white/[0.12] focus:border-[#FF4D00] focus:outline-none text-sm text-[#EDEDEB] placeholder:text-[#888885]/60 font-sans resize-none"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={contactSending}
                    className="px-6 py-3 bg-[#FF4D00] hover:bg-[#EDEDEB] disabled:opacity-60 text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-[0.14em] transition-colors duration-[140ms] cursor-pointer"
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

              <ControlRoomPhotoFrame photo={sectionPhotos[5]} indexLabel="05" />
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
