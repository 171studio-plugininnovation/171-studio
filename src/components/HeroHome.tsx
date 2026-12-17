import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  MapPin,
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

type HomeSectionKey = '00' | '01' | '02' | '03' | '04' | '05';
type HomeLayoutMode = 'overlap' | 'split-left' | 'split-right' | 'stacked' | 'text-only';
type HomeAspectRatio = 'aspect-[16/10]' | 'aspect-[4/3]' | 'aspect-video' | 'aspect-[21/9]';
type HomeScrimTone = 'dark' | 'medium' | 'light';
type HomeTextScale = 'compact' | 'normal' | 'large';

interface HomeSectionLayoutRule {
  mode: HomeLayoutMode;
  aspect: HomeAspectRatio;
  scrim: HomeScrimTone;
  textScale: HomeTextScale;
}

type HomeLayoutConfig = Partial<Record<HomeSectionKey | 'hero' | 'services' | 'gear' | 'works' | 'mix' | 'booking', Partial<HomeSectionLayoutRule>>>;

interface HomeServiceItem {
  num: string;
  title: string;
  summary: string;
  specs: string;
}

interface HomeWorkItem {
  side: string;
  artist: string;
  title: string;
  role: string;
  hrefType?: 'spotify' | 'youtube';
  pageId?: PageId;
}

interface HomeTextsConfig {
  enterButtonText?: string;
  landingBottomText?: string;
  topBarAddress?: string;
  heroEyebrow?: string;
  heroHeadline?: string;
  heroSubtitle?: string;
  heroCtaPrimary?: string;
  heroCtaSecondary?: string;
  telemetryLabel1?: string;
  telemetryVal1?: string;
  telemetryLabel2?: string;
  telemetryVal2?: string;
  telemetryLabel3?: string;
  telemetryVal3?: string;
  servicesEyebrow?: string;
  servicesTitle?: string;
  servicesHint?: string;
  servicesItems?: HomeServiceItem[];
  gearEyebrow?: string;
  gearTitle?: string;
  gearButtonText?: string;
  worksEyebrow?: string;
  worksTitle?: string;
  worksItems?: HomeWorkItem[];
  mixEyebrow?: string;
  mixTitle?: string;
  bookingEyebrow?: string;
  bookingTitle?: string;
  bookingSubtitle?: string;
  bookingAddress?: string;
  bookingCtaPrimary?: string;
  bookingFormTitle?: string;
}

const VALID_LAYOUT_MODES: readonly HomeLayoutMode[] = ['overlap', 'split-left', 'split-right', 'stacked', 'text-only'];
const VALID_ASPECTS: readonly HomeAspectRatio[] = ['aspect-[16/10]', 'aspect-[4/3]', 'aspect-video', 'aspect-[21/9]'];
const VALID_SCRIMS: readonly HomeScrimTone[] = ['dark', 'medium', 'light'];
const VALID_TEXT_SCALES: readonly HomeTextScale[] = ['compact', 'normal', 'large'];

const SECTION_SEMANTIC_KEY_MAP: Record<HomeSectionKey, 'hero' | 'services' | 'gear' | 'works' | 'mix' | 'booking'> = {
  '00': 'hero',
  '01': 'services',
  '02': 'gear',
  '03': 'works',
  '04': 'mix',
  '05': 'booking',
};

const getScrimPanelClass = (scrim: HomeScrimTone, isHeroOverlap = false): string => {
  if (isHeroOverlap) {
    if (scrim === 'dark') {
      return 'bg-[#0A0A0A]/92 lg:bg-gradient-to-r lg:from-[#0A0A0A] lg:via-[#0A0A0A]/95 lg:to-[#0A0A0A]/75';
    }
    if (scrim === 'light') {
      return 'bg-[#0A0A0A]/70 lg:bg-gradient-to-r lg:from-[#0A0A0A]/90 lg:via-[#0A0A0A]/75 lg:to-[#0A0A0A]/45';
    }
    return 'bg-[#0A0A0A]/85 lg:bg-gradient-to-r lg:from-[#0A0A0A] lg:via-[#0A0A0A]/90 lg:to-[#0A0A0A]/65';
  }
  if (scrim === 'light') return 'bg-[#0A0A0A]/65';
  if (scrim === 'medium') return 'bg-[#0A0A0A]/80';
  return 'bg-[#0A0A0A]/90';
};

const getHeadingScaleClass = (scale: HomeTextScale, variant: 'hero' | 'section' | 'compact-section'): string => {
  if (variant === 'hero') {
    if (scale === 'compact') return 'text-xl sm:text-3xl xl:text-4xl';
    if (scale === 'large') return 'text-3xl sm:text-5xl xl:text-[3.35rem]';
    return 'text-2xl sm:text-4xl xl:text-[2.85rem]';
  }
  if (variant === 'compact-section') {
    if (scale === 'compact') return 'text-lg sm:text-xl';
    if (scale === 'large') return 'text-2xl sm:text-3xl';
    return 'text-xl sm:text-2xl';
  }
  if (scale === 'compact') return 'text-xl sm:text-2xl';
  if (scale === 'large') return 'text-3xl sm:text-4xl';
  return 'text-2xl sm:text-3xl';
};

interface SectionPhotoSlot {
  key: string;
  src: string;
  code: string;
  title: string;
  caption: string;
}

const DEFAULT_SECTION_PHOTOS: SectionPhotoSlot[] = [
  {
    key: 'hero',
    src: '/assets/studio-gallery/lewitt-control-room.jpg',
    code: 'ROOM A — CONTROL ROOM // LEWITT RAY + APOLLO TWIN X',
    title: 'Regia & Microfono Lewitt',
    caption: 'Control room acusticamente trattata con monitoraggio Kali LP-6 e Auratone C50A',
  },
  {
    key: 'services',
    src: '/assets/studio-gallery/sessione-regia.jpg',
    code: 'WORKFLOW // ANALOG + DIGITAL HYBRID MIX',
    title: 'Sessione Mix & Master in Regia',
    caption: 'Workflow ibrido analogico/digitale calibrato sulle produzioni 171 Studio',
  },
  {
    key: 'gear',
    src: '/assets/studio-gallery/apollo-twin-x.jpg',
    code: 'CONVERSION // UAD APOLLO TWIN X DUO HERITAGE',
    title: 'Universal Audio Apollo Twin X',
    caption: 'Conversione a 192 kHz / 24-bit e preamplificatori Unison per riprese vocali dirette',
  },
  {
    key: 'works',
    src: '/assets/studio-gallery/rode-nt1a-regia.jpg',
    code: 'VOCAL PATH // RØDE NT1-A SIGNATURE',
    title: 'Postazione RØDE NT1-A Signature',
    caption: 'Ripresa vocale diretta senza vetro isolante per feedback immediato col fonico',
  },
  {
    key: 'mix',
    src: '/assets/studio-gallery/production-desk.jpg',
    code: 'PRODUCTION DESK // MIDI & ARRANGEMENT',
    title: 'Production Desk & Controller MIDI',
    caption: 'Postazione dedicata per beatmaking, arrangiamento e sound design su misura',
  },
  {
    key: 'booking',
    src: '/assets/studio-gallery/lounge-messina.jpg',
    code: 'LOUNGE // VIA GIUSEPPE LA FARINA 171, MESSINA',
    title: 'Area Lounge Vista Messina',
    caption: "Spazio relax riservato agli artisti tra una take e l'altra",
  },
];

interface EditorialPhotoPlateProps {
  photo: SectionPhotoSlot;
  indexLabel: string;
  priority?: boolean;
  splineUrl?: string;
  aspectClass?: string;
  className?: string;
  badgePosition?: 'top-right' | 'bottom-right';
  captionClassName?: string;
}

