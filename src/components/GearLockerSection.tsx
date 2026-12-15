import React, { useState } from 'react';
import { 
  Mic2, Radio, Volume2, Headphones, Zap, Sliders, 
  Check, Sparkles, ArrowRight, ShieldCheck, Cpu, 
  Layers, Info, ChevronRight, ChevronLeft, Activity, Disc
} from 'lucide-react';
import { PageId } from '../types';
import { GearCard3D } from './GearCard3D';

const GEAR_CARD_ART_MAP: Record<
  string,
  { bg: string; img: string; isRealPhoto?: boolean; kanji: string; spec: string; ovr: number }
> = {
  'gear-rode-nt1a': {
    bg: '/assets/gear-cards/bg-jp-gold-wave.jpg',
    img: '/assets/studio-gallery/rode-nt1a-regia.jpg',
    isRealPhoto: true,
    kanji: '黄金波',
    spec: '4.5 dBA',
    ovr: 98,
  },
  'gear-lewitt-ray': {
    bg: '/assets/gear-cards/bg-jp-cyber-torii.jpg',
    img: '/assets/studio-gallery/lewitt-control-room.jpg',
    isRealPhoto: true,
    kanji: '電脳鳥居',
    spec: 'AURA 1"',
    ovr: 99,
  },
  'gear-apollo-twin-x': {
    bg: '/assets/gear-cards/bg-jp-gold-wave.jpg',
    img: '/assets/studio-gallery/apollo-twin-x.jpg',
    isRealPhoto: true,
    kanji: '音響核',
    spec: '192 kHz',
    ovr: 99,
  },
  'gear-palmer-monicon': {
    bg: '/assets/gear-cards/bg-jp-kintsugi-zen.jpg',
    img: '/assets/gear-cards/gear-palmer-monicon.jpg',
    kanji: '金継ぎ',
    spec: 'PASSIVE',
    ovr: 97,
  },
  'gear-kali-lp6': {
    bg: '/assets/gear-cards/bg-jp-cyber-torii.jpg',
    img: '/assets/gear-cards/gear-kali-lp6.jpg',
    kanji: '波動音',
    spec: '3D WAVE',
    ovr: 98,
  },
  'gear-auratone-5c': {
    bg: '/assets/gear-cards/bg-jp-gold-wave.jpg',
    img: '/assets/gear-cards/gear-auratone-5c.jpg',
    kanji: '伝説立方',
    spec: 'LEGEND',
    ovr: 99,
  },
  'gear-sennheiser-hd600': {
    bg: '/assets/gear-cards/bg-jp-kintsugi-zen.jpg',
    img: '/assets/gear-cards/gear-sennheiser-hd600.jpg',
    kanji: '透明聴',
    spec: '300 Ω',
    ovr: 99,
  },
  'gear-ath-m50x': {
    bg: '/assets/gear-cards/bg-jp-cyber-torii.jpg',
    img: '/assets/gear-cards/gear-ath-m50x.jpg',
    kanji: '重低音',
    spec: '45mm PRO',
    ovr: 97,
  },
  'gear-ath-m30x': {
    bg: '/assets/gear-cards/bg-jp-kintsugi-zen.jpg',
    img: '/assets/gear-cards/gear-ath-m50x.jpg',
    kanji: '静寂録音',
    spec: '0 BLEED',
    ovr: 97,
  },
  'gear-black-lion-pg1': {
    bg: '/assets/gear-cards/bg-jp-gold-wave.jpg',
    img: '/assets/gear-cards/gear-black-lion-pg1.jpg',
    kanji: '黒獅子',
    spec: '-99.7%',
    ovr: 98,
  },
};

export type GearCategory = 'all' | 'mics' | 'interface' | 'monitors' | 'headphones' | 'power';

export interface StudioGearItem {
  id: string;
  name: string;
  brand: string;
  category: 'mics' | 'interface' | 'monitors' | 'headphones' | 'power';
  categoryLabel: string;
  badge: string;
  role: string;
  isStandardInSession?: boolean;
  isOnRequest?: boolean;
  highlightSpecs: string[];
  description: string;
  vocalProfile: string;
  bestFor: string[];
  chassisColor: 'amber' | 'emerald' | 'blue' | 'purple' | 'red';
}

