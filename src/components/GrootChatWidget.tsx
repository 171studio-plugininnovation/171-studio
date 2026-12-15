import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Sparkles, UserCheck, MessageSquare, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { generateGrootResponse, getGrootInitialGreeting } from '../utils/grootAiEngine';
import { GrootMascot3D, GrootMotionState } from './GrootMascot3D';
import type { PageId } from '../types';
import type { SupportReason } from '../types/cms';

interface GrootChatWidgetProps {
  onNavigate: (page: PageId) => void;
}

interface LocalGrootMsg {
  id: string;
  sender: 'user' | 'groot';
  text: string;
  needsHumanHelp?: boolean;
  suggestedReason?: SupportReason;
}

const SUPPORT_REASONS: SupportReason[] = [
  'Richiesta Informazioni',
  'Preventivo & Sessione',
  'Supporto Tecnico & Stems',
  'Plugin DSP & Ordini',
  'Altro',
];

export const GrootChatWidget: React.FC<GrootChatWidgetProps> = ({ onNavigate }) => {
  const { currentUser, openAuthModal, createSupportThread } = useStudio();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<LocalGrootMsg[]>(() => [
    {
      id: 'groot-welcome',
      sender: 'groot',
      text: getGrootInitialGreeting(currentUser?.name),
    },
  ]);
  const [quickReplies, setQuickReplies] = useState<string[]>([
    'Come funziona il preventivo?',
    'Quali microfoni avete in studio?',
    'Come invio gli stems per Mix & Master?',
    'Dove si trova 171 Studio?',
  ]);

  // Escalation to Igor state
  const [showEscalateForm, setShowEscalateForm] = useState(false);
  const [escalateReason, setEscalateReason] = useState<SupportReason>('Richiesta Informazioni');
  const [escalateSubject, setEscalateSubject] = useState('');
  const [escalateMessage, setEscalateMessage] = useState('');
  const [isSendingToIgor, setIsSendingToIgor] = useState(false);
  const [sentTicketCode, setSentTicketCode] = useState<string | null>(null);
  const [grootMotion, setGrootMotion] = useState<GrootMotionState>('idle');

  const listRef = useRef<HTMLDivElement | null>(null);
  const motionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (motionTimerRef.current) clearTimeout(motionTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, showEscalateForm, isOpen]);

  const sendToGroot = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    if (motionTimerRef.current) clearTimeout(motionTimerRef.current);
    setGrootMotion('thinking');
    const userMsg: LocalGrootMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const res = generateGrootResponse(trimmed);
    const botMsg: LocalGrootMsg = {
      id: `g-${Date.now() + 1}`,
      sender: 'groot',
      text: res.reply,
      needsHumanHelp: res.needsHumanHelp,
      suggestedReason: res.suggestedReason,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setQuickReplies(res.quickReplies);
    setInput('');
    if (res.suggestedReason) {
      setEscalateReason(res.suggestedReason);
    }
    motionTimerRef.current = setTimeout(() => {
      setGrootMotion('talking');
      motionTimerRef.current = setTimeout(() => {
        setGrootMotion(res.needsHumanHelp ? 'escalate' : 'idle');
      }, 2200);
    }, 350);
  };

  const openEscalationWithLastContext = (preferredReason?: SupportReason) => {
    const lastUserMsg = [...messages].reverse().find((m) => m.sender === 'user')?.text || '';
    if (preferredReason) setEscalateReason(preferredReason);
    if (!escalateSubject) {
      setEscalateSubject(lastUserMsg ? lastUserMsg.slice(0, 60) : 'Richiesta supporto diretto');
    }
    if (!escalateMessage && lastUserMsg) {
      setEscalateMessage(lastUserMsg);
    }
    setSentTicketCode(null);
    setShowEscalateForm(true);
    setGrootMotion('escalate');
  };

  const handleEscalateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal('Accedi o registrati per inoltrare la richiesta direttamente a Igor con il tuo account.');
      return;
    }
    if (!escalateMessage.trim()) return;
    setIsSendingToIgor(true);
    try {
      const transcript = messages
        .map((m) => `${m.sender === 'user' ? currentUser.name : 'Groot AI'}: ${m.text}`)
        .join('\n');
      const created = await createSupportThread({
        reason: escalateReason,
        subject: escalateSubject.trim() || escalateReason,
        message: escalateMessage.trim(),
        escalatedFromGroot: true,
        grootTranscript: transcript,
      });
      setSentTicketCode(created.ticketCode);
      setShowEscalateForm(false);
      setEscalateMessage('');
      setEscalateSubject('');
      setGrootMotion('happy');
      if (motionTimerRef.current) clearTimeout(motionTimerRef.current);
      motionTimerRef.current = setTimeout(() => setGrootMotion('idle'), 3000);
      setMessages((prev) => [
        ...prev,
        {
          id: `g-sent-${Date.now()}`,
          sender: 'groot',
          text: `Fatto! Ho inoltrato la tua richiesta a Igor nel suo pannello Staff (Ticket #${created.ticketCode}). Troverai la risposta direttamente in "Il Mio Account → I Miei Messaggi".`,
        },
      ]);
    } finally {
      setIsSendingToIgor(false);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-[90]">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Apri chat live AI con Groot 3D"
          className="flex items-center gap-2 pr-4 pl-1.5 py-1.5 rounded-2xl bg-[#111114]/95 hover:bg-[#17171c] border border-emerald-500/45 text-white shadow-[0_12px_32px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-all cursor-pointer group"
        >
          <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-950/90 to-black border border-emerald-400/40 flex items-center justify-center overflow-hidden shrink-0">
            <GrootMascot3D size="sm" motionState="idle" />
          </span>
          <div className="text-left leading-tight">
            <span className="block text-xs font-heading font-black tracking-wide text-white">
              Groot 3D AI
            </span>
            <span className="block text-[10px] font-mono text-emerald-400">
              Chat Live &amp; Staff
            </span>
          </div>
        </button>
      ) : (
        <div
          role="dialog"
          aria-label="Groot — Assistente AI 171 Studio"
          className="w-[calc(100vw-2rem)] sm:w-[375px] h-[520px] max-h-[82vh] rounded-2xl bg-[#0D0D10]/95 border border-emerald-500/40 shadow-[0_24px_60px_rgba(0,0,0,0.9)] backdrop-blur-2xl flex flex-col overflow-hidden"
        >
          {/* Header with Live 3D Groot Stage & Reactive Motion State */}
          <div className="px-3.5 py-2.5 bg-gradient-to-r from-emerald-950/85 via-[#111114] to-amber-950/45 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-16 h-16 rounded-xl bg-black/60 border border-emerald-400/45 flex items-center justify-center overflow-hidden shrink-0 shadow-[0_0_20px_rgba(16,185,129,0.25)]">
                <GrootMascot3D size="sm" motionState={grootMotion} className="w-16 h-16" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-heading font-black text-sm text-white">Groot 3D</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[9px] font-mono font-bold text-emerald-300 uppercase">
                    {grootMotion === 'thinking'
                      ? 'Pensa...'
                      : grootMotion === 'talking'
                      ? 'Parla'
                      : grootMotion === 'escalate'
                      ? 'Per Igor'
                      : grootMotion === 'happy'
                      ? 'Inviato!'
                      : 'AI Live'}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-neutral-400 block">
                  171 Studio Mascot • Messina
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openEscalationWithLastContext()}
                title="Inoltra direttamente a Igor"
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 hover:text-black border border-amber-400/40 text-amber-300 text-[10px] font-mono font-bold transition-colors cursor-pointer"
              >
                Inoltra a Igor
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Chiudi chat Groot"
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat Body */}
          <div ref={listRef} className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-amber-500 text-black font-medium rounded-br-sm'
                      : 'bg-[#17171C] border border-white/10 text-neutral-200 rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>
                {m.sender === 'groot' && m.needsHumanHelp && (
                  <button
                    type="button"
                    onClick={() => openEscalationWithLastContext(m.suggestedReason)}
                    className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-heading font-black text-[11px] uppercase tracking-wide shadow-md shadow-amber-500/20 transition-colors cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Inoltra direttamente a Igor</span>
                  </button>
                )}
              </div>
            ))}

            {sentTicketCode && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 space-y-2">
                <div className="flex items-center gap-1.5 text-emerald-300 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Ticket #{sentTicketCode} inviato a Igor!</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onNavigate('il-mio-account');
                  }}
                  className="w-full px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-heading font-black text-[11px] uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Apri I Miei Messaggi</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Inline Escalation Form to Igor */}
            {showEscalateForm && (
              <form
                onSubmit={handleEscalateSubmit}
                className="p-3 rounded-xl bg-[#141419] border border-amber-500/40 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase text-amber-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Inoltra a Igor (171 Studio)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowEscalateForm(false)}
                    className="text-[10px] font-mono text-neutral-400 hover:text-white cursor-pointer"
                  >
                    Annulla
                  </button>
                </div>

                {currentUser ? (
                  <div className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-[10px] font-mono text-neutral-300">
                    Account: <strong className="text-white">{currentUser.name}</strong> ({currentUser.email})
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      openAuthModal('Accedi o registrati per inoltrare il messaggio a Igor con il tuo account.')
                    }
                    className="w-full px-3 py-2 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[11px] font-mono font-bold text-center cursor-pointer hover:bg-amber-500/30"
                  >
                    Accedi / Registrati per inviare con il tuo Account →
                  </button>
                )}

                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 mb-1">
                    Motivazione
                  </label>
                  <select
                    value={escalateReason}
                    onChange={(e) => setEscalateReason(e.target.value as SupportReason)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/70 border border-white/15 text-xs text-white"
                  >
                    {SUPPORT_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 mb-1">
                    Oggetto breve
                  </label>
                  <input
                    type="text"
                    value={escalateSubject}
                    onChange={(e) => setEscalateSubject(e.target.value)}
                    placeholder="Es. Info sessione / stems..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/70 border border-white/15 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 mb-1">
                    Messaggio per Igor
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={escalateMessage}
                    onChange={(e) => setEscalateMessage(e.target.value)}
                    placeholder="Descrivi cosa ti serve: Igor riceverà anche la chat con Groot..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/70 border border-white/15 text-xs text-white resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSendingToIgor}
                  className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-black font-heading font-black text-xs uppercase tracking-wider cursor-pointer transition-colors"
                >
                  {isSendingToIgor ? 'Invio a Igor...' : 'Invia ora a Igor'}
                </button>
              </form>
            )}
          </div>

          {/* Quick Reply Chips */}
          {!showEscalateForm && quickReplies.length > 0 && (
            <div className="px-3 py-1.5 border-t border-white/5 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {quickReplies.map((qr) => (
                <button
                  key={qr}
                  type="button"
                  onClick={() => sendToGroot(qr)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-white/5 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/40 text-[10px] font-mono text-neutral-300 hover:text-emerald-200 transition-colors cursor-pointer"
                >
                  {qr}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendToGroot(input);
            }}
            className="p-2.5 border-t border-white/10 bg-black/60 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Chiedi a Groot..."
              aria-label="Scrivi una domanda a Groot"
              className="flex-1 px-3 py-2 rounded-xl bg-[#16161B] border border-white/10 text-xs text-white placeholder:text-neutral-500 focus:border-emerald-400/60 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Invia messaggio a Groot"
              className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
