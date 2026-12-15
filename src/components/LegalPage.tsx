import React from 'react';
import { ShieldCheck, FileText, ArrowLeft, CheckCircle2, Lock, Cookie, Mail, Scale } from 'lucide-react';
import { PageId } from '../types';
import { StudioButton } from './ui/StudioButton';
import { StudioCard } from './ui/StudioCard';

interface LegalPageProps {
  onNavigate: (page: PageId) => void;
  onOpenCookieSettings?: () => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ onNavigate, onOpenCookieSettings }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      {/* Header */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-mono uppercase tracking-widest">
          <Scale className="w-3.5 h-3.5" />
          <span>Conformità Legale &amp; GDPR (UE 2016/679)</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
          Privacy Policy &amp; <span className="text-amber-400">Termini e Condizioni</span>
        </h1>

        <p className="text-sm sm:text-base text-neutral-400 max-w-3xl leading-relaxed">
          Informativa sul trattamento dei dati personali, gestione dei cookie e condizioni generali per l&apos;utilizzo
          dei servizi di registrazione, mix &amp; mastering, preventivi personalizzati, strumenti online e plugin audio
          di <strong className="text-white">171 Studio Messina</strong>.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <StudioButton
            type="button"
            variant="outlineGold"
            size="sm"
            onClick={() => onNavigate('prenota-sessione')}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Torna alla Prenotazione</span>
          </StudioButton>

          {onOpenCookieSettings && (
            <StudioButton
              type="button"
              variant="ghost"
              size="sm"
              onClick={onOpenCookieSettings}
            >
              <Cookie className="w-4 h-4 text-amber-400" />
              <span>Gestisci Preferenze Cookie</span>
            </StudioButton>
          )}
        </div>
      </div>

      {/* Section 1: Privacy Policy */}
      <StudioCard className="p-6 sm:p-8 space-y-6 border-amber-500/20">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">1. Informativa sulla Privacy (GDPR)</h2>
            <p className="text-xs font-mono text-neutral-400">Regolamento Europeo (UE) 2016/679 • Ultimo aggiornamento: Dicembre 2026</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-neutral-300 leading-relaxed">
          <div className="space-y-3">
            <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
              <Lock className="w-4 h-4" />
              <span>Titolare del Trattamento &amp; Dati Raccolti</span>
            </h3>
            <p>
              Il Titolare del trattamento dei dati è <strong className="text-white">171 Studio Messina</strong>, con sede
              operativa a Messina (Italia), contattabile all&apos;indirizzo email ufficiale{' '}
              <a href="mailto:171studiomessina@gmail.com" className="text-amber-400 underline hover:text-amber-300">
                171studiomessina@gmail.com
              </a>
              .
            </p>
            <p>
              Raccogliamo esclusivamente i dati strettamente necessari per erogare i servizi richiesti dall&apos;utente:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-neutral-400">
              <li>Dati identificativi e di contatto (Nome d&apos;arte / Nome, Indirizzo Email, Telefono facoltativo).</li>
              <li>Dati relativi alle richieste di preventivo e prenotazione sessioni (servizi selezionati, note tecniche, data preferita).</li>
              <li>Storico dei download gratuiti dei plugin <strong className="text-neutral-200">171PluginInnovation</strong> e delle analisi effettuate nel Key &amp; BPM Finder.</li>
              <li>Preferenze tecniche e cookie salvati localmente sul dispositivo.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Finalità, Conservazione &amp; Diritti dell&apos;Interessato</span>
            </h3>
            <p>
              I dati vengono trattati su base contrattuale/precontrattuale (Art. 6.1.b GDPR) e consensuale (Art. 6.1.a GDPR)
              per: gestire l&apos;account artista, elaborare ed inviare preventivi personalizzati, confermare le sessioni,
              fornire le modalità di pagamento concordate e inviare comunicazioni operative tramite email automatica.
            </p>
            <p>
              I file audio caricati negli strumenti online (come Key &amp; BPM Finder) vengono elaborati{' '}
              <strong className="text-white">localmente nel browser</strong> dell&apos;utente e non vengono trasmessi o
              archiviati su server esterni.
            </p>
            <p>
              Ai sensi degli artt. 15-22 del GDPR, puoi richiedere in qualsiasi momento l&apos;accesso, la rettifica,
              la portabilità o la cancellazione definitiva del tuo account e dei relativi dati scrivendo a{' '}
              <a href="mailto:171studiomessina@gmail.com" className="text-amber-400 underline hover:text-amber-300">
                171studiomessina@gmail.com
              </a>
              .
            </p>
          </div>
        </div>
      </StudioCard>

      {/* Section 2: Termini e Condizioni */}
      <StudioCard className="p-6 sm:p-8 space-y-6 border-white/10">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">2. Termini e Condizioni di Servizio</h2>
            <p className="text-xs font-mono text-neutral-400">Preventivi, Sessioni in Studio, Cancellazioni &amp; Software Freeware</p>
          </div>
        </div>

        <div className="space-y-5 text-sm text-neutral-300 leading-relaxed">
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-white">2.1 Richiesta di Preventivo &amp; Conferma</h3>
            <p className="text-neutral-400">
              L&apos;invio di una richiesta nella sezione &ldquo;Prenota Sessione&rdquo; costituisce una richiesta di
              preventivo gratuita e non vincolante. Lo staff di 171 Studio esamina i requisiti tecnici selezionati e
              invia l&apos;offerta personalizzata direttamente nell&apos;Area Account e via email. La prenotazione si
              intende confermata solo a seguito dell&apos;accettazione esplicita del preventivo da parte dell&apos;utente
              nel proprio account.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-white">2.2 Cancellazioni e Modifiche (Regola 24 Ore)</h3>
            <p className="text-neutral-400">
              Le sessioni confermate possono essere modificate o cancellate gratuitamente direttamente dal proprio
              account fino a <strong className="text-amber-400">24 ore prima</strong> dell&apos;orario concordato.
              Ritardi superiori a 30 minuti senza preavviso possono ridurre la durata effettiva della sessione senza
              variazione dell&apos;impegno concordato.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-white">2.3 Licenza Plugin Audio (171PluginInnovation)</h3>
            <p className="text-neutral-400">
              I plugin distribuiti nella sezione 171PluginInnovation sono forniti in licenza d&apos;uso gratuita
              (Freeware) per produzioni musicali personali e commerciali. È vietata la rivendita, la redistribuzione non
              autorizzata su portali terzi o il reverse engineering dei binari.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-white">2.4 Proprietà dei File Audio &amp; Master</h3>
            <p className="text-neutral-400">
              L&apos;artista mantiene il 100% dei diritti sulle proprie registrazioni vocali e opere. I file stems e i
              progetti elaborati vengono messi a disposizione nell&apos;Area Account e conservati negli archivi dello
              studio per facilitare eventuali revisioni concordate.
            </p>
          </div>
        </div>
      </StudioCard>

      {/* Bottom CTA */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 rounded-2xl bg-neutral-900/70 border border-amber-500/20">
        <div className="flex items-center gap-3 text-sm text-neutral-300">
          <Mail className="w-5 h-5 text-amber-400 shrink-0" />
          <span>Hai domande sul trattamento dati o sui termini di sessione? Scrivi a 171studiomessina@gmail.com</span>
        </div>
        <StudioButton
          type="button"
          variant="primary"
          size="md"
          onClick={() => onNavigate('prenota-sessione')}
        >
          <span>Ho Letto &amp; Torna al Sito</span>
        </StudioButton>
      </div>
    </div>
  );
};

export default LegalPage;
