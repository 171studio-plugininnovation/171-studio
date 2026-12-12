export type ServiceType =
  | 'recording_hourly'
  | 'pack_4h_messina'
  | 'pack_8h_day_messina'
  | 'pack_weekend_16h'
  | 'mix_master'
  | 'solo_master'
  | 'solo_mix_online'
  | 'brano_completo_non_esclusivo'
  | 'brano_completo_esclusivo'
  | 'produzione_non_esclusiva'
  | 'produzione_esclusiva';

export interface ServiceOption {
  id: ServiceType;
  title: string;
  category: 'Recording' | 'Pacchetti Messina' | 'Mix & Master' | 'Pacchetti Brano' | 'Produzione';
  deliveryMode: 'in_studio' | 'online';
  basePrice: number;
  priceNote: string;
  description: string;
  includesHours?: number;
  allowsExtraHours?: boolean;
}

export const HOURLY_STUDIO_RATE = 20; // 20€ all'ora

export const SERVICE_OPTIONS: ServiceOption[] = [
  {
    id: 'recording_hourly',
    title: 'Sessione di Registrazione (Tariffa Oraria)',
    category: 'Recording',
    deliveryMode: 'in_studio',
    basePrice: 20,
    priceNote: '20€ / ora',
    description: 'Registrazione vocale o strumentale in ambiente trattato con feedback diretto dell\'ingegnere del suono.',
    allowsExtraHours: true,
  },
  {
    id: 'pack_4h_messina',
    title: 'Pack 4 Ore Messina (Mezza Giornata)',
    category: 'Pacchetti Messina',
    deliveryMode: 'in_studio',
    basePrice: 70,
    priceNote: '70€ (17,50€/h — Risparmi 10€)',
    description: '4 ore continuative di registrazione vocale o acustica con fonico dedicato. Ideale per 1-2 tracce vocali complete.',
    includesHours: 4,
    allowsExtraHours: true,
  },
  {
    id: 'pack_8h_day_messina',
    title: 'Day-Slot 8 Ore Messina (Intera Giornata)',
    category: 'Pacchetti Messina',
    deliveryMode: 'in_studio',
    basePrice: 135,
    priceNote: '135€ (16,88€/h — Risparmi 25€)',
    description: 'Giornata intera di produzione e registrazione in studio (8h) con fonico e supporto editing. Formula leader a Messina.',
    includesHours: 8,
    allowsExtraHours: true,
  },
  {
    id: 'pack_weekend_16h',
    title: 'Pack Weekend 16 Ore (2 Giorni)',
    category: 'Pacchetti Messina',
    deliveryMode: 'in_studio',
    basePrice: 250,
    priceNote: '250€ (15,63€/h — Risparmi 70€)',
    description: 'Sessione intensiva su due giornate (8h + 8h) ideale per band, produzione EP da 4-5 brani o registrazione intero album.',
    includesHours: 16,
    allowsExtraHours: true,
  },
  {
    id: 'mix_master',
    title: 'Mix & Master in Studio (1h REC Inclusa)',
    category: 'Mix & Master',
    deliveryMode: 'in_studio',
    basePrice: 60,
    priceNote: '60€ (Include 1h di REC • +20€/h extra)',
    description: 'Missaggio professionale e mastering con 1 ora di registrazione già inclusa nel pacchetto.',
    includesHours: 1,
    allowsExtraHours: true,
  },
  {
    id: 'brano_completo_non_esclusivo',
    title: 'Brano Completo (Base Non Esclusiva)',
    category: 'Pacchetti Brano',
    deliveryMode: 'in_studio',
    basePrice: 130,
    priceNote: '130€ (Include 3h di REC + Mix & Master)',
    description: 'Pacchetto all-inclusive: base musicale non esclusiva, 3 ore di registrazione in studio, Mix & Master inclusi.',
    includesHours: 3,
    allowsExtraHours: true,
  },
  {
    id: 'brano_completo_esclusivo',
    title: 'Brano Completo (Base Esclusiva)',
    category: 'Pacchetti Brano',
    deliveryMode: 'in_studio',
    basePrice: 320,
    priceNote: '320€ (Include Beat Esclusivo + 3h REC + Mix & Master)',
    description: 'Pacchetto all-inclusive top tier: base in esclusiva totale al 100%, 3 ore di REC, Mix & Master definitivi.',
    includesHours: 3,
    allowsExtraHours: true,
  },
  {
    id: 'solo_mix_online',
    title: 'Solo Mix Online',
    category: 'Mix & Master',
    deliveryMode: 'online',
    basePrice: 45,
    priceNote: '45€ a brano (Online)',
    description: 'Missaggio completo in the box con stems inviati online e revisioni concordate a distanza.',
    allowsExtraHours: false,
  },
  {
    id: 'solo_master',
    title: 'Solo Master Online',
    category: 'Mix & Master',
    deliveryMode: 'online',
    basePrice: 30,
    priceNote: '30€ a brano (Online)',
    description: 'Finalizzazione professionale, bilanciamento dinamico e loudness ottimizzato per streaming e radio.',
    allowsExtraHours: false,
  },
  {
    id: 'produzione_non_esclusiva',
    title: 'Produzione Beat / Base (Senza Esclusiva)',
    category: 'Produzione',
    deliveryMode: 'online',
    basePrice: 50,
    priceNote: '50€ (Online)',
    description: 'Creazione e licenza di produzione musicale con diritti di pubblicazione ma senza esclusiva.',
    allowsExtraHours: false,
  },
  {
    id: 'produzione_esclusiva',
    title: 'Produzione Beat / Base (Esclusiva Totale)',
    category: 'Produzione',
    deliveryMode: 'online',
    basePrice: 250,
    priceNote: '250€ (Online • Esclusiva 100%)',
    description: 'Produzione su misura creata ad hoc per l\'artista con cessione dei diritti in esclusiva assoluta.',
    allowsExtraHours: false,
  },
];

