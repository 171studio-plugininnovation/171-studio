import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Sliders, Volume2, CheckCircle2 } from 'lucide-react';
import { getAssetUrl } from '../utils/assetPath';

export type MixStage = 'raw' | 'mastered';

export interface MixExampleTrack {
  id: string;
  genre: string;
  title: string;
  artistNote: string;
  bpm: string;
  key: string;
  files: {
    raw?: string;
    mastered?: string;
  };
}

/**
 * 3 Example Slots ready for real studio WAV/MP3 files in public/assets/mix-compare/.
 * Once you provide the files, drop them into `files: { raw, mastered }`.
 */
export const MIX_EXAMPLES: MixExampleTrack[] = [
  {
    id: 'mix-ex-1',
    genre: 'ESEMPIO 01 • RAP / TRAP VOCAL',
    title: 'Presenza Vocale & Punch 808',
    artistNote: 'Ripresa diretta RØDE NT1-A → Catena Mix & Master 171 Studio',
    bpm: '142 BPM',
    key: 'F# Min',
    files: {},
  },
  {
    id: 'mix-ex-2',
    genre: 'ESEMPIO 02 • MELODIC / POP VOCAL',
    title: 'Aria, De-Essing & Profondità Stereo',
    artistNote: 'Ripresa Lewitt RAY → Controllo transienti e risonanze → Bilanciamento finale -8 LUFS',
    bpm: '118 BPM',
    key: 'A Min',
    files: {},
  },
  {
    id: 'mix-ex-3',
    genre: 'ESEMPIO 03 • FULL MIX & MASTER',
    title: 'Separazione Beat + Voce & Loudness',
    artistNote: 'Stems grezzi non bilanciati → Master definitivo radio-ready',
    bpm: '96 BPM',
    key: 'C# Min',
    files: {},
  },
];

const STAGE_META: { id: MixStage; label: string; short: string; desc: string }[] = [
  {
    id: 'raw',
    label: '01 // RAW (PRIMA)',
    short: '01 // RAW (PRIMA)',
    desc: 'Ripresa grezza senza equalizzazione, compressione o controllo dinamico.',
  },
  {
    id: 'mastered',
    label: '02 // MIXED BY US (DOPO)',
    short: '02 // MIXED BY US (DOPO)',
    desc: 'Voce scolpita, spazio stereo, controllo sibilanti e loudness finale.',
  },
];

