import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowLeft, Calendar as CalendarIcon, Clock, User, Mail, Phone, Mic2, 
  CheckCircle2, Sparkles, Info, ShieldCheck, DollarSign, Send, RotateCcw,
  Lock, LogIn, ChevronRight, Check, CreditCard, ExternalLink, Copy, Sliders, Sun, Moon, Zap, Tag, Gift, Percent, X, Download,
  Volume2, VolumeX
} from 'lucide-react';
import { PageId } from '../types';
import { 
  SERVICE_OPTIONS, ServiceType, getDynamicServiceOptions, calculateEstimatedPrice, formatDurationLabel, calculateEndTime,
  STUDIO_MICROPHONE_OPTIONS, getMicrophoneFee, DEFAULT_OPTIONAL_MIC_FEE, calculateVatBreakdown
} from '../utils/pricing';
import { useStudio, isDisposableOrSpamEmail } from '../context/StudioContext';
import { BookingRecord, STUDIO_PAYPAL_EMAIL, VoucherItem } from '../types/cms';
import { BookingCalendar } from './BookingCalendar';
import { isRangeOverlapping, getBookingInterval } from '../utils/calendarSlots';
import { HardwareTiltCard } from './HardwareTiltCard';
import { StudioInput, StudioButton } from './ui';
import { playMicrophoneAcousticPreview, stopCurrentMicPreview } from '../utils/micAudioMatcher';
import { getPayPalPaymentUrl } from '../utils/emailService';
import { toast } from 'sonner';

interface BookingSessionPageProps {
  onNavigate: (page: PageId) => void;
}