export function formatDurationLabel(hours: number): string {
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  if (minutes === 0) {
    return wholeHours === 1 ? '1 ora' : `${wholeHours} ore`;
  }
  if (wholeHours === 0) {
    return `${minutes} min`;
  }
  return `${wholeHours}h ${minutes}m`;
}

export function calculateEndTime(startTime: string, durationHours: number): string {
  if (!startTime || !startTime.includes(':')) return '';
  const [hStr, mStr] = startTime.split(':');
  const startTotalMinutes = (parseInt(hStr, 10) || 0) * 60 + (parseInt(mStr, 10) || 0);
  const durationMinutes = Math.round(durationHours * 60);
  const endTotalMinutes = startTotalMinutes + durationMinutes;
  
  const endH = Math.floor(endTotalMinutes / 60);
  const endM = endTotalMinutes % 60;
  return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
}

export interface DynamicPricingConfig {
  hourlyRecordingPrice?: number;
  pack4hMessinaPrice?: number;
  pack8hDayMessinaPrice?: number;
  packWeekend16hPrice?: number;
  mixMasterPrice?: number;
  soloMasterPrice?: number;
  soloMixOnlinePrice?: number;
  branoCompletoNonEsclusivoPrice?: number;
  branoCompletoEsclusivoPrice?: number;
  produzioneNonEsclusivaPrice?: number;
  produzioneEsclusivaPrice?: number;
  beatProductionPrice?: number;
  optionalMicFee?: number;
}

