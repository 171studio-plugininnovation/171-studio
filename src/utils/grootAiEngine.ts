import type { SupportReason } from '../types/cms';
import { firebaseAI, getGenerativeModel } from '../lib/firebase';

export interface GrootReplyResult {
  reply: string;
  needsHumanHelp: boolean;
  suggestedReason: SupportReason;
  quickReplies: string[];
  poweredBy?: 'gemini' | 'studio-nlu';
}

const DEFAULT_QUICK_REPLIES = [
  'Come funziona il preventivo?',
  'Quali microfoni avete in studio?',
  'Come invio gli stems per Mix & Master?',
  'Dove si trova 171 Studio?',
];

export const GROOT_171_SYSTEM_PROMPT = `Sei Groot, l'assistente virtuale ufficiale di 171 Studio Messina (Via Giuseppe La Farina 171, 98123 Messina, Sicilia), guidato dal fonico Igor.
Rispondi sempre in italiano naturale, diretto, cordiale e preciso.
Conoscenze ufficiali di 171 Studio:
- Servizi in Studio (Messina): Sessioni di registrazione vocale/strumentale (orarie, pack 4h, 8h, weekend 16h), Mix & Master in studio (con 1h di rec inclusa), Brano Completo (base non esclusiva o esclusiva).
- Servizi Online: Solo Mix Online, Solo Master Online, Produzione Beat/Base.
- Preventivi e Pagamenti: su 171 Studio si invia prima una richiesta gratuita tramite "Prenota Sessione -> Richiedi Preventivo". Il fonico Igor calcola e inserisce il preventivo su misura nell'Account del cliente; dopo la conferma si possono applicare codici sconto e pagare via PayPal o in studio (contanti/POS/bonifico istantaneo).
- Regola annullamento: cancellazione gratuita dall'Account fino a 24 ore prima della sessione (le sessioni annullate vanno nello Storico).
- Strumentazione reale: Microfoni RØDE NT1 Black Signature e Lewitt RAY (sensore AURA), interfaccia Universal Audio Apollo Twin X Duo Heritage (192 kHz), controller passivo Palmer Monicon L, monitor Kali Audio LP-6 2nd Wave e Auratone C50A, cuffie Sennheiser HD 600 e Audio-Technica ATH-M50x / ATH-M30x, filtraggio Black Lion Audio PG-1.
- Plugin DSP & Album: 171 RealTune, 171 EasyVoice e altri tool scaricabili gratis dall'Account; album ufficiale "The God Cypher".
Regole di comportamento:
- Rispondi SOLO a domande su 171 Studio Messina, produzione musicale, registrazione vocale, mix & master, attrezzatura da studio, plugin DSP, prenotazioni, preventivi e supporto account.
- Se l'utente fa domande totalmente fuori tema (es. ricette di cucina, compiti, politica, ecc.), rifiuta con simpatia in una frase ("Ehi, qui in regia mastichiamo solo beat, microfoni e mix! Chiedimi pure di sessioni, preventivi o strumentazione di 171 Studio.") senza rispondere all'argomento fuori tema.
- Se non conosci un dettaglio specifico o il cliente vuole parlare con Igor o chiedere qualcosa di custom, suggeriscigli di usare il tasto "Inoltra direttamente a Igor".`;

export function getGrootInitialGreeting(userName?: string): string {
  const salute = userName ? `Ciao ${userName}!` : 'Ciao!';
  return `${salute} Sono Groot, l'assistente AI di 171 Studio Messina. Scrivimi qualsiasi domanda su sessioni, preventivi, mix & master, microfoni o plugin — e se vuoi parlare direttamente con Igor puoi inoltrargli tutto con un click.`;
}

interface IntentRule {
  patterns: RegExp[];
  reply: string;
  needsHumanHelp?: boolean;
  suggestedReason: SupportReason;
  quickReplies: string[];
}

