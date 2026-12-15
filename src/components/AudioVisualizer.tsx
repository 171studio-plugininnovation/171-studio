import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Repeat,
  Volume2,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { useSpotifyPlayer } from '../context/SpotifyPlayerContext';

interface AudioVisualizerProps {
  interactive?: boolean;
  instanceId?: string;
  autoPlay?: boolean;
  hideMenu?: boolean;
}

const SpotifyLogoIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
  </svg>
);

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  interactive = true,
  autoPlay = false,
  hideMenu = false,
}) => {
  const { isMaster } = useStudio();
  const { isPlaying, spotifyDirectUrl, togglePlay, ensurePlaying } = useSpotifyPlayer();

  const [isExpanded, setIsExpanded] = useState(false);
  const [repeatNotice, setRepeatNotice] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [meterBars, setMeterBars] = useState<number[]>([
    12, 10, 14, 8, 11, 13, 9, 12, 10, 14, 8, 11, 13, 9, 10, 12,
  ]);

  const didTriggerAutoPlayRef = React.useRef(false);
  useEffect(() => {
    if (autoPlay && !didTriggerAutoPlayRef.current) {
      didTriggerAutoPlayRef.current = true;
      ensurePlaying();
    }
  }, [autoPlay, ensurePlaying]);

  // Dynamic Studio VU Meter Animation: only runs while actively playing
  useEffect(() => {
    if (!isPlaying) {
      setMeterBars([10, 14, 12, 8, 13, 10, 15, 11, 9, 13, 12, 8, 14, 10, 12, 9]);
      return;
    }

    let phase = 0;
    const interval = window.setInterval(() => {
      phase += 0.25;
      setMeterBars((prev) =>
        prev.map((_, idx) => {
          const bassBoost = idx < 6 ? Math.sin(phase * 2.2) * 35 : 0;
          const snareBoost = idx >= 6 && idx < 12 ? Math.cos(phase * 2.2) * 35 : 0;
          const trebleBoost = idx >= 12 ? Math.sin(phase * 4.4) * 25 : 0;
          const noise = (Math.random() - 0.5) * 28;
          const height = 48 + bassBoost + snareBoost + trebleBoost + noise + (idx % 4) * 6;
          return Math.round(Math.min(100, Math.max(20, height)));
        })
      );
    }, 75);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleTogglePlay = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    togglePlay();
  };

  const handleRepeatClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRepeatNotice(true);
    setTimeout(() => setRepeatNotice(false), 3500);
  };

  return (
    <div className="relative">
      {/* COMPACT CAPSULE BAR */}
      <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-neutral-950/90 border border-amber-500/35 backdrop-blur-md shadow-lg shadow-black/60 group">
        {/* SPOTIFY LOGO & "THE GOD CYPHER" TITLE: Clicking toggles Play & Pause! */}
        <button
          type="button"
          onClick={handleTogglePlay}
          className="flex items-center gap-1.5 text-xs text-amber-400 font-mono hover:text-amber-300 transition-colors cursor-pointer group/disc focus:outline-none"
          title={
            isPlaying
              ? 'Clicca per mettere in Pausa (Album The God Cypher)'
              : 'Clicca per Avviare la Riproduzione (Album The God Cypher)'
          }
          aria-label={isPlaying ? 'Pausa The God Cypher' : 'Riproduci The God Cypher'}
        >
          <div className="relative flex items-center justify-center">
            <SpotifyLogoIcon
              className={`w-4 h-4 text-[#1DB954] transition-transform ${
                isPlaying ? 'scale-105' : 'opacity-90 group-hover/disc:scale-105'
              }`}
            />
          </div>
          <span className="hidden xl:inline tracking-wider font-bold uppercase text-[11px] text-white group-hover/disc:text-amber-300">
            THE GOD CYPHER
          </span>
        </button>

        {/* DYNAMIC SPECTRUM VU METER */}
        <button
          type="button"
          onClick={handleTogglePlay}
          className="flex items-end gap-0.5 sm:gap-1 h-5 w-18 sm:w-26 px-1 cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
          aria-label={
            isPlaying ? 'VU Meter attivo - Clicca per Pausa' : 'VU Meter a riposo - Clicca per Avviare'
          }
          title={
            isPlaying ? 'VU Meter attivo — Clicca per mettere in pausa' : 'VU Meter a riposo — Clicca per riprodurre'
          }
        >
          {meterBars.map((height, i) => {
            const isHigh = height > 80;
            const isMid = height > 48;
            return (
              <div
                key={i}
                className={`w-1 rounded-t transition-all duration-75 ease-out ${
                  !isPlaying
                    ? 'bg-amber-500/30'
                    : isHigh
                    ? 'bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.95)]'
                    : isMid
                    ? 'bg-emerald-400'
                    : 'bg-amber-500'
                }`}
                style={{ height: `${height}%` }}
              />
            );
          })}
        </button>

        {/* DEDICATED PLAY/PAUSE BUTTON */}
        {interactive && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pausa riproduzione Spotify' : 'Riproduci direttamente album Spotify'}
            title={isPlaying ? 'Pausa' : 'Riproduci direttamente album Spotify'}
            className={`p-1.5 rounded-full transition-all duration-300 cursor-pointer shadow-md focus:outline-none ${
              isPlaying
                ? 'bg-emerald-500 text-black shadow-emerald-500/50 hover:bg-emerald-400 scale-105 ring-2 ring-emerald-400/50'
                : 'bg-neutral-900 text-emerald-400 hover:text-white hover:bg-neutral-800 border border-emerald-500/50 hover:scale-105'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-black" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </button>
        )}

        {/* Continuous Loop Badge */}
        <button
          type="button"
          onClick={handleRepeatClick}
          className="hidden md:flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-500/40 cursor-pointer transition-all hover:bg-emerald-500/30 focus:outline-none"
          title="Riproduzione a ripetizione continua (Loop)"
        >
          <Repeat className="w-2.5 h-2.5" />
          <span>LOOP</span>
        </button>

        {/* Expand / Collapse Chevron Button for Spotify sheet */}
        {!hideMenu && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="text-neutral-400 hover:text-emerald-400 transition-colors p-1 rounded-full hover:bg-neutral-900 cursor-pointer flex items-center gap-0.5 focus:outline-none"
            title={isExpanded ? 'Chiudi scheda Spotify' : 'Apri dettagli player Spotify'}
            aria-label={isExpanded ? 'Chiudi player Spotify' : 'Apri player Spotify'}
          >
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      {/* SPOTIFY SHEET */}
      {!hideMenu && isExpanded && (
        <div className="absolute right-0 top-full mt-2 w-84 sm:w-96 rounded-3xl bg-neutral-950/98 border border-emerald-500/40 backdrop-blur-2xl p-5 shadow-2xl shadow-black z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <div className="flex items-center gap-2">
              <SpotifyLogoIcon className="w-4 h-4 text-[#1DB954]" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
                SPOTIFY • THE GOD CYPHER
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              className="text-neutral-400 hover:text-white text-xs font-mono px-2 py-0.5 rounded hover:bg-neutral-900 cursor-pointer"
              title="Chiudi tendina (L'audio continua a suonare in background)"
            >
              Chiudi
            </button>
          </div>

          <div className="my-2.5 p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-bold">
              <span
                className={`w-2 h-2 rounded-full ${
                  isPlaying ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'
                }`}
              />
              {isPlaying ? 'In Riproduzione Continua' : 'In Pausa — Premi Play per ascoltare'}
            </span>
            <button
              type="button"
              onClick={handleTogglePlay}
              className="px-2 py-1 rounded bg-emerald-500 text-black font-bold text-[10px] uppercase hover:bg-emerald-400 transition-all cursor-pointer"
            >
              {isPlaying ? 'Pausa' : 'Play Ora'}
            </button>
          </div>

          <div className="my-2 p-2.5 rounded-xl bg-neutral-900/80 border border-neutral-800 flex items-center gap-3">
            <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              aria-label="Volume audio"
            />
            <span className="text-[10px] font-mono text-neutral-400 w-8 text-right shrink-0">
              {Math.round(volume * 100)}%
            </span>
          </div>

          {repeatNotice && (
            <div className="my-2 p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-mono flex items-center gap-2">
              <Repeat className="w-3.5 h-3.5 shrink-0" />
              <span>Modalità continua: suona su ogni pagina del sito finché non metti pausa!</span>
            </div>
          )}

          <div className="py-2.5 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-white font-heading font-black text-base flex items-center gap-1.5">
                <span>The God Cypher</span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  OFFICIAL SPOTIFY
                </span>
              </h4>
              <p className="text-neutral-400 text-xs font-light mt-0.5">
                Album ufficiale di 171 Studio • Messina, Sicilia
              </p>
            </div>

            <a
              href={spotifyDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-black border border-emerald-500/30 transition-all shrink-0 cursor-pointer"
              title="Apri direttamente nell'applicazione Spotify"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="mt-3 pt-2.5 border-t border-neutral-900 flex items-center justify-between text-[11px] font-mono text-neutral-400">
            <span className="flex items-center gap-1 text-emerald-400 font-semibold">
              <Repeat className="w-3.5 h-3.5" />
              <span>Attivo su tutte le pagine del sito</span>
            </span>
            <a
              href={spotifyDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-400 hover:text-amber-400 flex items-center gap-1 transition-colors"
            >
              <span>Apri su Spotify</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {isMaster && (
            <div className="mt-3 pt-2 border-t border-neutral-900 text-center">
              <span className="text-[10px] font-mono text-neutral-400">
                Pannello Master: puoi cambiare il link della playlist Spotify in{' '}
                <strong className="text-amber-400">Master CMS ➔ 5. Album &quot;The God Cypher&quot;</strong>.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