export function getDynamicServiceOptions(pricing?: DynamicPricingConfig): ServiceOption[] {
  const hourlyRate = pricing?.hourlyRecordingPrice ?? 20;
  const pack4h = pricing?.pack4hMessinaPrice ?? 70;
  const pack8h = pricing?.pack8hDayMessinaPrice ?? 135;
  const pack16h = pricing?.packWeekend16hPrice ?? 250;
  const mixMasterBase = pricing?.mixMasterPrice ?? 60;
  const soloMaster = pricing?.soloMasterPrice ?? 30;
  const soloMixOnline = pricing?.soloMixOnlinePrice ?? 45;
  const branoNonEsclusivo = pricing?.branoCompletoNonEsclusivoPrice ?? 130;
  const branoEsclusivo = pricing?.branoCompletoEsclusivoPrice ?? 320;
  const prodNonEsclusiva = pricing?.produzioneNonEsclusivaPrice ?? 50;
  const prodEsclusiva = pricing?.produzioneEsclusivaPrice ?? pricing?.beatProductionPrice ?? 250;

  return SERVICE_OPTIONS.map((opt) => {
    switch (opt.id) {
      case 'recording_hourly':
        return {
          ...opt,
          basePrice: hourlyRate,
          priceNote: `${hourlyRate}€ / ora`,
        };
      case 'pack_4h_messina':
        return {
          ...opt,
          basePrice: pack4h,
          priceNote: `${pack4h}€ (17,50€/h — Risparmi 10€)`,
        };
      case 'pack_8h_day_messina':
        return {
          ...opt,
          basePrice: pack8h,
          priceNote: `${pack8h}€ (16,88€/h — Risparmi 25€)`,
        };
      case 'pack_weekend_16h':
        return {
          ...opt,
          basePrice: pack16h,
          priceNote: `${pack16h}€ (15,63€/h — Risparmi 70€)`,
        };
      case 'mix_master':
        return {
          ...opt,
          basePrice: mixMasterBase,
          priceNote: `${mixMasterBase}€ (Include 1h di REC • +${hourlyRate}€/h extra)`,
        };
      case 'solo_master':
        return {
          ...opt,
          basePrice: soloMaster,
          priceNote: `${soloMaster}€ a brano (Online)`,
        };
      case 'solo_mix_online':
        return {
          ...opt,
          basePrice: soloMixOnline,
          priceNote: `${soloMixOnline}€ a brano (Online)`,
        };
      case 'brano_completo_non_esclusivo':
        return {
          ...opt,
          basePrice: branoNonEsclusivo,
          priceNote: `${branoNonEsclusivo}€ (Include 3h di REC)`,
        };
      case 'brano_completo_esclusivo':
        return {
          ...opt,
          basePrice: branoEsclusivo,
          priceNote: `${branoEsclusivo}€ (Include 3h di REC)`,
        };
      case 'produzione_non_esclusiva':
        return {
          ...opt,
          basePrice: prodNonEsclusiva,
          priceNote: `${prodNonEsclusiva}€`,
        };
      case 'produzione_esclusiva':
        return {
          ...opt,
          basePrice: prodEsclusiva,
          priceNote: `${prodEsclusiva}€`,
        };
      default:
        return opt;
    }
  });
}

