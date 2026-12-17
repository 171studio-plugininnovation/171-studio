import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft, Cpu, Sparkles, Zap, Flame, Shield, Sliders, Download,
  Check, Mail, Star, Heart, MessageSquare, ExternalLink, FileArchive,
  CheckCircle2, Send, Lock, Bug, ChevronDown, ChevronUp, Eye, X, Layers,
  Award, Gift, Clock, Calendar, ArrowRight, Filter, Search, Radio
} from 'lucide-react';
import { PageId } from '../types';
import { useStudio } from '../context/StudioContext';
import { PluginItem, STUDIO_PAYPAL_EMAIL, PluginDonationRecord } from '../types/cms';
import { getPayPalDonationUrl, getPayPalMeUrl, triggerPluginZipFileDownload } from '../utils/emailService';
import { getAssetUrl } from '../utils/assetPath';
import { isSafeExternalUrl } from '../utils/security';
import { HardwareTiltCard } from './HardwareTiltCard';
import { PluginDetailPage } from './PluginDetailPage';
import { RackPluginCard } from './RackPluginCard';

interface PluginsPageProps {
  onNavigate: (page: PageId, pluginId?: string | null) => void;
  selectedPluginId?: string | null;
  onSelectPlugin?: (id: string | null) => void;
}

