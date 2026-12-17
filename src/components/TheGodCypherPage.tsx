import React, { useState } from 'react';
import { 
  Play, ExternalLink, Download, ShoppingBag, 
  Truck, MapPin, Check, Radio, Music, 
  ArrowLeft, Lock, Eye, Sparkles, X, ChevronRight, Award,
  ShieldCheck, CheckCircle2, Clock, Copy, AlertCircle, CreditCard
} from 'lucide-react';
import { PageId } from '../types';
import { AlbumOrderRecord } from '../types/cms';
import { useStudio } from '../context/StudioContext';
import { ALBUM_MP3_DOWNLOAD_URL, ALBUM_MASTER_DOWNLOAD_URL } from '../utils/albumDownloads';
import { getAssetUrl } from '../utils/assetPath';
import { HardwareTiltCard } from './HardwareTiltCard';
import { calculateVatBreakdown } from '../utils/pricing';
import { isSafeExternalUrl } from '../utils/security';

interface TheGodCypherPageProps {
  onNavigate: (page: PageId) => void;
}

interface TrackData {
  roman: string;
  num: number;
  title: string;
  artists: string;
  duration: string;
  spotifyQuery: string;
  appleQuery: string;
  ytQuery: string;
  amazonQuery: string;
}

const TRACKLIST: TrackData[] = [
  { roman: 'I', num: 1, title: 'Messina Shore', artists: 'Ludò, Piotre, Igor', duration: '3:38', spotifyQuery: 'Messina Shore Ludo Piotre Igor', appleQuery: 'Messina Shore Ludo Piotre Igor', ytQuery: 'Messina Shore Ludo Piotre Igor 171 Studio', amazonQuery: 'Messina Shore 171 Studio' },
  { roman: 'II', num: 2, title: 'Sudway', artists: 'Van Iena, Flusso, Skietto', duration: '3:49', spotifyQuery: 'Sudway Van Iena Flusso Skietto', appleQuery: 'Sudway Van Iena Flusso Skietto', ytQuery: 'Sudway Van Iena Flusso Skietto 171 Studio', amazonQuery: 'Sudway 171 Studio' },
  { roman: 'III', num: 3, title: 'Gta', artists: 'Adrihaine, Beltax, Resla, Leclò', duration: '3:32', spotifyQuery: 'Gta Adrihaine Beltax Resla Leclo', appleQuery: 'Gta Adrihaine Beltax Resla Leclo', ytQuery: 'Gta Adrihaine Beltax Resla Leclo 171 Studio', amazonQuery: 'Gta 171 Studio' },
  { roman: 'IV', num: 4, title: 'A Messina', artists: 'Leclò, Flusso', duration: '3:28', spotifyQuery: 'A Messina Leclo Flusso', appleQuery: 'A Messina Leclo Flusso', ytQuery: 'A Messina Leclo Flusso 171 Studio', amazonQuery: 'A Messina 171 Studio' },
  { roman: 'V', num: 5, title: 'Rockstar', artists: 'Van Iena, Allbert, Flusso', duration: '3:30', spotifyQuery: 'Rockstar Van Iena Allbert Flusso', appleQuery: 'Rockstar Van Iena Allbert Flusso', ytQuery: 'Rockstar Van Iena Allbert Flusso 171 Studio', amazonQuery: 'Rockstar 171 Studio' },
  { roman: 'VI', num: 6, title: 'Og Dreams', artists: 'Adrihaine, Yole', duration: '3:27', spotifyQuery: 'Og Dreams Adrihaine Yole', appleQuery: 'Og Dreams Adrihaine Yole', ytQuery: 'Og Dreams Adrihaine Yole 171 Studio', amazonQuery: 'Og Dreams 171 Studio' },
  { roman: 'VII', num: 7, title: 'Colombia', artists: 'Costavich, Yole, Matovato', duration: '2:54', spotifyQuery: 'Colombia Costavich Yole Matovato', appleQuery: 'Colombia Costavich Yole Matovato', ytQuery: 'Colombia Costavich Yole Matovato 171 Studio', amazonQuery: 'Colombia 171 Studio' },
  { roman: 'VIII', num: 8, title: 'Xtreme', artists: 'Igor, Piotre', duration: '3:36', spotifyQuery: 'Xtreme Igor Piotre', appleQuery: 'Xtreme Igor Piotre', ytQuery: 'Xtreme Igor Piotre 171 Studio', amazonQuery: 'Xtreme 171 Studio' },
  { roman: 'IX', num: 9, title: 'Stretto Cypher', artists: 'Igor, Allbert, 3Warrior', duration: '3:57', spotifyQuery: 'Stretto Cypher Igor Allbert 3Warrior', appleQuery: 'Stretto Cypher Igor Allbert 3Warrior', ytQuery: 'Stretto Cypher Igor Allbert 3Warrior 171 Studio', amazonQuery: 'Stretto Cypher 171 Studio' },
  { roman: 'X', num: 10, title: 'Nos', artists: '3Warrior, Piotre, Igor, Matovato', duration: '3:39', spotifyQuery: 'Nos 3Warrior Piotre Igor Matovato', appleQuery: 'Nos 3Warrior Piotre Igor Matovato', ytQuery: 'Nos 3Warrior Piotre Igor Matovato 171 Studio', amazonQuery: 'Nos 171 Studio' },
  { roman: 'XI', num: 11, title: 'Dolce & Gabbana', artists: 'Piotre, Resla', duration: '3:14', spotifyQuery: 'Dolce Gabbana Piotre Resla', appleQuery: 'Dolce Gabbana Piotre Resla', ytQuery: 'Dolce Gabbana Piotre Resla 171 Studio', amazonQuery: 'Dolce Gabbana 171 Studio' },
  { roman: 'XII', num: 12, title: 'Up n Down', artists: 'Igor, Piotre', duration: '3:36', spotifyQuery: 'Up n Down Igor Piotre', appleQuery: 'Up n Down Igor Piotre', ytQuery: 'Up n Down Igor Piotre 171 Studio', amazonQuery: 'Up n Down 171 Studio' },
  { roman: 'XIII', num: 13, title: 'Brother', artists: 'Allbert, Beltax, Ditto', duration: '3:03', spotifyQuery: 'Brother Allbert Beltax Ditto', appleQuery: 'Brother Allbert Beltax Ditto', ytQuery: 'Brother Allbert Beltax Ditto 171 Studio', amazonQuery: 'Brother 171 Studio' },
  { roman: 'XIV', num: 14, title: 'Vecchie Maniere', artists: 'Adrihaine, Piotre', duration: '3:10', spotifyQuery: 'Vecchie Maniere Adrihaine Piotre', appleQuery: 'Vecchie Maniere Adrihaine Piotre', ytQuery: 'Vecchie Maniere Adrihaine Piotre 171 Studio', amazonQuery: 'Vecchie Maniere 171 Studio' },
];

interface FamigliaCard {
  id: number;
  roman: string;
  imageNum: number;
  title: string;
  subtitle: string;
}

// 16 images from n. 18 to 33 (1400x1400 high-res official cards in exact user order)
const FAMIGLIA_MEMBERS: FamigliaCard[] = [
  { id: 1, roman: 'I', imageNum: 18, title: 'Resla', subtitle: 'Gta • Dolce & Gabbana' },
  { id: 2, roman: 'II', imageNum: 19, title: 'Piotre', subtitle: 'Messina Shore • Dolce & Gabbana • Up n Down • Vecchie Maniere • Xtreme • Nos' },
  { id: 3, roman: 'III', imageNum: 20, title: 'Adrihaine', subtitle: 'Gta • Og Dream • Vecchie Maniere' },
  { id: 4, roman: 'IV', imageNum: 21, title: 'Albert', subtitle: 'Rockstar • Stretto Cypher • Brother' },
  { id: 5, roman: 'V', imageNum: 22, title: 'Beltax', subtitle: 'Gta • Brother' },
  { id: 6, roman: 'VI', imageNum: 23, title: 'Ditt', subtitle: 'Brother' },
  { id: 7, roman: 'VII', imageNum: 24, title: 'Igor Rozanov', subtitle: 'Messina Shore • Xtreme • Nos • Up n Down • Stretto Cypher' },
  { id: 8, roman: 'VIII', imageNum: 25, title: '3 Warriors', subtitle: 'Stretto Cypher • Nos' },
  { id: 9, roman: 'IX', imageNum: 26, title: 'Matovato', subtitle: 'Colombia • Nos' },
  { id: 10, roman: 'X', imageNum: 27, title: 'Yole', subtitle: 'Og Dream • Colombia' },
  { id: 11, roman: 'XI', imageNum: 28, title: 'Costavich', subtitle: 'Colombia' },
  { id: 12, roman: 'XII', imageNum: 29, title: 'Van Iena', subtitle: 'Sudway • Rockstar' },
  { id: 13, roman: 'XIII', imageNum: 30, title: 'Flusso', subtitle: 'Sudway • A Messina • Rockstar' },
  { id: 14, roman: 'XIV', imageNum: 31, title: 'Lelò', subtitle: 'Gta • A Messina' },
  { id: 15, roman: 'XV', imageNum: 32, title: 'Skietto', subtitle: 'Sudway' },
  { id: 16, roman: 'XVI', imageNum: 33, title: 'Ludò', subtitle: 'Messina Shore' },
];