export const MixBeforeAfterSection: React.FC = () => {
  const [selectedExampleId, setSelectedExampleId] = useState<string>(MIX_EXAMPLES[0].id);
  const [activeStage, setActiveStage] = useState<MixStage>('raw');
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentExample = MIX_EXAMPLES.find((e) => e.id === selectedExampleId) || MIX_EXAMPLES[0];
  const currentStageMeta = STAGE_META.find((s) => s.id === activeStage) || STAGE_META[0];
  const activeFileUrl = currentExample.files[activeStage];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!activeFileUrl) {
      audio.pause();
      setIsPlaying(false);
      setProgress(0);
      return;
    }

    const wasPlaying = isPlaying;
    const prevTime = audio.currentTime || 0;
    audio.src = getAssetUrl(activeFileUrl);
    audio.currentTime = prevTime;
    if (wasPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [activeFileUrl, selectedExampleId]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!activeFileUrl || !audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  return (
    <section className="space-y-6" aria-label="Confronto Mix Prima e Dopo">
      <audio
        ref={audioRef}
        onTimeUpdate={() => {
          const a = audioRef.current;
          if (a && a.duration > 0) {
            setProgress((a.currentTime / a.duration) * 100);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setProgress(0);
        }}
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.12] pb-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
            [04 // MIX &amp; MASTER · PRIMA / DOPO]
          </span>
          <h2 className="text-2xl sm:text-4xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]">
            Ascolta la Differenza: Prima &amp; Dopo
          </h2>
          <p className="text-xs sm:text-sm text-[#888885] font-mono mt-1">
            Switch istantaneo tra traccia raw e master finale su 3 esempi da studio.
          </p>
        </div>
      </div>

      {/* 3 Example Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {MIX_EXAMPLES.map((ex) => {
          const isSelected = ex.id === currentExample.id;
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setSelectedExampleId(ex.id);
                setProgress(0);
              }}
              className={`text-left p-4 rounded-none border transition-colors duration-[140ms] cursor-pointer ${
                isSelected
                  ? 'bg-[#141414] border-[#FF4D00]'
                  : 'bg-[#0A0A0A] border-white/[0.12] hover:bg-[#141414] hover:border-white/30'
              }`}
            >
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF4D00] block">
                {ex.genre}
              </span>
              <h3 className="text-sm sm:text-base font-heading font-bold uppercase text-[#EDEDEB] mt-1">
                {ex.title}
              </h3>
              <div className="flex items-center gap-2 mt-2 text-[11px] font-mono text-[#888885]">
                <span>{ex.bpm}</span>
                <span>•</span>
                <span>{ex.key}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Prima / Dopo Comparison Console */}
      <div className="rounded-none bg-[#141414] border border-white/[0.12] p-5 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#EDEDEB]">
              <Sliders className="w-3.5 h-3.5 text-[#FF4D00]" />
              <span>{currentExample.title}</span>
            </div>
            <p className="text-xs text-[#888885] font-mono">{currentExample.artistNote}</p>
          </div>

          {/* 2-State Hardware Switch: 01 // RAW (PRIMA) | 02 // MIXED BY US (DOPO) */}
          <div className="inline-flex p-1 rounded-sm bg-[#0A0A0A] border border-white/[0.12] gap-1 self-start">
            {STAGE_META.map((stage) => {
              const active = activeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(stage.id)}
                  className={`px-3.5 py-2 rounded-sm text-xs font-mono uppercase tracking-wider transition-colors duration-[140ms] cursor-pointer ${
                    active
                      ? stage.id === 'mastered'
                        ? 'bg-[#FF4D00] text-[#0A0A0A] font-bold'
                        : 'bg-[#E52521] text-[#EDEDEB] font-bold'
                      : 'text-[#888885] hover:text-[#EDEDEB]'
                  }`}
                >
                  {stage.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Player Bar */}
        <div className="p-4 rounded-none bg-[#0A0A0A] border border-white/[0.12] flex flex-col sm:flex-row sm:items-center gap-4">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!activeFileUrl}
            className={`w-11 h-11 rounded-sm flex items-center justify-center shrink-0 transition-colors duration-[140ms] ${
              activeFileUrl
                ? 'bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] cursor-pointer'
                : 'bg-[#141414] text-[#888885] border border-white/[0.12] cursor-not-allowed'
            }`}
            aria-label={isPlaying ? 'Pausa confronto' : 'Riproduci confronto'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <div className="flex-1 space-y-2 min-w-0">
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider">
              <span className="text-[#EDEDEB] font-bold">{currentStageMeta.label}</span>
              <span className="text-[#888885]">
                {activeFileUrl ? 'AUDIO STUDIO READY' : 'SLOT PRONTO PER FILE AUDIO'}
              </span>
            </div>
            <div className="w-full h-2 rounded-none bg-[#141414] overflow-hidden border border-white/[0.12]">
              <div
                className={`w-full h-full origin-left transition-transform duration-150 ${
                  activeStage === 'mastered' ? 'bg-[#FF4D00]' : 'bg-[#E52521]'
                }`}
                style={{
                  transform: `scaleX(${(activeFileUrl ? progress : activeStage === 'mastered' ? 88 : 34) / 100})`,
                }}
              />
            </div>
            <p className="text-[11px] text-[#888885] font-mono">{currentStageMeta.desc}</p>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#888885] shrink-0">
            {activeFileUrl ? (
              <CheckCircle2 className="w-4 h-4 text-[#FF4D00]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#888885]" />
            )}
            <span>{currentStageMeta.short}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
