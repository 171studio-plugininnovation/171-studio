import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  Bot,
  Plus,
  CheckCircle2,
  Clock,
  User,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import type { SupportReason, SupportThread } from '../types/cms';

const SUPPORT_REASONS: SupportReason[] = [
  'Richiesta Informazioni',
  'Preventivo & Sessione',
  'Supporto Tecnico & Stems',
  'Plugin DSP & Ordini',
  'Altro',
];

const STATUS_STYLE: Record<SupportThread['status'], { label: string; cls: string }> = {
  aperto: { label: 'Aperto', cls: 'bg-[#FF4D00]/15 text-[#FF4D00] border-[#FF4D00]/40' },
  in_lavorazione: { label: 'In Lavorazione', cls: 'bg-[#E52521]/15 text-[#EDEDEB] border-[#E52521]/50' },
  risposto: { label: 'Risposto dallo Staff', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' },
  chiuso: { label: 'Chiuso', cls: 'bg-[#0A0A0A] text-[#888885] border-white/[0.12]' },
};

/* ============================================================================
 * 1. CLIENT VIEW: "I Miei Messaggi" (ClientAccountPage)
 * ========================================================================== */
export const ClientMessagesSection: React.FC = () => {
  const {
    currentUser,
    supportThreads,
    createSupportThread,
    replyToSupportThread,
    markSupportThreadRead,
  } = useStudio();

  const myThreads = React.useMemo(() => {
    if (!currentUser?.email) return [];
    const e = currentUser.email.toLowerCase();
    return supportThreads.filter((t) => t.userEmail.toLowerCase() === e);
  }, [supportThreads, currentUser?.email]);

  const [selectedId, setSelectedId] = useState<string | null>(myThreads[0]?.id || null);
  const [showNewForm, setShowNewForm] = useState(myThreads.length === 0);
  const [reason, setReason] = useState<SupportReason>('Richiesta Informazioni');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const selectedThread = myThreads.find((t) => t.id === selectedId) || myThreads[0] || null;

  React.useEffect(() => {
    if (selectedThread && selectedThread.unreadByClient) {
      markSupportThreadRead(selectedThread.id, 'client');
    }
  }, [selectedThread?.id, selectedThread?.unreadByClient]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setIsSending(true);
    try {
      const created = await createSupportThread({
        reason,
        subject: subject.trim() || reason,
        message: message.trim(),
        escalatedFromGroot: false,
      });
      setSelectedId(created.id);
      setShowNewForm(false);
      setSubject('');
      setMessage('');
    } finally {
      setIsSending(false);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !replyText.trim()) return;
    setIsSending(true);
    try {
      await replyToSupportThread(selectedThread.id, replyText.trim(), 'client');
      setReplyText('');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-sm bg-[#141414] border border-white/[0.12]">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF4D00] block">
            CHAT DIRETTA CON IGOR &amp; 171 STUDIO STAFF
          </span>
          <h2 className="text-xl sm:text-2xl font-heading font-black text-[#EDEDEB] mt-0.5">
            I Miei Messaggi &amp; Richieste Informazioni
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="px-4 py-2.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-heading font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{showNewForm ? 'Chiudi Modulo' : 'Nuova Richiesta allo Staff'}</span>
        </button>
      </div>

      {showNewForm && (
        <form
          onSubmit={handleCreate}
          className="p-5 sm:p-6 rounded-sm bg-[#141414] border border-[#FF4D00]/40 space-y-4"
        >
          <h3 className="text-sm font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#FF4D00]" />
            <span>Invia una nuova richiesta informazioni a Igor &amp; 171 Studio</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-[#888885] mb-1">
                Motivazione
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as SupportReason)}
                className="w-full px-3 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB]"
              >
                {SUPPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-mono text-[#888885] mb-1">
                Oggetto
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Es. Info sessione / mix & master / stems"
                className="w-full px-3 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#888885] mb-1">
              Messaggio per lo Staff
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Scrivi qui la tua richiesta: riceverai la risposta direttamente in questa chat."
              className="w-full px-3 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB]"
            />
          </div>

          <button
            type="submit"
            disabled={isSending}
            className="px-6 py-3 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] disabled:opacity-60 text-black font-heading font-black text-xs uppercase tracking-wider cursor-pointer transition-colors"
          >
            {isSending ? 'Invio in corso...' : 'Invia Messaggio allo Staff'}
          </button>
        </form>
      )}

      {myThreads.length === 0 ? (
        <div className="p-10 rounded-sm bg-[#141414] border border-white/[0.12] text-center space-y-2">
          <MessageSquare className="w-8 h-8 text-[#888885] mx-auto" />
          <p className="text-sm text-[#EDEDEB] font-medium">
            Non hai ancora inviato messaggi allo Staff.
          </p>
          <p className="text-xs text-[#888885]">
            Usa il pulsante &ldquo;Nuova Richiesta allo Staff&rdquo; qui sopra oppure chiedi a Groot AI in basso a sinistra!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Thread List */}
          <div className="lg:col-span-4 space-y-2.5">
            {myThreads.map((t) => {
              const st = STATUS_STYLE[t.status] || STATUS_STYLE.aperto;
              const isSelected = selectedThread?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(t.id);
                    markSupportThreadRead(t.id, 'client');
                  }}
                  className={`w-full text-left p-4 rounded-sm border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#FF4D00]/10 border-[#FF4D00]'
                      : 'bg-[#141414] border-white/[0.12] hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono text-[#FF4D00] font-bold">
                      #{t.ticketCode}
                    </span>
                    <span className={`px-2 py-0.5 rounded-sm border text-[9px] font-mono font-bold ${st.cls}`}>
                      {st.label}
                    </span>
                  </div>
                  <p className="text-xs font-heading font-bold text-[#EDEDEB] truncate">
                    {t.subject}
                  </p>
                  <div className="flex items-center justify-between gap-2 mt-1.5 text-[10px] font-mono text-[#888885]">
                    <span className="truncate">{t.reason}</span>
                    {t.unreadByClient && (
                      <span className="px-1.5 py-0.5 rounded-sm bg-emerald-500 text-black font-black text-[9px]">
                        NUOVA RISPOSTA
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Conversation */}
          {selectedThread && (
            <div className="lg:col-span-8 rounded-sm bg-[#0A0A0A] border border-white/[0.12] flex flex-col min-h-[420px] max-h-[580px] overflow-hidden">
              <div className="p-4 border-b border-white/[0.12] bg-[#141414] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-[#FF4D00] font-bold">
                      #{selectedThread.ticketCode}
                    </span>
                    {selectedThread.escalatedFromGroot && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-emerald-500/15 border border-emerald-400/40 text-[9px] font-mono text-emerald-300 font-bold">
                        <Bot className="w-3 h-3" /> Inoltrato da Groot AI
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-heading font-bold text-[#EDEDEB] mt-0.5">
                    {selectedThread.subject}
                  </h3>
                  <span className="text-[11px] font-mono text-[#888885]">
                    Motivazione: {selectedThread.reason}
                  </span>
                </div>
                <span className={`px-2.5 py-1 rounded-sm border text-[10px] font-mono font-bold ${STATUS_STYLE[selectedThread.status].cls}`}>
                  {STATUS_STYLE[selectedThread.status].label}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {selectedThread.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.senderRole === 'client' ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] font-mono text-[#888885] mb-1">
                      {m.senderName} • {new Date(m.createdAt).toLocaleString('it-IT')}
                    </span>
                    <div
                      className={`max-w-[82%] rounded-sm px-4 py-2.5 text-xs leading-relaxed ${
                        m.senderRole === 'client'
                          ? 'bg-[#FF4D00] text-black font-medium'
                          : 'bg-[#141414] border border-emerald-500/35 text-[#EDEDEB]'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleReply}
                className="p-3 border-t border-white/[0.12] bg-[#141414] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Scrivi una risposta allo Staff..."
                  className="flex-1 px-3.5 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB]"
                />
                <button
                  type="submit"
                  disabled={isSending}
                  className="px-4 py-2.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-heading font-black text-xs uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Invia</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. ADMIN VIEW: "Messaggi & Groot" (MasterDashboard for Igor / 171 Studio)
 * ========================================================================== */
export const AdminSupportInbox: React.FC = () => {
  const {
    supportThreads,
    replyToSupportThread,
    updateSupportThreadStatus,
    markSupportThreadRead,
  } = useStudio();

  const [filter, setFilter] = useState<'all' | 'unread' | 'groot' | 'closed'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(supportThreads[0]?.id || null);
  const [replyText, setReplyText] = useState('');
  const [showTranscript, setShowTranscript] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const filteredThreads = React.useMemo(() => {
    return supportThreads.filter((t) => {
      if (filter === 'unread') return t.unreadByStaff || t.status === 'aperto';
      if (filter === 'groot') return Boolean(t.escalatedFromGroot);
      if (filter === 'closed') return t.status === 'chiuso';
      return true;
    });
  }, [supportThreads, filter]);

  const selectedThread =
    filteredThreads.find((t) => t.id === selectedId) || filteredThreads[0] || null;

  React.useEffect(() => {
    if (selectedThread && selectedThread.unreadByStaff) {
      markSupportThreadRead(selectedThread.id, 'staff');
    }
  }, [selectedThread?.id, selectedThread?.unreadByStaff]);

  const handleStaffReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !replyText.trim()) return;
    setIsSending(true);
    try {
      await replyToSupportThread(selectedThread.id, replyText.trim(), 'staff');
      setReplyText('');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-sm bg-[#141414] border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            INBOX STAFF 171 STUDIO • MESSAGGI CLIENTI &amp; ESCALATION GROOT AI
          </span>
          <h2 className="text-xl font-heading font-black text-[#EDEDEB] mt-0.5">
            Messaggi Clienti &amp; Richieste Inoltrate da Groot
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `Tutti (${supportThreads.length})` },
            { id: 'unread', label: `Da Rispondere (${supportThreads.filter((t) => t.unreadByStaff || t.status === 'aperto').length})` },
            { id: 'groot', label: `Da Groot AI (${supportThreads.filter((t) => t.escalatedFromGroot).length})` },
            { id: 'closed', label: 'Chiusi' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id as any)}
              className={`px-3 py-1.5 rounded-sm text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                filter === f.id
                  ? 'bg-emerald-500 text-black border-emerald-400'
                  : 'bg-[#0A0A0A] text-[#B5B5B0] border-white/[0.12] hover:border-white/30'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filteredThreads.length === 0 ? (
        <div className="p-10 rounded-sm bg-[#141414] border border-white/[0.12] text-center space-y-2">
          <MessageSquare className="w-8 h-8 text-[#888885] mx-auto" />
          <p className="text-sm text-[#B5B5B0]">Nessun messaggio in questa vista.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Inbox List */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
            {filteredThreads.map((t) => {
              const st = STATUS_STYLE[t.status] || STATUS_STYLE.aperto;
              const isSelected = selectedThread?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(t.id);
                    markSupportThreadRead(t.id, 'staff');
                  }}
                  className={`w-full text-left p-4 rounded-sm border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-400/60'
                      : 'bg-[#141414] border-white/[0.12] hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono text-[#FF4D00] font-bold">
                      #{t.ticketCode}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {t.escalatedFromGroot && (
                        <span className="px-1.5 py-0.5 rounded-sm bg-emerald-500/20 border border-emerald-400/40 text-[9px] font-mono font-bold text-emerald-300">
                          GROOT → IGOR
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-sm border text-[9px] font-mono font-bold ${st.cls}`}>
                        {st.label}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs font-heading font-bold text-[#EDEDEB] truncate">
                    {t.subject}
                  </p>
                  <p className="text-[11px] font-mono text-[#B5B5B0] mt-1 truncate">
                    Account: <strong className="text-[#EDEDEB]">{t.userName}</strong> ({t.userEmail})
                  </p>
                  <div className="flex items-center justify-between gap-2 mt-1.5 text-[10px] font-mono text-[#888885]">
                    <span>Motivazione: {t.reason}</span>
                    {t.unreadByStaff && (
                      <span className="px-1.5 py-0.5 rounded-sm bg-[#FF4D00] text-black font-black text-[9px]">
                        NUOVO
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Admin Reply Thread */}
          {selectedThread && (
            <div className="lg:col-span-7 rounded-sm bg-[#0A0A0A] border border-white/[0.12] flex flex-col min-h-[480px] max-h-[620px] overflow-hidden">
              {/* Account & Motivation Banner */}
              <div className="p-4 border-b border-white/[0.12] bg-[#141414] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-[#FF4D00] font-bold">
                      #{selectedThread.ticketCode}
                    </span>
                    {selectedThread.escalatedFromGroot && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-mono text-emerald-300 font-bold">
                        <Sparkles className="w-3 h-3" /> Inoltrato da Groot AI
                      </span>
                    )}
                  </div>

                  <select
                    value={selectedThread.status}
                    onChange={(e) =>
                      updateSupportThreadStatus(selectedThread.id, e.target.value as SupportThread['status'])
                    }
                    className="px-2.5 py-1 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[11px] font-mono text-[#EDEDEB]"
                  >
                    <option value="aperto">Stato: Aperto</option>
                    <option value="in_lavorazione">Stato: In Lavorazione</option>
                    <option value="risposto">Stato: Risposto</option>
                    <option value="chiuso">Stato: Chiuso</option>
                  </select>
                </div>

                <div className="p-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[11px] font-mono space-y-1">
                  <div className="flex items-center gap-1.5 text-[#EDEDEB]">
                    <User className="w-3.5 h-3.5 text-[#FF4D00]" />
                    <span>
                      Account: <strong className="text-[#EDEDEB]">{selectedThread.userName}</strong> •{' '}
                      <span className="text-[#FF4D00]">{selectedThread.userEmail}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#B5B5B0]">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      Motivazione: <strong className="text-emerald-300">{selectedThread.reason}</strong> • Oggetto:{' '}
                      <strong className="text-[#EDEDEB]">{selectedThread.subject}</strong>
                    </span>
                  </div>
                </div>

                {selectedThread.grootTranscript && (
                  <div className="rounded-sm bg-[#0A0A0A] border border-emerald-500/30 p-2.5">
                    <button
                      type="button"
                      onClick={() => setShowTranscript((v) => !v)}
                      className="w-full flex items-center justify-between text-[10px] font-mono font-bold text-emerald-300 cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        <Bot className="w-3.5 h-3.5" />
                        Trascrizione chat precedente con Groot AI
                      </span>
                      {showTranscript ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {showTranscript && (
                      <pre className="mt-2 text-[10px] font-mono text-[#B5B5B0] whitespace-pre-wrap leading-relaxed max-h-32 overflow-y-auto border-t border-emerald-500/20 pt-2">
                        {selectedThread.grootTranscript}
                      </pre>
                    )}
                  </div>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {selectedThread.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.senderRole === 'staff' ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] font-mono text-[#888885] mb-1">
                      {m.senderName} • {new Date(m.createdAt).toLocaleString('it-IT')}
                    </span>
                    <div
                      className={`max-w-[82%] rounded-sm px-4 py-2.5 text-xs leading-relaxed ${
                        m.senderRole === 'staff'
                          ? 'bg-emerald-500 text-black font-medium'
                          : 'bg-[#141414] border border-[#FF4D00]/40 text-[#EDEDEB]'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Admin Reply Input */}
              <form
                onSubmit={handleStaffReply}
                className="p-3 border-t border-white/[0.12] bg-[#141414] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Rispondi a ${selectedThread.userName}...`}
                  className="flex-1 px-3.5 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB]"
                />
                <button
                  type="submit"
                  disabled={isSending}
                  className="px-4 py-2.5 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-black font-heading font-black text-xs uppercase flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Rispondi al Cliente</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
