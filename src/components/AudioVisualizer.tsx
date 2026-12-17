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
      {/* COMPACT CONTROL ROOM RACK MODULE */}
      <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.14] group">
        {/* SPOTIFY LOGO & "THE GOD CYPHER" TITLE: Clicking toggles Play & Pause! */}
        <button
          type="button"
          onClick={handleTogglePlay}
          className="flex items-center gap-1.5 text-xs text-[#888885] font-mono hover:text-[#EDEDEB] switch-transition cursor-pointer group/disc focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00]"
          title={
            isPlaying
              ? 'Clicca per mettere in Pausa (Album The God Cypher)'
              : 'Clicca per Avviare la Riproduzione (Album The God Cypher)'
          }
          aria-label={isPlaying ? 'Pausa The God Cypher' : 'Riproduci The God Cypher'}
        >
          <div className="relative flex items-center justify-center">
            <SpotifyLogoIcon
              className={`w-4 h-4 text-[#1DB954] transition-transform duration-150 ${
                isPlaying ? 'scale-105' : 'opacity-90 group-hover/disc:scale-105'
              }`}
            />
          </div>
          <span className="hidden 2xl:inline whitespace-nowrap tracking-wider font-bold uppercase text-[11px] text-[#EDEDEB] group-hover/disc:text-[#FF4D00] switch-transition">
            THE GOD CYPHER
          </span>
        </button>

        {/* DYNAMIC 16-BAR SPECTRUM VU METER */}
        <button
          type="button"
          onClick={handleTogglePlay}
          className="flex items-end gap-0.5 sm:gap-1 h-5 w-18 sm:w-26 px-1 cursor-pointer bg-[#0A0A0A] border border-white/[0.14] rounded-sm p-0.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00]"
          aria-label={
            isPlaying ? 'VU Meter attivo - Clicca per Pausa' : 'VU Meter a riposo - Clicca per Avviare'
          }
          title={
            isPlaying ? 'VU Meter attivo — Clicca per mettere in pausa' : 'VU Meter a riposo — Clicca per riprodurre'
          }
        >
          {meterBars.map((height, i) => {
            const isHigh = height > 80;
            return (
              <div
                key={i}
                className={`w-1 h-full origin-bottom transition-transform duration-75 ease-out ${
                  !isPlaying
                    ? 'bg-white/[0.16]'
                    : isHigh
                    ? 'bg-[#E52521]'
                    : 'bg-[#FF4D00]'
                }`}
                style={{ transform: `scaleY(${height / 100})` }}
              />
            );
          })}
        </button>

        {/* DEDICATED PLAY/PAUSE HARDWARE SWITCH */}
        {interactive && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pausa riproduzione Spotify' : 'Riproduci direttamente album Spotify'}
            title={isPlaying ? 'Pausa' : 'Riproduci direttamente album Spotify'}
            className={`p-1.5 rounded-sm switch-transition cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00] ${
              isPlaying
                ? 'bg-[#FF4D00] text-[#0A0A0A] hover:bg-[#EDEDEB]'
                : 'bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A]'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </button>
        )}

        {/* Continuous Loop Badge */}
        <button
          type="button"
          onClick={handleRepeatClick}
          className="hidden md:flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[9px] font-mono font-bold text-[#888885] hover:text-[#EDEDEB] bg-[#0A0A0A] border border-white/[0.14] hover:border-[#FF4D00]/60 cursor-pointer switch-transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00]"
          title="Riproduzione a ripetizione continua (Loop)"
        >
          <Repeat className="w-2.5 h-2.5 text-[#FF4D00]" />
          <span>LOOP</span>
        </button>

        {/* Expand / Collapse Chevron Button for Spotify Rack Drawer */}
        {!hideMenu && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="text-[#888885] hover:text-[#EDEDEB] switch-transition p-1 rounded-sm hover:bg-white/[0.06] cursor-pointer flex items-center gap-0.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00]"
            title={isExpanded ? 'Chiudi scheda Spotify' : 'Apri dettagli player Spotify'}
            aria-label={isExpanded ? 'Chiudi player Spotify' : 'Apri player Spotify'}
          >
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#FF4D00]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      {/* EXPANDED CONTROL ROOM RACK DRAWER */}
      {!hideMenu && isExpanded && (
        <div className="absolute right-0 top-full mt-2 w-84 sm:w-96 rounded-sm bg-[#0A0A0A] border border-white/[0.14] p-5 z-50">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.14]">
            <div className="flex items-center gap-2">
              <SpotifyLogoIcon className="w-4 h-4 text-[#1DB954]" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#EDEDEB] font-bold">
                SPOTIFY • THE GOD CYPHER
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              className="text-[#888885] hover:text-[#EDEDEB] text-xs font-mono px-2 py-0.5 rounded-sm border border-transparent hover:border-white/[0.14] hover:bg-[#141414] switch-transition cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00]"
              title="Chiudi tendina (L'audio continua a suonare in background)"
            >
              Chiudi
            </button>
          </div>

          <div className="my-2.5 p-2.5 rounded-sm bg-[#141414] border border-white/[0.14] text-[#EDEDEB] text-xs font-mono flex items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <span className="flex items-center gap-1.5 font-bold">
                <span
                  className={`w-2 h-2 rounded-sm ${
                    isPlaying ? 'bg-[#E52521]' : 'bg-[#888885]'
                  }`}
                />
                {isPlaying ? 'In Riproduzione Continua' : 'In Pausa — Premi Play'}
              </span>
              <span className="text-[10px] text-[#888885] tracking-wider uppercase">
                33⅓ RPM · STREAMING
              </span>
            </div>
            <button
              type="button"
              onClick={handleTogglePlay}
              className="px-2.5 py-1 rounded-sm bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-bold text-[10px] uppercase switch-transition cursor-pointer shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00]"
            >
              {isPlaying ? 'Pausa' : 'Play Ora'}
            </button>
          </div>

          <div className="my-2 p-2.5 rounded-sm bg-[#141414] border border-white/[0.14] flex items-center gap-3">
            <Volume2 className="w-4 h-4 text-[#FF4D00] shrink-0" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-[#0A0A0A] border border-white/[0.14] rounded-sm appearance-none cursor-pointer accent-[#FF4D00]"
              aria-label="Volume audio"
            />
            <span className="text-[10px] font-mono text-[#EDEDEB] w-8 text-right shrink-0">
              {Math.round(volume * 100)}%
            </span>
          </div>

          {repeatNotice && (
            <div className="my-2 p-2 rounded-sm bg-[#141414] border border-[#FF4D00]/60 text-[#EDEDEB] text-[11px] font-mono flex items-center gap-2">
              <Repeat className="w-3.5 h-3.5 text-[#FF4D00] shrink-0" />
              <span>Modalità continua: suona su ogni pagina del sito finché non metti pausa!</span>
            </div>
          )}

          <div className="py-2.5 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-[#EDEDEB] font-heading font-black text-base flex items-center gap-2">
                <span>The God Cypher</span>
                <span className="text-[10px] font-mono text-[#888885] bg-[#141414] px-2 py-0.5 rounded-sm border border-white/[0.14]">
                  OFFICIAL SPOTIFY
                </span>
              </h4>
              <p className="text-[#888885] text-xs font-light mt-0.5">
                Album ufficiale di 171 Studio • Messina, Sicilia
              </p>
            </div>

            <a
              href={spotifyDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-sm bg-[#141414] hover:bg-[#FF4D00] text-[#EDEDEB] hover:text-[#0A0A0A] border border-white/[0.14] hover:border-[#FF4D00] switch-transition shrink-0 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4D00]"
              title="Apri direttamente nell'applicazione Spotify"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="mt-3 pt-2.5 border-t border-white/[0.14] flex items-center justify-between text-[11px] font-mono text-[#888885]">
            <span className="flex items-center gap-1.5 text-[#EDEDEB] font-semibold">
              <Repeat className="w-3.5 h-3.5 text-[#FF4D00]" />
              <span>Attivo su tutte le pagine</span>
            </span>
            <a
              href={spotifyDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#888885] hover:text-[#FF4D00] flex items-center gap-1 switch-transition"
            >
              <span>Apri su Spotify</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {isMaster && (
            <div className="mt-3 pt-2 border-t border-white/[0.14] text-center">
              <span className="text-[10px] font-mono text-[#888885]">
                Pannello Master: puoi cambiare il link della playlist Spotify in{' '}
                <strong className="text-[#FF4D00]">Master CMS ➔ 5. Album &quot;The God Cypher&quot;</strong>.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