const EditorialPhotoPlate: React.FC<EditorialPhotoPlateProps> = ({
  photo,
  indexLabel,
  priority = false,
  splineUrl,
  aspectClass = 'aspect-[16/10]',
  className = '',
  badgePosition = 'top-right',
  captionClassName = '',
}) => (
  <figure className={`relative overflow-hidden border border-white/[0.12] bg-[#141414] ${className}`}>
    <div className={`relative w-full overflow-hidden bg-[#0A0A0A] ${aspectClass}`}>
      {splineUrl ? (
        <SplineScene
          sceneUrl={splineUrl}
          className="absolute inset-0 w-full h-full z-10"
        />
      ) : null}
      <img
        src={getAssetUrl(photo.src)}
        alt={`171 Studio Messina - ${photo.title}`}
        width={1600}
        height={1000}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className="w-full h-full object-cover contrast-105"
      />
      <div
        className={`absolute ${
          badgePosition === 'bottom-right' ? 'bottom-9 right-2.5' : 'top-2.5 right-2.5'
        } z-20 px-2 py-0.5 bg-[#0A0A0A]/85 border border-white/[0.12] font-mono text-[10px] uppercase tracking-widest text-[#EDEDEB]`}
      >
        {indexLabel} // PLATE
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0A0A0A]/90 via-[#0A0A0A]/45 to-transparent z-10"
      />
    </div>
    <figcaption
      className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-3 px-3 py-2.5 bg-[#141414] border-t border-white/[0.12] font-mono ${captionClassName}`}
    >
      <span className="text-[10px] uppercase tracking-wider text-[#FF4D00] leading-relaxed">
        {photo.code}
      </span>
      <span className="hidden sm:inline text-[10px] text-[#888885] leading-relaxed text-right">
        {photo.caption}
      </span>
    </figcaption>
  </figure>
);

const SERVICES_LIST = [
  {
    num: '01',
    title: 'RECORDING',
    summary: 'Ripresa vocale e strumentale in regia diretta senza vetro isolante.',
    specs: '192KHZ / 24-BIT · LEWITT RAY / RØDE NT1-A · MONITORAGGIO ZERO-LATENCY UNISON',
  },
  {
    num: '02',
    title: 'MIXING',
    summary: 'Bilanciamento chirurgico, dinamica, automazioni e profondità su stems o multitraccia.',
    specs: 'HYBRID DSP + ANALOG MODELING · KALI LP-6 + AURATONE C50A · 3 REVISIONI INCLUSE',
  },
  {
    num: '03',
    title: 'MASTERING',
    summary: 'Finalizzazione stereo calibrata per Spotify, Apple Music, YouTube e club system.',
    specs: 'LUFS TARGET -9 / -14 · TRUE PEAK -1.0 DBTP · DDP / WAV 24-BIT + MP3 320',
  },
  {
    num: '04',
    title: 'PRODUZIONE',
    summary: 'Beat su misura, arrangiamento, direzione artistica e sound design da zero.',
    specs: 'CUSTOM INSTRUMENTAL · VOCAL PRODUCTION · CO-WRITING & TRACKOUT COMPLETO',
  },
];

const GEAR_SHEET = [
  {
    category: 'MICROFONO',
    model: 'RØDE NT1-A Signature',
    role: 'Condensatore cardioide a diaframma largo · Ultra-low self-noise 5 dBA',
  },
  {
    category: 'MICROFONO',
    model: 'Lewitt RAY',
    role: 'Condensatore con tecnologia AURA auto-focus · Ripresa vocale dinamica',
  },
  {
    category: 'CONVERSIONE',
    model: 'Universal Audio Apollo Twin X Duo Heritage',
    role: 'Interfaccia Thunderbolt 3 · Preamp Unison · Conversione 192 kHz / 24-bit',
  },
  {
    category: 'CONTROLLER',
    model: 'Palmer Monicon L',
    role: 'Controller passivo da studio · Selezione monitor A/B e somma Mono',
  },
  {
    category: 'MONITOR',
    model: 'Kali Audio LP-6 2nd Wave',
    role: 'Nearfield bi-amplificati 6.5" · Risposta lineare per mix critico',
  },
  {
    category: 'REFERENCE',
    model: 'Auratone C50A',
    role: 'Single-driver cube reference · Controllo midrange e traduzione mono',
  },
  {
    category: 'CUFFIE',
    model: 'Sennheiser HD 600 / ATH-M50x',
    role: 'Open-back reference per mix/master + closed-back tracking in ripresa',
  },
  {
    category: 'POWER',
    model: 'Black Lion Audio PG-1 Type F',
    role: 'Power conditioner PG-90 filtering · Protezione e pulizia linea elettrica',
  },
];

const SELECTED_WORKS: Array<{
  side: string;
  artist: string;
  title: string;
  role: string;
  hrefType?: 'spotify' | 'youtube';
  pageId?: PageId;
}> = [
  {
    side: 'A1',
    artist: 'IGOR ROZANOV',
    title: 'MOSCA-MESSINA',
    role: 'MIXED BY US · REC & PROD',
    hrefType: 'spotify',
  },
  {
    side: 'A2',
    artist: 'IGOR ROZANOV',
    title: "UN PO' COME TE",
    role: 'MIXED BY US · VOCAL & MIX',
    hrefType: 'spotify',
  },
  {
    side: 'A3',
    artist: 'EUGENIO MARICCHIOLO & IGOR ROZANOV',
    title: 'STRETTO CYPHER',
    role: 'MIXED BY US · REC & MASTER',
    hrefType: 'youtube',
  },
  {
    side: 'B1',
    artist: 'EUGENIO MARICCHIOLO FEAT. SKILLA',
    title: 'DUE PASSI',
    role: 'MIXED BY US · MIX & MASTER',
    hrefType: 'spotify',
  },
  {
    side: 'B2',
    artist: 'EUGENIO MARICCHIOLO',
    title: 'A MESSINA',
    role: 'MIXED BY US · MIX & MASTER',
    hrefType: 'youtube',
  },
  {
    side: 'B3',
    artist: '171 STUDIO',
    title: 'THE GOD CYPHER',
    role: 'MIXED BY US · FULL ALBUM',
    pageId: 'the-god-cypher',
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
    currentUser,
    openAuthModal,
    createSupportThread,
  } = useStudio();

  const [internalHasEntered, setInternalHasEntered] = useState(false);
  const hasEntered = controlledHasEntered ?? internalHasEntered;
  const [isEntering, setIsEntering] = useState(false);
  const [isBookingTransition, setIsBookingTransition] = useState(false);

  const [hoveredService, setHoveredService] = useState<string | null>(null);
  const [showMediaEmbeds, setShowMediaEmbeds] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [isSpotifyPlaying, setIsSpotifyPlaying] = useState<boolean>(() =>
    Boolean((window as unknown as { __spotifyIsPlaying?: boolean }).__spotifyIsPlaying)
  );

  // Inline info-request form state (requires authenticated account)
  const [contactProjectType, setContactProjectType] = useState('Recording + Mix & Master');
  const [contactDemoLink, setContactDemoLink] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactAuthNotice, setContactAuthNotice] = useState(false);

  const landingSectionRef = useRef<HTMLElement | null>(null);
  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const transitionTimersRef = useRef<number[]>([]);
  const [vinylCenter, setVinylCenter] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];
    };
  }, []);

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
    const id = window.setTimeout(() => {
      if (onEnterSite) {
        onEnterSite();
      } else {
        setInternalHasEntered(true);
      }
      setIsEntering(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 550);
    transitionTimersRef.current.push(id);
  };

  const handleSpinningLogoToBooking = () => {
    setIsBookingTransition(true);
    const id = window.setTimeout(() => {
      setIsBookingTransition(false);
      onNavigate('prenota-sessione');
    }, 900);
    transitionTimersRef.current.push(id);
  };

  const scrollToSetup = () => {
    const el = document.getElementById('gear-setup');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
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

  const handleQuickContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setContactAuthNotice(true);
      openAuthModal(
        'Registrati o accedi per inviare una richiesta di informazioni allo Staff di 171 Studio.',
        { initialMode: 'register' }
      );
      return;
    }

    const trimmedMsg = contactMessage.trim();
    if (!trimmedMsg || contactSending) return;

    setContactSending(true);
    setContactAuthNotice(false);
    try {
      const demoLine = contactDemoLink.trim() ? `\nLink demo: ${contactDemoLink.trim()}` : '';
      await createSupportThread({
        reason: 'Richiesta Informazioni',
        subject: `Richiesta Info — ${contactProjectType}`,
        message: `Tipo di progetto: ${contactProjectType}${demoLine}\n\nDescrizione progetto:\n${trimmedMsg}`,
      });
      setContactMessage('');
      setContactDemoLink('');
      setContactSent(true);
    } finally {
      setContactSending(false);
    }
  };

  const getSectionPhoto = (index: number): SectionPhotoSlot => {
    const fallback = DEFAULT_SECTION_PHOTOS[index];
    const rawPhotos = (siteContent as { homeSectionPhotos?: unknown }).homeSectionPhotos;
    if (!rawPhotos || typeof rawPhotos !== 'object') return fallback;

    let entry: unknown;
    if (Array.isArray(rawPhotos)) {
      entry = rawPhotos[index];
    } else {
      const record = rawPhotos as Record<string, unknown>;
      entry = record[fallback.key] ?? record[String(index)] ?? record[String(index).padStart(2, '0')];
    }

    if (!entry || typeof entry !== 'object') return fallback;
    const slot = entry as { url?: string; src?: string; code?: string; title?: string; caption?: string };
    return {
      key: fallback.key,
      src: slot.url?.trim() || slot.src?.trim() || fallback.src,
      code: slot.code?.trim() || fallback.code,
      title: slot.title?.trim() || fallback.title,
      caption: slot.caption?.trim() || fallback.caption,
    };
  };

  const sectionPhotos = DEFAULT_SECTION_PHOTOS.map((_, idx) => getSectionPhoto(idx));

  const rawCms = siteContent as {
    homeTexts?: HomeTextsConfig;
    homeLayoutConfig?: HomeLayoutConfig;
  };
  const cmsTexts = rawCms.homeTexts;
  const pickText = (value: string | undefined, fallback: string) =>
    typeof value === 'string' && value.trim().length > 0 ? value : fallback;

  const homeTexts = {
    enterButtonText: pickText(cmsTexts?.enterButtonText, 'Entra nel Sito'),
    landingBottomText: pickText(
      cmsTexts?.landingBottomText,
      'VIA GIUSEPPE LA FARINA 171 • MESSINA • 192KHZ / 24-BIT'
    ),
    topBarAddress: pickText(
      cmsTexts?.topBarAddress,
      '171 STUDIO · VIA GIUSEPPE LA FARINA 171 · MESSINA'
    ),
    heroEyebrow: pickText(
      cmsTexts?.heroEyebrow,
      '[00 // CONTROL ROOM · MESSINA · 192KHZ / 24-BIT]'
    ),
    heroHeadline: pickText(
      cmsTexts?.heroHeadline,
      '171 STUDIO — REGISTRAZIONE, MIX & MASTER A MESSINA.'
    ),
    heroSubtitle: pickText(
      cmsTexts?.heroSubtitle,
      'Via Giuseppe La Farina 171 · Catena ibrida analogico/digitale senza vetro tra artista e fonico.'
    ),
    heroCtaPrimary: pickText(cmsTexts?.heroCtaPrimary, 'Prenota una sessione'),
    heroCtaSecondary: pickText(cmsTexts?.heroCtaSecondary, 'Scopri il Setup'),
    telemetryLabel1: pickText(cmsTexts?.telemetryLabel1, 'CONVERSIONE'),
    telemetryVal1: pickText(cmsTexts?.telemetryVal1, '192 KHZ / 24-BIT'),
    telemetryLabel2: pickText(cmsTexts?.telemetryLabel2, 'MICROFONI'),
    telemetryVal2: pickText(cmsTexts?.telemetryVal2, 'LEWITT + RØDE'),
    telemetryLabel3: pickText(cmsTexts?.telemetryLabel3, 'MONITOR'),
    telemetryVal3: pickText(cmsTexts?.telemetryVal3, 'KALI + AURATONE'),
    servicesEyebrow: pickText(cmsTexts?.servicesEyebrow, '[01 // SERVIZI DI REGIA]'),
    servicesTitle: pickText(cmsTexts?.servicesTitle, 'Workflow Operativo'),
    servicesHint: pickText(cmsTexts?.servicesHint, 'Seleziona un servizio per prenotare'),
    gearEyebrow: pickText(cmsTexts?.gearEyebrow, '[02 // THE GEAR & SIGNAL CHAIN]'),
    gearTitle: pickText(cmsTexts?.gearTitle, 'Hardware Spec Sheet'),
    gearButtonText: pickText(cmsTexts?.gearButtonText, 'Schede 3D & Filosofia'),
    worksEyebrow: pickText(cmsTexts?.worksEyebrow, '[03 // SELECTED WORKS · VINYL TRACKLIST]'),
    worksTitle: pickText(cmsTexts?.worksTitle, 'Crediti & Produzioni'),
    mixEyebrow: pickText(cmsTexts?.mixEyebrow, '[04 // CONFRONTO SONORO IN REGIA]'),
    mixTitle: pickText(cmsTexts?.mixTitle, 'Production Desk · Raw vs Mastered'),
    bookingEyebrow: pickText(
      cmsTexts?.bookingEyebrow,
      '[05 // PRENOTA O RICHIEDI INFORMAZIONI]'
    ),
    bookingTitle: pickText(
      cmsTexts?.bookingTitle,
      'Prenota una sessione o chiedi allo Staff.'
    ),
    bookingSubtitle: pickText(
      cmsTexts?.bookingSubtitle,
      'Per prenotare una sessione o inviare una richiesta di informazioni sul tuo progetto è necessario registrarsi o accedere al proprio Account 171 Studio.'
    ),
    bookingAddress: pickText(
      cmsTexts?.bookingAddress,
      'Via Giuseppe La Farina 171, 98123 Messina (ME)'
    ),
    bookingCtaPrimary: pickText(cmsTexts?.bookingCtaPrimary, 'Prenota Sessione'),
    bookingFormTitle: pickText(cmsTexts?.bookingFormTitle, 'Richiedi Informazioni'),
  };

  const servicesList: HomeServiceItem[] =
    Array.isArray(cmsTexts?.servicesItems) && cmsTexts.servicesItems.length > 0
      ? cmsTexts.servicesItems
      : SERVICES_LIST;

  const worksList: HomeWorkItem[] =
    Array.isArray(cmsTexts?.worksItems) && cmsTexts.worksItems.length > 0
      ? cmsTexts.worksItems
      : SELECTED_WORKS;

  const getSectionLayout = (
    key: HomeSectionKey,
    defaultRule: HomeSectionLayoutRule
  ): HomeSectionLayoutRule => {
    const cfg = rawCms.homeLayoutConfig;
    if (!cfg || typeof cfg !== 'object') return defaultRule;
    const rule = cfg[key] ?? cfg[SECTION_SEMANTIC_KEY_MAP[key]];
    if (!rule || typeof rule !== 'object') return defaultRule;

    const mode = VALID_LAYOUT_MODES.includes(rule.mode as HomeLayoutMode)
      ? (rule.mode as HomeLayoutMode)
      : defaultRule.mode;
    const aspect = VALID_ASPECTS.includes(rule.aspect as HomeAspectRatio)
      ? (rule.aspect as HomeAspectRatio)
      : defaultRule.aspect;
    const scrim = VALID_SCRIMS.includes(rule.scrim as HomeScrimTone)
      ? (rule.scrim as HomeScrimTone)
      : defaultRule.scrim;
    const textScale = VALID_TEXT_SCALES.includes(rule.textScale as HomeTextScale)
      ? (rule.textScale as HomeTextScale)
      : defaultRule.textScale;

    return { mode, aspect, scrim, textScale };
  };

  const layout00 = getSectionLayout('00', {
    mode: 'overlap',
    aspect: 'aspect-[16/10]',
    scrim: 'medium',
    textScale: 'normal',
  });
  const layout01 = getSectionLayout('01', {
    mode: 'overlap',
    aspect: 'aspect-[4/3]',
    scrim: 'dark',
    textScale: 'normal',
  });
  const layout02 = getSectionLayout('02', {
    mode: 'overlap',
    aspect: 'aspect-[4/3]',
    scrim: 'dark',
    textScale: 'normal',
  });
  const layout03 = getSectionLayout('03', {
    mode: 'overlap',
    aspect: 'aspect-[4/3]',
    scrim: 'dark',
    textScale: 'normal',
  });
  const layout04 = getSectionLayout('04', {
    mode: 'overlap',
    aspect: 'aspect-[16/10]',
    scrim: 'dark',
    textScale: 'normal',
  });
  const layout05 = getSectionLayout('05', {
    mode: 'overlap',
    aspect: 'aspect-[4/3]',
    scrim: 'medium',
    textScale: 'normal',
  });

  return (
    <div className="relative z-10 w-full bg-[#0A0A0A] text-[#EDEDEB]">
      {/* SPINNING 3D 171 LOGO LOADING TRANSITION TO BOOKING */}
      <AnimatePresence>
        {isBookingTransition && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-[150] bg-[#0A0A0A]/95 flex flex-col items-center justify-center gap-4"
          >
            <Logo3D size="sm" spinSpeed={2.8} />
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#FF4D00]">
              Apertura Desk Prenotazioni...
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* PHASE 1: LANDING GATE ("ENTRA NEL SITO" + 3D LOGO + VINYL)            */}
      {/* ===================================================================== */}
      <AnimatePresence mode="wait">
        {!hasEntered ? (
          <motion.section
            ref={landingSectionRef}
            key="landing-curtain"
            initial={{ opacity: 1, scale: 1 }}
            animate={isEntering ? { opacity: 0, scale: 1.08 } : { opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between pt-5 pb-6 px-4 sm:pt-8 sm:pb-8 sm:px-8 overflow-hidden bg-[#0A0A0A]"
            aria-label="Ingresso 171 Studio"
          >
            {/* Interactive 3D Spline background (when .splinecode URL is configured) */}
            {splineLandingUrl && (
              <SplineScene
                sceneUrl={splineLandingUrl}
                className="absolute inset-0 w-full h-full z-0"
              />
            )}

            {/* Photorealistic 33 RPM Control Room vinyl strictly in z-0 background, centered on 171 STUDIO */}
            <div
              className={`absolute inset-0 z-0 pointer-events-none overflow-hidden transition-opacity duration-700 ${
                isSpotifyPlaying ? 'opacity-100' : 'opacity-85'
              }`}
              aria-hidden="true"
            >
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: vinylCenter ? `${vinylCenter.x}px` : '50%',
                  top: vinylCenter ? `${vinylCenter.y}px` : '42%',
                }}
              >
                <div
                  className="relative w-[195vmax] h-[195vmax] rounded-full overflow-hidden will-change-transform animate-spin"
                  style={{
                    animationDuration: '18s',
                    animationTimingFunction: 'linear',
                    animationPlayState: isSpotifyPlaying ? 'running' : 'paused',
                  }}
                >
                  <img
                    src={getAssetUrl('/assets/vinyl-4k-disc.jpg')}
                    alt=""
                    className="w-full h-full object-cover scale-[1.06] select-none"
                  />
                </div>
              </div>

              {/* Brushed Metallic-White Center Vinyl Label with circular 171 STUDIO 2026 & services text */}
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 w-[330px] h-[330px] sm:w-[500px] sm:h-[500px] rounded-full border-[3px] border-[#0A0A0A] flex items-center justify-center overflow-hidden"
                style={{
                  left: vinylCenter ? `${vinylCenter.x}px` : '50%',
                  top: vinylCenter ? `${vinylCenter.y}px` : '42%',
                  background: [
                    'conic-gradient(from 35deg at 50% 50%, rgba(255,255,255,0.96) 0deg, rgba(212,216,222,0.88) 42deg, rgba(255,255,255,0.98) 88deg, rgba(198,203,210,0.85) 140deg, rgba(250,251,252,0.96) 195deg, rgba(208,212,219,0.86) 248deg, rgba(255,255,255,0.98) 305deg, rgba(218,222,228,0.9) 340deg, rgba(255,255,255,0.96) 360deg)',
                    'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #ECEEF1 42%, #D5D9DF 78%, #BFC5CD 100%)',
                  ].join(', '),
                  boxShadow:
                    '0 0 60px rgba(0,0,0,0.88), inset 0 2px 3px rgba(255,255,255,0.95), inset 0 -4px 10px rgba(0,0,0,0.22), inset 0 0 38px rgba(120,126,134,0.28)',
                }}
              >
                {/* Subtle brushed metallic radial highlight ring */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-full opacity-50"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 42%, rgba(255,255,255,0.12) 60%, rgba(255,255,255,0.65) 100%)',
                  }}
                  aria-hidden="true"
                />
                <svg
                  viewBox="0 0 300 300"
                  className={`w-full h-full will-change-transform animate-spin`}
                  style={{
                    animationDuration: '18s',
                    animationTimingFunction: 'linear',
                    animationPlayState: isSpotifyPlaying ? 'running' : 'paused',
                  }}
                  aria-hidden="true"
                >
                  <defs>
                    <path
                      id="vinylOuterRingPath"
                      d="M 150,150 m -134,0 a 134,134 0 1,1 268,0 a 134,134 0 1,1 -268,0"
                    />
                    <path
                      id="vinylInnerRingPath"
                      d="M 150,150 m -114,0 a 114,114 0 1,1 228,0 a 114,114 0 1,1 -228,0"
                    />
                  </defs>
                  <circle
                    cx="150"
                    cy="150"
                    r="143"
                    fill="none"
                    stroke="#0A0A0A"
                    strokeWidth="1"
                    strokeOpacity="0.22"
                  />
                  <circle
                    cx="150"
                    cy="150"
                    r="124"
                    fill="none"
                    stroke="#FF4D00"
                    strokeWidth="1.2"
                    strokeOpacity="0.55"
                  />
                  <circle
                    cx="150"
                    cy="150"
                    r="104"
                    fill="none"
                    stroke="#0A0A0A"
                    strokeWidth="0.8"
                    strokeOpacity="0.18"
                  />
                  <text
                    fill="#0A0A0A"
                    fontSize="8.3"
                    fontWeight="800"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    letterSpacing="2.1"
                  >
                    <textPath href="#vinylOuterRingPath" startOffset="0%">
                      171 STUDIO 2026 • © ALL RIGHTS RESERVED • RECORDING • MIXING • MASTERING • PRODUZIONE •
                    </textPath>
                  </text>
                  <text
                    fill="#555552"
                    fontSize="6.8"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    letterSpacing="2.2"
                  >
                    <textPath href="#vinylInnerRingPath" startOffset="0%">
                      33⅓ RPM • STEREO • 192KHZ / 24-BIT • VIA GIUSEPPE LA FARINA 171 • MESSINA • 171STUDIO.IT •
                    </textPath>
                  </text>
                </svg>
              </div>
            </div>

            {/* Top telemetry bar (preserves LIVE REACH for E2E verification) */}
            <div className="relative z-10 w-full max-w-6xl flex items-center justify-between gap-3 text-[11px] font-mono text-[#888885] border-b border-white/[0.12] pb-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={getAssetUrl('/assets/171-logo-original-light.png')}
                  alt="171 Studio Logo"
                  width={72}
                  height={24}
                  className="h-5 w-auto object-contain opacity-90 shrink-0"
                />
                <span className="uppercase tracking-widest text-[#EDEDEB] truncate">
                  <span className="sm:hidden">171 STUDIO · MESSINA</span>
                  <span className="hidden sm:inline">171 STUDIO • STUDIO DI REGISTRAZIONE MESSINA</span>
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden sm:inline">
                  LIVE REACH: <strong className="text-[#EDEDEB]">{visitorCount.toLocaleString('it-IT')}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#EDEDEB] font-semibold whitespace-nowrap shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E52521]" aria-hidden="true" />
                  {liveOnlineCount} online
                </span>
              </div>
            </div>

            {/* Center 3D Metallic Logo + Enter CTA */}
            <div className="relative z-20 flex flex-col items-center text-center w-full max-w-2xl my-auto py-2 sm:py-4">
              <div ref={logoWrapRef} className="mb-5 sm:mb-7 flex items-center justify-center">
                <div className="scale-[0.78] sm:scale-[0.84]">
                  <Logo3D size="lg" spinSpeed={0.55} onClick={handleEnterSite} />
                </div>
              </div>

              <button
                type="button"
                onClick={handleEnterSite}
                className="px-6 py-3.5 sm:px-8 sm:py-4 bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] hover:text-[#0A0A0A] font-heading font-black text-xs sm:text-sm uppercase tracking-[0.18em] transition-colors duration-[140ms] flex items-center gap-2.5 cursor-pointer active:scale-[0.98]"
              >
                <span className="w-2 h-2 rounded-full bg-[#E52521]" aria-hidden="true" />
                <span>{homeTexts.enterButtonText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="mt-4 sm:mt-5 w-full flex justify-center">
                <AudioVisualizer interactive={true} instanceId="landing-spotify" autoPlay={true} hideMenu={true} />
              </div>
            </div>

            <h1 className="sr-only">171 Studio Messina — Studio di Registrazione, Mix e Master</h1>
            <span className="relative z-10 text-[10px] font-mono uppercase tracking-[0.25em] text-[#888885] text-center">
              {homeTexts.landingBottomText}
            </span>
          </motion.section>
        ) : (
          /* ================================================================= */
          /* PHASE 2: CONTROL ROOM EDITORIAL / ANALOG-INDUSTRIAL LANDING PAGE  */
          /* ================================================================= */
          <motion.div
            key="studio-inside"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 space-y-12 sm:space-y-16 overflow-x-clip"
          >
            {/* TOP TELEMETRY BAR */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#888885] border-b border-white/[0.12] pb-2.5">
              <div className="flex items-center gap-3">
                <img
                  src={getAssetUrl('/assets/171-logo-original-light.png')}
                  alt="171 Studio Logo"
                  width={72}
                  height={24}
                  className="h-5 w-auto object-contain opacity-90 shrink-0"
                />
                <span>{homeTexts.topBarAddress}</span>
              </div>
              <span className="flex items-center gap-3">
                <span>
                  LIVE REACH: <strong className="text-[#EDEDEB]">{visitorCount.toLocaleString('it-IT')}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#EDEDEB]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E52521]" aria-hidden="true" />
                  {liveOnlineCount} online
                </span>
              </span>
            </div>

            {/* =============================================================== */}
            {/* 00 · EDITORIAL COLLAGE HERO                                     */}
            {/* =============================================================== */}
            <section
              className="border-b border-white/[0.12] pb-10 sm:pb-12"
              aria-label="171 Studio Control Room"
            >
              <div
                className={
                  layout00.mode === 'overlap'
                    ? 'grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0'
                    : layout00.mode === 'split-left' || layout00.mode === 'split-right'
                      ? 'grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8'
                      : 'space-y-6'
                }
              >
                {/* Photo Plate */}
                {layout00.mode !== 'text-only' && (
                  <div
                    className={
                      layout00.mode === 'overlap'
                        ? 'lg:col-span-8 lg:col-start-5 lg:row-start-1 relative order-2 lg:order-none'
                        : layout00.mode === 'split-left'
                          ? 'lg:col-span-6 relative order-2'
                          : layout00.mode === 'split-right'
                            ? 'lg:col-span-6 relative order-2 lg:order-1'
                            : 'w-full relative'
                    }
                  >
                    <EditorialPhotoPlate
                      photo={sectionPhotos[0]}
                      indexLabel="00"
                      priority
                      splineUrl={splineLandingUrl}
                      aspectClass={layout00.aspect}
                      captionClassName={
                        layout00.mode === 'overlap'
                          ? 'lg:pl-[44%] lg:flex-col lg:items-end text-right'
                          : ''
                      }
                    />
                    {layout00.mode === 'overlap' && (
                      <div
                        aria-hidden="true"
                        className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent z-10"
                      />
                    )}
                  </div>
                )}

                {/* Headline + Subtitle + CTAs */}
                <div
                  className={
                    layout00.mode === 'overlap'
                      ? 'lg:col-span-7 lg:col-start-1 lg:row-start-1 relative z-20 space-y-5 lg:py-4 lg:pr-6 order-1 lg:order-none'
                      : layout00.mode === 'split-left'
                        ? 'lg:col-span-6 relative z-20 space-y-5 order-1'
                        : layout00.mode === 'split-right'
                          ? 'lg:col-span-6 relative z-20 space-y-5 order-1 lg:order-2'
                          : 'w-full relative z-20 space-y-5'
                  }
                >
                  <div
                    className={`space-y-3.5 ${getScrimPanelClass(
                      layout00.scrim,
                      layout00.mode === 'overlap'
                    )} p-4 sm:p-5 lg:p-6 border border-white/[0.12] backdrop-blur-[2px]`}
                  >
                    <span className="inline-block text-[11px] font-mono uppercase tracking-[0.18em] text-[#FF4D00]">
                      {homeTexts.heroEyebrow}
                    </span>

                    <h1
                      className={`${getHeadingScaleClass(
                        layout00.textScale,
                        'hero'
                      )} font-heading font-black uppercase tracking-[-0.03em] leading-[0.98] text-[#EDEDEB]`}
                    >
                      {homeTexts.heroHeadline}
                    </h1>

                    <p className="text-sm text-[#888885] font-normal leading-relaxed max-w-lg">
                      {homeTexts.heroSubtitle}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleSpinningLogoToBooking}
                        className="px-5 py-3 bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-[0.14em] transition-colors duration-[140ms] flex items-center gap-2 cursor-pointer active:scale-[0.98]"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#E52521]" aria-hidden="true" />
                        <span>{homeTexts.heroCtaPrimary}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={scrollToSetup}
                        className="px-4 py-3 bg-[#141414] hover:bg-[#1E1E1E] text-[#EDEDEB] border border-white/[0.12] hover:border-white/30 font-mono text-xs uppercase tracking-[0.14em] transition-colors duration-[140ms] cursor-pointer"
                      >
                        {homeTexts.heroCtaSecondary}
                      </button>
                    </div>

                    {/* Hardware Quick Telemetry */}
                    <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/[0.12] font-mono text-[10px] sm:text-[11px]">
                      <div>
                        <span className="text-[#888885] block">{homeTexts.telemetryLabel1}</span>
                        <span className="text-[#EDEDEB]">{homeTexts.telemetryVal1}</span>
                      </div>
                      <div>
                        <span className="text-[#888885] block">{homeTexts.telemetryLabel2}</span>
                        <span className="text-[#EDEDEB]">{homeTexts.telemetryVal2}</span>
                      </div>
                      <div>
                        <span className="text-[#888885] block">{homeTexts.telemetryLabel3}</span>
                        <span className="text-[#EDEDEB]">{homeTexts.telemetryVal3}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* 01 · SEZIONE SERVIZI (ASYMMETRIC COLLAGE + TECHNICAL LIST)      */}
            {/* =============================================================== */}
            <section className="studio-scroll-reveal" aria-label="Servizi di Studio">
              <div
                className={
                  layout01.mode === 'overlap' || layout01.mode === 'split-left' || layout01.mode === 'split-right'
                    ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start'
                    : 'space-y-6'
                }
              >
                {/* Header + Compact Technical Service List */}
                <div
                  className={
                    layout01.mode === 'overlap'
                      ? 'lg:col-span-7 space-y-4'
                      : layout01.mode === 'split-left'
                        ? 'lg:col-span-7 order-1 space-y-4'
                        : layout01.mode === 'split-right'
                          ? 'lg:col-span-7 order-1 lg:order-2 space-y-4'
                          : 'w-full space-y-4'
                  }
                >
                  <div
                    className={`relative z-20 ${
                      layout01.mode === 'overlap' ? 'lg:-mr-12' : ''
                    } ${getScrimPanelClass(
                      layout01.scrim
                    )} border border-white/[0.12] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2`}
                  >
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
                        {homeTexts.servicesEyebrow}
                      </span>
                      <h2
                        className={`${getHeadingScaleClass(
                          layout01.textScale,
                          'section'
                        )} font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]`}
                      >
                        {homeTexts.servicesTitle}
                      </h2>
                    </div>
                    <span className="text-[10px] font-mono text-[#888885] uppercase">
                      {homeTexts.servicesHint}
                    </span>
                  </div>

                  <div className="border-t border-white/[0.12]">
                    {servicesList.map((service) => {
                      const isActive = hoveredService === service.num;
                      return (
                        <button
                          key={service.num}
                          type="button"
                          onClick={() => onNavigate('prenota-sessione')}
                          onMouseEnter={() => setHoveredService(service.num)}
                          onMouseLeave={() => setHoveredService(null)}
                          onFocus={() => setHoveredService(service.num)}
                          onBlur={() => setHoveredService(null)}
                          className="w-full text-left border-b border-white/[0.12] py-3.5 sm:py-4 px-2.5 sm:px-4 bg-[#0A0A0A] hover:bg-[#141414] transition-colors duration-[140ms] cursor-pointer group"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-baseline gap-2.5">
                                <span className="font-mono text-xs text-[#FF4D00] shrink-0">
                                  {service.num} //
                                </span>
                                <h3 className="text-lg sm:text-xl font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB] group-hover:text-[#FF4D00] transition-colors duration-[140ms]">
                                  {service.title}
                                </h3>
                              </div>
                              <p className="text-xs sm:text-sm text-[#EDEDEB]/90">
                                {service.summary}
                              </p>
                              <p
                                className={`font-mono text-[10px] sm:text-[11px] uppercase tracking-wider transition-colors duration-[140ms] ${
                                  isActive ? 'text-[#FF4D00]' : 'text-[#888885]'
                                }`}
                              >
                                {service.specs}
                              </p>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#888885] group-hover:text-[#FF4D00] transition-colors duration-[140ms] shrink-0 mt-1" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Editorial Photo Plate */}
                {layout01.mode !== 'text-only' && (
                  <div
                    className={
                      layout01.mode === 'overlap'
                        ? 'lg:col-span-5 lg:pt-6'
                        : layout01.mode === 'split-left'
                          ? 'lg:col-span-5 order-2'
                          : layout01.mode === 'split-right'
                            ? 'lg:col-span-5 order-2 lg:order-1'
                            : 'w-full'
                    }
                  >
                    <EditorialPhotoPlate
                      photo={sectionPhotos[1]}
                      indexLabel="01"
                      aspectClass={layout01.aspect}
                    />
                  </div>
                )}
              </div>
            </section>

            {/* =============================================================== */}
            {/* 02 · THE GEAR / SETUP (PHOTO PLATE + SPEC SHEET)                */}
            {/* =============================================================== */}
            <section id="gear-setup" className="studio-scroll-reveal" aria-label="The Gear e Setup">
              <div
                className={
                  layout02.mode === 'overlap' || layout02.mode === 'split-left' || layout02.mode === 'split-right'
                    ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start'
                    : 'space-y-6'
                }
              >
                {/* Editorial Photo Plate */}
                {layout02.mode !== 'text-only' && (
                  <div
                    className={
                      layout02.mode === 'overlap'
                        ? 'lg:col-span-5 order-2 lg:order-1 lg:pt-6'
                        : layout02.mode === 'split-left'
                          ? 'lg:col-span-5 order-2'
                          : layout02.mode === 'split-right'
                            ? 'lg:col-span-5 order-2 lg:order-1'
                            : 'w-full order-2'
                    }
                  >
                    <EditorialPhotoPlate
                      photo={sectionPhotos[2]}
                      indexLabel="02"
                      aspectClass={layout02.aspect}
                    />
                  </div>
                )}

                {/* Header + Compact Spec Sheet Table */}
                <div
                  className={
                    layout02.mode === 'overlap'
                      ? 'lg:col-span-7 order-1 lg:order-2 space-y-4'
                      : layout02.mode === 'split-left'
                        ? 'lg:col-span-7 order-1 space-y-4'
                        : layout02.mode === 'split-right'
                          ? 'lg:col-span-7 order-1 lg:order-2 space-y-4'
                          : 'w-full order-1 space-y-4'
                  }
                >
                  <div
                    className={`relative z-20 ${
                      layout02.mode === 'overlap' ? 'lg:-ml-12' : ''
                    } ${getScrimPanelClass(
                      layout02.scrim
                    )} border border-white/[0.12] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3`}
                  >
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
                        {homeTexts.gearEyebrow}
                      </span>
                      <h2
                        className={`${getHeadingScaleClass(
                          layout02.textScale,
                          'section'
                        )} font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]`}
                      >
                        {homeTexts.gearTitle}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate('chi-siamo')}
                      className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#EDEDEB] hover:text-[#FF4D00] border border-white/[0.12] hover:border-[#FF4D00] bg-[#141414] px-3 py-1.5 transition-colors duration-[140ms] cursor-pointer self-start sm:self-auto"
                    >
                      <span>{homeTexts.gearButtonText}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="border border-white/[0.12] bg-[#0A0A0A] overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/[0.12] bg-[#141414] font-mono text-[10px] uppercase tracking-widest text-[#888885]">
                          <th className="py-2.5 px-3">CAT</th>
                          <th className="py-2.5 px-3">HARDWARE</th>
                          <th className="py-2.5 px-3">RUOLO IN REGIA</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.12] text-xs">
                        {GEAR_SHEET.map((item) => (
                          <tr
                            key={item.model}
                            className="hover:bg-[#141414] transition-colors duration-[140ms]"
                          >
                            <td className="py-2.5 px-3 font-mono text-[10px] uppercase tracking-wider text-[#FF4D00] whitespace-nowrap">
                              {item.category}
                            </td>
                            <td className="py-2.5 px-3 font-heading font-bold text-[#EDEDEB] whitespace-nowrap">
                              {item.model}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px] text-[#888885]">
                              {item.role}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* 03 · SELECTED WORKS / CREDITI (COMPACT TRACKLIST + PHOTO PLATE) */}
            {/* =============================================================== */}
            <section className="space-y-4 studio-scroll-reveal" aria-label="Selected Works e Crediti">
              <div
                className={
                  layout03.mode === 'overlap' || layout03.mode === 'split-left' || layout03.mode === 'split-right'
                    ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start'
                    : 'space-y-6'
                }
              >
                {/* Header + Compact Vinyl Tracklist */}
                <div
                  className={
                    layout03.mode === 'overlap'
                      ? 'lg:col-span-8 space-y-4'
                      : layout03.mode === 'split-left'
                        ? 'lg:col-span-8 order-1 space-y-4'
                        : layout03.mode === 'split-right'
                          ? 'lg:col-span-8 order-1 lg:order-2 space-y-4'
                          : 'w-full space-y-4'
                  }
                >
                  <div
                    className={`relative z-20 ${
                      layout03.mode === 'overlap' ? 'lg:-mr-12' : ''
                    } ${getScrimPanelClass(
                      layout03.scrim
                    )} border border-white/[0.12] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3`}
                  >
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
                        {homeTexts.worksEyebrow}
                      </span>
                      <h2
                        className={`${getHeadingScaleClass(
                          layout03.textScale,
                          'section'
                        )} font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]`}
                      >
                        {homeTexts.worksTitle}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowMediaEmbeds((v) => !v)}
                        className="px-3 py-1.5 border border-white/[0.12] bg-[#141414] hover:border-[#FF4D00] text-[11px] font-mono uppercase tracking-wider text-[#EDEDEB] transition-colors duration-[140ms] cursor-pointer"
                      >
                        {showMediaEmbeds ? 'Chiudi Player' : 'Player Spotify / YT'}
                      </button>

                      {isMaster && (
                        <button
                          type="button"
                          onClick={() => setShowConfig((v) => !v)}
                          className="p-1.5 bg-[#141414] border border-white/[0.12] text-[#888885] hover:text-[#FF4D00] transition-colors duration-[140ms] cursor-pointer"
                          title="Configura ID Playlist (Solo Master)"
                          aria-label="Configura playlist"
                        >
                          <Settings2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {showConfig && isMaster && (
                    <div className="p-3.5 bg-[#141414] border border-[#FF4D00]/40 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={siteContent.spotifyPlaylistId || ''}
                        onChange={(e) => updateSiteContent({ spotifyPlaylistId: e.target.value.trim() })}
                        placeholder="ID Playlist Spotify"
                        className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] font-mono"
                      />
                      <input
                        type="text"
                        value={siteContent.youtubePlaylistId || ''}
                        onChange={(e) => updateSiteContent({ youtubePlaylistId: e.target.value.trim() })}
                        placeholder="ID Playlist YouTube"
                        className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] font-mono"
                      />
                      <input
                        type="text"
                        value={splineLandingUrl}
                        onChange={(e) => updateSiteContent({ splineLandingUrl: e.target.value.trim() } as Record<string, unknown>)}
                        placeholder="URL Scena Spline (.splinecode)"
                        className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] font-mono"
                      />
                    </div>
                  )}

                  {/* Compact Vinyl Tracklist */}
                  <div className="border-t border-b border-white/[0.12] divide-y divide-white/[0.12]">
                    {worksList.map((work) => {
                      const externalHref =
                        work.hrefType === 'spotify'
                          ? `https://open.spotify.com/playlist/${spotifyId}`
                          : work.hrefType === 'youtube'
                            ? `https://www.youtube.com/playlist?list=${youtubeId}`
                            : null;

                      return (
                        <div
                          key={work.side}
                          className="grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-3 items-center py-2.5 px-3 bg-[#0A0A0A] hover:bg-[#141414] transition-colors duration-[140ms]"
                        >
                          <div className="md:col-span-1 font-mono text-xs text-[#FF4D00]">
                            {work.side}
                          </div>
                          <div className="md:col-span-3 font-mono text-[11px] uppercase tracking-wider text-[#888885] truncate">
                            {work.artist}
                          </div>
                          <div className="md:col-span-4 font-heading font-bold uppercase text-sm text-[#EDEDEB] truncate">
                            {work.title}
                          </div>
                          <div className="md:col-span-2 font-mono text-[10px] uppercase tracking-wider text-[#FF4D00] truncate">
                            {work.role}
                          </div>
                          <div className="md:col-span-2 flex md:justify-end">
                            {externalHref ? (
                              <a
                                href={externalHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#EDEDEB] hover:text-[#FF4D00] transition-colors duration-[140ms]"
                              >
                                <span>ASCOLTA</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => work.pageId && onNavigate(work.pageId)}
                                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#EDEDEB] hover:text-[#FF4D00] transition-colors duration-[140ms] cursor-pointer"
                              >
                                <span>ASCOLTA</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Editorial Works Photo Plate */}
                {layout03.mode !== 'text-only' && (
                  <div
                    className={
                      layout03.mode === 'overlap'
                        ? 'lg:col-span-4 lg:pt-6'
                        : layout03.mode === 'split-left'
                          ? 'lg:col-span-4 order-2'
                          : layout03.mode === 'split-right'
                            ? 'lg:col-span-4 order-2 lg:order-1'
                            : 'w-full'
                    }
                  >
                    <EditorialPhotoPlate
                      photo={sectionPhotos[3]}
                      indexLabel="03"
                      aspectClass={layout03.aspect}
                    />
                  </div>
                )}
              </div>

              {/* Optional Inline Spotify & YouTube Embeds */}
              {showMediaEmbeds && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                  <div className="border border-white/[0.12] bg-[#141414] p-4 space-y-3">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="uppercase text-[#EDEDEB]">SPOTIFY // MASTER 171 STUDIO</span>
                      <a
                        href={`https://open.spotify.com/playlist/${spotifyId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#FF4D00] hover:underline inline-flex items-center gap-1"
                      >
                        Apri <ExternalLink className="w-3 h-3" />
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
                      className="border border-white/[0.12]"
                    />
                  </div>

                  <div className="border border-white/[0.12] bg-[#141414] p-4 space-y-3">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="uppercase text-[#EDEDEB]">YOUTUBE // VIDEOCLIP &amp; SESSIONI</span>
                      <a
                        href={`https://www.youtube.com/playlist?list=${youtubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#FF4D00] hover:underline inline-flex items-center gap-1"
                      >
                        Guarda <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="aspect-video w-full border border-white/[0.12] bg-[#0A0A0A]">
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
                </div>
              )}
            </section>

            {/* =============================================================== */}
            {/* 04 · MIX BEFORE / AFTER A-B SWITCH (OVERLAPPING PHOTO STRIP)    */}
            {/* =============================================================== */}
            <section className="space-y-4 studio-scroll-reveal" aria-label="Mix Before After">
              <div
                className={
                  layout04.mode === 'overlap'
                    ? 'grid grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-0'
                    : layout04.mode === 'split-left' || layout04.mode === 'split-right'
                      ? 'grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8'
                      : 'space-y-4'
                }
              >
                <div
                  className={`${
                    layout04.mode === 'overlap'
                      ? 'lg:col-span-6 lg:col-start-1 lg:row-start-1 relative z-20'
                      : layout04.mode === 'split-left'
                        ? 'lg:col-span-5 order-1 relative z-20'
                        : layout04.mode === 'split-right'
                          ? 'lg:col-span-5 order-1 lg:order-2 relative z-20'
                          : 'w-full relative z-20'
                  } ${getScrimPanelClass(
                    layout04.scrim
                  )} border border-white/[0.12] p-4 sm:p-6`}
                >
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] block mb-1">
                    {homeTexts.mixEyebrow}
                  </span>
                  <h2
                    className={`${getHeadingScaleClass(
                      layout04.textScale,
                      'compact-section'
                    )} font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB]`}
                  >
                    {homeTexts.mixTitle}
                  </h2>
                </div>
                {layout04.mode !== 'text-only' && (
                  <div
                    className={
                      layout04.mode === 'overlap'
                        ? 'lg:col-span-8 lg:col-start-5 lg:row-start-1 relative z-10'
                        : layout04.mode === 'split-left'
                          ? 'lg:col-span-7 order-2 relative z-10'
                          : layout04.mode === 'split-right'
                            ? 'lg:col-span-7 order-2 lg:order-1 relative z-10'
                            : 'w-full relative z-10'
                    }
                  >
                    <EditorialPhotoPlate
                      photo={sectionPhotos[4]}
                      indexLabel="04"
                      aspectClass={layout04.aspect}
                    />
                    {layout04.mode === 'overlap' && (
                      <div
                        aria-hidden="true"
                        className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/75 to-transparent z-10"
                      />
                    )}
                  </div>
                )}
              </div>

              <MixBeforeAfterSection />
            </section>

            {/* =============================================================== */}
            {/* 05 · PRENOTA SESSIONE O RICHIEDI INFORMAZIONI                   */}
            {/* =============================================================== */}
            <section
              className="studio-scroll-reveal"
              aria-label="Prenota Sessione o Richiedi Informazioni"
            >
              <div
                className={`${
                  layout05.mode === 'stacked'
                    ? 'space-y-6'
                    : 'grid grid-cols-1 lg:grid-cols-12 gap-6'
                } border border-white/[0.12] bg-[#141414] p-5 sm:p-7`}
              >
                <div
                  className={`${
                    layout05.mode === 'overlap'
                      ? 'lg:col-span-5 relative overflow-hidden min-h-[320px]'
                      : layout05.mode === 'split-left'
                        ? 'lg:col-span-5 order-1 relative'
                        : layout05.mode === 'split-right'
                          ? 'lg:col-span-5 order-1 lg:order-2 relative'
                          : layout05.mode === 'stacked'
                            ? 'w-full relative'
                            : 'lg:col-span-5 relative'
                  } border border-white/[0.12] bg-[#0A0A0A] flex flex-col justify-between p-5 sm:p-6 space-y-5`}
                >
                  {layout05.mode === 'overlap' && (
                    <>
                      <img
                        src={getAssetUrl(sectionPhotos[5].src)}
                        alt={`171 Studio Messina - ${sectionPhotos[5].title}`}
                        width={1200}
                        height={900}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover opacity-55 contrast-105"
                      />
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${
                          layout05.scrim === 'dark'
                            ? 'from-[#0A0A0A] via-[#0A0A0A]/92 to-[#0A0A0A]/55'
                            : layout05.scrim === 'light'
                              ? 'from-[#0A0A0A]/90 via-[#0A0A0A]/65 to-[#0A0A0A]/15'
                              : 'from-[#0A0A0A] via-[#0A0A0A]/85 to-[#0A0A0A]/35'
                        }`}
                      />
                    </>
                  )}

                  {(layout05.mode === 'split-left' ||
                    layout05.mode === 'split-right' ||
                    layout05.mode === 'stacked') && (
                    <EditorialPhotoPlate
                      photo={sectionPhotos[5]}
                      indexLabel="05"
                      aspectClass={layout05.aspect}
                    />
                  )}

                  <div className="relative z-20 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF4D00] ${getScrimPanelClass(
                          layout05.scrim
                        )} px-2 py-0.5 border border-white/[0.12]`}
                      >
                        {homeTexts.bookingEyebrow}
                      </span>
                    </div>
                    <h2
                      className={`${getHeadingScaleClass(
                        layout05.textScale,
                        'section'
                      )} font-heading font-black uppercase tracking-[-0.02em] text-[#EDEDEB] leading-tight`}
                    >
                      {homeTexts.bookingTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#EDEDEB]/80 leading-relaxed">
                      {homeTexts.bookingSubtitle}
                    </p>
                  </div>

                  <div className="relative z-20 space-y-3 border-t border-white/[0.12] pt-4 font-mono text-xs">
                    <div className="flex items-start gap-2.5 text-[#EDEDEB]">
                      <MapPin className="w-4 h-4 text-[#FF4D00] shrink-0 mt-0.5" />
                      <span>{homeTexts.bookingAddress}</span>
                    </div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#888885] leading-relaxed">
                      {sectionPhotos[5].code}
                    </span>

                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleSpinningLogoToBooking}
                        className="px-4 py-2.5 bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-[0.14em] transition-colors duration-[140ms] flex items-center gap-2 cursor-pointer"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#E52521]" aria-hidden="true" />
                        <span>{homeTexts.bookingCtaPrimary}</span>
                      </button>

                      {!currentUser ? (
                        <button
                          type="button"
                          onClick={() =>
                            openAuthModal('Crea il tuo account 171 Studio per prenotare o richiedere informazioni.', {
                              initialMode: 'register',
                            })
                          }
                          className="px-3.5 py-2.5 bg-[#0A0A0A]/90 hover:border-white/30 text-[#EDEDEB] border border-white/[0.12] font-mono text-xs uppercase tracking-wider transition-colors duration-[140ms] cursor-pointer"
                        >
                          Registrati / Accedi
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate('il-mio-account')}
                          className="px-3.5 py-2.5 bg-[#0A0A0A]/90 hover:border-white/30 text-[#EDEDEB] border border-white/[0.12] font-mono text-xs uppercase tracking-wider transition-colors duration-[140ms] cursor-pointer"
                        >
                          Il Mio Account
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Essential Info Request Form (Account Required) */}
                <form
                  onSubmit={handleQuickContactSubmit}
                  className={
                    layout05.mode === 'split-right'
                      ? 'lg:col-span-7 order-2 lg:order-1 space-y-3.5 lg:pr-2'
                      : layout05.mode === 'split-left'
                        ? 'lg:col-span-7 order-2 space-y-3.5 lg:pl-2'
                        : layout05.mode === 'stacked'
                          ? 'w-full space-y-3.5'
                          : 'lg:col-span-7 space-y-3.5 lg:pl-2'
                  }
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/[0.12] pb-2.5">
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#EDEDEB]">
                      {homeTexts.bookingFormTitle}
                    </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#888885]">
                    {currentUser ? `ACCOUNT: ${currentUser.name}` : 'REGISTRAZIONE OBBLIGATORIA'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="block space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#888885]">
                      TIPO DI PROGETTO
                    </span>
                    <select
                      value={contactProjectType}
                      onChange={(e) => {
                        setContactProjectType(e.target.value);
                        setContactSent(false);
                      }}
                      className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] focus:border-[#FF4D00] focus:outline-none text-sm text-[#EDEDEB] font-sans"
                    >
                      <option value="Recording + Mix & Master">Recording + Mix &amp; Master</option>
                      <option value="Solo Recording">Solo Recording</option>
                      <option value="Mixing & Mastering Online">Mixing &amp; Mastering Online</option>
                      <option value="Produzione Custom / Beat">Produzione Custom / Beat</option>
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#888885]">
                      LINK DEMO (OPZIONALE)
                    </span>
                    <input
                      type="url"
                      value={contactDemoLink}
                      onChange={(e) => {
                        setContactDemoLink(e.target.value);
                        setContactSent(false);
                      }}
                      placeholder="https://..."
                      className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] focus:border-[#FF4D00] focus:outline-none text-sm text-[#EDEDEB] placeholder:text-[#888885]/60 font-mono"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#888885]">
                    DESCRIVI IL TUO PROGETTO *
                  </span>
                  <textarea
                    rows={3}
                    required
                    value={contactMessage}
                    onChange={(e) => {
                      setContactMessage(e.target.value);
                      setContactSent(false);
                      setContactAuthNotice(false);
                    }}
                    placeholder="Descrivi il tuo progetto (numero di tracce, genere, reference, disponibilità o domande per lo staff)..."
                    className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] focus:border-[#FF4D00] focus:outline-none text-sm text-[#EDEDEB] placeholder:text-[#888885]/60 font-sans resize-none"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={contactSending}
                    className="px-5 py-2.5 bg-[#FF4D00] hover:bg-[#EDEDEB] disabled:opacity-60 text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-[0.14em] transition-colors duration-[140ms] cursor-pointer"
                  >
                    {contactSending
                      ? 'Invio in corso...'
                      : currentUser
                        ? 'Richiedi Informazioni'
                        : 'Registrati per Richiedere Info'}
                  </button>

                  {contactAuthNotice && !currentUser && (
                    <span role="status" className="font-mono text-xs text-[#FF4D00]">
                      Registrati o accedi prima di inviare la richiesta.
                    </span>
                  )}

                  {contactSent && (
                    <span role="status" className="font-mono text-xs text-[#EDEDEB]">
                      ✓ Richiesta inviata allo Staff! Trovi la chat in{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('il-mio-account')}
                        className="underline text-[#FF4D00] cursor-pointer"
                      >
                        Il Mio Account
                      </button>
                      .
                    </span>
                  )}
                </div>
              </form>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