export function calculateEstimatedPrice(
  serviceId: ServiceType,
  hours: number = 1,
  pricing?: DynamicPricingConfig
): { base: number; extraHoursCost: number; total: number; explanation: string } {
  const dynamicOptions = getDynamicServiceOptions(pricing);
  const service = dynamicOptions.find((s) => s.id === serviceId) || dynamicOptions[0];
  const hourlyRate = pricing?.hourlyRecordingPrice ?? HOURLY_STUDIO_RATE;
  const safeHours = Math.max(1, hours);

  switch (service.id) {
    case 'recording_hourly': {
      const total = Number((safeHours * hourlyRate).toFixed(2));
      return {
        base: total,
        extraHoursCost: 0,
        total,
        explanation: `${formatDurationLabel(safeHours)} di registrazione — ${hourlyRate}€/h`,
      };
    }
    case 'pack_4h_messina': {
      const included = 4;
      const additionalHours = Math.max(0, safeHours - included);
      const extraHoursCost = Number((additionalHours * hourlyRate).toFixed(2));
      const total = service.basePrice + extraHoursCost;
      return {
        base: service.basePrice,
        extraHoursCost,
        total,
        explanation:
          additionalHours > 0
            ? `${service.basePrice}€ (Include 4h Mezza Giornata) + ${formatDurationLabel(additionalHours)} extra (${extraHoursCost}€)`
            : `${service.basePrice}€ fisso (Pacchetto 4 Ore Messina incluso)`,
      };
    }
    case 'pack_8h_day_messina': {
      const included = 8;
      const additionalHours = Math.max(0, safeHours - included);
      const extraHoursCost = Number((additionalHours * hourlyRate).toFixed(2));
      const total = service.basePrice + extraHoursCost;
      return {
        base: service.basePrice,
        extraHoursCost,
        total,
        explanation:
          additionalHours > 0
            ? `${service.basePrice}€ (Include 8h Day-Slot) + ${formatDurationLabel(additionalHours)} extra (${extraHoursCost}€)`
            : `${service.basePrice}€ fisso (Day-Slot 8 Ore Messina incluso)`,
      };
    }
    case 'pack_weekend_16h': {
      const included = 16;
      const additionalHours = Math.max(0, safeHours - included);
      const extraHoursCost = Number((additionalHours * hourlyRate).toFixed(2));
      const total = service.basePrice + extraHoursCost;
      return {
        base: service.basePrice,
        extraHoursCost,
        total,
        explanation:
          additionalHours > 0
            ? `${service.basePrice}€ (Include 16h Weekend) + ${formatDurationLabel(additionalHours)} extra (${extraHoursCost}€)`
            : `${service.basePrice}€ fisso (Pack Weekend 16 Ore su due giorni incluso)`,
      };
    }
    case 'mix_master': {
      const included = 1;
      const additionalHours = Math.max(0, safeHours - included);
      const extraHoursCost = Number((additionalHours * hourlyRate).toFixed(2));
      const total = service.basePrice + extraHoursCost;
      return {
        base: service.basePrice,
        extraHoursCost,
        total,
        explanation:
          additionalHours > 0
            ? `${service.basePrice}€ (Mix&Master + 1h REC inclusa) + ${formatDurationLabel(additionalHours)} extra (${extraHoursCost}€)`
            : `${service.basePrice}€ fisso (Mix & Master + 1h di REC inclusa)`,
      };
    }
    case 'brano_completo_non_esclusivo': {
      const included = 3;
      const additionalHours = Math.max(0, safeHours - included);
      const extraHoursCost = Number((additionalHours * hourlyRate).toFixed(2));
      const total = service.basePrice + extraHoursCost;
      return {
        base: service.basePrice,
        extraHoursCost,
        total,
        explanation:
          additionalHours > 0
            ? `${service.basePrice}€ (include 3h REC) + ${formatDurationLabel(additionalHours)} extra (${extraHoursCost}€)`
            : `${service.basePrice}€ fisso (3h di registrazione incluse nel pacchetto)`,
      };
    }
    case 'brano_completo_esclusivo': {
      const included = 3;
      const additionalHours = Math.max(0, safeHours - included);
      const extraHoursCost = Number((additionalHours * hourlyRate).toFixed(2));
      const total = service.basePrice + extraHoursCost;
      return {
        base: service.basePrice,
        extraHoursCost,
        total,
        explanation:
          additionalHours > 0
            ? `${service.basePrice}€ (include 3h REC) + ${formatDurationLabel(additionalHours)} extra (${extraHoursCost}€)`
            : `${service.basePrice}€ fisso con base esclusiva (3h di registrazione incluse)`,
      };
    }
    case 'solo_master':
      return {
        base: service.basePrice,
        extraHoursCost: 0,
        total: service.basePrice,
        explanation: `${service.basePrice}€ prezzo fisso a traccia`,
      };
    case 'solo_mix_online':
      return {
        base: service.basePrice,
        extraHoursCost: 0,
        total: service.basePrice,
        explanation: `${service.basePrice}€ prezzo fisso missaggio online`,
      };
    case 'produzione_non_esclusiva':
      return {
        base: service.basePrice,
        extraHoursCost: 0,
        total: service.basePrice,
        explanation: `${service.basePrice}€ con diritti ma senza esclusiva`,
      };
    case 'produzione_esclusiva':
      return {
        base: service.basePrice,
        extraHoursCost: 0,
        total: service.basePrice,
        explanation: `${service.basePrice}€ in esclusiva totale con diritti esclusivi`,
      };
    default:
      return {
        base: hourlyRate,
        extraHoursCost: 0,
        total: hourlyRate,
        explanation: 'Tariffa base studio',
      };
  }
}

// ==========================================
// 171 STUDIO VOCAL MICROPHONES & SETUP FEES
// ==========================================
export const DEFAULT_OPTIONAL_MIC_FEE = 10;

export interface StudioMicrophoneOption {
  id: string;
  name: string;
  brand: string;
  tag: string;
  badge: string;
  fee: number;
  retailValue: string;
  isStandard: boolean;
  desc: string;
  color: string;
}

