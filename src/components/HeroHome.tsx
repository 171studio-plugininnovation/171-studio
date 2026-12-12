import React, { useState } from 'react';
import {
  ArrowRight,
  Mic,
  Cpu,
  Disc,
  Sliders,
  Users,
  User,
  ChevronRight,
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

export const HeroHome: React.FC<HeroHomeProps> = ({ onNavigate }) => {
  const {
    siteContent,
    updateSiteContent,
    isMaster,
    visitorCount,
    liveOnlineCount,
  } = useStudio();

  const [showEmbeddedPlayers, setShowEmbeddedPlayers] = useState(false);
  const [showConfig, setShowConfig] = useState(false);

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
    <div className="relative z-10 w-full min-h-[calc(100vh-5rem)] flex flex-col justify-between pt-20 sm:pt-24 pb-14 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8 sm:space-y-10">

      {/* 1. MINIMAL STUDIO STATUS BAR */}
      <div className="w-full rounded-full bg-neutral-950/75 border border-neutral-800/80 backdrop-blur-xl px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-neutral-200 font-semibold tracking-wider uppercase">
            171 STUDIO MESSINA
          </span>
          <span className="text-neutral-700 hidden sm:inline">/</span>
          <span className="text-neutral-400 hidden md:inline">
            Recording • Mix &amp; Master • DSP Lab
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-neutral-400 hidden sm:inline">
            LIVE REACH: <strong className="text-neutral-200">{visitorCount.toLocaleString('it-IT')}</strong>
          </span>
          <span className="text-neutral-700 hidden sm:inline">•</span>
          <span className="text-emerald-400 font-semibold">{liveOnlineCount} online</span>
          <button
            type="button"
            onClick={() => onNavigate('prenota-sessione')}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <span>Prenota</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* 2. ESSENTIAL HERO LOCKUP */}
      <section className="flex flex-col items-center text-center pt-2">
        <div className="my-2 flex justify-center">
          <StudioLogoLockup
            size="hero"
            onClick={() => onNavigate('prenota-sessione')}
          />
        </div>

        <p className="text-base sm:text-xl font-light text-neutral-300 max-w-xl mt-1 mb-5 tracking-tight">
          {siteContent.heroTagline}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('prenota-sessione')}
            className="px-7 py-3.5 rounded-full bg-amber-500 hover:bg-amber-400 text-black font-heading font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <Mic className="w-4 h-4" />
            <span>Prenota Sessione</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('plugin-innovation')}
            className="px-6 py-3.5 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-white border border-neutral-700 hover:border-amber-500/50 font-heading font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
          >
            <Cpu className="w-4 h-4 text-amber-400" />
            <span>I 4 Plugin Gratis</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('the-god-cypher')}
            className="px-5 py-3.5 rounded-full bg-neutral-950/80 hover:bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800 hover:border-red-500/40 font-heading font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
          >
            <Disc className="w-4 h-4 text-red-400" />
            <span>The God Cypher</span>
          </button>
        </div>
      </section>

      {/* 3. PRIMARY DESTINATIONS IN STRICT ORDER: 01 PRENOTA -> 02 PLUGIN -> 03 ALBUM */}
      <section className="space-y-4" aria-label="Funzioni Principali">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">

          {/* 01. PRENOTA SESSIONE */}
          <button
            type="button"
            onClick={() => onNavigate('prenota-sessione')}
            className="group text-left p-6 sm:p-7 rounded-3xl bg-neutral-950/90 border border-amber-500/45 hover:border-amber-400 transition-all duration-300 flex flex-col justify-between gap-6 cursor-pointer shadow-xl"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                  01 • STUDIO RECORDING
                </span>
                <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:bg-amber-500 group-hover:text-black transition-colors">
                  <Mic className="w-5 h-5" />
                </div>
              </div>
              <h2 className="text-2xl font-heading font-black text-white group-hover:text-amber-300 transition-colors">
                Prenota Sessione
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed">
                Recording vocale, mix e master a Messina. Scegli fascia oraria, microfono e conferma subito.
              </p>
            </div>

            <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between text-xs font-mono uppercase tracking-wider text-amber-400">
              <span>Da 20€/h • Apri Calendario</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* 02. 171PLUGININNOVATION */}
          <button
            type="button"
            onClick={() => onNavigate('plugin-innovation')}
            className="group text-left p-6 sm:p-7 rounded-3xl bg-neutral-950/90 border border-neutral-800 hover:border-amber-500/50 transition-all duration-300 flex flex-col justify-between gap-6 cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold">
                  02 • SUITE DSP FREEWARE
                </span>
                <div className="w-10 h-10 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 group-hover:border-amber-500/50 transition-colors">
                  <Cpu className="w-5 h-5" />
                </div>
              </div>
              <h2 className="text-2xl font-heading font-black text-white group-hover:text-amber-300 transition-colors">
                171PluginInnovation
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed">
                4 processori C++20 gratuiti per Windows VST3 e macOS AU: RealTune, EasyVoice, CleanReso e PerfectPre.
              </p>
            </div>

            <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between text-xs font-mono uppercase tracking-wider text-neutral-300 group-hover:text-amber-300">
              <span>Apri i 4 Plugin</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* 03. THE GOD CYPHER */}
          <button
            type="button"
            onClick={() => onNavigate('the-god-cypher')}
            className="group text-left p-6 sm:p-7 rounded-3xl bg-neutral-950/90 border border-neutral-800 hover:border-red-500/50 transition-all duration-300 flex flex-col justify-between gap-6 cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 font-bold">
                  03 • ALBUM UFFICIALE
                </span>
                <div className="w-10 h-10 rounded-2xl overflow-hidden border border-red-500/40 shrink-0">
                  <img
                    src={getAssetUrl('/assets/the-god-cypher/covers/cover-front.webp')}
                    alt="The God Cypher"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <h2 className="text-2xl font-heading font-black text-white group-hover:text-red-400 transition-colors">
                The God Cypher
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed">
                14 tracce prodotte a 171 Studio. Ascolta le anteprime o acquista l'album sulle piattaforme digitali.
              </p>
            </div>

            <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between text-xs font-mono uppercase tracking-wider text-neutral-300 group-hover:text-red-400">
              <span>Esplora Album</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        </div>

        {/* 04. SECONDARY DESTINATIONS ("IL RESTO") */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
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
              subtitle: 'Download plugin, ordini e voucher',
              icon: User,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="group flex items-center justify-between p-4 rounded-2xl bg-neutral-950/75 border border-neutral-800/80 hover:border-neutral-700 transition-all cursor-pointer text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 group-hover:text-amber-400 transition-colors shrink-0">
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
        </div>
      </section>

      {/* 4. COMPACT PORTFOLIO BAR (SPOTIFY & YOUTUBE ON DEMAND) */}
      <section className="rounded-3xl bg-neutral-950/75 border border-neutral-800/80 p-5 sm:p-6 space-y-4" aria-label="I Nostri Lavori">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
              PRODUZIONI &amp; PLAYLIST
            </span>
            <h3 className="text-lg font-heading font-bold text-white">
              I Nostri Lavori
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://open.spotify.com/playlist/${spotifyId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono uppercase tracking-wider transition-colors"
            >
              <Disc className="w-3.5 h-3.5" />
              <span>Spotify</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <a
              href={`https://www.youtube.com/playlist?list=${youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-red-600/10 hover:bg-red-600/20 text-red-300 border border-red-600/30 text-xs font-mono uppercase tracking-wider transition-colors"
            >
              <Youtube className="w-3.5 h-3.5" />
              <span>YouTube</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              type="button"
              onClick={() => setShowEmbeddedPlayers((v) => !v)}
              className="px-3.5 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
            >
              {showEmbeddedPlayers ? 'Nascondi Player' : 'Apri Player Qui'}
            </button>

            {isMaster && (
              <button
                type="button"
                onClick={() => setShowConfig((v) => !v)}
                className="p-2 rounded-full text-neutral-500 hover:text-amber-400 hover:bg-neutral-900 transition-colors cursor-pointer"
                title="Configura ID Playlist (Solo Master)"
                aria-label="Configura playlist"
              >
                <Settings2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {showConfig && isMaster && (
          <div className="p-4 rounded-2xl bg-neutral-900/90 border border-amber-500/30 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={siteContent.spotifyPlaylistId || ''}
              onChange={(e) => updateSiteContent({ spotifyPlaylistId: e.target.value.trim() })}
              placeholder="ID Playlist Spotify"
              className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white font-mono"
            />
            <input
              type="text"
              value={siteContent.youtubePlaylistId || ''}
              onChange={(e) => updateSiteContent({ youtubePlaylistId: e.target.value.trim() })}
              placeholder="ID Playlist YouTube"
              className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white font-mono"
            />
          </div>
        )}

        {showEmbeddedPlayers && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
            <iframe
              title="171 Studio Spotify Playlist"
              src={`https://open.spotify.com/embed/playlist/${spotifyId}?utm_source=generator&theme=0`}
              width="100%"
              height="352"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="rounded-2xl border border-neutral-800"
            />
            <div className="aspect-video w-full rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-900">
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
      </section>

      {/* 5. COMPACT REAL STUDIO PHOTO STRIP */}
      <section className="space-y-3" aria-label="Lo Studio a Messina">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
              MESSINA • REGIA &amp; SALA RIPRESA
            </span>
            <h3 className="text-lg font-heading font-bold text-white">
              Lo Studio dal Vivo
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('chi-siamo')}
            className="text-xs font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
          >
            <span>Vedi Tutto</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { src: '/assets/studio-gallery/apollo-twin-x.jpg', alt: '171 Studio Messina - Universal Audio Apollo Twin X' },
            { src: '/assets/studio-gallery/rode-nt1a-regia.jpg', alt: '171 Studio Messina - Microfono RØDE NT1-A e Regia' },
            { src: '/assets/studio-gallery/lewitt-control-room.jpg', alt: '171 Studio Messina - Microfono Lewitt e Monitor Kali LP-6' },
            { src: '/assets/studio-gallery/lounge-messina.jpg', alt: '171 Studio Messina - Sala Lounge con Vista su Messina' },
          ].map((photo) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => onNavigate('chi-siamo')}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-neutral-800/80 hover:border-amber-500/40 bg-neutral-950 cursor-pointer"
            >
              <img
                src={getAssetUrl(photo.src)}
                alt={photo.alt}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </button>
          ))}
        </div>
      </section>

    </div>
  );
};