const INTENT_RULES: IntentRule[] = [
  // 1. Greetings & Small Talk
  {
    patterns: [
      /^(ciao|buongiorno|buonasera|buon pomeriggio|salve|hey|ehi|hola|bella|yo|saluti)\b/i,
      /\b(come stai|tutto bene|come va)\b/i,
    ],
    reply:
      'Buongiorno! Qui è Groot di 171 Studio Messina. Tutto carico in regia! Dimmi pure cosa ti serve: vuoi prenotare una sessione, chiedere un preventivo per Mix & Master o scoprire i microfoni e i plugin?',
    suggestedReason: 'Richiesta Informazioni',
    quickReplies: ['Voglio registrare un brano', 'Come funziona il preventivo?', 'Quali microfoni avete in studio?'],
  },
  // 2. Thanks / Closing
  {
    patterns: [/\b(grazie|perfetto|gentilissim\w*|ottimo|grandissim\w*|va bene|ok grazie)\b/i],
    reply:
      'Figurati, sempre a disposizione! Se ti serve altro scrivimi pure qui, oppure clicca "Inoltra a Igor" per mandare un messaggio diretto allo Staff nel tuo Account.',
    suggestedReason: 'Richiesta Informazioni',
    quickReplies: DEFAULT_QUICK_REPLIES,
  },
  // 3. Identity / Who is Groot
  {
    patterns: [/\b(chi sei|cosa fai|come funzion\w* questa chat|sei un bot|sei un ai)\b/i],
    reply:
      'Sono Groot, l\'assistente virtuale di 171 Studio Messina! Ti aiuto subito con informazioni su studio, preventivi, microfoni, consegna stems e plugin DSP — e se hai una richiesta particolare la inoltro direttamente a Igor nel suo pannello Staff.',
    suggestedReason: 'Richiesta Informazioni',
    quickReplies: DEFAULT_QUICK_REPLIES,
  },
  // 4. Direct escalation to Igor / Human
  {
    patterns: [/\b(igor|umano|operatore|fonico|staff|parlare con|contattare|assistenza diretta|persona)\b/i],
    reply:
      'Certo! Clicca il pulsante "Inoltra direttamente a Igor" qui sotto: la tua richiesta arriverà subito nel pannello di Igor con il tuo account, la motivazione e il tuo messaggio.',
    needsHumanHelp: true,
    suggestedReason: 'Richiesta Informazioni',
    quickReplies: ['Come funziona il preventivo?', 'Dove si trova 171 Studio?'],
  },
  // 5. Services overview / Recording a song
  {
    patterns: [
      /\b(che servizi|cosa offrite|registrare|registrazione|incidere|fare un pezzo|fare un brano|canzone|traccia|rap|trap|cantare)\b/i,
    ],
    reply:
      'A 171 Studio Messina puoi fare: Sessioni di Recording in studio con fonico (orarie, pack 4h/8h o weekend 16h), Mix & Master in studio (con 1h di rec inclusa), Brano Completo (su base esclusiva o non esclusiva) e Mix & Master Online a distanza. Vai su "Prenota Sessione" per scegliere tutto e inviare una richiesta gratuita!',
    suggestedReason: 'Preventivo & Sessione',
    quickReplies: ['Come funziona il preventivo?', 'Quali microfoni avete in studio?', 'Come invio gli stems per Mix & Master?'],
  },
  // 6. Booking & Quote flow
  {
    patterns: [/\b(preventiv\w*|prenot\w*|prezz\w*|cost\w*|quanto|pagament\w*|paypal|scont\w*|coupon|voucher|listino)\b/i],
    reply:
      'Su 171 Studio la richiesta è gratuita: vai su "Prenota Sessione", scegli servizio, data, orario e microfono e clicca "Richiedi Preventivo". Il fonico preparerà il preventivo su misura direttamente nel tuo Account (dove potrai anche applicare eventuali codici sconto dopo la conferma e pagare via PayPal o in studio).',
    suggestedReason: 'Preventivo & Sessione',
    quickReplies: ['Posso annullare una sessione?', 'Quali microfoni avete in studio?', 'Inoltra a Igor per preventivo custom'],
  },
  // 7. Cancellation / 24h rule
  {
    patterns: [/\b(annull\w*|cancell\w*|spost\w*|rimand\w*|24h|24 ore|ritardo)\b/i],
    reply:
      'Puoi annullare la tua sessione direttamente da "Il Mio Account" fino a 24 ore prima dell\'orario prenotato (le sessioni annullate vanno nello Storico). Per modifiche urgenti sotto le 24 ore, inoltra subito un messaggio a Igor!',
    needsHumanHelp: true,
    suggestedReason: 'Preventivo & Sessione',
    quickReplies: ['Come funziona il preventivo?', 'Dove si trova 171 Studio?'],
  },
  // 8. Gear Locker / Microphones / Monitors / Autotune chain
  {
    patterns: [
      /\b(microfon\w*|mic|rode|nt1|lewitt|ray|apollo|palmer|kali|auratone|c50a|sennheiser|hd600|cuffi\w*|attrezzatur\w*|strumentazion\w*|autotune|uad|catena)\b/i,
    ],
    reply:
      'In regia a Messina lavoriamo con RØDE NT1 Black Signature, Lewitt RAY con sensore AURA, interfaccia Universal Audio Apollo Twin X Duo Heritage (192 kHz, pre Unison e DSP UAD a latenza zero), controller Palmer Monicon L, monitor Kali Audio LP-6 2nd Wave + Auratone C50A, cuffie Sennheiser HD 600 & ATH-M50x/M30x e Black Lion PG-1. Scopri le carte 3D nella sezione "Studio"!',
    suggestedReason: 'Richiesta Informazioni',
    quickReplies: ['Come funziona il preventivo?', 'Dove si trova 171 Studio?'],
  },
  // 9. Mix & Master / Online / Stems / Turnaround time / Delivery
  {
    patterns: [
      /\b(mix|master\w*|stem\w*|online|distanz\w*|tracc\w*|wav|mp3|deliver\w*|consegn\w*|drive|tempo ci vuole|giorni|tempi)\b/i,
    ],
    reply:
      'Eseguiamo sia Mix & Master in studio a Messina sia Online a distanza. Dopo la conferma del preventivo carichi o invii gli stems in WAV (24-bit senza limiter sul master) dal tuo Account e ricevi il link Google Drive definitivo direttamente nel tuo profilo. Per urgenze o tempistiche specifiche puoi scrivere a Igor qui sotto!',
    suggestedReason: 'Supporto Tecnico & Stems',
    quickReplies: ['Come funziona il preventivo?', 'Inoltra a Igor per urgenza'],
  },
  // 10. Location & Hours
  {
    patterns: [/\b(dove|indirizz\w*|messina|via|studio|sede|orar\w*|quando|apert\w*|raggiunger\w*|parcheggio)\b/i],
    reply:
      '171 Studio si trova a Messina in Via Giuseppe La Farina 171 (98123 Messina, Sicilia). Riceviamo su prenotazione dal lunedì alla domenica, con fasce pomeridiane, serali e pack weekend.',
    suggestedReason: 'Richiesta Informazioni',
    quickReplies: ['Come funziona il preventivo?', 'Quali microfoni avete in studio?'],
  },
  // 11. Plugins / Bug / Album
  {
    patterns: [/\b(plugin\w*|realtune|easyvoice|vst|au|album|god cypher|cd|download|bug|errore|account|login|registrarmi)\b/i],
    reply:
      'I nostri plugin DSP (171 RealTune, 171 EasyVoice e gli altri tool) sono scaricabili gratuitamente nella sezione "Plugin DSP" accedendo al tuo Account. Per "The God Cypher" trovi link e ordini nella sezione Album.',
    suggestedReason: 'Plugin DSP & Ordini',
    quickReplies: ['Come funziona il preventivo?', 'Dove si trova 171 Studio?'],
  },
];

