import React from 'react';
import { ShieldCheck, FileText, ArrowLeft, CheckCircle2, Lock, Cookie, Mail, Scale } from 'lucide-react';
import { PageId } from '../types';

interface LegalPageProps {
  onNavigate: (page: PageId) => void;
  onOpenCookieSettings?: () => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ onNavigate, onOpenCookieSettings }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 bg-[#0A0A0A] text-[#EDEDEB]">
      {/* Header */}
      <div className="space-y-4 border-b border-white/[0.12] pb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#141414] border border-white/[0.12] text-[#FF4D00] text-[11px] font-mono uppercase tracking-widest">
          <Scale className="w-3.5 h-3.5" />
          <span>Conformità Legale &amp; GDPR (UE 2016/679)</span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#EDEDEB]">
          Privacy Policy &amp; <span className="text-[#FF4D00]">Termini e Condizioni</span>
        </h1>

        <p className="text-sm sm:text-base text-[#888885] max-w-3xl leading-relaxed">
          Informativa sul trattamento dei dati personali, gestione dei cookie e condizioni generali per l&apos;utilizzo
          dei servizi di registrazione, mix &amp; mastering, preventivi personalizzati, strumenti online e plugin audio
          di <strong className="text-[#EDEDEB]">171 Studio Messina</strong>.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('prenota-sessione')}
            className="inline-flex items-center gap-2 h-9 px-3.5 bg-[#141414] border border-white/[0.12] text-[#EDEDEB] hover:border-[#FF4D00] hover:text-[#FF4D00] font-mono text-[11px] font-semibold uppercase tracking-wider switch-transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Torna alla Prenotazione</span>
          </button>

          {onOpenCookieSettings && (
            <button
              type="button"
              onClick={onOpenCookieSettings}
              className="inline-flex items-center gap-2 h-9 px-3.5 bg-[#0A0A0A] border border-white/[0.12] text-[#888885] hover:text-[#EDEDEB] hover:border-white/30 font-mono text-[11px] font-semibold uppercase tracking-wider switch-transition cursor-pointer"
            >
              <Cookie className="w-4 h-4 text-[#FF4D00]" />
              <span>Gestisci Preferenze Cookie</span>
            </button>
          )}
        </div>
      </div>

      {/* Section 1: Privacy Policy */}
      <section className="p-6 sm:p-8 space-y-6 bg-[#141414] border border-white/[0.12]">
        <div className="flex items-center gap-3 border-b border-white/[0.12] pb-4">
          <div className="w-10 h-10 bg-[#0A0A0A] border border-[#FF4D00]/40 flex items-center justify-center text-[#FF4D00]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#EDEDEB]">1. Informativa sulla Privacy (GDPR)</h2>
            <p className="text-xs font-mono text-[#888885]">Regolamento Europeo (UE) 2016/679 • Ultimo aggiornamento: Dicembre 2026</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#B5B5B0] leading-relaxed">
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#FF4D00] flex items-center gap-2">
              <Lock className="w-4 h-4" />
              <span>Titolare del Trattamento &amp; Dati Raccolti</span>
            </h3>
            <p>
              Il Titolare del trattamento dei dati è <strong className="text-[#EDEDEB]">171 Studio Messina</strong>, con sede
              operativa a Messina (Italia), contattabile all&apos;indirizzo email ufficiale{' '}
              <a href="mailto:171studiomessina@gmail.com" className="text-[#FF4D00] underline hover:text-[#EDEDEB] switch-transition">
                171studiomessina@gmail.com
              </a>
              .
            </p>
            <p>
              Raccogliamo esclusivamente i dati strettamente necessari per erogare i servizi richiesti dall&apos;utente:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-[#888885]">
              <li>Dati identificativi e di contatto (Nome d&apos;arte / Nome, Indirizzo Email, Telefono facoltativo).</li>
              <li>Dati relativi alle richieste di preventivo e prenotazione sessioni (servizi selezionati, note tecniche, data preferita).</li>
              <li>Storico dei download gratuiti dei plugin <strong className="text-[#EDEDEB]">171PluginInnovation</strong> e delle analisi effettuate nel Key &amp; BPM Finder.</li>
              <li>Preferenze tecniche e cookie salvati localmente sul dispositivo.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#FF4D00] flex items-center gap-2">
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
              <strong className="text-[#EDEDEB]">localmente nel browser</strong> dell&apos;utente e non vengono trasmessi o
              archiviati su server esterni.
            </p>
            <p>
              Ai sensi degli artt. 15-22 del GDPR, puoi richiedere in qualsiasi momento l&apos;accesso, la rettifica,
              la portabilità o la cancellazione definitiva del tuo account e dei relativi dati scrivendo a{' '}
              <a href="mailto:171studiomessina@gmail.com" className="text-[#FF4D00] underline hover:text-[#EDEDEB] switch-transition">
                171studiomessina@gmail.com
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Termini e Condizioni */}
      <section className="p-6 sm:p-8 space-y-6 bg-[#141414] border border-white/[0.12]">
        <div className="flex items-center gap-3 border-b border-white/[0.12] pb-4">
          <div className="w-10 h-10 bg-[#0A0A0A] border border-white/[0.12] flex items-center justify-center text-[#FF4D00]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#EDEDEB]">2. Termini e Condizioni di Servizio</h2>
            <p className="text-xs font-mono text-[#888885]">Preventivi, Sessioni in Studio, Cancellazioni &amp; Software Freeware</p>
          </div>
        </div>

        <div className="space-y-5 text-sm text-[#B5B5B0] leading-relaxed">
          <div className="space-y-1.5">
            <h3 className="font-display text-base font-bold text-[#EDEDEB]">2.1 Richiesta di Preventivo &amp; Conferma</h3>
            <p className="text-[#888885]">
              L&apos;invio di una richiesta nella sezione &ldquo;Prenota Sessione&rdquo; costituisce una richiesta di
              preventivo gratuita e non vincolante. Lo staff di 171 Studio esamina i requisiti tecnici selezionati e
              invia l&apos;offerta personalizzata direttamente nell&apos;Area Account e via email. La prenotazione si
              intende confermata solo a seguito dell&apos;accettazione esplicita del preventivo da parte dell&apos;utente
              nel proprio account.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-base font-bold text-[#EDEDEB]">2.2 Cancellazioni e Modifiche (Regola 24 Ore)</h3>
            <p className="text-[#888885]">
              Le sessioni confermate possono essere modificate o cancellate gratuitamente direttamente dal proprio
              account fino a <strong className="text-[#FF4D00]">24 ore prima</strong> dell&apos;orario concordato.
              Ritardi superiori a 30 minuti senza preavviso possono ridurre la durata effettiva della sessione senza
              variazione dell&apos;impegno concordato.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-base font-bold text-[#EDEDEB]">2.3 Licenza Plugin Audio (171PluginInnovation)</h3>
            <p className="text-[#888885]">
              I plugin distribuiti nella sezione 171PluginInnovation sono forniti in licenza d&apos;uso gratuita
              (Freeware) per produzioni musicali personali e commerciali. È vietata la rivendita, la redistribuzione non
              autorizzata su portali terzi o il reverse engineering dei binari.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-base font-bold text-[#EDEDEB]">2.4 Proprietà dei File Audio &amp; Master</h3>
            <p className="text-[#888885]">
              L&apos;artista mantiene il 100% dei diritti sulle proprie registrazioni vocali e opere. I file stems e i
              progetti elaborati vengono messi a disposizione nell&apos;Area Account e conservati negli archivi dello
              studio per facilitare eventuali revisioni concordate.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-[#141414] border border-white/[0.12]">
        <div className="flex items-center gap-3 text-sm text-[#B5B5B0]">
          <Mail className="w-5 h-5 text-[#FF4D00] shrink-0" />
          <span>Hai domande sul trattamento dati o sui termini di sessione? Scrivi a 171studiomessina@gmail.com</span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('prenota-sessione')}
          className="inline-flex items-center justify-center h-11 px-6 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono text-xs font-bold uppercase tracking-wider switch-transition cursor-pointer shrink-0"
        >
          <span>Ho Letto &amp; Torna al Sito</span>
        </button>
      </div>
    </div>
  );
};

export default LegalPage;
