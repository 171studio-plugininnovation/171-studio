import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Sliders, Volume2, CheckCircle2 } from 'lucide-react';
import { getAssetUrl } from '../utils/assetPath';

export type MixStage = 'raw' | 'gainstaged' | 'mastered';

export interface MixExampleTrack {
  id: string;
  genre: string;
  title: string;
  artistNote: string;
  bpm: string;
  key: string;
  files: {
    raw?: string;
    gainstaged?: string;
    mastered?: string;
  };
}

/**
 * 3 Example Slots ready for real studio WAV/MP3 files in public/assets/mix-compare/.
 * Once you provide the files, drop them into `files: { raw, gainstaged, mastered }`.
 */
export const MIX_EXAMPLES: MixExampleTrack[] = [
  {
    id: 'mix-ex-1',
    genre: 'ESEMPIO 01 • RAP / TRAP VOCAL',
    title: 'Presenza Vocale & Punch 808',
    artistNote: 'Ripresa diretta RØDE NT1-A → Gain Staging -18 dBFS → Catena Mix & Master 171 Studio',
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
    artistNote: 'Stems grezzi non bilanciati → Gain Staging calibrato → Master definitivo radio-ready',
    bpm: '96 BPM',
    key: 'C# Min',
    files: {},
  },
];

const STAGE_META: { id: MixStage; label: string; short: string; desc: string }[] = [
  {
    id: 'raw',
    label: 'Prima del Mix',
    short: 'RAW',
    desc: 'Ripresa grezza senza equalizzazione, compressione o controllo dinamico.',
  },
  {
    id: 'gainstaged',
    label: 'Gainstaged',
    short: 'GAIN STAGED',
    desc: 'Livelli calibrati a -18 dBFS RMS, fase allineata e headroom pulito.',
  },
  {
    id: 'mastered',
    label: 'Dopo il Mix',
    short: 'MIX & MASTER',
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

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 block mb-1">
            03 · MIX &amp; MASTER A/B/C
          </span>
          <h2 className="text-3xl sm:text-4xl font-heading font-black text-white tracking-tight">
            Ascolta la Differenza: Prima &amp; Dopo
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 font-light mt-1">
            Passa istantaneamente tra traccia grezza, Gainstaged e Mix &amp; Master definitivo su 3 esempi reali.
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
              className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#17171A] border-amber-400/70'
                  : 'bg-[#111113] border-white/10 hover:border-white/25'
              }`}
            >
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 block">
                {ex.genre}
              </span>
              <h3 className="text-sm font-heading font-bold text-white mt-1">{ex.title}</h3>
              <div className="flex items-center gap-2 mt-2 text-[11px] font-mono text-neutral-500">
                <span>{ex.bpm}</span>
                <span>•</span>
                <span>{ex.key}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive A/B/C Comparison Console */}
      <div className="rounded-2xl bg-[#111113] border border-white/10 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span>{currentExample.title}</span>
            </div>
            <p className="text-xs text-neutral-400 font-light">{currentExample.artistNote}</p>
          </div>

          {/* 3-State Toggle: Prima del Mix | Gainstaged | Dopo il Mix */}
          <div className="inline-flex p-1 rounded-xl bg-[#0A0A0B] border border-white/10 gap-1 self-start">
            {STAGE_META.map((stage) => {
              const active = activeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(stage.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                    active
                      ? stage.id === 'mastered'
                        ? 'bg-emerald-500 text-black font-bold'
                        : stage.id === 'gainstaged'
                        ? 'bg-amber-500 text-black font-bold'
                        : 'bg-white text-black font-bold'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {stage.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Player Bar */}
        <div className="p-4 rounded-xl bg-[#0A0A0B] border border-white/10 flex flex-col sm:flex-row sm:items-center gap-4">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!activeFileUrl}
            className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
              activeFileUrl
                ? 'bg-amber-500 hover:bg-amber-400 text-black cursor-pointer'
                : 'bg-neutral-900 text-neutral-600 border border-white/10 cursor-not-allowed'
            }`}
            aria-label={isPlaying ? 'Pausa confronto' : 'Riproduci confronto'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <div className="flex-1 space-y-2 min-w-0">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-white font-semibold">{currentStageMeta.label}</span>
              <span className="text-neutral-500">
                {activeFileUrl ? 'Audio Studio Ready' : 'Slot pronto per i tuoi file audio'}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-neutral-900 overflow-hidden border border-white/5">
              <div
                className={`h-full transition-all duration-150 ${
                  activeStage === 'mastered'
                    ? 'bg-emerald-400'
                    : activeStage === 'gainstaged'
                    ? 'bg-amber-400'
                    : 'bg-neutral-400'
                }`}
                style={{ width: `${activeFileUrl ? progress : activeStage === 'mastered' ? 88 : activeStage === 'gainstaged' ? 58 : 34}%` }}
              />
            </div>
            <p className="text-[11px] text-neutral-400 font-light">{currentStageMeta.desc}</p>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11px] font-mono text-neutral-500 shrink-0">
            {activeFileUrl ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-neutral-600" />
            )}
            <span>{currentStageMeta.short}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
