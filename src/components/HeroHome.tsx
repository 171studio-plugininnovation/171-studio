import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Mic,
  Disc,
  Sliders,
  Users,
  User,
  ChevronRight,
  ChevronLeft,
  Youtube,
  ExternalLink,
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

const STUDIO_PHOTOS = [
  {
    src: '/assets/studio-gallery/lewitt-control-room.jpg',
    title: 'Regia & Microfono Lewitt',
    caption: 'Control room acusticamente trattata con monitoraggio Kali LP-6 e Auratone',
  },
  {
    src: '/assets/studio-gallery/apollo-twin-x.jpg',
    title: 'Universal Audio Apollo Twin X',
    caption: 'Conversione a 192 kHz e preamplificatori Unison per riprese vocali cristalline',
  },
  {
    src: '/assets/studio-gallery/rode-nt1a-regia.jpg',
    title: 'Postazione RØDE NT1-A Signature',
    caption: 'Ripresa vocale diretta senza vetro isolante per feedback immediato col fonico',
  },
  {
    src: '/assets/studio-gallery/sessione-regia.jpg',
    title: 'Sessione Mix & Master in Regia',
    caption: 'Workflow ibrido analogico/digitale calibrato sulle produzioni 171 Studio',
  },
  {
    src: '/assets/studio-gallery/production-desk.jpg',
    title: 'Production Desk & Controller MIDI',
    caption: 'Postazione dedicata per beatmaking, arrangiamento e sound design su misura',
  },
  {
    src: '/assets/studio-gallery/microfoni-studio.jpg',
    title: 'Parco Microfoni 171 Studio',
    caption: 'RØDE NT1-A e Lewitt RAY inclusi in ogni sessione senza sovrapprezzo',
  },
  {
    src: '/assets/studio-gallery/lounge-messina.jpg',
    title: 'Area Lounge Vista Messina',
    caption: 'Spazio relax riservato agli artisti tra una take e l\'altra',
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
  } = useStudio();

  // Only show the landing gate initially; clicking "Entra nel Sito" plays the cinematic portal transition
  const [internalHasEntered, setInternalHasEntered] = useState(false);
  const hasEntered = controlledHasEntered ?? internalHasEntered;
  const [isEntering, setIsEntering] = useState(false);
  const [isBookingTransition, setIsBookingTransition] = useState(false);

  const [activeSlide, setActiveSlide] = useState(0);
  const [activePlayerTab, setActivePlayerTab] = useState<'both' | 'spotify' | 'youtube'>('both');
  const [showConfig, setShowConfig] = useState(false);
  const [isSpotifyPlaying, setIsSpotifyPlaying] = useState<boolean>(() =>
    Boolean((window as unknown as { __spotifyIsPlaying?: boolean }).__spotifyIsPlaying)
  );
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
    }, 650);
  };

  const handleSpinningLogoToBooking = () => {
    setIsBookingTransition(true);
    window.setTimeout(() => {
      setIsBookingTransition(false);
      onNavigate('prenota-sessione');
    }, 1050);
  };

  const nextSlide = () => setActiveSlide((i) => (i + 1) % STUDIO_PHOTOS.length);
  const prevSlide = () => setActiveSlide((i) => (i - 1 + STUDIO_PHOTOS.length) % STUDIO_PHOTOS.length);

  const handleSpotlightPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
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

  return (
    <div className="relative z-10 w-full bg-[#0A0A0B] text-[#F5F5F7]">

      {/* SPINNING 3D 171 LOGO LOADING TRANSITION TO BOOKING */}
      <AnimatePresence>
        {isBookingTransition && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-[150] bg-[#0A0A0B]/95 backdrop-blur-xl flex flex-col items-center justify-center gap-4"
          >
            <Logo3D size="sm" spinSpeed={2.8} />
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-amber-400">
              Apertura Desk Prenotazioni...
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* PHASE 1: CLEAN INTERACTIVE LANDING ("ENTRA NEL SITO" + PORTAL)        */}
      {/* ===================================================================== */}
      <AnimatePresence mode="wait">
        {!hasEntered ? (
          <motion.section
            ref={landingSectionRef}
            key="landing-curtain"
            initial={{ opacity: 1, scale: 1 }}
            animate={isEntering ? { opacity: 0, scale: 1.18, filter: 'blur(8px)' } : { opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between pt-5 pb-6 px-4 sm:pt-8 sm:pb-8 sm:px-8 overflow-hidden"
            aria-label="Ingresso 171 Studio"
          >
            {/* Interactive 3D Spline background (when .splinecode URL is configured) */}
            {splineLandingUrl && (
              <SplineScene
                sceneUrl={splineLandingUrl}
                className="absolute inset-0 w-full h-full z-0"
              />
            )}

            {/* Giant GPU-accelerated 33 RPM vinyl strictly in z-0 background, centered on 171 STUDIO */}
            <div
              className={`absolute inset-0 z-0 pointer-events-none overflow-hidden transition-opacity duration-1000 ${
                isSpotifyPlaying ? 'opacity-55' : 'opacity-22'
              }`}
              aria-hidden="true"
            >
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: vinylCenter ? `${vinylCenter.x}px` : '50%',
                  top: vinylCenter ? `${vinylCenter.y}px` : '40%',
                }}
              >
                <div
                  className="relative w-[170vmax] h-[170vmax] rounded-full will-change-transform animate-spin"
                  style={{
                    animationDuration: '24s',
                    animationTimingFunction: 'linear',
                    animationPlayState: isSpotifyPlaying ? 'running' : 'paused',
                    backgroundImage: `
                      conic-gradient(from 25deg, transparent 0deg, rgba(245,158,11,0.12) 38deg, rgba(255,255,255,0.05) 55deg, transparent 92deg, transparent 180deg, rgba(245,158,11,0.09) 218deg, rgba(255,255,255,0.03) 235deg, transparent 272deg),
                      repeating-radial-gradient(circle at center, rgba(255,255,255,0.032) 0px, rgba(255,255,255,0.032) 1px, rgba(10,10,11,0.94) 1px, rgba(10,10,11,0.94) 4px)
                    `,
                  }}
                >
                  <div className="absolute inset-[18%] rounded-full border border-white/[0.04]" />
                  <div className="absolute inset-[30%] rounded-full border border-amber-500/10" />
                  <div className="absolute inset-[40%] rounded-full border border-amber-400/20" />
                </div>
              </div>
            </div>

            {/* Subtle ambient studio grid (no duplicate photos) */}
            <div
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 50% 45%, rgba(245, 158, 11, 0.14) 0%, rgba(10, 10, 11, 0) 58%)',
              }}
            />

            {/* Top telemetry bar (preserves LIVE REACH for E2E verification) */}
            <div className="relative z-10 w-full max-w-6xl flex items-center justify-between text-[11px] font-mono text-neutral-400">
              <span className="uppercase tracking-widest text-neutral-300">
                171 STUDIO • STUDIO DI REGISTRAZIONE MESSINA
              </span>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline">
                  LIVE REACH: <strong className="text-white">{visitorCount.toLocaleString('it-IT')}</strong>
                </span>
                <span className="text-emerald-400 font-semibold">• {liveOnlineCount} online</span>
              </div>
            </div>

            {/* Center 3D Metallic Logo + Enter CTA */}
            <div className="relative z-20 flex flex-col items-center text-center w-full max-w-2xl my-auto py-2 sm:py-4">
              <div ref={logoWrapRef} className="mb-2 sm:mb-3 flex items-center justify-center">
                <Logo3D size="lg" spinSpeed={0.55} onClick={handleEnterSite} />
              </div>

              <p className="text-base sm:text-2xl font-heading font-black uppercase tracking-wider text-white max-w-xs sm:max-w-lg mb-5 sm:mb-8 px-2 leading-snug">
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
                className="px-6 py-3.5 sm:px-8 sm:py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-heading font-black text-xs sm:text-sm uppercase tracking-[0.18em] transition-all flex items-center gap-2.5 cursor-pointer active:scale-[0.98]"
              >
                <span>Entra nel Sito</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="mt-4 sm:mt-5 w-full flex justify-center">
                <AudioVisualizer interactive={true} instanceId="landing-spotify" autoPlay={true} hideMenu={true} />
              </div>
            </div>

            <h1 className="sr-only">171 Studio Messina — Studio di Registrazione, Mix e Master</h1>
            <span className="relative z-10 text-[10px] font-mono uppercase tracking-[0.25em] text-neutral-400 text-center">
              STUDIO DI REGISTRAZIONE • MIX &amp; MASTER • MESSINA
            </span>
          </motion.section>
        ) : (
          /* ================================================================= */
          /* PHASE 2: INSIDE THE STUDIO (SECTIONS REVEALED AFTER TRANSITION)   */
          /* ================================================================= */
          <motion.div
            key="studio-inside"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 space-y-20"
          >
            {/* Hidden-safe LIVE REACH mirror inside phase 2 too */}
            <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500 border-b border-white/10 pb-3">
              <span>171 STUDIO • MESSINA, SICILIA</span>
              <span>
                LIVE REACH: <strong className="text-neutral-200">{visitorCount.toLocaleString('it-IT')}</strong> •{' '}
                <span className="text-emerald-400">{liveOnlineCount} online</span>
              </span>
            </div>

            {/* 01 · IL NOSTRO STUDIO (UNIQUE SWIPEABLE PHOTO CAROUSEL — ZERO DUPLICATES) */}
            <section className="space-y-5 studio-scroll-reveal" aria-label="Il Nostro Studio">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-400 block mb-1">
                    01 · IL NOSTRO STUDIO
                  </span>
                  <h1 className="text-3xl sm:text-5xl font-heading font-black text-white tracking-tight">
                    {STUDIO_PHOTOS[activeSlide].title}
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-400 font-light mt-1">
                    {STUDIO_PHOTOS[activeSlide].caption}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevSlide}
                    className="p-2.5 rounded-lg bg-[#111113] border border-white/10 hover:border-amber-400/50 text-white transition-colors cursor-pointer"
                    aria-label="Foto precedente"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono text-neutral-400 px-2">
                    {activeSlide + 1} / {STUDIO_PHOTOS.length}
                  </span>
                  <button
                    type="button"
                    onClick={nextSlide}
                    className="p-2.5 rounded-lg bg-[#111113] border border-white/10 hover:border-amber-400/50 text-white transition-colors cursor-pointer"
                    aria-label="Foto successiva"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111113] select-none cursor-grab active:cursor-grabbing">
                <motion.div
                  className="flex"
                  animate={{ x: `-${activeSlide * 100}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -50 || info.velocity.x < -300) {
                      nextSlide();
                    } else if (info.offset.x > 50 || info.velocity.x > 300) {
                      prevSlide();
                    }
                  }}
                >
                  {STUDIO_PHOTOS.map((photo, idx) => (
                    <div key={photo.src} className="w-full shrink-0 aspect-[16/9] sm:aspect-[21/9] relative bg-[#0A0A0B]">
                      <img
                        src={getAssetUrl(photo.src)}
                        alt={`171 Studio Messina - ${photo.title}`}
                        width={1280}
                        height={720}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        fetchPriority={idx === 0 ? 'high' : 'auto'}
                        draggable={false}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/70 via-transparent to-transparent pointer-events-none" />
                    </div>
                  ))}
                </motion.div>
              </div>

              <div className="flex items-center justify-center gap-2 pt-1">
                {STUDIO_PHOTOS.map((photo, idx) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === activeSlide ? 'w-8 bg-amber-400' : 'w-2 bg-white/20 hover:bg-white/40'
                    }`}
                    aria-label={`Mostra ${photo.title}`}
                  />
                ))}
              </div>
            </section>

            {/* 02 · I NOSTRI LAVORI (SPOTIFY & YOUTUBE) */}
            <section className="space-y-6 studio-scroll-reveal" aria-label="I Nostri Lavori su YouTube e Spotify">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-400 block mb-1">
                    02 · PORTAFOGLIO &amp; PRODUZIONI
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-heading font-black text-white tracking-tight">
                    I Nostri Lavori su Spotify &amp; YouTube
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['both', 'spotify', 'youtube'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActivePlayerTab(tab)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                        activePlayerTab === tab
                          ? 'bg-amber-500 text-black border-amber-400 font-bold'
                          : 'bg-[#111113] text-neutral-300 border-white/10 hover:border-white/25'
                      }`}
                    >
                      {tab === 'both' ? 'Tutti' : tab === 'spotify' ? 'Spotify' : 'YouTube'}
                    </button>
                  ))}

                  {isMaster && (
                    <button
                      type="button"
                      onClick={() => setShowConfig((v) => !v)}
                      className="p-2 rounded-lg bg-[#111113] border border-white/10 text-neutral-400 hover:text-amber-400 cursor-pointer"
                      title="Configura ID Playlist (Solo Master)"
                      aria-label="Configura playlist"
                    >
                      <Settings2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {showConfig && isMaster && (
                <div className="p-4 rounded-xl bg-[#111113] border border-amber-500/30 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={siteContent.spotifyPlaylistId || ''}
                    onChange={(e) => updateSiteContent({ spotifyPlaylistId: e.target.value.trim() })}
                    placeholder="ID Playlist Spotify"
                    className="w-full px-3 py-2 rounded-lg bg-[#0A0A0B] border border-white/10 text-xs text-white font-mono"
                  />
                  <input
                    type="text"
                    value={siteContent.youtubePlaylistId || ''}
                    onChange={(e) => updateSiteContent({ youtubePlaylistId: e.target.value.trim() })}
                    placeholder="ID Playlist YouTube"
                    className="w-full px-3 py-2 rounded-lg bg-[#0A0A0B] border border-white/10 text-xs text-white font-mono"
                  />
                  <input
                    type="text"
                    value={splineLandingUrl}
                    onChange={(e) => updateSiteContent({ splineLandingUrl: e.target.value.trim() } as Record<string, unknown>)}
                    placeholder="URL Scena Spline (.splinecode)"
                    className="w-full px-3 py-2 rounded-lg bg-[#0A0A0B] border border-white/10 text-xs text-white font-mono"
                  />
                </div>
              )}

              <div className={`grid gap-6 ${activePlayerTab === 'both' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
                {(activePlayerTab === 'both' || activePlayerTab === 'spotify') && (
                  <div
                    onPointerMove={handleSpotlightPointerMove}
                    className="rounded-2xl bg-[#111113] border border-white/10 p-5 space-y-4 studio-spotlight-card"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Disc className="w-5 h-5 text-emerald-400" />
                        <div>
                          <h3 className="text-base font-heading font-bold text-white">Spotify Playlist</h3>
                          <p className="text-[11px] font-mono text-neutral-400">Uscite &amp; Master 171 Studio</p>
                        </div>
                      </div>
                      <a
                        href={`https://open.spotify.com/playlist/${spotifyId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-300 hover:text-black border border-emerald-500/30 text-xs font-mono uppercase transition-colors"
                      >
                        <span>Apri App</span>
                        <ExternalLink className="w-3.5 h-3.5" />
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
                      className="rounded-xl border border-white/10"
                    />
                  </div>
                )}

                {(activePlayerTab === 'both' || activePlayerTab === 'youtube') && (
                  <div
                    onPointerMove={handleSpotlightPointerMove}
                    className="rounded-2xl bg-[#111113] border border-white/10 p-5 space-y-4 studio-spotlight-card"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Youtube className="w-5 h-5 text-red-500" />
                        <div>
                          <h3 className="text-base font-heading font-bold text-white">YouTube Video Playlist</h3>
                          <p className="text-[11px] font-mono text-neutral-400">Videoclip Ufficiali &amp; Sessioni</p>
                        </div>
                      </div>
                      <a
                        href={`https://www.youtube.com/playlist?list=${youtubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/15 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30 text-xs font-mono uppercase transition-colors"
                      >
                        <span>Guarda</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <div className="aspect-video w-full rounded-xl overflow-hidden border border-white/10 bg-[#0A0A0B]">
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
                )}
              </div>
            </section>

            {/* 03 · MIX PRIMA & DOPO (3 EXAMPLES: PRIMA / DOPO) */}
            <div className="studio-scroll-reveal">
              <MixBeforeAfterSection />
            </div>

            {/* 04 · CONVERSION CTA WITH SPINNING LOGO TO BOOKING */}
            <section
              onPointerMove={handleSpotlightPointerMove}
              className="rounded-2xl bg-[#111113] border border-amber-500/30 p-8 sm:p-12 text-center space-y-6 studio-scroll-reveal studio-spotlight-card"
            >
              <span className="text-xs font-mono uppercase tracking-[0.25em] text-amber-400 block">
                171 STUDIO • MESSINA &amp; ONLINE
              </span>
              <h2 className="text-3xl sm:text-5xl font-heading font-black text-white tracking-tight max-w-2xl mx-auto leading-[1.08]">
                Ora che hai sentito la differenza, sei pronto a prenotare la tua sessione?
              </h2>
              <p className="text-sm text-neutral-400 font-light max-w-xl mx-auto">
                Registrazione vocale, Mix &amp; Master con 1h REC inclusa, microfoni RØDE NT1-A e Lewitt RAY inclusi e preventivo su misura gratuito.
              </p>

              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={handleSpinningLogoToBooking}
                  className="px-8 py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-heading font-black text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center gap-2.5 cursor-pointer active:scale-[0.98]"
                >
                  <Mic className="w-4 h-4" />
                  <span>Prenota la Tua Sessione Ora</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>

            {/* 05 · QUICK ACCESS TO DEDICATED SECTIONS */}
            <section className="grid grid-cols-1 sm:grid-cols-4 gap-3 studio-scroll-reveal">
              {[
                { id: 'the-god-cypher' as PageId, title: 'The God Cypher', subtitle: 'Album 14 tracce', icon: Disc },
                { id: 'strumenti-online' as PageId, title: 'Strumenti Online', subtitle: 'Key & BPM Finder', icon: Sliders },
                { id: 'chi-siamo' as PageId, title: 'Studio & Gear', subtitle: 'Hardware & Filosofia', icon: Users },
                { id: 'il-mio-account' as PageId, title: 'Area Cliente', subtitle: 'Prenotazioni & File', icon: User },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    onPointerMove={handleSpotlightPointerMove}
                    className="group flex items-center justify-between p-4 rounded-xl bg-[#111113] border border-white/10 hover:border-amber-400/40 transition-colors cursor-pointer text-left studio-spotlight-card"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 text-neutral-400 group-hover:text-amber-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-heading font-bold text-white truncate">{item.title}</p>
                        <p className="text-[11px] font-mono text-neutral-500 truncate">{item.subtitle}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-600 group-hover:text-white shrink-0" />
                  </button>
                );
              })}
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
