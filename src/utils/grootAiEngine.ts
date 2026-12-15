import type { SupportReason } from '../types/cms';

export interface GrootReplyResult {
  reply: string;
  needsHumanHelp: boolean;
  suggestedReason: SupportReason;
  quickReplies: string[];
}

const DEFAULT_QUICK_REPLIES = [
  'Come funziona il preventivo?',
  'Quali microfoni avete in studio?',
  'Come invio gli stems per Mix & Master?',
  'Dove si trova 171 Studio?',
];

export function getGrootInitialGreeting(userName?: string): string {
  const salute = userName ? `Ciao ${userName}!` : 'Ciao!';
  return `${salute} Sono Groot, l'assistente AI di 171 Studio Messina. Chiedimi pure informazioni su sessioni in studio, mix & master, microfoni, plugin DSP o ordini — e se serve una mano diretta, puoi inoltrare tutto a Igor con un click.`;
}

export function generateGrootResponse(rawInput: string): GrootReplyResult {
  const q = rawInput.toLowerCase().trim();

  if (!q) {
    return {
      reply: 'Scrivimi pure la tua domanda! Posso aiutarti su prenotazioni, preventivi, strumentazione, mix & master online e plugin 171.',
      needsHumanHelp: false,
      suggestedReason: 'Richiesta Informazioni',
      quickReplies: DEFAULT_QUICK_REPLIES,
    };
  }

  // Explicit request to talk to Igor / human / staff
  if (
    /\b(igor|umano|operatore|fonico|staff|parlare con|contattare|assistenza diretta|persona)\b/.test(q)
  ) {
    return {
      reply:
        'Perfetto! Se vuoi parlare direttamente con Igor (171 Studio), clicca il pulsante "Inoltra direttamente a Igor" qui sotto: la tua richiesta arriverà subito nel suo pannello con il tuo account, la motivazione e questo messaggio.',
      needsHumanHelp: true,
      suggestedReason: 'Richiesta Informazioni',
      quickReplies: ['Come funziona il preventivo?', 'Dove si trova 171 Studio?'],
    };
  }

  // Booking & Quote flow
  if (/\b(preventiv\w*|prenot\w*|prezz\w*|cost\w*|quanto|pagament\w*|paypal|scont\w*|coupon|voucher)\b/.test(q)) {
    return {
      reply:
        'Su 171 Studio la richiesta è gratuita: vai su "Prenota Sessione", scegli servizio, data, orario e microfono e clicca "Richiedi Preventivo". Il fonico preparerà il preventivo su misura direttamente nel tuo Account (dove potrai anche applicare eventuali codici sconto dopo la conferma e vedere i metodi di pagamento PayPal o in studio).',
      needsHumanHelp: false,
      suggestedReason: 'Preventivo & Sessione',
      quickReplies: ['Posso annullare una sessione?', 'Quali microfoni avete in studio?', 'Inoltra a Igor per preventivo custom'],
    };
  }

  // Cancellation / 24h rule
  if (/\b(annull\w*|cancell\w*|spost\w*|rimand\w*|24h|24 ore)\b/.test(q)) {
    return {
      reply:
        'Puoi annullare o gestire la tua sessione direttamente da "Il Mio Account" fino a 24 ore prima dell\'orario prenotato. Le sessioni annullate vengono spostate nello Storico. Se hai un imprevisto sotto le 24 ore, inoltra subito un messaggio a Igor!',
      needsHumanHelp: true,
      suggestedReason: 'Preventivo & Sessione',
      quickReplies: ['Come funziona il preventivo?', 'Dove si trova 171 Studio?'],
    };
  }

  // Gear Locker / Microphones / Monitors
  if (/\b(microfon\w*|mic|rode|nt1|lewitt|ray|apollo|palmer|kali|auratone|c50a|sennheiser|hd600|cuffi\w*|attrezzatur\w*|strumentazion\w*)\b/.test(q)) {
    return {
      reply:
        'In regia a Messina lavoriamo con RØDE NT1 Black Signature, Lewitt RAY con sensore AURA, interfaccia Universal Audio Apollo Twin X Duo Heritage (192 kHz), controller passivo Palmer Monicon L, monitor Kali Audio LP-6 2nd Wave + Auratone C50A, cuffie Sennheiser HD 600 & Audio-Technica ATH-M50x/M30x e filtraggio Black Lion Audio PG-1. Puoi esplorare le schede 3D nella sezione "Studio" (#chi-siamo)!',
      needsHumanHelp: false,
      suggestedReason: 'Richiesta Informazioni',
      quickReplies: ['Come funziona il preventivo?', 'Dove si trova 171 Studio?'],
    };
  }

  // Mix & Master / Online / Stems / Delivery
  if (/\b(mix|master\w*|stem\w*|online|distanz\w*|tracc\w*|wav|mp3|deliver\w*|consegn\w*|drive)\b/.test(q)) {
    return {
      reply:
        'Eseguiamo sia sessioni in studio a Messina (con 1h di recording inclusa nei pacchetti Mix & Master) sia Mix & Master Online a distanza. Dopo la conferma del preventivo puoi inviare i tuoi stems dal tuo Account e riceverai il link Google Drive definitivo direttamente nel tuo profilo.',
      needsHumanHelp: false,
      suggestedReason: 'Supporto Tecnico & Stems',
      quickReplies: ['Che formato devono avere gli stems?', 'Come funziona il preventivo?'],
    };
  }

  // Location & Hours
  if (/\b(dove|indirizz\w*|messina|via|studio|sede|orar\w*|quando|apert\w*)\b/.test(q)) {
    return {
      reply:
        '171 Studio si trova a Messina in Via Placida 75 (98121 Messina, Sicilia). Riceviamo su prenotazione dal lunedì alla domenica, con fasce pomeridiane, serali e pack weekend.',
      needsHumanHelp: false,
      suggestedReason: 'Richiesta Informazioni',
      quickReplies: ['Come funziona il preventivo?', 'Quali microfoni avete in studio?'],
    };
  }

  // Plugins / Bug / Album
  if (/\b(plugin\w*|realtune|easyvoice|vst|au|album|god cypher|cd|download|bug)\b/.test(q)) {
    return {
      reply:
        'I nostri plugin DSP (171 RealTune, 171 EasyVoice e gli altri tool) sono scaricabili gratuitamente nella sezione "Plugin DSP" accedendo al tuo Account. Per "The God Cypher" trovi tutti i link ufficiali e gli ordini nella sezione Album.',
      needsHumanHelp: false,
      suggestedReason: 'Plugin DSP & Ordini',
      quickReplies: ['Ho un problema con un plugin', 'Come funziona il preventivo?'],
    };
  }

  // Fallback when Groot cannot resolve specifically -> offer direct escalation to Igor
  return {
    reply:
      'Non ho trovato una risposta precisa per questa richiesta specifica nei miei appunti di studio. Vuoi che la inoltri direttamente a Igor nel suo pannello Staff così ti risponde nei tuoi Messaggi?',
    needsHumanHelp: true,
    suggestedReason: 'Richiesta Informazioni',
    quickReplies: ['Come funziona il preventivo?', 'Quali microfoni avete in studio?', 'Dove si trova 171 Studio?'],
  };
}