export const STUDIO_MICROPHONE_OPTIONS: StudioMicrophoneOption[] = [
  {
    id: 'rode-nt1a',
    name: 'RØDE NT1-A Signature',
    brand: 'RØDE Microphones',
    tag: 'STANDARD DI SALA',
    badge: 'INCLUSO (0€)',
    fee: 0,
    retailValue: '~170 €',
    isStandard: true,
    desc: 'Capsula 1" oro • 4.5 dBA • Suono moderno, aperto e radio-ready per Rap & Trap',
    color: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300',
  },
  {
    id: 'lewitt-440',
    name: 'Lewitt LCT 440 PURE',
    brand: 'Lewitt Audio (Vienna)',
    tag: 'SU RICHIESTA • PRECISIONE',
    badge: '+10€ A SESSIONE',
    fee: 10,
    retailValue: '~270 €',
    isStandard: false,
    desc: 'Condensatore austriaco • Dettaglio chirurgico dei transienti e massima fedeltà per fast flow',
    color: 'border-blue-500/50 bg-blue-500/10 text-blue-300',
  },
  {
    id: 'warm-wa47jr',
    name: 'Warm Audio WA-47jr',
    brand: 'Warm Audio',
    tag: 'SU RICHIESTA • VINTAGE',
    badge: '+20€ A SESSIONE',
    fee: 20,
    retailValue: '~390 €',
    isStandard: false,
    desc: 'Capsula K47 stile Neumann U47 • Calore analogico, corpo e medi setosi per Pop & R&B',
    color: 'border-amber-500/50 bg-amber-500/10 text-amber-300',
  },
  {
    id: 'shure-sm7b',
    name: 'Shure SM7B Dynamic',
    brand: 'Shure',
    tag: 'SU RICHIESTA • PUNCH & ISOLAMENTO',
    badge: '+20€ A SESSIONE',
    fee: 20,
    retailValue: '~420 €',
    isStandard: false,
    desc: 'Dinamico cardioide leggendario • Zero riflessioni e punch compatto per Rap aggressivo e Drill',
    color: 'border-red-500/50 bg-red-500/10 text-red-300',
  },
];

export function getMicrophoneFee(micId: string): number {
  if (!micId || micId === 'rode-nt1a') return 0;
  const found = STUDIO_MICROPHONE_OPTIONS.find((m) => m.id === micId);
  return found ? found.fee : 0;
}

export interface VatBreakdown {
  netAmount: number;
  vatRatePercent: number;
  vatAmount: number;
  totalWithVat: number;
  vatEnabled: boolean;
}

/**
 * Calcola imponibile, IVA (default 22%) e totale IVA inclusa.
 * Se pricesIncludeVat è true, scorpora l'IVA dal lordo; altrimenti la aggiunge al netto.
 */
export function calculateVatBreakdown(
  amount: number,
  options?: {
    vatEnabled?: boolean;
    vatRatePercent?: number;
    pricesIncludeVat?: boolean;
    fiscalRegime?: 'ordinario_iva_22' | 'forfettario_0';
  }
): VatBreakdown {
  const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const vatEnabled =
    options?.fiscalRegime === 'forfettario_0'
      ? false
      : options?.vatEnabled !== false;
  const vatRatePercent = vatEnabled ? (options?.vatRatePercent ?? 22) : 0;

  if (!vatEnabled || vatRatePercent <= 0) {
    const rounded = Number(safeAmount.toFixed(2));
    return {
      netAmount: rounded,
      vatRatePercent: 0,
      vatAmount: 0,
      totalWithVat: rounded,
      vatEnabled: false,
    };
  }

  if (options?.pricesIncludeVat) {
    const totalWithVat = Number(safeAmount.toFixed(2));
    const netAmount = Number((totalWithVat / (1 + vatRatePercent / 100)).toFixed(2));
    const vatAmount = Number((totalWithVat - netAmount).toFixed(2));
    return { netAmount, vatRatePercent, vatAmount, totalWithVat, vatEnabled: true };
  }

  const netAmount = Number(safeAmount.toFixed(2));
  const vatAmount = Number((netAmount * (vatRatePercent / 100)).toFixed(2));
  const totalWithVat = Number((netAmount + vatAmount).toFixed(2));
  return { netAmount, vatRatePercent, vatAmount, totalWithVat, vatEnabled: true };
}
