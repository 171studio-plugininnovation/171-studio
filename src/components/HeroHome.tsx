import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import {
  ArrowRight,
  ArrowDown,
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
import { StudioLogoLockup } from './StudioLogoLockup';
import { getAssetUrl } from '../utils/assetPath';

interface HeroHomeProps {
  onNavigate: (page: PageId, pluginId?: string | null) => void;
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

export const HeroHome: React.FC<HeroHomeProps> = ({ onNavigate }) => {
  const {
    siteContent,
    updateSiteContent,
    isMaster,
    visitorCount,
    liveOnlineCount,
  } = useStudio();

  const [activeSlide, setActiveSlide] = useState(0);
  const [activePlayerTab, setActivePlayerTab] = useState<'both' | 'spotify' | 'youtube'>('both');
  const [showConfig, setShowConfig] = useState(false);

  const experienceRef = useRef<HTMLDivElement | null>(null);

  // Interactive mouse-reactive parallax for the Entry Logo
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 70, damping: 18 });
  const smoothY = useSpring(mouseY, { stiffness: 70, damping: 18 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const bgX = useTransform(smoothX, [-0.5, 0.5], [-24, 24]);
  const bgY = useTransform(smoothY, [-0.5, 0.5], [-24, 24]);

  const handleSplashMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleSplashMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const scrollToStudio = () => {
    experienceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const nextSlide = () => setActiveSlide((i) => (i + 1) % STUDIO_PHOTOS.length);
  const prevSlide = () => setActiveSlide((i) => (i - 1 + STUDIO_PHOTOS.length) % STUDIO_PHOTOS.length);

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

  return (
    <div className="relative z-10 w-full bg-[#0A0A0B] text-[#F5F5F7]">

      {/* ===================================================================== */}
      {/* 1. INTERACTIVE FULL-SCREEN ENTRY SPLASH (MOVING LOGO + ENTER CTA)     */}
      {/* ===================================================================== */}
      <section
        onMouseMove={handleSplashMouseMove}
        onMouseLeave={handleSplashMouseLeave}
        className="relative min-h-[100svh] w-full flex flex-col items-center justify-between pt-24 pb-10 px-4 sm:px-8 overflow-hidden border-b border-white/10"
        aria-label="Ingresso 171 Studio"
      >
        {/* Subtle interactive studio photo atmosphere moving with cursor */}
        <motion.div
          style={{ x: bgX, y: bgY }}
          className="absolute inset-[-4%] pointer-events-none opacity-20"
        >
          <img
            src={getAssetUrl('/assets/studio-gallery/lewitt-control-room.jpg')}
            alt=""
            className="w-full h-full object-cover scale-105 filter grayscale contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0B] via-[#0A0A0B]/70 to-[#0A0A0B]" />
        </motion.div>

        {/* Top subtle telemetry strip */}
        <div className="relative z-10 w-full max-w-6xl flex items-center justify-between text-[11px] font-mono text-neutral-400">
          <span className="uppercase tracking-widest text-neutral-300">
            171 STUDIO • MESSINA, SICILIA
          </span>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline">
              LIVE REACH: <strong className="text-white">{visitorCount.toLocaleString('it-IT')}</strong>
            </span>
            <span className="text-emerald-400 font-semibold">• {liveOnlineCount} online</span>
          </div>
        </div>

        {/* Center Floating / Mouse-Reactive 3D Logo + Enter Buttons */}
        <div className="relative z-10 flex flex-col items-center text-center max-w-3xl my-auto py-8">
          <motion.div
            style={{ rotateX, rotateY, transformPerspective: 900 }}
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            className="mb-6"
          >
            <StudioLogoLockup size="lg" onClick={scrollToStudio} />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="text-base sm:text-xl font-light text-neutral-300 max-w-xl mb-8 leading-relaxed"
          >
            {siteContent.heroTagline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={scrollToStudio}
              className="px-7 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-heading font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <span>Entra nello Studio</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('prenota-sessione')}
              className="px-6 py-3.5 rounded-lg bg-[#111113] hover:bg-white/10 text-white border border-white/15 font-heading font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
            >
              <Mic className="w-4 h-4 text-amber-400" />
              <span>Prenota Sessione</span>
            </button>
          </motion.div>
        </div>

        {/* Bottom scroll cue */}
        <button
          type="button"
          onClick={scrollToStudio}
          className="relative z-10 text-[11px] font-mono uppercase tracking-[0.25em] text-neutral-500 hover:text-amber-400 transition-colors flex items-center gap-2 cursor-pointer"
        >
          <span>Scorri per scoprire</span>
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
        </button>
      </section>

      {/* ===================================================================== */}
      {/* 2. STUDIO EXPERIENCE CONTENT                                          */}
      {/* ===================================================================== */}
      <div
        ref={experienceRef}
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-16 sm:space-y-20"
      >

        {/* 01 · PRENOTA SESSIONE (IN STUDIO & ONLINE) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-2xl bg-[#111113] border border-white/10 overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-amber-400 uppercase tracking-widest">
                <span>01 · PRENOTA SESSIONE</span>
                <span className="text-neutral-500">MESSINA &amp; ONLINE</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-heading font-black text-white tracking-tight leading-[1.05]">
                Recording, Mix &amp; Master con il fonico al tuo fianco.
              </h2>
              <p className="text-sm text-neutral-400 font-light leading-relaxed max-w-xl">
                Ambiente acusticamente trattato senza vetro isolante, RØDE NT1-A e Lewitt RAY inclusi a 0€ e pacchetti trasparenti per singoli, EP e produzioni su misura.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                {[
                  { label: 'Rec Oraria', value: '20€/h' },
                  { label: 'Mix & Master', value: '60€ (1h REC)' },
                  { label: 'Pack 4 Ore', value: '90€' },
                  { label: 'Brano Completo', value: 'Da 150€' },
                ].map((rate) => (
                  <div key={rate.label} className="p-3 rounded-lg bg-[#0A0A0B] border border-white/10">
                    <span className="text-[10px] font-mono uppercase text-neutral-500 block">{rate.label}</span>
                    <span className="text-sm font-mono font-bold text-white mt-0.5 block">{rate.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('prenota-sessione')}
                className="px-6 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-heading font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Scegli Data &amp; Servizio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('chi-siamo')}
                className="px-5 py-3 rounded-lg bg-[#0A0A0B] hover:bg-white/5 text-neutral-300 border border-white/10 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Vedi Gear &amp; Regia
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#0A0A0B] border-t lg:border-t-0 lg:border-l border-white/10">
            <img
              src={getAssetUrl('/assets/studio-gallery/sessione-regia.jpg')}
              alt="171 Studio Messina - Sessione in Regia"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* 02 · I NOSTRI LAVORI SU YOUTUBE E SPOTIFY (AL POSTO DEI PLUGIN) */}
        <section className="space-y-6" aria-label="I Nostri Lavori su YouTube e Spotify">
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
            <div className="p-4 rounded-xl bg-[#111113] border border-amber-500/30 grid grid-cols-1 sm:grid-cols-2 gap-3">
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
            </div>
          )}

          <div className={`grid gap-6 ${activePlayerTab === 'both' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
            {(activePlayerTab === 'both' || activePlayerTab === 'spotify') && (
              <div className="rounded-2xl bg-[#111113] border border-white/10 p-5 space-y-4">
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
              <div className="rounded-2xl bg-[#111113] border border-white/10 p-5 space-y-4">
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

        {/* 03 · SWIPEABLE INTERACTIVE STUDIO CAROUSEL */}
        <section className="space-y-5" aria-label="Carosello Studio 171 Messina">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-amber-400 block mb-1">
                03 · LO STUDIO DAL VIVO (TRASCINA O SCORRI)
              </span>
              <h2 className="text-3xl sm:text-4xl font-heading font-black text-white tracking-tight">
                {STUDIO_PHOTOS[activeSlide].title}
              </h2>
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

          {/* Drag / Swipe Carousel Viewport */}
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
              {STUDIO_PHOTOS.map((photo) => (
                <div key={photo.src} className="w-full shrink-0 aspect-[16/9] sm:aspect-[21/9] relative bg-[#0A0A0B]">
                  <img
                    src={getAssetUrl(photo.src)}
                    alt={`171 Studio Messina - ${photo.title}`}
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/70 via-transparent to-transparent pointer-events-none" />
                </div>
              ))}
            </motion.div>
          </div>

          {/* Dot / Thumbnail indicators */}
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

        {/* 04 · THE GOD CYPHER ALBUM */}
        <section className="rounded-2xl bg-[#111113] border border-white/10 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={getAssetUrl('/assets/the-god-cypher/covers/cover-front.webp')}
              alt="The God Cypher"
              loading="lazy"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover border border-white/15 shrink-0"
            />
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono uppercase tracking-widest text-red-400 font-bold">
                04 · ALBUM UFFICIALE 14 TRACCE
              </span>
              <h3 className="text-2xl font-heading font-black text-white">
                The God Cypher
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 font-light max-w-lg">
                Ascolta le anteprime originali o acquista e ascolta l'album su Spotify, Apple Music, iTunes e Amazon.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('the-god-cypher')}
            className="w-full md:w-auto px-6 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-heading font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <span>Esplora Album</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* 05 · STRUMENTI, STUDIO & AREA CLIENTE */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              id: 'strumenti-online' as PageId,
              title: 'Strumenti Online',
              subtitle: 'Key & BPM Finder nel browser',
              icon: Sliders,
            },
            {
              id: 'chi-siamo' as PageId,
              title: 'Studio & Gear Locker',
              subtitle: 'Hardware, microfoni e filosofia',
              icon: Users,
            },
            {
              id: 'il-mio-account' as PageId,
              title: 'Area Cliente',
              subtitle: 'Prenotazioni, file e voucher',
              icon: User,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="group flex items-center justify-between p-4 rounded-xl bg-[#111113] border border-white/10 hover:border-amber-400/40 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#0A0A0B] border border-white/10 flex items-center justify-center text-neutral-400 group-hover:text-amber-400 transition-colors shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-heading font-bold text-white truncate">{item.title}</p>
                    <p className="text-[11px] font-mono text-neutral-500 truncate">{item.subtitle}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-600 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            );
          })}
        </section>

      </div>
    </div>
  );
};
