import React, { useState } from 'react';
import { ArrowLeft, Users, Sliders, Radio } from 'lucide-react';
import { PageId } from '../types';
import { StudioButton } from './ui';
import { GearLockerSection, StudioGearItem } from './GearLockerSection';
import { GearCard3D } from './GearCard3D';
import { getAssetUrl } from '../utils/assetPath';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

interface TeamCardConfig {
  item: StudioGearItem;
  backgroundUrl: string;
  gearImageUrl: string;
  kanjiMark: string;
  specBadge: string;
  ovrScore: number;
}

/**
 * Generates an inline SVG data URI with a pure-black canvas so GearCard3D's
 * mix-blend-lighten composites cleanly over the holographic Japanese art.
 */
function createTeamCardSvg(initials: string, roleTag: string, accentHex: string): string {
  const safeTag = roleTag.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" width="320" height="220">
  <rect width="320" height="220" fill="#000000"/>
  <circle cx="160" cy="96" r="56" fill="none" stroke="${accentHex}" stroke-width="1.5" stroke-opacity="0.55" stroke-dasharray="6 4"/>
  <circle cx="160" cy="96" r="44" fill="#0A0A0A" stroke="${accentHex}" stroke-width="2"/>
  <text x="160" y="109" text-anchor="middle" fill="#EDEDEB" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="34" font-weight="800" letter-spacing="3">${initials}</text>
  <rect x="78" y="162" width="164" height="22" rx="4" fill="#141414" stroke="${accentHex}" stroke-width="1" stroke-opacity="0.8"/>
  <text x="160" y="177" text-anchor="middle" fill="${accentHex}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" font-weight="700" letter-spacing="2">3D PHOTO READY</text>
  <text x="160" y="204" text-anchor="middle" fill="#888885" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="9" letter-spacing="1.5">${safeTag}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const TEAM_CARDS: TeamCardConfig[] = [
  {
    item: {
      id: 'team-igor-rozanov',
      name: 'Igor Rozanov',
      brand: 'FOUNDER · SOUND ENGINEER & PRODUCER',
      category: 'interface',
      categoryLabel: 'FOUNDER · REGIA 171',
      badge: 'REGIA & MIX · OVR 99',
      role: 'Direzione Artistica & Mix/Master • 171 Studio Messina',
      isStandardInSession: true,
      highlightSpecs: [
        'Mix & Master Ibrido 192 kHz',
        'Produzione & Direzione Artistica',
        '171Plugin Innovation Architect',
        'Regia No-Glass Messina',
      ],
      description:
        "Fondatore di 171 Studio Messina, sound engineer e producer. Segue produzione, vocal tracking e mix/master su progetti come Mosca-Messina, Un po' come te e Stretto Cypher.",
      vocalProfile:
        'Approccio chirurgico ed emotivo in regia: equilibrio tra punch moderno, profondità analogica e traduzione immediata su ogni impianto.',
      bestFor: ['Mix & Master', 'Produzione', 'Mosca-Messina', "Un po' come te", 'Stretto Cypher'],
      chassisColor: 'amber',
    },
    backgroundUrl: '/assets/gear-cards/bg-jp-gold-wave.jpg',
    gearImageUrl: createTeamCardSvg('IR', 'FOUNDER // REGIA & MIX', '#F59E0B'),
    kanjiMark: '音響長',
    specBadge: 'MIX / MASTER',
    ovrScore: 99,
  },
  {
    item: {
      id: 'team-piotre',
      name: 'Piotre',
      brand: 'PRODUCER · BEATMAKER & SOUND DESIGNER',
      category: 'monitors',
      categoryLabel: 'PRODUCER · BEAT LAB',
      badge: 'PRODUZIONE · OVR 98',
      role: 'Beatmaking, Arrangiamento & Sound Design • 171 Studio',
      isStandardInSession: true,
      highlightSpecs: [
        'Beatmaking Custom & 808 Design',
        'Arrangiamento Strumentale & Synth',
        'Sound Design & Texture Originali',
        'Co-Produzione Diretta in Studio',
      ],
      description:
        "Producer, beatmaker e sound designer in forza a 171 Studio. Progetta beat su misura, arrangiamenti dinamici e sound design originale fianco a fianco con l'artista.",
      vocalProfile:
        'Strutture moderne, basse scolpite e sintetizzatori stratificati per lasciare spazio naturale alla voce fin dal primo take.',
      bestFor: ['Beatmaking', 'Arrangiamento', 'Sound Design', 'Synth & 808'],
      chassisColor: 'red',
    },
    backgroundUrl: '/assets/gear-cards/bg-jp-cyber-torii.jpg',
    gearImageUrl: createTeamCardSvg('PT', 'PRODUCER // BEATMAKER', '#FF4D00'),
    kanjiMark: '制作人',
    specBadge: 'BEATS / SYNTH',
    ovrScore: 98,
  },
  {
    item: {
      id: 'team-albert',
      name: 'Albert',
      brand: 'AUDIO ENGINEER · RECORDING & MIX',
      category: 'mics',
      categoryLabel: 'ENGINEER · REC & MIX',
      badge: 'FONICO · OVR 97',
      role: 'Vocal Tracking & Session Engineering • 171 Studio',
      isStandardInSession: true,
      highlightSpecs: [
        'Vocal Tracking & Ripresa Microfonica',
        'Session Engineering & Workflow Rapido',
        'Comping Vocale, Timing & Editing',
        'Pre-Mix & Bilanciamento Regia',
      ],
      description:
        'Audio engineer specializzato in recording e mix a 171 Studio. Cura vocal tracking, gestione della sessione e un workflow preciso e fluido per ogni take in studio.',
      vocalProfile:
        'Catena di ripresa pulita a zero latenza: ascolto immediato in cuffia, comping accurato e sessioni ordinate pronte per il mix.',
      bestFor: ['Vocal Tracking', 'Session Engineering', 'Recording', 'Mix'],
      chassisColor: 'emerald',
    },
    backgroundUrl: '/assets/gear-cards/bg-jp-kintsugi-zen.jpg',
    gearImageUrl: createTeamCardSvg('AB', 'ENGINEER // REC & MIX', '#10B981'),
    kanjiMark: '録音技師',
    specBadge: 'REC / MIX',
    ovrScore: 97,
  },
];

type StudioViewFilter = 'all' | 'gear' | 'team';

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const [viewFilter, setViewFilter] = useState<StudioViewFilter>('all');

  return (
    <div className="relative z-10 w-full min-h-[calc(100vh-5rem)] flex flex-col justify-between pt-24 sm:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Top Control Room Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-[#EDEDEB] hover:border-[#FF4D00] text-xs font-mono uppercase tracking-wider transition-colors duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00] cursor-pointer"
          aria-label="Torna alla Frontpage"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          <span>Torna alla Frontpage</span>
        </button>

        <span className="text-xs font-mono tracking-widest uppercase text-[#888885]">
          <span className="text-[#FF4D00] font-bold">[STUDIO &amp; GEAR // MESSINA]</span>
        </span>
      </div>

      {/* Minimal Control Room Header */}
      <header className="mb-10 pb-8 border-b border-white/[0.12] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#141414] border border-white/[0.12] text-[#FF4D00] text-[11px] font-mono tracking-widest uppercase">
            <Radio className="w-3.5 h-3.5" />
            <span>[STUDIO &amp; GEAR // MESSINA]</span>
          </div>
          <div className="flex items-center gap-3.5">
            <img
              src={getAssetUrl('/assets/171-logo-original-light.png')}
              alt="171 Studio"
              className="h-9 sm:h-11 w-auto object-contain shrink-0"
            />
            <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#EDEDEB] tracking-tight">
              Control Room &amp; 171Cards
            </h1>
          </div>
          <p className="text-sm sm:text-base text-[#888885] leading-relaxed">
            L&apos;arsenale hardware certificato e il team residente di 171 Studio Messina, in formato carte 3D interattive.
          </p>
        </div>

        {/* Clean Section Toggle */}
        <div
          className="inline-flex items-center p-1 rounded-sm bg-[#0A0A0A] border border-white/[0.12] self-start md:self-auto"
          role="tablist"
          aria-label="Filtra sezione Studio & Gear"
        >
          {(
            [
              { id: 'all', label: 'Tutto' },
              { id: 'gear', label: 'Gear 3D' },
              { id: 'team', label: 'Team 3D' },
            ] as const
          ).map((tab) => {
            const active = viewFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setViewFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-sm text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FF4D00] text-[#0A0A0A] font-bold'
                    : 'text-[#888885] hover:text-[#EDEDEB]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex flex-col gap-14">
        {/* 1. 3D Pokémon-Style Gear Locker */}
        {(viewFilter === 'all' || viewFilter === 'gear') && (
          <section className="studio-scroll-reveal" aria-label="Gear Locker 3D">
            <GearLockerSection onNavigate={onNavigate} />
          </section>
        )}

        {/* 2. TEAM 171 STUDIO // STAFF CARDS */}
        {(viewFilter === 'all' || viewFilter === 'team') && (
          <section className="studio-scroll-reveal space-y-6" aria-label="Team 171 Studio Staff Cards">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/[0.12]">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#FF4D00] font-bold mb-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span>TEAM 171 STUDIO // STAFF CARDS</span>
                </div>
                <h2 className="font-heading font-black text-2xl sm:text-3xl text-[#EDEDEB] tracking-tight">
                  Le Persone in Regia
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-[11px] font-mono text-[#888885] self-start sm:self-auto">
                <Sliders className="w-3.5 h-3.5 text-[#E52521]" />
                <span>3 STAFF CARDS • 171CARDS 3D</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start justify-items-center py-2">
              {TEAM_CARDS.map((card) => (
                <div key={card.item.id} className="w-full flex flex-col items-center">
                  <GearCard3D
                    item={card.item}
                    backgroundUrl={card.backgroundUrl}
                    gearImageUrl={card.gearImageUrl}
                    kanjiMark={card.kanjiMark}
                    specBadge={card.specBadge}
                    ovrScore={card.ovrScore}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Minimal Control Room CTA */}
        <div className="p-6 sm:p-7 rounded-sm bg-[#141414] border border-white/[0.12] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-mono text-[#FF4D00] uppercase tracking-widest block">
              [SESSIONE IN REGIA // MESSINA]
            </span>
            <p className="text-sm text-[#EDEDEB]">
              Prenota una sessione con il team e registra sulla catena hardware di 171 Studio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <StudioButton
              type="button"
              variant="primary"
              size="md"
              onClick={() => onNavigate('prenota-sessione')}
            >
              Prenota Sessione
            </StudioButton>
            <StudioButton
              type="button"
              variant="rack"
              size="md"
              onClick={() => onNavigate('plugin-innovation')}
            >
              I Nostri Plugin
            </StudioButton>
          </div>
        </div>
      </div>
    </div>
  );
};