export const STUDIO_GEAR_INVENTORY: StudioGearItem[] = [
  // 1. RØDE NT1-A Signature Edition (Microfono Standard)
  {
    id: 'gear-rode-nt1a',
    name: 'NT1-A Signature Edition',
    brand: 'RØDE Microphones',
    category: 'mics',
    categoryLabel: 'MICROFONO DA RIPRESA VOCALE',
    badge: 'STANDARD DI SALA • INCLUSO A 0€',
    role: 'Ripresa Vocale Lead & Doppie • Trasparenza Moderna',
    isStandardInSession: true,
    highlightSpecs: ['Capsula HF6 1" Dorata', '4.5 dBA Rumore Proprio (Record Mondiale)', 'Cardioide Puro', 'SPL Max 137 dB'],
    description: 'Il microfono ufficiale sempre pronto e calibrato sull\'asta di ripresa a 171 Studio. Con un rumore di fondo impercettibile di soli 4.5 dBA, cattura ogni micro-dettaglio, respiro e armonica vocale senza soffio o asprezza digitale.',
    vocalProfile: 'Suono moderno, aperto, nitido e radio-ready. Ideale per far galleggiare la voce sopra beat carichi di 808 e sintetizzatori.',
    bestFor: ['Voci Rap & Trap Moderne', 'Vocal Pop & R&B', 'Doppie & Backing Vocals', 'Chitarre Acustiche'],
    chassisColor: 'emerald',
  },
  // 2. Lewitt RAY
  {
    id: 'gear-lewitt-ray',
    name: 'Lewitt RAY',
    brand: 'Lewitt Audio (Vienna)',
    category: 'mics',
    categoryLabel: 'CONDENSATORE CON SENSORE AURA',
    badge: 'IN DOTAZIONE • INCLUSO',
    role: 'Dettaglio Transiente & Controllo Distanza AURA',
    isOnRequest: false,
    highlightSpecs: ['Capsula da 1" True Condenser', 'Tecnologia AURA Auto-Level', 'Mute by Distance', 'Zero Colorazione Parassita'],
    description: 'Progettato e calibrato a Vienna, il Lewitt RAY integra il sensore AURA che adatta automaticamente livello e timbro alla distanza dell\'artista, garantendo riprese cristalline e uniformi.',
    vocalProfile: 'Trasparenza estrema, controllo automatico della dinamica di ripresa e massima fedeltà timbrica.',
    bestFor: ['Voci Rap & Fast Flow', 'Melodic Trap & Pop', 'Artisti in Movimento', 'Doppiaggio & Voice-Over'],
    chassisColor: 'blue',
  },
  // 5. Universal Audio Apollo Twin X Duo Heritage
  {
    id: 'gear-apollo-twin-x',
    name: 'Apollo Twin X Duo Heritage',
    brand: 'Universal Audio',
    category: 'interface',
    categoryLabel: 'INTERFACCIA AUDIO THUNDERBOLT & CONVERSIONE D\'ÉLITE',
    badge: 'CUORE DEL SISTEMA • 192 kHz',
    role: 'Conversione AD/DA 127 dB & Preamp Unison Realtime DSP',
    isStandardInSession: true,
    highlightSpecs: ['Convertitori Elite-Class 24-bit/192 kHz', 'Preamplificatori Unison a Impedenza Fisica', 'Elaborazione UAD Realtime a Latenza Zero', 'Dynamic Range 127.5 dB D/A'],
    description: 'Il centro nevralgico della catena audio di 171 Studio. I convertitori di punta Apollo Twin X Duo Heritage catturano il segnale del microfono a 192 kHz con trasparenza assoluta, consentendo all\'artista di ascoltarsi in cuffia in tempo reale con processing analogico e zero latenza percepibile.',
    vocalProfile: 'Fedeltà master-grade, rumore di fondo inudibile e calibrazione dinamica millimetrica prima dell\'elaborazione in DAW.',
    bestFor: ['Acquisizione Vocale Master', 'Tracking Live in Cuffia a Latenza Zero', 'Clocking di Riferimento', 'DSP Real-Time UAD'],
    chassisColor: 'amber',
  },
  // 6. Palmer Monicon
  {
    id: 'gear-palmer-monicon',
    name: 'Palmer Monicon',
    brand: 'Palmer Audio',
    category: 'interface',
    categoryLabel: 'CONTROLLER PASSIVO PER MONITORAGGIO',
    badge: 'PERCORSO PASSIVO AL 100%',
    role: 'Attenuazione del Volume Trasparente Senza Distorsione',
    isStandardInSession: true,
    highlightSpecs: ['Circuito Totalmente Passivo (Zero Alimentazione)', 'Nessun Amplificatore Operazionale sul Percorso', 'Manopola Grande in Alluminio Fresato', 'Switch Mono & Mute Istantaneo'],
    description: 'Il Palmer Monicon garantisce che il segnale dall\'Apollo Twin X ai monitor non subisca alcuna degradazione o colorazione elettronica. Il controllo passivo preserva intatti i transienti, la microdinamica e l\'immagine stereo naturale.',
    vocalProfile: 'Totale trasparenza acustica: ciò che si ascolta dalle casse è esattamente il file audio puro.',
    bestFor: ['Controllo Volume Regia di Precisione', 'Verifica Mono Compatibilità Immediata', 'Attenuazione Trasparente', 'Zero Distorsione Armonica'],
    chassisColor: 'blue',
  },
  // 7. Kali Audio LP-6 2nd Wave
  {
    id: 'gear-kali-lp6',
    name: 'Kali Audio LP-6 2nd Wave',
    brand: 'Kali Audio',
    category: 'monitors',
    categoryLabel: 'MONITOR NEARFIELD ATTIVI BI-AMPLIFICATI',
    badge: 'ASCOLTO DI REGIA • 3D IMAGING',
    role: 'Monitoraggio Critico di Missaggio & Bassa Frequenza',
    isStandardInSession: true,
    highlightSpecs: ['Woofer da 6.5" & Tweeter 1" Soft Dome', 'Guida d\'Onda 3D Imaging Coerente', 'Risposta in Frequenza 39 Hz – 25 kHz', 'Boundary EQ Calibrato per la Stanza'],
    description: 'I monitor nearfield principali della control room di 171 Studio. La guida d\'onda 3D offre un soundstage tridimensionale profondo dove ogni strumento, riverbero e voce è perfettamente collocato nello spazio stereo con bassi precisi fino a 39 Hz.',
    vocalProfile: 'Scena stereo tridimensionale, bassi rotondi e definiti, assenza di risonanze nella porta bass-reflex.',
    bestFor: ['Missaggio Vocale & Bilanciamento Beat', 'Controllo Basse Frequenze 808 / Sub', 'Pannaggio Spaziale & Riverberi', 'Ascolto Finale di Produzione'],
    chassisColor: 'purple',
  },
  // 8. Auratone C5A (o 5C Super Sound Cube)
  {
    id: 'gear-auratone-5c',
    name: 'Auratone C5A (5C Super Sound Cube)',
    brand: 'Auratone',
    category: 'monitors',
    categoryLabel: 'REFERENCE MONITOR MIDRANGE MONO/STEREO',
    badge: 'STANDARD MONDIALE DI RIFERIMENTO',
    role: 'Il Test Definitivo per Smartphone, Radio & Club',
    isStandardInSession: true,
    highlightSpecs: ['Driver Full-Range Singolo da 4.5"', 'Zero Crossover di Fase sul Percorso', 'Focalizzazione Midrange (200 Hz – 5 kHz)', 'Cabinet Sigillato a Sospensione Pneumatica'],
    description: 'Presenti nei più grandi studi del mondo da oltre 40 anni (da Abbey Road a Quincy Jones per Thriller). I diffusori Auratone C5A (5C Super Sound Cube) non hanno crossover e riproducono con assoluta severità il punto più critico del mix: la voce e il bilanciamento delle frequenze medie. Se suona bene su Auratone, suonerà perfetto ovunque.',
    vocalProfile: 'Severità di traduzione assoluta: evidenzia all\'istante sibilanti, mascheramenti timbrici e voci troppo basse o alte nel mix.',
    bestFor: ['Controllo Compatibilità Smartphone & Earbuds', 'Bilanciamento Livello Voce nel Mix', 'Traduzione Mono Perfetta', 'Controllo Cruciale della Gamma Media'],
    chassisColor: 'amber',
  },
  // 9. Sennheiser HD 600
  {
    id: 'gear-sennheiser-hd600',
    name: 'Sennheiser HD 600',
    brand: 'Sennheiser',
    category: 'headphones',
    categoryLabel: 'CUFFIE APERTE DI RIFERIMENTO MASTERING',
    badge: 'RIFERIMENTO CRITICO MONDIALE',
    role: 'Mixing & Mastering Critico • Ascolto Spaziale & Timbro Naturale',
    isStandardInSession: true,
    highlightSpecs: ['Design Aperto Circumaural', 'Risposta in Frequenza 12 Hz – 40.5 kHz', 'Bobine in Alluminio ad Alta Velocità', 'Timbro Ultra-Lineare Riconosciuto da Fonici'],
    description: 'La cuffia aperta considerata universalmente lo standard d\'oro per il missaggio e il mastering critico. La sua risposta timbrica priva di colorazioni e la naturalezza della scena sonora aperta permettono di scolpire con precisione microscopica ogni riverbero, coda e taglio di equalizzazione.',
    vocalProfile: 'Timbro acusticamente puro e trasparente, bassi controllati e totale assenza di artefatti o rimbombi chiusi.',
    bestFor: ['Mastering & Controllo Dettaglio EQ', 'Regolazione Micro-Riverberi e Spazio Stereo', 'Controllo Intonazione RealTune', 'Ascolto Critico per il Produttore'],
    chassisColor: 'blue',
  },
  // 10. Audio-Technica ATH-M50x
  {
    id: 'gear-ath-m50x',
    name: 'Audio-Technica ATH-M50x',
    brand: 'Audio-Technica',
    category: 'headphones',
    categoryLabel: 'CUFFIA CHIUSA MONITORAGGIO & REGIA',
    badge: 'MONITORING & REGIA • PRECISIONE',
    role: 'Monitoring di Regia • Controllo Dinamica & Basse Frequenze',
    isStandardInSession: true,
    highlightSpecs: ['Driver Proprietari ad Ampia Apertura da 45 mm', 'Magneti in Terre Rare & Bobine in Alluminio Rame', 'Isolamento Acustico Circumaural Eccezionale', 'Risposta Piatta e Rapida sui Transienti'],
    description: 'La cuffia chiusa da monitoraggio di riferimento in regia per verificare la resa dei bassi (808/sub), l\'impatto dinamico e la compatibilità su sistemi moderni di riproduzione.',
    vocalProfile: 'Bassi solidi e incisivi, chiarezza vocale immediata e risolutezza dinamica senza affaticamento.',
    bestFor: ['Monitoring di Regia & Verifica Bassi', 'Controllo Livello Sub/808 in Cuffia', 'Verifica Risposta Dinamica', 'Ascolto Alternativo di Produzione'],
    chassisColor: 'purple',
  },
  // 11. Audio-Technica ATH-M30x
  {
    id: 'gear-ath-m30x',
    name: 'Audio-Technica ATH-M30x',
    brand: 'Audio-Technica',
    category: 'headphones',
    categoryLabel: 'CUFFIA CHIUSA RECORDING CANTANTI',
    badge: 'ZERO BLEED • RECORDING CANTANTI',
    role: 'Registrazione Cantanti • Isolamento Sigillato Senza Rientri',
    isStandardInSession: true,
    highlightSpecs: ['Driver ad Alta Definizione da 40 mm', 'Isolamento Ermetico Anti-Bleed nel Microfono', 'Sintonizzata per Massima Chiarezza Vocale sui Medi', 'Archetto Imbottito per Sessioni Prolungate'],
    description: 'La cuffia ufficiale per l\'artista durante la registrazione vocale a 171 Studio. Il suo design sigillato impedisce qualsiasi rientro sonoro (bleed) di beat o metronomo nel microfono, garantendo take vocali immacolate.',
    vocalProfile: 'Chiarezza vocale cristallina sui medi e isolamento ermetico dal microfono.',
    bestFor: ['Tracking Vocale in Cuffia per Cantanti', 'Zero Bleed di Base o Metronomo nel Microfono', 'Massima Chiarezza di Pitch per l\'Artista', 'Comfort Prolungato durante le Registrazioni'],
    chassisColor: 'emerald',
  },
  // 12. Black Lion Audio PG-1 Type F
  {
    id: 'gear-black-lion-pg1',
    name: 'Black Lion Audio PG-1 Type F',
    brand: 'Black Lion Audio (Chicago)',
    category: 'power',
    categoryLabel: 'CONDIZIONAMENTO ELETTRICO & PROTEZIONE RETE',
    badge: 'AUDIO-GRADE POWER REGULATION',
    role: 'Alimentazione Elettrica Purificata PG-99 & Zero Rumore di Fondo',
    isStandardInSession: true,
    highlightSpecs: ['Filtro PG-99 ad Alto Smorzamento (-99.7% Noise)', 'Protezione da Sovratensioni di Grado Studio', 'Prese Differenziate Digitali, Analogiche & Hi-Current', 'Display Voltmetro LED di Regia'],
    description: 'La qualità del suono parte dalla corrente elettrica. Il Black Lion Audio PG-1 Type F purifica l\'alimentazione di tutta la regia di 171 Studio filtrando ronzii, disturbi elettromagnetici e sbalzi di tensione. Il risultato è un floor di rumore abbattuto, convertitori Apollo più precisi e preamplificatori più dinamici e silenziosi.',
    vocalProfile: 'Silenzio assoluto sui silenzi: zero hum a 50 Hz, zero sibili di rete, massima dinamica sfruttabile.',
    bestFor: ['Filtraggio Rumore di Rete per Apollo Twin X Duo Heritage', 'Protezione Assoluta dell\'Equipaggiamento', 'Alimentazione Stabile 230V di Regia', 'Eliminazione Ground Loops e Ronzii'],
    chassisColor: 'amber',
  },
];

