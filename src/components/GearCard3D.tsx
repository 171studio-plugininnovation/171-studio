import React, { useRef, useState } from 'react';
import { Sparkles, RotateCw, ChevronLeft, ChevronRight, Zap, Disc } from 'lucide-react';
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
    frameGradient: string;
    border: string;
    badge: string;
    glow: string;
    foil: string;
    orb: string;
  }
> = {
  amber: {
    frameGradient: 'from-amber-200 via-amber-400 to-yellow-600',
    border: 'border-amber-300/80',
    badge: 'bg-amber-400/20 text-amber-200 border-amber-300/50',
    glow: 'rgba(245, 158, 11, 0.42)',
    foil: 'linear-gradient(125deg, rgba(255,215,0,0.34) 0%, rgba(255,105,180,0.20) 25%, rgba(0,255,255,0.22) 50%, rgba(255,215,0,0.34) 75%, rgba(138,43,226,0.20) 100%)',
    orb: 'bg-amber-400 text-black',
  },
  emerald: {
    frameGradient: 'from-emerald-200 via-emerald-400 to-teal-600',
    border: 'border-emerald-300/80',
    badge: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/50',
    glow: 'rgba(16, 185, 129, 0.42)',
    foil: 'linear-gradient(125deg, rgba(16,185,129,0.34) 0%, rgba(56,189,248,0.22) 30%, rgba(245,158,11,0.30) 65%, rgba(16,185,129,0.34) 100%)',
    orb: 'bg-emerald-400 text-black',
  },
  blue: {
    frameGradient: 'from-cyan-200 via-sky-400 to-blue-600',
    border: 'border-cyan-300/80',
    badge: 'bg-cyan-400/20 text-cyan-200 border-cyan-300/50',
    glow: 'rgba(34, 211, 238, 0.40)',
    foil: 'linear-gradient(125deg, rgba(34,211,238,0.34) 0%, rgba(168,85,247,0.22) 35%, rgba(250,204,21,0.28) 70%, rgba(34,211,238,0.34) 100%)',
    orb: 'bg-cyan-400 text-black',
  },
  purple: {
    frameGradient: 'from-purple-200 via-fuchsia-400 to-purple-700',
    border: 'border-purple-300/80',
    badge: 'bg-purple-400/20 text-purple-200 border-purple-300/50',
    glow: 'rgba(168, 85, 247, 0.42)',
    foil: 'linear-gradient(125deg, rgba(168,85,247,0.34) 0%, rgba(244,114,182,0.24) 35%, rgba(56,189,248,0.26) 70%, rgba(250,204,21,0.30) 100%)',
    orb: 'bg-purple-400 text-black',
  },
  red: {
    frameGradient: 'from-rose-200 via-rose-400 to-red-600',
    border: 'border-rose-300/80',
    badge: 'bg-rose-400/20 text-rose-200 border-rose-300/50',
    glow: 'rgba(244, 63, 94, 0.42)',
    foil: 'linear-gradient(125deg, rgba(244,63,94,0.34) 0%, rgba(245,158,11,0.30) 45%, rgba(56,189,248,0.24) 80%, rgba(244,63,94,0.34) 100%)',
    orb: 'bg-rose-400 text-black',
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
  const [descPage, setDescPage] = useState(0); // 0: Effetti/Perks, 1: Descrizione completa, 2: Resa Sonora

  const accent = ACCENT_MAP[item.chassisColor] || ACCENT_MAP.amber;

  const updateTiltFromClient = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(rect.width, 1)));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(rect.height, 1)));
    const ry = (px - 0.5) * 20;
    const rx = (0.5 - py) * 18;
    setTilt({ rx, ry, mx: px * 100, my: py * 100, hovering: true });
  };

  const resetTilt = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, hovering: false }));
  };

  const parallaxX = ((tilt.mx - 50) / 50) * 8;
  const parallaxY = ((tilt.my - 50) / 50) * 8;
  const isCutoutPng = gearImageUrl.toLowerCase().endsWith('.png');

  return (
    <div
      ref={cardRef}
      className="relative w-full max-w-[300px] mx-auto aspect-[2.5/3.55] select-none cursor-pointer group"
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
      aria-label={`${item.name} — Tocca per girare la carta 171CARDS`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setIsFlipped((f) => !f);
        }
      }}
    >
      {/* 3D Flip + Tilt Stage */}
      <div
        className="relative w-full h-full rounded-[18px]"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateY(${isFlipped ? 180 + tilt.ry * 0.35 : tilt.ry}deg) rotateX(${tilt.rx}deg) scale(${tilt.hovering ? 1.025 : 1})`,
          transition: tilt.hovering
            ? 'transform 0.12s ease-out'
            : 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
          boxShadow: tilt.hovering
            ? `0 22px 44px -10px rgba(0,0,0,0.88), 0 0 32px -6px ${accent.glow}`
            : '0 16px 32px -12px rgba(0,0,0,0.82)',
        }}
      >
        {/* ============================================================ */}
        {/* FRONT FACE: POKÉMON TCG PROPORTIONS & WINDOWED LAYOUT        */}
        {/* ============================================================ */}
        <div
          className={`absolute inset-0 rounded-[18px] p-[7px] bg-gradient-to-br ${accent.frameGradient} overflow-hidden`}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Inner Dark Card Body */}
          <div
            className="relative w-full h-full rounded-[13px] bg-[#0B0B10] border border-black/80 flex flex-col p-2.5 overflow-hidden"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Subtle Card Texture Background */}
            <div
              className="absolute inset-0 opacity-25 pointer-events-none"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 20% 20%, rgba(245,158,11,0.18), transparent 55%), radial-gradient(circle at 80% 85%, rgba(255,255,255,0.08), transparent 50%)',
              }}
            />

            {/* 1. TOP POKÉMON HEADER BAR: Stage + Name | OVR + Orb */}
            <div
              className="relative z-10 flex items-center justify-between gap-1.5 pb-1.5"
              style={{ transform: 'translateZ(26px)' }}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="px-1.5 py-0.5 rounded bg-neutral-200/90 text-black font-mono text-[8px] font-black uppercase tracking-tight shrink-0">
                  {item.categoryLabel.split(' ')[0]}
                </span>
                <h4 className="text-[13px] font-heading font-black text-white truncate leading-none">
                  {item.name}
                </h4>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-[8px] font-mono font-bold text-amber-300 uppercase">OVR</span>
                <span className="text-[16px] font-heading font-black text-amber-400 leading-none">
                  {ovrScore}
                </span>
                <span className={`w-4 h-4 rounded-full flex items-center justify-center ${accent.orb}`}>
                  <Zap className="w-2.5 h-2.5" />
                </span>
              </div>
            </div>

            {/* 2. FRAMED ARTWORK WINDOW (exact Pokémon card proportion) */}
            <div
              className={`relative z-10 w-full h-[162px] rounded-lg border-2 ${accent.border} overflow-hidden bg-[#060609] shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] shrink-0`}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Japanese Art Background */}
              <div
                className="absolute -inset-3 bg-cover bg-center"
                style={{
                  backgroundImage: `url("${getAssetUrl(backgroundUrl)}")`,
                  transform: `translate3d(${-parallaxX}px, ${-parallaxY}px, 0px) scale(1.12)`,
                  transition: tilt.hovering ? 'transform 0.12s ease-out' : 'transform 0.6s ease-out',
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/60 pointer-events-none" />

              {/* Real Gear Cutout Popping Out Inside Window */}
              <div
                className="relative w-full h-full flex items-center justify-center p-2 pointer-events-none"
                style={{
                  transform: `translate3d(${parallaxX * 1.1}px, ${parallaxY * 1.1}px, 28px) scale(${tilt.hovering ? 1.06 : 1})`,
                  transition: tilt.hovering ? 'transform 0.12s ease-out' : 'transform 0.6s ease-out',
                }}
              >
                {isRealPhoto ? (
                  <img
                    src={getAssetUrl(gearImageUrl)}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover rounded"
                  />
                ) : isCutoutPng ? (
                  <img
                    src={getAssetUrl(gearImageUrl)}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="max-h-[144px] max-w-[90%] object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.92)]"
                  />
                ) : (
                  <img
                    src={getAssetUrl(gearImageUrl)}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="max-h-[144px] max-w-[90%] object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.92)] mix-blend-lighten"
                  />
                )}
              </div>

              {/* Spec Badge Corner */}
              <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 border border-amber-400/50 text-amber-300 font-mono text-[8px] font-bold">
                {specBadge}
              </span>
              <span className="absolute bottom-1 left-1.5 text-[9px] font-mono text-amber-200/70 font-bold tracking-widest">
                {kanjiMark}
              </span>
            </div>

            {/* 3. INFO STRIP UNDER WINDOW (like N° 0025...) */}
            <div className="relative z-10 mt-1 px-2 py-0.5 rounded bg-gradient-to-r from-amber-500/20 via-amber-400/15 to-amber-500/20 border border-amber-400/30 flex items-center justify-between text-[8px] font-mono text-amber-200 shrink-0">
              <span className="truncate font-bold">{item.brand}</span>
              <span className="shrink-0 opacity-85">{item.role.split('•')[0].trim()}</span>
            </div>

            {/* 4. PAGED DESCRIPTION & EFFECTS BOX (Pokemon moves/desc area) */}
            <div
              className="relative z-20 flex-1 mt-1.5 p-2 rounded-lg bg-black/60 border border-white/10 flex flex-col justify-between min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              {descPage === 0 && (
                <div className="space-y-1.5 overflow-hidden">
                  <div className="flex items-start gap-1.5">
                    <span className="mt-0.5 w-3.5 h-3.5 rounded-full bg-amber-400/20 border border-amber-400/60 flex items-center justify-center shrink-0">
                      <Sparkles className="w-2 h-2 text-amber-300" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-heading font-bold text-amber-300 truncate">
                          {item.highlightSpecs[0] || 'Specifiche Pro'}
                        </span>
                        <span className="text-[10px] font-heading font-black text-white shrink-0">
                          {ovrScore}
                        </span>
                      </div>
                      <p className="text-[9px] text-neutral-300 leading-tight line-clamp-2">
                        {item.highlightSpecs[1] || item.role}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5 pt-1 border-t border-white/10">
                    <span className="mt-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400/20 border border-emerald-400/60 flex items-center justify-center shrink-0">
                      <Zap className="w-2 h-2 text-emerald-300" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-heading font-bold text-emerald-300 block truncate">
                        {item.highlightSpecs[2] || 'Resa in Studio'}
                      </span>
                      <p className="text-[9px] text-neutral-300 leading-tight line-clamp-2">
                        {item.highlightSpecs[3] || item.vocalProfile}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {descPage === 1 && (
                <div className="overflow-y-auto pr-1 space-y-1">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-amber-400 font-bold block">
                    Descrizione Completa
                  </span>
                  <p className="text-[10px] text-neutral-200 leading-snug">
                    {item.description}
                  </p>
                </div>
              )}

              {descPage === 2 && (
                <div className="overflow-y-auto pr-1 space-y-1.5">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-amber-400 font-bold block">
                    Resa Sonora &amp; Utilizzo
                  </span>
                  <p className="text-[9.5px] text-neutral-300 italic leading-snug">
                    &ldquo;{item.vocalProfile}&rdquo;
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {item.bestFor.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/30 text-[8px] font-mono text-amber-200"
                      >
                        ✓ {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Page Controls */}
              <div className="flex items-center justify-between pt-1 mt-1 border-t border-white/10 shrink-0">
                <button
                  type="button"
                  onClick={() => setDescPage((p) => (p - 1 + 3) % 3)}
                  aria-label="Pagina precedente"
                  className="p-0.5 rounded bg-neutral-800 hover:bg-amber-500 hover:text-black text-neutral-200 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <div className="flex items-center gap-1.5">
                  {['Effetti', 'Info', 'Resa'].map((lbl, i) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setDescPage(i)}
                      className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold transition-colors cursor-pointer ${
                        descPage === i
                          ? 'bg-amber-400 text-black'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setDescPage((p) => (p + 1) % 3)}
                  aria-label="Pagina successiva"
                  className="p-0.5 rounded bg-neutral-800 hover:bg-amber-500 hover:text-black text-neutral-200 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* 5. BOTTOM FOOTER BAR */}
            <div className="relative z-10 flex items-center justify-between pt-1 text-[8px] font-mono text-neutral-400 shrink-0">
              <span className="text-amber-300/90 font-bold truncate">171 STUDIO • MESSINA</span>
              <span className="flex items-center gap-1 text-neutral-200 shrink-0">
                <RotateCw className="w-2.5 h-2.5 text-amber-400" />
                <span>Gira Retro</span>
              </span>
            </div>

            {/* OVERALL HOLOGRAPHIC FOIL SHIMMER */}
            <div
              className="absolute inset-0 pointer-events-none mix-blend-color-dodge opacity-65"
              style={{
                backgroundImage: `
                  radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.5) 0%, rgba(255,215,100,0.18) 25%, transparent 62%),
                  ${accent.foil}
                `,
                backgroundPosition: `${tilt.mx * 0.6}% ${tilt.my * 0.6}%`,
                backgroundSize: '180% 180%',
              }}
            />
          </div>
        </div>

        {/* ============================================================ */}
        {/* BACK FACE: 171 STYLE "AUDIOPACK" + FULL-BLEED SPINNING VINYL + 2D 171 LOGO */}
        {/* ============================================================ */}
        <div
          className="absolute inset-0 rounded-[18px] p-[8px] bg-gradient-to-br from-neutral-700 via-neutral-900 to-black overflow-hidden"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="relative w-full h-full rounded-[12px] bg-[#050507] overflow-hidden flex flex-col items-center justify-between py-4 px-3 border border-white/15">
            {/* Full-Bleed Spinning 33-RPM Vinyl Disc (covers all 4 corners like Home Page) */}
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full pointer-events-none"
              style={{
                backgroundImage: `
                  radial-gradient(circle, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 19%, transparent 20%),
                  repeating-radial-gradient(circle, #0a0a0d 0px, #0a0a0d 2px, #1a1a22 3px, #060608 4px)
                `,
                animation: 'spin 18s linear infinite',
              }}
            >
              {/* Vinyl Specular Light Cones */}
              <div
                className="absolute inset-0 rounded-full opacity-35"
                style={{
                  background:
                    'conic-gradient(from 25deg, transparent 0deg, rgba(255,255,255,0.38) 32deg, transparent 68deg, transparent 180deg, rgba(255,255,255,0.32) 212deg, transparent 248deg)',
                }}
              />
            </div>

            {/* Subtle Inner Hairline Frame */}
            <div className="absolute inset-2 rounded-lg border border-white/15 pointer-events-none" />

            {/* Top: AUDIOPACK in 171 Studio Angular Urban Style */}
            <div className="relative z-10 w-full text-center select-none pt-0.5">
              <span
                className="font-heading font-black text-[25px] tracking-[0.18em] text-neutral-100 uppercase inline-block leading-none -skew-x-12 drop-shadow-[0_4px_10px_rgba(0,0,0,0.95)]"
                style={{
                  textShadow: '0 2px 0 #171717, 0 4px 14px rgba(0,0,0,0.95)',
                }}
              >
                AUDIOPACK
              </span>
              <div className="mx-auto mt-1 w-24 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent" />
            </div>

            {/* Center: Dark Spinning Vinyl Center + Flat 2D 171 Logo */}
            <div className="relative z-10 flex items-center justify-center my-auto">
              <div className="w-40 h-40 rounded-full border border-white/15 bg-black/35 backdrop-blur-[1px] flex items-center justify-center p-4 shadow-[0_0_28px_rgba(0,0,0,0.9)]">
                <img
                  src={getAssetUrl('/assets/gear-cards/logo-171-back-light.png')}
                  alt="171 Studio Logo 2D"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]"
                />
              </div>
            </div>

            {/* Bottom: Upside-Down AUDIOPACK in 171 Studio Angular Urban Style */}
            <div className="relative z-10 w-full text-center select-none rotate-180 pb-0.5">
              <span
                className="font-heading font-black text-[25px] tracking-[0.18em] text-neutral-100 uppercase inline-block leading-none -skew-x-12 drop-shadow-[0_4px_10px_rgba(0,0,0,0.95)]"
                style={{
                  textShadow: '0 2px 0 #171717, 0 4px 14px rgba(0,0,0,0.95)',
                }}
              >
                AUDIOPACK
              </span>
              <div className="mx-auto mt-1 w-24 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