export const BookingSessionPage: React.FC<BookingSessionPageProps> = ({ onNavigate }) => {
  const {
    currentUser,
    openAuthModal,
    createBooking,
    bookings,
    siteContent,
    lastSentEmail,
    isGmailConnected,
    sendReceiptEmailViaGmail,
    validateAndCalculateDiscount,
    openGmailWebCompose,
    openMailtoCompose,
    openClientContactStudioGmail,
    downloadBookingCalendarIcs,
    openGoogleCalendarWeb,
  } = useStudio();

  const todayStr = useMemo(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [selectedService, setSelectedService] = useState<ServiceType>('recording_hourly');
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState<'Tutti' | 'Pacchetti Messina' | 'Recording' | 'Mix & Master' | 'Pacchetti Brano' | 'Produzione'>('Tutti');
  const [hours, setHours] = useState<number>(2); // Default 2h (supports 1, 1.5, 2, 2.5, 3, etc.)
  const [preferredFascia, setPreferredFascia] = useState<'tutti' | 'pomeriggio' | 'sera'>('tutti');
  const [dataPreferita, setDataPreferita] = useState(todayStr);
  const [oraPreferita, setOraPreferita] = useState('15:00');
  const [note, setNote] = useState('');
  const [selectedMic, setSelectedMic] = useState<string>('rode-nt1a');
  const [playingMicId, setPlayingMicId] = useState<string | null>(null);

  // Stop mic audition audio preview on page unmount
  useEffect(() => {
    return () => {
      stopCurrentMicPreview();
    };
  }, []);

  const handleToggleMicPreview = (e: React.MouseEvent, micId: string) => {
    e.stopPropagation();
    if (playingMicId === micId) {
      stopCurrentMicPreview();
      setPlayingMicId(null);
    } else {
      setPlayingMicId(micId);
      playMicrophoneAcousticPreview(micId, () => {
        setPlayingMicId((curr) => (curr === micId ? null : curr));
      });
    }
  };
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState<BookingRecord | null>(null);
  const [copiedPayment, setCopiedPayment] = useState(false);
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Voucher & 5% Registration Discount state
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucherCode, setAppliedVoucherCode] = useState<string>('');
  const [voucherMessage, setVoucherMessage] = useState<{ text: string; isError: boolean } | null>(null);

  // Pre-fill user data when logged in & auto-suggest registration 5% code if available
  useEffect(() => {
    if (currentUser) {
      setNome(currentUser.name);
      setEmail(currentUser.email);
      const regCode = currentUser.welcomeDiscountCode || siteContent.registrationDiscountCode || 'BENVENUTO5';
      if (
        !appliedVoucherCode &&
        !currentUser.welcomeDiscountUsed &&
        siteContent.registrationDiscountEnabled !== false
      ) {
        setVoucherInput(regCode);
      }
    }
  }, [currentUser, appliedVoucherCode, siteContent.registrationDiscountCode, siteContent.registrationDiscountEnabled]);

  const dynamicServiceOptions = useMemo(() => getDynamicServiceOptions(siteContent), [siteContent]);
  const filteredServices = useMemo(() => {
    if (serviceCategoryFilter === 'Tutti') return dynamicServiceOptions;
    return dynamicServiceOptions.filter((s) => s.category === serviceCategoryFilter);
  }, [dynamicServiceOptions, serviceCategoryFilter]);
  const currentServiceObj = dynamicServiceOptions.find((s) => s.id === selectedService) || dynamicServiceOptions[0];
  const effectiveHours = currentServiceObj.allowsExtraHours ? hours : 2;
  const estimate = calculateEstimatedPrice(selectedService, effectiveHours, siteContent);

  const selectedMicFee = useMemo(() => {
    return getMicrophoneFee(selectedMic);
  }, [selectedMic]);

  const selectedMicObj = useMemo(() => {
    return STUDIO_MICROPHONE_OPTIONS.find((m) => m.id === selectedMic) || STUDIO_MICROPHONE_OPTIONS[0];
  }, [selectedMic]);

  const subtotalWithMic = useMemo(() => {
    return Number((estimate.total + selectedMicFee).toFixed(2));
  }, [estimate.total, selectedMicFee]);

  // Live discount calculation whenever service, hours, email, or appliedVoucherCode changes
  const discountCalculation = useMemo(() => {
    if (!appliedVoucherCode) {
      return {
        valid: false,
        discountAmount: 0,
        finalPrice: subtotalWithMic,
        message: '',
      };
    }
    return validateAndCalculateDiscount(
      appliedVoucherCode,
      selectedService,
      subtotalWithMic,
      email || currentUser?.email
    );
  }, [appliedVoucherCode, selectedService, subtotalWithMic, email, currentUser?.email, validateAndCalculateDiscount]);

  const netPriceAfterDiscount = discountCalculation.valid ? discountCalculation.finalPrice : subtotalWithMic;
  const vatBreakdown = useMemo(() => {
    return calculateVatBreakdown(netPriceAfterDiscount, {
      vatEnabled: siteContent.vatEnabled,
      vatRatePercent: siteContent.vatRatePercent,
      pricesIncludeVat: siteContent.pricesIncludeVat,
      fiscalRegime: siteContent.fiscalRegime,
    });
  }, [
    netPriceAfterDiscount,
    siteContent.vatEnabled,
    siteContent.vatRatePercent,
    siteContent.pricesIncludeVat,
    siteContent.fiscalRegime,
  ]);

  const finalPriceToPay = vatBreakdown.totalWithVat;

  const handleApplyVoucher = (codeToApply?: string) => {
    const targetCode = (codeToApply ?? voucherInput).trim().toUpperCase();
    if (!targetCode) {
      setVoucherMessage({ text: 'Inserisci un codice sconto o voucher.', isError: true });
      return;
    }
    const res = validateAndCalculateDiscount(
      targetCode,
      selectedService,
      subtotalWithMic,
      email || currentUser?.email
    );
    if (res.valid) {
      setVoucherInput(targetCode);
      setAppliedVoucherCode(targetCode);
      setVoucherMessage({ text: res.message || 'Codice sconto applicato!', isError: false });
      toast.success(res.message || `Voucher ${targetCode} applicato!`);
    } else {
      setAppliedVoucherCode('');
      setVoucherMessage({ text: res.message || 'Codice sconto non valido per questo servizio.', isError: true });
      toast.error(res.message || 'Codice sconto non valido per questo servizio.');
    }
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucherCode('');
    setVoucherMessage(null);
  };

  // Computed end time based on start time & selected hours
  const calculatedEndTime = useMemo(() => {
    if (!oraPreferita) return '';
    return calculateEndTime(oraPreferita, effectiveHours);
  }, [oraPreferita, effectiveHours]);

  // Formatted date string for summary
  const formattedSelectedDate = useMemo(() => {
    if (!dataPreferita) return 'Nessuna data';
    const [y, m, d] = dataPreferita.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [dataPreferita]);

  // Check if chosen time range is already booked or blocked by Master (dynamic adaptation check)
  const isSlotBookedOrBlocked = useMemo(() => {
    if (!dataPreferita || !oraPreferita || !calculatedEndTime) return false;

    // Check Master all-day block
    const blockedCommitments = siteContent.calendarSettings?.blockedCommitments || [];
    const allDayBlock = blockedCommitments.find(b => b.date === dataPreferita && b.allDay);
    if (allDayBlock) return true;

    // Check conflict with other bookings on this date
    const dateBookings = bookings.filter(b => b.date === dataPreferita && b.status !== 'annullata');
    const hasBookingConflict = dateBookings.some(b => {
      const { start: bStart, end: bEnd } = getBookingInterval(b);
      return isRangeOverlapping(oraPreferita, calculatedEndTime, bStart, bEnd);
    });
    if (hasBookingConflict) return true;

    // Check conflict with specific Master slot blocks
    const slotBlocks = blockedCommitments.filter(b => b.date === dataPreferita && !b.allDay);
    const hasBlockConflict = slotBlocks.some(b => {
      return (b.timeSlots || []).some(slotTime => {
        const blockEnd = calculateEndTime(slotTime, 1);
        return isRangeOverlapping(oraPreferita, calculatedEndTime, slotTime, blockEnd);
      });
    });

    return hasBlockConflict;
  }, [bookings, siteContent.calendarSettings?.blockedCommitments, dataPreferita, oraPreferita, calculatedEndTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!nome.trim() || !email.trim() || !telefono.trim() || !dataPreferita || !oraPreferita) {
      setFormError('Compila tutti i campi obbligatori contrassegnati con * (Nome, Email, Telefono) e seleziona data e orario.');
      return;
    }

    if (isDisposableOrSpamEmail(email.trim())) {
      setFormError('L\'indirizzo email inserito appartiene a un dominio temporaneo o non è valido. Per favore inserisci una tua email reale (es. Gmail, Outlook, iCloud) per garantire la ricezione della ricevuta e della conferma di sessione.');
      return;
    }

    if (isSlotBookedOrBlocked) {
      setFormError('L\'intervallo orario selezionato entra in conflitto con un\'altra sessione o impegno dello studio. Seleziona un orario differente nel calendario.');
      return;
    }

    setIsSubmitting(true);

    try {
      const created = await createBooking({
        userName: nome.trim(),
        userEmail: email.trim(),
        userPhone: telefono.trim(),
        serviceId: selectedService,
        serviceTitle: currentServiceObj.title,
        hours: effectiveHours,
        date: dataPreferita,
        time: oraPreferita,
        endTime: calculatedEndTime,
        estimatedPrice: finalPriceToPay,
        netPrice: vatBreakdown.netAmount,
        vatRatePercent: vatBreakdown.vatRatePercent,
        vatAmount: vatBreakdown.vatAmount,
        originalPrice: subtotalWithMic,
        discountCode: discountCalculation.valid ? appliedVoucherCode : undefined,
        discountAmount: discountCalculation.valid ? discountCalculation.discountAmount : undefined,
        selectedMic: selectedMicObj.name,
        selectedMicFee,
        notes: note.trim(),
      });

      setSubmittedBooking(created);
      setIsSubmitted(true);
      toast.success(`Prenotazione #${created.orderCode} inviata con successo!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      const e = err as Error;
      setFormError(e.message || 'Si è verificato un errore durante l\'invio della prenotazione.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyPaymentLink = (url: string) => {
    const effectiveUrl =
      url ||
      submittedBooking?.paypalPaymentUrl ||
      getPayPalPaymentUrl(
        submittedBooking?.estimatedPrice ?? finalPriceToPay,
        submittedBooking?.orderCode || '171-ORD-PREVIEW',
        siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL
      );

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(effectiveUrl).then(() => {
        toast.success('Link PayPal copiato negli appunti');
      }).catch(() => {
        try {
          const ta = document.createElement('textarea');
          ta.value = effectiveUrl;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        } catch {}
      });
    }
    setCopiedPayment(true);
    setTimeout(() => setCopiedPayment(false), 2500);
  };

  const resetForm = () => {
    setIsSubmitted(false);
    setSubmittedBooking(null);
    setTelefono('');
    setNote('');
  };

  // Quick duration presets
  const durationPresets = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5];

  return (
    <div className="relative z-10 w-full min-h-[calc(100vh-5rem)] flex flex-col justify-between pt-28 pb-16 px-4 sm:px-8 max-w-7xl mx-auto">
      
      {/* Top Header / Breadcrumbs */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-900/80 border border-neutral-800 text-neutral-300 hover:text-white hover:border-amber-500/40 text-xs font-mono uppercase tracking-wider transition-all duration-200 backdrop-blur-md group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
          aria-label="Torna alla Frontpage"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          <span>Torna alla Frontpage</span>
        </button>

        <span className="text-xs font-mono text-neutral-400">
          <span className="text-amber-400 font-bold">171 STUDIO</span> / Prenota Sessione
        </span>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col gap-8">
        
        {/* Title & Introduction */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[11px] font-mono tracking-widest uppercase mb-3">
            <CalendarIcon className="w-3.5 h-3.5 text-amber-400" />
            <span>{siteContent.bookingBadge || 'BOOKING SESSIONI • MESSINA'}</span>
          </span>
          
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-white tracking-tight mb-2">
            {siteContent.bookingTitle || 'Prenota la tua Sessione'}
          </h1>
          
          <p className="text-neutral-400 text-xs sm:text-sm font-light leading-relaxed">
            {siteContent.bookingSubtitle || 'Seleziona durata, fascia oraria e microfono per prenotare in studio.'}
          </p>
        </div>

        {/* Compact Studio Acoustic Bar */}
        <div className="px-4 py-3 rounded-2xl bg-neutral-950/75 border border-neutral-800/90 flex items-center gap-3 text-xs text-neutral-400 font-light">
          <Info className="w-4 h-4 text-amber-400 shrink-0" />
          <p>
            <strong className="text-neutral-200 font-medium">Feedback diretto in regia:</strong> ambiente acusticamente trattato senza vetro isolante per lavorare a stretto contatto con il fonico.
          </p>
        </div>

        {/* Success Confirmation View */}
        {isSubmitted ? (
          <div className="p-8 sm:p-12 rounded-3xl bg-neutral-950/90 border border-emerald-500/40 backdrop-blur-2xl shadow-2xl text-center max-w-3xl mx-auto flex flex-col items-center animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2">
              Prenotazione Registrata con Successo nel Sistema
            </span>

            <div className="my-2 px-4 py-1.5 rounded-xl bg-neutral-900 border border-amber-500/40 inline-flex items-center gap-2">
              <span className="text-xs font-mono uppercase text-neutral-400">Codice Ordine Ufficiale:</span>
              <strong className="text-base font-mono text-amber-400 font-bold tracking-wider">
                {submittedBooking?.orderCode || '171-ORD-SESSION'}
              </strong>
            </div>

            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white mb-2 mt-2">
              Grazie, {nome}!
            </h2>

            {/* Client Notification & Contact Card */}
            <div className="w-full my-4 p-5 rounded-2xl bg-gradient-to-r from-neutral-900 via-neutral-900/90 to-amber-950/20 border border-emerald-500/40 text-xs font-mono space-y-3 text-left shadow-lg">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-neutral-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <strong className="text-white text-xs uppercase tracking-wide">
                    Richiesta Inviata al Desk dello Studio (#{submittedBooking?.orderCode})
                  </strong>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border bg-emerald-950/80 text-emerald-300 border-emerald-500/50">
                  ✓ Presa in Carico da Igor Rozanov
                </span>
              </div>

              <p className="text-[11.5px] text-neutral-300 font-sans leading-relaxed">
                La tua prenotazione è stata ricevuta da Igor Rozanov. Riceverai la conferma formale e i dettagli all'indirizzo <strong className="text-amber-400 font-mono">{submittedBooking?.userEmail || email}</strong>. Se hai note aggiuntive o basi/stems da inviare in anticipo:
              </p>

              {submittedBooking && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openClientContactStudioGmail(submittedBooking.id)}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-extrabold text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                    title="Scrivi direttamente allo studio o invia il link alle tue basi / stems"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Invia Note / File allo Studio (Gmail)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openMailtoCompose(submittedBooking.id, 'receipt')}
                    className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-amber-400" />
                    <span>App Posta (Mailto)</span>
                  </button>
                </div>
              )}
            </div>

            {/* Calendar Integration (Universal 1-Click Web & .ICS Download specifically for the Client) */}
            {submittedBooking && (
              <div className="w-full mb-6 p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-left">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <CalendarIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-white text-xs font-mono uppercase block mb-0.5">
                      Promemoria Personale nel Tuo Calendario
                    </strong>
                    <p className="text-[11px] text-neutral-400 font-sans">
                      Aggiungi la sessione del <strong className="text-white">{dataPreferita}</strong> ({oraPreferita} - {calculatedEndTime}) al tuo calendario personale (Google Calendar o iPhone/Outlook):
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openGoogleCalendarWeb(submittedBooking.id, true)}
                    className="px-3 py-1.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-amber-300 hover:text-white border border-amber-500/40 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Aggiungi al tuo Google Calendar personale"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                    <span>Google Calendar (1 Click)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadBookingCalendarIcs(submittedBooking.id, true)}
                    className="px-3 py-1.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Scarica promemoria .ICS per Apple Calendar (iPhone/Mac) o Outlook"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Scarica .ICS (Apple/Outlook)</span>
                  </button>
                </div>
              </div>
            )}

            <p className="text-sm text-neutral-300 font-light mb-6 leading-relaxed">
              La tua sessione di{' '}
              <strong className="text-amber-400 font-semibold">{currentServiceObj.title}</strong>{' '}
              per il giorno <strong className="text-white capitalize">{formattedSelectedDate}</strong> dalle ore <strong className="text-white font-mono">{oraPreferita}</strong> alle <strong className="text-white font-mono">{calculatedEndTime}</strong> ({formatDurationLabel(effectiveHours)}) è stata registrata.
            </p>

            {/* Session Summary Card */}
            <div className="w-full p-5 rounded-2xl bg-neutral-900/80 border border-neutral-800 text-left text-xs font-mono space-y-2.5 mb-6">
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-400">Codice Ordine:</span>
                <span className="text-amber-400 font-bold">{submittedBooking?.orderCode}</span>
              </div>
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-400">Account / Recapiti:</span>
                <span className="text-neutral-200">{submittedBooking?.userEmail || email} ({telefono})</span>
              </div>
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-400">Data & Orario Sessione:</span>
                <span className="text-white font-semibold">
                  {dataPreferita} • {oraPreferita} ➔ {calculatedEndTime} ({formatDurationLabel(effectiveHours)})
                </span>
              </div>
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-400">Microfono Vocale Scelto:</span>
                <span className="text-amber-300 font-semibold">
                  {submittedBooking?.selectedMic || selectedMicObj.name} {selectedMicFee > 0 ? `(+${selectedMicFee} € fisso)` : '(Incluso a 0€)'}
                </span>
              </div>
              {submittedBooking?.discountCode && submittedBooking?.discountAmount ? (
                <div className="flex justify-between border-b border-neutral-800 pb-2">
                  <span className="text-neutral-400">Voucher Sconto Applicato:</span>
                  <span className="text-amber-300 font-bold">
                    {submittedBooking.discountCode} (-{submittedBooking.discountAmount} € su {submittedBooking.originalPrice} €)
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-400">Cifra Finale da Saldare:</span>
                <span className="text-emerald-400 font-extrabold text-sm">{submittedBooking?.estimatedPrice ?? finalPriceToPay} €</span>
              </div>
              {note && (
                <div className="pt-1">
                  <span className="text-neutral-400 block mb-1">Note progetto:</span>
                  <span className="text-neutral-300 italic">{note}</span>
                </div>
              )}
            </div>

            {/* PAYPAL PAYMENT SECTION */}
            <div className="w-full p-6 rounded-3xl bg-neutral-900/90 border border-amber-500/50 text-left mb-8 shadow-xl">
              <div className="flex items-center justify-between mb-3 border-b border-neutral-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-base text-white">
                      Saldo Anticipato con PayPal
                    </h3>
                    <p className="text-[11px] font-mono text-neutral-400">
                      Possibilità di pagare la cifra stabilita prima di arrivare in studio
                    </p>
                  </div>
                </div>

                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  {submittedBooking?.estimatedPrice ?? finalPriceToPay} €
                </span>
              </div>

              <p className="text-xs text-neutral-300 leading-relaxed font-light mb-4">
                Come da indicazioni di 171 Studio, puoi procedere comodamente al saldo della cifra stabilita (<strong className="text-emerald-400 font-semibold">{submittedBooking?.estimatedPrice ?? finalPriceToPay} €</strong>) direttamente online tramite PayPal sul conto dello studio:
              </p>

              <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono">
                <div>
                  <span className="text-neutral-500 block text-[10px] uppercase">Conto PayPal Destinatario:</span>
                  <span className="text-white font-bold text-sm">{siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL}</span>
                </div>
                <div className="text-neutral-400 text-[11px]">
                  Causale: <span className="text-amber-300 font-bold">{submittedBooking?.orderCode}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={
                    submittedBooking?.paypalPaymentUrl ||
                    getPayPalPaymentUrl(
                      submittedBooking?.estimatedPrice ?? finalPriceToPay,
                      submittedBooking?.orderCode || '171-SESSION',
                      siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL
                    )
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-extrabold text-xs uppercase tracking-wider font-mono flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20 hover:scale-[1.01]"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Paga {submittedBooking?.estimatedPrice ?? finalPriceToPay} € con PayPal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => handleCopyPaymentLink(submittedBooking?.paypalPaymentUrl || '')}
                  className="px-4 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-mono flex items-center gap-1.5 transition-all border border-neutral-700 cursor-pointer"
                >
                  {copiedPayment ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Link Copiato!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-neutral-400" />
                      <span>Copia Link Pagamento</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] text-neutral-400 font-mono mt-3 pt-3 border-t border-neutral-800/80">
                • <em>Preferisci saldare di persona?</em> Nessun problema: puoi pagare comodamente all'arrivo in studio (contanti, POS o bonifico istantaneo).
              </p>
            </div>

            {/* Toggle Email Preview */}
            <div className="w-full text-left mb-8">
              <button
                type="button"
                onClick={() => setShowEmailPreview(!showEmailPreview)}
                className="text-xs font-mono text-neutral-400 hover:text-amber-400 flex items-center gap-1 transition-colors select-none cursor-pointer"
              >
                <span>{showEmailPreview ? 'Nascondi' : 'Mostra'} copia del testo dell'email inviata alla tua casella</span>
              </button>

              {showEmailPreview && (
                <div className="mt-3 p-4 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-300 text-xs font-mono whitespace-pre-wrap leading-relaxed animate-in fade-in duration-200">
                  <div className="text-amber-400 font-bold mb-2 pb-2 border-b border-neutral-800">
                    Oggetto: [171 STUDIO] Richiesta Ricevuta - Codice Ordine #{submittedBooking?.orderCode}
                  </div>
                  {`Gentile ${nome},\n\nGrazie della tua prenotazione! Il nostro staff sta verificando la disponibilità dello studio per la sessione richiesta.\n\nCODICE ORDINE: #${submittedBooking?.orderCode}\nSERVIZIO: ${currentServiceObj.title}\nDATA: ${dataPreferita}\nORARIO: dalle ${oraPreferita} alle ${calculatedEndTime} (${formatDurationLabel(effectiveHours)})\nIMPORTO STIMATO: ${submittedBooking?.estimatedPrice || estimate.total} €\n\nUna volta che il Master confermerà la disponibilità dello studio dal pannello di controllo, riceverai un'ulteriore email ufficiale con la conferma definitiva dell'ordine, la firma di Igor Rozanov e il link per il saldo anticipato prima dell'arrivo in studio con PayPal.\n\nA presto in studio!\n171 Studio Staff — Messina, Sicilia\nMittente Ufficiale: 171studiomessina@gmail.com`}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs font-semibold uppercase tracking-wider text-neutral-200 flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Nuova Prenotazione</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('il-mio-account')}
                className="px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 cursor-pointer"
              >
                Vai a Il Mio Account (Gestisci / Cancella entro 24h)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-6 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                Torna alla Frontpage
              </button>
            </div>
          </div>
        ) : (
          /* The Interactive Booking Flow */
          <form 
            onSubmit={handleSubmit}
            className="flex flex-col gap-10"
          >
            
            {/* STEP 1: Service Selection & Interactive Duration Bar */}
            <div className="p-6 sm:p-8 rounded-3xl bg-neutral-950/80 border border-neutral-800 backdrop-blur-xl shadow-xl flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-neutral-900 pb-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/40 font-mono text-xs font-bold flex items-center justify-center">
                    1
                  </span>
                  <div>
                    <h2 className="text-lg sm:text-xl font-heading font-bold text-white">
                      Seleziona il Servizio & Imposta la Durata
                    </h2>
                    <p className="text-xs text-neutral-400">
                      Scegli tra registrazione vocale, mix, master o produzione completa.
                    </p>
                  </div>
                </div>

                <span className="text-xs font-mono text-amber-400 font-semibold hidden sm:inline-block">
                  Tariffa: {currentServiceObj.priceNote}
                </span>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                {(['Tutti', 'Pacchetti Messina', 'Recording', 'Mix & Master', 'Pacchetti Brano', 'Produzione'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setServiceCategoryFilter(cat)}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                      serviceCategoryFilter === cat
                        ? 'bg-amber-400 text-black font-semibold shadow-md shadow-amber-500/20'
                        : 'bg-neutral-800/80 text-neutral-400 hover:text-white hover:bg-neutral-800'
                    }`}
                  >
                    {cat === 'Pacchetti Messina' ? '⭐ Pacchetti Messina' : cat}
                  </button>
                ))}
              </div>

              {/* Two Sections: Servizi in Studio & Servizi Online */}
              <div className="space-y-6">
                {(
                  [
                    {
                      mode: 'in_studio' as const,
                      title: 'Servizi in Studio — Messina',
                      badge: 'Include 1h+ di REC • Presenza Fonico',
                      items: filteredServices.filter((s) => s.deliveryMode === 'in_studio'),
                    },
                    {
                      mode: 'online' as const,
                      title: 'Servizi Online — A Distanza',
                      badge: 'Invio Stems / Remoto (No REC)',
                      items: filteredServices.filter((s) => s.deliveryMode === 'online'),
                    },
                  ] as const
                )
                  .filter((sec) => sec.items.length > 0)
                  .map((sec) => (
                    <div key={sec.mode} className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-neutral-800/80">
                        <h3 className="text-xs font-mono uppercase tracking-widest text-white font-bold">
                          {sec.title}
                        </h3>
                        <span
                          className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${
                            sec.mode === 'in_studio'
                              ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                              : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                          }`}
                        >
                          {sec.badge}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {sec.items.map((srv) => {
                          const isSelected = selectedService === srv.id;
                          return (
                            <HardwareTiltCard
                              key={srv.id}
                              maxTilt={5}
                              glareColor="gold"
                              showCornerRivets={true}
                              isSelected={isSelected}
                              onClick={() => {
                                setSelectedService(srv.id);
                                if (srv.includesHours && hours < srv.includesHours) {
                                  setHours(srv.includesHours);
                                }
                              }}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setSelectedService(srv.id);
                                  if (srv.includesHours && hours < srv.includesHours) {
                                    setHours(srv.includesHours);
                                  }
                                }
                              }}
                              className={`text-left p-4 rounded-2xl transition-all text-xs flex flex-col justify-between cursor-pointer overflow-hidden ${
                                isSelected
                                  ? 'bg-gradient-to-b from-amber-500/20 to-amber-600/5'
                                  : 'bg-neutral-900/70 hover:bg-neutral-900'
                              }`}
                              aria-label={`Seleziona ${srv.title}`}
                            >
                              <div className="mb-2">
                                <div className="flex items-start justify-between gap-1 mb-1.5">
                                  <span className="font-semibold text-white text-sm">{srv.title}</span>
                                  {isSelected && (
                                    <span className="w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center shrink-0 shadow-sm shadow-amber-400">
                                      <Check className="w-3 h-3 stroke-[3]" />
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] font-mono text-amber-400 font-bold block mb-1">
                                  {srv.priceNote}
                                </span>
                                <p className="text-[11px] text-neutral-400 leading-relaxed font-light">
                                  {srv.description}
                                </p>
                              </div>
                            </HardwareTiltCard>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </div>

              {/* INTERACTIVE DURATION SELECTION BAR (Ore & Minuti) */}
              {currentServiceObj.allowsExtraHours && (
                <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-neutral-900/90 to-neutral-950/90 border border-amber-500/30 flex flex-col gap-4 shadow-xl">
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800/80 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                        <Sliders className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-mono uppercase tracking-wider text-white font-bold block">
                          Barra a Selezione Ore & Minuti
                        </span>
                        <span className="text-[11px] text-neutral-400 font-light">
                          Tariffa oraria {siteContent.hourlyRecordingPrice ?? 20}€/h (minimo 1 ora, regolabile a scatti di 30 minuti)
                        </span>
                      </div>
                    </div>

                    {/* Selected duration badge */}
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-xs self-start sm:self-auto">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>Durata: <strong className="text-white font-bold">{formatDurationLabel(hours)}</strong> ({Math.round(hours * 60)} min)</span>
                      <span className="text-amber-400 font-bold">• {estimate.total} €</span>
                    </div>
                  </div>

                  {/* Range Slider for Duration */}
                  <div className="space-y-2 py-1">
                    <div className="flex justify-between text-[11px] font-mono text-neutral-400">
                      <span>1 ora (minimo)</span>
                      <span className="text-amber-400 font-semibold">{formatDurationLabel(hours)}</span>
                      <span>5 ore (massimo)</span>
                    </div>
                    
                    <input
                      type="range"
                      min={1}
                      max={5}
                      step={0.5}
                      value={hours}
                      onChange={(e) => setHours(parseFloat(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer h-2.5 bg-neutral-800 rounded-lg"
                      aria-label="Regola durata sessione"
                    />
                  </div>

                  {/* Quick Preset Chips for Hours & Minutes */}
                  <div>
                    <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-2">
                      Scelta Rapida Ore & Minuti:
                    </span>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                      {durationPresets.map((dur) => {
                        const isCurrent = hours === dur;
                        return (
                          <button
                            key={dur}
                            type="button"
                            onClick={() => setHours(dur)}
                            className={`py-2 px-1 rounded-xl text-center font-mono text-xs transition-all border cursor-pointer ${
                              isCurrent
                                ? 'bg-amber-500 text-black font-extrabold border-amber-400 shadow-md shadow-amber-500/30'
                                : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700'
                            }`}
                          >
                            {formatDurationLabel(dur)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* STEP 2: Fascia Oraria Preferita & Dynamic Calendar */}
            <div className="p-6 sm:p-8 rounded-3xl bg-neutral-950/80 border border-amber-500/30 backdrop-blur-xl shadow-2xl flex flex-col gap-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-900 pb-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-amber-500 text-black font-mono text-xs font-extrabold flex items-center justify-center">
                    2
                  </span>
                  <div>
                    <h2 className="text-lg sm:text-xl font-heading font-bold text-white flex items-center gap-2">
                      <span>Fascia Oraria Preferita & Calendario Studio</span>
                    </h2>
                    <p className="text-xs text-neutral-400">
                      Scegli la fascia oraria che preferisci tra le 15:00 e le 20:00: gli orari si ricalcoleranno all'istante.
                    </p>
                  </div>
                </div>

                {dataPreferita && oraPreferita && (
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 block">
                      SELEZIONE ATTUALE
                    </span>
                    <span className="text-xs font-mono text-amber-400 font-bold capitalize">
                      {dataPreferita} • {oraPreferita} ➔ {calculatedEndTime} ({formatDurationLabel(effectiveHours)})
                    </span>
                  </div>
                )}
              </div>

              {/* FASCIA ORARIA PREFERITA SELECTOR CARDS */}
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-neutral-300 font-semibold block mb-2.5">
                  1. Scegli la tua Fascia Oraria Preferita:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  
                  {/* Pomeriggio */}
                  <button
                    type="button"
                    onClick={() => setPreferredFascia('pomeriggio')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      preferredFascia === 'pomeriggio'
                        ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/5 border-amber-400 text-white shadow-lg shadow-amber-500/10 ring-1 ring-amber-400'
                        : 'bg-neutral-900/70 border-neutral-800 text-neutral-300 hover:bg-neutral-800/80 hover:border-neutral-700'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      preferredFascia === 'pomeriggio' ? 'bg-amber-500 text-black font-bold' : 'bg-neutral-800 text-amber-400'
                    }`}>
                      <Sun className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-sm text-white">Pomeriggio</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          15:00 - 18:00
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                        Ideale per registrazione vocale, strofe, cori e sessioni di ascolto.
                      </p>
                    </div>
                  </button>

                  {/* Sera */}
                  <button
                    type="button"
                    onClick={() => setPreferredFascia('sera')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      preferredFascia === 'sera'
                        ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/5 border-amber-400 text-white shadow-lg shadow-amber-500/10 ring-1 ring-amber-400'
                        : 'bg-neutral-900/70 border-neutral-800 text-neutral-300 hover:bg-neutral-800/80 hover:border-neutral-700'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      preferredFascia === 'sera' ? 'bg-amber-500 text-black font-bold' : 'bg-neutral-800 text-amber-400'
                    }`}>
                      <Moon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-sm text-white">Sera</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          18:00 - 20:00
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                        Ideale per Mix & Master, finalizzazione e rifinitura serale.
                      </p>
                    </div>
                  </button>

                  {/* Qualsiasi */}
                  <button
                    type="button"
                    onClick={() => setPreferredFascia('tutti')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      preferredFascia === 'tutti'
                        ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/5 border-amber-400 text-white shadow-lg shadow-amber-500/10 ring-1 ring-amber-400'
                        : 'bg-neutral-900/70 border-neutral-800 text-neutral-300 hover:bg-neutral-800/80 hover:border-neutral-700'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      preferredFascia === 'tutti' ? 'bg-amber-500 text-black font-bold' : 'bg-neutral-800 text-amber-400'
                    }`}>
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-sm text-white">Tutte le Fasce</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          15:00 - 20:00
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                        Massima flessibilità oraria e panoramica completa degli slot liberi.
                      </p>
                    </div>
                  </button>

                </div>
              </div>

              {/* Dynamic Calendar with automatic slot adjustment */}
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-neutral-300 font-semibold block mb-2.5">
                  2. Scegli Data & Orario Esatto di Inizio:
                </span>
                
                <BookingCalendar
                  selectedDate={dataPreferita}
                  onSelectDate={(newDate) => {
                    setDataPreferita(newDate);
                    setFormError('');
                  }}
                  selectedTime={oraPreferita}
                  onSelectTime={(newTime) => {
                    setOraPreferita(newTime);
                    setFormError('');
                  }}
                  estimatedHours={effectiveHours}
                  preferredFascia={preferredFascia}
                  onSelectFascia={(f) => setPreferredFascia(f)}
                />
              </div>

            </div>

            {/* STEP 3: Artist Details, Form Errors & Submission */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left: Artist Information Fields */}
              <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-neutral-950/80 border border-neutral-800 backdrop-blur-xl shadow-xl flex flex-col gap-6">
                
                <div className="flex items-center justify-between border-b border-neutral-900 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/40 font-mono text-xs font-bold flex items-center justify-center">
                      3
                    </span>
                    <div>
                      <h2 className="text-lg font-heading font-bold text-white">
                        Dati dell'Artista & Note Progetto
                      </h2>
                      <p className="text-xs text-neutral-400">
                        Inserisci i recapiti per la conferma ufficiale e il recall del progetto.
                      </p>
                    </div>
                  </div>

                  {currentUser ? (
                    <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Account: {currentUser.name}
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono text-amber-400 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      Accesso Diretto
                    </span>
                  )}
                </div>

                {formError && (
                  <div className="p-3.5 rounded-xl bg-red-950/80 border border-red-500/40 text-red-300 text-xs font-mono flex items-center gap-2">
                    <Info className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Nome & Cognome / Nome d'Arte (Single flexible input so no user gets blocked) */}
                <StudioInput
                  id="field-nome"
                  label="Nome Completo o Nome d'Arte *"
                  type="text"
                  required
                  placeholder="Es. Marco Rossi oppure Kid Yugi"
                  value={nome}
                  onChange={(e) => {
                    setNome(e.target.value);
                    setFormError('');
                  }}
                  leftIcon={<User className="w-4 h-4" />}
                />

                {/* Email & Telefono */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StudioInput
                    id="field-email"
                    label="Indirizzo Email *"
                    type="email"
                    required
                    placeholder="artista@esempio.it"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFormError('');
                    }}
                    leftIcon={<Mail className="w-4 h-4" />}
                  />

                  <StudioInput
                    id="field-telefono"
                    label="Numero di Telefono *"
                    type="tel"
                    required
                    placeholder="+39 3XX XXXXXXX"
                    value={telefono}
                    onChange={(e) => {
                      setTelefono(e.target.value);
                      setFormError('');
                    }}
                    leftIcon={<Phone className="w-4 h-4" />}
                  />
                </div>

                {/* Scelta Microfono Vocale per la Sessione (Interactive Mic Locker) */}
                <div className="space-y-2.5 text-left p-5 rounded-2xl bg-neutral-950/90 border border-neutral-800 shadow-inner">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
                      <Mic2 className="w-4 h-4" />
                      <span>Scegli il Tipo di Microfono per la Sessione</span>
                    </label>
                    {selectedMicFee > 0 ? (
                      <span className="inline-flex items-center text-[10px] font-mono text-amber-300 font-bold px-2.5 py-0.5 rounded-full bg-amber-950/60 border border-amber-500/40">
                        CAMBIO MICROFONO: +{selectedMicFee}€ A SESSIONE
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-[10px] font-mono text-emerald-400 font-bold px-2.5 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/40">
                        STANDARD DI SALA INCLUSO (0€)
                      </span>
                    )}
                  </div>
                  
                  <div className="p-3 rounded-xl bg-black/60 border border-neutral-800/80 text-[11px] text-neutral-300 font-light space-y-1">
                    <p>
                      <strong className="text-white">Il setup hardware dello studio è sempre identico:</strong> stessa conversione Universal Audio Apollo Twin X Duo Heritage a 192 kHz, controller Palmer Monicon, casse Kali Audio LP-6 2nd Wave & Auratone C5A (5C Super Sound Cube), cuffie Sennheiser HD 600 / Audio-Technica ATH-M50x/M30x e alimentazione Black Lion Audio PG-1 Type F.
                    </p>
                    <p className="text-neutral-400">
                      <strong>Solo il microfono vocale cambia</strong> sull'asta di ripresa. Il costo aggiuntivo a sessione è congruo al valore di mercato della capsula scelta, in linea con gli standard degli studi professionali online:
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs font-mono">
                    {STUDIO_MICROPHONE_OPTIONS.map((mic) => {
                      const isSelected = selectedMic === mic.id;
                      return (
                        <div
                          key={mic.id}
                          onClick={() => setSelectedMic(mic.id)}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                            isSelected 
                              ? `${mic.color} ring-1 ring-amber-400 shadow-md scale-[1.01]` 
                              : 'border-neutral-800 bg-black/60 hover:border-neutral-700 text-neutral-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-heading font-black text-xs text-white">
                              {mic.name}
                            </span>
                            <span className={`text-[9.5px] font-mono px-2 py-0.5 rounded-md font-bold border ${
                              mic.fee > 0 ? 'border-amber-500/40 bg-amber-500/10 text-amber-300' : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                            }`}>
                              {mic.badge}
                            </span>
                          </div>
                          <p className="text-[10.5px] text-neutral-400 font-light leading-snug">
                            {mic.desc}
                          </p>
                          <div className="pt-2 border-t border-neutral-900 flex items-center justify-between gap-2 text-[9.5px]">
                            <div className="flex flex-col">
                              <span className="text-neutral-500">Valore Hardware: <strong className="text-neutral-300">{mic.retailValue}</strong></span>
                              <span className="text-[9px] text-amber-400/80">{mic.isStandard ? 'Incluso nella tariffa' : `+${mic.fee}€ a sessione`}</span>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => handleToggleMicPreview(e, mic.id)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono flex items-center gap-1.5 transition-all cursor-pointer border ${
                                playingMicId === mic.id
                                  ? 'bg-amber-500 text-black font-extrabold border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.5)] animate-pulse'
                                  : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border-neutral-700/80 hover:border-amber-400/50'
                              }`}
                              title={`Ascolta timbro acustico simulato ${mic.name}`}
                            >
                              {playingMicId === mic.id ? (
                                <>
                                  <VolumeX className="w-3 h-3 text-black" />
                                  <span>Stop (3s)</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3 h-3 text-amber-400" />
                                  <span>Ascolta Timbro</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Note Aggiuntive */}
                <div className="space-y-1.5 text-left">
                  <label htmlFor="field-note" className="block text-xs font-mono uppercase tracking-wider text-neutral-300">
                    Note Aggiuntive & Dettagli del Progetto
                  </label>
                  <textarea
                    id="field-note"
                    rows={3}
                    placeholder={siteContent.bookingNotesPlaceholder || "Descrivi il genere musicale, se porti una base tua, link provini/demo o esigenze particolari..."}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950/90 border border-neutral-800 focus:border-amber-400/90 focus:ring-1 focus:ring-amber-400/80 focus:shadow-[0_0_18px_rgba(245,158,11,0.2)] text-sm text-white placeholder-neutral-600 outline-none transition-all resize-none shadow-inner"
                  />
                </div>

                {/* Mobile Preview Summary (Visible only on < lg screens) */}
                <div className="lg:hidden p-4 rounded-2xl bg-neutral-900/90 border border-amber-500/30 flex items-center justify-between gap-3 text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-neutral-400 block uppercase">
                      Totale {vatBreakdown.vatEnabled ? `(IVA ${vatBreakdown.vatRatePercent}% incl.)` : '(Esente IVA)'}
                    </span>
                    <span className="text-base font-heading font-black text-amber-400">
                      {finalPriceToPay.toFixed(2)} €
                    </span>
                    {vatBreakdown.vatEnabled && (
                      <span className="text-[10px] text-neutral-400 block">
                        Imponibile {vatBreakdown.netAmount.toFixed(2)} € + IVA {vatBreakdown.vatAmount.toFixed(2)} €
                      </span>
                    )}
                    {discountCalculation.valid && (
                      <span className="text-[10px] text-emerald-400 block">Sconto applicato!</span>
                    )}
                  </div>
                  <div className="text-right text-[11px] text-neutral-300">
                    <span className="block font-semibold text-white">{currentServiceObj.title}</span>
                    <span className="text-neutral-400">{oraPreferita} ({formatDurationLabel(effectiveHours)})</span>
                  </div>
                </div>

                {/* Submit Button */}
                <StudioButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isSubmitting}
                  className="w-full mt-2"
                >
                  <span>Conferma & Invia Richiesta di Prenotazione</span>
                  <Send className="w-4 h-4 ml-1" />
                </StudioButton>

              </div>

              {/* Right: Live Summary Card & Official Rates */}
              <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-28 self-start">
                
                {/* Dynamic Selection Summary Card */}
                <div className="p-6 rounded-3xl bg-neutral-950/85 border border-amber-500/40 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

                  <span className="text-[11px] font-mono tracking-widest uppercase text-amber-400 block mb-1">
                    RIEPILOGO DELLA SESSIONE
                  </span>
                  
                  <h3 className="font-heading font-bold text-xl text-white mb-4">
                    La Tua Prenotazione
                  </h3>

                  <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-3 mb-4">
                    
                    {/* Service */}
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs text-neutral-400 font-mono">Servizio:</span>
                      <span className="text-xs font-semibold text-white text-right">
                        {currentServiceObj.title}
                      </span>
                    </div>

                    {/* Date */}
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs text-neutral-400 font-mono">Data:</span>
                      <span className="text-xs font-mono font-medium text-amber-300 text-right capitalize">
                        {formattedSelectedDate}
                      </span>
                    </div>

                    {/* Time Slot & Computed End Time */}
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs text-neutral-400 font-mono">Orario Calcolato:</span>
                      <span className="text-xs font-mono font-bold text-white text-right">
                        {oraPreferita} ➔ {calculatedEndTime} ({formatDurationLabel(effectiveHours)})
                      </span>
                    </div>

                    {/* Preferred Fascia */}
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs text-neutral-400 font-mono">Fascia Oraria:</span>
                      <span className="text-xs font-mono font-medium text-amber-300 text-right capitalize">
                        {preferredFascia === 'tutti' ? 'Flessibile (15:00 - 20:00)' : `Fascia ${preferredFascia}`}
                      </span>
                    </div>

                    {/* Slot Status indicator */}
                    <div className="flex justify-between items-center text-xs pt-1 border-t border-neutral-800/80">
                      <span className="text-neutral-400 font-mono">Stato Disponibilità:</span>
                      {isSlotBookedOrBlocked ? (
                        <span className="text-red-400 font-mono text-[11px] font-semibold flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          <span>Non Disponibile / Conflitto</span>
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-mono text-[11px] font-semibold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>Disponibile</span>
                        </span>
                      )}
                    </div>

                    {/* Voucher / Discount Code Application Box */}
                    <div className="pt-3 border-t border-neutral-800 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5" />
                          <span>Codice Sconto / Voucher Studio</span>
                        </span>
                        {siteContent.registrationDiscountEnabled !== false && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            -{siteContent.registrationDiscountPercent || 5}% Registrazione
                          </span>
                        )}
                      </div>

                      {/* 5% Registration Promo Banner */}
                      {siteContent.registrationDiscountEnabled !== false && (
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] font-mono text-neutral-200 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Gift className="w-4 h-4 text-amber-400 shrink-0" />
                            <span>
                              {currentUser ? (
                                <>
                                  Sconto Benvenuto <strong className="text-amber-300">-{siteContent.registrationDiscountPercent || 5}%</strong> ({siteContent.registrationDiscountCode || 'BENVENUTO5'})
                                </>
                              ) : (
                                <>
                                  Registrati gratis per avere subito il <strong className="text-amber-300">-{siteContent.registrationDiscountPercent || 5}% di sconto</strong> ({siteContent.registrationDiscountCode || 'BENVENUTO5'})!
                                </>
                              )}
                            </span>
                          </div>
                          {currentUser ? (
                            currentUser.welcomeDiscountUsed ? (
                              <span className="px-2 py-0.5 rounded-lg bg-neutral-800/80 text-neutral-400 text-[10px] font-mono">
                                ✓ Sconto benvenuto già riscattato
                              </span>
                            ) : appliedVoucherCode !== (currentUser.welcomeDiscountCode || siteContent.registrationDiscountCode || 'BENVENUTO5') ? (
                              <button
                                type="button"
                                onClick={() => handleApplyVoucher(currentUser.welcomeDiscountCode || siteContent.registrationDiscountCode || 'BENVENUTO5')}
                                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-[10px] uppercase shrink-0 cursor-pointer"
                              >
                                Applica -{siteContent.registrationDiscountPercent || 5}%
                              </button>
                            ) : null
                          ) : (
                            <button
                              type="button"
                              onClick={() => openAuthModal('Sessione & Sconto 5%')}
                              className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-[10px] uppercase shrink-0 cursor-pointer"
                            >
                              Registrati (-5%)
                            </button>
                          )}
                        </div>
                      )}

                      {/* Voucher Input Row */}
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={voucherInput}
                          onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                          placeholder="Es. BENVENUTO5 o VOUCHER..."
                          className="flex-1 px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-400 text-xs font-mono text-white uppercase outline-none"
                        />
                        {appliedVoucherCode ? (
                          <button
                            type="button"
                            onClick={handleRemoveVoucher}
                            className="px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Rimuovi</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleApplyVoucher()}
                            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono text-xs font-extrabold uppercase cursor-pointer"
                          >
                            Applica
                          </button>
                        )}
                      </div>

                      {/* Quick active vouchers: public ones + personalized ones for current user only */}
                      {(() => {
                        const effectiveEmail = (email || currentUser?.email || '').trim().toLowerCase();
                        const visibleVouchers = (siteContent.vouchers || []).filter((v) => {
                          if (!v.active || v.isRegistrationVoucher || v.isRegistrationWelcome) return false;
                          // If assigned to a specific email, only show if it matches effectiveEmail
                          if (v.assignedToEmail) {
                            if (!effectiveEmail || v.assignedToEmail.toLowerCase() !== effectiveEmail) return false;
                          }
                          // If single use per account, don't show if already redeemed
                          if (v.singleUsePerAccount && effectiveEmail && (v.usedByEmails || []).some(e => e.toLowerCase() === effectiveEmail)) {
                            return false;
                          }
                          return true;
                        });

                        if (visibleVouchers.length === 0) return null;

                        return (
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <span className="text-[10px] font-mono text-neutral-500">Voucher attivi:</span>
                            {visibleVouchers.map((v) => {
                              const isPct = v.discountType === 'percentage' || v.discountType === 'percent';
                              const isPersonal = Boolean(v.assignedToEmail);
                              return (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() => handleApplyVoucher(v.code)}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono border transition-colors cursor-pointer flex items-center gap-1 ${
                                    appliedVoucherCode === v.code
                                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold'
                                      : isPersonal
                                      ? 'bg-purple-950/60 text-purple-300 border-purple-500/40 hover:border-purple-400'
                                      : 'bg-neutral-950 text-amber-300 border-neutral-800 hover:border-amber-500/40'
                                  }`}
                                >
                                  <span>{v.code} ({isPct ? `-${v.discountValue}%` : `-${v.discountValue}€`})</span>
                                  {isPersonal && (
                                    <span className="text-[8px] uppercase tracking-wider px-1 rounded bg-purple-500/30 text-purple-200 font-bold">
                                      Personale
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        );
                      })()}

                      {voucherMessage && (
                        <div className={`p-2 rounded-xl text-[11px] font-mono flex items-center gap-1.5 ${
                          voucherMessage.isError
                            ? 'bg-red-950/60 border border-red-500/30 text-red-300'
                            : 'bg-emerald-950/60 border border-emerald-500/30 text-emerald-300'
                        }`}>
                          {voucherMessage.isError ? (
                            <Info className="w-3.5 h-3.5 text-red-400 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          )}
                          <span>{voucherMessage.text}</span>
                        </div>
                      )}
                    </div>

                    {/* Price calculation */}
                    <div className="pt-2 border-t border-neutral-800 space-y-2 text-xs font-mono">
                      <div className="flex justify-between text-neutral-400">
                        <span>Servizio ({currentServiceObj.title}):</span>
                        <span className="text-white font-bold">{estimate.total} €</span>
                      </div>
                      <div className="flex justify-between text-neutral-400">
                        <span>Microfono ({selectedMicObj.name}):</span>
                        <span className={selectedMicFee > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
                          {selectedMicFee > 0 ? `+${selectedMicFee} € (Boutique)` : 'Incluso a 0 € (Standard)'}
                        </span>
                      </div>
                      {discountCalculation.valid && discountCalculation.discountAmount > 0 && (
                        <div className="flex justify-between text-emerald-400">
                          <span>Sconto Coupon ({appliedVoucherCode}):</span>
                          <span className="font-bold">-{discountCalculation.discountAmount} €</span>
                        </div>
                      )}
                      {vatBreakdown.vatEnabled ? (
                        <>
                          <div className="flex justify-between text-neutral-400 pt-1 border-t border-neutral-800/50">
                            <span>Imponibile Netto:</span>
                            <span className="text-neutral-200 font-semibold">{vatBreakdown.netAmount.toFixed(2)} €</span>
                          </div>
                          <div className="flex justify-between text-amber-300/90">
                            <span>IVA ({vatBreakdown.vatRatePercent}%):</span>
                            <span className="font-bold">+{vatBreakdown.vatAmount.toFixed(2)} €</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex justify-between text-neutral-400 pt-1 border-t border-neutral-800/50">
                          <span>Regime Fiscale:</span>
                          <span className="text-emerald-300">Esente IVA (0%)</span>
                        </div>
                      )}
                      <div className="pt-2 border-t border-neutral-800/80 flex justify-between items-baseline">
                        <span className="text-xs uppercase text-neutral-300 font-bold">
                          {vatBreakdown.vatEnabled ? 'Totale (IVA Inclusa):' : 'Totale Stimato:'}
                        </span>
                        <div className="text-right">
                          {discountCalculation.valid && discountCalculation.discountAmount > 0 ? (
                            <div>
                              <span className="text-xs text-neutral-500 line-through mr-2">
                                {subtotalWithMic} €
                              </span>
                              <span className="text-2xl font-black text-emerald-400 font-heading">
                                {finalPriceToPay} €
                              </span>
                              <p className="text-[10px] text-emerald-400 font-mono font-bold">
                                Risparmi {discountCalculation.discountAmount} € con {appliedVoucherCode}
                              </p>
                            </div>
                          ) : (
                            <div>
                              <span className="text-2xl font-black text-amber-400 font-heading">
                                {finalPriceToPay} €
                              </span>
                              <p className="text-[10px] text-neutral-400 font-mono">
                                {estimate.explanation}{selectedMicFee > 0 ? ` + ${selectedMicFee}€ microfono ${selectedMicObj.name}` : ' (Microfono standard incluso)'}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                  </div>

                  <div className="text-[11px] text-neutral-400 space-y-1.5 font-light">
                    <p className="flex items-center gap-1.5 text-neutral-300">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Nessun pagamento anticipato obbligatorio per inviare la richiesta.</span>
                    </p>
                    <p className="flex items-center gap-1.5 text-neutral-300">
                      <DollarSign className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{siteContent.bookingPaymentNotice || "Possibilità di saldo con PayPal oppure di persona all'arrivo in studio."}</span>
                    </p>
                  </div>
                </div>

                {/* Complete Studio Transparent Price List */}
                <div className="p-6 rounded-3xl bg-neutral-950/80 border border-neutral-800/80 backdrop-blur-xl shadow-xl">
                  <span className="text-[10px] font-mono tracking-widest uppercase text-amber-400 block mb-1">
                    LISTINO TRASPARENTE 171 STUDIO
                  </span>
                  <h4 className="font-heading font-bold text-base text-white mb-3">
                    Tutti i Prezzi & Pacchetti
                  </h4>
                  <ul className="text-xs font-mono space-y-2 text-neutral-300">
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5">
                      <span>Registrazione Vocale / Strumentale:</span>
                      <strong className="text-amber-400">{siteContent.hourlyRecordingPrice ?? 20}€ / ora</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5 text-neutral-400 text-[11px]">
                      <span>Setup di Studio (Apollo Twin X Duo, Palmer, Kali LP-6 2nd Wave, Auratone 5C, PG-1):</span>
                      <strong className="text-white">Fisso & Permanente (Incluso)</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5 text-emerald-400">
                      <span>Microfono Standard di Sala (RØDE NT1-A):</span>
                      <strong className="text-emerald-400">Incluso a 0€</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5 text-blue-300">
                      <span>Lewitt LCT 440 PURE (Precisione Austriaca):</span>
                      <strong className="text-blue-400">+10€ fisso / sessione</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5 text-amber-300">
                      <span>Warm Audio WA-47jr (Capsula K47 Vintage):</span>
                      <strong className="text-amber-400">+20€ fisso / sessione</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5 text-red-300">
                      <span>Shure SM7B Dynamic (Punch Rap & Broadcast):</span>
                      <strong className="text-red-400">+20€ fisso / sessione</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5 text-amber-300">
                      <span>Pack 4 Ore Messina (Mezza Giornata):</span>
                      <strong className="text-amber-400">90€ (22,50€/h)</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5 text-emerald-400">
                      <span>Day-Slot 8 Ore Messina (Intera Giornata):</span>
                      <strong className="text-emerald-400">150€ (18,75€/h)</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5 text-indigo-300">
                      <span>Pack Weekend 16 Ore (2 Giorni Intensivi):</span>
                      <strong className="text-indigo-400">300€ (18,75€/h)</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5">
                      <span>Mix &amp; Master in Studio (1h REC inclusa):</span>
                      <strong className="text-amber-400">{siteContent.mixMasterPrice ?? 60}€ (+{siteContent.hourlyRecordingPrice ?? 20}€/h extra)</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5">
                      <span>Solo Master Online:</span>
                      <strong className="text-amber-400">{siteContent.soloMasterPrice ?? 30}€ fisso</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5">
                      <span>Solo Mix Online:</span>
                      <strong className="text-amber-400">{siteContent.soloMixOnlinePrice ?? 45}€ fisso</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5">
                      <span>Brano Completo (Non Esclusivo, 1h REC):</span>
                      <strong className="text-amber-400">{siteContent.branoCompletoNonEsclusivoPrice ?? 150}€ (+20€/h)</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5">
                      <span>Brano Completo (Esclusivo Totale, 2h REC):</span>
                      <strong className="text-amber-400">{siteContent.branoCompletoEsclusivoPrice ?? 250}€ (+25€/h)</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5">
                      <span>Produzione Beat / Base (Senza Esclusiva):</span>
                      <strong className="text-amber-400">{siteContent.produzioneNonEsclusivaPrice ?? 50}€</strong>
                    </li>
                    <li className="flex justify-between border-b border-neutral-900 pb-1.5">
                      <span>Produzione Beat / Base (Esclusiva Totale):</span>
                      <strong className="text-amber-400">{siteContent.produzioneEsclusivaPrice ?? siteContent.beatProductionPrice ?? 250}€</strong>
                    </li>
                    <li className="flex justify-between pt-1 text-[11px] text-amber-400/90 font-sans">
                      <span>🎓 Studenti UniMe / Giovani Artisti Messina:</span>
                      <strong>Codice UNIME10 (-10%)</strong>
                    </li>
                  </ul>
                </div>

              </div>

            </div>

          </form>
        )}

      </div>

    </div>
  );
};
