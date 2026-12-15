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
    login,
    register,
    sendRegistrationVerificationOtp,
    verifyOtpAndCompleteRegistration,
    loginWithGoogle,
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
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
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
  const [checkoutOtpSent, setCheckoutOtpSent] = useState(false);
  const [checkoutOtpCode, setCheckoutOtpCode] = useState('');
  const [checkoutOtpPreview, setCheckoutOtpPreview] = useState<string | null>(null);
  const [checkoutInfoMsg, setCheckoutInfoMsg] = useState('');
  const [quoteGenerated, setQuoteGenerated] = useState(false);
  const [checkoutAuthMode, setCheckoutAuthMode] = useState<'register' | 'login'>('register');
  const [checkoutPassword, setCheckoutPassword] = useState('');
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

  const finalPriceToPay = netPriceAfterDiscount;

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

    if (!currentUser && checkoutAuthMode === 'login') {
      if (!email.trim() || !checkoutPassword || checkoutPassword.length < 6) {
        setFormError('Inserisci Email e Password del tuo account per accedere e continuare con il preventivo.');
        return;
      }
      if (!dataPreferita || !oraPreferita) {
        setFormError('Seleziona data e orario nel calendario.');
        return;
      }
      if (isSlotBookedOrBlocked) {
        setFormError('L\'intervallo orario selezionato entra in conflitto con un\'altra sessione o impegno dello studio. Seleziona un orario differente nel calendario.');
        return;
      }
      if (!privacyAccepted) {
        setFormError('Devi accettare la Privacy Policy e i Termini e Condizioni prima di proseguire con il preventivo.');
        return;
      }
      const loggedOk = await login(email.trim().toLowerCase(), undefined, checkoutPassword);
      if (!loggedOk) {
        setFormError('Credenziali non valide. Controlla email e password oppure seleziona "Nuovo Cliente (Registrati)".');
        return;
      }
      setQuoteGenerated(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!nome.trim() || !email.trim() || !telefono.trim() || !dataPreferita || !oraPreferita) {
      setFormError('Compila tutti i campi obbligatori contrassegnati con * (Nome, Email, Telefono) e seleziona data e orario.');
      return;
    }

    if (!currentUser && checkoutAuthMode === 'register' && (!checkoutPassword || checkoutPassword.length < 6)) {
      setFormError('Inserisci una Password di almeno 6 caratteri per creare il tuo nuovo account.');
      return;
    }

    if (isDisposableOrSpamEmail(email.trim())) {
      setFormError('L\'indirizzo email inserito appartiene a un dominio temporaneo o non è valido. Per favore inserisci una tua email reale (es. Gmail, Outlook, iCloud) per garantire la ricezione del preventivo.');
      return;
    }

    if (isSlotBookedOrBlocked) {
      setFormError('L\'intervallo orario selezionato entra in conflitto con un\'altra sessione o impegno dello studio. Seleziona un orario differente nel calendario.');
      return;
    }

    if (!privacyAccepted) {
      setFormError('Devi accettare la Privacy Policy e i Termini e Condizioni prima di proseguire con il preventivo.');
      return;
    }

    setQuoteGenerated(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmQuote = async () => {
    setFormError('');
    if (!privacyAccepted) {
      setFormError('Devi accettare la Privacy Policy e i Termini e Condizioni prima di confermare e inviare la richiesta.');
      return;
    }
    setIsSubmitting(true);

    try {
      // Inline e-commerce checkout auth: new clients verify email via 6-digit OTP; existing clients login directly
      if (!currentUser) {
        if (!checkoutPassword || checkoutPassword.length < 6) {
          setFormError('Inserisci una password di almeno 6 caratteri per creare il tuo account o accedere.');
          setIsSubmitting(false);
          return;
        }
        const cleanEmail = email.trim().toLowerCase();
        if (checkoutAuthMode === 'register') {
          if (!checkoutOtpSent) {
            const otpRes = await sendRegistrationVerificationOtp(cleanEmail, nome.trim(), checkoutPassword);
            setCheckoutOtpSent(true);
            setCheckoutInfoMsg(otpRes.message);
            if (otpRes.previewCode) {
              setCheckoutOtpPreview(otpRes.previewCode);
            }
            setIsSubmitting(false);
            return;
          }
          const cleanOtp = checkoutOtpCode.trim();
          if (!cleanOtp || cleanOtp.length !== 6) {
            setFormError('Inserisci il codice di conferma a 6 cifre inviato alla tua email.');
            setIsSubmitting(false);
            return;
          }
          const verified = await verifyOtpAndCompleteRegistration(cleanEmail, cleanOtp);
          if (!verified) {
            setFormError('Codice di conferma email non valido o scaduto. Controlla il codice e riprova.');
            setIsSubmitting(false);
            return;
          }
        } else {
          const authOk = await login(cleanEmail, nome.trim(), checkoutPassword);
          if (!authOk) {
            setFormError('Credenziali non valide. Controlla email e password oppure registra un nuovo account.');
            setIsSubmitting(false);
            return;
          }
        }
      }
      const personalizedSummary = [
        `Ciao ${nome.trim()}, abbiamo ricevuto la tua richiesta di preventivo su misura presso 171 Studio Messina!`,
        `• Servizio: ${currentServiceObj.title}`,
        `• Data & Orario: ${dataPreferita} dalle ${oraPreferita} alle ${calculatedEndTime} (${formatDurationLabel(effectiveHours)})`,
        `• Microfono selezionato: ${selectedMicObj.name}`,
        note.trim() ? `• Note artista: ${note.trim()}` : null,
        '',
        'Il fonico sta preparando il tuo preventivo personalizzato: lo troverai direttamente nel tuo Account sul sito (dove potrai anche applicare eventuali codici sconto, confermare e vedere i metodi di pagamento).',
      ]
        .filter((line) => line !== null)
        .join('\n');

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
        estimatedPrice: 0,
        netPrice: 0,
        vatRatePercent: 0,
        vatAmount: 0,
        originalPrice: 0,
        selectedMic: selectedMicObj.name,
        selectedMicFee,
        notes: personalizedSummary,
      });

      setSubmittedBooking(created);
      setIsSubmitted(true);
      toast.success(`Richiesta #${created.orderCode} inviata! Controlla Il Mio Account sul sito.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      const e = err as Error;
      setFormError(e.message || 'Si è verificato un errore durante la conferma del preventivo.');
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111113] border border-white/10 text-neutral-300 hover:text-white hover:border-amber-400/50 text-xs font-mono uppercase tracking-wider transition-colors duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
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
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#111113] border border-white/10 text-amber-400 text-[11px] font-mono tracking-widest uppercase mb-3">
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
        <div className="px-4 py-3 rounded-xl bg-[#111113] border border-white/10 flex items-center gap-3 text-xs text-neutral-400 font-light">
          <Info className="w-4 h-4 text-amber-400 shrink-0" />
          <p>
            <strong className="text-neutral-200 font-medium">Feedback diretto in regia:</strong> ambiente acusticamente trattato senza vetro isolante per lavorare a stretto contatto con il fonico.
          </p>
        </div>

        {/* Success Confirmation View */}
        {isSubmitted ? (
          <div className="p-8 sm:p-12 rounded-2xl bg-[#111113] border border-emerald-500/35 text-center max-w-3xl mx-auto flex flex-col items-center animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400 mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2">
              Prenotazione Registrata con Successo nel Sistema
            </span>

            <div className="my-2 px-4 py-1.5 rounded-xl bg-[#0A0A0B] border border-amber-400/40 inline-flex items-center gap-2">
              <span className="text-xs font-mono uppercase text-neutral-400">Codice Ordine Ufficiale:</span>
              <strong className="text-base font-mono text-amber-400 font-bold tracking-wider">
                {submittedBooking?.orderCode || '171-ORD-SESSION'}
              </strong>
            </div>

            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white mb-2 mt-2">
              Grazie, {nome}!
            </h2>

            {/* Client Notification & Contact Card */}
            <div className="w-full my-4 p-5 rounded-xl bg-[#0A0A0B] border border-emerald-500/30 text-xs font-mono space-y-3 text-left">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-white/10 pb-2.5">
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
                    className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Scrivi direttamente allo studio o invia il link alle tue basi / stems"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Invia Note / File allo Studio (Gmail)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openMailtoCompose(submittedBooking.id, 'receipt')}
                    className="px-3.5 py-2 rounded-xl bg-[#111113] hover:bg-white/[0.04] text-neutral-200 border border-white/10 text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-amber-400" />
                    <span>App Posta (Mailto)</span>
                  </button>
                </div>
              )}
            </div>

            {/* Calendar Integration (Universal 1-Click Web & .ICS Download specifically for the Client) */}
            {submittedBooking && (
              <div className="w-full mb-6 p-4 rounded-xl bg-[#0A0A0B] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-left">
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
            <div className="w-full p-5 rounded-xl bg-[#0A0A0B] border border-white/10 text-left text-xs font-mono space-y-2.5 mb-6">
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
                  {submittedBooking?.selectedMic || selectedMicObj.name}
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
                <span className="text-emerald-400 font-extrabold text-sm">
                  {(submittedBooking?.estimatedPrice ?? 0) > 0
                    ? `${submittedBooking?.estimatedPrice} €`
                    : 'In attesa preventivo su misura'}
                </span>
              </div>
              {note && (
                <div className="pt-1">
                  <span className="text-neutral-400 block mb-1">Note progetto:</span>
                  <span className="text-neutral-300 italic">{note}</span>
                </div>
              )}
            </div>

            {/* FREE QUOTE CONFIRMATION SECTION */}
            <div className="w-full p-6 rounded-2xl bg-[#0A0A0B] border border-emerald-500/35 text-left mb-8">
              <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-base text-white">
                      Richiesta di Preventivo Gratuita Inviata
                    </h3>
                    <p className="text-[11px] font-mono text-neutral-400">
                      Nessun pagamento richiesto online — Riepilogo personalizzato inviato via email
                    </p>
                  </div>
                </div>

                <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                  In attesa di preventivo
                </span>
              </div>

              <p className="text-xs text-neutral-300 leading-relaxed font-light">
                Appena lo studio inserisce il prezzo del tuo preventivo personalizzato, lo vedrai direttamente nella sezione <strong className="text-white">Il Mio Account</strong> sul sito (dove potrai applicare eventuali codici sconto, confermare e vedere i metodi di pagamento) e riceverai una notifica automatica su <strong className="text-white">{email}</strong>.
              </p>
            </div>

            {/* Toggle Email Preview */}
            <div className="w-full text-left mb-8">
              <button
                type="button"
                onClick={() => setShowEmailPreview(!showEmailPreview)}
                className="text-xs font-mono text-neutral-400 hover:text-amber-400 flex items-center gap-1 transition-colors select-none cursor-pointer"
              >
                <span>{showEmailPreview ? 'Nascondi' : 'Mostra'} copia del testo dell'email personalizzata inviata</span>
              </button>

              {showEmailPreview && (
                <div className="mt-3 p-4 rounded-xl bg-[#0A0A0B] border border-white/10 text-neutral-300 text-xs font-mono whitespace-pre-wrap leading-relaxed animate-in fade-in duration-200">
                  <div className="text-amber-400 font-bold mb-2 pb-2 border-b border-white/10">
                    Oggetto: [171 STUDIO] Preventivo Gratuito #{submittedBooking?.orderCode} — {currentServiceObj.title}
                  </div>
                  {`Ciao ${nome},\n\nGrazie per aver inviato la tua richiesta presso 171 Studio Messina!\n\nCODICE RICHIESTA: #${submittedBooking?.orderCode}\nSERVIZIO SCELTO: ${currentServiceObj.title}\nDATA: ${dataPreferita}\nORARIO: dalle ${oraPreferita} alle ${calculatedEndTime} (${formatDurationLabel(effectiveHours)})\nMICROFONO: ${selectedMicObj.name}\nPREVENTIVO: ${submittedBooking?.estimatedPrice ? `${submittedBooking.estimatedPrice} €` : 'In attesa di preventivo personalizzato dal fonico'}${discountCalculation.valid ? ` (Codice ${appliedVoucherCode} applicato)` : ''}${note.trim() ? `\nNOTE ARTISTA: ${note.trim()}` : ''}\n\nMODALITÀ DI PAGAMENTO (dopo conferma preventivo):\n• PayPal: ${siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL}\n• Di persona in studio: Contanti, POS o Bonifico istantaneo all'arrivo.\n\nA presto in studio!\n171 Studio Staff — Messina, Sicilia`}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setQuoteGenerated(false);
                  resetForm();
                }}
                className="px-5 py-2.5 rounded-xl bg-[#0A0A0B] hover:bg-white/[0.04] border border-white/10 text-xs font-semibold uppercase tracking-wider text-neutral-200 flex items-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Nuova Prenotazione</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('il-mio-account')}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors"
              >
                Vai a Il Mio Account (Gestisci / Cancella entro 24h)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors"
              >
                Torna alla Frontpage
              </button>
            </div>
          </div>
        ) : quoteGenerated ? (
          /* Step 2: Automatic Personalized Quote Preview + Account-Required "Conferma" */
          <div className="p-8 sm:p-10 rounded-2xl bg-[#111113] border border-amber-500/35 max-w-3xl mx-auto shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400 block mb-1">
                  PREVENTIVO AUTOMATICO PERSONALIZZATO
                </span>
                <h2 className="text-2xl sm:text-3xl font-heading font-black text-white">
                  Il Tuo Preventivo 171 Studio
                </h2>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block">Stato</span>
                <span className="text-base font-heading font-black text-amber-400">Su misura nel tuo Account</span>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#0A0A0B] border border-white/10 space-y-2.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-neutral-400">Artista:</span>
                <span className="text-white font-semibold">{nome} ({email})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Servizio:</span>
                <span className="text-white font-semibold">{currentServiceObj.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Data &amp; Orario:</span>
                <span className="text-white font-semibold">
                  {dataPreferita} • {oraPreferita} - {calculatedEndTime} ({formatDurationLabel(effectiveHours)})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Microfono:</span>
                <span className="text-emerald-400 font-semibold">{selectedMicObj.name}</span>
              </div>
              {discountCalculation.valid && discountCalculation.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Sconto ({appliedVoucherCode}):</span>
                  <span className="font-bold">-{discountCalculation.discountAmount} €</span>
                </div>
              )}
              {note.trim() && (
                <div className="pt-2 border-t border-white/10 text-neutral-300 italic">
                  Note: {note.trim()}
                </div>
              )}
            </div>

            {currentUser ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3">
                <div className="text-xs text-neutral-200">
                  <strong className="text-emerald-400 block">Account attivo e pronto per la conferma</strong>
                  <span className="text-neutral-300 font-mono">
                    {currentUser.name} • {currentUser.email}
                  </span>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-[#0A0A0B] border border-amber-500/35 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <strong className="text-sm text-amber-400 font-heading block">
                      {checkoutAuthMode === 'register'
                        ? 'Nuovo Cliente? Crea il tuo Account al Checkout'
                        : 'Accedi al tuo Account per Confermare'}
                    </strong>
                    <span className="text-[11px] text-neutral-400">
                      Usa la tua email ({email}) e scegli una password per confermare e ricevere i metodi di pagamento.
                    </span>
                  </div>
                  <div className="inline-flex p-1 rounded-lg bg-[#111113] border border-white/10 text-[11px] font-mono shrink-0 self-start">
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutAuthMode('register');
                        setCheckoutOtpSent(false);
                        setFormError('');
                      }}
                      className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                        checkoutAuthMode === 'register'
                          ? 'bg-amber-500 text-black font-bold'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      Nuovo Cliente
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutAuthMode('login');
                        setCheckoutOtpSent(false);
                        setFormError('');
                      }}
                      className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                        checkoutAuthMode === 'login'
                          ? 'bg-amber-500 text-black font-bold'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      Accedi (Già Cliente)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                      Email Account
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-white/10 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                      {checkoutAuthMode === 'register' ? 'Crea Password (min 6 caratteri)' : 'Password Account'}
                    </label>
                    <input
                      type="password"
                      value={checkoutPassword}
                      onChange={(e) => setCheckoutPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-amber-500/40 focus:border-amber-400 text-xs text-white font-mono outline-none"
                    />
                  </div>
                </div>

                {checkoutAuthMode === 'register' && checkoutOtpSent && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 space-y-2.5">
                    <p className="text-[11px] font-mono text-amber-200">
                      {checkoutInfoMsg || `Abbiamo inviato un codice di conferma a ${email}. Inseriscilo qui sotto per attivare l'account e inviare la prenotazione:`}
                    </p>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={checkoutOtpCode}
                        onChange={(e) => setCheckoutOtpCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                        placeholder="Codice a 6 cifre"
                        className="flex-1 px-3 py-2 rounded-lg bg-black border border-amber-500/50 text-center text-lg font-mono font-bold tracking-[0.3em] text-amber-300 outline-none"
                      />
                      {checkoutOtpPreview && (
                        <button
                          type="button"
                          onClick={() => setCheckoutOtpCode(checkoutOtpPreview)}
                          className="px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold text-[11px] uppercase cursor-pointer"
                        >
                          Usa Codice ({checkoutOtpPreview})
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await loginWithGoogle();
                      if (ok) toast.success('Accesso Google completato! Ora premi Conferma.');
                    }}
                    className="text-[11px] font-mono text-neutral-300 hover:text-amber-400 underline cursor-pointer"
                  >
                    Oppure accedi subito con Google →
                  </button>
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl bg-neutral-950/90 border border-neutral-800 hover:border-amber-500/40 transition-colors">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-neutral-700 bg-neutral-900 text-amber-500 focus:ring-amber-500/40 cursor-pointer shrink-0 accent-amber-500"
                />
                <span className="text-xs text-neutral-300 leading-relaxed">
                  Dichiaro di aver letto e accettato la{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('privacy-termini')}
                    className="text-amber-400 underline hover:text-amber-300 font-semibold cursor-pointer"
                  >
                    Privacy Policy &amp; Termini e Condizioni
                  </button>{' '}
                  (Reg. UE 2016/679 GDPR) per l&apos;invio della richiesta di preventivo e la gestione della prenotazione. <span className="text-amber-400">*</span>
                </span>
              </label>
            </div>

            {formError && (
              <div role="alert" aria-live="assertive" className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {formError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setQuoteGenerated(false)}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#0A0A0B] hover:bg-white/[0.04] border border-white/10 text-xs font-mono uppercase tracking-wider text-neutral-300 cursor-pointer transition-colors"
              >
                ← Modifica Scelte
              </button>

              <StudioButton
                type="button"
                variant="primary"
                size="lg"
                isLoading={isSubmitting}
                onClick={handleConfirmQuote}
                className="w-full sm:w-auto"
              >
                <span>
                  {currentUser
                    ? 'Conferma'
                    : checkoutAuthMode === 'register'
                    ? 'Crea Account & Conferma'
                    : 'Accedi & Conferma'}
                </span>
                <CheckCircle2 className="w-4 h-4 ml-1" />
              </StudioButton>
            </div>
          </div>
        ) : (
          /* The Interactive Booking Flow */
          <form 
            onSubmit={handleSubmit}
            className="flex flex-col gap-10"
          >
            
            {/* STEP 1: Service Selection & Interactive Duration Bar */}
            <div className="p-6 sm:p-8 rounded-2xl bg-[#111113] border border-white/10 flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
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
                  Preventivo su misura gratuito
                </span>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                {(['Tutti', 'Pacchetti Messina', 'Recording', 'Mix & Master', 'Pacchetti Brano', 'Produzione'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setServiceCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer border ${
                      serviceCategoryFilter === cat
                        ? 'bg-amber-400 text-black font-semibold border-amber-400'
                        : 'bg-[#0A0A0B] border-white/10 text-neutral-400 hover:text-white hover:border-white/20'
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
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                        <h3 className="text-xs font-mono uppercase tracking-widest text-white font-bold">
                          {sec.title}
                        </h3>
                        <span
                          className={`text-[10px] font-mono px-2.5 py-0.5 rounded-lg border ${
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
                              className={`text-left p-4 rounded-xl border transition-colors text-xs flex flex-col justify-between cursor-pointer overflow-hidden ${
                                isSelected
                                  ? 'border-amber-400 bg-amber-500/10'
                                  : 'bg-[#0A0A0B] border-white/10 hover:bg-white/[0.03] hover:border-white/20'
                              }`}
                              aria-label={`Seleziona ${srv.title}`}
                            >
                              <div className="mb-2">
                                <div className="flex items-start justify-between gap-1 mb-1.5">
                                  <span className="font-semibold text-white text-sm">{srv.title}</span>
                                  {isSelected && (
                                    <span className="w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center shrink-0">
                                      <Check className="w-3 h-3 stroke-[3]" />
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] font-mono text-amber-400 font-bold block mb-1">
                                  Preventivo su misura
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
                <div className="p-5 sm:p-6 rounded-xl bg-[#0A0A0B] border border-white/10 flex flex-col gap-4">
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                        <Sliders className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-mono uppercase tracking-wider text-white font-bold block">
                          Barra a Selezione Ore & Minuti
                        </span>
                        <span className="text-[11px] text-neutral-400 font-light">
                          Minimo 1 ora, regolabile a scatti di 30 minuti
                        </span>
                      </div>
                    </div>

                    {/* Selected duration badge */}
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-xs self-start sm:self-auto">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>Durata: <strong className="text-white font-bold">{formatDurationLabel(hours)}</strong> ({Math.round(hours * 60)} min)</span>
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
                            className={`py-2 px-1 rounded-lg text-center font-mono text-xs transition-colors border cursor-pointer ${
                              isCurrent
                                ? 'bg-amber-400 text-black font-bold border-amber-400'
                                : 'bg-[#111113] border-white/10 text-neutral-300 hover:text-white hover:border-white/20'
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
            <div className="p-6 sm:p-8 rounded-2xl bg-[#111113] border border-white/10 flex flex-col gap-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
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
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                      preferredFascia === 'pomeriggio'
                        ? 'bg-amber-500/10 border-amber-400 text-white'
                        : 'bg-[#0A0A0B] border-white/10 text-neutral-300 hover:bg-white/[0.03] hover:border-white/20'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      preferredFascia === 'pomeriggio' ? 'bg-amber-400 text-black font-bold' : 'bg-[#111113] border border-white/10 text-amber-400'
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
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                      preferredFascia === 'sera'
                        ? 'bg-amber-500/10 border-amber-400 text-white'
                        : 'bg-[#0A0A0B] border-white/10 text-neutral-300 hover:bg-white/[0.03] hover:border-white/20'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      preferredFascia === 'sera' ? 'bg-amber-400 text-black font-bold' : 'bg-[#111113] border border-white/10 text-amber-400'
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
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                      preferredFascia === 'tutti'
                        ? 'bg-amber-500/10 border-amber-400 text-white'
                        : 'bg-[#0A0A0B] border-white/10 text-neutral-300 hover:bg-white/[0.03] hover:border-white/20'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      preferredFascia === 'tutti' ? 'bg-amber-400 text-black font-bold' : 'bg-[#111113] border border-white/10 text-amber-400'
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
              <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-[#111113] border border-white/10 flex flex-col gap-6">
                
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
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

                {!currentUser && (
                  <div className="p-4 rounded-xl bg-[#0A0A0B] border border-amber-500/35 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-heading font-bold text-amber-400 block">
                          Sei già cliente o nuovo cliente?
                        </span>
                        <span className="text-[11px] text-neutral-400">
                          {checkoutAuthMode === 'register'
                            ? 'Registrati ora con email di conferma e password per confermare la richiesta di preventivo.'
                            : 'Accedi con il tuo account mantenendo tutte le impostazioni della sessione appena scelte.'}
                        </span>
                      </div>
                      <div className="inline-flex p-1 rounded-lg bg-[#111113] border border-white/10 text-[11px] font-mono shrink-0 self-start">
                        <button
                          type="button"
                          onClick={() => {
                            setCheckoutAuthMode('register');
                            setCheckoutOtpSent(false);
                            setFormError('');
                          }}
                          className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                            checkoutAuthMode === 'register'
                              ? 'bg-amber-500 text-black font-bold'
                              : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          Nuovo Cliente (Registrati)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCheckoutAuthMode('login');
                            setCheckoutOtpSent(false);
                            setFormError('');
                          }}
                          className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                            checkoutAuthMode === 'login'
                              ? 'bg-amber-500 text-black font-bold'
                              : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          Già Cliente (Accedi)
                        </button>
                      </div>
                    </div>

                    {checkoutAuthMode === 'login' && (
                      <div className="flex items-center justify-between pt-1 border-t border-white/10">
                        <span className="text-[11px] font-mono text-neutral-400">
                          Inserisci la tua Email e Password qui sotto, oppure:
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await loginWithGoogle();
                            if (ok) toast.success('Accesso Google completato! Le tue scelte sono state mantenute.');
                          }}
                          className="text-[11px] font-mono text-amber-400 hover:text-amber-300 underline cursor-pointer"
                        >
                          Accedi con Google →
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="p-4 rounded-xl bg-neutral-950/90 border border-neutral-800 hover:border-amber-500/40 transition-colors">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-neutral-700 bg-neutral-900 text-amber-500 focus:ring-amber-500/40 cursor-pointer shrink-0 accent-amber-500"
                />
                <span className="text-xs text-neutral-300 leading-relaxed">
                  Dichiaro di aver letto e accettato la{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('privacy-termini')}
                    className="text-amber-400 underline hover:text-amber-300 font-semibold cursor-pointer"
                  >
                    Privacy Policy &amp; Termini e Condizioni
                  </button>{' '}
                  (Reg. UE 2016/679 GDPR) per l&apos;invio della richiesta di preventivo e la gestione della prenotazione. <span className="text-amber-400">*</span>
                </span>
              </label>
            </div>

            {formError && (
                  <div role="alert" aria-live="assertive" className="p-3.5 rounded-xl bg-red-950/80 border border-red-500/40 text-red-300 text-xs font-mono flex items-center gap-2">
                    <Info className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Nome & Cognome / Nome d'Arte (shown for new clients or logged-in users) */}
                {(currentUser || checkoutAuthMode === 'register') && (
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
                )}

                {/* Email & Telefono / Password */}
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

                  {(currentUser || checkoutAuthMode === 'register') ? (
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
                  ) : (
                    <StudioInput
                      id="field-checkout-password-login"
                      label="Password Account *"
                      type="password"
                      required
                      placeholder="••••••"
                      value={checkoutPassword}
                      onChange={(e) => {
                        setCheckoutPassword(e.target.value);
                        setFormError('');
                      }}
                      leftIcon={<Lock className="w-4 h-4" />}
                    />
                  )}
                </div>

                {!currentUser && checkoutAuthMode === 'register' && (
                  <StudioInput
                    id="field-checkout-password-register"
                    label="Crea Password Account (min 6 caratteri) *"
                    type="password"
                    required
                    placeholder="Scegli una password per il tuo account"
                    value={checkoutPassword}
                    onChange={(e) => {
                      setCheckoutPassword(e.target.value);
                      setFormError('');
                    }}
                    leftIcon={<Lock className="w-4 h-4" />}
                  />
                )}

                {/* Scelta Microfono Vocale per la Sessione (Interactive Mic Locker) */}
                <div className="space-y-2.5 text-left p-5 rounded-xl bg-[#0A0A0B] border border-white/10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
                      <Mic2 className="w-4 h-4" />
                      <span>Scegli il Tipo di Microfono per la Sessione</span>
                    </label>
                    <span className="inline-flex items-center text-[10px] font-mono text-emerald-400 font-bold px-2.5 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                      MICROFONO INCLUSO NELLA SESSIONE
                    </span>
                  </div>
                  
                  <div className="p-3 rounded-lg bg-[#111113] border border-white/10 text-[11px] text-neutral-300 font-light space-y-1">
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
                          className={`p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                            isSelected 
                              ? 'border-amber-400 bg-amber-500/10'
                              : 'border-white/10 bg-[#111113] hover:border-white/20 text-neutral-300'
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
                              <span className="text-neutral-500">Capsula Studio: <strong className="text-neutral-300">Inclusa</strong></span>
                              <span className="text-[9px] text-amber-400/80">Incluso nella richiesta</span>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => handleToggleMicPreview(e, mic.id)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono flex items-center gap-1.5 transition-colors cursor-pointer border ${
                                playingMicId === mic.id
                                  ? 'bg-amber-400 text-black font-bold border-amber-400 animate-pulse'
                                  : 'bg-[#0A0A0B] hover:bg-white/[0.04] text-neutral-300 hover:text-white border-white/10 hover:border-amber-400/50'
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-white/10 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 text-sm text-white placeholder-neutral-600 outline-none transition-colors resize-none"
                  />
                </div>

                {/* Mobile Preview Summary (Visible only on < lg screens, no prices shown before quote generation) */}
                <div className="lg:hidden p-4 rounded-xl bg-[#0A0A0B] border border-white/10 flex items-center justify-between gap-3 text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-neutral-400 block uppercase">
                      Preventivo Personalizzato
                    </span>
                    <span className="text-sm font-heading font-black text-amber-400">
                      Calcolato al prossimo passo
                    </span>
                  </div>
                  <div className="text-right text-[11px] text-neutral-300">
                    <span className="block font-semibold text-white">{currentServiceObj.title}</span>
                    <span className="text-neutral-400">{oraPreferita} ({formatDurationLabel(effectiveHours)})</span>
                  </div>
                </div>

                {/* Submit Button: generates automatic personalized quote on-site */}
                <StudioButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isSubmitting}
                  className="w-full mt-2"
                >
                  <span>Richiedi Preventivo</span>
                  <Send className="w-4 h-4 ml-1" />
                </StudioButton>

              </div>

              {/* Right: Live Summary Card & Official Rates */}
              <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-28 self-start">
                
                {/* Dynamic Selection Summary Card */}
                <div className="p-6 rounded-2xl bg-[#111113] border border-white/10 relative">
                  <span className="text-[11px] font-mono tracking-widest uppercase text-amber-400 block mb-1">
                    RIEPILOGO DELLA SESSIONE
                  </span>
                  
                  <h3 className="font-heading font-bold text-xl text-white mb-4">
                    La Tua Prenotazione
                  </h3>

                  <div className="p-4 rounded-xl bg-[#0A0A0B] border border-white/10 space-y-3 mb-4">
                    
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
                    <div className="flex justify-between items-center text-xs pt-1 border-t border-neutral-800/80" role="status" aria-live="polite">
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

                    {/* Quote status (no upfront prices or discount codes shown before Master sets quote) */}
                    <div className="pt-2 border-t border-neutral-800 space-y-2 text-xs font-mono">
                      <div className="flex justify-between text-neutral-400">
                        <span>Servizio selezionato:</span>
                        <span className="text-white font-bold">{currentServiceObj.title}</span>
                      </div>
                      <div className="flex justify-between text-neutral-400">
                        <span>Microfono:</span>
                        <span className="text-emerald-400 font-bold">{selectedMicObj.name}</span>
                      </div>
                      {discountCalculation.valid && (
                        <div className="flex justify-between text-emerald-400">
                          <span>Codice Promo ({appliedVoucherCode}):</span>
                          <span className="font-bold">Attivo</span>
                        </div>
                      )}
                      <div className="pt-2 border-t border-neutral-800/80 flex justify-between items-baseline">
                        <span className="text-xs uppercase text-neutral-300 font-bold">
                          Preventivo:
                        </span>
                        <span className="text-sm font-heading font-bold text-amber-400">
                          Automatico su misura
                        </span>
                      </div>
                    </div>

                  </div>

                  <div className="text-[11px] text-neutral-400 space-y-1.5 font-light">
                    <p className="flex items-center gap-1.5 text-neutral-300">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Richiesta di preventivo 100% gratuita e senza impegno.</span>
                    </p>
                    <p className="flex items-center gap-1.5 text-neutral-300">
                      <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Confermi sul sito con il tuo account e ricevi l&apos;email con i metodi di pagamento.</span>
                    </p>
                  </div>
                </div>

              </div>

            </div>

          </form>
        )}

      </div>

    </div>
  );
};