export const TheGodCypherPage: React.FC<TheGodCypherPageProps> = ({ onNavigate }) => {
  const { logActivity, siteContent, createAlbumOrder, confirmAlbumOrderPayPalPayment, currentUser } = useStudio();

  // Active cover view toggle: front | back | locandina
  const [activeCover, setActiveCover] = useState<'front' | 'back' | 'locandina'>('front');
  const [isCoverZoomOpen, setIsCoverZoomOpen] = useState(false);

  // Zoomed artist card in modal
  const [zoomedCard, setZoomedCard] = useState<FamigliaCard | null>(null);

  // Store & Order Modal State
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderTier, setOrderTier] = useState<'physical' | 'digital_master' | 'digital_mp3'>('physical');
  const [shippingMethod, setShippingMethod] = useState<'shipping' | 'pickup'>('shipping');
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [createdOrderCode, setCreatedOrderCode] = useState<string>('');
  const [completedOrder, setCompletedOrder] = useState<AlbumOrderRecord | null>(null);
  const [copiedTxId, setCopiedTxId] = useState(false);

  // PayPal Transaction verification state
  const [paypalTxInput, setPaypalTxInput] = useState('');
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationSuccessMessage, setVerificationSuccessMessage] = useState<string | null>(null);

  const [orderForm, setOrderForm] = useState({
    nome: '',
    cognome: '',
    email: currentUser?.email || '',
    telefono: '',
    indirizzo: '',
    citta: '',
    cap: '',
    note: '',
  });

  const triggerBrowserDownload = (url: string, filename: string) => {
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        if (link.parentNode) {
          link.parentNode.removeChild(link);
        }
      }, 1500);
    } catch (err) {
      console.error('Error triggering auto download:', err);
    }
  };

  const openOrderModal = (tier: 'physical' | 'digital_master' | 'digital_mp3') => {
    setOrderTier(tier);
    setIsOrderModalOpen(true);
    setOrderSuccess(false);
    setCompletedOrder(null);
    setPaypalTxInput('');
    setVerificationError(null);
    setVerificationSuccessMessage(null);
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderForm.nome || !orderForm.email) return;

    const basePrice = orderTier === 'physical' ? 9.99 : (orderTier === 'digital_master' ? 4.99 : 2.99);
    const shippingFee = orderTier === 'physical' && shippingMethod === 'shipping' ? 5.00 : 0.00;
    const subtotalNet = Number((basePrice + shippingFee).toFixed(2));
    const vat = calculateVatBreakdown(subtotalNet, {
      vatEnabled: siteContent.vatEnabled,
      vatRatePercent: siteContent.vatRatePercent,
      pricesIncludeVat: siteContent.pricesIncludeVat,
      fiscalRegime: siteContent.fiscalRegime,
    });
    const totalAmount = vat.totalWithVat;

    const productTitle = orderTier === 'physical' 
      ? 'The God Cypher — CD Deluxe Pack' 
      : (orderTier === 'digital_master' ? 'The God Cypher — Edizione Premium WAVE (Master Pack)' : 'The God Cypher — Edizione MP3');

    const newOrder = createAlbumOrder({
      userId: currentUser?.id,
      userEmail: orderForm.email,
      userName: `${orderForm.nome} ${orderForm.cognome}`.trim(),
      userPhone: orderForm.telefono,
      orderType: orderTier === 'physical' ? 'physical' : 'digital',
      productTitle,
      basePrice,
      shippingFee,
      vatAmount: vat.vatAmount,
      totalAmount,
      shippingMethod: orderTier === 'physical' ? shippingMethod : 'digital_download',
      shippingAddress: orderForm.indirizzo,
      shippingCity: orderForm.citta,
      shippingZip: orderForm.cap,
      notes: orderForm.note,
    });

    // Strictly enforce payment verification: do NOT confirm prematurely, do NOT trigger download.
    setCompletedOrder(newOrder);
    setCreatedOrderCode(newOrder.orderCode);
    setOrderSuccess(true);
    setPaypalTxInput('');
    setVerificationError(null);
    setVerificationSuccessMessage(null);

    // Open PayPal checkout URL to 171studiomessina@gmail.com
    if (newOrder.paypalPaymentUrl) {
      try {
        window.open(newOrder.paypalPaymentUrl, '_blank', 'noopener,noreferrer');
      } catch {}
    }
  };

  const handleVerifyTransaction = (orderId: string) => {
    setVerificationError(null);
    setVerificationSuccessMessage(null);

    const rawTx = paypalTxInput.trim();
    if (!rawTx) {
      setVerificationError('Inserisci il Codice Transazione / ID Ricevuta PayPal ricevuto via email o nel conto PayPal.');
      return;
    }
    if (rawTx.length < 5) {
      setVerificationError('Codice transazione PayPal non valido: deve contenere almeno 5 caratteri.');
      return;
    }

    setIsVerifying(true);
    try {
      const confirmed = confirmAlbumOrderPayPalPayment(orderId, rawTx, completedOrder?.totalAmount);
      if (confirmed) {
        setCompletedOrder(confirmed);
        setVerificationSuccessMessage(`Transazione PayPal #${rawTx} convalidata con successo! Il download del Master Pack è sbloccato.`);
        setIsVerifying(false);

        // Target download package
        const targetZipUrl = orderTier === 'digital_mp3'
          ? ALBUM_MP3_DOWNLOAD_URL
          : ALBUM_MASTER_DOWNLOAD_URL;
        const targetZipName = orderTier === 'digital_mp3'
          ? 'THE_GOD_CYPHER_MP3_EDITION.zip'
          : 'THE_GOD_CYPHER_MASTER_PACK.zip';

        // Trigger download only after payment confirmation
        setTimeout(() => {
          triggerBrowserDownload(targetZipUrl, targetZipName);
        }, 500);
      } else {
        setVerificationError('Ordine non trovato o già elaborato. Ricarica la pagina.');
        setIsVerifying(false);
      }
    } catch (err: any) {
      setIsVerifying(false);
      setVerificationError(err?.message || 'Errore durante la convalida della transazione PayPal.');
    }
  };

  const rawSpotifyValue = (siteContent.spotifyPlaylistId || '2nLiKk1RIeFhbMabi9iQ34').trim();
  const spotifyMatch = rawSpotifyValue.match(/(?:playlist|album|track)[/:]([a-zA-Z0-9]+)/);
  const cleanSpotifyId = spotifyMatch ? spotifyMatch[1] : rawSpotifyValue.split('?')[0];
  const spotifyDirectUrl = `https://open.spotify.com/playlist/${cleanSpotifyId}`;

  return (
    <div className="relative min-h-screen bg-[#0A0A0A] text-[#EDEDEB] font-sans selection:bg-[#E52521] selection:text-white pt-20 pb-28 overflow-x-hidden">

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TOP BREADCRUMB & BACK NAV */}
        <div className="flex items-center justify-between py-4 border-b border-white/[0.12] mb-8 sm:mb-12">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#888885] hover:text-[#EDEDEB] switch-transition cursor-pointer group"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#E52521] group-hover:-translate-x-1 transition-transform duration-150" />
            <span>Torna alla Home</span>
          </button>
          
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#E52521]" />
            <span className="text-[11px] font-['Cinzel_Decorative',serif] uppercase tracking-[0.2em] text-[#E52521] font-bold">
              171 STUDIO PRODUCTIONS • OPERA ORIGINALE
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* HERO SECTION: THE GODFATHER STYLE MONUMENTAL PRESENTATION */}
        {/* ========================================================================= */}
        <section className="mb-20 sm:mb-28 text-center relative">
          <div className="inline-block mb-3">
            <span className="text-xs sm:text-sm font-['Cinzel_Decorative',serif] uppercase tracking-[0.35em] text-[#888885] border-b border-[#E52521]/60 pb-1 font-bold">
              Un'Offerta Che Non Si Può Rifiutare
            </span>
          </div>

          <h1 
            className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[#EDEDEB] font-['Cinzel_Decorative',serif] my-3 leading-tight"
          >
            THE GOD CYPHER
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-xl font-['Playfair_Display',serif] italic text-[#B5B5B0] font-medium">
            L'Album Ufficiale di 171 Studio • 14 Tracce di Puro Hip Hop • Messina, Sicilia
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-mono tracking-wider">
            <span className="px-3 py-1 bg-[#141414] border border-[#E52521]/60 text-[#E52521] font-bold">
              16 PROTAGONISTI DELLA FAMIGLIA
            </span>
            <span className="px-3 py-1 bg-[#141414] border border-white/[0.12] text-[#EDEDEB]">
              EDIZIONE CD DELUXE €9.99
            </span>
            <span className="px-3 py-1 bg-[#141414] border border-[#FF4D00]/60 text-[#FF4D00] font-bold">
              DOWNLOAD DIGITALE MASTER €4.99
            </span>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3D VINYL & SLEEVE SHOWCASE: INTERACTIVE COVER FLIP */}
        {/* ========================================================================= */}
        <section className="mb-24 sm:mb-32">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
            
            {/* Visual Album Box & Disc */}
            <div className="lg:col-span-7 flex flex-col items-center">
              <div className="relative group perspective-1000 max-w-md sm:max-w-lg w-full">
                
                {/* Vinyl Record that slides out */}
                <div 
                  className="absolute -right-8 sm:-right-14 top-1/2 -translate-y-1/2 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[#111111] border-4 border-neutral-900 transition-transform duration-700 pointer-events-none z-0 group-hover:translate-x-12 group-hover:rotate-45"
                >
                  {/* Vinyl Grooves */}
                  <div className="absolute inset-2 rounded-full border border-neutral-800" />
                  <div className="absolute inset-5 rounded-full border border-neutral-800/80" />
                  <div className="absolute inset-9 rounded-full border border-neutral-800/60" />
                  <div className="absolute inset-14 rounded-full border border-neutral-800/50" />
                  {/* Center Label */}
                  <div className="absolute inset-0 m-auto w-24 h-24 rounded-full bg-[#E52521] border-2 border-[#EDEDEB]/30 flex flex-col items-center justify-center text-center p-1">
                    <span className="text-[8px] font-['Cinzel_Decorative',serif] font-black tracking-widest text-white">THE GOD</span>
                    <span className="text-[7px] font-mono tracking-widest text-white/90">CYPHER</span>
                    <span className="text-[6px] font-mono text-white/80 mt-1">171 STUDIO</span>
                  </div>
                </div>

                {/* Album Cover Sleeve with Shadow Box */}
                <div 
                  onClick={() => setIsCoverZoomOpen(true)}
                  className="relative z-10 w-full aspect-square overflow-hidden border border-[#E52521]/60 bg-[#0A0A0A] cursor-pointer group/art"
                >
                  <img
                    src={getAssetUrl(
                      activeCover === 'front' 
                        ? '/assets/the-god-cypher/covers/cover-front.webp' 
                        : activeCover === 'back' 
                          ? '/assets/the-god-cypher/covers/cover-back.jpg' 
                          : '/assets/the-god-cypher/covers/locandina.png'
                    )}
                    alt="The God Cypher Album Artwork"
                    className="w-full h-full object-cover"
                  />

                  {/* Hover Overlay with Zoom Icon */}
                  <div className="absolute inset-0 bg-[#0A0A0A]/75 opacity-0 group-hover/art:opacity-100 transition-opacity duration-150 flex flex-col items-center justify-center gap-2">
                    <div className="w-12 h-12 bg-[#E52521] text-white flex items-center justify-center">
                      <Eye className="w-6 h-6" />
                    </div>
                    <span className="font-['Cinzel_Decorative',serif] text-xs font-bold uppercase tracking-wider text-[#EDEDEB]">
                      Clicca per Ingrandire
                    </span>
                  </div>
                </div>
              </div>

              {/* Caption Bar below the album cover frame */}
              <div className="mt-3 w-full max-w-md sm:max-w-lg px-3 py-1.5 bg-[#0A0A0A]/90 border border-[#E52521]/40 flex items-center justify-between gap-2">
                <span className="text-[10px] font-['Cinzel_Decorative',serif] uppercase tracking-widest text-[#E52521] font-bold">
                  {activeCover === 'front' ? '1. Copertina Fronte' : activeCover === 'back' ? '2. Retro & Tracklist (171 Studio)' : '3. Locandina Poster vol. 1'}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#888885]">
                  Artwork Ufficiale
                </span>
              </div>

              {/* Cover Switcher Controls in exact order */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setActiveCover('front')}
                  className={`min-h-[44px] px-4 py-2.5 text-xs font-['Cinzel_Decorative',serif] uppercase tracking-wider switch-transition flex items-center justify-center cursor-pointer border ${
                    activeCover === 'front'
                      ? 'bg-[#E52521] text-white font-bold border-[#E52521]'
                      : 'bg-[#141414] text-[#888885] hover:text-[#EDEDEB] border-white/[0.12]'
                  }`}
                >
                  Fronte
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCover('back')}
                  className={`min-h-[44px] px-4 py-2.5 text-xs font-['Cinzel_Decorative',serif] uppercase tracking-wider switch-transition flex items-center justify-center cursor-pointer border ${
                    activeCover === 'back'
                      ? 'bg-[#E52521] text-white font-bold border-[#E52521]'
                      : 'bg-[#141414] text-[#888885] hover:text-[#EDEDEB] border-white/[0.12]'
                  }`}
                >
                  Retro &amp; Tracklist
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCover('locandina')}
                  className={`min-h-[44px] px-4 py-2.5 text-xs font-['Cinzel_Decorative',serif] uppercase tracking-wider switch-transition flex items-center justify-center cursor-pointer border ${
                    activeCover === 'locandina'
                      ? 'bg-[#E52521] text-white font-bold border-[#E52521]'
                      : 'bg-[#141414] text-[#888885] hover:text-[#EDEDEB] border-white/[0.12]'
                  }`}
                >
                  Locandina Poster
                </button>
                <button
                  type="button"
                  onClick={() => setIsCoverZoomOpen(true)}
                  className="min-h-[44px] px-3.5 py-2.5 bg-[#141414] hover:bg-[#1A1A1A] text-[#FF4D00] border border-white/[0.12] hover:border-[#FF4D00] text-xs font-mono flex items-center justify-center gap-1.5 switch-transition cursor-pointer"
                  title="Ingrandisci Copertina in Alta Risoluzione"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ingrandisci</span>
                </button>
              </div>
            </div>

            {/* Album Story & Quick Buy Card */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              
              <div className="p-6 sm:p-8 bg-[#141414] border border-white/[0.12] relative">
                <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#E52521] font-bold block mb-2">
                  DISCOGRAFIA 171 STUDIO
                </span>
                
                <h2 className="text-2xl sm:text-3xl font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB] leading-tight mb-4">
                  Il Capolavoro dello Stretto
                </h2>

                <p className="text-sm sm:text-base text-[#B5B5B0] font-light leading-relaxed mb-6 font-['Playfair_Display',serif]">
                  "The God Cypher" racchiude l'anima grezza e autentica di Messina: 14 tracce prodotte, registrate, mixate e masterizzate interamente presso <strong className="text-[#EDEDEB]">171 Studio</strong>. 
                  Un progetto collettivo dove i migliori liricisti e rapper si sfidano in una cypher senza sconti su sonorità boom-bap, trap e west coast con attitudine cinematografica.
                </p>

                {/* Platform Purchase & Streaming Quick Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-6">
                  <a
                    href="https://music.apple.com/it/search?term=The+God+Cypher+171+Studio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00] text-left switch-transition group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9px] font-['Cinzel_Decorative',serif] uppercase text-[#FF4D00] font-bold truncate">APPLE / ITUNES</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#FF4D00]" />
                    </div>
                    <div className="text-base font-serif font-black text-[#EDEDEB]">Acquista &amp; Stream</div>
                    <div className="text-[10px] text-[#888885] font-mono mt-0.5 truncate">
                      iTunes Store &amp; Apple Music
                    </div>
                  </a>

                  <a
                    href="https://music.amazon.it/search/The+God+Cypher"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00] text-left switch-transition group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9px] font-['Cinzel_Decorative',serif] uppercase text-[#EDEDEB] font-bold truncate">AMAZON MUSIC</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#FF4D00]" />
                    </div>
                    <div className="text-base font-serif font-black text-[#EDEDEB]">Acquista MP3</div>
                    <div className="text-[10px] text-[#888885] font-mono mt-0.5 truncate">
                      Amazon Digital &amp; Ultra HD
                    </div>
                  </a>

                  <a
                    href="https://www.youtube.com/results?search_query=The+God+Cypher+171+Studio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 bg-[#0A0A0A] border border-white/[0.12] hover:border-[#E52521] text-left switch-transition group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9px] font-['Cinzel_Decorative',serif] uppercase text-[#E52521] font-bold truncate">YOUTUBE MUSIC</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#E52521]" />
                    </div>
                    <div className="text-base font-serif font-black text-[#EDEDEB]">Ascolta Ora</div>
                    <div className="text-[10px] text-[#888885] font-mono mt-0.5 truncate">
                      Tracce &amp; Videoclip Ufficiali
                    </div>
                  </a>
                </div>

                {/* Direct quick action */}
                <div className="flex items-center gap-3">
                  <a
                    href={spotifyDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 px-4 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-['Cinzel_Decorative',serif] font-black text-xs uppercase tracking-wider text-center switch-transition flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Ascolta Subito su Spotify</span>
                  </a>

                  <a
                    href="#tracklist"
                    className="py-3 px-4 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#EDEDEB] border border-white/[0.12] hover:border-[#FF4D00] text-xs font-['Cinzel_Decorative',serif] uppercase tracking-wider switch-transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Tracklist</span>
                    <ChevronRight className="w-4 h-4 text-[#E52521]" />
                  </a>
                </div>
              </div>

              {/* Features Pill */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                <div className="p-3 bg-[#141414] border border-white/[0.12]">
                  <div className="text-[#E52521] font-bold text-sm">14</div>
                  <div className="text-[#888885] text-[10px] uppercase font-['Cinzel_Decorative',serif]">Tracce</div>
                </div>
                <div className="p-3 bg-[#141414] border border-white/[0.12]">
                  <div className="text-[#E52521] font-bold text-sm">16</div>
                  <div className="text-[#888885] text-[10px] uppercase font-['Cinzel_Decorative',serif]">Famiglia</div>
                </div>
                <div className="p-3 bg-[#141414] border border-white/[0.12]">
                  <div className="text-[#E52521] font-bold text-sm">100%</div>
                  <div className="text-[#888885] text-[10px] uppercase font-['Cinzel_Decorative',serif]">171 Studio</div>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* ========================================================================= */}
        {/* STREAMING PLATFORMS HUB: ALL OFFICIAL LINKS */}
        {/* ========================================================================= */}
        <section className="mb-24 sm:mb-32">
          <div className="text-center mb-10">
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E52521] font-bold block mb-1">
              DISPONIBILE OVUNQUE
            </span>
            <h3 className="text-2xl sm:text-4xl font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB]">
              Ascolta Su Tutte le Piattaforme
            </h3>
            <p className="text-sm font-['Playfair_Display',serif] italic text-[#888885] mt-1">
              Scegli la tua app preferita per lo streaming in alta fedeltà
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            
            {/* Spotify */}
            <a
              href={spotifyDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-[#141414] border border-white/[0.12] hover:border-emerald-400 text-center switch-transition group"
            >
              <div className="w-10 h-10 bg-[#0A0A0A] border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center mb-2 group-hover:bg-emerald-500 group-hover:text-black switch-transition">
                <Music className="w-5 h-5" />
              </div>
              <div className="font-['Cinzel_Decorative',serif] font-bold text-[#EDEDEB] text-xs">Spotify</div>
              <div className="text-[10px] font-mono text-emerald-400 mt-0.5">Stream Diretto</div>
            </a>

            {/* Apple Music */}
            <a
              href="https://music.apple.com/it/search?term=The+God+Cypher+171+Studio"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-[#141414] border border-white/[0.12] hover:border-[#FF4D00] text-center switch-transition group"
            >
              <div className="w-10 h-10 bg-[#0A0A0A] border border-[#FF4D00]/40 text-[#FF4D00] mx-auto flex items-center justify-center mb-2 group-hover:bg-[#FF4D00] group-hover:text-[#0A0A0A] switch-transition">
                <Radio className="w-5 h-5" />
              </div>
              <div className="font-['Cinzel_Decorative',serif] font-bold text-[#EDEDEB] text-xs">Apple Music</div>
              <div className="text-[10px] font-mono text-[#FF4D00] mt-0.5">Lossless Audio</div>
            </a>

            {/* YouTube Music */}
            <a
              href="https://www.youtube.com/results?search_query=The+God+Cypher+171+Studio"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-[#141414] border border-white/[0.12] hover:border-[#E52521] text-center switch-transition group"
            >
              <div className="w-10 h-10 bg-[#0A0A0A] border border-[#E52521]/40 text-[#E52521] mx-auto flex items-center justify-center mb-2 group-hover:bg-[#E52521] group-hover:text-white switch-transition">
                <Play className="w-5 h-5 fill-current" />
              </div>
              <div className="font-['Cinzel_Decorative',serif] font-bold text-[#EDEDEB] text-xs">YouTube</div>
              <div className="text-[10px] font-mono text-[#E52521] mt-0.5">Video &amp; Tracce</div>
            </a>

            {/* Amazon Music */}
            <a
              href="https://music.amazon.it/search/The+God+Cypher"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-[#141414] border border-white/[0.12] hover:border-[#FF4D00] text-center switch-transition group"
            >
              <div className="w-10 h-10 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] mx-auto flex items-center justify-center mb-2 group-hover:bg-[#FF4D00] group-hover:text-[#0A0A0A] switch-transition">
                <Music className="w-5 h-5" />
              </div>
              <div className="font-['Cinzel_Decorative',serif] font-bold text-[#EDEDEB] text-xs">Amazon</div>
              <div className="text-[10px] font-mono text-[#888885] mt-0.5">Ultra HD</div>
            </a>

            {/* Tidal */}
            <a
              href="https://tidal.com/search?q=The+God+Cypher"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-[#141414] border border-white/[0.12] hover:border-[#FF4D00] text-center switch-transition group"
            >
              <div className="w-10 h-10 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] mx-auto flex items-center justify-center mb-2 group-hover:bg-[#FF4D00] group-hover:text-[#0A0A0A] switch-transition">
                <Award className="w-5 h-5" />
              </div>
              <div className="font-['Cinzel_Decorative',serif] font-bold text-[#EDEDEB] text-xs">Tidal</div>
              <div className="text-[10px] font-mono text-[#888885] mt-0.5">Master Quality</div>
            </a>

            {/* Deezer */}
            <a
              href="https://www.deezer.com/search/The%20God%20Cypher"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-[#141414] border border-white/[0.12] hover:border-[#FF4D00] text-center switch-transition group"
            >
              <div className="w-10 h-10 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] mx-auto flex items-center justify-center mb-2 group-hover:bg-[#FF4D00] group-hover:text-[#0A0A0A] switch-transition">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="font-['Cinzel_Decorative',serif] font-bold text-[#EDEDEB] text-xs">Deezer</div>
              <div className="text-[10px] font-mono text-[#888885] mt-0.5">HiFi Sound</div>
            </a>

          </div>
        </section>

        {/* ========================================================================= */}
        {/* GODFATHER STYLE TRACKLIST: STREAMING LINKS FOR EVERY TRACK */}
        {/* ========================================================================= */}
        <section id="tracklist" className="mb-24 sm:mb-32">
          <div className="text-center mb-10">
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E52521] font-bold block mb-1">
              IL REGISTRO UFFICIALE DEI BRANI
            </span>
            <h3 className="text-3xl sm:text-5xl font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB]">
              La Tracklist del Padrino
            </h3>
            <p className="text-sm font-['Playfair_Display',serif] italic text-[#888885] max-w-xl mx-auto mt-2">
              Ascolta ogni singolo brano direttamente sulla tua piattaforma preferita
            </p>

            {/* Quick View Cover & Tracklist Artwork */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
              <button
                type="button"
                onClick={() => {
                  setActiveCover('back');
                  setIsCoverZoomOpen(true);
                }}
                className="px-4 py-2.5 bg-[#141414] hover:bg-[#E52521] border border-[#E52521]/60 text-[#EDEDEB] font-['Cinzel_Decorative',serif] text-xs uppercase tracking-wider switch-transition flex items-center gap-2 cursor-pointer"
              >
                <Eye className="w-4 h-4 text-[#FF4D00]" />
                <span>Vedi Retro con Tracklist Stampata</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveCover('locandina');
                  setIsCoverZoomOpen(true);
                }}
                className="px-4 py-2.5 bg-[#141414] hover:bg-[#1A1A1A] border border-white/[0.12] hover:border-[#FF4D00] text-[#EDEDEB] font-['Cinzel_Decorative',serif] text-xs uppercase tracking-wider switch-transition flex items-center gap-2 cursor-pointer"
              >
                <Eye className="w-4 h-4 text-[#E52521]" />
                <span>Vedi Locandina Poster (16 Artisti in Ordine)</span>
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-8 bg-[#141414] border border-white/[0.12] relative">
            <div className="divide-y divide-white/[0.08]">
              {TRACKLIST.map((track) => (
                <div
                  key={track.num}
                  className="py-4 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#0A0A0A]/60 px-3 switch-transition group"
                >
                  {/* Left: Roman numeral, Title in Godfather font, Artists */}
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <span className="w-8 sm:w-10 text-center font-['Cinzel_Decorative',serif] font-bold text-sm sm:text-base text-[#E52521] shrink-0">
                      {track.roman}.
                    </span>

                    <div className="min-w-0">
                      <h4 className="font-['Cinzel_Decorative',serif] font-bold text-base sm:text-lg text-[#EDEDEB] group-hover:text-[#FF4D00] switch-transition truncate">
                        {track.title}
                      </h4>
                      <p className="text-xs sm:text-sm font-['Playfair_Display',serif] italic text-[#888885] truncate">
                        {track.artists}
                      </p>
                    </div>
                  </div>

                  {/* Right: Streaming Link Buttons to all major platforms */}
                  <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 self-start md:self-center pl-11 md:pl-0">
                    
                    {/* Spotify */}
                    <a
                      href={`https://open.spotify.com/search/${encodeURIComponent(track.spotifyQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 bg-[#0A0A0A] hover:bg-emerald-500 text-emerald-400 hover:text-black border border-emerald-500/30 text-[10px] font-mono uppercase font-bold switch-transition flex items-center gap-1"
                      title={`Ascolta "${track.title}" su Spotify`}
                    >
                      <Music className="w-3 h-3" />
                      <span>Spotify</span>
                    </a>

                    {/* Apple Music */}
                    <a
                      href={`https://music.apple.com/it/search?term=${encodeURIComponent(track.appleQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 bg-[#0A0A0A] hover:bg-[#FF4D00] text-[#FF4D00] hover:text-[#0A0A0A] border border-[#FF4D00]/40 text-[10px] font-mono uppercase font-bold switch-transition flex items-center gap-1"
                      title={`Ascolta "${track.title}" su Apple Music`}
                    >
                      <Radio className="w-3 h-3" />
                      <span>Apple</span>
                    </a>

                    {/* YouTube */}
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(track.ytQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 bg-[#0A0A0A] hover:bg-[#E52521] text-[#E52521] hover:text-white border border-[#E52521]/40 text-[10px] font-mono uppercase font-bold switch-transition flex items-center gap-1"
                      title={`Cerca "${track.title}" su YouTube`}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>YouTube</span>
                    </a>

                    {/* Amazon */}
                    <a
                      href={`https://music.amazon.it/search/${encodeURIComponent(track.amazonQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hidden sm:flex px-2.5 py-1.5 bg-[#0A0A0A] hover:bg-[#EDEDEB] text-[#888885] hover:text-[#0A0A0A] border border-white/[0.12] text-[10px] font-mono uppercase font-bold switch-transition items-center gap-1"
                      title={`Ascolta "${track.title}" su Amazon Music`}
                    >
                      <span>Amazon</span>
                    </a>

                    {/* Duration */}
                    <span className="font-mono text-xs text-[#888885] w-10 text-right ml-1 tabular-nums">
                      {track.duration}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* "LA FAMIGLIA DI THE GOD CYPHER" — IMAGES FROM N. 18 TO 33 */}
        {/* ========================================================================= */}
        <section className="mb-24 sm:mb-32">
          <div className="text-center mb-12">
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E52521] font-bold block mb-1">
              I SEDICI PROTAGONISTI UFFICIALI
            </span>
            <h3 className="text-3xl sm:text-5xl font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB]">
              La Famiglia di The God Cypher
            </h3>
            <p className="text-sm sm:text-base font-['Playfair_Display',serif] italic text-[#888885] max-w-2xl mx-auto mt-2">
              Le 16 tavole ufficiali originali (dalla n. 18 alla n. 33) dedicate a ciascun membro del collettivo
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-6">
            {FAMIGLIA_MEMBERS.map((member) => (
              <HardwareTiltCard
                key={member.id}
                maxTilt={6}
                glareColor="ruby"
                showCornerRivets={true}
                onClick={() => setZoomedCard(member)}
                className="group p-3 sm:p-4 bg-[#141414] border border-white/[0.12] hover:border-[#E52521] flex flex-col items-center text-center relative overflow-hidden cursor-pointer switch-transition"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setZoomedCard(member);
                  }
                }}
                aria-label={`Visualizza opera di ${member.title}`}
              >
                {/* 1400x1400 Artwork (18.jpg to 33.jpg) */}
                <div className="w-full aspect-square overflow-hidden bg-[#0A0A0A] border border-white/[0.12] mb-3 relative group-hover:border-[#E52521]/60 switch-transition">
                  <img
                    src={getAssetUrl(`/assets/the-god-cypher/famiglia/${member.imageNum}.jpg`)}
                    alt={member.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  
                  {/* Subtle corner badge with Roman Numeral */}
                  <div className="absolute top-2 left-2 px-2 py-0.5 bg-[#0A0A0A]/90 border border-[#E52521]/60 text-[10px] font-['Cinzel_Decorative',serif] font-bold text-[#E52521]">
                    {member.roman}
                  </div>

                  <div className="absolute inset-0 bg-[#0A0A0A]/60 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center">
                    <span className="p-2 bg-[#0A0A0A] text-[#EDEDEB] border border-[#E52521]">
                      <Eye className="w-4 h-4 text-[#E52521]" />
                    </span>
                  </div>
                </div>

                <h4 className="font-['Cinzel_Decorative',serif] font-bold text-sm sm:text-base text-[#EDEDEB] group-hover:text-[#FF4D00] switch-transition truncate w-full">
                  {member.title}
                </h4>

                <span className="text-[10px] font-mono text-[#E52521] uppercase tracking-widest mt-0.5">
                  OPERA #{member.imageNum}
                </span>

                <p className="text-[11px] font-['Playfair_Display',serif] italic text-[#888885] mt-1 line-clamp-1 w-full">
                  {member.subtitle}
                </p>
              </HardwareTiltCard>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* EXCLUSIVE LOCKED BOOKLET TEASER (NON SFOGLIABILE — RISERVATO AL DOWNLOAD/CD) */}
        {/* ========================================================================= */}
        <section className="mb-24 sm:mb-32 p-8 sm:p-12 bg-[#141414] border border-white/[0.12] relative overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            <div className="md:col-span-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#0A0A0A] border border-[#E52521]/60 text-[#E52521] text-xs font-mono uppercase tracking-widest mb-3 font-bold">
                <Lock className="w-3.5 h-3.5" />
                <span>CONTENUTO ESCLUSIVO RISERVATO AI POSSESSORI</span>
              </div>

              <h3 className="text-2xl sm:text-4xl font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB] mb-3">
                Il Booklet Ufficiale di 16 Pagine
              </h3>

              <p className="text-sm sm:text-base font-['Playfair_Display',serif] italic text-[#B5B5B0] leading-relaxed mb-6">
                Il libretto integrale da collezione di 16 pagine con foto d'archivio inedite, testi completi dei brani, dediche e retroscena esclusivi della registrazione è un'esclusiva protetta.
                È incluso in formato digitale ad altissima risoluzione nel pacchetto <strong className="text-[#EDEDEB]">Master Pack Digitale (€4.99)</strong> e stampato su carta patinata di pregio all'interno del <strong className="text-[#EDEDEB]">CD Audio Deluxe Pack (€9.99)</strong>.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={spotifyDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-black font-['Cinzel_Decorative',serif] font-black text-xs uppercase tracking-wider switch-transition flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Ascolta su Spotify</span>
                </a>
                <a
                  href="https://music.apple.com/it/search?term=The+God+Cypher+171+Studio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB] font-['Cinzel_Decorative',serif] font-black text-xs uppercase tracking-wider switch-transition flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Acquista su Apple / iTunes</span>
                </a>
                <a
                  href="https://music.amazon.it/search/The+God+Cypher"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#EDEDEB] border border-white/[0.12] hover:border-[#FF4D00] font-['Cinzel_Decorative',serif] text-xs uppercase tracking-wider switch-transition flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Amazon Music</span>
                </a>
              </div>
            </div>

            {/* Locked Visual Teaser */}
            <div className="md:col-span-4 flex justify-center">
              <div className="relative w-56 sm:w-64 aspect-[3/4] overflow-hidden border border-[#E52521]/60 bg-[#0A0A0A]">
                <img
                  src={getAssetUrl('/assets/the-god-cypher/booklet/1.jpg')}
                  alt="Booklet Copertina"
                  className="w-full h-full object-cover filter blur-[3px] scale-105"
                />
                <div className="absolute inset-0 bg-[#0A0A0A]/70 flex flex-col items-center justify-center p-4 text-center">
                  <div className="w-12 h-12 bg-[#E52521] text-white flex items-center justify-center mb-3">
                    <Lock className="w-6 h-6" />
                  </div>
                  <span className="font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB] text-xs uppercase tracking-wider">
                    BOOKLET PROTETTO
                  </span>
                  <span className="text-[10px] font-mono text-[#888885] mt-1">
                    Incluso nel Download ZIP &amp; CD Fisico
                  </span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ========================================================================= */}
        {/* OFFICIAL PLATFORM STORE LINKS */}
        {/* ========================================================================= */}
        <section id="store" className="mb-24 sm:mb-32">
          <div className="text-center mb-10">
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E52521] font-bold block mb-1">
              ACQUISTA &amp; ASCOLTA ONLINE
            </span>
            <h3 className="text-3xl sm:text-5xl font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB]">
              Disponibile Sugli Store Digitali
            </h3>
            <p className="text-sm sm:text-base font-['Playfair_Display',serif] italic text-[#888885] max-w-xl mx-auto mt-2">
              Acquista o ascolta "The God Cypher" direttamente sulla tua piattaforma musicale preferita
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {[
              {
                name: 'Apple Music & iTunes',
                tag: 'ACQUISTA ALBUM / LOSSLESS',
                desc: 'Acquista l\'album completo su iTunes Store o ascoltalo in Lossless su Apple Music.',
                href: 'https://music.apple.com/it/search?term=The+God+Cypher+171+Studio',
                cta: 'Apri su Apple / iTunes',
                border: 'border-white/[0.12] hover:border-[#FF4D00]',
                btn: 'bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] hover:text-[#EDEDEB]',
              },
              {
                name: 'Amazon Music',
                tag: 'ACQUISTA MP3 / ULTRA HD',
                desc: 'Acquista le tracce o l\'album digitale su Amazon Music Italia.',
                href: 'https://music.amazon.it/search/The+God+Cypher',
                cta: 'Acquista su Amazon Music',
                border: 'border-white/[0.12] hover:border-[#FF4D00]',
                btn: 'bg-[#0A0A0A] hover:bg-[#FF4D00] text-[#EDEDEB] hover:text-[#0A0A0A] border border-white/[0.12]',
              },
              {
                name: 'Spotify',
                tag: 'STREAMING UFFICIALE',
                desc: 'Salva la playlist e ascolta tutte le 14 tracce di The God Cypher su Spotify.',
                href: spotifyDirectUrl,
                cta: 'Apri su Spotify',
                border: 'border-white/[0.12] hover:border-emerald-400',
                btn: 'bg-emerald-500 hover:bg-emerald-400 text-black',
              },
              {
                name: 'YouTube & YouTube Music',
                tag: 'VIDEO & AUDIO HD',
                desc: 'Ascolta l\'album completo e guarda i videoclip ufficiali su YouTube.',
                href: 'https://www.youtube.com/results?search_query=The+God+Cypher+171+Studio',
                cta: 'Apri su YouTube',
                border: 'border-white/[0.12] hover:border-[#E52521]',
                btn: 'bg-[#E52521] hover:bg-[#FF4D00] text-white hover:text-[#0A0A0A]',
              },
              {
                name: 'Tidal',
                tag: 'HI-RES / MASTER QUALITY',
                desc: 'Streaming ad alta risoluzione master direttamente su Tidal.',
                href: 'https://tidal.com/search?q=The+God+Cypher',
                cta: 'Apri su Tidal',
                border: 'border-white/[0.12] hover:border-[#FF4D00]',
                btn: 'bg-[#0A0A0A] hover:bg-[#FF4D00] text-[#EDEDEB] hover:text-[#0A0A0A] border border-white/[0.12]',
              },
              {
                name: 'Deezer',
                tag: 'HI-FI STREAMING',
                desc: 'Ascolta The God Cypher in qualità Hi-Fi su Deezer.',
                href: 'https://www.deezer.com/search/The%20God%20Cypher',
                cta: 'Apri su Deezer',
                border: 'border-white/[0.12] hover:border-[#FF4D00]',
                btn: 'bg-[#0A0A0A] hover:bg-[#FF4D00] text-[#EDEDEB] hover:text-[#0A0A0A] border border-white/[0.12]',
              },
            ].map((platform) => (
              <a
                key={platform.name}
                href={platform.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`p-6 bg-[#141414] border ${platform.border} flex flex-col justify-between gap-5 switch-transition`}
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#888885] font-bold">
                    {platform.tag}
                  </span>
                  <h4 className="text-xl font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB] mt-1.5 mb-2">
                    {platform.name}
                  </h4>
                  <p className="text-xs text-[#888885] font-light leading-relaxed">
                    {platform.desc}
                  </p>
                </div>
                <span className={`w-full py-3 px-4 font-['Cinzel_Decorative',serif] font-black text-xs uppercase tracking-wider text-center flex items-center justify-center gap-2 switch-transition ${platform.btn}`}>
                  <span>{platform.cta}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* STUDIO CREDITS & BOTTOM CALL TO ACTION */}
        {/* ========================================================================= */}
        <section className="text-center p-8 sm:p-12 bg-[#141414] border border-white/[0.12]">
          <h4 className="text-xl sm:text-2xl font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB] mb-2">
            Vuoi Realizzare il Tuo Prossimo Album a 171 Studio?
          </h4>
          <p className="text-sm font-['Playfair_Display',serif] italic text-[#888885] max-w-xl mx-auto mb-6">
            Mettiamo a tua disposizione i nostri tecnici, i plugin DSP innovativi e le sale acustiche professionali per dare al tuo suono la massima identità.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('prenota-sessione')}
              className="px-6 py-3 bg-[#E52521] hover:bg-[#FF4D00] text-white hover:text-[#0A0A0A] font-['Cinzel_Decorative',serif] font-black text-xs uppercase tracking-widest switch-transition cursor-pointer"
            >
              Prenota Sessione in Studio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('chi-siamo')}
              className="px-6 py-3 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#EDEDEB] border border-white/[0.12] hover:border-[#FF4D00] font-['Cinzel_Decorative',serif] text-xs uppercase tracking-widest switch-transition cursor-pointer"
            >
              Scopri lo Studio
            </button>
          </div>
        </section>

      </div>

      {/* ========================================================================= */}
      {/* ZOOM MODAL FOR COVER FRONTE / RETRO & TRACKLIST / LOCANDINA POSTER        */}
      {/* ========================================================================= */}
      {isCoverZoomOpen && (
        <div className="fixed inset-0 z-50 bg-[#0A0A0A]/95 flex flex-col items-center justify-center p-4">
          <div className="relative max-w-2xl w-full flex flex-col items-center">
            
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/[0.12] mb-4">
              <div>
                <span className="text-[10px] font-mono text-[#E52521] uppercase tracking-widest font-bold block">
                  THE GOD CYPHER • ARTWORK UFFICIALE
                </span>
                <h4 className="font-['Cinzel_Decorative',serif] font-bold text-lg text-[#EDEDEB]">
                  {activeCover === 'front' && 'Copertina Fronte Ufficiale'}
                  {activeCover === 'back' && 'Retro Album & Tracklist Ufficiale (171 Studio)'}
                  {activeCover === 'locandina' && 'Locandina Poster Ufficiale • 16 Artisti della Famiglia'}
                </h4>
              </div>
              
              <div className="flex items-center gap-2">
                {/* Switcher within modal */}
                <div className="flex items-center gap-1 bg-[#141414] p-1 border border-white/[0.12] text-[10px] font-['Cinzel_Decorative',serif]">
                  <button
                    type="button"
                    onClick={() => setActiveCover('front')}
                    className={`px-2.5 py-1 switch-transition cursor-pointer ${activeCover === 'front' ? 'bg-[#E52521] text-white font-bold' : 'text-[#888885] hover:text-[#EDEDEB]'}`}
                  >
                    Fronte
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCover('back')}
                    className={`px-2.5 py-1 switch-transition cursor-pointer ${activeCover === 'back' ? 'bg-[#E52521] text-white font-bold' : 'text-[#888885] hover:text-[#EDEDEB]'}`}
                  >
                    Retro
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCover('locandina')}
                    className={`px-2.5 py-1 switch-transition cursor-pointer ${activeCover === 'locandina' ? 'bg-[#E52521] text-white font-bold' : 'text-[#888885] hover:text-[#EDEDEB]'}`}
                  >
                    Poster
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCoverZoomOpen(false)}
                  className="p-2 bg-[#141414] border border-white/[0.12] text-[#EDEDEB] hover:bg-[#E52521] switch-transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="w-full aspect-square overflow-hidden border border-[#E52521]/60 bg-[#0A0A0A]">
              <img
                src={getAssetUrl(
                  activeCover === 'front' 
                    ? '/assets/the-god-cypher/covers/cover-front.webp' 
                    : activeCover === 'back' 
                      ? '/assets/the-god-cypher/covers/cover-back.jpg' 
                      : '/assets/the-god-cypher/covers/locandina.png'
                )}
                alt="The God Cypher Artwork Fullscreen"
                className="w-full h-full object-cover"
              />
            </div>

            <p className="mt-4 font-['Playfair_Display',serif] italic text-xs text-[#888885] text-center">
              {activeCover === 'front' && 'Copertina fronte originale "The God Cypher vol. 1"'}
              {activeCover === 'back' && 'Retro originale con le 14 tracce ufficiali e dicitura: Rec, Mix, Master, Produzioni 171 Studio'}
              {activeCover === 'locandina' && 'Locandina ufficiale con i 16 protagonisti della famiglia ordinati per riga: Resla, Piotre, Adrihaine, Albert, Beltax, Ditt, Igor Rozanov, 3 Warriors, Matovato, Yole, Costavich, Van Iena, Flusso, Lelò, Skietto, Ludò'}
            </p>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ZOOM MODAL FOR FAMIGLIA 1400x1400 ARTWORK */}
      {/* ========================================================================= */}
      {zoomedCard && (
        <div className="fixed inset-0 z-50 bg-[#0A0A0A]/95 flex flex-col items-center justify-center p-4">
          <div className="relative max-w-xl w-full flex flex-col items-center">
            
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/[0.12] mb-4">
              <div>
                <span className="text-[10px] font-mono text-[#E52521] uppercase tracking-widest">
                  LA FAMIGLIA • OPERA #{zoomedCard.imageNum}
                </span>
                <h4 className="font-['Cinzel_Decorative',serif] font-bold text-lg text-[#EDEDEB]">
                  {zoomedCard.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setZoomedCard(null)}
                className="p-2 bg-[#141414] border border-white/[0.12] text-[#EDEDEB] hover:bg-[#E52521] switch-transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full aspect-square overflow-hidden border border-[#E52521]/60 bg-[#0A0A0A]">
              <img
                src={getAssetUrl(`/assets/the-god-cypher/famiglia/${zoomedCard.imageNum}.jpg`)}
                alt={zoomedCard.title}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="mt-4 font-['Playfair_Display',serif] italic text-sm text-[#888885] text-center">
              {zoomedCard.subtitle}
            </p>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CHECKOUT / ORDER MODAL (PHYSICAL CD OR DIGITAL DOWNLOAD) */}
      {/* ========================================================================= */}
      {isOrderModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0A0A0A]/95 flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-[#141414] border border-white/[0.12] p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.12] mb-5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#E52521] font-bold block">
                  {orderTier === 'physical' 
                    ? 'ORDINE COPIA FISICA & DIGITALE' 
                    : (orderTier === 'digital_master' ? 'DOWNLOAD DIGITALE MASTER PACK' : 'DOWNLOAD DIGITALE ESSENTIAL MP3')}
                </span>
                <h3 className="text-xl sm:text-2xl font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB]">
                  The God Cypher — {orderTier === 'physical' ? 'CD Deluxe Pack' : (orderTier === 'digital_master' ? 'Master Pack (€4.99)' : 'Solo MP3 (€2.99)')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOrderModalOpen(false)}
                className="text-[#888885] hover:text-[#EDEDEB] text-xs font-mono p-1 cursor-pointer switch-transition"
              >
                ✕
              </button>
            </div>

            {orderSuccess && completedOrder ? (
              completedOrder.paymentStatus !== 'saldato' ? (
                /* PENDING PAYMENT STATE: DOWNLOAD IS STRICTLY LOCKED UNTIL VERIFIED */
                <div className="space-y-4 py-2">
                  {/* Status Banner */}
                  <div className="text-center">
                    <div className="w-14 h-14 bg-[#0A0A0A] text-[#FF4D00] mx-auto flex items-center justify-center mb-2.5 border border-[#FF4D00]/40">
                      <Clock className="w-7 h-7 animate-pulse" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF4D00] font-bold block">
                      ORDINE #{completedOrder.orderCode} CREATO • IN ATTESA DEL SALDO PAYPAL
                    </span>
                    <h4 className="text-xl sm:text-2xl font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB] mt-0.5">
                      Completa il Pagamento PayPal
                    </h4>
                    <div className="text-xs text-[#888885] font-mono mt-1">
                      Destinatario: <strong className="text-[#FF4D00]">171studiomessina@gmail.com</strong> • Importo Esatto: <strong className="text-[#EDEDEB]">€{completedOrder.totalAmount.toFixed(2)}</strong>
                    </div>
                  </div>

                  {/* Summary Details */}
                  <div className="p-4 bg-[#0A0A0A] border border-white/[0.12] space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                      <span className="text-[#888885]">Prodotto:</span>
                      <span className="text-[#EDEDEB] font-bold">{completedOrder.productTitle}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                      <span className="text-[#888885]">Totale da Saldare:</span>
                      <span className="text-[#FF4D00] font-bold text-sm">€{completedOrder.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                      <span className="text-[#888885]">Email Registrata:</span>
                      <span className="text-[#EDEDEB]">{completedOrder.userEmail}</span>
                    </div>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-[#888885]">Stato Download:</span>
                      <span className="px-2 py-0.5 bg-[#141414] text-[#FF4D00] border border-[#FF4D00]/40 font-bold text-[10px] uppercase flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        <span>Bloccato fino a ricezione saldo</span>
                      </span>
                    </div>
                  </div>

                  {/* Step 1: Open PayPal */}
                  <div className="p-4 bg-[#0A0A0A] border border-[#ffc439]/40 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#ffc439] flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4" />
                        <span>FASE 1: Effettua il Pagamento su PayPal</span>
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-[#141414] border border-[#ffc439]/30 text-[#ffc439]">
                        171studiomessina@gmail.com
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-[#888885] leading-relaxed">
                      Clicca sul pulsante per aprire PayPal e inviare l'importo di <strong className="text-[#EDEDEB]">€{completedOrder.totalAmount.toFixed(2)}</strong> a favore di <strong className="text-[#FF4D00]">171studiomessina@gmail.com</strong> (specificando come nota/causale <strong className="text-[#EDEDEB]">#{completedOrder.orderCode}</strong>).
                    </p>
                    <a
                      href={
                        completedOrder.paypalPaymentUrl && isSafeExternalUrl(completedOrder.paypalPaymentUrl)
                          ? completedOrder.paypalPaymentUrl
                          : `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${encodeURIComponent('171studiomessina@gmail.com')}&currency_code=EUR&amount=${completedOrder.totalAmount.toFixed(2)}&item_name=${encodeURIComponent(`171 Studio - The God Cypher (#${completedOrder.orderCode})`)}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 bg-[#ffc439] hover:bg-[#f4b82d] text-black font-['Cinzel_Decorative',serif] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 switch-transition cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Paga Ora €{completedOrder.totalAmount.toFixed(2)} su PayPal</span>
                    </a>
                  </div>

                  {/* Step 2: Verification Form */}
                  <div className="p-4 bg-[#0A0A0A] border border-white/[0.12] space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#EDEDEB]">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>FASE 2: Verifica Transazione &amp; Sblocca Download</span>
                    </div>
                    <p className="text-[11px] font-mono text-[#888885] leading-relaxed">
                      Una volta completato il pagamento, inserisci qui l'<strong>ID Transazione PayPal</strong> o il <strong>Codice Ricevuta</strong> (es. <code className="text-[#FF4D00]">9AB12345CD67890EF</code> o codice ricevuta email) per verificare la transazione, registrare il saldo sul sito e sbloccare istantaneamente il Master Pack.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={paypalTxInput}
                        onChange={(e) => {
                          setPaypalTxInput(e.target.value);
                          if (verificationError) setVerificationError(null);
                        }}
                        placeholder="Inserisci ID Transazione / Ricevuta PayPal..."
                        className="flex-1 px-3.5 py-2.5 bg-[#141414] border border-white/[0.12] text-[#EDEDEB] font-mono text-xs focus:outline-none focus:border-[#FF4D00] placeholder:text-[#888885]/60 uppercase"
                      />
                      <button
                        type="button"
                        onClick={() => handleVerifyTransaction(completedOrder.id)}
                        disabled={isVerifying || !paypalTxInput.trim()}
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-black font-mono text-xs font-black uppercase tracking-wider switch-transition cursor-pointer flex items-center justify-center gap-2 shrink-0"
                      >
                        {isVerifying ? (
                          <>
                            <Clock className="w-3.5 h-3.5 animate-spin" />
                            <span>Verifica...</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Verifica e Sblocca</span>
                          </>
                        )}
                      </button>
                    </div>

                    {verificationError && (
                      <div className="p-2.5 bg-[#E52521]/10 border border-[#E52521]/50 flex items-start gap-2 text-[11px] font-mono text-[#E52521]">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{verificationError}</span>
                      </div>
                    )}
                  </div>

                  {/* Locked Download Card Teaser */}
                  <div className="p-4 bg-[#0A0A0A] border border-white/[0.12] space-y-2 opacity-80">
                    <div className="flex items-center gap-2 text-[#888885] font-mono text-xs font-bold">
                      <Lock className="w-4 h-4 text-[#FF4D00]" />
                      <span>Download Master Protetto (217 MB WAV 24-bit / MP3 320k)</span>
                    </div>
                    <p className="text-[11px] font-mono text-[#888885] leading-relaxed">
                      I file audio in qualità studio master, le copertine ad alta risoluzione e il booklet digitale saranno resi scaricabili non appena confermata la transazione PayPal con la FASE 2 qui sopra.
                    </p>
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#141414] border border-white/[0.12] text-[#888885] font-mono text-xs font-bold uppercase tracking-wider cursor-not-allowed"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Download Bloccato (In Attesa del Saldo)</span>
                    </button>
                  </div>

                  {/* Footer Buttons */}
                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsOrderModalOpen(false);
                        onNavigate('il-mio-account');
                      }}
                      className="w-full sm:flex-1 py-3 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#FF4D00] border border-white/[0.12] hover:border-[#FF4D00] font-mono text-xs font-bold uppercase switch-transition cursor-pointer text-center"
                    >
                      Completa Più Tardi in 'Il Mio Account' ➔
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsOrderModalOpen(false)}
                      className="w-full sm:w-auto px-6 py-3 bg-[#0A0A0A] hover:bg-[#1A1A1A] border border-white/[0.12] text-[#EDEDEB] font-mono text-xs font-bold uppercase switch-transition cursor-pointer"
                    >
                      Chiudi
                    </button>
                  </div>
                </div>
              ) : (
                /* PAID & VERIFIED STATE: DOWNLOAD UNLOCKED */
                <div className="space-y-4 py-2">
                  {/* Header confirmation badge */}
                  <div className="text-center">
                    <div className="w-14 h-14 bg-[#0A0A0A] text-emerald-400 mx-auto flex items-center justify-center mb-2.5 border border-emerald-500/40">
                      <Check className="w-7 h-7" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold block">
                      ✓ TRANSAZIONE PAYPAL VERIFICATA &amp; REGISTRATA CON SUCCESSO
                    </span>
                    <h4 className="text-xl sm:text-2xl font-['Cinzel_Decorative',serif] font-black text-[#EDEDEB] mt-0.5">
                      Pagamento Verificato: Download Sbloccato!
                    </h4>
                    <div className="text-xs text-[#888885] font-mono mt-1">
                      Accreditato a: <strong className="text-[#FF4D00]">171studiomessina@gmail.com</strong>
                    </div>
                  </div>

                  {/* PayPal Official Transaction Card */}
                  <div className="p-4 bg-[#0A0A0A] border border-white/[0.12] space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                      <span className="text-[#888885]">Codice Ordine:</span>
                      <span className="text-[#E52521] font-bold text-sm">#{completedOrder.orderCode}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                      <span className="text-[#888885]">ID Transazione PayPal:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-emerald-400 font-bold select-all">{completedOrder.paypalTransactionId}</span>
                        <button
                          type="button"
                          onClick={() => {
                            if (completedOrder.paypalTransactionId) {
                              navigator.clipboard.writeText(completedOrder.paypalTransactionId);
                              setCopiedTxId(true);
                              setTimeout(() => setCopiedTxId(false), 2000);
                            }
                          }}
                          className="text-[10px] px-1.5 py-0.5 bg-[#141414] border border-white/[0.12] text-[#888885] hover:text-[#EDEDEB]"
                          title="Copia ID Transazione"
                        >
                          {copiedTxId ? 'Copiato!' : <Copy className="w-3 h-3 inline" />}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                      <span className="text-[#888885]">Importo Saldato:</span>
                      <span className="text-[#EDEDEB] font-bold text-sm">€{completedOrder.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                      <span className="text-[#888885]">Email Convalidata:</span>
                      <span className="text-emerald-400 font-bold">{completedOrder.userEmail} (✓ Convalidata)</span>
                    </div>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-[#888885]">Avanzamento Ordine:</span>
                      <span className="px-2 py-0.5 bg-[#141414] text-emerald-400 border border-emerald-500/40 font-bold text-[10px] uppercase">
                        {completedOrder.orderType === 'digital'
                          ? 'Completato'
                          : completedOrder.shippingMethod === 'pickup'
                          ? 'Pronto Ritiro in Sede'
                          : 'In Elaborazione Laboratorio'}
                      </span>
                    </div>
                  </div>

                  {/* Unlocked Download Card */}
                  <div className="p-4 bg-[#0A0A0A] border border-emerald-500/50 space-y-2.5">
                    <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold">
                      <Sparkles className="w-4 h-4" />
                      <span>Download Sbloccato con Successo!</span>
                    </div>
                    <p className="text-[11px] font-mono text-[#888885] leading-relaxed">
                      {orderTier === 'digital_mp3'
                        ? "L'archivio THE_GOD_CYPHER_MP3_EDITION.zip (206 MB, 14 tracce MP3 ad alta fedeltà a 320 kbps) è ora pronto per il download."
                        : "L'archivio completo THE_GOD_CYPHER_PREMIUM_WAVE.zip (14 tracce Master WAV 24-bit studio lossless + MP3 320k, copertine e le 16 grafiche ufficiali dei singoli) è sbloccato."
                      }
                    </p>
                    <div>
                      <a
                        href={orderTier === 'digital_mp3' ? ALBUM_MP3_DOWNLOAD_URL : ALBUM_MASTER_DOWNLOAD_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={orderTier === 'digital_mp3' ? "THE_GOD_CYPHER_MP3_EDITION.zip" : "THE_GOD_CYPHER_PREMIUM_WAVE.zip"}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-['Cinzel_Decorative',serif] font-black text-xs uppercase tracking-wider switch-transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{orderTier === 'digital_mp3' ? 'Scarica Ora Edizione MP3 (206 MB)' : 'Scarica Ora Edizione Premium WAVE'}</span>
                      </a>
                    </div>
                  </div>

                  {/* CD Physical Order Fulfillment Card */}
                  {completedOrder.orderType === 'physical' && (
                    <div className="p-4 bg-[#0A0A0A] border border-[#E52521]/60 space-y-2 text-xs font-mono">
                      <div className="flex items-center gap-2 text-[#E52521] font-bold text-xs uppercase">
                        {completedOrder.shippingMethod === 'shipping' ? (
                          <>
                            <Truck className="w-4 h-4 text-[#E52521]" />
                            <span>Pacco CD Deluxe Preso in Carico</span>
                          </>
                        ) : (
                          <>
                            <MapPin className="w-4 h-4 text-[#FF4D00]" />
                            <span>CD Pronto per il Ritiro in Sede</span>
                          </>
                        )}
                      </div>
                      <p className="text-[11px] text-[#888885] leading-relaxed">
                        {completedOrder.shippingMethod === 'shipping' ? (
                          <>
                            L'ordine è stato avanzato automaticamente: il laboratorio di 171 Studio sta confezionando il CD Deluxe Jewel Box. 
                            Riceverai il numero di tracciamento Poste Italiane SDA all'indirizzo <strong className="text-[#EDEDEB]">{completedOrder.userEmail}</strong> e nella tua area cliente.
                          </>
                        ) : (
                          <>
                            Pagamento verificato e ordine avanzato con successo! Il CD Deluxe Jewel Box è pronto al bancone di 171 Studio Messina. 
                            Puoi passare a ritirarlo dal <strong className="text-[#FF4D00]">Lunedì al Sabato (10:00 - 20:00)</strong> esibendo il codice ordine <strong className="text-[#EDEDEB]">#{completedOrder.orderCode}</strong>.
                          </>
                        )}
                      </p>
                    </div>
                  )}

                  {/* Footer Buttons */}
                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsOrderModalOpen(false);
                        onNavigate('il-mio-account');
                      }}
                      className="w-full sm:flex-1 py-3 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#FF4D00] border border-white/[0.12] hover:border-[#FF4D00] font-mono text-xs font-bold uppercase switch-transition cursor-pointer text-center"
                    >
                      Vedi nel Mio Account ➔
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsOrderModalOpen(false)}
                      className="w-full sm:w-auto px-6 py-3 bg-[#E52521] hover:bg-[#FF4D00] text-white hover:text-[#0A0A0A] font-mono text-xs font-bold uppercase switch-transition cursor-pointer"
                    >
                      Chiudi
                    </button>
                  </div>
                </div>
              )
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-4">
                
                {/* Physical shipping option toggle */}
                {orderTier === 'physical' && (
                  <div className="p-3 bg-[#0A0A0A] border border-white/[0.12] flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShippingMethod('shipping')}
                      className={`flex-1 p-2.5 text-xs font-['Cinzel_Decorative',serif] switch-transition text-left cursor-pointer ${
                        shippingMethod === 'shipping'
                          ? 'bg-[#E52521] text-white font-bold'
                          : 'text-[#888885] hover:text-[#EDEDEB]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold mb-0.5">
                        <Truck className="w-3.5 h-3.5" />
                        <span>Spedizione (+€5)</span>
                      </div>
                      <div className="text-[10px] font-mono opacity-80">Corriere Espresso • Tot: €14.99</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShippingMethod('pickup')}
                      className={`flex-1 p-2.5 text-xs font-['Cinzel_Decorative',serif] switch-transition text-left cursor-pointer ${
                        shippingMethod === 'pickup'
                          ? 'bg-[#E52521] text-white font-bold'
                          : 'text-[#888885] hover:text-[#EDEDEB]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold mb-0.5">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Ritiro in Sede (Gratis)</span>
                      </div>
                      <div className="text-[10px] font-mono opacity-80">171 Studio Messina • Tot: €9.99</div>
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">Nome *</label>
                    <input
                      type="text"
                      required
                      value={orderForm.nome}
                      onChange={e => setOrderForm({ ...orderForm, nome: e.target.value })}
                      placeholder="Mario"
                      className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] text-xs focus:border-[#FF4D00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">Cognome *</label>
                    <input
                      type="text"
                      required
                      value={orderForm.cognome}
                      onChange={e => setOrderForm({ ...orderForm, cognome: e.target.value })}
                      placeholder="Rossi"
                      className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] text-xs focus:border-[#FF4D00] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">Email Convalida *</label>
                  <input
                    type="email"
                    required
                    value={orderForm.email}
                    onChange={e => setOrderForm({ ...orderForm, email: e.target.value })}
                    placeholder="mario.rossi@email.com"
                    className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] text-xs focus:border-[#FF4D00] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">Telefono</label>
                  <input
                    type="tel"
                    value={orderForm.telefono}
                    onChange={e => setOrderForm({ ...orderForm, telefono: e.target.value })}
                    placeholder="+39 340 0000000"
                    className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] text-xs focus:border-[#FF4D00] focus:outline-none"
                  />
                </div>

                {orderTier === 'physical' && shippingMethod === 'shipping' && (
                  <>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">Indirizzo di Spedizione *</label>
                      <input
                        type="text"
                        required
                        value={orderForm.indirizzo}
                        onChange={e => setOrderForm({ ...orderForm, indirizzo: e.target.value })}
                        placeholder="Via Garibaldi 12"
                        className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] text-xs focus:border-[#FF4D00] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">Città</label>
                        <input
                          type="text"
                          value={orderForm.citta}
                          onChange={e => setOrderForm({ ...orderForm, citta: e.target.value })}
                          placeholder="Messina"
                          className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] text-xs focus:border-[#FF4D00] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">CAP</label>
                        <input
                          type="text"
                          value={orderForm.cap}
                          onChange={e => setOrderForm({ ...orderForm, cap: e.target.value })}
                          placeholder="98100"
                          className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] text-xs focus:border-[#FF4D00] focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Price summary badge with IVA breakdown */}
                {(() => {
                  const baseP = orderTier === 'physical' ? 9.99 : (orderTier === 'digital_master' ? 4.99 : 2.99);
                  const shipP = orderTier === 'physical' && shippingMethod === 'shipping' ? 5.00 : 0.00;
                  const vatB = calculateVatBreakdown(baseP + shipP, {
                    vatEnabled: siteContent.vatEnabled,
                    vatRatePercent: siteContent.vatRatePercent,
                    pricesIncludeVat: siteContent.pricesIncludeVat,
                    fiscalRegime: siteContent.fiscalRegime,
                  });
                  return (
                    <>
                      <div className="p-3.5 bg-[#0A0A0A] border border-white/[0.12] flex items-center justify-between text-xs font-mono">
                        <div>
                          <span className="text-[#888885] block text-[10px] uppercase font-bold">
                            Riepilogo Importo {vatB.vatEnabled ? `(IVA ${vatB.vatRatePercent}% incl.)` : ''}:
                          </span>
                          <span className="text-[#EDEDEB] text-xs block">
                            {orderTier === 'physical'
                              ? (shippingMethod === 'shipping' ? 'CD Deluxe €9.99 + Spedizione €5.00' : 'CD Deluxe €9.99 (Ritiro gratuito in sede)')
                              : (orderTier === 'digital_master' ? 'Master Pack 24-bit + Grafiche' : 'Essential 14 Tracce MP3 320k')}
                          </span>
                          {vatB.vatEnabled && (
                            <span className="text-[10px] text-[#FF4D00] block mt-0.5">
                              Imponibile €{vatB.netAmount.toFixed(2)} + IVA ({vatB.vatRatePercent}%) €{vatB.vatAmount.toFixed(2)}
                            </span>
                          )}
                        </div>
                        <span className="text-[#FF4D00] font-bold text-lg font-['Cinzel_Decorative',serif] tabular-nums">
                          €{vatB.totalWithVat.toFixed(2)}
                        </span>
                      </div>

                      {/* PayPal Checkout Button */}
                      <button
                        type="submit"
                        className="w-full py-4 bg-[#ffc439] hover:bg-[#f4b82d] text-black font-bold text-sm tracking-wide switch-transition cursor-pointer flex items-center justify-center gap-2 border border-[#ffc439]"
                      >
                        <span className="font-sans font-black italic text-base text-[#003087]">Pay</span><span className="font-sans font-black italic text-base text-[#0079C1]">Pal</span>
                        <span className="text-black font-black uppercase text-xs tracking-wider">
                          • Paga €{vatB.totalWithVat.toFixed(2)} con PayPal
                        </span>
                      </button>
                    </>
                  );
                })()}

                <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono text-[#888885] text-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Destinatario PayPal: <strong className="text-[#FF4D00]">171studiomessina@gmail.com</strong> • Convalida &amp; Download Immediati</span>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