export const PluginsPage: React.FC<PluginsPageProps> = ({ 
  onNavigate,
  selectedPluginId,
  onSelectPlugin
}) => {
  const [localSelectedPluginId, setLocalSelectedPluginId] = useState<string | null>(null);
  const activePluginId = selectedPluginId !== undefined ? selectedPluginId : localSelectedPluginId;

  const handleSelectPlugin = (id: string | null) => {
    if (onSelectPlugin) {
      onSelectPlugin(id);
    } else {
      setLocalSelectedPluginId(id);
      if (id) {
        window.location.hash = `plugin/${id}`;
      } else {
        window.location.hash = 'plugin-innovation';
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const {
    siteContent,
    downloadPlugin,
    currentUser,
    openAuthModal,
    pluginFeedbacks,
    addPluginFeedback,
    pluginDonations,
    createPluginDonation,
    confirmPluginDonationPayPal,
    getUserCumulativeDonations,
    visitorCount,
    liveOnlineCount,
    favoritePluginIds,
    toggleFavoritePlugin,
    isPluginFavorite,
  } = useStudio();

  const [downloadSuccessId, setDownloadSuccessId] = useState<string | null>(null);
  const [thankYouPlugin, setThankYouPlugin] = useState<PluginItem | null>(null);
  const [thankYouPlatform, setThankYouPlatform] = useState<'win' | 'mac'>('win');
  const [announcementPluginId, setAnnouncementPluginId] = useState<string>('all');
  const [expandedChangelogIds, setExpandedChangelogIds] = useState<Record<string, boolean>>({});
  const [isAnnouncementsCollapsed, setIsAnnouncementsCollapsed] = useState<boolean>(true);

  // Solamente i 4 plugin cardine interessati dalle novità e attivi per il download
  const UPDATED_CORE_PLUGIN_IDS = ['plugin-realtune', 'plugin-easyvoice', 'plugin-cleanreso', 'plugin-perfectpre'];

  const toggleChangelog = (id: string) => {
    setExpandedChangelogIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAllChangelogs = () => {
    const allExpanded = UPDATED_CORE_PLUGIN_IDS.every((id) => !!expandedChangelogIds[id]);
    const nextVal = !allExpanded;
    const nextMap: Record<string, boolean> = {};
    UPDATED_CORE_PLUGIN_IDS.forEach((id) => {
      nextMap[id] = nextVal;
    });
    setExpandedChangelogIds(nextMap);
  };

  // Early Supporter Lifetime Pass & Verified PayPal Donation State
  const [activeDonation, setActiveDonation] = useState<PluginDonationRecord | null>(null);
  const [donationTxInput, setDonationTxInput] = useState('');
  const [donationTxError, setDonationTxError] = useState<string | null>(null);
  const [donationTxSuccess, setDonationTxSuccess] = useState<string | null>(null);
  const [isVerifyingDonation, setIsVerifyingDonation] = useState(false);
  const [donorEmailInput, setDonorEmailInput] = useState('');
  const [showDonationModal, setShowDonationModal] = useState(false);

  // Expanded technologies state for each plugin (all open by default so user can read everything)
  const [expandedTechPluginId, setExpandedTechPluginId] = useState<Record<string, boolean>>({
    'plugin-realtune': true,
    'plugin-easyvoice': true,
    'plugin-cleanreso': true,
    'plugin-perfectpre': true,
  });

  // Expanded changelog state for each plugin (EasyVoice, SpaceLuxe and RealTune open by default)
  const [expandedChangelogPluginId, setExpandedChangelogPluginId] = useState<Record<string, boolean>>({
    'plugin-realtune': true,
    'plugin-easyvoice': true,
    'plugin-cleanreso': true,
    'plugin-perfectpre': true,
  });

  // Modal for previewing hardware GUI snapshot
  const [previewModalImage, setPreviewModalImage] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'vocal' | 'dynamics' | 'saturation' | 'spatial' | 'favorites'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'downloads' | 'name'>('featured');

  // Feedback form state on the post-download page
  const [rating, setRating] = useState<number>(5);
  const [dawUsed, setDawUsed] = useState<string>('Ableton Live');
  const [feedbackComment, setFeedbackComment] = useState<string>('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);
  const [showSuiteDetails, setShowSuiteDetails] = useState<boolean>(false);

  // Donation amount state (20 € default for Early Supporter Lifetime Pass, or custom amount)
  const [selectedDonationAmount, setSelectedDonationAmount] = useState<number | 'custom'>(20);
  const [customDonationInput, setCustomDonationInput] = useState<string>('5');

  // Cumulative donations tracking for the active user / email
  const targetEmailForDonation = (currentUser?.email || donorEmailInput || '').trim().toLowerCase();
  const cumulativeStats = getUserCumulativeDonations(targetEmailForDonation);

  // Memoized filtered and sorted plugin catalog
  const filteredPlugins = useMemo(() => {
    return siteContent.plugins
      .filter((plugin) => {
        // Search query match
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = plugin.name.toLowerCase().includes(q);
          const matchDesc = plugin.description.toLowerCase().includes(q);
          const matchBadge = plugin.badge.toLowerCase().includes(q);
          const matchTech = plugin.technologies?.some((t) => t.toLowerCase().includes(q));
          if (!matchName && !matchDesc && !matchBadge && !matchTech) return false;
        }

        // Category match
        if (categoryFilter === 'all') return true;
        if (categoryFilter === 'favorites') return isPluginFavorite(plugin.id);
        if (categoryFilter === 'vocal') return ['plugin-realtune', 'plugin-easyvoice'].includes(plugin.id);
        if (categoryFilter === 'saturation') return ['plugin-perfectpre'].includes(plugin.id);
        if (categoryFilter === 'dynamics') return ['plugin-cleanreso'].includes(plugin.id);
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'downloads') return (b.downloadCount || 0) - (a.downloadCount || 0);
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        // featured: new releases first
        if (a.isNewRelease && !b.isNewRelease) return -1;
        if (!a.isNewRelease && b.isNewRelease) return 1;
        return 0;
      });
  }, [siteContent.plugins, searchQuery, categoryFilter, favoritePluginIds, sortBy, isPluginFavorite]);

  if (activePluginId) {
    return (
      <PluginDetailPage
        pluginId={activePluginId}
        onBack={() => handleSelectPlugin(null)}
        onSelectPlugin={handleSelectPlugin}
        onNavigate={onNavigate}
      />
    );
  }

  const getEffectiveDonationAmount = (): number => {
    if (selectedDonationAmount === 'custom') {
      const parsed = parseFloat(customDonationInput.replace(',', '.'));
      return isNaN(parsed) || parsed <= 0 ? 5 : Math.max(1, Math.round(parsed * 100) / 100);
    }
    return typeof selectedDonationAmount === 'number' ? selectedDonationAmount : 20;
  };

  const benefitIcons = [Flame, Zap, Sliders, Shield];
  const dynamicBenefits = siteContent.pluginBenefits && siteContent.pluginBenefits.length > 0
    ? siteContent.pluginBenefits
    : [
        {
          id: 'ben-1',
          tag: 'ANALOG TONE DSP',
          title: 'Calore Analogico & Dinamica Trasparente',
          desc: 'Algoritmi modellati su trasformatori e stadi valvolari vintage con simulazione armonica pari/dispari, donando spessore e calore immediato alle registrazioni vocali senza artefatti digitali duri.',
        },
        {
          id: 'ben-2',
          tag: 'LOW CPU USAGE',
          title: 'Zero Latenza per Tracking Live',
          desc: "Codice C++ / DSP ultra-ottimizzato per consentire all'artista di cantare e registrarsi in tempo reale con il plugin attivo in cuffia senza alcun ritardo percepibile, ideale sia in tracking che su progetti con oltre 80 tracce.",
        },
        {
          id: 'ben-3',
          tag: 'STREAMLINED UI',
          title: 'Workflow Immediato a Zero Distrazioni',
          desc: 'Interfacce essenziali pensate per chi fa musica: macro-controlli calibrati su sweet-spot acustici testati in studio. Meno tempo a cercare frequenze, più tempo a creare hit.',
        },
        {
          id: 'ben-4',
          tag: 'REAL-WORLD TESTED',
          title: 'Calibrati sul Campo a 171 Studio',
          desc: 'Ogni preset e curva di risposta è stata scolpita direttamente sulle sessioni reali del nostro studio a Messina, testata su voci rap, trap, pop e acustiche.',
        },
      ];


  const handleDownload = (plugin: PluginItem, platform: 'win' | 'mac' = 'win') => {
    if (!currentUser) {
      openAuthModal(`Registrazione obbligatoria: crea un account gratuito in 10 secondi per scaricare il pacchetto .ZIP di "${plugin.name}" (${platform === 'mac' ? 'macOS Universal' : 'Windows 64-bit'}).`);
      return;
    }

    const success = downloadPlugin(plugin.id, platform);
    if (success) {
      setDownloadSuccessId(`${plugin.id}-${platform}`);
      setFeedbackSubmitted(false);
      setFeedbackComment('');
      setRating(5);
      setThankYouPlatform(platform);
      // Open the dedicated post-download Thank You, Feedback & Free Donation page
      const isMac = platform === 'mac';
      setThankYouPlugin({
        ...plugin,
        name: `${plugin.name} (${isMac ? 'macOS' : 'Windows 64-bit'})`,
        zipFileName: isMac
          ? (plugin.macZipFileName || `${plugin.name.replace(/\s+/g, '_')}_Mac.zip`)
          : (plugin.zipFileName || `${plugin.name.replace(/\s+/g, '_')}_Win64.zip`),
        zipFileSize: isMac ? (plugin.macZipFileSize || '15 MB') : (plugin.zipFileSize || '14.2 MB'),
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal('Accedi o registrati per lasciare una recensione e votare i plugin di 171 Studio.');
      return;
    }
    if (!thankYouPlugin || !feedbackComment.trim()) return;

    addPluginFeedback({
      pluginId: thankYouPlugin.id,
      pluginName: thankYouPlugin.name,
      rating,
      dawUsed,
      comment: feedbackComment.trim(),
    });

    setFeedbackSubmitted(true);
    setFeedbackComment('');
  };

  const handleStartDonation = (explicitAmount?: number) => {
    const finalAmount = explicitAmount !== undefined ? explicitAmount : getEffectiveDonationAmount();
    const emailToUse = (currentUser?.email || donorEmailInput).trim().toLowerCase();
    if (!emailToUse && !currentUser) {
      openAuthModal('Accedi o registrati per associare le donazioni e il Badge Early Supporter Lifetime Pass al tuo account');
      return;
    }

    const newDonation = createPluginDonation({
      amount: Math.max(1, finalAmount),
      currency: 'EUR',
      userEmail: emailToUse || undefined,
      userName: currentUser?.name || undefined,
    });

    setActiveDonation(newDonation);
    setDonationTxInput('');
    setDonationTxError(null);
    setDonationTxSuccess(null);

    if (newDonation.paypalPaymentUrl) {
      window.open(newDonation.paypalPaymentUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleVerifyDonationTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDonation) return;

    const rawTx = donationTxInput.trim();
    if (!rawTx || rawTx.length < 5) {
      setDonationTxError('Inserisci un codice transazione o ID ricevuta PayPal valido (almeno 5 caratteri).');
      return;
    }

    setIsVerifyingDonation(true);
    setDonationTxError(null);

    try {
      const confirmed = confirmPluginDonationPayPal(activeDonation.id, rawTx, activeDonation.amount);
      if (confirmed) {
        setActiveDonation(confirmed);
        setDonationTxSuccess(
          confirmed.isEarlySupporterPass
            ? `🎉 Donazione convalidata con successo! Traguardo raggiunto: il Badge "🌟 EARLY SUPPORTER — LIFETIME PASS" è ora ATTIVO sul tuo account (${confirmed.userEmail}) con accesso a vita a tutti i futuri plugin e aggiornamenti DSP!`
            : `🎉 Donazione #${confirmed.donationCode} (€${confirmed.amount.toFixed(2)}) convalidata con successo! Grazie per il supporto, le donazioni sono cumulabili: al raggiungimento di 20$ (o 20€) sbloccherai automaticamente tutti i plugin a vita!`
        );
      } else {
        setDonationTxError('Impossibile verificare la donazione.');
      }
    } catch (err: any) {
      setDonationTxError(err.message || 'Errore nella convalida della transazione PayPal.');
    } finally {
      setIsVerifyingDonation(false);
    }
  };

  // POST-DOWNLOAD DEDICATED PAGE: "Grazie per aver scaricato <Nome del Plugin>" + Feedback + Free PayPal Donation
  if (thankYouPlugin) {
    const effectivePaypalEmail = siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL;
    const currentDonationAmount = getEffectiveDonationAmount();
    const donationUrl = getPayPalDonationUrl(currentDonationAmount, thankYouPlugin.name, effectivePaypalEmail);
    const paypalMeLink = getPayPalMeUrl(currentDonationAmount);
    const zipName =
      thankYouPlugin.zipFileName ||
      `${thankYouPlugin.name.replace(/\s+/g, '_')}_VST3_AU_Installer.zip`;

    const relatedFeedbacks = pluginFeedbacks.filter(
      (f) => f.pluginId === thankYouPlugin.id || f.pluginName === thankYouPlugin.name
    );

    return (
      <div className="relative z-10 w-full min-h-[calc(100vh-5rem)] pt-28 pb-20 px-4 sm:px-8 max-w-4xl mx-auto bg-[#0A0A0A] text-[#EDEDEB]">
        {/* Top back bar */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <button
            type="button"
            onClick={() => setThankYouPlugin(null)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#141414] border border-white/[0.12] text-[#888885] hover:text-[#EDEDEB] hover:border-[#FF4D00] text-xs font-mono uppercase tracking-wider switch-transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Torna al Catalogo Plugin</span>
          </button>

          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Download .ZIP Avviato ({zipName})</span>
          </span>
        </div>

        {/* Main Thank You Hero Card */}
        <div className="p-8 sm:p-10 bg-[#141414] border border-[#FF4D00]/50 space-y-8 relative">

          {/* Header & Core Message */}
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <div className="w-16 h-16 bg-[#0A0A0A] border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto">
              <Download className="w-8 h-8" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#0A0A0A] border border-[#FF4D00]/40 text-[#FF4D00] text-[11px] font-mono font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#FF4D00]" />
              <span>171PluginInnovation • FREE DOWNLOAD</span>
            </span>

            <h1 className="text-2xl sm:text-4xl font-display font-bold text-[#EDEDEB] leading-tight">
              Grazie per aver scaricato{' '}
              <span className="text-[#FF4D00]">"{thankYouPlugin.name}"</span>!
            </h1>

            <div className="p-5 bg-[#0A0A0A] border border-white/[0.12] text-sm sm:text-base text-[#B5B5B0] leading-relaxed font-sans space-y-2">
              <p>
                La suite 171PluginInnovation è attualmente in <strong className="text-[#EDEDEB]">Early Access di Development gratuito</strong>: questo permette alla community di testare sul campo gli algoritmi DSP e aiutarci a renderli sempre più precisi, musicali e potenti.
              </p>
              <p className="text-[#FF4D00] font-medium">
                Con una donazione di <strong>20$ (o 20€)</strong> diventi <strong>Early Supporter</strong> con <strong>Accesso a Vita</strong> a ogni plugin futuro. Inoltre, chi invia feedback e bug verificati riceverà <strong>buoni sconto e plugin commerciali gratis</strong>!
              </p>
            </div>

            {/* Direct ZIP Re-download Bar */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => triggerPluginZipFileDownload(thankYouPlugin, thankYouPlatform)}
                className="px-4 py-2 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#EDEDEB] border border-white/[0.12] hover:border-[#FF4D00] text-xs font-mono flex items-center gap-2 switch-transition cursor-pointer"
              >
                <FileArchive className="w-4 h-4 text-[#FF4D00]" />
                <span>Il download non è partito? Riscarica {zipName} ({thankYouPlugin.zipFileSize || '14.2 MB'})</span>
              </button>
            </div>
          </div>

          {/* Two Columns: 1. Leave Feedback | 2. Free PayPal Donation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-white/[0.12]">
            
            {/* Column 1: Feedback Form */}
            <div className="p-6 bg-[#0A0A0A] border border-white/[0.12] space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-[#141414] border border-[#FF4D00]/40 flex items-center justify-center text-[#FF4D00]">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF4D00] font-bold block">
                    MIGLIORAMENTO CONTINUO DSP
                  </span>
                  <h3 className="text-lg font-display font-bold text-[#EDEDEB]">
                    Lascia il tuo Feedback sul Plugin
                  </h3>
                </div>
              </div>

              {!currentUser ? (
                <div className="p-6 bg-[#141414] border border-[#FF4D00]/40 text-center space-y-3.5">
                  <div className="w-12 h-12 bg-[#0A0A0A] border border-[#FF4D00]/40 text-[#FF4D00] flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-display font-bold text-[#EDEDEB] uppercase tracking-wider">
                      Recensioni Riservate agli Utenti Registrati
                    </h4>
                    <p className="text-xs font-mono text-[#888885] max-w-sm mx-auto leading-relaxed">
                      Per garantire recensioni autentiche e affidabili da parte della community di artisti e produttori, è necessario aver effettuato l'accesso o la registrazione gratuita a 171 Studio.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAuthModal('Accedi o registrati per lasciare una recensione e votare i plugin di 171 Studio.')}
                    className="px-5 py-2.5 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono font-bold text-xs uppercase tracking-wider switch-transition cursor-pointer"
                  >
                    Accedi o Registrati per Valutare
                  </button>
                  <div className="pt-2 border-t border-white/[0.12]">
                    <button
                      type="button"
                      onClick={() => onNavigate('il-mio-account')}
                      className="text-[11px] font-mono text-[#888885] hover:text-[#FF4D00] flex items-center justify-center gap-1.5 mx-auto switch-transition cursor-pointer"
                    >
                      <Bug className="w-3.5 h-3.5 text-[#E52521]" />
                      <span>Hai riscontrato un bug o anomalia? <strong>Segnala nel Tuo Account ➔</strong></span>
                    </button>
                  </div>
                </div>
              ) : feedbackSubmitted ? (
                <div className="p-6 bg-[#141414] border border-emerald-500/40 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <h4 className="text-base font-display font-bold text-[#EDEDEB]">
                    Grazie mille per il tuo feedback!
                  </h4>
                  <p className="text-xs font-mono text-[#B5B5B0]">
                    Il tuo commento su <strong className="text-[#EDEDEB]">{thankYouPlugin.name}</strong> è stato registrato dal team di sviluppo 171 Studio.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFeedbackSubmitted(false)}
                    className="mt-2 px-3 py-1.5 bg-[#0A0A0A] border border-white/[0.12] text-[#FF4D00] text-xs font-mono hover:underline cursor-pointer"
                  >
                    Invia un altro suggerimento
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitFeedback} className="space-y-4 text-xs font-mono">
                  {/* Verified user badge */}
                  <div className="p-2.5 bg-[#141414] border border-white/[0.12] flex items-center justify-between text-[11px]">
                    <span className="text-[#888885]">Recensione di:</span>
                    <strong className="text-[#FF4D00] font-bold truncate ml-2">{currentUser.name} ({currentUser.email})</strong>
                  </div>

                  {/* Reward callout */}
                  <div className="p-2.5 bg-[#141414] border border-[#FF4D00]/40 text-[11px] text-[#B5B5B0] flex items-start gap-2">
                    <Gift className="w-4 h-4 text-[#FF4D00] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#EDEDEB]">Programma Tester &amp; Bug Hunter:</strong> Invia un feedback con dettagli tecnici o problemi reali riscontrati. Se confermati, riceverai nel tuo account <strong className="text-[#FF4D00]">buoni sconto studio</strong> e <strong className="text-[#FF4D00]">licenze gratuite per i futuri plugin commerciali</strong>!
                    </span>
                  </div>

                  <div>
                    <label className="block text-[#888885] uppercase mb-1.5">
                      Valutazione Qualità Sonora &amp; CPU:
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className={`p-2 border switch-transition cursor-pointer flex items-center gap-1 ${
                            rating >= star
                              ? 'bg-[#FF4D00]/15 border-[#FF4D00] text-[#FF4D00]'
                              : 'bg-[#141414] border-white/[0.12] text-[#888885]'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${rating >= star ? 'fill-[#FF4D00]' : ''}`} />
                        </button>
                      ))}
                      <span className="ml-2 text-[#FF4D00] font-bold">{rating}/5 Stelle</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#888885] uppercase mb-1">
                      DAW Utilizzata:
                    </label>
                    <select
                      value={dawUsed}
                      onChange={(e) => setDawUsed(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#141414] border border-white/[0.12] text-[#EDEDEB] outline-none focus:border-[#FF4D00]"
                    >
                      <option value="Ableton Live">Ableton Live</option>
                      <option value="FL Studio">FL Studio</option>
                      <option value="Logic Pro">Logic Pro</option>
                      <option value="Pro Tools">Pro Tools</option>
                      <option value="Cubase / Nuendo">Cubase / Nuendo</option>
                      <option value="Studio One">Studio One</option>
                      <option value="Reaper">Reaper</option>
                      <option value="Altra DAW">Altra DAW</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#888885] uppercase mb-1">
                      Il tuo Feedback, impressioni o funzioni che vorresti vedere *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder={`Come ti trovi con ${thankYouPlugin.name}? Hai suggerimenti per il prossimo aggiornamento?`}
                      className="w-full px-3.5 py-2.5 bg-[#141414] border border-white/[0.12] text-[#EDEDEB] outline-none focus:border-[#FF4D00] resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 switch-transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Invia Feedback a 171 Studio</span>
                  </button>

                  <div className="pt-2 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-[#888885]">
                    <span>Hai riscontrato un bug o un crash?</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('il-mio-account')}
                      className="text-[#FF4D00] hover:underline flex items-center gap-1 font-bold cursor-pointer"
                    >
                      <Bug className="w-3 h-3 text-[#E52521]" />
                      <span>Report Plugin Bug ➔</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Column 2: Early Supporter Lifetime Pass & PayPal Donation */}
            <div className="p-6 bg-[#0A0A0A] border border-[#FF4D00]/50 flex flex-col justify-between space-y-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 px-3 py-1 bg-[#FF4D00] text-[#0A0A0A] font-mono font-bold text-[9px] uppercase tracking-widest">
                LIFETIME PASS DISPONIBILE
              </div>

              <div className="space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-[#141414] border border-[#FF4D00]/40 flex items-center justify-center text-[#FF4D00]">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF4D00] font-bold block">
                      DIVENTA UN EARLY SUPPORTER
                    </span>
                    <h3 className="text-lg font-display font-bold text-[#EDEDEB]">
                      Supporta lo Sviluppo &amp; Accesso a Vita
                    </h3>
                  </div>
                </div>

                {currentUser?.isEarlySupporter ? (
                  <div className="p-4 bg-[#141414] border border-[#FF4D00]/60 space-y-2.5">
                    <div className="flex items-center gap-2 text-[#FF4D00] font-bold text-xs uppercase font-mono">
                      <Award className="w-4 h-4 shrink-0" />
                      <span>🌟 BADGE EARLY SUPPORTER ATTIVO</span>
                    </div>
                    <p className="text-xs text-[#B5B5B0] leading-relaxed font-sans">
                      Il tuo account (<strong className="text-[#EDEDEB]">{currentUser.email}</strong>) dispone del <strong className="text-[#EDEDEB]">Lifetime Supporter Pass</strong> convalidato. Hai accesso garantito a vita a ogni singolo plugin commerciale, aggiornamento ed espansione DSP di 171PluginInnovation!
                    </p>
                    <div className="p-2.5 bg-[#0A0A0A] border border-white/[0.12] flex items-center justify-between text-xs font-mono">
                      <span className="text-[#888885]">Totale donazioni registrate:</span>
                      <strong className="text-[#FF4D00] font-bold">€{cumulativeStats.totalDonated.toFixed(2)}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('il-mio-account')}
                      className="w-full py-2 px-3 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono font-bold text-xs uppercase tracking-wider switch-transition cursor-pointer"
                    >
                      Visualizza il Tuo Badge in "Il Mio Account" ➔
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Callout box: 20$ Cumulative Lifetime Pass */}
                    <div className="p-3.5 bg-[#141414] border border-[#FF4D00]/40 text-xs font-mono space-y-2 text-[#EDEDEB]">
                      <div className="font-bold text-[#FF4D00] uppercase tracking-wide flex items-center gap-1.5">
                        <Award className="w-4 h-4 shrink-0" />
                        <span>Donazioni Cumulabili verso il Lifetime Pass:</span>
                      </div>
                      <p className="text-[11.5px] text-[#B5B5B0] leading-relaxed font-sans">
                        <strong className="text-[#EDEDEB]">Grazie per il supporto, le donazioni sono cumulabili: quando arriverai a 20 dollari (o 20€) sbloccherai tutti i plugin</strong> a vita, inclusi aggiornamenti futuri ed espansioni commerciali!
                      </p>

                      {/* Cumulative Progress Tracker */}
                      <div className="pt-1 space-y-1.5 border-t border-white/[0.12]">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-[#888885]">
                            Donato finora: <strong className="text-[#FF4D00] font-bold">€{cumulativeStats.totalDonated.toFixed(2)}</strong> / €20.00
                          </span>
                          <span className="text-[#FF4D00] font-bold">
                            {cumulativeStats.remainingForLifetime <= 0
                              ? '🌟 100% (Pass Sbloccato!)'
                              : `Mancano €${cumulativeStats.remainingForLifetime.toFixed(2)}`}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-[#0A0A0A] border border-white/[0.12] overflow-hidden">
                          <div
                            className="h-full bg-[#FF4D00] transition-all duration-300"
                            style={{
                              width: `${Math.min(100, Math.round((cumulativeStats.totalDonated / 20) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Early Access Development Explanation */}
                    <p className="text-xs text-[#888885] leading-relaxed font-sans">
                      Il fatto che la suite sia attualmente scaricabile gratis fa parte del nostro <strong className="text-[#EDEDEB]">Early Access di Development</strong>. Questa apertura permette lo sviluppo di plugin <strong className="text-[#EDEDEB]">sempre più precisi e potenti</strong> grazie ai feedback e ai test sul campo della community.
                    </p>

                    {/* Rewards for verified feedback */}
                    <div className="p-3 bg-[#141414] border border-emerald-500/40 text-[11px] font-mono text-emerald-400 space-y-1">
                      <div className="font-bold uppercase tracking-wider flex items-center gap-1.5 text-emerald-400">
                        <Gift className="w-3.5 h-3.5 shrink-0" />
                        <span>Premi per Feedback Verificati:</span>
                      </div>
                      <p className="text-[#B5B5B0] leading-relaxed">
                        Gli account registrati che forniranno feedback tecnici verificati con problemi reali riscontrati nelle DAW verranno ricompensati con <strong className="text-[#EDEDEB]">buoni sconto studio</strong> e <strong className="text-[#EDEDEB]">copie gratuite dei futuri plugin commerciali</strong>!
                      </p>
                    </div>

                    {/* Preset & Custom Donation Selection */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[10px] font-mono uppercase text-[#888885] block">
                        Seleziona importo o Donazione Libera:
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                        {[
                          { label: '20 € (Lifetime)', val: 20 },
                          { label: '10 €', val: 10 },
                          { label: '5 €', val: 5 },
                          { label: 'Donazione Libera', val: 'custom' as const },
                        ].map((opt) => {
                          const isSel = selectedDonationAmount === opt.val;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => setSelectedDonationAmount(opt.val)}
                              className={`py-2 px-1 border font-bold text-center switch-transition cursor-pointer ${
                                isSel
                                  ? 'bg-[#FF4D00] text-[#0A0A0A] border-[#FF4D00]'
                                  : 'bg-[#141414] text-[#888885] border-white/[0.12] hover:border-[#FF4D00]/60 hover:text-[#EDEDEB]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom Amount Input Field */}
                      {selectedDonationAmount === 'custom' && (
                        <div className="p-3 bg-[#141414] border border-[#FF4D00]/40 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono text-[#FF4D00] font-bold uppercase shrink-0">
                            Importo Libero (€):
                          </span>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={customDonationInput}
                            onChange={(e) => setCustomDonationInput(e.target.value)}
                            placeholder="es. 5, 15, 25..."
                            className="flex-1 min-w-[90px] px-3 py-1.5 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] font-mono text-xs focus:border-[#FF4D00] focus:outline-none"
                          />
                          <div className="flex gap-1 shrink-0">
                            {[3, 5, 10, 15, 25].map((presetVal) => (
                              <button
                                key={presetVal}
                                type="button"
                                onClick={() => setCustomDonationInput(presetVal.toString())}
                                className="px-2 py-1 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[10px] font-mono text-[#888885] hover:text-[#FF4D00] border border-white/[0.12] switch-transition cursor-pointer"
                              >
                                {presetVal}€
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {!currentUser?.isEarlySupporter && (
                <div className="space-y-3 pt-2 border-t border-white/[0.12]">
                  {activeDonation ? (
                    <div className="p-3.5 bg-[#141414] border border-[#FF4D00]/60 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#FF4D00] font-bold">DONAZIONE #{activeDonation.donationCode}</span>
                        <span className="text-[#EDEDEB] font-bold">€{activeDonation.amount.toFixed(2)}</span>
                      </div>
                      <p className="text-[11px] text-[#B5B5B0] font-sans leading-relaxed">
                        Hai completato la donazione su PayPal? Inserisci il <strong className="text-[#EDEDEB]">Codice Transazione / ID Ricevuta PayPal</strong> per convalidarla istantaneamente e aggiornare il tuo cumulo:
                      </p>

                      {donationTxError && (
                        <div className="p-2 bg-[#E52521]/10 border border-[#E52521]/50 text-[11px] font-mono text-[#E52521]">
                          {donationTxError}
                        </div>
                      )}

                      {donationTxSuccess ? (
                        <div className="p-3 bg-[#0A0A0A] border border-emerald-500/60 text-xs font-mono text-emerald-400 space-y-2">
                          <p className="font-bold">{donationTxSuccess}</p>
                          <button
                            type="button"
                            onClick={() => onNavigate('il-mio-account')}
                            className="w-full py-2 px-3 bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-emerald-400 cursor-pointer switch-transition"
                          >
                            Visualizza il Tuo Badge in "Il Mio Account" ➔
                          </button>
                        </div>
                      ) : (
                        <form onSubmit={handleVerifyDonationTx} className="space-y-2">
                          <input
                            type="text"
                            value={donationTxInput}
                            onChange={(e) => setDonationTxInput(e.target.value)}
                            placeholder="es. 9XY81742... o ID Ricevuta PayPal"
                            className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] focus:border-[#FF4D00] text-[#EDEDEB] font-mono text-xs focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              disabled={isVerifyingDonation || !donationTxInput.trim()}
                              className="flex-1 py-2.5 px-3 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 switch-transition"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isVerifyingDonation ? 'Verifica in corso...' : 'Convalida Transazione & Aggiorna Cumulo'}</span>
                            </button>
                            {activeDonation.paypalPaymentUrl && isSafeExternalUrl(activeDonation.paypalPaymentUrl) && (
                              <a
                                href={activeDonation.paypalPaymentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="py-2.5 px-3 bg-[#0A0A0A] hover:bg-[#1A1A1A] border border-white/[0.12] text-[#888885] hover:text-[#EDEDEB] text-xs font-mono flex items-center gap-1 switch-transition"
                                title="Riapri PayPal"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </form>
                      )}
                    </div>
                  ) : (
                    <>
                      {!currentUser && (
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[#888885] uppercase block">
                            La tua Email per associare le donazioni cumulabili:
                          </label>
                          <input
                            type="email"
                            value={donorEmailInput}
                            onChange={(e) => setDonorEmailInput(e.target.value)}
                            placeholder="nome@dominio.com"
                            className="w-full px-3 py-2 bg-[#141414] border border-white/[0.12] focus:border-[#FF4D00] text-[#EDEDEB] font-mono text-xs focus:outline-none"
                          />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleStartDonation()}
                        className="w-full py-3.5 px-5 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 switch-transition cursor-pointer"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                        <span>
                          {cumulativeStats.totalDonated + getEffectiveDonationAmount() >= 20 || getEffectiveDonationAmount() >= 20
                            ? `Dona ${getEffectiveDonationAmount()} € • Sblocca Subito Tutti i Plugin a Vita!`
                            : `Dona ${getEffectiveDonationAmount()} € (Cumulabile verso i 20$)`}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>

                      <div className="flex items-center justify-between text-[11px] font-mono text-[#888885] px-1">
                        <span>PayPal Destinatario: <strong className="text-[#EDEDEB]">{effectivePaypalEmail}</strong></span>
                        <a
                          href={paypalMeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#FF4D00] hover:underline flex items-center gap-1 font-bold"
                        >
                          <span>PayPal.Me Diretto</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Community Feedbacks for this Plugin */}
          {relatedFeedbacks.length > 0 && (
            <div className="pt-6 border-t border-white/[0.12] space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF4D00] font-bold block">
                FEEDBACK DEI PRODUTTORI SU {thankYouPlugin.name.toUpperCase()} ({relatedFeedbacks.length})
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedFeedbacks.slice(0, 4).map((fb) => (
                  <div
                    key={fb.id}
                    className="p-4 bg-[#0A0A0A] border border-white/[0.12] text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-[#EDEDEB] font-mono">{fb.userName}</strong>
                      <span className="text-[#FF4D00] font-mono text-[11px]">
                        {'★'.repeat(fb.rating)}{'☆'.repeat(Math.max(0, 5 - fb.rating))} • {fb.dawUsed}
                      </span>
                    </div>
                    <p className="text-[#B5B5B0] font-light italic">"{fb.comment}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 w-full min-h-[calc(100vh-5rem)] flex flex-col justify-between pt-24 sm:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-[#0A0A0A] text-[#EDEDEB]">
      
      {/* Top Header / Breadcrumbs */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#141414] border border-white/[0.12] text-[#888885] hover:text-[#EDEDEB] hover:border-[#FF4D00] text-xs font-mono uppercase tracking-wider switch-transition group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00] cursor-pointer"
          aria-label="Torna alla Frontpage"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform duration-150" />
          <span>Torna alla Frontpage</span>
        </button>

        <span className="text-xs font-mono text-[#888885]">
          <span className="text-[#FF4D00]">171 STUDIO</span> / I Nostri Plugin (.ZIP Free Download)
        </span>
      </div>

      {/* Main Content */}
      <div className="flex flex-col gap-6 sm:gap-8">
        
        {/* Title & Introduction */}
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#141414] border border-white/[0.12] text-[#FF4D00] text-[11px] font-mono tracking-widest uppercase mb-3">
            <img
              src={getAssetUrl('/assets/171-logo-original-light.png')}
              alt="171 Studio"
              className="h-3.5 w-auto object-contain opacity-90"
            />
            <Cpu className="w-3.5 h-3.5 text-[#FF4D00]" />
            <span>{siteContent.pluginIntroBadge || 'SUITE DSP C++20 • 100% FREEWARE'}</span>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-5xl text-[#EDEDEB] tracking-tight mb-2">
            {siteContent.pluginIntroTitle || '171 Plugin Innovation'}
          </h1>

          <p className="text-xs sm:text-sm text-[#888885] font-light leading-relaxed mb-4">
            {siteContent.pluginIntroSubtitle || 'I 4 processori DSP proprietari calibrati in studio per Windows VST3 e macOS AU.'}
          </p>

          <button
            type="button"
            onClick={() => setShowSuiteDetails((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#141414] hover:bg-[#1A1A1A] border border-white/[0.12] hover:border-[#FF4D00] text-[#EDEDEB] text-[11px] font-mono uppercase tracking-wider switch-transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF4D00]" />
            <span>{showSuiteDetails ? 'Nascondi Dettagli & Vantaggi DSP' : 'Scopri Architettura & Vantaggi DSP'}</span>
          </button>
        </div>

        {/* Collapsible Suite Details & Benefits (keeps catalog front-and-center) */}
        {showSuiteDetails && (
          <div className="space-y-6">
            <div className="p-5 sm:p-6 bg-[#141414] border border-white/[0.12] space-y-3 text-xs sm:text-sm text-[#B5B5B0] font-light leading-relaxed">
              <h2 className="text-lg font-display font-bold text-[#EDEDEB] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FF4D00]" />
                <span>{siteContent.pluginAboutSectionTitle || "Cos'è 171 Plugin Innovation"}</span>
              </h2>
              <p>
                {siteContent.pluginAboutSectionText1 || "171 Plugin Innovation è la divisione di ricerca e sviluppo software di 171 Studio: musicalità analogica e precisione chirurgica nella tua DAW."}
              </p>
              <p>
                {siteContent.pluginAboutSectionText2 || 'Il nostro è un progetto gratuito: scarica liberamente i pacchetti .ZIP dei 4 plugin e lasciaci un feedback.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dynamicBenefits.map((item, idx) => {
                const Icon = benefitIcons[idx % benefitIcons.length];
                return (
                  <div
                    key={item.id || idx}
                    className="p-4 sm:p-5 bg-[#141414] border border-white/[0.12] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5 text-[#FF4D00]" />
                      <span className="text-[10px] font-mono tracking-widest text-[#FF4D00] uppercase">
                        {item.tag}
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-base text-[#EDEDEB]">{item.title}</h4>
                    <p className="text-xs text-[#888885] font-light leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Plugin Suite Catalog with Free .ZIP Download */}
        <div className="studio-scroll-reveal p-4 sm:p-8 bg-[#141414] border border-white/[0.12] relative">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-white/[0.12]">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="text-xs font-mono uppercase tracking-widest text-[#FF4D00] font-bold">
                  CATALOGO SUITE &amp; FREE DOWNLOAD (.ZIP)
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-[#EDEDEB] tracking-tight">
                Scarica Gratis i Plugin di 171 Studio
              </h3>
              <p className="text-xs sm:text-sm text-[#888885] font-light mt-1">
                Tutti i 4 strumenti DSP boutique del laboratorio 171 Studio Innovation sincronizzati alle ultime versioni compilate C++20: <strong className="text-[#EDEDEB]">171 RealTune v2.2.1</strong>, <strong className="text-[#EDEDEB]">171 EasyVoice v3.2.1</strong>, <strong className="text-[#EDEDEB]">171 CleanReso v2.3.0</strong> e <strong className="text-[#EDEDEB]">171 PerfectPre v2.2.0</strong> per Windows 64-bit e macOS Universal. Registrazione account gratuita obbligatoria per il download dei pacchetti .ZIP.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
              <span className="text-[11px] font-mono text-emerald-400 px-3 py-1.5 bg-[#0A0A0A] border border-emerald-500/40 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>VST3 + AudioUnit v2 + Standalone</span>
              </span>
              <span className="text-[11px] font-mono text-[#EDEDEB] px-3 py-1.5 bg-[#0A0A0A] border border-white/[0.12] flex items-center gap-1.5">
                <span>🍏 macOS Universal (M1-M4 &amp; Intel)</span>
              </span>
              <span className="text-[11px] font-mono text-[#EDEDEB] px-3 py-1.5 bg-[#0A0A0A] border border-white/[0.12] flex items-center gap-1.5">
                <span>🪟 Windows 64-bit</span>
              </span>
              <span className="text-[11px] font-mono text-[#FF4D00] px-3 py-1.5 bg-[#0A0A0A] border border-[#FF4D00]/40 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <Eye className="w-3.5 h-3.5 text-[#FF4D00]" />
                <span className="text-emerald-400 font-bold">{liveOnlineCount} Online Ora</span>
                <span className="text-[#888885]">•</span>
                <span>{visitorCount.toLocaleString('it-IT')} Connessioni Totali</span>
              </span>
            </div>
          </div>

          {/* Official Announcements Hub: Expandable Novelties for the 4 Core Updated Plugins */}
          {isAnnouncementsCollapsed ? (
            <div className="mb-8 p-4 bg-[#0A0A0A] border border-[#FF4D00]/50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <Sparkles className="w-4 h-4 text-[#FF4D00]" />
                <span className="font-display font-bold text-sm text-[#EDEDEB]">
                  4 Nuove Versioni Rilasciate:
                </span>
                <span className="font-mono text-xs text-[#FF4D00] hidden sm:inline">
                  RealTune v2.2.1 • EasyVoice v3.2.1 • CleanReso v2.3.0 • PerfectPre v2.2.0
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsAnnouncementsCollapsed(false)}
                className="px-3.5 py-1.5 bg-[#141414] hover:bg-[#FF4D00] text-[#FF4D00] hover:text-[#0A0A0A] border border-[#FF4D00]/50 text-xs font-mono font-bold flex items-center gap-1.5 switch-transition cursor-pointer"
              >
                <span>Scopri Note di Rilascio DSP (Changelog)</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="mb-10 relative overflow-hidden bg-[#0A0A0A] border border-[#FF4D00]/50 p-6 sm:p-7">

              <div className="relative z-10 space-y-5">
                {/* Header: Title + Actions */}
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10.5px] font-mono font-bold px-3 py-1 bg-[#141414] text-[#FF4D00] border border-[#FF4D00]/50 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#FF4D00]" />
                        <span>✨ ULTIME VERSIONI RILASCIATE • 4 PLUGIN DISPONIBILI</span>
                      </span>
                      <span className="text-[10px] font-mono px-2.5 py-1 bg-[#141414] text-emerald-400 border border-emerald-500/40 flex items-center gap-1">
                        <Shield className="w-3 h-3 text-emerald-400" />
                        <span>100% FREEWARE • BIT-EXACT PDC</span>
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#EDEDEB] tracking-tight">
                      Novità &amp; Aggiornamenti Recenti
                    </h3>

                    <p className="text-xs sm:text-sm text-[#888885] font-light leading-relaxed">
                      Sono attivi per il download immediato gratuito i <strong className="text-[#EDEDEB]">4 plugin cardine aggiornati: RealTune v2.2.1, PerfectPre v2.2.0, CleanReso v2.3.0 e EasyVoice v3.2.1</strong> per Windows e macOS. Clicca su <em>"Scopri di più"</em> in ogni scheda per consultare i dettagli del rispettivo changelog DSP.
                    </p>
                  </div>

                  {/* Header Quick Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleAllChangelogs()}
                      className="px-3 py-1.5 bg-[#141414] hover:bg-[#1A1A1A] text-[#FF4D00] border border-[#FF4D00]/40 text-xs font-mono font-semibold flex items-center gap-1.5 switch-transition cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-[#FF4D00]" />
                      <span>
                        {UPDATED_CORE_PLUGIN_IDS.every((id) => !!expandedChangelogIds[id])
                          ? 'Comprimi tutti i dettagli'
                          : 'Espandi tutti i dettagli'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAnnouncementsCollapsed(true)}
                      className="px-3 py-1.5 bg-[#141414] hover:bg-[#1A1A1A] text-[#888885] hover:text-[#EDEDEB] border border-white/[0.12] text-xs font-mono switch-transition cursor-pointer flex items-center gap-1"
                      title="Comprimi questo blocco per vedere subito il rack plugin"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>Riduci</span>
                    </button>
                  </div>
                </div>

                {/* FILTER TABS: ONLY THE 4 UPDATED PLUGINS */}
                <div className="pt-2 border-t border-white/[0.12]">
                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#EDEDEB]">
                      <Filter className="w-3.5 h-3.5 text-[#FF4D00]" />
                      <span className="font-bold uppercase tracking-wider text-[11px]">Seleziona Plugin con Novità:</span>
                    </div>
                    {announcementPluginId !== 'all' && (
                      <button
                        onClick={() => setAnnouncementPluginId('all')}
                        className="text-[11px] font-mono text-[#FF4D00] hover:underline cursor-pointer"
                      >
                        Mostra tutti i 4 plugin
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setAnnouncementPluginId('all')}
                      className={`px-3 py-1.5 font-mono text-xs font-bold switch-transition cursor-pointer border ${
                        announcementPluginId === 'all'
                          ? 'bg-[#FF4D00] text-[#0A0A0A] border-[#FF4D00]'
                          : 'bg-[#141414] hover:bg-[#1A1A1A] text-[#888885] hover:text-[#EDEDEB] border-white/[0.12]'
                      }`}
                    >
                      Tutte le Novità (4)
                    </button>

                    {siteContent.plugins
                      .filter((p) => UPDATED_CORE_PLUGIN_IDS.includes(p.id))
                      .map((p) => {
                        const isSelected = announcementPluginId === p.id;
                        return (
                          <button
                            key={p.id}
                            onClick={() => setAnnouncementPluginId(p.id)}
                            className={`px-3 py-1.5 font-mono text-xs switch-transition flex items-center gap-1.5 cursor-pointer border ${
                              isSelected
                                ? 'bg-[#FF4D00] text-[#0A0A0A] font-bold border-[#FF4D00]'
                                : 'bg-[#141414] hover:bg-[#1A1A1A] text-[#888885] hover:text-[#EDEDEB] border-white/[0.12]'
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>{p.name.replace('171 ', '')}</span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 ${isSelected ? 'bg-[#0A0A0A]/20 text-[#0A0A0A]' : 'bg-[#0A0A0A] text-[#888885]'}`}>
                              {p.version}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* INDIVIDUAL EXPANDABLE NOVELTY CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {siteContent.plugins
                    .filter((p) => UPDATED_CORE_PLUGIN_IDS.includes(p.id))
                    .filter((p) => announcementPluginId === 'all' || p.id === announcementPluginId)
                    .map((p) => {
                      const isExpanded = !!expandedChangelogIds[p.id];
                      const latestChangelog = p.changelog?.[0];
                      const changes: string[] = [
                        ...(latestChangelog?.features || []),
                        ...(latestChangelog?.fixes || []),
                      ];
                      const winSize = p.zipFileSize || '19 MB';
                      const macSize = p.macZipFileSize || '10 MB';
                      const releaseDateText = latestChangelog?.date || 'Novembre 2026';

                      return (
                        <div
                          key={p.id}
                          className={`p-4 sm:p-5 bg-[#141414] border switch-transition space-y-3.5 flex flex-col justify-between ${
                            announcementPluginId === p.id
                              ? 'border-[#FF4D00]'
                              : 'border-white/[0.12] hover:border-[#FF4D00]/50'
                          }`}
                        >
                          <div className="space-y-3">
                            {/* Card Top: Name + Version + Status */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.12]">
                              <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                                <span className="font-display font-bold text-[#EDEDEB] text-base sm:text-lg tracking-tight">
                                  {p.name}
                                </span>
                                <span className="text-[11px] font-mono font-bold px-2 py-0.5 bg-[#0A0A0A] text-[#FF4D00] border border-[#FF4D00]/40">
                                  {p.version}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-[#0A0A0A] text-emerald-400 border border-emerald-500/40">
                                DISPONIBILE
                              </span>
                            </div>

                            {/* Subtitle & Date */}
                            <div className="flex items-center justify-between text-xs font-mono text-[#888885]">
                              <span className="text-[#EDEDEB] font-medium truncate max-w-[240px] sm:max-w-none">
                                {p.badge}
                              </span>
                              <span className="shrink-0 text-[11px] text-[#888885]">Rilascio: {releaseDateText}</span>
                            </div>

                            {/* Description preview */}
                            <p className="text-xs text-[#B5B5B0] font-light leading-relaxed line-clamp-2">
                              {p.description}
                            </p>

                            {/* EXPANDABLE "SCOPRI DI PIÙ" TOGGLE BUTTON */}
                            <button
                              type="button"
                              onClick={() => toggleChangelog(p.id)}
                              className="w-full flex items-center justify-between px-3.5 py-2 bg-[#0A0A0A] hover:bg-[#1A1A1A] border border-white/[0.12] hover:border-[#FF4D00] text-[#FF4D00] font-mono text-xs switch-transition cursor-pointer group"
                            >
                              <span className="flex items-center gap-2 font-bold">
                                <Sparkles className="w-3.5 h-3.5 text-[#FF4D00]" />
                                <span>{isExpanded ? 'Riduci Dettagli Changelog' : `Scopri di più sulle novità di ${p.name.replace('171 ', '')}`}</span>
                              </span>
                              <span className="flex items-center gap-1.5 text-[11px] text-[#FF4D00] font-semibold">
                                <span>{isExpanded ? 'Chiudi' : `${changes.length} note tecniche`}</span>
                                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${isExpanded ? 'rotate-180' : ''}`} />
                              </span>
                            </button>

                            {/* DETAILED CHANGELOG CHECKLIST (EXPANDABLE) */}
                            {isExpanded && changes.length > 0 && (
                              <div className="space-y-2 pt-2 border-t border-white/[0.12]">
                                <span className="text-[10.5px] font-mono uppercase tracking-wider text-[#FF4D00] font-bold block">
                                  Innovazioni Tecniche &amp; Ottimizzazioni {p.version}:
                                </span>
                                <ul className="text-xs font-mono text-[#B5B5B0] space-y-1.5 pl-0.5 max-h-60 overflow-y-auto pr-1">
                                  {changes.map((change: string, idx: number) => (
                                    <li key={idx} className="flex items-start gap-2">
                                      <span className="text-[#FF4D00] font-bold shrink-0">✔</span>
                                      <span className="leading-snug">{change}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>

                          {/* Action Footer: Direct Downloads */}
                          <div className="pt-3 border-t border-white/[0.12] flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              {/* Windows Download */}
                              <button
                                onClick={() => handleDownload(p, 'win')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono font-bold text-xs switch-transition cursor-pointer whitespace-nowrap shrink-0"
                                title={currentUser ? `Scarica pacchetto .ZIP per Windows 64-bit (${winSize})` : 'Registrazione gratuita obbligatoria per scaricare'}
                              >
                                {currentUser ? <Download className="w-3.5 h-3.5 shrink-0" /> : <Lock className="w-3.5 h-3.5 shrink-0" />}
                                <span>{currentUser ? `Win64 (.ZIP ${winSize})` : 'Win64 (Accedi)'}</span>
                              </button>

                              {/* Mac Download */}
                              {p.macDownloadUrl && (
                                <button
                                  onClick={() => handleDownload(p, 'mac')}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0A] hover:bg-[#1A1A1A] border border-white/[0.12] hover:border-[#FF4D00] text-[#EDEDEB] font-mono text-xs switch-transition cursor-pointer whitespace-nowrap shrink-0"
                                  title={currentUser ? `Scarica pacchetto .ZIP per macOS (${macSize})` : 'Registrazione gratuita obbligatoria per scaricare'}
                                >
                                  {currentUser ? <Download className="w-3.5 h-3.5 text-[#FF4D00] shrink-0" /> : <Lock className="w-3.5 h-3.5 text-[#FF4D00] shrink-0" />}
                                  <span>{currentUser ? `macOS (.ZIP ${macSize})` : 'macOS (Accedi)'}</span>
                                </button>
                              )}
                            </div>

                            <button
                              onClick={() => handleSelectPlugin(p.id)}
                              className="inline-flex items-center gap-1 text-xs font-mono text-[#FF4D00] hover:text-[#EDEDEB] switch-transition cursor-pointer ml-auto"
                            >
                              <span>Scheda &amp; Controlli</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Footer Notes */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.12] text-xs font-mono text-[#888885]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[#FF4D00] font-semibold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Download 100% freeware: registrazione account gratuita obbligatoria per il download.</span>
                    </span>
                    <span className="text-[#888885] hidden sm:inline">•</span>
                    
                    <span className="text-[#888885]">
                      📦 171 DriveOptocom dismesso (funzionalità integrate in EasyVoice e PerfectPre)
                    </span>
                  </div>
                  <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Tolleranza Metrologica Zero • True-Peak ITU-R BS.1770</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Pro Audio Search, Filter & Rack Telemetry Console (UAD & Waves Store Style) */}
          <div className="mb-8 p-5 sm:p-6 bg-[#0A0A0A] border border-white/[0.12] space-y-5">
            {/* Top row: Search Bar + Live Counter + Sort Options */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              {/* Search input + Live Results Counter */}
              <div className="flex items-center gap-2.5 w-full md:w-auto flex-1 max-w-lg">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#FF4D00] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cerca plugin per nome o tecnologia (es. Opto, Tube, Vocal)..."
                    className="w-full pl-10 pr-10 py-2.5 bg-[#141414] border border-white/[0.12] hover:border-[#FF4D00]/50 focus:border-[#FF4D00] text-xs font-mono text-[#EDEDEB] placeholder-[#888885] outline-none switch-transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888885] hover:text-[#EDEDEB] text-xs font-mono cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-[#141414] border border-white/[0.12] text-[11px] font-mono text-[#888885] shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D00]" />
                  <span>{filteredPlugins.length} / {siteContent.plugins.length} DSP</span>
                </span>
              </div>

              {/* Sorting and Pro Telemetry */}
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar justify-between md:justify-end w-full md:w-auto">
                <div className="flex items-center gap-1.5 text-xs font-mono text-[#888885] shrink-0">
                  <span className="hidden sm:inline">Ordina:</span>
                  <div className="flex items-center gap-1 p-1 bg-[#141414] border border-white/[0.12] shrink-0">
                    <button
                      type="button"
                      onClick={() => setSortBy('featured')}
                      className={`px-2.5 py-1 text-[10.5px] font-mono switch-transition cursor-pointer ${
                        sortBy === 'featured'
                          ? 'bg-[#FF4D00] text-[#0A0A0A] font-bold'
                          : 'text-[#888885] hover:text-[#EDEDEB]'
                      }`}
                    >
                      Consigliati
                    </button>
                    <button
                      type="button"
                      onClick={() => setSortBy('downloads')}
                      className={`px-2.5 py-1 text-[10.5px] font-mono switch-transition cursor-pointer ${
                        sortBy === 'downloads'
                          ? 'bg-[#FF4D00] text-[#0A0A0A] font-bold'
                          : 'text-[#888885] hover:text-[#EDEDEB]'
                      }`}
                    >
                      Più Scaricati
                    </button>
                    <button
                      type="button"
                      onClick={() => setSortBy('name')}
                      className={`px-2.5 py-1 text-[10.5px] font-mono switch-transition cursor-pointer ${
                        sortBy === 'name'
                          ? 'bg-[#FF4D00] text-[#0A0A0A] font-bold'
                          : 'text-[#888885] hover:text-[#EDEDEB]'
                      }`}
                    >
                      A-Z
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom row: Pro Category Tabs */}
            <div className="flex items-center gap-2 pt-2 border-t border-white/[0.12] overflow-x-auto pb-1.5 no-scrollbar sm:flex-wrap">
              {[
                { id: 'all', label: 'Tutti i 4 Plugin', icon: Layers, count: siteContent.plugins.length },
                { id: 'favorites', label: 'Preferiti', icon: Heart, count: favoritePluginIds.length },
                { id: 'vocal', label: 'Voci & Intonazione', icon: Radio, count: siteContent.plugins.filter(p => ['plugin-realtune', 'plugin-easyvoice'].includes(p.id)).length },
                { id: 'saturation', label: 'Preamp & Saturazione', icon: Flame, count: siteContent.plugins.filter(p => ['plugin-perfectpre'].includes(p.id)).length },
                { id: 'dynamics', label: 'Dinamica & Spettrale', icon: Sliders, count: siteContent.plugins.filter(p => ['plugin-cleanreso'].includes(p.id)).length },
              ].map((tab) => {
                const isActive = categoryFilter === tab.id;
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategoryFilter(tab.id as any)}
                    className={`px-3.5 py-2 text-xs font-mono switch-transition cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap border ${
                      isActive
                        ? 'bg-[#FF4D00] text-[#0A0A0A] font-bold border-[#FF4D00]'
                        : 'bg-[#141414] hover:bg-[#1A1A1A] text-[#888885] hover:text-[#EDEDEB] border-white/[0.12]'
                    }`}
                  >
                    <IconComponent className={`w-3.5 h-3.5 ${isActive ? 'text-[#0A0A0A]' : 'text-[#FF4D00]'}`} />
                    <span>{tab.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 font-bold ${
                      isActive ? 'bg-[#0A0A0A]/20 text-[#0A0A0A]' : 'bg-[#0A0A0A] text-[#888885]'
                    }`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Plugin Grid using Realistic Rackmount Cards */}
          {filteredPlugins.length === 0 ? (
            <div className="py-16 text-center space-y-4 p-8 bg-[#0A0A0A] border border-white/[0.12]">
              <div className="w-12 h-12 bg-[#141414] border border-white/[0.12] flex items-center justify-center mx-auto text-[#FF4D00]">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="font-display font-bold text-xl text-[#EDEDEB]">Nessun plugin trovato</h4>
              <p className="text-sm text-[#888885] font-mono">
                Nessun processore corrisponde alla ricerca &laquo;{searchQuery}&raquo; nella categoria selezionata.
              </p>
              <button
                type="button"
                onClick={() => { setSearchQuery(''); setCategoryFilter('all'); }}
                className="px-4 py-2 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono font-bold text-xs uppercase cursor-pointer switch-transition"
              >
                Resetta Filtri
              </button>
            </div>
          ) : (
            <div className="studio-scroll-reveal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {filteredPlugins.map((plugin) => {
                const countdown = null;
                const isLocked = false;

                // Real reviews calculation from actual feedback store
                const feedbacksForPlugin = pluginFeedbacks.filter(
                  (f) => f.pluginId === plugin.id || f.pluginName === plugin.name
                );
                const reviewCount = feedbacksForPlugin.length;
                const averageRating = reviewCount > 0
                  ? Math.round((feedbacksForPlugin.reduce((acc, curr) => acc + (curr.rating || 5), 0) / reviewCount) * 10) / 10
                  : null;

                return (
                  <div
                    key={plugin.id}
                    className="studio-scroll-reveal"
                  >
                    <RackPluginCard
                      plugin={plugin}
                      countdown={countdown}
                      isLocked={isLocked}
                      isFavorite={isPluginFavorite(plugin.id)}
                      onToggleFavorite={toggleFavoritePlugin}
                      onSelectPlugin={handleSelectPlugin}
                      onOpenPreviewModal={(url) => setPreviewModalImage(url)}
                      reviewCount={reviewCount}
                      averageRating={averageRating}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Early Access / Support Card - Optimized for Desktop Full Screen and Mobile */}
        <div className="studio-scroll-reveal bg-[#141414] border border-[#FF4D00]/40 hover:border-[#FF4D00]/70 switch-transition p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Context, Benefits & Value Proposition */}
            <div className="lg:col-span-7 space-y-4 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#0A0A0A] border border-[#FF4D00]/40 text-[#FF4D00] text-[10px] font-mono font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#FF4D00]" />
                <span>EARLY ACCESS DEVELOPMENT &amp; EARLY SUPPORTER PASS</span>
              </div>

              <h4 className="text-2xl sm:text-3xl font-display font-bold text-[#EDEDEB] leading-tight">
                Diventa Early Supporter ($20): <span className="text-[#FF4D00]">Accesso a Vita</span> a Ogni Futuro Plugin
              </h4>

              <p className="text-xs sm:text-sm text-[#B5B5B0] leading-relaxed font-sans">
                La suite di 171PluginInnovation è attualmente disponibile in <strong className="text-[#EDEDEB]">Early Access di Development</strong>: la community testa sul campo gli algoritmi DSP nelle proprie DAW e ci aiuta a perfezionare ogni processore analogico virtuale. Con un contributo di <strong className="text-[#EDEDEB]">20$ (o 20€)</strong> sblocchi il <strong className="text-[#FF4D00]">Lifetime Pass a vita</strong> per tutti i plugin futuri!
              </p>

              {/* Supporter Key Benefits Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs font-mono text-[#B5B5B0]">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Accesso a vita a tutti i plugin futuri</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#FF4D00] shrink-0" />
                  <span>Donazioni cumulabili fino alla soglia di 20$</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Aggiornamenti continui e supporto DSP</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#FF4D00] shrink-0" />
                  <span>Sconti studio e licenze gratis per tester</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Supporter & Donation Console */}
            <div className="lg:col-span-5 w-full">
              <div className="bg-[#0A0A0A] border border-white/[0.12] p-6 space-y-4">
                {currentUser?.isEarlySupporter ? (
                  <div className="text-center space-y-3 py-2">
                    <div className="w-12 h-12 bg-[#141414] border border-[#FF4D00]/40 text-[#FF4D00] flex items-center justify-center mx-auto">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="font-display font-bold text-[#EDEDEB] text-base block">
                        🌟 EARLY SUPPORTER ATTIVO
                      </span>
                      <p className="text-xs text-[#888885] font-mono mt-0.5">
                        Hai il Lifetime Pass: accesso garantito a vita a tutti i plugin di 171 Studio.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('il-mio-account')}
                      className="w-full py-3 px-4 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono font-bold text-xs uppercase tracking-wider switch-transition cursor-pointer"
                    >
                      Visualizza Badge in Area Clienti
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Real-time cumulative progress mini tracker */}
                    <div className="p-3.5 bg-[#141414] border border-white/[0.12] space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#888885]">Progresso Lifetime Pass:</span>
                        <span className="text-[#FF4D00] font-bold">
                          €{cumulativeStats.totalDonated.toFixed(2)} / €20.00
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#0A0A0A] border border-white/[0.12] overflow-hidden">
                        <div
                          className="h-full bg-[#FF4D00] transition-all duration-300"
                          style={{
                            width: `${Math.min(100, Math.round((cumulativeStats.totalDonated / 20) * 100))}%`,
                          }}
                        />
                      </div>
                      <p className="text-[10px] text-[#888885] font-mono text-right">
                        {cumulativeStats.remainingForLifetime <= 0
                          ? 'Traguardo 20$ raggiunto!'
                          : `Mancano solo €${cumulativeStats.remainingForLifetime.toFixed(2)} per sbloccare tutti i plugin`}
                      </p>
                    </div>

                    {/* Action buttons */}
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDonationAmount(20);
                          setShowDonationModal(true);
                        }}
                        className="w-full py-3.5 px-5 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono font-bold text-xs uppercase tracking-wider switch-transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                        <span>Dona 20$ / 20€ • Sblocca Lifetime Pass</span>
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDonationAmount('custom');
                          setShowDonationModal(true);
                        }}
                        className="w-full py-3 px-4 bg-[#141414] hover:bg-[#1A1A1A] text-[#FF4D00] border border-[#FF4D00]/40 font-mono font-bold text-xs uppercase tracking-wider switch-transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#FF4D00]" />
                        <span>Donazione Libera (Cumulabile)</span>
                      </button>
                    </div>
                  </>
                )}

                {/* Bug Report / Feedback link */}
                <div className="pt-2 border-t border-white/[0.12]">
                  <button
                    type="button"
                    onClick={() => onNavigate('il-mio-account')}
                    className="w-full py-2.5 px-3 bg-[#141414] hover:bg-[#1A1A1A] text-[#888885] hover:text-[#EDEDEB] border border-white/[0.12] text-[11px] font-mono flex items-center justify-center gap-2 switch-transition cursor-pointer"
                  >
                    <Bug className="w-3.5 h-3.5 text-[#E52521]" />
                    <span>Invia Feedback Tecnico o Segnala un Bug</span>
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Dedicated Early Supporter Donation & PayPal Verification Modal */}
      {showDonationModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0A0A0A]/90 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setShowDonationModal(false)}
        >
          <div
            className="relative max-w-2xl w-full max-h-[90vh] overflow-y-auto bg-[#141414] border border-[#FF4D00]/60 p-6 sm:p-8 space-y-6 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.12]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#0A0A0A] border border-[#FF4D00]/40 flex items-center justify-center text-[#FF4D00]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF4D00] font-bold block">
                    EARLY SUPPORTER &amp; DONAZIONI CUMULABILI
                  </span>
                  <h3 className="text-lg font-display font-bold text-[#EDEDEB]">
                    Supporta lo Sviluppo &amp; Accesso a Vita
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDonationModal(false)}
                className="p-2 bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00] text-[#888885] hover:text-[#EDEDEB] switch-transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Core cumulative message card */}
            <div className="p-4 bg-[#0A0A0A] border border-[#FF4D00]/50 text-xs font-mono space-y-2 text-[#EDEDEB]">
              <div className="font-bold text-[#FF4D00] uppercase tracking-wide flex items-center gap-1.5">
                <Award className="w-4 h-4 shrink-0" />
                <span>Accesso a Vita Garantito &amp; Cumulo Donazioni:</span>
              </div>
              <p className="text-[11.5px] text-[#B5B5B0] leading-relaxed font-sans">
                <strong className="text-[#EDEDEB]">Grazie per il supporto, le donazioni sono cumulabili: quando arriverai a 20 dollari (o 20€) sbloccherai tutti i plugin</strong> a vita, inclusi tutti i futuri algoritmi DSP e release commerciali di 171PluginInnovation!
              </p>

              {/* Real-time cumulative progress bar */}
              <div className="pt-1.5 space-y-1.5 border-t border-white/[0.12]">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#888885]">
                    Totale donato finora: <strong className="text-[#FF4D00] font-bold">€{cumulativeStats.totalDonated.toFixed(2)}</strong> / €20.00
                  </span>
                  <span className="text-[#FF4D00] font-bold">
                    {cumulativeStats.remainingForLifetime <= 0
                      ? '🌟 100% (Pass Sbloccato!)'
                      : `Mancano €${cumulativeStats.remainingForLifetime.toFixed(2)}`}
                  </span>
                </div>
                <div className="w-full h-2 bg-[#141414] border border-white/[0.12] overflow-hidden">
                  <div
                    className="h-full bg-[#FF4D00] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((cumulativeStats.totalDonated / 20) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <p className="text-xs text-[#B5B5B0] leading-relaxed font-sans">
              La suite gratuita è in <strong className="text-[#EDEDEB]">Early Access di Development</strong> per permettere alla community di testare gli algoritmi DSP nelle DAW e aiutarci a renderli <strong className="text-[#EDEDEB]">sempre più precisi e potenti</strong>. Inoltre, chi invia feedback tecnici verificati riceverà <strong className="text-[#EDEDEB]">buoni sconto in studio e plugin commerciali gratuiti</strong>!
            </p>

            {/* Chips selector */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-mono uppercase text-[#888885] block font-semibold">
                Seleziona importo o scegli Donazione Libera:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                {[
                  { label: '20 € (Lifetime)', val: 20 },
                  { label: '10 €', val: 10 },
                  { label: '5 €', val: 5 },
                  { label: 'Donazione Libera', val: 'custom' as const },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSelectedDonationAmount(opt.val)}
                    className={`py-3 px-2 border font-bold text-center switch-transition cursor-pointer ${
                      selectedDonationAmount === opt.val
                        ? 'bg-[#FF4D00] text-[#0A0A0A] border-[#FF4D00]'
                        : 'bg-[#0A0A0A] text-[#888885] border-white/[0.12] hover:border-[#FF4D00]/50 hover:text-[#EDEDEB]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Custom Amount Input Field */}
              {selectedDonationAmount === 'custom' && (
                <div className="p-3.5 bg-[#0A0A0A] border border-[#FF4D00]/50 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-[#FF4D00] font-bold uppercase shrink-0">
                      Importo Libero (€):
                    </span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={customDonationInput}
                      onChange={(e) => setCustomDonationInput(e.target.value)}
                      placeholder="es. 5, 15, 25..."
                      className="flex-1 px-3.5 py-2 bg-[#141414] border border-white/[0.12] text-[#EDEDEB] font-mono text-xs focus:border-[#FF4D00] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[10px] font-mono text-[#888885] uppercase">Scorciatoie:</span>
                    {[3, 5, 10, 15, 25, 50].map((presetVal) => (
                      <button
                        key={presetVal}
                        type="button"
                        onClick={() => setCustomDonationInput(presetVal.toString())}
                        className="px-2.5 py-1 bg-[#141414] hover:bg-[#1A1A1A] text-[11px] font-mono text-[#888885] hover:text-[#FF4D00] border border-white/[0.12] switch-transition cursor-pointer"
                      >
                        {presetVal}€
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Verification Box or Start Button */}
            {activeDonation ? (
              <div className="p-4 bg-[#0A0A0A] border border-[#FF4D00]/60 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#FF4D00] font-bold">DONAZIONE #{activeDonation.donationCode}</span>
                  <span className="text-[#EDEDEB] font-bold">€{activeDonation.amount.toFixed(2)}</span>
                </div>
                <p className="text-xs text-[#B5B5B0] font-sans">
                  Inserisci il <strong className="text-[#EDEDEB]">Codice Transazione / ID Ricevuta PayPal</strong> per verificare e aggiornare il tuo cumulo:
                </p>

                {donationTxError && (
                  <div className="p-2.5 bg-[#E52521]/10 border border-[#E52521]/50 text-xs font-mono text-[#E52521]">
                    {donationTxError}
                  </div>
                )}

                {donationTxSuccess ? (
                  <div className="p-4 bg-[#141414] border border-emerald-500/60 text-xs font-mono text-emerald-400 space-y-3">
                    <p className="font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      <span>{donationTxSuccess}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDonationModal(false);
                        onNavigate('il-mio-account');
                      }}
                      className="w-full py-2.5 px-4 bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-emerald-400 switch-transition cursor-pointer"
                    >
                      Vai a Il Mio Account per visualizzare il tuo Badge ➔
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleVerifyDonationTx} className="space-y-2.5">
                    <input
                      type="text"
                      value={donationTxInput}
                      onChange={(e) => setDonationTxInput(e.target.value)}
                      placeholder="es. 9XY81742... o ID Ricevuta PayPal"
                      className="w-full px-3.5 py-2.5 bg-[#141414] border border-white/[0.12] focus:border-[#FF4D00] text-[#EDEDEB] font-mono text-xs focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={isVerifyingDonation || !donationTxInput.trim()}
                        className="flex-1 py-3 px-4 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 switch-transition"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isVerifyingDonation ? 'Verifica in corso...' : 'Convalida Transazione & Aggiorna Cumulo'}</span>
                      </button>
                      {activeDonation.paypalPaymentUrl && isSafeExternalUrl(activeDonation.paypalPaymentUrl) && (
                        <a
                          href={activeDonation.paypalPaymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-3 px-4 bg-[#141414] hover:bg-[#1A1A1A] border border-white/[0.12] text-[#888885] hover:text-[#EDEDEB] text-xs font-mono flex items-center gap-1 switch-transition"
                          title="Riapri PayPal"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {!currentUser && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-[#888885] uppercase block">
                      Tua Email per associare le donazioni cumulabili:
                    </label>
                    <input
                      type="email"
                      value={donorEmailInput}
                      onChange={(e) => setDonorEmailInput(e.target.value)}
                      placeholder="nome@dominio.com"
                      className="w-full px-3.5 py-2 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] font-mono text-xs focus:border-[#FF4D00] focus:outline-none"
                    />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => handleStartDonation()}
                  className="w-full py-4 px-6 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 switch-transition cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-current" />
                  <span>
                    {cumulativeStats.totalDonated + getEffectiveDonationAmount() >= 20 || getEffectiveDonationAmount() >= 20
                      ? `Dona ${getEffectiveDonationAmount()} € • Sblocca Subito Tutti i Plugin a Vita!`
                      : `Dona ${getEffectiveDonationAmount()} € (Cumulabile verso i 20$)`}
                  </span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* High-Resolution Hardware GUI Modal */}
      {previewModalImage && (() => {
        const activePluginPreview = siteContent.plugins.find((p) => p.imageUrl === previewModalImage);
        return (
          <div 
            className="fixed inset-0 z-50 bg-[#0A0A0A]/90 flex items-center justify-center p-4"
            onClick={() => setPreviewModalImage(null)}
          >
            <div 
              className="relative max-w-5xl w-full bg-[#141414] border border-[#FF4D00]/50 p-4 sm:p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.12]">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#FF4D00]" />
                  <div>
                    <h3 className="text-sm font-display font-bold text-[#EDEDEB] flex items-center gap-2">
                      <span>{activePluginPreview?.name || '171PluginInnovation'}</span>
                      {activePluginPreview?.badge && (
                        <span className="text-[10px] font-mono text-[#FF4D00] font-bold px-2 py-0.5 bg-[#0A0A0A] border border-[#FF4D00]/40">
                          {activePluginPreview.badge}
                        </span>
                      )}
                    </h3>
                    <span className="text-[11px] font-mono text-[#888885]">
                      Interfaccia Grafica Fotorealistica (1024x571) • Formato nativo VST3 / Standalone
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewModalImage(null)}
                  className="p-2 bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00] text-[#888885] hover:text-[#EDEDEB] switch-transition cursor-pointer"
                  title="Chiudi anteprima"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="overflow-hidden border border-white/[0.12] max-h-[75vh] flex items-center justify-center bg-[#0A0A0A] p-1">
                <img 
                  src={getAssetUrl(previewModalImage)} 
                  alt={activePluginPreview?.name || "Hardware GUI Snapshot"} 
                  className="w-full h-auto max-h-[72vh] object-contain"
                />
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
};
