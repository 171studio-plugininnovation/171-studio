import React, { useRef, useState } from 'react';
import { Sparkles, RotateCw, CheckCircle2, Disc } from 'lucide-react';
import { getAssetUrl } from '../utils/assetPath';
import type { StudioGearItem } from './GearLockerSection';

interface GearCard3DProps {
  item: StudioGearItem;
  backgroundUrl: string;
  gearImageUrl: string;
  isRealPhoto?: boolean;
  kanjiMark?: string;
  specBadge: string;
  ovrScore?: number;
}

const ACCENT_MAP: Record<
  StudioGearItem['chassisColor'],
  {
    border: string;
    badge: string;
    glow: string;
    foil: string;
  }
> = {
  amber: {
    border: 'border-amber-400/70',
    badge: 'bg-amber-500/25 text-amber-300 border-amber-400/50',
    glow: 'rgba(245, 158, 11, 0.38)',
    foil: 'linear-gradient(125deg, rgba(255,215,0,0.35) 0%, rgba(255,105,180,0.22) 25%, rgba(0,255,255,0.24) 50%, rgba(255,215,0,0.35) 75%, rgba(138,43,226,0.22) 100%)',
  },
  emerald: {
    border: 'border-emerald-400/70',
    badge: 'bg-emerald-500/25 text-emerald-300 border-emerald-400/50',
    glow: 'rgba(16, 185, 129, 0.38)',
    foil: 'linear-gradient(125deg, rgba(16,185,129,0.35) 0%, rgba(56,189,248,0.24) 30%, rgba(245,158,11,0.32) 65%, rgba(16,185,129,0.35) 100%)',
  },
  blue: {
    border: 'border-cyan-400/70',
    badge: 'bg-cyan-500/25 text-cyan-300 border-cyan-400/50',
    glow: 'rgba(34, 211, 238, 0.36)',
    foil: 'linear-gradient(125deg, rgba(34,211,238,0.35) 0%, rgba(168,85,247,0.25) 35%, rgba(250,204,21,0.3) 70%, rgba(34,211,238,0.35) 100%)',
  },
  purple: {
    border: 'border-purple-400/70',
    badge: 'bg-purple-500/25 text-purple-300 border-purple-400/50',
    glow: 'rgba(168, 85, 247, 0.38)',
    foil: 'linear-gradient(125deg, rgba(168,85,247,0.35) 0%, rgba(244,114,182,0.26) 35%, rgba(56,189,248,0.28) 70%, rgba(250,204,21,0.32) 100%)',
  },
  red: {
    border: 'border-rose-400/70',
    badge: 'bg-rose-500/25 text-rose-300 border-rose-400/50',
    glow: 'rgba(244, 63, 94, 0.38)',
    foil: 'linear-gradient(125deg, rgba(244,63,94,0.35) 0%, rgba(245,158,11,0.32) 45%, rgba(56,189,248,0.26) 80%, rgba(244,63,94,0.35) 100%)',
  },
};