interface GearLockerSectionProps {
  onNavigate: (page: PageId) => void;
  className?: string;
}

export const GearLockerSection: React.FC<GearLockerSectionProps> = ({ onNavigate, className = '' }) => {
  const [activeCategory, setActiveCategory] = useState<GearCategory>('all');
  const [carouselIdx, setCarouselIdx] = useState(0);

  const filteredGear = activeCategory === 'all'
    ? STUDIO_GEAR_INVENTORY
    : STUDIO_GEAR_INVENTORY.filter(item => item.category === activeCategory);

  const safeIdx = carouselIdx < filteredGear.length ? carouselIdx : 0;
  const activeItem = filteredGear[safeIdx] || STUDIO_GEAR_INVENTORY[0];
  const activeArt = GEAR_CARD_ART_MAP[activeItem.id] || {
    bg: '/assets/gear-cards/bg-jp-gold-wave.jpg',
    img: '/assets/studio-gallery/apollo-twin-x.jpg',
    isRealPhoto: true,
    kanji: '音響魂',
    spec: '171 PRO',
    ovr: 98,
  };

  const handleCategoryChange = (catId: GearCategory) => {
    setActiveCategory(catId);
    setCarouselIdx(0);
  };

  const prevGear = () => setCarouselIdx((i) => (i - 1 + filteredGear.length) % filteredGear.length);
  const nextGear = () => setCarouselIdx((i) => (i + 1) % filteredGear.length);

  const categories: { id: GearCategory; label: string; count: number }[] = [
    { id: 'all', label: 'TUTTO IL SETUP', count: STUDIO_GEAR_INVENTORY.length },
    { id: 'mics', label: 'MICROFONI VOCALI', count: STUDIO_GEAR_INVENTORY.filter(g => g.category === 'mics').length },
    { id: 'interface', label: 'CONVERSIONE & PREAMP', count: STUDIO_GEAR_INVENTORY.filter(g => g.category === 'interface').length },
    { id: 'monitors', label: 'CASSE DI RIFERIMENTO', count: STUDIO_GEAR_INVENTORY.filter(g => g.category === 'monitors').length },
    { id: 'headphones', label: 'PARCO CUFFIE', count: STUDIO_GEAR_INVENTORY.filter(g => g.category === 'headphones').length },
    { id: 'power', label: 'ENERGIA & FILTRAGGIO', count: STUDIO_GEAR_INVENTORY.filter(g => g.category === 'power').length },
  ];

  return (
    <section 
      id="gear-locker"
      className={`w-full space-y-6 sm:space-y-8 ${className}`}
      aria-label="The 171 Gear Locker - Parco Macchine e Strumentazione di Studio"
    >
      {/* Header Banner: Abbey Road & Electric Lady Style */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-neutral-800">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10.5px] font-mono tracking-widest uppercase font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>THE 171 GEAR LOCKER • TECHNICAL RIDER</span>
            </span>
            <span className="text-[10px] font-mono text-emerald-400 px-2.5 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 font-bold">
              100% HARDWARE REALE IN STUDIO A MESSINA
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-heading font-black text-white tracking-tight">
            Il Nostro Setup in Studio: <span className="text-amber-400">Tutto Ciò che Abbiamo</span>
          </h2>

          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
            Nessuna macchina virtuale fantasma: <strong>il setup hardware dello studio è sempre uguale per ogni sessione</strong>. Lavorerai sulla catena fissa con conversione <strong>Universal Audio Apollo Twin X Duo Heritage a 192 kHz</strong>, controller passivo <strong>Palmer Monicon</strong>, doppio ascolto <strong>Kali Audio LP-6 2nd Wave</strong> & cubi <strong>Auratone C5A (o 5C Super Sound Cube)</strong>, cuffie professionali Sennheiser HD 600 / Audio-Technica ATH-M50x/M30x e filtraggio di rete <strong>Black Lion Audio PG-1 Type F</strong>. <strong>Non cambia nulla del setup: solo i microfoni vocali cambiano su richiesta</strong>, e potrai indicare il tuo microfono ideale direttamente nel modulo di prenotazione sessione.
          </p>
        </div>

        {/* CTA to Booking */}
        <div className="shrink-0 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('prenota-sessione')}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-heading font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_25px_rgba(245,158,11,0.3)] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <span>Prenota la Tua Sessione</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* INTERACTIVE SIGNAL CHAIN FLOWCHART (Metropolis & Abbey Road Benchmark) */}
      <div className="p-5 sm:p-6 rounded-3xl bg-neutral-950/90 border border-amber-500/30 backdrop-blur-xl shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-heading font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span>Catena del Segnale Hardware & DSP 192 kHz</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  PERCORSO FISSO CALIBRATO
                </span>
              </h3>
              <p className="text-[11px] font-mono text-neutral-400">
                Clicca su qualsiasi blocco per filtrare ed esaminare la relativa scheda tecnica nel parco macchine:
              </p>
            </div>
          </div>

          <span className="text-[10px] font-mono text-amber-400 self-start sm:self-auto">
            INTERACTIVE SIGNAL FLOW
          </span>
        </div>

        {/* The 5 Connected Flow Nodes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 relative">
          
          {/* Node 1: Microfoni */}
          <div 
            onClick={() => setActiveCategory('mics')}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
              activeCategory === 'mics' 
                ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)]' 
                : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono text-amber-400 font-bold uppercase">1. SORGENTE VOCALE</span>
              <Mic2 className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div>
              <strong className="text-white text-xs block">Microfoni a Scelta</strong>
              <span className="text-[10.5px] text-neutral-400 block mt-0.5">RØDE NT1-A (0€), Lewitt, Warm, Shure</span>
            </div>
            <span className="text-[9px] font-mono text-emerald-400 font-semibold">Unica variabile a richiesta</span>
          </div>

          {/* Node 2: Apollo Twin X */}
          <div 
            onClick={() => setActiveCategory('interface')}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
              activeCategory === 'interface' 
                ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)]' 
                : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono text-amber-400 font-bold uppercase">2. CONVERSIONE D'ÉLITE</span>
              <Cpu className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div>
              <strong className="text-white text-xs block">Apollo Twin X Duo</strong>
              <span className="text-[10.5px] text-neutral-400 block mt-0.5">Preamp Unison • 192 kHz / 24-bit AD</span>
            </div>
            <span className="text-[9px] font-mono text-amber-300 font-semibold">Dynamic Range 127.5 dB</span>
          </div>

          {/* Node 3: 171 DSP Core */}
          <div 
            onClick={() => onNavigate('plugin-innovation')}
            className="p-3.5 rounded-2xl border border-neutral-800 hover:border-amber-400/60 bg-neutral-900/70 transition-all cursor-pointer flex flex-col justify-between gap-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono text-amber-400 font-bold uppercase">3. PROCESSING DSP</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
            </div>
            <div>
              <strong className="text-white text-xs block">171Plugin Innovation</strong>
              <span className="text-[10.5px] text-neutral-400 block mt-0.5">RealTune v2.2.1, EasyVoice v3.2.1, CleanReso v2.3.0, PerfectPre v2.2.0</span>
            </div>
            <span className="text-[9px] font-mono text-amber-400 font-semibold">Zero Latenza di Tracking</span>
          </div>

          {/* Node 4: Palmer Monicon */}
          <div 
            onClick={() => setActiveCategory('interface')}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
              activeCategory === 'interface' 
                ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)]' 
                : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono text-amber-400 font-bold uppercase">4. ATTENUAZIONE PURA</span>
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div>
              <strong className="text-white text-xs block">Palmer Monicon</strong>
              <span className="text-[10.5px] text-neutral-400 block mt-0.5">Percorso 100% Passivo Senza Colorazione</span>
            </div>
            <span className="text-[9px] font-mono text-blue-400 font-semibold">Zero Distorsione Armonica</span>
          </div>

          {/* Node 5: Doppio Ascolto & Cuffie */}
          <div 
            onClick={() => setActiveCategory('monitors')}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
              activeCategory === 'monitors' || activeCategory === 'headphones'
                ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)]' 
                : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono text-amber-400 font-bold uppercase">5. ASCOLTO CRITICO</span>
              <Volume2 className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div>
              <strong className="text-white text-xs block">Kali LP-6 & Auratone 5C</strong>
              <span className="text-[10.5px] text-neutral-400 block mt-0.5">Sennheiser HD600 & ATH-M50x/M30x</span>
            </div>
            <span className="text-[9px] font-mono text-purple-400 font-semibold">Nearfield 3D + Midrange Severo</span>
          </div>

        </div>

        {/* Bottom Black Lion Audio PG-1 Power Ribbon */}
        <div 
          onClick={() => setActiveCategory('power')}
          className="p-3 rounded-xl bg-black/70 border border-neutral-800 hover:border-amber-400/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs text-neutral-300 font-sans">
              <strong>Protezione & Corrente Purificata:</strong> Tutta la regia è alimentata dal condizionatore <strong className="text-white">Black Lion Audio PG-1 Type F</strong> con filtraggio PG-99 (-99.7% di rumore di rete).
            </span>
          </div>
          <span className="text-[10px] font-mono text-amber-400 font-bold shrink-0">
            ZERO GROUND LOOPS & ZERO HUM
          </span>
        </div>
      </div>

      {/* Category Filter Pills (Metropolis & Abbey Road Style) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-xs font-mono">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 shrink-0 cursor-pointer border ${
                isActive
                  ? 'bg-amber-500 text-black font-bold border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                  : 'bg-neutral-900/80 text-neutral-300 hover:text-white border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <span>{cat.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                isActive ? 'bg-black/30 text-black font-bold' : 'bg-neutral-800 text-neutral-400'
              }`}>
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Interactive 3D TCGP Gear Carousel + Description & Perks Panel */}
      <div className="p-5 sm:p-8 rounded-3xl bg-neutral-950/90 border border-amber-500/30 shadow-2xl space-y-6">
        {/* Carousel Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-heading text-xs font-black">
              OVR {activeArt.ovr}
            </span>
            <span className="text-xs font-mono text-neutral-400">
              CARTA {safeIdx + 1} DI {filteredGear.length} • <strong className="text-white">{activeItem.name}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevGear}
              aria-label="Strumentazione precedente"
              className="p-2.5 rounded-xl bg-neutral-900 hover:bg-amber-500 hover:text-black text-white border border-white/15 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextGear}
              aria-label="Strumentazione successiva"
              className="p-2.5 rounded-xl bg-neutral-900 hover:bg-amber-500 hover:text-black text-white border border-white/15 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Focused 3D Card + Description & Perks */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 max-w-sm mx-auto w-full">
            <GearCard3D
              key={activeItem.id}
              item={activeItem}
              backgroundUrl={activeArt.bg}
              gearImageUrl={activeArt.img}
              isRealPhoto={activeArt.isRealPhoto}
              kanjiMark={activeArt.kanji}
              specBadge={activeArt.spec}
              ovrScore={activeArt.ovr}
            />
          </div>

          <div className="lg:col-span-7 space-y-5 text-left">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-mono font-bold uppercase">
                  {activeItem.brand}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-bold uppercase">
                  {activeItem.badge}
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-heading font-black text-white">
                {activeItem.name}
              </h3>

              <p className="text-xs font-mono text-amber-400 uppercase tracking-wider">
                {activeItem.role}
              </p>
            </div>

            <p className="text-sm text-neutral-300 leading-relaxed">
              {activeItem.description}
            </p>

            {/* Perks / Specifiche Hardware */}
            <div className="p-4 rounded-2xl bg-[#0A0A0B] border border-white/10 space-y-2.5">
              <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400 font-bold block">
                Perks &amp; Specifiche Tecniche
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeItem.highlightSpecs.map((spec, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs font-mono text-neutral-200">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Resa Sonora & Tag Ideale Per */}
            <div className="p-4 rounded-2xl bg-neutral-900/70 border border-white/10 space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold block">
                Resa Sonora in Sessione
              </span>
              <p className="text-xs text-neutral-300 italic leading-relaxed">
                &ldquo;{activeItem.vocalProfile}&rdquo;
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeItem.bestFor.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-md bg-black/60 border border-white/10 text-[10px] font-mono text-neutral-300"
                  >
                    ✓ {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Carousel Quick Selector Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pt-3 border-t border-white/10 pb-1">
          {filteredGear.map((g, idx) => {
            const art = GEAR_CARD_ART_MAP[g.id];
            const isSel = idx === safeIdx;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setCarouselIdx(idx)}
                className={`shrink-0 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                  isSel
                    ? 'bg-amber-500/20 border-amber-400 text-white'
                    : 'bg-neutral-900/60 border-white/10 text-neutral-400 hover:text-white hover:border-white/25'
                }`}
              >
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black font-mono text-[9px] font-black">
                  {art?.ovr ?? 98}
                </span>
                <span className="text-[11px] font-mono font-bold whitespace-nowrap">
                  {g.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Studio Hardware Permanent Setup Banner */}
      <div className="p-5 sm:p-7 rounded-3xl bg-gradient-to-r from-neutral-950 via-neutral-900 to-black border border-neutral-800 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
            <h3 className="text-base sm:text-lg font-heading font-black text-white">
              Setup Fisso di Sala • Massima Affidabilità & Continuità
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
            A 171 Studio il setup di acquisizione e ascolto è <strong>sempre identico per ogni artista</strong>: Apollo Twin X Duo Heritage a 192 kHz, controller Palmer Monicon, casse Kali Audio LP-6 2nd Wave, cubi Auratone C5A (o 5C Super Sound Cube), cuffie Sennheiser HD 600 / Audio-Technica ATH-M50x/M30x e controllo elettrico Black Lion Audio PG-1 Type F. <strong>Il setup non cambia: potrai selezionare il tipo di microfono vocale direttamente nel modulo di prenotazione sessione</strong> in base al tuo genere musicale.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('prenota-sessione')}
          className="shrink-0 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-heading font-black text-xs uppercase tracking-wider transition-all shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
        >
          <span>Prenota la Tua Sessione</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