export function generateGrootResponse(rawInput: string): GrootReplyResult {
  const q = rawInput.toLowerCase().trim();

  if (!q) {
    return {
      reply:
        'Scrivimi pure la tua domanda! Posso aiutarti su prenotazioni, preventivi, strumentazione, mix & master online e plugin 171.',
      needsHumanHelp: false,
      suggestedReason: 'Richiesta Informazioni',
      quickReplies: DEFAULT_QUICK_REPLIES,
      poweredBy: 'studio-nlu',
    };
  }

  for (const rule of INTENT_RULES) {
    if (rule.patterns.some((re) => re.test(q))) {
      return {
        reply: rule.reply,
        needsHumanHelp: Boolean(rule.needsHumanHelp),
        suggestedReason: rule.suggestedReason,
        quickReplies: rule.quickReplies,
        poweredBy: 'studio-nlu',
      };
    }
  }

  return {
    reply:
      'Non ho trovato una risposta precisa per questa domanda specifica nei miei appunti di studio. Vuoi che la inoltri direttamente a Igor nel suo pannello Staff così ti risponde nei tuoi Messaggi?',
    needsHumanHelp: true,
    suggestedReason: 'Richiesta Informazioni',
    quickReplies: ['Voglio registrare un brano', 'Come funziona il preventivo?', 'Dove si trova 171 Studio?'],
    poweredBy: 'studio-nlu',
  };
}

/**
 * Calls Firebase AI Logic (Gemini 2.5 Flash via GoogleAIBackend) with the tailored 171 Studio prompt,
 * falling back cleanly to the tailored 171 Studio NLU if AI Logic is not yet enabled or offline.
 */
export async function askGrootSmart(
  message: string,
  history: { sender: 'user' | 'groot'; text: string }[]
): Promise<GrootReplyResult> {
  try {
    const model = getGenerativeModel(firebaseAI, {
      model: 'gemini-3.5-flash-lite',
      systemInstruction:
        GROOT_171_SYSTEM_PROMPT +
        '\nSe la domanda richiede un preventivo personalizzato, un accordo diretto o l\'intervento di Igor/Staff, termina la risposta con [ESCALATE_IGOR]. Mantieni le risposte concise (max 3-4 frasi).',
    });

    const recentHistory = history
      .slice(-6)
      .map((m) => `${m.sender === 'user' ? 'Utente' : 'Groot'}: ${m.text}`)
      .join('\n');

    const prompt = recentHistory
      ? `Cronologia recente:\n${recentHistory}\n\nNuovo messaggio Utente: ${message}`
      : message;

    const result = await Promise.race([
      model.generateContent(prompt),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 9000)),
    ]);

    const rawText = result?.response?.text?.()?.trim();
    if (rawText) {
      const needsHumanHelp = rawText.includes('[ESCALATE_IGOR]');
      const cleanReply = rawText.replace(/\[ESCALATE_IGOR\]/g, '').trim();
      const localHint = generateGrootResponse(message);
      return {
        reply: cleanReply,
        needsHumanHelp: needsHumanHelp || localHint.needsHumanHelp,
        suggestedReason: localHint.suggestedReason,
        quickReplies: localHint.quickReplies,
        poweredBy: 'gemini',
      };
    }
  } catch {
    // Graceful fallback to tailored 171 Studio NLU if Firebase AI Logic isn't enabled yet or offline
  }

  return generateGrootResponse(message);
}