export const GearCard3D: React.FC<GearCard3DProps> = ({
  item,
  backgroundUrl,
  gearImageUrl,
  isRealPhoto = false,
  kanjiMark = '音響魂',
  specBadge,
  ovrScore = 98,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, hovering: false });
  const [isFlipped, setIsFlipped] = useState(false);

  const accent = ACCENT_MAP[item.chassisColor] || ACCENT_MAP.amber;

  const updateTiltFromClient = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(rect.width, 1)));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(rect.height, 1)));
    const ry = (px - 0.5) * 24;
    const rx = (0.5 - py) * 22;
    setTilt({ rx, ry, mx: px * 100, my: py * 100, hovering: true });
  };

  const resetTilt = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, hovering: false }));
  };

  const parallaxX = ((tilt.mx - 50) / 50) * 10;
  const parallaxY = ((tilt.my - 50) / 50) * 10;

  return (
    <div
      ref={cardRef}
      className="relative w-full aspect-[3/4.2] select-none cursor-pointer group"
      style={{ perspective: '1300px' }}
      onMouseMove={(e) => updateTiltFromClient(e.clientX, e.clientY)}
      onMouseLeave={resetTilt}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) updateTiltFromClient(t.clientX, t.clientY);
      }}
      onTouchEnd={resetTilt}
      onClick={() => setIsFlipped((f) => !f)}
      role="button"
      tabIndex={0}
      aria-label={`${item.name} — Tocca per girare la carta 3D`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setIsFlipped((f) => !f);
        }
      }}
    >
      {/* 3D Flip + Tilt Stage */}
      <div
        className="relative w-full h-full rounded-[22px]"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateY(${isFlipped ? 180 + tilt.ry * 0.4 : tilt.ry}deg) rotateX(${tilt.rx}deg) scale(${tilt.hovering ? 1.025 : 1})`,
          transition: tilt.hovering
            ? 'transform 0.12s ease-out'
            : 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
          boxShadow: tilt.hovering
            ? `0 25px 50px -12px rgba(0,0,0,0.85), 0 0 36px -6px ${accent.glow}`
            : '0 18px 36px -14px rgba(0,0,0,0.8)',
        }}
      >
        {/* ============================================================ */}
        {/* FRONT FACE: JAPANESE TCGP 3D LAYERED HOLOGRAPHIC CARD        */}
        {/* ============================================================ */}
        <div
          className={`absolute inset-0 rounded-[22px] overflow-hidden border-2 ${accent.border} bg-[#09090D]`}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* LAYER 0: Deep Japanese Art Background (inverse parallax) */}
          <div
            className="absolute -inset-4 bg-cover bg-center"
            style={{
              backgroundImage: `url("${getAssetUrl(backgroundUrl)}")`,
              transform: `translate3d(${-parallaxX}px, ${-parallaxY}px, 0px) scale(1.12)`,
              transition: tilt.hovering ? 'transform 0.12s ease-out' : 'transform 0.6s ease-out',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-black/90 pointer-events-none" />

          {/* LAYER 1: Japanese Kanji & Gold Foil Inner Border */}
          <div
            className="absolute inset-2.5 rounded-2xl border border-amber-300/30 pointer-events-none flex items-end justify-end p-2.5"
            style={{ transform: 'translateZ(14px)' }}
          >
            <span className="text-[11px] font-mono tracking-[0.35em] text-amber-300/35 font-bold">
              {kanjiMark} • 171
            </span>
          </div>

          {/* LAYER 2: 3D Pop-Out Gear Subject */}
          <div
            className="absolute inset-x-4 top-16 bottom-24 flex items-center justify-center pointer-events-none"
            style={{
              transform: `translate3d(${parallaxX * 1.15}px, ${parallaxY * 1.15}px, 38px) scale(${tilt.hovering ? 1.07 : 1.01})`,
              transition: tilt.hovering ? 'transform 0.12s ease-out' : 'transform 0.6s ease-out',
            }}
          >
            {isRealPhoto ? (
              <div className="relative w-full h-full rounded-2xl overflow-hidden border border-amber-400/50 shadow-[0_18px_35px_rgba(0,0,0,0.85)]">
                <img
                  src={getAssetUrl(gearImageUrl)}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
              </div>
            ) : gearImageUrl.toLowerCase().endsWith('.png') ? (
              <img
                src={getAssetUrl(gearImageUrl)}
                alt={item.name}
                loading="lazy"
                className="w-full h-full object-contain p-1 drop-shadow-[0_22px_26px_rgba(0,0,0,0.92)]"
              />
            ) : (
              <img
                src={getAssetUrl(gearImageUrl)}
                alt={item.name}
                loading="lazy"
                className="w-full h-full object-contain drop-shadow-[0_20px_28px_rgba(0,0,0,0.95)] mix-blend-lighten"
                style={{
                  maskImage: 'radial-gradient(ellipse 76% 76% at 50% 50%, black 48%, transparent 96%)',
                  WebkitMaskImage: 'radial-gradient(ellipse 76% 76% at 50% 50%, black 48%, transparent 96%)',
                }}
              />
            )}
          </div>

          {/* LAYER 3: Overall Holographic Rainbow + Foil Glare (always active) */}
          <div
            className="absolute inset-0 pointer-events-none mix-blend-color-dodge opacity-80 transition-opacity duration-300"
            style={{
              transform: 'translateZ(46px)',
              backgroundImage: `
                radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.55) 0%, rgba(255,215,100,0.22) 22%, transparent 60%),
                ${accent.foil}
              `,
              backgroundPosition: `${tilt.mx * 0.6}% ${tilt.my * 0.6}%`,
              backgroundSize: '180% 180%',
            }}
          />
          {/* Subtle diagonal TCG holo micro-lines */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20 mix-blend-overlay"
            style={{
              transform: 'translateZ(48px)',
              backgroundImage:
                'repeating-linear-gradient(125deg, rgba(255,255,255,0.25) 0px, rgba(255,255,255,0.25) 1px, transparent 1px, transparent 5px)',
            }}
          />

          {/* LAYER 4: TCG Header & Footer Info */}
          <div
            className="relative z-10 h-full flex flex-col justify-between p-4 pointer-events-none"
            style={{ transform: 'translateZ(56px)' }}
          >
            {/* Top Bar with OVR Rating Always Visible */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase border backdrop-blur-md ${accent.badge}`}>
                  <Sparkles className="w-2.5 h-2.5" />
                  <span className="truncate">{item.categoryLabel.split(' ')[0]} • ULTRA RARE</span>
                </span>
                <h4 className="text-base sm:text-lg font-heading font-black text-white leading-tight mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] truncate">
                  {item.name}
                </h4>
              </div>
              <div className="shrink-0 flex flex-col items-end gap-1">
                <span className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 text-black font-heading text-[11px] font-black shadow-[0_0_15px_rgba(245,158,11,0.55)]">
                  OVR {ovrScore}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-black/80 border border-amber-400/50 text-amber-300 font-mono text-[9px] font-bold">
                  {specBadge}
                </span>
              </div>
            </div>

            {/* Bottom Caption */}
            <div className="p-2.5 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono text-amber-400 font-bold uppercase truncate">
                  {item.brand}
                </span>
                <span className="text-[10px] font-mono text-neutral-300 flex items-center gap-1 shrink-0">
                  <RotateCw className="w-3 h-3 text-amber-400" />
                  <span>Gira 3D</span>
                </span>
              </div>
              <p className="text-[11px] text-neutral-300 line-clamp-2 leading-snug">
                {item.role}
              </p>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* BACK FACE: OFFICIAL 171 STUDIO LOGO CARD BACK COVER + SPECS  */}
        {/* ============================================================ */}
        <div
          className="absolute inset-0 rounded-[22px] overflow-hidden border-2 border-amber-400/75 bg-[#070709] p-4 flex flex-col justify-between"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            backgroundImage:
              'radial-gradient(circle at 50% 42%, rgba(245, 158, 11, 0.20) 0%, rgba(10, 10, 14, 0.96) 65%)',
          }}
        >
          {/* Decorative TCG Back Cover Vinyl/Gold Rings */}
          <div className="absolute inset-3 rounded-2xl border border-amber-400/30 pointer-events-none" />
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full border border-amber-400/15 pointer-events-none"
          />

          {/* Top Back Header with 171 Logo */}
          <div className="relative z-10 flex items-center justify-between gap-2 border-b border-amber-400/25 pb-2.5">
            <div className="flex items-center gap-2.5">
              <img
                src={getAssetUrl('/assets/aistudio/171_logo_standalone.png')}
                alt="171 Studio Card Back"
                className="w-9 h-9 object-contain drop-shadow-[0_0_10px_rgba(245,158,11,0.45)]"
              />
              <div>
                <span className="text-[9px] font-mono uppercase tracking-widest text-amber-400 block">
                  171 STUDIO • CARD BACK
                </span>
                <h4 className="text-sm font-heading font-black text-white leading-tight">
                  {item.name}
                </h4>
              </div>
            </div>
            <Disc className="w-4 h-4 text-amber-400/70 shrink-0" />
          </div>

          {/* Middle Technical Specs */}
          <div className="relative z-10 space-y-2.5 my-auto py-2 text-left">
            <p className="text-[11px] text-neutral-300 leading-relaxed line-clamp-3">
              {item.description}
            </p>

            <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 space-y-1">
              <span className="text-[9px] font-mono uppercase tracking-wider text-amber-400 font-bold block">
                Specifiche Chiave
              </span>
              {item.highlightSpecs.slice(0, 3).map((spec, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="truncate">{spec}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1">
              {item.bestFor.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/30 text-[9px] font-mono text-amber-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Bottom Flip Back */}
          <div className="relative z-10 flex items-center justify-between pt-2 border-t border-white/10 text-[10px] font-mono text-neutral-400">
            <span className="text-amber-400/90 font-bold">{item.badge}</span>
            <span className="flex items-center gap-1 text-white">
              <RotateCw className="w-3 h-3 text-amber-400" />
              <span>Fronte ↻</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
