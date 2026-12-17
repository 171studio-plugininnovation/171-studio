import React, { useState } from 'react';
import { 
  Shield, Edit3, Cpu, Calendar, Activity, Save, Plus, Trash2, 
  Check, ArrowLeft, RefreshCw, Disc, Youtube, Mail, Phone, MapPin, 
  ExternalLink, Sparkles, User, Clock, FileText, CheckCircle2,
  DollarSign, CreditCard, Send, Copy, AlertCircle, Eye, ChevronDown, ChevronUp,
  Inbox, Archive, Search, RotateCcw, Printer, X, BarChart3, TrendingUp,
  Upload, Download, FolderArchive, FolderOpen, Tag, Gift, Percent, MessageSquare, Star,
  Sliders, Music, Monitor, Smartphone, Tablet, Truck, Bug, Wrench, Globe, Heart, Users, ShieldAlert, Landmark, Camera
} from 'lucide-react';
import { useStudio, isIgnoredUserEmail } from '../context/StudioContext';
import { isSafeExternalUrl } from '../utils/security';
import { PageId } from '../types';
import { HeroHome } from './HeroHome';
import { BookingSessionPage } from './BookingSessionPage';
import { AboutPage } from './AboutPage';
import { PluginsPage } from './PluginsPage';
import { AudioToolsPage } from './AudioToolsPage';
import { ClientAccountPage } from './ClientAccountPage';
import { TheGodCypherPage } from './TheGodCypherPage';
import {
  PluginItem,
  SiteContent,
  BookingRecord,
  EmailLog,
  ClientFileItem,
  MASTER_EMAIL,
  STUDIO_PAYPAL_EMAIL,
  DEFAULT_EMAIL_TEMPLATES,
  EmailTemplatesConfig,
  VoucherItem,
  AlbumTrack,
  DEFAULT_ALBUM_CONFIG,
  DEFAULT_ALBUM_TRACKS,
  DEFAULT_FRONTPAGE_SPECS,
  DEFAULT_PAGE_VALUES,
  DEFAULT_PLUGIN_BENEFITS,
  HomeSectionKey,
  HomeSectionLayoutMode,
  HomeSectionAspect,
  HomeSectionScrim,
  HomeSectionTextScale,
  HomeSectionLayoutRule,
  HomeLayoutConfig,
  DEFAULT_HOME_LAYOUT_CONFIG,
  HomeTextsConfig,
  DEFAULT_HOME_TEXTS,
} from '../types/cms';
import { 
  getPayPalPaymentUrl, 
  getPayPalMeUrl, 
  triggerPluginZipFileDownload,
  sendEmailViaWebhook,
  getGmailWebComposeUrl
} from '../utils/emailService';
import { getGoogleCalendarWebUrl } from '../utils/googleCalendarService';
import { AdminSupportInbox } from './SupportMessagesPanel';
import { BookingAnalyticsDashboard } from './BookingAnalyticsDashboard';
import { MasterCalendarControl } from './MasterCalendarControl';
import { FiscalTaxPanel } from './FiscalTaxPanel';
import { MasterCommandPalette, type MasterTabId } from './MasterCommandPalette';
import { MasterDataTable } from './MasterDataTable';
import type { ColumnDef } from '@tanstack/react-table';
import { exportAlbumOrdersToCsv, exportBookingsToCsv, exportUsersToCsv, type RegisteredUserSummary } from '../utils/csvExport';
import { SERVICE_OPTIONS } from '../utils/pricing';
import { getAssetUrl } from '../utils/assetPath';

type HomeSectionPhotoUrlKey =
  | 'heroUrl'
  | 'servicesUrl'
  | 'gearUrl'
  | 'worksUrl'
  | 'mixUrl'
  | 'bookingUrl';

type HomeSectionPhotoCaptionKey =
  | 'heroCaption'
  | 'servicesCaption'
  | 'gearCaption'
  | 'worksCaption'
  | 'mixCaption'
  | 'bookingCaption';

interface HomeSectionPhotoSlot {
  id: 'hero' | 'services' | 'gear' | 'works' | 'mix' | 'booking';
  label: string;
  urlKey: HomeSectionPhotoUrlKey;
  captionKey: HomeSectionPhotoCaptionKey;
  defaultUrl: string;
  defaultCaption: string;
}

const HOME_SECTION_PHOTO_SLOTS: HomeSectionPhotoSlot[] = [
  {
    id: 'hero',
    label: '00 · Control Room (Hero)',
    urlKey: 'heroUrl',
    captionKey: 'heroCaption',
    defaultUrl: '/assets/studio-gallery/lewitt-control-room.jpg',
    defaultCaption: 'ROOM A — CONTROL ROOM // LEWITT RAY + APOLLO TWIN X',
  },
  {
    id: 'services',
    label: '01 · Servizi di Regia',
    urlKey: 'servicesUrl',
    captionKey: 'servicesCaption',
    defaultUrl: '/assets/studio-gallery/rode-nt1a-regia.jpg',
    defaultCaption: 'VOCAL TRACKING // RØDE NT1-A SIGNATURE',
  },
  {
    id: 'gear',
    label: '02 · The Gear & Signal Chain',
    urlKey: 'gearUrl',
    captionKey: 'gearCaption',
    defaultUrl: '/assets/studio-gallery/apollo-twin-x.jpg',
    defaultCaption: 'CONVERSIONE 192KHZ // APOLLO TWIN X HERITAGE',
  },
  {
    id: 'works',
    label: '03 · Selected Works',
    urlKey: 'worksUrl',
    captionKey: 'worksCaption',
    defaultUrl: '/assets/studio-gallery/sessione-regia.jpg',
    defaultCaption: 'SESSIONE MIX & MASTER // REGIA 171',
  },
  {
    id: 'mix',
    label: '04 · Mix Prima / Dopo',
    urlKey: 'mixUrl',
    captionKey: 'mixCaption',
    defaultUrl: '/assets/studio-gallery/production-desk.jpg',
    defaultCaption: 'PRODUCTION DESK // HYBRID ANALOG-DSP',
  },
  {
    id: 'booking',
    label: '05 · Prenota & Lounge',
    urlKey: 'bookingUrl',
    captionKey: 'bookingCaption',
    defaultUrl: '/assets/studio-gallery/lounge-messina.jpg',
    defaultCaption: 'LOUNGE // VIA GIUSEPPE LA FARINA 171, MESSINA',
  },
];

const HOME_LAYOUT_SECTIONS: Array<{ key: HomeSectionKey; label: string; desc: string }> = [
  { key: 'hero', label: '00 Hero', desc: 'Testata Control Room & Photo Plate principale' },
  { key: 'services', label: '01 Servizi', desc: 'Workflow operativo e lista servizi di regia' },
  { key: 'gear', label: '02 Gear', desc: 'Hardware Spec Sheet & Signal Chain' },
  { key: 'works', label: '03 Selected Works', desc: 'Vinyl Tracklist, crediti & player' },
  { key: 'mix', label: '04 Mix', desc: 'Production Desk Raw vs Mastered' },
  { key: 'booking', label: '05 Prenota', desc: 'Lounge Messina & modulo informazioni' },
];

const HOME_LAYOUT_MODE_OPTIONS: Array<{ value: HomeSectionLayoutMode; label: string }> = [
  { value: 'overlap', label: 'Sovrapposto (Collage)' },
  { value: 'split-left', label: 'Split · Foto a Sinistra' },
  { value: 'split-right', label: 'Split · Foto a Destra' },
  { value: 'stacked', label: 'Impilato (Verticale)' },
  { value: 'text-only', label: 'Solo Testo (No Foto)' },
];

const HOME_LAYOUT_ASPECT_OPTIONS: Array<{ value: HomeSectionAspect; label: string }> = [
  { value: 'aspect-[16/10]', label: '16:10 Editoriale' },
  { value: 'aspect-[4/3]', label: '4:3 Classico' },
  { value: 'aspect-video', label: '16:9 Cinema' },
  { value: 'aspect-[21/9]', label: '21:9 Panoramico' },
];

const HOME_LAYOUT_SCRIM_OPTIONS: Array<{ value: HomeSectionScrim; label: string }> = [
  { value: 'dark', label: 'Scuro (Alto Contrasto)' },
  { value: 'medium', label: 'Medio (Bilanciato)' },
  { value: 'light', label: 'Leggero (Foto Luminosa)' },
];

const HOME_LAYOUT_TEXT_SCALE_OPTIONS: Array<{ value: HomeSectionTextScale; label: string }> = [
  { value: 'compact', label: 'Compatto' },
  { value: 'normal', label: 'Standard' },
  { value: 'large', label: 'Ampio (Hero)' },
];

function mergeHomeTexts(incoming?: Partial<HomeTextsConfig>): HomeTextsConfig {
  return {
    ...DEFAULT_HOME_TEXTS,
    ...(incoming || {}),
    servicesItems:
      incoming?.servicesItems && incoming.servicesItems.length > 0
        ? incoming.servicesItems.map((item, idx) => ({
            ...(DEFAULT_HOME_TEXTS.servicesItems[idx] || DEFAULT_HOME_TEXTS.servicesItems[0]),
            ...item,
          }))
        : DEFAULT_HOME_TEXTS.servicesItems.map((item) => ({ ...item })),
    worksItems:
      incoming?.worksItems && incoming.worksItems.length > 0
        ? incoming.worksItems.map((item, idx) => ({
            ...(DEFAULT_HOME_TEXTS.worksItems[idx] || DEFAULT_HOME_TEXTS.worksItems[0]),
            ...item,
          }))
        : DEFAULT_HOME_TEXTS.worksItems.map((item) => ({ ...item })),
  };
}

function mergeHomeLayoutConfig(incoming?: Partial<HomeLayoutConfig>): HomeLayoutConfig {
  return {
    hero: { ...DEFAULT_HOME_LAYOUT_CONFIG.hero, ...(incoming?.hero || {}) },
    services: { ...DEFAULT_HOME_LAYOUT_CONFIG.services, ...(incoming?.services || {}) },
    gear: { ...DEFAULT_HOME_LAYOUT_CONFIG.gear, ...(incoming?.gear || {}) },
    works: { ...DEFAULT_HOME_LAYOUT_CONFIG.works, ...(incoming?.works || {}) },
    mix: { ...DEFAULT_HOME_LAYOUT_CONFIG.mix, ...(incoming?.mix || {}) },
    booking: { ...DEFAULT_HOME_LAYOUT_CONFIG.booking, ...(incoming?.booking || {}) },
  };
}

function LayoutWireframePreview({ rule }: { rule: HomeSectionLayoutRule }) {
  const scrimOverlay =
    rule.scrim === 'dark'
      ? 'bg-black/70'
      : rule.scrim === 'medium'
        ? 'bg-black/45'
        : 'bg-black/20';
  const textLines =
    rule.textScale === 'compact' ? 'h-1.5' : rule.textScale === 'large' ? 'h-2.5' : 'h-2';

  if (rule.mode === 'text-only') {
    return (
      <div className="h-16 w-full rounded-sm bg-[#0A0A0A] border border-white/[0.12] p-2.5 flex flex-col justify-center gap-1.5">
        <div className="w-1/3 h-1.5 bg-[#FF4D00]/80 rounded-[1px]" />
        <div className={`w-4/5 ${textLines} bg-[#EDEDEB]/85 rounded-[1px]`} />
        <div className="w-3/5 h-1.5 bg-[#888885]/60 rounded-[1px]" />
      </div>
    );
  }

  if (rule.mode === 'stacked') {
    return (
      <div className="h-16 w-full rounded-sm bg-[#0A0A0A] border border-white/[0.12] p-1.5 flex flex-col gap-1">
        <div className="flex-1 rounded-[1px] bg-[#141414] border border-white/[0.12] relative overflow-hidden flex items-center justify-center">
          <div className={`absolute inset-0 ${scrimOverlay}`} />
          <span className="relative text-[8px] font-mono text-[#888885]">IMG</span>
        </div>
        <div className="h-5 rounded-[1px] bg-[#141414] border border-white/[0.12] px-1.5 flex items-center gap-1">
          <div className="w-2 h-1.5 bg-[#FF4D00]" />
          <div className={`flex-1 ${textLines} bg-[#EDEDEB]/75`} />
        </div>
      </div>
    );
  }

  if (rule.mode === 'split-left' || rule.mode === 'split-right') {
    const imgFirst = rule.mode === 'split-left';
    return (
      <div className="h-16 w-full rounded-sm bg-[#0A0A0A] border border-white/[0.12] p-1.5 grid grid-cols-12 gap-1.5">
        <div
          className={`${imgFirst ? 'col-span-5 order-1' : 'col-span-5 order-2'} rounded-[1px] bg-[#141414] border border-white/[0.12] relative overflow-hidden flex items-center justify-center`}
        >
          <div className={`absolute inset-0 ${scrimOverlay}`} />
          <span className="relative text-[8px] font-mono text-[#888885]">IMG</span>
        </div>
        <div
          className={`${imgFirst ? 'col-span-7 order-2' : 'col-span-7 order-1'} rounded-[1px] bg-[#141414] border border-white/[0.12] p-1.5 flex flex-col justify-center gap-1`}
        >
          <div className="w-1/2 h-1 bg-[#FF4D00]" />
          <div className={`w-full ${textLines} bg-[#EDEDEB]/80`} />
          <div className="w-3/4 h-1 bg-[#888885]/60" />
        </div>
      </div>
    );
  }

  // overlap
  return (
    <div className="h-16 w-full rounded-sm bg-[#0A0A0A] border border-white/[0.12] p-1.5 relative overflow-hidden">
      <div className="absolute right-1.5 top-1.5 bottom-1.5 w-[64%] rounded-[1px] bg-[#141414] border border-white/[0.12] overflow-hidden flex items-center justify-end pr-2">
        <div className={`absolute inset-0 ${scrimOverlay}`} />
        <span className="relative text-[8px] font-mono text-[#888885]">IMG</span>
      </div>
      <div className="relative z-10 w-[56%] h-full rounded-[1px] bg-[#0A0A0A]/95 border border-[#FF4D00]/40 p-1.5 flex flex-col justify-center gap-1">
        <div className="w-2/5 h-1 bg-[#FF4D00]" />
        <div className={`w-full ${textLines} bg-[#EDEDEB]/85`} />
        <div className="w-4/5 h-1 bg-[#888885]/60" />
      </div>
    </div>
  );
}

function compressHomePhotoToJpegDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxWidth = 1400;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context non disponibile'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Impossibile leggere il file immagine'));
    };
    img.src = objectUrl;
  });
}

interface MasterDashboardProps {
  onClose: () => void;
}

export const MasterDashboard: React.FC<MasterDashboardProps> = ({ onClose }) => {
  const { 
    siteContent, updateSiteContent, addPlugin, updatePlugin, deletePlugin,
    bookings, updateBookingStatus, updateBookingPayment, updateBookingQuote, sendConfirmationEmail,
    activities, currentUser, emailLogs, isMaster,
    isGoogleCalendarConnected, isGmailConnected, connectGoogleCalendar, connectGmailAndCalendar,
    syncBookingToCalendar, sendConfirmationEmailViaGmail, sendReceiptEmailViaGmail,
    triggerTestBookingAndConfirmationEmail,
    restoreBookingToDesk, deleteBookingPermanently, addDirectStudioSession,
    pluginFeedbacks, addVoucher, updateVoucher, deleteVoucher, updateEmailTemplates,
    clientFiles, addDriveDelivery, confirmDriveFileDownload, deleteClientFile,
    updateBookingDriveDelivery, confirmBookingDriveDownload, openDownloadReceiptModal,
    albumOrders, createAlbumOrder, updateAlbumOrder, deleteAlbumOrder, validateAlbumOrderEmail,
    setAlbumOrderTracking, setAlbumOrderPickupReady, confirmAlbumOrderPayPalPayment,
    pluginBugReports, updatePluginBugReportStatus, deletePluginBugReport, verifyPluginBugReportAndReward,
    pluginDonations, confirmPluginDonationPayPal, updatePluginDonation, deletePluginDonation,
    registeredUsers,
    purgeInvalidAndFakeDomainAccounts,
    deleteUserAccount,
    visitorCount,
    liveOnlineCount,
    openGmailWebCompose, openMailtoCompose, downloadBookingCalendarIcs, openGoogleCalendarWeb,
    supportThreads
  } = useStudio();

  const [activeTab, setActiveTab] = useState<'preview' | 'cms' | 'pricing' | 'vouchers' | 'calendar' | 'desk' | 'support_messages' | 'deliveries' | 'album_orders' | 'plugin_bug_reports' | 'plugin_donations' | 'history' | 'analytics' | 'fiscal' | 'emails' | 'plugins' | 'audit' | 'users'>('desk');
  const [previewTabDevice, setPreviewTabDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewTabPage, setPreviewTabPage] = useState<PageId>('home');
  const [copiedLocalUrl, setCopiedLocalUrl] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [commandOpen, setCommandOpen] = useState(false);
  const [usersViewMode, setUsersViewMode] = useState<'table' | 'classic'>('table');
  const [isPurgingAccounts, setIsPurgingAccounts] = useState(false);
  const [purgeFeedback, setPurgeFeedback] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<RegisteredUserSummary | null>(null);
  const [ticketDriveDrafts, setTicketDriveDrafts] = useState<Record<string, string>>({});

  const userTableColumns: ColumnDef<RegisteredUserSummary, unknown>[] = React.useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Artista / Cliente',
        cell: ({ row }) => (
          <div className="font-semibold text-white">{row.original.name || 'Senza nome'}</div>
        ),
      },
      {
        accessorKey: 'email',
        header: 'Email',
        cell: ({ row }) => (
          <span className="font-mono text-neutral-300">{row.original.email}</span>
        ),
      },
      {
        id: 'actions',
        header: 'Azioni',
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => setUserToDelete(row.original)}
            className="px-2.5 py-1 rounded-lg bg-red-500/15 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/30 text-[11px] font-mono inline-flex items-center gap-1 transition-colors cursor-pointer"
            title="Elimina account manualmente"
          >
            <Trash2 className="w-3 h-3" />
            <span>Elimina</span>
          </button>
        ),
      },
    ],
    []
  );

  const handlePurgeFakeAccounts = async () => {
    setIsPurgingAccounts(true);
    setPurgeFeedback(null);
    try {
      const res = await purgeInvalidAndFakeDomainAccounts();
      if (res.deletedCount > 0) {
        setPurgeFeedback(`Pulizia completata: rimossi ${res.deletedCount} account fake/inesistenti (${res.purgedEmails.join(', ')})`);
      } else {
        setPurgeFeedback('Tutti gli account registrati hanno email e domini reali e validi. Nessun account fake trovato.');
      }
    } catch {
      setPurgeFeedback('Errore durante la pulizia degli account.');
    } finally {
      setIsPurgingAccounts(false);
      setTimeout(() => setPurgeFeedback(null), 6000);
    }
  };

  const [tabCategory, setTabCategory] = useState<'all' | 'operativo' | 'cms' | 'amministrazione'>('all');
  const [tabSearchFilter, setTabSearchFilter] = useState('');

  const handleExportDatabaseBackup = () => {
    const backupData = {
      exportedAt: new Date().toISOString(),
      masterAccount: MASTER_EMAIL,
      siteVersion: '171 Studio v2.0 Production',
      metrics: {
        totalVisitors: visitorCount,
        liveOnline: liveOnlineCount,
        registeredUsersCount: registeredUsers.length,
        bookingsCount: bookings.length,
        albumOrdersCount: albumOrders.length,
        activitiesCount: activities.length,
        pluginsCount: siteContent.plugins.length,
      },
      registeredUsers,
      bookings,
      albumOrders,
      clientFiles,
      activities,
      emailLogs,
      pluginDonations,
      pluginBugReports,
      siteContent,
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `171_STUDIO_BACKUP_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDeskActionNotice(`Backup completo del database scaricato con successo! (${new Date().toLocaleTimeString('it-IT')})`);
    setTimeout(() => setDeskActionNotice(null), 5000);
  };

  // Plugin Bug Reports Management State (Master Account)
  const [bugReportFilter, setBugReportFilter] = useState<'all' | 'aperti' | 'in_esame' | 'risolti' | 'critici'>('all');
  const [bugReportSearch, setBugReportSearch] = useState<string>('');
  const [editingAdminNotesId, setEditingAdminNotesId] = useState<string | null>(null);
  const [adminNotesInput, setAdminNotesInput] = useState<string>('');
  const [bugActionNotice, setBugActionNotice] = useState<string | null>(null);

  // Plugin Donations & Early Supporters Management State (Master Account)
  const [donationFilter, setDonationFilter] = useState<'all' | 'early_supporters' | 'convalidate' | 'in_attesa'>('all');
  const [donationSearch, setDonationSearch] = useState<string>('');
  const [verifyingDonationId, setVerifyingDonationId] = useState<string | null>(null);
  const [manualDonationTxInput, setManualDonationTxInput] = useState<string>('');
  const [donationActionNotice, setDonationActionNotice] = useState<string | null>(null);
  
  // Google Drive Deliveries Management State
  const [showAddDriveDelivery, setShowAddDriveDelivery] = useState(false);
  const [selectedBookingForDrive, setSelectedBookingForDrive] = useState<BookingRecord | null>(null);
  const [driveFormRecipientEmail, setDriveFormRecipientEmail] = useState('');
  const [driveFormRecipientName, setDriveFormRecipientName] = useState('');
  const [driveFormOrderCode, setDriveFormOrderCode] = useState('');
  const [driveFormUrl, setDriveFormUrl] = useState('');
  const [driveFormFileName, setDriveFormFileName] = useState('');
  const [driveFormFileType, setDriveFormFileType] = useState<ClientFileItem['fileType']>('mix_master');
  const [driveFormNotes, setDriveFormNotes] = useState('');
  const [deliveryFilter, setDeliveryFilter] = useState<'tutte' | 'in_attesa' | 'confermate'>('tutte');
  const [deliverySearch, setDeliverySearch] = useState('');
  const [deliverySubTab, setDeliverySubTab] = useState<'progetti_aperti' | 'file_ricevuti' | 'tutte_consegne'>('progetti_aperti');
  
  // The God Cypher Album Orders Management State
  const [albumOrdersSearch, setAlbumOrdersSearch] = useState('');
  const [albumOrdersFilter, setAlbumOrdersFilter] = useState<'all' | 'da_spedire' | 'ritiro_studio' | 'digital' | 'convalidati'>('all');
  const [editingTrackingId, setEditingTrackingId] = useState<string | null>(null);
  const [trackingNumberInput, setTrackingNumberInput] = useState('');
  const [trackingCarrierInput, setTrackingCarrierInput] = useState('Poste Italiane SDA');
  const [editingPickupId, setEditingPickupId] = useState<string | null>(null);
  const [pickupDateInput, setPickupDateInput] = useState('');
  const [pickupTimeSlotInput, setPickupTimeSlotInput] = useState('10:00 - 20:00');
  const [orderActionNotice, setOrderActionNotice] = useState<string | null>(null);
  
  // Local editable form state for CMS with subtabs
  const [cmsSubTab, setCmsSubTab] = useState<'frontpage' | 'chi-siamo' | 'plugin-innovation' | 'prenota-sessione' | 'album'>('frontpage');
  const [frontpageSectionFilter, setFrontpageSectionFilter] = useState<'all' | 'hero' | 'services' | 'gear' | 'works' | 'mix' | 'booking' | 'layout_photos'>('all');
  const [formData, setFormData] = useState<SiteContent>(() => ({
    ...siteContent,
    frontpageSpecs: siteContent.frontpageSpecs || DEFAULT_FRONTPAGE_SPECS,
    aboutValues: siteContent.aboutValues || DEFAULT_PAGE_VALUES,
    pluginBenefits: siteContent.pluginBenefits || DEFAULT_PLUGIN_BENEFITS,
    albumPlayer: siteContent.albumPlayer || DEFAULT_ALBUM_CONFIG,
    homeTexts: mergeHomeTexts(siteContent.homeTexts),
    homeLayoutConfig: mergeHomeLayoutConfig(siteContent.homeLayoutConfig),
    emailWebhookUrl: siteContent.emailWebhookUrl || (import.meta as any).env?.VITE_EMAIL_WEBHOOK_URL || '',
    emailjsServiceId: siteContent.emailjsServiceId || '',
    emailjsTemplateIdReceipt: siteContent.emailjsTemplateIdReceipt || '',
    emailjsTemplateIdConfirmation: siteContent.emailjsTemplateIdConfirmation || '',
    emailjsPublicKey: siteContent.emailjsPublicKey || '',
  }));
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [previewEmail, setPreviewEmail] = useState<EmailLog | null>(null);
  const [deskActionNotice, setDeskActionNotice] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<'tutte' | 'confermata' | 'completata' | 'annullata'>('tutte');
  const [historySearch, setHistorySearch] = useState('');
  const [selectedBookingDossier, setSelectedBookingDossier] = useState<BookingRecord | null>(null);
  const [bookingToCancel, setBookingToCancel] = useState<BookingRecord | null>(null);
  const [cancelReasonDraft, setCancelReasonDraft] = useState<string>("Richiesta dall'artista o orario non disponibile");
  const [bookingToDelete, setBookingToDelete] = useState<BookingRecord | null>(null);
  const [syncingBookingId, setSyncingBookingId] = useState<string | null>(null);
  const [calendarNotice, setCalendarNotice] = useState<string | null>(null);
  const [isTestingGmail, setIsTestingGmail] = useState(false);
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [webhookTestNotice, setWebhookTestNotice] = useState<string | null>(null);

  // Direct offline studio session state
  const [showAddDirectSession, setShowAddDirectSession] = useState(false);
  const [directArtistName, setDirectArtistName] = useState('');
  const [directArtistProject, setDirectArtistProject] = useState('');
  const [directArtistEmail, setDirectArtistEmail] = useState('');
  const [directArtistPhone, setDirectArtistPhone] = useState('');
  const [directServiceTitle, setDirectServiceTitle] = useState('Registrazione Vocale');
  const [directServicesTags, setDirectServicesTags] = useState<string[]>(['Registrazione Vocale']);
  const [directPrice, setDirectPrice] = useState<number>(50);
  const [directHours, setDirectHours] = useState<number>(2);
  const [directDate, setDirectDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [directTime, setDirectTime] = useState<string>('15:00');
  const [directPaymentMethod, setDirectPaymentMethod] = useState<'contanti' | 'pos_carta' | 'bonifico' | 'paypal' | 'altro'>('contanti');
  const [directPaymentStatus, setDirectPaymentStatus] = useState<'saldato' | 'pagamento_in_studio' | 'in_attesa'>('saldato');
  const [directStatus, setDirectStatus] = useState<'confermata' | 'completata'>('completata');
  const [quotePriceDrafts, setQuotePriceDrafts] = useState<Record<string, string>>({});
  const [directNotes, setDirectNotes] = useState('');
  const [customTagInput, setCustomTagInput] = useState('');

  // New plugin modal/form state + .ZIP Archive upload state
  const [newPluginName, setNewPluginName] = useState('');
  const [newPluginBadge, setNewPluginBadge] = useState('AUDIO DSP');
  const [newPluginStatus, setNewPluginStatus] = useState<PluginItem['status']>('DISPONIBILE');
  const [newPluginDesc, setNewPluginDesc] = useState('');
  const [newPluginUrl, setNewPluginUrl] = useState('');
  const [newPluginVersion, setNewPluginVersion] = useState('v1.0.0');
  const [newPluginZipName, setNewPluginZipName] = useState('');
  const [newPluginZipSize, setNewPluginZipSize] = useState('');
  const [newPluginZipDataUrl, setNewPluginZipDataUrl] = useState('');
  const [showAddPlugin, setShowAddPlugin] = useState(false);
  const [uploadingZipForPluginId, setUploadingZipForPluginId] = useState<string | null>(null);

  // Editable Email Templates state
  const [emailTemplatesForm, setEmailTemplatesForm] = useState<EmailTemplatesConfig>(() => ({
    ...DEFAULT_EMAIL_TEMPLATES,
    ...(siteContent.emailTemplates || {}),
  }));

  const [openHomeTextGroups, setOpenHomeTextGroups] = useState<Record<string, boolean>>({
    landing: true,
    hero: true,
    services: false,
    gear: false,
    works: false,
    mix: false,
    booking: false,
  });

  const hasInitializedCmsFormRef = React.useRef(false);

  // Initialize local CMS & email template drafts once when Firestore loads siteContent
  React.useEffect(() => {
    if (hasInitializedCmsFormRef.current) return;
    if (siteContent.studioName) {
      hasInitializedCmsFormRef.current = true;
      setFormData((prev) => ({
        ...prev,
        ...siteContent,
        frontpageSpecs: siteContent.frontpageSpecs || prev.frontpageSpecs || DEFAULT_FRONTPAGE_SPECS,
        aboutValues: siteContent.aboutValues || prev.aboutValues || DEFAULT_PAGE_VALUES,
        pluginBenefits: siteContent.pluginBenefits || prev.pluginBenefits || DEFAULT_PLUGIN_BENEFITS,
        albumPlayer: siteContent.albumPlayer || prev.albumPlayer || DEFAULT_ALBUM_CONFIG,
        homeTexts: mergeHomeTexts(siteContent.homeTexts || prev.homeTexts),
        homeLayoutConfig: mergeHomeLayoutConfig(siteContent.homeLayoutConfig || prev.homeLayoutConfig),
      }));
      if (siteContent.emailTemplates) {
        setEmailTemplatesForm({
          ...DEFAULT_EMAIL_TEMPLATES,
          ...siteContent.emailTemplates,
        });
      }
    }
  }, [siteContent]);

  // Voucher creation state
  const [showAddVoucher, setShowAddVoucher] = useState(false);
  const [newVoucherCode, setNewVoucherCode] = useState('');
  const [newVoucherTitle, setNewVoucherTitle] = useState('');
  const [newVoucherDesc, setNewVoucherDesc] = useState('');
  const [newVoucherType, setNewVoucherType] = useState<'percentage' | 'fixed'>('percentage');
  const [newVoucherValue, setNewVoucherValue] = useState<number>(10);
  const [newVoucherMinOrder, setNewVoucherMinOrder] = useState<number>(0);
  const [newVoucherApplicableProducts, setNewVoucherApplicableProducts] = useState<string[]>(['all']);
  const [newVoucherRecipientType, setNewVoucherRecipientType] = useState<'all' | 'specific'>('all');
  const [newVoucherAssignedEmail, setNewVoucherAssignedEmail] = useState('');
  const [newVoucherSingleUse, setNewVoucherSingleUse] = useState<boolean>(true);

  const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleNewPluginZipSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewPluginZipName(file.name);
    setNewPluginZipSize(formatBytes(file.size));

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewPluginZipDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExistingPluginZipUpload = (plugin: PluginItem, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingZipForPluginId(plugin.id);
    const sizeLabel = formatBytes(file.size);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      updatePlugin(plugin.id, {
        zipFileName: file.name,
        zipFileSize: sizeLabel,
        zipDataUrl: dataUrl,
        status: 'DISPONIBILE',
      });
      setUploadingZipForPluginId(null);
      setDeskActionNotice(`Cartella archivio "${file.name}" (${sizeLabel}) caricata con successo per il plugin ${plugin.name}! Ora disponibile per il download gratuito dei clienti.`);
      setTimeout(() => setDeskActionNotice(null), 6000);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCMS = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    updateSiteContent({
      ...formData,
      // Preserve live collection fields managed by dedicated tabs
      vouchers: siteContent.vouchers,
      plugins: siteContent.plugins,
      calendarSettings: siteContent.calendarSettings,
      registrationDiscountEnabled: siteContent.registrationDiscountEnabled,
      homeSectionPhotos: formData.homeSectionPhotos,
      homeTexts: formData.homeTexts,
      homeLayoutConfig: formData.homeLayoutConfig,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  const handleHomePhotoUpload = async (
    urlKey: HomeSectionPhotoUrlKey,
    label: string,
    file: File | undefined
  ) => {
    if (!file) return;
    try {
      const dataUrl = await compressHomePhotoToJpegDataUrl(file);
      setFormData((prev) => ({
        ...prev,
        homeSectionPhotos: {
          ...(prev.homeSectionPhotos || {}),
          [urlKey]: dataUrl,
        },
      }));
      setDeskActionNotice(`Foto "${label}" compressa e pronta! Clicca "Salva Foto Sezioni" per pubblicare su Firestore.`);
      setTimeout(() => setDeskActionNotice(null), 5000);
    } catch {
      setDeskActionNotice(`Errore durante il caricamento della foto "${label}". Verifica che il file sia un'immagine valida.`);
      setTimeout(() => setDeskActionNotice(null), 5000);
    }
  };

  const handleSaveHomeSectionPhotos = () => {
    updateSiteContent({
      homeSectionPhotos: formData.homeSectionPhotos || {},
    });
    setDeskActionNotice('Foto Sezioni Home salvate e sincronizzate su Firestore!');
    setTimeout(() => setDeskActionNotice(null), 4500);
  };

  const handleResetHomeSectionPhotos = () => {
    setFormData((prev) => ({
      ...prev,
      homeSectionPhotos: {},
    }));
    updateSiteContent({ homeSectionPhotos: {} });
    setDeskActionNotice('Foto Sezioni Home ripristinate ai valori di default e sincronizzate su Firestore!');
    setTimeout(() => setDeskActionNotice(null), 4500);
  };

  const handleSaveHomeLayoutConfig = () => {
    const merged = mergeHomeLayoutConfig(formData.homeLayoutConfig);
    setFormData((prev) => ({ ...prev, homeLayoutConfig: merged }));
    updateSiteContent({ homeLayoutConfig: merged });
    setDeskActionNotice('Layout Immagini & Scritte salvato e sincronizzato su Firestore!');
    setTimeout(() => setDeskActionNotice(null), 4500);
  };

  const handleResetHomeLayoutConfig = () => {
    const reset = mergeHomeLayoutConfig(DEFAULT_HOME_LAYOUT_CONFIG);
    setFormData((prev) => ({ ...prev, homeLayoutConfig: reset }));
    updateSiteContent({ homeLayoutConfig: reset });
    setDeskActionNotice('Layout Home ripristinato ai valori di default e sincronizzato su Firestore!');
    setTimeout(() => setDeskActionNotice(null), 4500);
  };

  const handleApplyHomeLayoutPreset = (preset: 'overlap' | 'split' | 'stacked') => {
    const nextConfig: HomeLayoutConfig =
      preset === 'overlap'
        ? {
            hero: { mode: 'overlap', aspect: 'aspect-[16/10]', scrim: 'dark', textScale: 'large' },
            services: { mode: 'overlap', aspect: 'aspect-[4/3]', scrim: 'medium', textScale: 'normal' },
            gear: { mode: 'overlap', aspect: 'aspect-[4/3]', scrim: 'medium', textScale: 'normal' },
            works: { mode: 'overlap', aspect: 'aspect-[4/3]', scrim: 'medium', textScale: 'normal' },
            mix: { mode: 'overlap', aspect: 'aspect-[16/10]', scrim: 'dark', textScale: 'normal' },
            booking: { mode: 'overlap', aspect: 'aspect-[4/3]', scrim: 'dark', textScale: 'normal' },
          }
        : preset === 'split'
          ? {
              hero: { mode: 'split-right', aspect: 'aspect-[16/10]', scrim: 'medium', textScale: 'large' },
              services: { mode: 'split-right', aspect: 'aspect-[4/3]', scrim: 'light', textScale: 'normal' },
              gear: { mode: 'split-left', aspect: 'aspect-[4/3]', scrim: 'light', textScale: 'normal' },
              works: { mode: 'split-right', aspect: 'aspect-[4/3]', scrim: 'light', textScale: 'normal' },
              mix: { mode: 'split-left', aspect: 'aspect-video', scrim: 'medium', textScale: 'normal' },
              booking: { mode: 'split-left', aspect: 'aspect-[4/3]', scrim: 'dark', textScale: 'normal' },
            }
          : {
              hero: { mode: 'stacked', aspect: 'aspect-[21/9]', scrim: 'dark', textScale: 'normal' },
              services: { mode: 'stacked', aspect: 'aspect-video', scrim: 'medium', textScale: 'compact' },
              gear: { mode: 'stacked', aspect: 'aspect-video', scrim: 'medium', textScale: 'compact' },
              works: { mode: 'stacked', aspect: 'aspect-video', scrim: 'medium', textScale: 'compact' },
              mix: { mode: 'stacked', aspect: 'aspect-[21/9]', scrim: 'dark', textScale: 'compact' },
              booking: { mode: 'stacked', aspect: 'aspect-video', scrim: 'dark', textScale: 'normal' },
            };

    setFormData((prev) => ({ ...prev, homeLayoutConfig: nextConfig }));
    setDeskActionNotice(
      `Preset "${preset === 'overlap' ? 'Collage Sovrapposto' : preset === 'split' ? 'Split Editoriale' : 'Impilato Compatto'}" applicato! Clicca "Salva Layout" per pubblicare.`
    );
    setTimeout(() => setDeskActionNotice(null), 4500);
  };

  const updateHomeLayoutRule = <K extends keyof HomeSectionLayoutRule>(
    sectionKey: HomeSectionKey,
    field: K,
    value: HomeSectionLayoutRule[K]
  ) => {
    setFormData((prev) => {
      const current = mergeHomeLayoutConfig(prev.homeLayoutConfig);
      return {
        ...prev,
        homeLayoutConfig: {
          ...current,
          [sectionKey]: {
            ...current[sectionKey],
            [field]: value,
          },
        },
      };
    });
  };

  const handleSaveHomeTexts = () => {
    const merged = mergeHomeTexts(formData.homeTexts);
    setFormData((prev) => ({ ...prev, homeTexts: merged }));
    updateSiteContent({ homeTexts: merged });
    setDeskActionNotice('Tutte le scritte della Home salvate e sincronizzate su Firestore!');
    setTimeout(() => setDeskActionNotice(null), 4500);
  };

  const handleResetHomeTexts = () => {
    const reset = mergeHomeTexts(DEFAULT_HOME_TEXTS);
    setFormData((prev) => ({ ...prev, homeTexts: reset }));
    updateSiteContent({ homeTexts: reset });
    setDeskActionNotice('Scritte della Home ripristinate ai valori di default e sincronizzate su Firestore!');
    setTimeout(() => setDeskActionNotice(null), 4500);
  };

  const updateHomeTextField = <K extends keyof HomeTextsConfig>(field: K, value: HomeTextsConfig[K]) => {
    setFormData((prev) => ({
      ...prev,
      homeTexts: {
        ...mergeHomeTexts(prev.homeTexts),
        [field]: value,
      },
    }));
  };

  const toggleHomeTextGroup = (groupKey: string) => {
    setOpenHomeTextGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const handleResetFrontpage = () => {
    const updated = {
      ...formData,
      studioName: '171 STUDIO',
      studioBadge: 'RECORDING & MASTERING SUITE',
      heroTagline: 'Entra. Registra. Lascia il segno.',
      frontpageHeroSubtitle: 'Entra. Registra. Lascia il segno.',
      frontpageSpecs: [...DEFAULT_FRONTPAGE_SPECS],
      frontpageNavChiSiamoDesc: 'Scopri la filosofia acustica, la registrazione a stretto contatto con feedback diretto e lo spazio di 171 Studio.',
      frontpageNavPrenotaDesc: 'Pianifica la tua sessione in studio: registrazione vocale, missaggio, mastering e produzioni su misura.',
      frontpageNavPluginsDesc: 'I nostri plugin DSP progettati per elevare il workflow, la purezza vocale e il calore analogico del mix moderno.',
      spotifyPlaylistId: '2nLiKk1RIeFhbMabi9iQ34',
      youtubePlaylistId: 'PLXK7O-W_io4CCKTgd_kyDOh_jgFYmMyfj',
    };
    setFormData(updated);
    updateSiteContent(updated);
    setDeskActionNotice('Testi della Frontpage ripristinati ai valori di fabbrica e sincronizzati su Firestore!');
    setTimeout(() => setDeskActionNotice(null), 4000);
  };

  const handleResetAbout = () => {
    const updated = {
      ...formData,
      aboutBadge: 'IDENTITÀ & VISIONE SONORA',
      aboutTitle: 'Chi Siamo',
      aboutIntro: "171 Studio è il punto di riferimento a Messina per la registrazione vocale, il mix e il mastering moderno. Nato per dare voce e potenza sonora alla musica contemporanea, lo studio unisce standard tecnici avanzati a una sincera passione per l'arte e per chi la crea.",
      aboutPhilosophyTitle: 'Registrazione nella Stessa Stanza: Il Feedback Diretto',
      aboutPhilosophy: "A 171 Studio non troverai la tradizionale cabina vocale con vetro separatore: registriamo l'artista direttamente nella stessa stanza trattata acusticamente con l'ingegnere del suono. Questo approccio elimina ogni fredda barriera, permettendo un dialogo immediato, correzioni in tempo reale e una sintonia creativa che eleva la resa emotiva di ogni take vocale.",
      aboutValues: [...DEFAULT_PAGE_VALUES],
      aboutCtaTitle: 'VUOI REGISTRARE O PARLARE DEL TUO PROGETTO?',
      aboutCtaDesc: 'Vieni a trovarci in studio a Messina o prenota subito la tua sessione.',
      contactEmail: '171studiomessina@gmail.com',
      contactPhone: '+39 347 123 4567',
      contactAddress: 'Via Garibaldi 171, 98122 Messina (ME)',
    };
    setFormData(updated);
    updateSiteContent(updated);
    setDeskActionNotice('Testi di "Chi Siamo" ripristinati ai valori di fabbrica e sincronizzati su Firestore!');
    setTimeout(() => setDeskActionNotice(null), 4000);
  };

  const handleResetPlugins = () => {
    const updated = {
      ...formData,
      pluginIntroBadge: 'SOFTWARE DSP & INGEGNERIA AUDIO • 100% FREEWARE',
      pluginIntroTitle: '171 Plugin Innovation',
      pluginIntroSubtitle: "I nostri plugin audio di nuova generazione: strumenti digitali proprietari gratuiti concepiti e calibrati all'interno di 171 Studio per offrire una qualità da studio professionale direttamente nella tua DAW.",
      pluginAboutSectionTitle: "Cos'è 171 Plugin Innovation",
      pluginAboutSectionText1: "171 Plugin Innovation è la divisione di ricerca e sviluppo software di 171 Studio. Nasce da un'esigenza diretta: durante le nostre sessioni quotidiane di missaggio e mastering cercavamo plugin che combinassero la musicalità e la pasta sonora degli outboard analogici d'epoca con la flessibilità chirurgica e la stabilità del software moderno.",
      pluginAboutSectionText2: 'Il nostro è un progetto gratuito e rimarrà sempre tale: scarica liberamente i pacchetti .ZIP dei plugin, provali nelle tue produzioni e lasciaci un feedback per aiutarci a migliorarli costantemente!',
      pluginBenefitsTitle: 'Quali Benefici Offrono i Nostri Plugin',
      pluginBenefits: [...DEFAULT_PLUGIN_BENEFITS],
    };
    setFormData(updated);
    updateSiteContent(updated);
    setDeskActionNotice('Testi di "171PluginInnovation" ripristinati ai valori di fabbrica e sincronizzati su Firestore!');
    setTimeout(() => setDeskActionNotice(null), 4000);
  };

  const handleResetBooking = () => {
    const updated = {
      ...formData,
      bookingBadge: 'BOOKING ONLINE IN TEMPO REALE',
      bookingTitle: 'Prenota la tua Sessione',
      bookingSubtitle: 'Seleziona la durata con la barra oraria, scegli la tua fascia preferita (pomeriggio o sera) e prenota il tuo slot ideale tra le 15:00 e le 20:00.',
      bookingNotesPlaceholder: 'Descrivi il genere musicale, se porti una base tua, link provini/demo o esigenze particolari...',
      bookingPaymentNotice: 'Paga prima di arrivare in studio con PayPal oppure salda direttamente in studio al termine della sessione.',
    };
    setFormData(updated);
    updateSiteContent(updated);
    setDeskActionNotice('Testi di "Prenota Sessione" ripristinati ai valori di fabbrica e sincronizzati su Firestore!');
    setTimeout(() => setDeskActionNotice(null), 4000);
  };

  const handleAddSpec = () => {
    const current = formData.frontpageSpecs || DEFAULT_FRONTPAGE_SPECS;
    const newSpec = {
      id: `spec-${Date.now()}`,
      label: 'NUOVA SPECIFICA',
      title: 'Dettaglio Studio',
    };
    setFormData({ ...formData, frontpageSpecs: [...current, newSpec] });
  };

  const handleRemoveSpec = (idx: number) => {
    const current = formData.frontpageSpecs || DEFAULT_FRONTPAGE_SPECS;
    if (current.length <= 1) return;
    setFormData({ ...formData, frontpageSpecs: current.filter((_, i) => i !== idx) });
  };

  const handleAddAboutValue = () => {
    const current = formData.aboutValues || DEFAULT_PAGE_VALUES;
    const newVal = {
      id: `val-${Date.now()}`,
      tag: 'NUOVO PILASTRO',
      title: 'Titolo del Valore',
      description: 'Descrizione del principio fondamentale e metodo di lavoro dello studio.',
    };
    setFormData({ ...formData, aboutValues: [...current, newVal] });
  };

  const handleRemoveAboutValue = (idx: number) => {
    const current = formData.aboutValues || DEFAULT_PAGE_VALUES;
    if (current.length <= 1) return;
    setFormData({ ...formData, aboutValues: current.filter((_, i) => i !== idx) });
  };

  const handleAddPluginBenefit = () => {
    const current = formData.pluginBenefits || DEFAULT_PLUGIN_BENEFITS;
    const newBen = {
      id: `ben-${Date.now()}`,
      tag: 'NUOVO VANTAGGIO',
      title: 'Titolo Vantaggio',
      desc: 'Descrizione dell\'algoritmo DSP, prestazioni e resa sonora moderna.',
    };
    setFormData({ ...formData, pluginBenefits: [...current, newBen] });
  };

  const handleRemovePluginBenefit = (idx: number) => {
    const current = formData.pluginBenefits || DEFAULT_PLUGIN_BENEFITS;
    if (current.length <= 1) return;
    setFormData({ ...formData, pluginBenefits: current.filter((_, i) => i !== idx) });
  };

  const handleSaveEmailTemplates = (e: React.FormEvent) => {
    e.preventDefault();
    updateEmailTemplates(emailTemplatesForm);
    setDeskActionNotice('Testi e oggetti delle Email Automatiche salvati e applicati con successo!');
    setTimeout(() => setDeskActionNotice(null), 5000);
  };

  const handleResetEmailTemplates = () => {
    setEmailTemplatesForm({ ...DEFAULT_EMAIL_TEMPLATES });
    updateEmailTemplates({ ...DEFAULT_EMAIL_TEMPLATES });
    setDeskActionNotice('Testi delle Email Automatiche ripristinati ai valori predefiniti di 171 Studio.');
    setTimeout(() => setDeskActionNotice(null), 4000);
  };

  const handleCreateVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVoucherCode.trim() || !newVoucherTitle.trim()) return;

    const selectedProducts = newVoucherApplicableProducts.length > 0 ? newVoucherApplicableProducts : ['all'];
    const assignedEmail = newVoucherRecipientType === 'specific' ? newVoucherAssignedEmail.trim().toLowerCase() : undefined;

    addVoucher({
      code: newVoucherCode.trim().toUpperCase(),
      title: newVoucherTitle.trim(),
      description: newVoucherDesc.trim() || `Sconto ${newVoucherValue}${newVoucherType === 'percentage' ? '%' : '€'} sui prodotti selezionati`,
      discountType: newVoucherType === 'percentage' ? 'percent' : 'fixed',
      discountValue: Number(newVoucherValue) || 5,
      applicableProducts: selectedProducts,
      targetProduct: selectedProducts[0] || 'all',
      minOrderAmount: Number(newVoucherMinOrder) > 0 ? Number(newVoucherMinOrder) : undefined,
      active: true,
      assignedToEmail: assignedEmail,
      singleUsePerAccount: newVoucherSingleUse,
      usedByEmails: [],
    });

    setDeskActionNotice(
      `Voucher sconto "${newVoucherCode.trim().toUpperCase()}" creato con successo! ${assignedEmail ? `(Riservato all'account: ${assignedEmail})` : '(Valido per tutti)'}`
    );
    setTimeout(() => setDeskActionNotice(null), 4500);
    setNewVoucherCode('');
    setNewVoucherTitle('');
    setNewVoucherDesc('');
    setNewVoucherAssignedEmail('');
    setNewVoucherRecipientType('all');
    setNewVoucherSingleUse(true);
    setShowAddVoucher(false);
  };

  const handleCreatePlugin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPluginName.trim() || !newPluginDesc.trim()) return;

    const safeFileName =
      newPluginZipName.trim() ||
      `${newPluginName.trim().replace(/[^a-zA-Z0-9_-]/g, '_')}_Installer.zip`;

    addPlugin({
      name: newPluginName.trim(),
      badge: newPluginBadge.trim().toUpperCase(),
      status: newPluginStatus,
      description: newPluginDesc.trim(),
      downloadUrl: newPluginUrl.trim() || '#',
      version: newPluginVersion.trim() || 'v1.0.0',
      zipFileName: safeFileName,
      zipFileSize: newPluginZipSize || '14.2 MB',
      zipDataUrl: newPluginZipDataUrl || undefined,
    });

    setDeskActionNotice(`Plugin "${newPluginName.trim()}" con pacchetto "${safeFileName}" aggiunto al catalogo!`);
    setTimeout(() => setDeskActionNotice(null), 5000);

    setNewPluginName('');
    setNewPluginDesc('');
    setNewPluginUrl('');
    setNewPluginZipName('');
    setNewPluginZipSize('');
    setNewPluginZipDataUrl('');
    setShowAddPlugin(false);
  };

  const handleAddDirectTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !directServicesTags.includes(trimmed)) {
      setDirectServicesTags([...directServicesTags, trimmed]);
    }
  };

  const handleRemoveDirectTag = (tag: string) => {
    setDirectServicesTags(directServicesTags.filter((t) => t !== tag));
  };

  const handleCreateDirectSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directArtistName.trim()) return;

    const finalServices = directServicesTags.length > 0 ? directServicesTags : [directServiceTitle];

    await addDirectStudioSession({
      userName: directArtistName.trim(),
      artistProjectName: directArtistProject.trim(),
      userEmail: directArtistEmail.trim() || undefined,
      userPhone: directArtistPhone.trim() || undefined,
      serviceTitle: directServiceTitle,
      servicesRendered: finalServices,
      estimatedPrice: Number(directPrice) || 0,
      hours: Number(directHours) || 1,
      date: directDate,
      time: directTime,
      paymentMethod: directPaymentMethod,
      paymentStatus: directPaymentStatus,
      status: directStatus,
      notes: directNotes.trim(),
    });

    setDeskActionNotice(`Sessione diretta per "${directArtistName}" (${directPrice}€) registrata con successo nello storico.`);
    setTimeout(() => setDeskActionNotice(null), 4000);

    setDirectArtistName('');
    setDirectArtistProject('');
    setDirectArtistEmail('');
    setDirectArtistPhone('');
    setDirectNotes('');
    setShowAddDirectSession(false);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedOrderId(id);
    setTimeout(() => setCopiedOrderId(null), 2500);
  };

  const pendingBookings = bookings.filter((b) => b.status === 'in_attesa');
  const historicalBookings = bookings.filter((b) => b.status !== 'in_attesa');

  const filteredHistoricalBookings = historicalBookings.filter((b) => {
    if (historyFilter !== 'tutte' && b.status !== historyFilter) {
      return false;
    }

    if (historySearch.trim()) {
      const q = historySearch.toLowerCase().trim();
      const matchName = b.userName.toLowerCase().includes(q);
      const matchEmail = b.userEmail.toLowerCase().includes(q);
      const matchOrder = b.orderCode?.toLowerCase().includes(q) || b.id.toLowerCase().includes(q);
      const matchPhone = b.userPhone?.toLowerCase().includes(q);
      const matchService = b.serviceTitle?.toLowerCase().includes(q);
      return matchName || matchEmail || matchOrder || matchPhone || matchService;
    }

    return true;
  });

  const handleConfirmFromDesk = async (b: BookingRecord) => {
    const rawDraft = quotePriceDrafts[b.id];
    const parsedPrice = rawDraft !== undefined && rawDraft !== '' ? Number(rawDraft) : b.estimatedPrice;
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setDeskActionNotice(`⚠️ Inserisci prima il prezzo del preventivo (€) per #${b.orderCode} prima di inviarlo al cliente.`);
      setTimeout(() => setDeskActionNotice(null), 6000);
      return;
    }
    const updatedBooking = await updateBookingQuote(b.id, parsedPrice, { originalPrice: parsedPrice });
    await sendConfirmationEmailViaGmail(b.id, updatedBooking);
    setDeskActionNotice(`✅ Preventivo di ${parsedPrice}€ per #${b.orderCode} (${b.userName}) inviato nel suo Account sul sito e via email!`);
    setTimeout(() => setDeskActionNotice(null), 8000);
  };

  const handleTestWebhook = async () => {
    const url = formData.emailWebhookUrl?.trim();
    if (!url) {
      setWebhookTestNotice('⚠️ Inserisci prima un URL webhook valido (es. Make.com, Zapier o Formspree).');
      return;
    }
    setIsTestingWebhook(true);
    setWebhookTestNotice(null);
    try {
      const res = await sendEmailViaWebhook(url, {
        event: 'test_notification',
        timestamp: new Date().toISOString(),
        studioEmail: MASTER_EMAIL,
        recipientEmail: STUDIO_PAYPAL_EMAIL,
        recipientName: 'Test Ricevente 171 Studio',
        orderCode: 'TEST-' + Math.floor(1000 + Math.random() * 9000),
        subject: 'Test Connessione Webhook 171 Studio Messina',
        body: 'Questo è un messaggio di test per verificare che il webhook riceva correttamente le notifiche di prenotazione senza Google OAuth.',
        amount: 50,
        paypalEmail: siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL,
      });
      if (res.success) {
        setWebhookTestNotice('✅ Webhook verificato con successo! Il server endpoint ha risposto con codice HTTP 200.');
      } else {
        setWebhookTestNotice(`❌ Errore durante la chiamata webhook: ${res.error || 'Server non raggiungibile'}`);
      }
    } catch (err: any) {
      setWebhookTestNotice(`❌ Errore di rete: ${err?.message || 'Connessione fallita'}`);
    } finally {
      setIsTestingWebhook(false);
      setTimeout(() => setWebhookTestNotice(null), 8000);
    }
  };

  const handleTriggerTestEmailFlow = async () => {
    setIsTestingGmail(true);
    try {
      const res = await triggerTestBookingAndConfirmationEmail(STUDIO_PAYPAL_EMAIL);
      if (res.confirmationEmail.deliveryMethod === 'gmail_api') {
        setDeskActionNotice(
          `✅ Email Reali inviate con successo da ${MASTER_EMAIL} a ${STUDIO_PAYPAL_EMAIL}! (Ordine #${res.booking.orderCode} - Gmail ID: ${res.confirmationEmail.gmailMessageId})`
        );
      } else {
        setDeskActionNotice(
          `Prenotazione Test #${res.booking.orderCode} generata! Clicca "Connetti Gmail 171 Studio" per autorizzare l'invio reale sulla casella ${STUDIO_PAYPAL_EMAIL}.`
        );
      }
    } finally {
      setIsTestingGmail(false);
      setTimeout(() => setDeskActionNotice(null), 8000);
    }
  };

  const handleCancelFromDesk = (b: BookingRecord) => {
    setBookingToCancel(b);
    setCancelReasonDraft("Richiesta dall'artista o orario non disponibile");
  };

  const confirmCancelBooking = async () => {
    if (!bookingToCancel) return;
    const target = bookingToCancel;
    const reason = cancelReasonDraft.trim() || "Annullata dallo Studio";
    setBookingToCancel(null);
    const res = await updateBookingStatus(target.id, 'annullata', reason);
    if (!res.success) {
      setDeskActionNotice(`⚠️ ${res.error || 'Impossibile annullare la sessione su Firestore.'}`);
      setTimeout(() => setDeskActionNotice(null), 8000);
      return;
    }
    setDeskActionNotice(`Sessione #${target.orderCode} (${target.userName}) ANNULLATA e spostata nello Storico.`);
    setTimeout(() => setDeskActionNotice(null), 5000);
  };

  const handleSyncCalendarSingle = async (b: BookingRecord) => {
    setSyncingBookingId(b.id);
    try {
      const result = await syncBookingToCalendar(b.id);
      if (result.success) {
        setCalendarNotice(`Sessione #${b.orderCode} sincronizzata con Google Calendar!`);
        if (result.url && !isGoogleCalendarConnected) {
          window.open(result.url, '_blank', 'noopener,noreferrer');
        }
      } else {
        setCalendarNotice(`Avviso: ${result.message || 'Errore sincronizzazione'}`);
      }
    } finally {
      setSyncingBookingId(null);
      setTimeout(() => setCalendarNotice(null), 5000);
    }
  };

 if (!isMaster) {
 return (
 <div className="relative z-20 min-h-screen bg-[#0A0A0A] text-[#EDEDEB] flex flex-col items-center justify-center p-6 text-center">
 <div className="max-w-md p-8 rounded-sm bg-[#141414] border border-red-500/50 shadow-2xl space-y-4">
 <div className="w-16 h-16 rounded-sm bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 mx-auto shadow-lg">
 <Shield className="w-8 h-8" />
 </div>
 <span className="text-[10px] font-mono tracking-widest px-2.5 py-0.5 rounded-sm bg-red-500/20 text-red-400 border border-red-500/40 font-bold uppercase">
 ACCESSO NEGATO • SOLO ACCOUNT MASTER
 </span>
 <h2 className="text-xl font-heading font-black text-[#EDEDEB]">
 Pannello Riservato al Master
 </h2>
 <p className="text-xs font-mono text-[#EDEDEB]/80 leading-relaxed">
 Il modulo CMS e le impostazioni del database Firestore sono riservati esclusivamente all'account Master autorizzato (<strong className="text-[#FF4D00]">{MASTER_EMAIL}</strong>).
 </p>
 <div className="pt-2">
 <button
 type="button"
 onClick={onClose}
 className="w-full py-3 rounded-sm bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-wider transition-colors cursor-pointer"
 >
 Torna al Sito Pubblico
 </button>
 </div>
 </div>
 </div>
 );
 }

 return (
 <div className="relative z-20 min-h-screen bg-[#0A0A0A] text-[#EDEDEB] flex flex-col pt-20 pb-16 px-4 sm:px-8 max-w-7xl mx-auto">
 
 {/* Top Admin Header Bar */}
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-sm bg-[#141414] border border-[#FF4D00]/40 shadow-2xl mb-4">
 <div className="flex items-center gap-4">
 <div className="w-14 h-14 rounded-sm bg-[#FF4D00]/20 border border-[#FF4D00]/40 flex items-center justify-center text-[#FF4D00] shrink-0 shadow-lg">
 <Shield className="w-7 h-7" />
 </div>
 <div>
 <div className="flex flex-wrap items-center gap-2">
 <span className="text-[10px] font-mono tracking-widest px-2.5 py-0.5 rounded-sm bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40 font-bold uppercase flex items-center gap-1">
 <Shield className="w-3 h-3 text-[#FF4D00]" />
 <span>SUPER ADMIN ESCLUSIVO</span>
 </span>
 <span className="text-xs font-mono text-emerald-400 flex items-center gap-1 font-bold">
 <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
 {MASTER_EMAIL}
 </span>
 <span className="text-[10px] font-mono text-[#888885] border border-white/[0.12] px-2 py-0.5 rounded-sm bg-[#0A0A0A] hidden md:inline">
 Regole di Sicurezza Firestore Blindate
 </span>
 </div>
 <h1 className="text-2xl sm:text-3xl font-heading font-black text-[#EDEDEB] mt-1">
 Pannello di Controllo Master 171 Studio
 </h1>
 <p className="text-xs text-[#888885] font-mono mt-0.5">
 Gestione centralizzata: Prenotazioni fonico, Suite Plugin, Ordini The God Cypher, Automazione Gmail e PayPal Studio ({siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL})
 </p>
 </div>
 </div>

 <div className="flex flex-wrap items-center gap-2.5 self-end sm:self-auto">
 <button
 type="button"
 onClick={() => setCommandOpen(true)}
 className="px-3.5 py-2.5 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] text-[#EDEDEB] border border-white/[0.12] text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
 title="Apri Comando Rapido (Ctrl+K / Cmd+K)"
 >
 <Search className="w-3.5 h-3.5 text-[#FF4D00]" />
 <span>Comando</span>
 <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-[#1C1C1C] text-[#888885]">⌘K</kbd>
 </button>

 <button
 type="button"
 onClick={() => exportBookingsToCsv(bookings)}
 className="px-3.5 py-2.5 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] text-emerald-300 border border-emerald-500/30 text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
 title="Esporta tutte le prenotazioni in CSV compatibile Excel"
 >
 <Download className="w-4 h-4 text-emerald-400" />
 <span>CSV Prenotazioni</span>
 </button>

 <button
 type="button"
 onClick={handleExportDatabaseBackup}
 className="px-3.5 py-2.5 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] text-[#FF4D00] border border-[#FF4D00]/30 text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-md hover:border-[#FF4D00] hover:scale-[1.02]"
 title="Scarica un backup completo del database Firestore in formato JSON"
 >
 <Download className="w-4 h-4 text-[#FF4D00]" />
 <span>Backup JSON</span>
 </button>

 <button
 type="button"
 onClick={() => setActiveTab('preview')}
 className="px-4 py-2.5 rounded-sm bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-500/10"
 title="Apri l'anteprima live in tempo reale del sito"
 >
 <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
 <Eye className="w-4 h-4" />
 <span>Guarda Modifiche Live</span>
 </button>

 <button
 type="button"
 onClick={() => setShowAddDirectSession(true)}
 className="px-4 py-2.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-heading font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-lg hover:scale-105 active:scale-95 cursor-pointer"
 >
 <Plus className="w-4 h-4" />
 <span>+ Nuova Sessione Fuori Sito</span>
 </button>

 <button
 type="button"
 onClick={onClose}
 className="px-5 py-2.5 rounded-sm bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
 >
 <ArrowLeft className="w-4 h-4" />
 <span>Torna al Sito</span>
 </button>
 </div>
 </div>

 {/* Gmail Automation Connection & Real Test Bar */}
 <div className={`p-4 sm:p-5 rounded-sm border mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
 isGmailConnected
 ? 'bg-emerald-950/30 border-emerald-500/40'
 : 'bg-[#FF4D00]/10 border-[#FF4D00]/50'
 }`}>
 <div className="flex items-start gap-3">
 <div className={`w-10 h-10 rounded-sm flex items-center justify-center shrink-0 mt-0.5 ${
 isGmailConnected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#FF4D00]/20 text-[#FF4D00]'
 }`}>
 <Mail className="w-5 h-5" />
 </div>
 <div>
 <div className="flex items-center gap-2 flex-wrap">
 <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#EDEDEB]">
 Automazione Gmail Ufficiale ({MASTER_EMAIL})
 </span>
 <span className={`px-2 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase ${
 isGmailConnected
 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
 : 'bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40'
 }`}>
 {isGmailConnected ? '● CONNESSA (INVIO REALE ATTIVO)' : '● RICHIEDE AUTORIZZAZIONE GMAIL'}
 </span>
 </div>
 <p className="text-xs text-[#EDEDEB]/80 font-mono mt-1">
 {isGmailConnected
 ? `Le email di ricezione ("Il nostro staff sta verificando la disponibilità") e di conferma ("Ordine confermato! Grazie per averci scelto" firmato Igor Rozanov + link PayPal) partono direttamente da ${MASTER_EMAIL}.`
 : `Collega l'account Google di ${MASTER_EMAIL} con 1 clic per abilitare l'invio reale delle email automatiche tramite Gmail API verso i clienti (es. ${STUDIO_PAYPAL_EMAIL}).`}
 </p>
 </div>
 </div>

 <div className="flex flex-wrap items-center gap-2.5 shrink-0">
 <button
 type="button"
 onClick={async () => {
 const ok = await connectGmailAndCalendar();
 if (ok) {
 setDeskActionNotice(`Account Gmail ${MASTER_EMAIL} connesso! Tutte le email in coda vengono ora spedite automaticamente.`);
 setTimeout(() => setDeskActionNotice(null), 5000);
 }
 }}
 className={`px-4 py-2.5 rounded-sm font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
 isGmailConnected
 ? 'bg-[#141414] hover:bg-[#1C1C1C] text-emerald-400 border border-emerald-500/40'
 : 'bg-[#FF4D00] hover:bg-[#E52521] text-black shadow-lg '
 }`}
 >
 <Mail className="w-4 h-4" />
 <span>{isGmailConnected ? 'Riconnetti Gmail 171 Studio' : 'Connetti Gmail 171 Studio'}</span>
 </button>

 <button
 type="button"
 disabled={isTestingGmail}
 onClick={handleTriggerTestEmailFlow}
 className="px-4 py-2.5 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer disabled:opacity-50"
 >
 <Send className="w-3.5 h-3.5" />
 <span>{isTestingGmail ? 'Invio in corso...' : `Test Invio Reale a ${STUDIO_PAYPAL_EMAIL}`}</span>
 </button>
 </div>
 </div>

 {/* KPI Stats Overview */}
 <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12]">
 <span className="text-xs font-mono text-[#888885] uppercase block">Prenotazioni Totali</span>
 <span className="text-3xl font-heading font-black text-[#FF4D00] mt-1 block">
 {bookings.length}
 </span>
 <span className="text-[10px] text-emerald-400 font-mono">
 {bookings.filter(b => b.status === 'in_attesa').length} in attesa
 </span>
 </div>

 <div 
 onClick={() => setActiveTab('users')}
 className="p-4 rounded-sm bg-[#141414] border border-blue-500/30 bg-blue-500/5 cursor-pointer hover:border-blue-400 hover:bg-blue-500/10 transition-all group"
 title="Clicca per aprire la gestione completa degli utenti registrati"
 >
 <span className="text-xs font-mono text-blue-300 uppercase block group-hover:text-blue-200">Account Registrati</span>
 <span className="text-3xl font-heading font-black text-blue-400 mt-1 block group-hover:scale-105 transition-transform">
 {registeredUsers.length}
 </span>
 <span className="text-[10px] text-blue-300/70 font-mono">
 Utenti autentici
 </span>
 </div>

 <div 
 onClick={() => setActiveTab('plugins')}
 className="p-4 rounded-sm bg-[#141414] border border-emerald-500/30 bg-emerald-500/5 cursor-pointer hover:border-emerald-400 hover:bg-emerald-500/10 transition-all group"
 title="Clicca per aprire la gestione dei plugin e visualizzare i download"
 >
 <span className="text-xs font-mono text-emerald-300 uppercase block group-hover:text-emerald-200">Download Plugin</span>
 <span className="text-3xl font-heading font-black text-emerald-400 mt-1 block group-hover:scale-105 transition-transform">
 {siteContent.plugins.reduce((sum, p) => sum + (p.downloadCount || 0), 0)}
 </span>
 <span className="text-[10px] text-emerald-300/70 font-mono">
 .ZIP scaricati
 </span>
 </div>

 <div className="p-4 rounded-sm bg-[#141414] border border-[#FF4D00]/30 bg-[#FF4D00]/5">
 <span className="text-xs font-mono text-[#FF4D00] uppercase block">Visite Totali</span>
 <span className="text-3xl font-heading font-black text-[#FF4D00] mt-1 block">
 {visitorCount.toLocaleString('it-IT')}
 </span>
 <span className="text-[10px] text-[#888885] font-mono">
 {liveOnlineCount} online ora • Traffico globale
 </span>
 </div>

 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12]">
 <span className="text-xs font-mono text-[#888885] uppercase block">Email Automatiche</span>
 <span className="text-3xl font-heading font-black text-emerald-400 mt-1 block">
 {emailLogs.length}
 </span>
 <span className="text-[10px] text-[#888885] font-mono">Inviate agli Artisti</span>
 </div>

 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12]">
 <span className="text-xs font-mono text-[#888885] uppercase block">PayPal Studio</span>
 <span className="text-xs font-mono text-[#EDEDEB] mt-1 block truncate font-bold" title={siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL}>
 {siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL}
 </span>
 <span className="text-[10px] text-[#FF4D00] font-mono">Pronto pagamenti</span>
 </div>

 <div 
 onClick={() => setActiveTab('plugins')}
 className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] cursor-pointer hover:border-[#FF4D00] transition-all group"
 title="Suite Innovation: 6 disponibili + 4 con sblocco settimanale"
 >
 <span className="text-xs font-mono text-[#888885] uppercase block group-hover:text-[#FF4D00]">Plugin Catalogo</span>
 <span className="text-3xl font-heading font-black text-[#EDEDEB] mt-1 block group-hover:scale-105 transition-transform">
 {siteContent.plugins.length}
 </span>
 <span className="text-[10px] text-[#FF4D00] font-mono">Suite Innovation (10)</span>
 </div>

 <div 
 onClick={() => setActiveTab('audit')}
 className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] cursor-pointer hover:border-emerald-400 transition-all group"
 title="Clicca per visualizzare l'Audit Log completo delle attività"
 >
 <span className="text-xs font-mono text-[#888885] uppercase block group-hover:text-emerald-300">Audit Log Live</span>
 <span className="text-3xl font-heading font-black text-[#EDEDEB] mt-1 block group-hover:scale-105 transition-transform">
 {activities.length}
 </span>
 <span className="text-[10px] text-emerald-400 font-mono">Attività Tracciate</span>
 </div>
 </div>

 {/* Master Action Center / Quick Alerts Bar */}
 <div className="mb-6 p-4 rounded-sm bg-[#141414] border border-white/[0.12] flex flex-wrap items-center justify-between gap-3 text-xs font-mono shadow-lg">
 <div className="flex items-center gap-2 flex-wrap">
 <span className="text-[#FF4D00] uppercase tracking-wider text-[11px] font-bold flex items-center gap-1.5 mr-1">
 <Sparkles className="w-3.5 h-3.5 text-[#FF4D00]" />
 <span>Centro Notifiche Master:</span>
 </span>

 {pendingBookings.length > 0 ? (
 <button
 type="button"
 onClick={() => setActiveTab('desk')}
 className="px-2.5 py-1 rounded-sm bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40 hover:bg-[#E52521]/30 transition-all flex items-center gap-1.5 cursor-pointer animate-pulse font-bold"
 >
 <AlertCircle className="w-3.5 h-3.5 text-[#FF4D00]" />
 <span>{pendingBookings.length} Prenotazione in Sospeso</span>
 </button>
 ) : (
 <span className="px-2.5 py-1 rounded-sm bg-[#0A0A0A] text-[#888885] border border-white/[0.12] flex items-center gap-1.5 text-[11px]">
 <Check className="w-3.5 h-3.5 text-emerald-400" />
 <span>Zero prenotazioni pendenti</span>
 </span>
 )}

 {albumOrders.filter(o => o.status === 'in_attesa_pagamento').length > 0 ? (
 <button
 type="button"
 onClick={() => setActiveTab('album_orders')}
 className="px-2.5 py-1 rounded-sm bg-red-950/70 text-red-300 border border-red-700/60 hover:bg-red-900/60 transition-all flex items-center gap-1.5 cursor-pointer font-bold animate-pulse"
 >
 <Disc className="w-3.5 h-3.5 text-red-400" />
 <span>{albumOrders.filter(o => o.status === 'in_attesa_pagamento').length} Ordine TGC da Convalidare</span>
 </button>
 ) : null}

 {clientFiles.filter(f => f.isDriveDelivery && f.deliveryStatus !== 'download_confermato').length > 0 ? (
 <button
 type="button"
 onClick={() => setActiveTab('deliveries')}
 className="px-2.5 py-1 rounded-sm bg-blue-950/70 text-blue-300 border border-blue-700/50 hover:bg-blue-900/50 transition-all flex items-center gap-1.5 cursor-pointer text-[11px]"
 >
 <FolderOpen className="w-3.5 h-3.5 text-blue-400" />
 <span>{clientFiles.filter(f => f.isDriveDelivery && f.deliveryStatus !== 'download_confermato').length} Stems Drive In Attesa</span>
 </button>
 ) : null}

 {pluginBugReports.filter(b => b.status !== 'risolto').length > 0 ? (
 <button
 type="button"
 onClick={() => setActiveTab('plugin_bug_reports')}
 className="px-2.5 py-1 rounded-sm bg-red-950/70 text-red-300 border border-red-700/50 hover:bg-red-900/50 transition-all flex items-center gap-1.5 cursor-pointer text-[11px]"
 >
 <Bug className="w-3.5 h-3.5 text-red-400" />
 <span>{pluginBugReports.filter(b => b.status !== 'risolto').length} Bug Segnalati</span>
 </button>
 ) : null}
 </div>

 <div className="flex items-center gap-3 text-[11px] text-[#888885]">
 <span className="flex items-center gap-1.5">
 <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
 <span className="text-emerald-400 font-bold">Firestore Live Connesso</span>
 </span>
 <span className="text-[#666663] hidden sm:inline">•</span>
 <span className="text-[#888885] hidden sm:inline">{registeredUsers.length} Clienti • {siteContent.plugins.length} Plugin</span>
 </div>
 </div>

 {/* Sticky Quick Control Bar (Always Accessible) */}
 <div className="sticky top-2 z-30 mb-5 px-4 py-2.5 rounded-sm bg-[#0A0A0A]/95 backdrop-blur-md border border-white/[0.14] shadow-2xl flex flex-wrap items-center justify-between gap-3">
 <div className="flex items-center gap-2.5 text-xs font-mono">
 <span className="w-2 h-2 rounded-full bg-[#FF4D00]" />
 <span className="text-[#888885] uppercase tracking-wider hidden sm:inline">Control Room:</span>
 <span className="text-[#EDEDEB] font-bold uppercase tracking-wider">{activeTab.replace(/_/g, ' ')}</span>
 {savedNotice && (
 <span className="ml-2 px-2.5 py-0.5 rounded-sm bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-bold flex items-center gap-1.5 animate-in fade-in duration-200">
 <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
 <span>Salvato su Firestore!</span>
 </span>
 )}
 </div>
 <div className="flex items-center gap-2">
 <button
 type="button"
 onClick={() => setActiveTab('preview')}
 className="px-3 py-1.5 rounded-sm bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
 >
 <Eye className="w-3.5 h-3.5" />
 <span className="hidden sm:inline">Anteprima Live</span>
 </button>
 <button
 type="button"
 onClick={onClose}
 className="px-3.5 py-1.5 rounded-sm bg-[#EDEDEB] hover:bg-[#FF4D00] text-[#0A0A0A] font-heading font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
 >
 <ArrowLeft className="w-3.5 h-3.5" />
 <span>Torna al Sito</span>
 </button>
 </div>
 </div>

 {/* Categorized Tabs Navigation Controls */}
 <div className="space-y-4 mb-8 border-b border-white/[0.12] pb-5">
 {/* Category Filter Pills & Instant Tab Search */}
 <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
 <div className="flex flex-wrap items-center gap-1.5">
 {[
 { id: 'all', label: 'Tutte le Schede (18)' },
 { id: 'operativo', label: '01 · Operativo (5)' },
 { id: 'cms', label: '02 · CMS & Contenuti (5)' },
 { id: 'amministrazione', label: '03 · Amministrazione (8)' },
 ].map((cat) => (
 <button
 key={cat.id}
 type="button"
 onClick={() => setTabCategory(cat.id as 'all' | 'operativo' | 'cms' | 'amministrazione')}
 className={`px-3 py-1.5 rounded-sm text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
 tabCategory === cat.id
 ? 'bg-[#FF4D00] text-black font-extrabold shadow-sm'
 : 'bg-[#141414] text-[#888885] hover:text-[#EDEDEB] border border-white/[0.12] hover:border-white/[0.25]'
 }`}
 >
 {cat.label}
 </button>
 ))}
 </div>

 {/* Quick Search inside Tabs */}
 <div className="relative min-w-[240px]">
 <Search className="w-3.5 h-3.5 text-[#888885] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
 <input
 type="text"
 placeholder="Filtra schede per nome o funzione..."
 value={tabSearchFilter}
 onChange={(e) => setTabSearchFilter(e.target.value)}
 className="w-full pl-8 pr-7 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] placeholder-[#888885] focus:outline-none focus:border-[#FF4D00] font-mono transition-all"
 />
 {tabSearchFilter && (
 <button
 type="button"
 onClick={() => setTabSearchFilter('')}
 className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#888885] hover:text-[#EDEDEB] cursor-pointer"
 >
 <X className="w-3 h-3" />
 </button>
 )}
 </div>
 </div>

 {/* Grouped Tab Sections */}
 {(() => {
 const allTabs = [
 {
 id: 'desk',
 label: 'Desk Prenotazioni',
 category: 'operativo' as const,
 icon: Inbox,
 badge: pendingBookings.length > 0 ? `${pendingBookings.length} nuove` : '0',
 badgeClass: pendingBookings.length > 0 ? 'bg-[#FF4D00] text-black font-bold animate-pulse' : 'bg-[#1C1C1C] text-[#888885]',
 description: 'Gestione prenotazioni fonico e approvazione date'
 },
 {
 id: 'calendar',
 label: 'Orari & Impegni Calendario',
 category: 'operativo' as const,
 icon: Calendar,
 badge: siteContent.calendarSettings?.blockedCommitments?.length ? `${siteContent.calendarSettings.blockedCommitments.length}` : undefined,
 badgeClass: 'bg-red-500/30 text-red-300 font-bold',
 description: 'Blocco fasce orarie e giorni off studio'
 },
 {
 id: 'deliveries',
 label: 'Consegna File Drive',
 category: 'operativo' as const,
 icon: FolderOpen,
 badge: clientFiles.filter(f => f.isDriveDelivery && f.deliveryStatus !== 'download_confermato').length > 0
 ? `${clientFiles.filter(f => f.isDriveDelivery && f.deliveryStatus !== 'download_confermato').length} in attesa`
 : `${clientFiles.filter(f => f.isDriveDelivery).length}`,
 badgeClass: clientFiles.filter(f => f.isDriveDelivery && f.deliveryStatus !== 'download_confermato').length > 0
 ? 'bg-blue-500 text-[#EDEDEB] font-bold animate-pulse'
 : 'bg-[#1C1C1C] text-[#888885]',
 description: 'Stems e Master WAV caricati su Google Drive'
 },
 {
 id: 'support_messages',
 label: 'Messaggi & Groot',
 category: 'operativo' as const,
 icon: MessageSquare,
 badge: supportThreads.filter((t) => t.unreadByStaff || t.status === 'aperto').length > 0
 ? `${supportThreads.filter((t) => t.unreadByStaff || t.status === 'aperto').length}`
 : undefined,
 badgeClass: 'bg-emerald-500 text-black font-black animate-pulse',
 description: 'Chat diretta clienti e richieste inoltrate da Groot AI'
 },
 {
 id: 'users',
 label: 'Utenti Registrati',
 category: 'operativo' as const,
 icon: Users,
 badge: `${registeredUsers.length}`,
 badgeClass: 'bg-blue-500/20 text-blue-300 font-bold',
 description: 'Profili clienti, voucher personali e ruoli'
 },
 {
 id: 'cms',
 label: 'Contenuti & Testi (CMS)',
 category: 'cms' as const,
 icon: Edit3,
 badge: undefined,
 badgeClass: '',
 description: 'Modifica testi, foto sezioni, layout, playlist e banner'
 },
 {
 id: 'preview',
 label: 'Anteprima Live Sito',
 category: 'cms' as const,
 icon: Eye,
 badge: 'LIVE',
 badgeClass: 'bg-emerald-500 text-black font-extrabold',
 description: 'Visualizza il sito in modalità Desktop, Tablet e Mobile'
 },
 {
 id: 'plugins',
 label: '171 Plugin Innovation',
 category: 'cms' as const,
 icon: Cpu,
 badge: `${siteContent.plugins.length} (${siteContent.plugins.reduce((acc, p) => acc + (p.downloadCount || 0), 0)} dl)`,
 badgeClass: 'bg-emerald-500/20 text-emerald-300 font-mono font-bold',
 description: `Suite ${siteContent.plugins.length} plugin, pacchetti ZIP Win/Mac e roadmap`
 },
 {
 id: 'pricing',
 label: 'Tariffe & PayPal Builder',
 category: 'cms' as const,
 icon: DollarSign,
 badge: undefined,
 badgeClass: '',
 description: 'Listino orario, pacchetti e opzioni aggiuntive'
 },
 {
 id: 'emails',
 label: 'Registro Email Automatiche',
 category: 'cms' as const,
 icon: Mail,
 badge: `${emailLogs.length}`,
 badgeClass: 'bg-emerald-500/20 text-emerald-300 font-mono',
 description: 'Template e log delle email inviate da Gmail'
 },
 {
 id: 'album_orders',
 label: 'Ordini "The God Cypher"',
 category: 'amministrazione' as const,
 icon: Disc,
 badge: albumOrders.length > 0 ? `${albumOrders.length}` : '0',
 badgeClass: albumOrders.filter(o => o.status === 'in_attesa_pagamento').length > 0
 ? 'bg-red-700 text-[#EDEDEB] font-bold animate-pulse'
 : 'bg-[#1C1C1C] text-[#EDEDEB]/80',
 description: 'Ordini fisici e digitali del disco TGC'
 },
 {
 id: 'vouchers',
 label: 'Voucher & Codici Sconto',
 category: 'amministrazione' as const,
 icon: Tag,
 badge: `${(siteContent.vouchers || []).filter(v => v.active).length} attivi`,
 badgeClass: 'bg-[#FF4D00]/20 text-[#FF4D00] font-mono',
 description: 'Codici promozionali 5%, 10% e benvenuto'
 },
 {
 id: 'fiscal',
 label: 'Fiscalità & Tasse',
 category: 'amministrazione' as const,
 icon: Landmark,
 badge: 'IVA 22%',
 badgeClass: 'bg-emerald-950 text-emerald-300 border border-emerald-700/60 font-bold',
 description: 'IVA 22% automatica, accantonamento tasse ed export F24'
 },
 {
 id: 'analytics',
 label: 'Analytics & Trend',
 category: 'amministrazione' as const,
 icon: BarChart3,
 badge: undefined,
 badgeClass: '',
 description: 'Metriche di conversione, fasce orarie e servizi più richiesti'
 },
 {
 id: 'plugin_bug_reports',
 label: 'Plugin Bug Reports',
 category: 'amministrazione' as const,
 icon: Bug,
 badge: pluginBugReports.filter((b) => b.status !== 'risolto').length > 0
 ? `${pluginBugReports.filter((b) => b.status !== 'risolto').length}`
 : undefined,
 badgeClass: 'bg-red-950 text-red-300 border border-red-700/60 font-bold animate-pulse',
 description: 'Segnalazioni anomalie dai beta tester dei plugin'
 },
 {
 id: 'plugin_donations',
 label: 'Donazioni & Supporter',
 category: 'amministrazione' as const,
 icon: Heart,
 badge: pluginDonations.length > 0 ? `${pluginDonations.length}` : undefined,
 badgeClass: 'bg-[#141414] text-[#FF4D00] border border-[#FF4D00]/40 font-bold',
 description: 'Donazioni PayPal e pass Early Supporter'
 },
 {
 id: 'audit',
 label: 'Audit Log Eventi',
 category: 'amministrazione' as const,
 icon: Activity,
 badge: `${activities.length}`,
 badgeClass: 'bg-[#1C1C1C] text-emerald-400 font-mono',
 description: 'Registro cronologico di tutte le azioni su 171studio.it'
 },
 {
 id: 'history',
 label: 'Storico & Archivio',
 category: 'amministrazione' as const,
 icon: Archive,
 badge: `${historicalBookings.length}`,
 badgeClass: 'bg-[#1C1C1C] text-[#EDEDEB]/80 font-mono',
 description: 'Archivio prenotazioni completate o annullate'
 },
 ];

 const groups: Array<{ key: 'operativo' | 'cms' | 'amministrazione'; title: string; subtitle: string }> = [
 { key: 'operativo', title: '01 // Operativo', subtitle: 'Prenotazioni, calendario, Drive, messaggi staff e utenti' },
 { key: 'cms', title: '02 // CMS & Contenuti', subtitle: 'Frontpage, testi, foto, anteprima live, plugin, listino ed email' },
 { key: 'amministrazione', title: '03 // Amministrazione', subtitle: 'Ordini TGC, voucher, fiscalità, analytics, bug report e log' },
 ];

 const searchLower = tabSearchFilter.toLowerCase().trim();

 return (
 <div className="space-y-3 pt-1">
 {groups
 .filter((g) => tabCategory === 'all' || tabCategory === g.key)
 .map((group) => {
 const groupTabs = allTabs.filter((tab) => {
 if (tab.category !== group.key) return false;
 if (!searchLower) return true;
 return (
 tab.label.toLowerCase().includes(searchLower) ||
 tab.description.toLowerCase().includes(searchLower) ||
 tab.id.toLowerCase().includes(searchLower)
 );
 });

 if (groupTabs.length === 0) return null;

 return (
 <div key={group.key} className="p-3 rounded-sm bg-[#141414]/60 border border-white/[0.08] space-y-2">
 <div className="flex flex-wrap items-center justify-between gap-2 px-1">
 <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#FF4D00]">
 {group.title}
 </span>
 <span className="text-[10px] font-mono text-[#888885] hidden sm:inline">
 {group.subtitle}
 </span>
 </div>
 <div className="flex flex-wrap items-center gap-2">
 {groupTabs.map((tab) => {
 const IconComponent = tab.icon;
 const isActive = activeTab === tab.id;
 return (
 <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id as any)}
 title={tab.description}
 className={`flex items-center gap-2 px-3 py-2 rounded-sm text-xs font-mono uppercase tracking-wider transition-all cursor-pointer border ${
 isActive
 ? tab.id === 'preview'
 ? 'bg-emerald-500 text-black font-black border-emerald-400 shadow-md shadow-emerald-500/20'
 : tab.id === 'album_orders' || tab.id === 'plugin_bug_reports'
 ? 'bg-red-700 text-[#EDEDEB] font-black border-red-500 shadow-md shadow-red-900/50'
 : tab.id === 'users'
 ? 'bg-blue-600 text-[#EDEDEB] font-black border-blue-400 shadow-md shadow-blue-600/30'
 : 'bg-[#FF4D00] text-black font-black border-[#FF4D00] shadow-md'
 : 'text-[#888885] hover:text-[#EDEDEB] bg-[#0A0A0A] hover:bg-[#1C1C1C] border-white/[0.12]'
 }`}
 >
 <IconComponent className={`w-3.5 h-3.5 ${isActive ? (tab.id === 'preview' || tab.id === 'desk' || tab.id === 'pricing' || tab.id === 'cms' ? 'text-black' : 'text-[#EDEDEB]') : 'text-[#888885]'}`} />
 <span>{tab.label}</span>
 {tab.badge && (
 <span className={`px-1.5 py-0.2 rounded-sm text-[10px] ${tab.badgeClass}`}>
 {tab.badge}
 </span>
 )}
 {tab.id === 'preview' && (
 <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
 )}
 </button>
 );
 })}
 </div>
 </div>
 );
 })}
 </div>
 );
 })()}
 </div>

 {/* Desk and Calendar Action Feedback Banners */}
 {deskActionNotice && (
 <div className="mb-6 p-4 rounded-sm bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center justify-between animate-in fade-in slide-in-from-top-2 shadow-lg">
 <div className="flex items-center gap-2.5">
 <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
 <span>{deskActionNotice}</span>
 </div>
 <button
 type="button"
 onClick={() => setDeskActionNotice(null)}
 className="text-[#888885] hover:text-[#EDEDEB] cursor-pointer"
 >
 <X className="w-4 h-4" />
 </button>
 </div>
 )}

 {calendarNotice && (
 <div className="mb-6 p-4 rounded-sm bg-[#FF4D00]/15 border border-[#FF4D00]/40 text-[#FF4D00] text-xs font-mono flex items-center justify-between animate-in fade-in slide-in-from-top-2 shadow-lg">
 <div className="flex items-center gap-2.5">
 <Calendar className="w-4 h-4 text-[#FF4D00] shrink-0" />
 <span>{calendarNotice}</span>
 </div>
 <button
 type="button"
 onClick={() => setCalendarNotice(null)}
 className="text-[#888885] hover:text-[#EDEDEB] cursor-pointer"
 >
 <X className="w-4 h-4" />
 </button>
 </div>
 )}

 {savedNotice && (
 <>
 <div className="mb-6 p-4 rounded-sm bg-emerald-950/80 border border-emerald-500 text-emerald-300 font-mono text-xs flex items-center gap-2 shadow-xl animate-in fade-in duration-200">
 <CheckCircle2 className="w-4 h-4 text-emerald-400" />
 <span>Modifiche salvate e sincronizzate con successo nel Database di 171 Studio!</span>
 </div>
 <div className="fixed bottom-20 right-6 z-50 px-4 py-3 rounded-sm bg-emerald-950/95 border border-emerald-400 text-emerald-200 font-mono text-xs flex items-center gap-2.5 shadow-2xl animate-in fade-in slide-in-from-bottom-2">
 <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
 <span className="font-bold">Modifiche salvate e sincronizzate su Firestore!</span>
 </div>
 </>
 )}

 {activeTab === 'support_messages' && <AdminSupportInbox />}

 {/* TAB PREVIEW: ANTEPRIMA LIVE IN TEMPO REALE DEL SITO */}
 {activeTab === 'preview' && (
 <div className="space-y-6 animate-in fade-in duration-300">
 {/* Top Control Bar for Preview */}
 <div className="p-6 rounded-sm bg-[#141414] border border-emerald-500/40 space-y-4 shadow-2xl">
 <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.12] pb-4">
 <div className="flex items-center gap-3">
 <div className="w-12 h-12 rounded-sm bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0 shadow-lg shadow-emerald-500/10">
 <Eye className="w-6 h-6 animate-pulse" />
 </div>
 <div>
 <div className="flex items-center gap-2">
 <span className="text-[10px] font-mono tracking-widest px-2.5 py-0.5 rounded-sm bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold uppercase flex items-center gap-1.5">
 <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
 Live Site Simulator • In Tempo Reale
 </span>
 <span className="text-xs font-mono text-[#888885]">
 Port 3000
 </span>
 </div>
 <h3 className="text-xl sm:text-2xl font-heading font-black text-[#EDEDEB] mt-1">
 Anteprima Live del Sito in Tempo Reale
 </h3>
 <p className="text-xs font-mono text-[#888885]">
 Visualizza istantaneamente come appare il sito per i tuoi clienti con tutti i testi, prezzi e file aggiornati.
 </p>
 </div>
 </div>

 {/* Direct Link & Actions */}
 <div className="flex flex-wrap items-center gap-2.5">
 <button
 type="button"
 onClick={() => {
 const currentSiteUrl = window.location.origin + window.location.pathname;
 navigator.clipboard.writeText(currentSiteUrl);
 setCopiedLocalUrl(true);
 setTimeout(() => setCopiedLocalUrl(false), 2500);
 }}
 className="px-3.5 py-2 rounded-sm bg-[#0A0A0A] hover:bg-[#1C1C1C] border border-white/[0.12] text-xs font-mono text-[#EDEDEB]/80 hover:text-[#EDEDEB] flex items-center gap-1.5 transition-all cursor-pointer"
 title="Copia URL Sito"
 >
 {copiedLocalUrl ? (
 <>
 <Check className="w-3.5 h-3.5 text-emerald-400" />
 <span className="text-emerald-400 font-bold">Copiato!</span>
 </>
 ) : (
 <>
 <Copy className="w-3.5 h-3.5" />
 <span>Copia Link Sito</span>
 </>
 )}
 </button>

 <a
 href={window.location.origin + window.location.pathname}
 target="_blank"
 rel="noopener noreferrer"
 className="px-4 py-2 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-black font-heading font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
 >
 <ExternalLink className="w-3.5 h-3.5" />
 <span>Apri a Schermo Intero</span>
 </a>
 </div>
 </div>

 {/* Page Selector & Device Viewport Toggle */}
 <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
 {/* Page Buttons */}
 <div className="flex flex-wrap items-center gap-1.5">
 {[
 { id: 'home', label: 'Home (Frontpage)' },
 { id: 'the-god-cypher', label: 'The God Cypher (Album)' },
 { id: 'prenota-sessione', label: 'Prenota Sessione' },
 { id: 'chi-siamo', label: 'Chi Siamo' },
 { id: 'plugin-innovation', label: 'Plugin Innovation' },
 { id: 'strumenti-online', label: 'Key & BPM Finder' },
 { id: 'il-mio-account', label: 'Il Mio Account (My Files)' },
 ].map((pg) => {
 const isActive = previewTabPage === pg.id;
 return (
 <button
 key={pg.id}
 type="button"
 onClick={() => setPreviewTabPage(pg.id as PageId)}
 className={`px-3 py-1.5 rounded-sm text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
 isActive
 ? 'bg-[#FF4D00] text-black font-bold shadow-md '
 : 'bg-[#0A0A0A] text-[#EDEDEB]/80 hover:text-[#EDEDEB] hover:bg-[#1C1C1C] border border-white/[0.12]'
 }`}
 >
 {pg.label}
 </button>
 );
 })}
 </div>

 {/* Viewport Toggle */}
 <div className="flex items-center gap-1 bg-[#0A0A0A] p-1 rounded-sm border border-white/[0.12] self-start md:self-auto">
 <button
 type="button"
 onClick={() => setPreviewTabDevice('desktop')}
 className={`px-3 py-1.5 rounded-sm text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
 previewTabDevice === 'desktop'
 ? 'bg-emerald-500 text-black font-bold shadow-sm'
 : 'text-[#888885] hover:text-[#EDEDEB]'
 }`}
 >
 <Monitor className="w-3.5 h-3.5" />
 <span>Desktop</span>
 </button>
 <button
 type="button"
 onClick={() => setPreviewTabDevice('tablet')}
 className={`px-3 py-1.5 rounded-sm text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
 previewTabDevice === 'tablet'
 ? 'bg-emerald-500 text-black font-bold shadow-sm'
 : 'text-[#888885] hover:text-[#EDEDEB]'
 }`}
 >
 <Tablet className="w-3.5 h-3.5" />
 <span>Tablet (768px)</span>
 </button>
 <button
 type="button"
 onClick={() => setPreviewTabDevice('mobile')}
 className={`px-3 py-1.5 rounded-sm text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
 previewTabDevice === 'mobile'
 ? 'bg-emerald-500 text-black font-bold shadow-sm'
 : 'text-[#888885] hover:text-[#EDEDEB]'
 }`}
 >
 <Smartphone className="w-3.5 h-3.5" />
 <span>Mobile (390px)</span>
 </button>
 </div>
 </div>
 </div>

 {/* Interactive Live Screen Container */}
 <div className="p-4 sm:p-6 rounded-sm bg-[#0A0A0A] border border-white/[0.12] flex justify-center shadow-2xl overflow-hidden min-h-[700px]">
 {previewTabDevice === 'desktop' ? (
 <div className="w-full bg-[#0A0A0A] rounded-sm border border-white/[0.12] p-2 sm:p-4 overflow-x-hidden">
 {previewTabPage === 'home' && <HeroHome onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'the-god-cypher' && <TheGodCypherPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'prenota-sessione' && <BookingSessionPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'chi-siamo' && <AboutPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'plugin-innovation' && <PluginsPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'strumenti-online' && <AudioToolsPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'il-mio-account' && <ClientAccountPage onNavigate={setPreviewTabPage} />}
 </div>
 ) : previewTabDevice === 'tablet' ? (
 <div className="w-full max-w-[768px] min-h-[900px] bg-[#0A0A0A] rounded-[32px] border-[8px] border-white/[0.12] shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col ring-1 ring-[#FF4D00]/30">
 <div className="bg-[#141414] px-4 py-2 flex items-center justify-between border-b border-white/[0.12] text-[10px] font-mono text-[#888885] select-none">
 <span className="flex items-center gap-1.5 font-bold text-[#FF4D00]">
 <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
 iPad Simulator (768px)
 </span>
 <span>171 Studio Messina</span>
 </div>
 <div className="flex-1 overflow-y-auto p-2">
 {previewTabPage === 'home' && <HeroHome onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'the-god-cypher' && <TheGodCypherPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'prenota-sessione' && <BookingSessionPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'chi-siamo' && <AboutPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'plugin-innovation' && <PluginsPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'strumenti-online' && <AudioToolsPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'il-mio-account' && <ClientAccountPage onNavigate={setPreviewTabPage} />}
 </div>
 </div>
 ) : (
 <div className="w-full max-w-[390px] min-h-[820px] bg-[#0A0A0A] rounded-[44px] border-[8px] border-white/[0.12] shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col relative ring-1 ring-[#FF4D00]/30">
 <div className="w-full bg-[#141414] pt-2 pb-1.5 px-6 flex items-center justify-between border-b border-white/[0.12] text-[10px] font-mono text-[#888885] select-none">
 <span className="font-bold text-[#EDEDEB]">9:41</span>
 <div className="w-20 h-4 bg-black rounded-sm" />
 <span className="text-emerald-400 font-bold">5G 100%</span>
 </div>
 <div className="flex-1 overflow-y-auto p-2">
 {previewTabPage === 'home' && <HeroHome onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'the-god-cypher' && <TheGodCypherPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'prenota-sessione' && <BookingSessionPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'chi-siamo' && <AboutPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'plugin-innovation' && <PluginsPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'strumenti-online' && <AudioToolsPage onNavigate={setPreviewTabPage} />}
 {previewTabPage === 'il-mio-account' && <ClientAccountPage onNavigate={setPreviewTabPage} />}
 </div>
 </div>
 )}
 </div>
 </div>
 )}

 {/* TAB 1: CMS TESTI E CONTENUTI PER TUTTE LE PAGINE */}
 {activeTab === 'cms' && (
 <form onSubmit={handleSaveCMS} className="space-y-6">
 {/* Top CMS Header & Database Sync Bar */}
 <div className="p-4 sm:p-5 rounded-sm bg-[#141414] border border-[#FF4D00]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
 <div className="flex items-center gap-3">
 <div className="w-10 h-10 rounded-sm bg-[#FF4D00]/20 border border-[#FF4D00]/40 flex items-center justify-center text-[#FF4D00] shrink-0 shadow-md">
 <Edit3 className="w-5 h-5" />
 </div>
 <div>
 <div className="flex items-center gap-2 flex-wrap">
 <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#EDEDEB]">
 Content Management System (CMS Live)
 </span>
 <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
 <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
 Firestore Sync: settings/cms
 </span>
 </div>
 <p className="text-[11px] text-[#888885] font-mono mt-0.5">
 Mappatura e modifica in tempo reale di tutti i testi di Frontpage, Chi Siamo, Plugin Innovation e Prenota Sessione.
 </p>
 </div>
 </div>

 <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
 <button
 type="button"
 onClick={() => {
 if (cmsSubTab === 'frontpage') handleResetFrontpage();
 else if (cmsSubTab === 'chi-siamo') handleResetAbout();
 else if (cmsSubTab === 'plugin-innovation') handleResetPlugins();
 else if (cmsSubTab === 'prenota-sessione') handleResetBooking();
 }}
 className="px-3.5 py-2 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 hover:text-[#EDEDEB] border border-white/[0.12] text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
 title="Ripristina i testi di fabbrica per la pagina selezionata"
 >
 <RotateCcw className="w-3.5 h-3.5 text-[#FF4D00]" />
 <span>Ripristina Default</span>
 </button>

 <button
 type="submit"
 className="px-4 py-2 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-extrabold text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
 >
 <Save className="w-3.5 h-3.5" />
 <span>Salva su Firestore</span>
 </button>
 </div>
 </div>

 {/* Sub-tabs selector for pages */}
 <div className="flex flex-wrap items-center gap-2 p-2 rounded-sm bg-[#141414] border border-white/[0.12]">
 {[
 { id: 'frontpage', label: '1. Frontpage (Home)', icon: Sparkles },
 { id: 'chi-siamo', label: '2. Chi Siamo', icon: User },
 { id: 'plugin-innovation', label: '3. 171PluginInnovation', icon: Cpu },
 { id: 'prenota-sessione', label: '4. Prenota Sessione', icon: Calendar },
 { id: 'album', label: '5. Album "The God Cypher"', icon: Disc },
 ].map((sub) => {
 const SubIcon = sub.icon;
 return (
 <button
 key={sub.id}
 type="button"
 onClick={() => setCmsSubTab(sub.id as any)}
 className={`flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
 cmsSubTab === sub.id
 ? 'bg-[#FF4D00] text-black font-extrabold shadow-md'
 : 'text-[#888885] hover:text-[#EDEDEB] hover:bg-[#1C1C1C]'
 }`}
 >
 <SubIcon className="w-3.5 h-3.5" />
 <span>{sub.label}</span>
 </button>
 );
 })}
 </div>

 {/* SUBTAB 1: FRONTPAGE (HOME) */}
 {cmsSubTab === 'frontpage' && (
 <div className="space-y-6 animate-in fade-in duration-200">
 
 {/* Live Preview Card for Frontpage */}
 <div className="p-5 sm:p-6 rounded-sm bg-[#0A0A0A]/95 border border-[#FF4D00]/30 space-y-4 shadow-xl">
 <div className="flex items-center justify-between border-b border-white/[0.12] pb-3">
 <div className="flex items-center gap-2">
 <Eye className="w-4 h-4 text-[#FF4D00]" />
 <span className="text-xs font-mono uppercase text-[#FF4D00] font-bold tracking-wider">
 Anteprima Live Frontpage (Home)
 </span>
 </div>
 <span className="text-[10px] font-mono text-[#888885]">
 Aggiornamento istantaneo durante la digitazione
 </span>
 </div>

 {/* Miniature rendered home view */}
 <div className="p-6 rounded-sm bg-[#141414] border border-white/[0.12] text-center space-y-4">
 <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#FF4D00]/10 border border-[#FF4D00]/30 text-[#FF4D00] font-mono text-[11px] font-bold uppercase tracking-widest">
 <span>{formData.studioBadge || 'RECORDING & MASTERING SUITE'}</span>
 </div>
 <h2 className="text-2xl sm:text-3xl font-heading font-black text-[#EDEDEB]">
 {formData.studioName || '171 STUDIO'}
 </h2>
 <p className="text-sm font-light text-[#EDEDEB]/80 max-w-xl mx-auto leading-relaxed">
 {formData.heroTagline || 'La tua voce merita un suono che resta. Entra, registra, lascia il segno.'}
 </p>
 {formData.frontpageHeroSubtitle && (
 <p className="text-xs text-[#888885] font-mono max-w-md mx-auto">
 {formData.frontpageHeroSubtitle}
 </p>
 )}

 {/* Miniature Specs */}
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 max-w-2xl mx-auto">
 {(formData.frontpageSpecs || DEFAULT_FRONTPAGE_SPECS).map((spec, i) => (
 <div key={spec.id || i} className="p-2 rounded-sm bg-[#0A0A0A]/90 border border-white/[0.12] text-left">
 <span className="text-[9px] font-mono text-[#FF4D00] uppercase block truncate">{spec.label}</span>
 <span className="text-xs font-semibold text-[#EDEDEB] truncate block">{spec.title}</span>
 </div>
 ))}
 </div>

 {/* 3 Nav Cards Preview */}
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 text-left">
 <div className="p-3.5 rounded-sm bg-[#0A0A0A]/90 border border-white/[0.12] space-y-1">
 <span className="text-[10px] font-mono text-[#FF4D00] uppercase font-bold">1. Chi Siamo</span>
 <p className="text-[11px] text-[#EDEDEB]/80 line-clamp-2">
 {formData.frontpageNavChiSiamoDesc || 'Scopri la filosofia acustica e lo spazio.'}
 </p>
 </div>
 <div className="p-3.5 rounded-sm bg-[#0A0A0A]/90 border border-[#FF4D00]/40 space-y-1">
 <span className="text-[10px] font-mono text-[#FF4D00] uppercase font-bold">2. Prenota Sessione</span>
 <p className="text-[11px] text-[#EDEDEB]/80 line-clamp-2">
 {formData.frontpageNavPrenotaDesc || 'Pianifica la tua sessione in studio in tempo reale.'}
 </p>
 </div>
 <div className="p-3.5 rounded-sm bg-[#0A0A0A]/90 border border-white/[0.12] space-y-1">
 <span className="text-[10px] font-mono text-[#FF4D00] uppercase font-bold">3. 171PluginInnovation</span>
 <p className="text-[11px] text-[#EDEDEB]/80 line-clamp-2">
 {formData.frontpageNavPluginsDesc || 'I nostri plugin DSP freeware per la tua DAW.'}
 </p>
 </div>
 </div>
 </div>
 </div>

 {/* Frontpage Section Filter Pills */}
 <div className="p-3.5 rounded-sm bg-[#141414] border border-white/[0.12] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
 <span className="text-[11px] font-mono uppercase tracking-wider text-[#888885] shrink-0">
 Sezione Frontpage:
 </span>
 <div className="flex flex-wrap items-center gap-1.5">
 {[
 { id: 'all', label: 'Tutte le Sezioni' },
 { id: 'hero', label: '00 Hero' },
 { id: 'services', label: '01 Servizi' },
 { id: 'gear', label: '02 Gear' },
 { id: 'works', label: '03 Lavori' },
 { id: 'mix', label: '04 Confronto' },
 { id: 'booking', label: '05 Contatti' },
 { id: 'layout_photos', label: 'Layout & Foto' },
 ].map((pill) => (
 <button
 key={pill.id}
 type="button"
 onClick={() => {
 const next = pill.id as 'all' | 'hero' | 'services' | 'gear' | 'works' | 'mix' | 'booking' | 'layout_photos';
 setFrontpageSectionFilter(next);
 if (next === 'hero') {
 setOpenHomeTextGroups((prev) => ({ ...prev, landing: true, hero: true }));
 } else if (next !== 'all' && next !== 'layout_photos') {
 setOpenHomeTextGroups((prev) => ({ ...prev, [next]: true }));
 }
 }}
 className={`px-3 py-1.5 rounded-sm text-xs font-mono uppercase tracking-wider transition-all cursor-pointer border ${
 frontpageSectionFilter === pill.id
 ? 'bg-[#FF4D00] text-black font-extrabold border-[#FF4D00] shadow-sm'
 : 'bg-[#0A0A0A] text-[#888885] hover:text-[#EDEDEB] border-white/[0.12] hover:border-white/[0.25]'
 }`}
 >
 {pill.label}
 </button>
 ))}
 </div>
 </div>

 {(frontpageSectionFilter === 'all' || frontpageSectionFilter === 'hero') && (
 <>
 {/* Form: Hero Tagline & Headings */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Sparkles className="w-5 h-5 text-[#FF4D00]" />
 <span>Frontpage: Intestazione & Tagline</span>
 </h3>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Nome Studio Ufficiale
 </label>
 <input
 type="text"
 value={formData.studioName}
 onChange={(e) => setFormData({ ...formData, studioName: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Badge Sottotitolo Hero
 </label>
 <input
 type="text"
 value={formData.studioBadge}
 onChange={(e) => setFormData({ ...formData, studioBadge: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Tagline Hero (Testo principale sotto al logo)
 </label>
 <textarea
 rows={2}
 value={formData.heroTagline}
 onChange={(e) => setFormData({ ...formData, heroTagline: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Sottotitolo Aggiuntivo Hero (Opzionale)
 </label>
 <input
 type="text"
 value={formData.frontpageHeroSubtitle || ''}
 placeholder="Ambiente di ripresa a feedback continuo, catena 192kHz e suite proprietaria 171 Plugin Innovation."
 onChange={(e) => setFormData({ ...formData, frontpageHeroSubtitle: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 {/* Quick Studio Specs on Frontpage */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
 <div>
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Sliders className="w-5 h-5 text-[#FF4D00]" />
 <span>Frontpage: I Blocchi Specifiche Studio (Quick Specs)</span>
 </h3>
 <p className="text-xs text-[#888885] font-mono mt-0.5">
 Personalizza i riquadri di riepilogo rapido visualizzati sotto il logo.
 </p>
 </div>

 <button
 type="button"
 onClick={handleAddSpec}
 className="px-3.5 py-1.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-bold text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shadow-md"
 >
 <Plus className="w-3.5 h-3.5" />
 <span>Aggiungi Specifica</span>
 </button>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 {(formData.frontpageSpecs || DEFAULT_FRONTPAGE_SPECS).map((spec, idx) => (
 <div key={spec.id || idx} className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-2">
 <div className="flex items-center justify-between">
 <span className="text-[10px] font-mono text-[#FF4D00] uppercase font-bold">
 Blocco #{idx + 1}
 </span>
 {(formData.frontpageSpecs || DEFAULT_FRONTPAGE_SPECS).length > 1 && (
 <button
 type="button"
 onClick={() => handleRemoveSpec(idx)}
 className="text-[#888885] hover:text-red-400 transition-colors p-1 cursor-pointer"
 title="Rimuovi blocco"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </button>
 )}
 </div>
 <div>
 <label className="block text-[11px] font-mono text-[#888885] mb-1">
 Etichetta Superiore (es. RECORDING ROOM)
 </label>
 <input
 type="text"
 value={spec.label}
 onChange={(e) => {
 const newSpecs = [...(formData.frontpageSpecs || DEFAULT_FRONTPAGE_SPECS)];
 newSpecs[idx] = { ...newSpecs[idx], label: e.target.value };
 setFormData({ ...formData, frontpageSpecs: newSpecs });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>
 <div>
 <label className="block text-[11px] font-mono text-[#888885] mb-1">
 Titolo / Sottotitolo (es. Vocal & Instruments)
 </label>
 <input
 type="text"
 value={spec.title}
 onChange={(e) => {
 const newSpecs = [...(formData.frontpageSpecs || DEFAULT_FRONTPAGE_SPECS)];
 newSpecs[idx] = { ...newSpecs[idx], title: e.target.value };
 setFormData({ ...formData, frontpageSpecs: newSpecs });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>
 ))}
 </div>
 </div>

 {/* Navigation Cards on Frontpage */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Eye className="w-5 h-5 text-[#FF4D00]" />
 <span>Frontpage: Testi delle 3 Schede di Navigazione Principali</span>
 </h3>

 <div className="space-y-3">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Descrizione Scheda "Chi Siamo"
 </label>
 <textarea
 rows={2}
 value={formData.frontpageNavChiSiamoDesc || ''}
 placeholder="Scopri la filosofia acustica, la registrazione a stretto contatto con feedback diretto e lo spazio di 171 Studio."
 onChange={(e) => setFormData({ ...formData, frontpageNavChiSiamoDesc: e.target.value })}
 className="w-full px-4 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Descrizione Scheda "Prenota Sessione"
 </label>
 <textarea
 rows={2}
 value={formData.frontpageNavPrenotaDesc || ''}
 placeholder="Pianifica la tua sessione in studio: registrazione vocale, missaggio, mastering e produzioni su misura."
 onChange={(e) => setFormData({ ...formData, frontpageNavPrenotaDesc: e.target.value })}
 className="w-full px-4 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Descrizione Scheda "171PluginInnovation"
 </label>
 <textarea
 rows={2}
 value={formData.frontpageNavPluginsDesc || ''}
 placeholder="I nostri plugin DSP progettati per elevare il workflow, la purezza vocale e il calore analogico del mix moderno."
 onChange={(e) => setFormData({ ...formData, frontpageNavPluginsDesc: e.target.value })}
 className="w-full px-4 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>
 </div>
 </div>
 </>
 )}

 {/* Playlists */}
 {(frontpageSectionFilter === 'all' || frontpageSectionFilter === 'works') && (
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Disc className="w-5 h-5 text-[#FF4D00]" />
 <span>Frontpage: Playlist Spotify & YouTube ("I Nostri Lavori")</span>
 </h3>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 ID Playlist Spotify
 </label>
 <input
 type="text"
 value={formData.spotifyPlaylistId}
 onChange={(e) => setFormData({ ...formData, spotifyPlaylistId: e.target.value.trim() })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 ID Playlist YouTube
 </label>
 <input
 type="text"
 value={formData.youtubePlaylistId}
 onChange={(e) => setFormData({ ...formData, youtubePlaylistId: e.target.value.trim() })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>
 </div>
 </div>
 )}

 {(frontpageSectionFilter === 'all' || frontpageSectionFilter === 'layout_photos') && (
 <>
 {/* Foto Sezioni Home (Control Room) */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-6">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.12] pb-4">
 <div>
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Camera className="w-5 h-5 text-[#FF4D00]" />
 <span>Foto Sezioni Home (Control Room)</span>
 </h3>
 <p className="text-xs text-[#888885] mt-1">
 Personalizza le 6 immagini e didascalie editoriali della Home (compressione automatica JPEG max 1400px).
 </p>
 </div>
 <div className="flex flex-wrap items-center gap-2">
 <button
 type="button"
 onClick={handleResetHomeSectionPhotos}
 className="px-3.5 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] hover:border-neutral-500 text-xs font-mono text-[#EDEDEB]/80 flex items-center gap-1.5 transition-colors cursor-pointer"
 >
 <RotateCcw className="w-3.5 h-3.5" />
 <span>Ripristina Default</span>
 </button>
 <button
 type="button"
 onClick={handleSaveHomeSectionPhotos}
 className="px-4 py-2 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-neutral-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
 >
 <Save className="w-3.5 h-3.5" />
 <span>Salva Foto Sezioni</span>
 </button>
 </div>
 </div>

 <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
 {HOME_SECTION_PHOTO_SLOTS.map((slot) => {
 const currentPhotos = formData.homeSectionPhotos || {};
 const urlValue = currentPhotos[slot.urlKey] ?? '';
 const captionValue = currentPhotos[slot.captionKey] ?? '';
 const previewSrc = getAssetUrl(urlValue || slot.defaultUrl);

 return (
 <div
 key={slot.id}
 className="p-4 rounded-sm bg-[#0A0A0A]/90 border border-white/[0.12] space-y-3"
 >
 <div className="flex items-center justify-between gap-2">
 <span className="text-xs font-mono uppercase font-bold text-[#FF4D00]">
 {slot.label}
 </span>
 <label className="px-3 py-1.5 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] border border-white/[0.12] text-[11px] font-mono text-[#EDEDEB] flex items-center gap-1.5 cursor-pointer transition-colors">
 <Upload className="w-3.5 h-3.5 text-[#FF4D00]" />
 <span>Carica Foto</span>
 <input
 type="file"
 accept="image/*"
 className="hidden"
 onChange={(e) => {
 const file = e.target.files?.[0];
 void handleHomePhotoUpload(slot.urlKey, slot.label, file);
 e.target.value = '';
 }}
 />
 </label>
 </div>

 <div className="aspect-video w-full overflow-hidden rounded-sm bg-[#141414] border border-white/[0.12]">
 <img
 src={previewSrc}
 alt={captionValue || slot.defaultCaption}
 className="w-full h-full object-cover"
 loading="lazy"
 />
 </div>

 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">
 URL / Percorso Immagine
 </label>
 <input
 type="text"
 value={urlValue}
 placeholder={slot.defaultUrl}
 onChange={(e) =>
 setFormData((prev) => ({
 ...prev,
 homeSectionPhotos: {
 ...(prev.homeSectionPhotos || {}),
 [slot.urlKey]: e.target.value,
 },
 }))
 }
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>

 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">
 Didascalia (Caption)
 </label>
 <input
 type="text"
 value={captionValue}
 placeholder={slot.defaultCaption}
 onChange={(e) =>
 setFormData((prev) => ({
 ...prev,
 homeSectionPhotos: {
 ...(prev.homeSectionPhotos || {}),
 [slot.captionKey]: e.target.value,
 },
 }))
 }
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>
 );
 })}
 </div>
 </div>

 {/* Modificatore Layout Immagini & Scritte */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-6">
   <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.12] pb-4">
     <div>
       <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
         <Sliders className="w-5 h-5 text-[#FF4D00]" />
         <span>Modificatore Layout Immagini &amp; Scritte</span>
       </h3>
       <p className="text-xs text-[#888885] mt-1">
         Controlla disposizione di foto e testi, proporzioni, contrasto scrim e scala tipografica per ogni sezione della Home.
       </p>
     </div>
     <div className="flex flex-wrap items-center gap-2">
       <button
         type="button"
         onClick={handleResetHomeLayoutConfig}
         className="px-3.5 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] hover:border-neutral-500 text-xs font-mono text-[#EDEDEB]/80 flex items-center gap-1.5 transition-colors cursor-pointer"
       >
         <RotateCcw className="w-3.5 h-3.5" />
         <span>Ripristina Layout</span>
       </button>
       <button
         type="button"
         onClick={handleSaveHomeLayoutConfig}
         className="px-4 py-2 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-neutral-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
       >
         <Save className="w-3.5 h-3.5" />
         <span>Salva Layout</span>
       </button>
     </div>
   </div>

   {/* 3 Quick Global Presets */}
   <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
     <span className="text-[11px] font-mono uppercase tracking-wider text-[#888885]">
       Preset Globali Rapidi:
     </span>
     <div className="flex flex-wrap gap-2">
       <button
         type="button"
         onClick={() => handleApplyHomeLayoutPreset('overlap')}
         className="px-3 py-1.5 rounded-sm bg-[#141414] hover:border-[#FF4D00] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] transition-colors cursor-pointer"
       >
         Collage Sovrapposto
       </button>
       <button
         type="button"
         onClick={() => handleApplyHomeLayoutPreset('split')}
         className="px-3 py-1.5 rounded-sm bg-[#141414] hover:border-[#FF4D00] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] transition-colors cursor-pointer"
       >
         Split Editoriale
       </button>
       <button
         type="button"
         onClick={() => handleApplyHomeLayoutPreset('stacked')}
         className="px-3 py-1.5 rounded-sm bg-[#141414] hover:border-[#FF4D00] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] transition-colors cursor-pointer"
       >
         Impilato Compatto
       </button>
     </div>
   </div>

   {/* Per-section Layout Controls + Wireframe Preview */}
   <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
     {HOME_LAYOUT_SECTIONS.map((sec) => {
       const currentLayout = mergeHomeLayoutConfig(formData.homeLayoutConfig);
       const rule = currentLayout[sec.key];
       return (
         <div
           key={sec.key}
           className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-3"
         >
           <div className="flex items-start justify-between gap-3">
             <div>
               <span className="text-xs font-mono uppercase font-bold text-[#FF4D00] block">
                 {sec.label}
               </span>
               <span className="text-[11px] text-[#888885]">{sec.desc}</span>
             </div>
             <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-sm bg-[#141414] border border-white/[0.12] text-[#EDEDEB]/80 shrink-0">
               {rule.mode}
             </span>
           </div>

           <LayoutWireframePreview rule={rule} />

           <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Disposizione (Mode)
               </label>
               <select
                 value={rule.mode}
                 onChange={(e) =>
                   updateHomeLayoutRule(sec.key, 'mode', e.target.value as HomeSectionLayoutMode)
                 }
                 className="w-full px-2.5 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
               >
                 {HOME_LAYOUT_MODE_OPTIONS.map((opt) => (
                   <option key={opt.value} value={opt.value}>
                     {opt.label}
                   </option>
                 ))}
               </select>
             </div>

             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Proporzioni Foto (Aspect)
               </label>
               <select
                 value={rule.aspect}
                 onChange={(e) =>
                   updateHomeLayoutRule(sec.key, 'aspect', e.target.value as HomeSectionAspect)
                 }
                 className="w-full px-2.5 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
               >
                 {HOME_LAYOUT_ASPECT_OPTIONS.map((opt) => (
                   <option key={opt.value} value={opt.value}>
                     {opt.label}
                   </option>
                 ))}
               </select>
             </div>

             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Contrasto Scrim
               </label>
               <select
                 value={rule.scrim}
                 onChange={(e) =>
                   updateHomeLayoutRule(sec.key, 'scrim', e.target.value as HomeSectionScrim)
                 }
                 className="w-full px-2.5 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
               >
                 {HOME_LAYOUT_SCRIM_OPTIONS.map((opt) => (
                   <option key={opt.value} value={opt.value}>
                     {opt.label}
                   </option>
                 ))}
               </select>
             </div>

             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Scala Testi (Text Scale)
               </label>
               <select
                 value={rule.textScale}
                 onChange={(e) =>
                   updateHomeLayoutRule(sec.key, 'textScale', e.target.value as HomeSectionTextScale)
                 }
                 className="w-full px-2.5 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
               >
                 {HOME_LAYOUT_TEXT_SCALE_OPTIONS.map((opt) => (
                   <option key={opt.value} value={opt.value}>
                     {opt.label}
                   </option>
                 ))}
               </select>
             </div>
           </div>
         </div>
       );
     })}
   </div>
 </div>
 </>
 )}

 {/* Editor Completo Tutte le Scritte della Home */}
 {frontpageSectionFilter !== 'layout_photos' && (() => {
   const ht = mergeHomeTexts(formData.homeTexts);
   return (
     <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-5">
       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.12] pb-4">
         <div>
           <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
             <Edit3 className="w-5 h-5 text-[#FF4D00]" />
             <span>Editor Completo Tutte le Scritte della Home</span>
           </h3>
           <p className="text-xs text-[#888885] mt-1">
             Modifica ogni singolo testo, etichetta, bottone, servizio e credito mostrato nella Home Page.
           </p>
         </div>
         <div className="flex flex-wrap items-center gap-2">
           <button
             type="button"
             onClick={handleResetHomeTexts}
             className="px-3.5 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] hover:border-neutral-500 text-xs font-mono text-[#EDEDEB]/80 flex items-center gap-1.5 transition-colors cursor-pointer"
           >
             <RotateCcw className="w-3.5 h-3.5" />
             <span>Ripristina Scritte Default</span>
           </button>
           <button
             type="button"
             onClick={handleSaveHomeTexts}
             className="px-4 py-2 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-neutral-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
           >
             <Save className="w-3.5 h-3.5" />
             <span>Salva Tutte le Scritte</span>
           </button>
         </div>
       </div>

       {/* Group 1: Landing & Top Bar */}
       {(frontpageSectionFilter === 'all' || frontpageSectionFilter === 'hero') && (
       <div className="rounded-sm bg-[#0A0A0A] border border-white/[0.12] overflow-hidden">
         <button
           type="button"
           onClick={() => toggleHomeTextGroup('landing')}
           className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#141414] transition-colors cursor-pointer"
         >
           <span className="text-xs font-mono uppercase font-bold text-[#FF4D00]">
             Landing &amp; Top Bar
           </span>
           {openHomeTextGroups.landing ? (
             <ChevronUp className="w-4 h-4 text-[#888885]" />
           ) : (
             <ChevronDown className="w-4 h-4 text-[#888885]" />
           )}
         </button>
         {openHomeTextGroups.landing && (
           <div className="p-4 border-t border-white/[0.12] grid grid-cols-1 md:grid-cols-3 gap-3">
             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Top Bar Address
               </label>
               <input
                 type="text"
                 value={ht.topBarAddress}
                 onChange={(e) => updateHomeTextField('topBarAddress', e.target.value)}
                 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
               />
             </div>
             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Landing Bottom Text
               </label>
               <input
                 type="text"
                 value={ht.landingBottomText}
                 onChange={(e) => updateHomeTextField('landingBottomText', e.target.value)}
                 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
               />
             </div>
             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Bottone Ingresso (Enter)
               </label>
               <input
                 type="text"
                 value={ht.enterButtonText}
                 onChange={(e) => updateHomeTextField('enterButtonText', e.target.value)}
                 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
               />
             </div>
           </div>
         )}
       </div>
       )}

       {/* Group 2: 00 Hero */}
       {(frontpageSectionFilter === 'all' || frontpageSectionFilter === 'hero') && (
       <div className="rounded-sm bg-[#0A0A0A] border border-white/[0.12] overflow-hidden">
         <button
           type="button"
           onClick={() => toggleHomeTextGroup('hero')}
           className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#141414] transition-colors cursor-pointer"
         >
           <span className="text-xs font-mono uppercase font-bold text-[#FF4D00]">
             00 Hero · Control Room &amp; Telemetria
           </span>
           {openHomeTextGroups.hero ? (
             <ChevronUp className="w-4 h-4 text-[#888885]" />
           ) : (
             <ChevronDown className="w-4 h-4 text-[#888885]" />
           )}
         </button>
         {openHomeTextGroups.hero && (
           <div className="p-4 border-t border-white/[0.12] space-y-3">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   Eyebrow Hero
                 </label>
                 <input
                   type="text"
                   value={ht.heroEyebrow}
                   onChange={(e) => updateHomeTextField('heroEyebrow', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
                 />
               </div>
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   Headline Principale
                 </label>
                 <input
                   type="text"
                   value={ht.heroHeadline}
                   onChange={(e) => updateHomeTextField('heroHeadline', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-bold"
                 />
               </div>
             </div>
             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Sottotitolo Hero
               </label>
               <textarea
                 rows={2}
                 value={ht.heroSubtitle}
                 onChange={(e) => updateHomeTextField('heroSubtitle', e.target.value)}
                 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
               />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   CTA Primaria
                 </label>
                 <input
                   type="text"
                   value={ht.heroCtaPrimary}
                   onChange={(e) => updateHomeTextField('heroCtaPrimary', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
                 />
               </div>
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   CTA Secondaria
                 </label>
                 <input
                   type="text"
                   value={ht.heroCtaSecondary}
                   onChange={(e) => updateHomeTextField('heroCtaSecondary', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
                 />
               </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-white/[0.12]">
               <div className="space-y-1.5">
                 <label className="block text-[10px] font-mono uppercase text-[#888885]">
                   Telemetria 1 (Label / Valore)
                 </label>
                 <input
                   type="text"
                   value={ht.telemetryLabel1}
                   onChange={(e) => updateHomeTextField('telemetryLabel1', e.target.value)}
                   className="w-full px-2.5 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#888885] focus:border-[#FF4D00] outline-none font-mono"
                 />
                 <input
                   type="text"
                   value={ht.telemetryVal1}
                   onChange={(e) => updateHomeTextField('telemetryVal1', e.target.value)}
                   className="w-full px-2.5 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
                 />
               </div>
               <div className="space-y-1.5">
                 <label className="block text-[10px] font-mono uppercase text-[#888885]">
                   Telemetria 2 (Label / Valore)
                 </label>
                 <input
                   type="text"
                   value={ht.telemetryLabel2}
                   onChange={(e) => updateHomeTextField('telemetryLabel2', e.target.value)}
                   className="w-full px-2.5 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#888885] focus:border-[#FF4D00] outline-none font-mono"
                 />
                 <input
                   type="text"
                   value={ht.telemetryVal2}
                   onChange={(e) => updateHomeTextField('telemetryVal2', e.target.value)}
                   className="w-full px-2.5 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
                 />
               </div>
               <div className="space-y-1.5">
                 <label className="block text-[10px] font-mono uppercase text-[#888885]">
                   Telemetria 3 (Label / Valore)
                 </label>
                 <input
                   type="text"
                   value={ht.telemetryLabel3}
                   onChange={(e) => updateHomeTextField('telemetryLabel3', e.target.value)}
                   className="w-full px-2.5 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#888885] focus:border-[#FF4D00] outline-none font-mono"
                 />
                 <input
                   type="text"
                   value={ht.telemetryVal3}
                   onChange={(e) => updateHomeTextField('telemetryVal3', e.target.value)}
                   className="w-full px-2.5 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
                 />
               </div>
             </div>
           </div>
         )}
       </div>
       )}

       {/* Group 3: 01 Servizi (Titoli + 4 righe) */}
       {(frontpageSectionFilter === 'all' || frontpageSectionFilter === 'services') && (
       <div className="rounded-sm bg-[#0A0A0A] border border-white/[0.12] overflow-hidden">
         <button
           type="button"
           onClick={() => toggleHomeTextGroup('services')}
           className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#141414] transition-colors cursor-pointer"
         >
           <span className="text-xs font-mono uppercase font-bold text-[#FF4D00]">
             01 Servizi (Titoli + 4 righe)
           </span>
           {openHomeTextGroups.services ? (
             <ChevronUp className="w-4 h-4 text-[#888885]" />
           ) : (
             <ChevronDown className="w-4 h-4 text-[#888885]" />
           )}
         </button>
         {openHomeTextGroups.services && (
           <div className="p-4 border-t border-white/[0.12] space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   Eyebrow Servizi
                 </label>
                 <input
                   type="text"
                   value={ht.servicesEyebrow}
                   onChange={(e) => updateHomeTextField('servicesEyebrow', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
                 />
               </div>
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   Titolo Servizi
                 </label>
                 <input
                   type="text"
                   value={ht.servicesTitle}
                   onChange={(e) => updateHomeTextField('servicesTitle', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-bold"
                 />
               </div>
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   Suggerimento Destra
                 </label>
                 <input
                   type="text"
                   value={ht.servicesHint}
                   onChange={(e) => updateHomeTextField('servicesHint', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
                 />
               </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-white/[0.12]">
               {ht.servicesItems.map((srv, idx) => (
                 <div
                   key={`${srv.num}-${idx}`}
                   className="p-3 rounded-sm bg-[#141414] border border-white/[0.12] space-y-2"
                 >
                   <div className="grid grid-cols-4 gap-2">
                     <input
                       type="text"
                       value={srv.num}
                       onChange={(e) => {
                         const next = ht.servicesItems.map((item, i) =>
                           i === idx ? { ...item, num: e.target.value } : item
                         );
                         updateHomeTextField('servicesItems', next);
                       }}
                       placeholder="01"
                       className="col-span-1 px-2.5 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#FF4D00] font-mono focus:border-[#FF4D00] outline-none"
                     />
                     <input
                       type="text"
                       value={srv.title}
                       onChange={(e) => {
                         const next = ht.servicesItems.map((item, i) =>
                           i === idx ? { ...item, title: e.target.value } : item
                         );
                         updateHomeTextField('servicesItems', next);
                       }}
                       placeholder="Titolo Servizio"
                       className="col-span-3 px-2.5 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] font-bold focus:border-[#FF4D00] outline-none"
                     />
                   </div>
                   <input
                     type="text"
                     value={srv.summary}
                     onChange={(e) => {
                       const next = ht.servicesItems.map((item, i) =>
                         i === idx ? { ...item, summary: e.target.value } : item
                       );
                       updateHomeTextField('servicesItems', next);
                     }}
                     placeholder="Descrizione breve"
                     className="w-full px-2.5 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
                   />
                   <input
                     type="text"
                     value={srv.specs}
                     onChange={(e) => {
                       const next = ht.servicesItems.map((item, i) =>
                         i === idx ? { ...item, specs: e.target.value } : item
                       );
                       updateHomeTextField('servicesItems', next);
                     }}
                     placeholder="Specifiche tecniche"
                     className="w-full px-2.5 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[11px] text-[#888885] font-mono focus:border-[#FF4D00] outline-none"
                   />
                 </div>
               ))}
             </div>
           </div>
         )}
       </div>
       )}

       {/* Group 4: 02 Gear */}
       {(frontpageSectionFilter === 'all' || frontpageSectionFilter === 'gear') && (
       <div className="rounded-sm bg-[#0A0A0A] border border-white/[0.12] overflow-hidden">
         <button
           type="button"
           onClick={() => toggleHomeTextGroup('gear')}
           className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#141414] transition-colors cursor-pointer"
         >
           <span className="text-xs font-mono uppercase font-bold text-[#FF4D00]">
             02 Gear · Signal Chain
           </span>
           {openHomeTextGroups.gear ? (
             <ChevronUp className="w-4 h-4 text-[#888885]" />
           ) : (
             <ChevronDown className="w-4 h-4 text-[#888885]" />
           )}
         </button>
         {openHomeTextGroups.gear && (
           <div className="p-4 border-t border-white/[0.12] grid grid-cols-1 md:grid-cols-3 gap-3">
             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Eyebrow Gear
               </label>
               <input
                 type="text"
                 value={ht.gearEyebrow}
                 onChange={(e) => updateHomeTextField('gearEyebrow', e.target.value)}
                 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
               />
             </div>
             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Titolo Gear
               </label>
               <input
                 type="text"
                 value={ht.gearTitle}
                 onChange={(e) => updateHomeTextField('gearTitle', e.target.value)}
                 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-bold"
               />
             </div>
             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Testo Bottone
               </label>
               <input
                 type="text"
                 value={ht.gearButtonText}
                 onChange={(e) => updateHomeTextField('gearButtonText', e.target.value)}
                 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
               />
             </div>
           </div>
         )}
       </div>
       )}

       {/* Group 5: 03 Selected Works (Titoli + 6 tracce) */}
       {(frontpageSectionFilter === 'all' || frontpageSectionFilter === 'works') && (
       <div className="rounded-sm bg-[#0A0A0A] border border-white/[0.12] overflow-hidden">
         <button
           type="button"
           onClick={() => toggleHomeTextGroup('works')}
           className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#141414] transition-colors cursor-pointer"
         >
           <span className="text-xs font-mono uppercase font-bold text-[#FF4D00]">
             03 Selected Works (Titoli + 6 tracce)
           </span>
           {openHomeTextGroups.works ? (
             <ChevronUp className="w-4 h-4 text-[#888885]" />
           ) : (
             <ChevronDown className="w-4 h-4 text-[#888885]" />
           )}
         </button>
         {openHomeTextGroups.works && (
           <div className="p-4 border-t border-white/[0.12] space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   Eyebrow Selected Works
                 </label>
                 <input
                   type="text"
                   value={ht.worksEyebrow}
                   onChange={(e) => updateHomeTextField('worksEyebrow', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
                 />
               </div>
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   Titolo Selected Works
                 </label>
                 <input
                   type="text"
                   value={ht.worksTitle}
                   onChange={(e) => updateHomeTextField('worksTitle', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-bold"
                 />
               </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-white/[0.12]">
               {ht.worksItems.map((wrk, idx) => (
                 <div
                   key={`${wrk.side}-${idx}`}
                   className="p-3 rounded-sm bg-[#141414] border border-white/[0.12] space-y-2"
                 >
                   <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                     <input
                       type="text"
                       value={wrk.side}
                       onChange={(e) => {
                         const next = ht.worksItems.map((item, i) =>
                           i === idx ? { ...item, side: e.target.value } : item
                         );
                         updateHomeTextField('worksItems', next);
                       }}
                       placeholder="A1"
                       className="col-span-1 px-2 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#FF4D00] font-mono focus:border-[#FF4D00] outline-none"
                     />
                     <input
                       type="text"
                       value={wrk.title}
                       onChange={(e) => {
                         const next = ht.worksItems.map((item, i) =>
                           i === idx ? { ...item, title: e.target.value } : item
                         );
                         updateHomeTextField('worksItems', next);
                       }}
                       placeholder="Titolo Brano"
                       className="col-span-3 px-2.5 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] font-bold focus:border-[#FF4D00] outline-none"
                     />
                     <select
                       value={wrk.hrefType || 'spotify'}
                       onChange={(e) => {
                         const next = ht.worksItems.map((item, i) =>
                           i === idx
                             ? {
                                 ...item,
                                 hrefType: e.target.value as 'spotify' | 'youtube' | 'internal',
                               }
                             : item
                         );
                         updateHomeTextField('worksItems', next);
                       }}
                       className="col-span-2 px-2 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[11px] text-[#EDEDEB] font-mono focus:border-[#FF4D00] outline-none"
                     >
                       <option value="spotify">Spotify</option>
                       <option value="youtube">YouTube</option>
                       <option value="internal">Album 171</option>
                     </select>
                   </div>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                     <input
                       type="text"
                       value={wrk.artist}
                       onChange={(e) => {
                         const next = ht.worksItems.map((item, i) =>
                           i === idx ? { ...item, artist: e.target.value } : item
                         );
                         updateHomeTextField('worksItems', next);
                       }}
                       placeholder="Artista"
                       className="w-full px-2.5 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
                     />
                     <input
                       type="text"
                       value={wrk.role}
                       onChange={(e) => {
                         const next = ht.worksItems.map((item, i) =>
                           i === idx ? { ...item, role: e.target.value } : item
                         );
                         updateHomeTextField('worksItems', next);
                       }}
                       placeholder="Ruolo / Credito"
                       className="w-full px-2.5 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[11px] text-[#888885] font-mono focus:border-[#FF4D00] outline-none"
                     />
                   </div>
                 </div>
               ))}
             </div>
           </div>
         )}
       </div>
       )}

       {/* Group 6: 04 Mix */}
       {(frontpageSectionFilter === 'all' || frontpageSectionFilter === 'mix') && (
       <div className="rounded-sm bg-[#0A0A0A] border border-white/[0.12] overflow-hidden">
         <button
           type="button"
           onClick={() => toggleHomeTextGroup('mix')}
           className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#141414] transition-colors cursor-pointer"
         >
           <span className="text-xs font-mono uppercase font-bold text-[#FF4D00]">
             04 Mix · Before / After
           </span>
           {openHomeTextGroups.mix ? (
             <ChevronUp className="w-4 h-4 text-[#888885]" />
           ) : (
             <ChevronDown className="w-4 h-4 text-[#888885]" />
           )}
         </button>
         {openHomeTextGroups.mix && (
           <div className="p-4 border-t border-white/[0.12] grid grid-cols-1 md:grid-cols-2 gap-3">
             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Eyebrow Mix
               </label>
               <input
                 type="text"
                 value={ht.mixEyebrow}
                 onChange={(e) => updateHomeTextField('mixEyebrow', e.target.value)}
                 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
               />
             </div>
             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Titolo Mix
               </label>
               <input
                 type="text"
                 value={ht.mixTitle}
                 onChange={(e) => updateHomeTextField('mixTitle', e.target.value)}
                 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-bold"
               />
             </div>
           </div>
         )}
       </div>
       )}

       {/* Group 7: 05 Prenota */}
       {(frontpageSectionFilter === 'all' || frontpageSectionFilter === 'booking') && (
       <div className="rounded-sm bg-[#0A0A0A] border border-white/[0.12] overflow-hidden">
         <button
           type="button"
           onClick={() => toggleHomeTextGroup('booking')}
           className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#141414] transition-colors cursor-pointer"
         >
           <span className="text-xs font-mono uppercase font-bold text-[#FF4D00]">
             05 Prenota · Lounge &amp; Richiedi Info
           </span>
           {openHomeTextGroups.booking ? (
             <ChevronUp className="w-4 h-4 text-[#888885]" />
           ) : (
             <ChevronDown className="w-4 h-4 text-[#888885]" />
           )}
         </button>
         {openHomeTextGroups.booking && (
           <div className="p-4 border-t border-white/[0.12] space-y-3">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   Eyebrow Prenota
                 </label>
                 <input
                   type="text"
                   value={ht.bookingEyebrow}
                   onChange={(e) => updateHomeTextField('bookingEyebrow', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
                 />
               </div>
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   Titolo Prenota
                 </label>
                 <input
                   type="text"
                   value={ht.bookingTitle}
                   onChange={(e) => updateHomeTextField('bookingTitle', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-bold"
                 />
               </div>
             </div>
             <div>
               <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                 Sottotitolo Prenota
               </label>
               <textarea
                 rows={2}
                 value={ht.bookingSubtitle}
                 onChange={(e) => updateHomeTextField('bookingSubtitle', e.target.value)}
                 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
               />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   Indirizzo Studio
                 </label>
                 <input
                   type="text"
                   value={ht.bookingAddress}
                   onChange={(e) => updateHomeTextField('bookingAddress', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
                 />
               </div>
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   CTA Primaria Prenota
                 </label>
                 <input
                   type="text"
                   value={ht.bookingCtaPrimary}
                   onChange={(e) => updateHomeTextField('bookingCtaPrimary', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
                 />
               </div>
               <div>
                 <label className="block text-[10px] font-mono uppercase text-[#888885] mb-1">
                   Titolo Modulo Info
                 </label>
                 <input
                   type="text"
                   value={ht.bookingFormTitle}
                   onChange={(e) => updateHomeTextField('bookingFormTitle', e.target.value)}
                   className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
                 />
               </div>
             </div>
           </div>
         )}
       </div>
       )}
     </div>
   );
 })()}
 </div>
 )}

 {/* SUBTAB 2: CHI SIAMO */}
 {cmsSubTab === 'chi-siamo' && (
 <div className="space-y-6 animate-in fade-in duration-200">
 
 {/* Live Preview Card for Chi Siamo */}
 <div className="p-5 sm:p-6 rounded-sm bg-[#0A0A0A]/95 border border-[#FF4D00]/30 space-y-4 shadow-xl">
 <div className="flex items-center justify-between border-b border-white/[0.12] pb-3">
 <div className="flex items-center gap-2">
 <Eye className="w-4 h-4 text-[#FF4D00]" />
 <span className="text-xs font-mono uppercase text-[#FF4D00] font-bold tracking-wider">
 Anteprima Live "Chi Siamo"
 </span>
 </div>
 <span className="text-[10px] font-mono text-[#888885]">
 Aggiornamento in tempo reale
 </span>
 </div>

 <div className="p-6 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4 text-center">
 <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#FF4D00]/10 border border-[#FF4D00]/30 text-[#FF4D00] font-mono text-[10px] uppercase tracking-widest font-bold">
 <span>{formData.aboutBadge || 'IDENTITÀ & VISIONE SONORA'}</span>
 </div>
 <h2 className="text-2xl sm:text-3xl font-heading font-black text-[#EDEDEB]">
 {formData.aboutTitle || 'Chi Siamo'}
 </h2>
 <p className="text-xs sm:text-sm font-light text-[#EDEDEB]/80 max-w-2xl mx-auto leading-relaxed">
 {formData.aboutIntro || '171 Studio è il punto di riferimento a Messina per la registrazione vocale...'}
 </p>

 {/* Philosophy callout */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/30 text-left max-w-2xl mx-auto space-y-1.5">
 <span className="text-xs font-heading font-bold text-[#EDEDEB] block">
 {formData.aboutPhilosophyTitle || 'Registrazione nella Stessa Stanza: Il Feedback Diretto'}
 </span>
 <p className="text-[11px] text-[#EDEDEB]/80 font-light leading-relaxed">
 {formData.aboutPhilosophy || "A 171 Studio non troverai la tradizionale cabina vocale con vetro separatore..."}
 </p>
 </div>

 {/* 4 Values Preview */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-left max-w-3xl mx-auto">
 {(formData.aboutValues || DEFAULT_PAGE_VALUES).map((val, idx) => (
 <div key={val.id || idx} className="p-3.5 rounded-sm bg-[#0A0A0A]/95 border border-white/[0.12] space-y-1">
 <span className="text-[9px] font-mono text-[#FF4D00] uppercase tracking-wider block font-bold">{val.tag}</span>
 <span className="text-xs font-heading font-bold text-[#EDEDEB] block">{val.title}</span>
 <p className="text-[11px] text-[#888885] line-clamp-2 leading-relaxed">{val.description}</p>
 </div>
 ))}
 </div>

 {/* Bottom CTA preview */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 max-w-3xl mx-auto">
 <div>
 <span className="text-[10px] font-mono text-[#FF4D00] uppercase font-bold block">
 {formData.aboutCtaTitle || 'VUOI REGISTRARE O PARLARE DEL TUO PROGETTO?'}
 </span>
 <span className="text-xs text-[#EDEDEB]/80">
 {formData.aboutCtaDesc || 'Vieni a trovarci in studio a Messina o prenota subito la tua sessione.'}
 </span>
 </div>
 <span className="px-3 py-1 rounded-sm bg-[#FF4D00] text-black font-bold text-[10px] uppercase font-mono shrink-0">
 Prenota Sessione
 </span>
 </div>
 </div>
 </div>

 {/* Form: Titles & Philosophy */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <User className="w-5 h-5 text-[#FF4D00]" />
 <span>Chi Siamo: Titoli & Filosofia Acustica</span>
 </h3>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Badge Superiore
 </label>
 <input
 type="text"
 value={formData.aboutBadge || ''}
 placeholder="IDENTITÀ & VISIONE SONORA"
 onChange={(e) => setFormData({ ...formData, aboutBadge: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Titolo Pagina
 </label>
 <input
 type="text"
 value={formData.aboutTitle}
 onChange={(e) => setFormData({ ...formData, aboutTitle: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Testo Introduttivo (Manifesto di 171 Studio)
 </label>
 <textarea
 rows={3}
 value={formData.aboutIntro}
 onChange={(e) => setFormData({ ...formData, aboutIntro: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Titolo Sezione Filosofia ("Registrazione nella Stessa Stanza")
 </label>
 <input
 type="text"
 value={formData.aboutPhilosophyTitle}
 onChange={(e) => setFormData({ ...formData, aboutPhilosophyTitle: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Descrizione Filosofia & Feedback Diretto Senza Vocal Booth
 </label>
 <textarea
 rows={4}
 value={formData.aboutPhilosophy}
 onChange={(e) => setFormData({ ...formData, aboutPhilosophy: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>
 </div>

 {/* Core Values / Pilastri Editor */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
 <div>
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Sparkles className="w-5 h-5 text-[#FF4D00]" />
 <span>Chi Siamo: I Valori Fondamentali (Pilastri dello Studio)</span>
 </h3>
 <p className="text-xs text-[#888885] font-mono mt-0.5">
 Definisci i principi cardine su acustica, trasparenza e workflow dello studio.
 </p>
 </div>

 <button
 type="button"
 onClick={handleAddAboutValue}
 className="px-3.5 py-1.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-bold text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shadow-md"
 >
 <Plus className="w-3.5 h-3.5" />
 <span>Aggiungi Pilastro</span>
 </button>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 {(formData.aboutValues || DEFAULT_PAGE_VALUES).map((val, idx) => (
 <div key={val.id || idx} className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-2">
 <div className="flex items-center justify-between">
 <span className="text-[10px] font-mono text-[#FF4D00] uppercase font-bold">
 Pilastro #{idx + 1}
 </span>
 {(formData.aboutValues || DEFAULT_PAGE_VALUES).length > 1 && (
 <button
 type="button"
 onClick={() => handleRemoveAboutValue(idx)}
 className="text-[#888885] hover:text-red-400 transition-colors p-1 cursor-pointer"
 title="Rimuovi pilastro"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </button>
 )}
 </div>
 <div>
 <label className="block text-[11px] font-mono text-[#888885] mb-1">
 Tag Badge (es. NESSUNA BARRIERA)
 </label>
 <input
 type="text"
 value={val.tag}
 onChange={(e) => {
 const newVals = [...(formData.aboutValues || DEFAULT_PAGE_VALUES)];
 newVals[idx] = { ...newVals[idx], tag: e.target.value };
 setFormData({ ...formData, aboutValues: newVals });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>
 <div>
 <label className="block text-[11px] font-mono text-[#888885] mb-1">
 Titolo del Valore
 </label>
 <input
 type="text"
 value={val.title}
 onChange={(e) => {
 const newVals = [...(formData.aboutValues || DEFAULT_PAGE_VALUES)];
 newVals[idx] = { ...newVals[idx], title: e.target.value };
 setFormData({ ...formData, aboutValues: newVals });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 <div>
 <label className="block text-[11px] font-mono text-[#888885] mb-1">
 Descrizione Estesa
 </label>
 <textarea
 rows={3}
 value={val.description}
 onChange={(e) => {
 const newVals = [...(formData.aboutValues || DEFAULT_PAGE_VALUES)];
 newVals[idx] = { ...newVals[idx], description: e.target.value };
 setFormData({ ...formData, aboutValues: newVals });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>
 </div>
 ))}
 </div>
 </div>

 {/* Bottom CTA & Contacts in Chi Siamo */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Mail className="w-5 h-5 text-[#FF4D00]" />
 <span>Chi Siamo: Banner CTA Inferiore & Recapiti</span>
 </h3>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Titolo Banner CTA
 </label>
 <input
 type="text"
 value={formData.aboutCtaTitle || ''}
 placeholder="VUOI REGISTRARE O PARLARE DEL TUO PROGETTO?"
 onChange={(e) => setFormData({ ...formData, aboutCtaTitle: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Descrizione Banner CTA
 </label>
 <input
 type="text"
 value={formData.aboutCtaDesc || ''}
 placeholder="Vieni a trovarci in studio a Messina o prenota subito la tua sessione."
 onChange={(e) => setFormData({ ...formData, aboutCtaDesc: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Email Ufficiale Studio
 </label>
 <input
 type="email"
 value={formData.contactEmail}
 onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Telefono / WhatsApp
 </label>
 <input
 type="text"
 value={formData.contactPhone}
 onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Indirizzo & Città
 </label>
 <input
 type="text"
 value={formData.contactAddress}
 onChange={(e) => setFormData({ ...formData, contactAddress: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>
 </div>
 </div>
 )}

 {/* SUBTAB 3: 171 PLUGIN INNOVATION */}
 {cmsSubTab === 'plugin-innovation' && (
 <div className="space-y-6 animate-in fade-in duration-200">
 
 {/* Live Preview Card for 171PluginInnovation */}
 <div className="p-5 sm:p-6 rounded-sm bg-[#0A0A0A]/95 border border-[#FF4D00]/30 space-y-4 shadow-xl">
 <div className="flex items-center justify-between border-b border-white/[0.12] pb-3">
 <div className="flex items-center gap-2">
 <Eye className="w-4 h-4 text-[#FF4D00]" />
 <span className="text-xs font-mono uppercase text-[#FF4D00] font-bold tracking-wider">
 Anteprima Live "171PluginInnovation"
 </span>
 </div>
 <span className="text-[10px] font-mono text-[#888885]">
 Aggiornamento in tempo reale
 </span>
 </div>

 <div className="p-6 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4 text-center">
 <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#FF4D00]/10 border border-[#FF4D00]/30 text-[#FF4D00] font-mono text-[10px] uppercase tracking-widest font-bold">
 <span>{formData.pluginIntroBadge || 'SOFTWARE DSP & INGEGNERIA AUDIO • 100% FREEWARE'}</span>
 </div>
 <h2 className="text-2xl sm:text-3xl font-heading font-black text-[#EDEDEB]">
 {formData.pluginIntroTitle || '171 Plugin Innovation'}
 </h2>
 <p className="text-xs sm:text-sm font-light text-[#EDEDEB]/80 max-w-2xl mx-auto leading-relaxed">
 {formData.pluginIntroSubtitle || "I nostri plugin audio di nuova generazione: strumenti digitali proprietari gratuiti..."}
 </p>

 {/* Manifesto R&D Box */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/30 text-left max-w-2xl mx-auto space-y-1.5">
 <span className="text-xs font-heading font-bold text-[#EDEDEB] block">
 {formData.pluginAboutSectionTitle || "Cos'è 171 Plugin Innovation"}
 </span>
 <p className="text-[11px] text-[#EDEDEB]/80 font-light leading-relaxed">
 {formData.pluginAboutSectionText1 || "171 Plugin Innovation è la divisione di ricerca e sviluppo software di 171 Studio..."}
 </p>
 <p className="text-[11px] text-[#888885] font-light leading-relaxed pt-1 border-t border-white/[0.12]">
 {formData.pluginAboutSectionText2 || 'Il nostro è un progetto gratuito e rimarrà sempre tale...'}
 </p>
 </div>

 {/* 4 Benefits Preview */}
 <div className="pt-2 text-left max-w-3xl mx-auto space-y-2">
 <span className="text-xs font-mono uppercase text-[#888885] block font-bold text-center">
 {formData.pluginBenefitsTitle || 'Quali Benefici Offrono i Nostri Plugin'}
 </span>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 {(formData.pluginBenefits || DEFAULT_PLUGIN_BENEFITS).map((ben, idx) => (
 <div key={ben.id || idx} className="p-3.5 rounded-sm bg-[#0A0A0A]/95 border border-white/[0.12] space-y-1">
 <span className="text-[9px] font-mono text-[#FF4D00] uppercase tracking-wider block font-bold">{ben.tag}</span>
 <span className="text-xs font-heading font-bold text-[#EDEDEB] block">{ben.title}</span>
 <p className="text-[11px] text-[#888885] line-clamp-2 leading-relaxed">{ben.desc}</p>
 </div>
 ))}
 </div>
 </div>
 </div>
 </div>

 {/* Form: Titles & Intro */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Cpu className="w-5 h-5 text-[#FF4D00]" />
 <span>171PluginInnovation: Titoli & Presentazione</span>
 </h3>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Badge Superiore
 </label>
 <input
 type="text"
 value={formData.pluginIntroBadge || ''}
 placeholder="SOFTWARE DSP & INGEGNERIA AUDIO • 100% FREEWARE"
 onChange={(e) => setFormData({ ...formData, pluginIntroBadge: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Titolo Principale
 </label>
 <input
 type="text"
 value={formData.pluginIntroTitle || ''}
 placeholder="171 Plugin Innovation"
 onChange={(e) => setFormData({ ...formData, pluginIntroTitle: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Sottotitolo / Descrizione Generale
 </label>
 <textarea
 rows={3}
 value={formData.pluginIntroSubtitle || ''}
 placeholder="I nostri plugin audio di nuova generazione: strumenti digitali proprietari gratuiti concepiti e calibrati all'interno di 171 Studio per offrire una qualità da studio professionale direttamente nella tua DAW."
 onChange={(e) => setFormData({ ...formData, pluginIntroSubtitle: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>
 </div>

 {/* Sezione Cos'è 171 Plugin Innovation */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Sparkles className="w-5 h-5 text-[#FF4D00]" />
 <span>Sezione "Cos'è 171 Plugin Innovation" (Manifesto R&D)</span>
 </h3>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Titolo del Riquadro
 </label>
 <input
 type="text"
 value={formData.pluginAboutSectionTitle || ''}
 placeholder="Cos'è 171 Plugin Innovation"
 onChange={(e) => setFormData({ ...formData, pluginAboutSectionTitle: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Paragrafo 1: Origine & Ricerca del Suono Analogico
 </label>
 <textarea
 rows={3}
 value={formData.pluginAboutSectionText1 || ''}
 placeholder="171 Plugin Innovation è la divisione di ricerca e sviluppo software di 171 Studio..."
 onChange={(e) => setFormData({ ...formData, pluginAboutSectionText1: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Paragrafo 2: Filosofia Freeware & Invito al Feedback
 </label>
 <textarea
 rows={3}
 value={formData.pluginAboutSectionText2 || ''}
 placeholder="Il nostro è un progetto gratuito e rimarrà sempre tale..."
 onChange={(e) => setFormData({ ...formData, pluginAboutSectionText2: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>
 </div>

 {/* Benefici Plugin */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
 <div>
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Sliders className="w-5 h-5 text-[#FF4D00]" />
 <span>I Vantaggi Competitivi dei Nostri Plugin</span>
 </h3>
 <p className="text-xs text-[#888885] font-mono mt-0.5">
 Evidenzia le prestazioni DSP a zero latenza e il calore sonoro.
 </p>
 </div>

 <button
 type="button"
 onClick={handleAddPluginBenefit}
 className="px-3.5 py-1.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-bold text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shadow-md"
 >
 <Plus className="w-3.5 h-3.5" />
 <span>Aggiungi Vantaggio</span>
 </button>
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Titolo Sezione Benefici
 </label>
 <input
 type="text"
 value={formData.pluginBenefitsTitle || ''}
 placeholder="Quali Benefici Offrono i Nostri Plugin"
 onChange={(e) => setFormData({ ...formData, pluginBenefitsTitle: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
 {(formData.pluginBenefits || DEFAULT_PLUGIN_BENEFITS).map((ben, idx) => (
 <div key={ben.id || idx} className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-2">
 <div className="flex items-center justify-between">
 <span className="text-[10px] font-mono text-[#FF4D00] uppercase font-bold">
 Vantaggio #{idx + 1}
 </span>
 {(formData.pluginBenefits || DEFAULT_PLUGIN_BENEFITS).length > 1 && (
 <button
 type="button"
 onClick={() => handleRemovePluginBenefit(idx)}
 className="text-[#888885] hover:text-red-400 transition-colors p-1 cursor-pointer"
 title="Rimuovi vantaggio"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </button>
 )}
 </div>
 <div>
 <label className="block text-[11px] font-mono text-[#888885] mb-1">
 Tag Badge (es. ANALOG TONE DSP)
 </label>
 <input
 type="text"
 value={ben.tag}
 onChange={(e) => {
 const newBens = [...(formData.pluginBenefits || DEFAULT_PLUGIN_BENEFITS)];
 newBens[idx] = { ...newBens[idx], tag: e.target.value };
 setFormData({ ...formData, pluginBenefits: newBens });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>
 <div>
 <label className="block text-[11px] font-mono text-[#888885] mb-1">
 Titolo Vantaggio
 </label>
 <input
 type="text"
 value={ben.title}
 onChange={(e) => {
 const newBens = [...(formData.pluginBenefits || DEFAULT_PLUGIN_BENEFITS)];
 newBens[idx] = { ...newBens[idx], title: e.target.value };
 setFormData({ ...formData, pluginBenefits: newBens });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 <div>
 <label className="block text-[11px] font-mono text-[#888885] mb-1">
 Descrizione Tecnica
 </label>
 <textarea
 rows={3}
 value={ben.desc}
 onChange={(e) => {
 const newBens = [...(formData.pluginBenefits || DEFAULT_PLUGIN_BENEFITS)];
 newBens[idx] = { ...newBens[idx], desc: e.target.value };
 setFormData({ ...formData, pluginBenefits: newBens });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>
 </div>
 ))}
 </div>
 </div>
 </div>
 )}

 {/* SUBTAB 4: PRENOTA SESSIONE */}
 {cmsSubTab === 'prenota-sessione' && (
 <div className="space-y-6 animate-in fade-in duration-200">
 
 {/* Live Preview Card for Prenota Sessione */}
 <div className="p-5 sm:p-6 rounded-sm bg-[#0A0A0A]/95 border border-[#FF4D00]/30 space-y-4 shadow-xl">
 <div className="flex items-center justify-between border-b border-white/[0.12] pb-3">
 <div className="flex items-center gap-2">
 <Eye className="w-4 h-4 text-[#FF4D00]" />
 <span className="text-xs font-mono uppercase text-[#FF4D00] font-bold tracking-wider">
 Anteprima Live "Prenota Sessione"
 </span>
 </div>
 <span className="text-[10px] font-mono text-[#888885]">
 Aggiornamento in tempo reale
 </span>
 </div>

 <div className="p-6 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4 text-center">
 <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#FF4D00]/10 border border-[#FF4D00]/30 text-[#FF4D00] font-mono text-[10px] uppercase tracking-widest font-bold">
 <span>{formData.bookingBadge || 'BOOKING ONLINE IN TEMPO REALE'}</span>
 </div>
 <h2 className="text-2xl sm:text-3xl font-heading font-black text-[#EDEDEB]">
 {formData.bookingTitle || 'Prenota la tua Sessione'}
 </h2>
 <p className="text-xs sm:text-sm font-light text-[#EDEDEB]/80 max-w-xl mx-auto leading-relaxed">
 {formData.bookingSubtitle || 'Seleziona la durata con la barra oraria, scegli la tua fascia preferita (pomeriggio o sera)...'}
 </p>

 {/* Notes Placeholder Preview */}
 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-left max-w-xl mx-auto space-y-1">
 <span className="text-[10px] font-mono text-[#888885] uppercase font-bold block">Campo Note Artista:</span>
 <span className="text-xs text-[#888885] italic block">
 "{formData.bookingNotesPlaceholder || 'Descrivi il genere musicale, se porti una base tua, link provini/demo o esigenze particolari...'}"
 </span>
 </div>

 {/* Payment notice preview */}
 <div className="p-3.5 rounded-sm bg-[#FF4D00]/10 border border-[#FF4D00]/30 text-left max-w-xl mx-auto flex items-center gap-2.5">
 <DollarSign className="w-4 h-4 text-[#FF4D00] shrink-0" />
 <span className="text-xs text-[#FF4D00]">
 {formData.bookingPaymentNotice || "Paga prima di arrivare in studio con PayPal oppure salda direttamente in studio al termine della sessione."}
 </span>
 </div>
 </div>
 </div>

 {/* Form: Prenota Sessione Fields */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Calendar className="w-5 h-5 text-[#FF4D00]" />
 <span>Prenota Sessione: Titoli & Istruzioni per gli Artisti</span>
 </h3>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Badge Superiore
 </label>
 <input
 type="text"
 value={formData.bookingBadge || ''}
 placeholder="BOOKING ONLINE IN TEMPO REALE"
 onChange={(e) => setFormData({ ...formData, bookingBadge: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Titolo Pagina
 </label>
 <input
 type="text"
 value={formData.bookingTitle || ''}
 placeholder="Prenota la tua Sessione"
 onChange={(e) => setFormData({ ...formData, bookingTitle: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Sottotitolo / Istruzioni di Prenotazione
 </label>
 <textarea
 rows={2}
 value={formData.bookingSubtitle || ''}
 placeholder="Seleziona la durata con la barra oraria, scegli la tua fascia preferita (pomeriggio o sera) e prenota il tuo slot ideale tra le 15:00 e le 20:00."
 onChange={(e) => setFormData({ ...formData, bookingSubtitle: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Placeholder Campo "Note Aggiuntive"
 </label>
 <input
 type="text"
 value={formData.bookingNotesPlaceholder || ''}
 placeholder="Descrivi il genere musicale, se porti una base tua, link provini/demo o esigenze particolari..."
 onChange={(e) => setFormData({ ...formData, bookingNotesPlaceholder: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Avviso Condizioni Pagamento & PayPal
 </label>
 <input
 type="text"
 value={formData.bookingPaymentNotice || ''}
 placeholder="Paga prima di arrivare in studio con PayPal oppure salda direttamente in studio al termine della sessione."
 onChange={(e) => setFormData({ ...formData, bookingPaymentNotice: e.target.value })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>
 </div>
 )}

 {/* SUBTAB 5: ALBUM "THE GOD CYPHER" & AUDIO PLAYER */}
 {cmsSubTab === 'album' && (
 <div className="space-y-6 animate-in fade-in duration-200">
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <div className="flex items-center justify-between">
 <div>
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Disc className="w-5 h-5 text-[#FF4D00]" />
 <span>Album Ufficiale: "The God Cypher" (In Riproduzione Continua)</span>
 </h3>
 <p className="text-xs text-[#888885] font-mono mt-1">
 Sostituisce il vecchio ronzio del VU Meter con la riproduzione continua dell'album a ripetizione.
 </p>
 </div>
 <span className="px-3 py-1 rounded-sm bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40 text-xs font-mono font-bold">
 RIPRODUZIONE A RIPETIZIONE ATTIVA
 </span>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Titolo Album
 </label>
 <input
 type="text"
 value={formData.albumPlayer?.albumTitle || 'The God Cypher'}
 onChange={(e) =>
 setFormData({
 ...formData,
 albumPlayer: {
 ...(formData.albumPlayer || DEFAULT_ALBUM_CONFIG),
 albumTitle: e.target.value,
 },
 })
 }
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Artista / Collettivo
 </label>
 <input
 type="text"
 value={formData.albumPlayer?.albumArtist || '171 Studio'}
 onChange={(e) =>
 setFormData({
 ...formData,
 albumPlayer: {
 ...(formData.albumPlayer || DEFAULT_ALBUM_CONFIG),
 albumArtist: e.target.value,
 },
 })
 }
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Sottotitolo / Note Album
 </label>
 <input
 type="text"
 value={formData.albumPlayer?.albumSubtitle || ''}
 placeholder="Album Ufficiale 171 Studio — In Riproduzione Continua a Ripetizione"
 onChange={(e) =>
 setFormData({
 ...formData,
 albumPlayer: {
 ...(formData.albumPlayer || DEFAULT_ALBUM_CONFIG),
 albumSubtitle: e.target.value,
 },
 })
 }
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 {/* Tracklist Manager for The God Cypher */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <div className="flex items-center justify-between">
 <div>
 <h3 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Music className="w-5 h-5 text-[#FF4D00]" />
 <span>Tracklist di "The God Cypher" ({(formData.albumPlayer?.tracks || []).length} Tracce)</span>
 </h3>
 <p className="text-xs text-[#888885] font-mono mt-0.5">
 Puoi personalizzare i titoli delle tracce e inserire link audio diretti (.mp3/.wav/stream) se disponibili.
 </p>
 </div>

 <button
 type="button"
 onClick={() => {
 const curTracks = formData.albumPlayer?.tracks || DEFAULT_ALBUM_TRACKS;
 const newTrack: AlbumTrack = {
 id: `tgc-${Date.now()}`,
 title: `Nuova Traccia ${curTracks.length + 1}`,
 artist: formData.albumPlayer?.albumArtist || '171 Studio',
 duration: '3:00',
 bpm: 92,
 };
 setFormData({
 ...formData,
 albumPlayer: {
 ...(formData.albumPlayer || DEFAULT_ALBUM_CONFIG),
 tracks: [...curTracks, newTrack],
 },
 });
 }}
 className="px-3.5 py-1.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-bold text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md"
 >
 <Plus className="w-3.5 h-3.5" />
 <span>Aggiungi Traccia</span>
 </button>
 </div>

 <div className="space-y-3 pt-2">
 {(formData.albumPlayer?.tracks || DEFAULT_ALBUM_TRACKS).map((trk: AlbumTrack, idx: number) => (
 <div
 key={trk.id || idx}
 className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-2.5"
 >
 <div className="flex items-center justify-between">
 <span className="text-xs font-mono text-[#FF4D00] font-bold">
 Traccia #{idx + 1}
 </span>
 <button
 type="button"
 onClick={() => {
 const curTracks = formData.albumPlayer?.tracks || DEFAULT_ALBUM_TRACKS;
 if (curTracks.length <= 1) return;
 const filtered = curTracks.filter((_: AlbumTrack, i: number) => i !== idx);
 setFormData({
 ...formData,
 albumPlayer: {
 ...(formData.albumPlayer || DEFAULT_ALBUM_CONFIG),
 tracks: filtered,
 },
 });
 }}
 className="text-[#888885] hover:text-red-400 p-1 transition-colors cursor-pointer"
 title="Rimuovi traccia"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </button>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
 <div className="sm:col-span-2">
 <label className="block text-[10px] font-mono text-[#888885] mb-1">
 Titolo Traccia
 </label>
 <input
 type="text"
 value={trk.title}
 onChange={(e) => {
 const curTracks = [...(formData.albumPlayer?.tracks || DEFAULT_ALBUM_TRACKS)];
 curTracks[idx] = { ...curTracks[idx], title: e.target.value };
 setFormData({
 ...formData,
 albumPlayer: {
 ...(formData.albumPlayer || DEFAULT_ALBUM_CONFIG),
 tracks: curTracks,
 },
 });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-[10px] font-mono text-[#888885] mb-1">
 Artista
 </label>
 <input
 type="text"
 value={trk.artist}
 onChange={(e) => {
 const curTracks = [...(formData.albumPlayer?.tracks || DEFAULT_ALBUM_TRACKS)];
 curTracks[idx] = { ...curTracks[idx], artist: e.target.value };
 setFormData({
 ...formData,
 albumPlayer: {
 ...(formData.albumPlayer || DEFAULT_ALBUM_CONFIG),
 tracks: curTracks,
 },
 });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-[10px] font-mono text-[#888885] mb-1">
 Durata (es. 3:18)
 </label>
 <input
 type="text"
 value={trk.duration}
 onChange={(e) => {
 const curTracks = [...(formData.albumPlayer?.tracks || DEFAULT_ALBUM_TRACKS)];
 curTracks[idx] = { ...curTracks[idx], duration: e.target.value };
 setFormData({
 ...formData,
 albumPlayer: {
 ...(formData.albumPlayer || DEFAULT_ALBUM_CONFIG),
 tracks: curTracks,
 },
 });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>
 </div>

 <div>
 <label className="block text-[10px] font-mono text-[#888885] mb-1">
 Link File Audio / Stream MP3 (Opzionale, altrimenti usa il generatore audio cypher nativo)
 </label>
 <input
 type="url"
 placeholder="https://... o lascia vuoto per motore cypher autentico"
 value={trk.audioUrl || ''}
 onChange={(e) => {
 const curTracks = [...(formData.albumPlayer?.tracks || DEFAULT_ALBUM_TRACKS)];
 curTracks[idx] = { ...curTracks[idx], audioUrl: e.target.value.trim() || undefined };
 setFormData({
 ...formData,
 albumPlayer: {
 ...(formData.albumPlayer || DEFAULT_ALBUM_CONFIG),
 tracks: curTracks,
 },
 });
 }}
 className="w-full px-3 py-1.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>
 </div>
 ))}
 </div>
 </div>
 </div>
 )}

 {/* Persistent Global Save Button at bottom of CMS */}
 <div className="flex items-center justify-between p-4 rounded-sm bg-[#141414] border border-[#FF4D00]/40 sticky bottom-4 z-20 shadow-2xl">
 <span className="text-xs font-mono text-[#EDEDEB]/80">
 Modifiche in corso su <strong className="text-[#FF4D00] uppercase">{cmsSubTab}</strong>. Clicca per sincronizzare:
 </span>
 <button
 type="submit"
 className="px-8 py-3 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-xl flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
 >
 <Save className="w-4 h-4" />
 <span>Salva e Pubblica Tutti i Contenuti su Firestore</span>
 </button>
 </div>
 </form>
 )}

 {/* TAB 2: TARIFFE & PAYPAL BUILDER */}
 {activeTab === 'pricing' && (
 <form onSubmit={handleSaveCMS} className="space-y-6">
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-6">
 <div className="flex items-start justify-between">
 <div>
 <h3 className="text-xl font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <CreditCard className="w-5 h-5 text-[#FF4D00]" />
 <span>Configurazione Pagamenti PayPal & Saldo Anticipato</span>
 </h3>
 <p className="text-xs text-[#888885] font-mono mt-1">
 Gli utenti possono saldare la sessione prima di arrivare in studio con PayPal.
 </p>
 </div>

 <div className="px-3 py-1 rounded-sm bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-mono font-bold">
 PAYPAL ATTIVO
 </div>
 </div>

 <div className="p-5 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/30 space-y-4">
 <div>
 <label className="block text-xs font-mono uppercase text-[#FF4D00] font-bold mb-1.5">
 Account PayPal Beneficiario (per ricezione pagamenti delle sessioni)
 </label>
 <div className="flex flex-col sm:flex-row gap-3">
 <input
 type="email"
 required
 value={formData.paypalEmail}
 onChange={(e) => setFormData({ ...formData, paypalEmail: e.target.value.trim() })}
 className="flex-1 px-4 py-2.5 rounded-sm bg-[#141414] border border-white/[0.12] text-sm text-[#EDEDEB] font-mono focus:border-[#FF4D00] outline-none"
 placeholder="171studiomessina@gmail.com"
 />
 <a
 href={getPayPalPaymentUrl(50, '171-TEST', formData.paypalEmail || STUDIO_PAYPAL_EMAIL)}
 target="_blank"
 rel="noopener noreferrer"
 className="px-4 py-2.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-xs font-mono text-[#EDEDEB] hover:text-[#EDEDEB] flex items-center justify-center gap-2 transition-all border border-white/[0.12]"
 >
 <ExternalLink className="w-3.5 h-3.5" />
 <span>Testa Link Checkout (50€)</span>
 </a>
 </div>
 <span className="text-[11px] text-[#888885] font-mono mt-1 block">
 Le richieste di pagamento generate nelle email e nella pagina di conferma punteranno automaticamente a questo account.
 </span>
 </div>
 </div>

 <div className="space-y-4">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.12] pb-3">
 <div>
 <h4 className="text-base font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <DollarSign className="w-4 h-4 text-[#FF4D00]" />
 <span>Listino Completo Prezzi & Tariffe di Tutti i Prodotti (8 Prodotti / Pacchetti)</span>
 </h4>
 <p className="text-xs font-mono text-[#888885] mt-0.5">
 Modifica il prezzo di qualsiasi servizio o pacchetto: i calcoli del preventivo, la barra oraria e il listino pubblico si aggiorneranno all'istante.
 </p>
 </div>

 <button
 type="button"
 onClick={() => {
 const resetPrices = {
 hourlyRecordingPrice: 20,
 optionalMicFee: 0,
 mixMasterPrice: 60,
 soloMasterPrice: 30,
 soloMixOnlinePrice: 45,
 branoCompletoNonEsclusivoPrice: 150,
 branoCompletoEsclusivoPrice: 250,
 produzioneNonEsclusivaPrice: 50,
 produzioneEsclusivaPrice: 250,
 beatProductionPrice: 250,
 };
 setFormData({ ...formData, ...resetPrices });
 updateSiteContent(resetPrices);
 setDeskActionNotice('Prezzi di tutti i prodotti ripristinati ai valori standard di 171 Studio!');
 setTimeout(() => setDeskActionNotice(null), 4000);
 }}
 className="px-3.5 py-2 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 hover:text-[#EDEDEB] text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
 >
 <RotateCcw className="w-3.5 h-3.5" />
 <span>Ripristina Prezzi Default</span>
 </button>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
 {/* 1. Sessione di Registrazione (Tariffa Oraria) */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/30 flex flex-col justify-between">
 <div>
 <div className="flex items-center justify-between gap-2 mb-1">
 <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#FF4D00]/15 text-[#FF4D00] border border-[#FF4D00]/30 font-bold">
 1. RECORDING
 </span>
 <span className="text-[10px] font-mono text-[#888885]">Oraria</span>
 </div>
 <label className="block text-xs font-heading font-bold text-[#EDEDEB] mt-1.5">
 Sessione di Registrazione (Tariffa Oraria Studio)
 </label>
 <span className="text-[11px] text-[#888885] font-light mt-1 block">
 Registrazione vocale o strumentale (vale anche come tariffa oraria per ore extra).
 </span>
 </div>
 <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/[0.12]">
 <input
 type="number"
 min={1}
 value={formData.hourlyRecordingPrice ?? 25}
 onChange={(e) => setFormData({ ...formData, hourlyRecordingPrice: Number(e.target.value) })}
 className="w-24 px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] focus:border-[#FF4D00] text-lg font-bold text-[#FF4D00] text-center outline-none font-mono"
 />
 <span className="text-xs font-mono text-[#EDEDEB]/80">€ / ora</span>
 </div>
 </div>

 {/* 2. Mix & Master in Studio */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00]/30 transition-colors flex flex-col justify-between">
 <div>
 <div className="flex items-center justify-between gap-2 mb-1">
 <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">
 2. MIX & MASTER
 </span>
 <span className="text-[10px] font-mono text-[#888885]">Base + Ore</span>
 </div>
 <label className="block text-xs font-heading font-bold text-[#EDEDEB] mt-1.5">
 Mix & Master in Studio (Quota Base)
 </label>
 <span className="text-[11px] text-[#888885] font-light mt-1 block">
 Quota base Mix & Master a cui si sommano le ore di studio ({formData.hourlyRecordingPrice ?? 25}€/h).
 </span>
 </div>
 <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/[0.12]">
 <input
 type="number"
 min={1}
 value={formData.mixMasterPrice ?? 50}
 onChange={(e) => setFormData({ ...formData, mixMasterPrice: Number(e.target.value) })}
 className="w-24 px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] focus:border-[#FF4D00] text-lg font-bold text-[#EDEDEB] text-center outline-none font-mono"
 />
 <span className="text-xs font-mono text-[#FF4D00]">€ + {formData.hourlyRecordingPrice ?? 25}€/h</span>
 </div>
 </div>

 {/* 3. Solo Master */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00]/30 transition-colors flex flex-col justify-between">
 <div>
 <div className="flex items-center justify-between gap-2 mb-1">
 <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">
 3. MASTERING
 </span>
 <span className="text-[10px] font-mono text-[#888885]">Fisso</span>
 </div>
 <label className="block text-xs font-heading font-bold text-[#EDEDEB] mt-1.5">
 Solo Master Traccia
 </label>
 <span className="text-[11px] text-[#888885] font-light mt-1 block">
 Finalizzazione professionale, bilanciamento dinamico e loudness streaming/radio.
 </span>
 </div>
 <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/[0.12]">
 <input
 type="number"
 min={1}
 value={formData.soloMasterPrice ?? 40}
 onChange={(e) => setFormData({ ...formData, soloMasterPrice: Number(e.target.value) })}
 className="w-24 px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] focus:border-[#FF4D00] text-lg font-bold text-[#EDEDEB] text-center outline-none font-mono"
 />
 <span className="text-xs font-mono text-[#FF4D00]">€ a brano</span>
 </div>
 </div>

 {/* 4. Solo Mix Online */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00]/30 transition-colors flex flex-col justify-between">
 <div>
 <div className="flex items-center justify-between gap-2 mb-1">
 <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">
 4. MIX ONLINE
 </span>
 <span className="text-[10px] font-mono text-[#888885]">Fisso</span>
 </div>
 <label className="block text-xs font-heading font-bold text-[#EDEDEB] mt-1.5">
 Solo Mix Online
 </label>
 <span className="text-[11px] text-[#888885] font-light mt-1 block">
 Missaggio completo con stems inviati online e revisioni concordate a distanza.
 </span>
 </div>
 <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/[0.12]">
 <input
 type="number"
 min={1}
 value={formData.soloMixOnlinePrice ?? 60}
 onChange={(e) => setFormData({ ...formData, soloMixOnlinePrice: Number(e.target.value) })}
 className="w-24 px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] focus:border-[#FF4D00] text-lg font-bold text-[#EDEDEB] text-center outline-none font-mono"
 />
 <span className="text-xs font-mono text-[#FF4D00]">€ a brano</span>
 </div>
 </div>

 {/* 5. Brano Completo (Base Non Esclusiva) */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00]/30 transition-colors flex flex-col justify-between">
 <div>
 <div className="flex items-center justify-between gap-2 mb-1">
 <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 font-bold">
 5. PACCHETTO BRANO
 </span>
 <span className="text-[10px] font-mono text-[#888885]">3h REC incl.</span>
 </div>
 <label className="block text-xs font-heading font-bold text-[#EDEDEB] mt-1.5">
 Brano Completo (Base Non Esclusiva)
 </label>
 <span className="text-[11px] text-[#888885] font-light mt-1 block">
 Base non esclusiva, 3 ore di registrazione in studio, Mix & Master inclusi.
 </span>
 </div>
 <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/[0.12]">
 <input
 type="number"
 min={1}
 value={formData.branoCompletoNonEsclusivoPrice ?? 150}
 onChange={(e) => setFormData({ ...formData, branoCompletoNonEsclusivoPrice: Number(e.target.value) })}
 className="w-24 px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] focus:border-[#FF4D00] text-lg font-bold text-[#EDEDEB] text-center outline-none font-mono"
 />
 <span className="text-xs font-mono text-[#FF4D00]">€ (3h REC incl.)</span>
 </div>
 </div>

 {/* 6. Brano Completo (Base Esclusiva) */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00]/30 transition-colors flex flex-col justify-between">
 <div>
 <div className="flex items-center justify-between gap-2 mb-1">
 <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 font-bold">
 6. PACCHETTO VIP
 </span>
 <span className="text-[10px] font-mono text-[#888885]">3h REC incl.</span>
 </div>
 <label className="block text-xs font-heading font-bold text-[#EDEDEB] mt-1.5">
 Brano Completo (Base Esclusiva Totale)
 </label>
 <span className="text-[11px] text-[#888885] font-light mt-1 block">
 Base in esclusiva totale al 100%, 3 ore di REC, Mix & Master definitivi.
 </span>
 </div>
 <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/[0.12]">
 <input
 type="number"
 min={1}
 value={formData.branoCompletoEsclusivoPrice ?? 200}
 onChange={(e) => setFormData({ ...formData, branoCompletoEsclusivoPrice: Number(e.target.value) })}
 className="w-24 px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] focus:border-[#FF4D00] text-lg font-bold text-[#EDEDEB] text-center outline-none font-mono"
 />
 <span className="text-xs font-mono text-[#FF4D00]">€ (3h REC incl.)</span>
 </div>
 </div>

 {/* 7. Produzione Beat / Base (Diritti senza Esclusiva) */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00]/30 transition-colors flex flex-col justify-between">
 <div>
 <div className="flex items-center justify-between gap-2 mb-1">
 <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#FF4D00]/15 text-[#FF4D00] border border-[#FF4D00]/30 font-bold">
 7. PRODUZIONE BEAT
 </span>
 <span className="text-[10px] font-mono text-[#888885]">No Esclusiva</span>
 </div>
 <label className="block text-xs font-heading font-bold text-[#EDEDEB] mt-1.5">
 Produzione Beat / Base (Senza Esclusiva)
 </label>
 <span className="text-[11px] text-[#888885] font-light mt-1 block">
 Creazione e licenza di produzione musicale con diritti di pubblicazione non esclusivi.
 </span>
 </div>
 <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/[0.12]">
 <input
 type="number"
 min={1}
 value={formData.produzioneNonEsclusivaPrice ?? 50}
 onChange={(e) => setFormData({ ...formData, produzioneNonEsclusivaPrice: Number(e.target.value) })}
 className="w-24 px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] focus:border-[#FF4D00] text-lg font-bold text-[#EDEDEB] text-center outline-none font-mono"
 />
 <span className="text-xs font-mono text-[#FF4D00]">€ / beat</span>
 </div>
 </div>

 {/* 8. Produzione Beat / Base (Esclusiva Totale) */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00]/30 transition-colors flex flex-col justify-between">
 <div>
 <div className="flex items-center justify-between gap-2 mb-1">
 <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#FF4D00]/15 text-[#FF4D00] border border-[#FF4D00]/30 font-bold">
 8. BEAT ESCLUSIVO
 </span>
 <span className="text-[10px] font-mono text-[#888885]">Esclusiva 100%</span>
 </div>
 <label className="block text-xs font-heading font-bold text-[#EDEDEB] mt-1.5">
 Produzione Beat / Base (Esclusiva Totale)
 </label>
 <span className="text-[11px] text-[#888885] font-light mt-1 block">
 Produzione su misura creata ad hoc con cessione dei diritti in esclusiva assoluta.
 </span>
 </div>
 <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/[0.12]">
 <input
 type="number"
 min={1}
 value={formData.produzioneEsclusivaPrice ?? formData.beatProductionPrice ?? 150}
 onChange={(e) => {
 const val = Number(e.target.value);
 setFormData({
 ...formData,
 produzioneEsclusivaPrice: val,
 beatProductionPrice: val,
 });
 }}
 className="w-24 px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] focus:border-[#FF4D00] text-lg font-bold text-[#EDEDEB] text-center outline-none font-mono"
 />
 <span className="text-xs font-mono text-[#FF4D00]">€ / esclusiva</span>
 </div>
 </div>

 {/* 9. Supplemento Microfoni Scelti (Boutique su Richiesta) */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] hover:border-[#FF4D00]/30 transition-colors flex flex-col justify-between">
 <div>
 <div className="flex items-center justify-between gap-2 mb-1">
 <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#FF4D00]/15 text-[#FF4D00] border border-[#FF4D00]/30 font-bold">
 9. MICROFONI BOUTIQUE
 </span>
 <span className="text-[10px] font-mono text-[#888885]">Fisso / Sessione</span>
 </div>
 <label className="block text-xs font-heading font-bold text-[#EDEDEB] mt-1.5">
 Supplemento Microfoni Scelti su Richiesta
 </label>
 <span className="text-[11px] text-[#888885] font-light mt-1 block">
 RØDE NT1-A standard è sempre a 0€. Costo fisso a sessione per Warm Audio WA-47jr, Lewitt 440, Shure SM7B.
 </span>
 </div>
 <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/[0.12]">
 <input
 type="number"
 min={0}
 value={formData.optionalMicFee ?? 10}
 onChange={(e) => setFormData({ ...formData, optionalMicFee: Number(e.target.value) })}
 className="w-24 px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] focus:border-[#FF4D00] text-lg font-bold text-[#EDEDEB] text-center outline-none font-mono"
 />
 <span className="text-xs font-mono text-[#FF4D00]">€ fisso a sessione</span>
 </div>
 </div>
 </div>
 </div>

 <div className="flex items-center justify-end gap-4 pt-4 border-t border-white/[0.12]">
 <button
 type="submit"
 className="px-8 py-3.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-xl flex items-center gap-2 cursor-pointer"
 >
 <Save className="w-4 h-4" />
 <span>Salva Prezzi di Tutti i Prodotti & PayPal</span>
 </button>
 </div>
 </div>
 </form>
 )}

 {/* TAB: VOUCHER, CODICI SCONTO & SCONTO 5% REGISTRAZIONE */}
 {activeTab === 'vouchers' && (
 <div className="space-y-6">
 {/* 5% Automatic Registration Discount Card */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-[#FF4D00]/40 space-y-5 shadow-xl">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.12] pb-4">
 <div className="flex items-start gap-3">
 <div className="w-11 h-11 rounded-sm bg-[#FF4D00]/20 border border-[#FF4D00]/40 flex items-center justify-center text-[#FF4D00] shrink-0">
 <Gift className="w-5 h-5" />
 </div>
 <div>
 <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF4D00] font-bold block">
 PROMOZIONE AUTOMATICA NUOVI REGISTRATI
 </span>
 <h3 className="text-xl font-heading font-bold text-[#EDEDEB]">
 Sconto Benvenuto alla Registrazione ({siteContent.registrationDiscountPercent ?? 5}%)
 </h3>
 <p className="text-xs text-[#888885] font-mono mt-0.5">
 Ogni cliente che si registra sul sito riceve automaticamente nel proprio account il codice sconto applicabile in fase di prenotazione.
 </p>
 </div>
 </div>

 <button
 type="button"
 onClick={() => {
 const nextState = siteContent.registrationDiscountEnabled === false ? true : false;
 updateSiteContent({ registrationDiscountEnabled: nextState });
 setDeskActionNotice(
 nextState
 ? 'Sconto automatico alla registrazione ATTIVATO!'
 : 'Sconto automatico alla registrazione DISATTIVATO.'
 );
 setTimeout(() => setDeskActionNotice(null), 4000);
 }}
 className={`px-4 py-2.5 rounded-sm font-mono text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
 siteContent.registrationDiscountEnabled !== false
 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
 : 'bg-[#1C1C1C] text-[#888885] border border-white/[0.12] hover:text-[#EDEDEB]'
 }`}
 >
 {siteContent.registrationDiscountEnabled !== false ? '● ATTIVO (CLICCA PER DISATTIVARE)' : '○ DISATTIVATO (CLICCA PER ATTIVARE)'}
 </button>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Codice Sconto Registrazione
 </label>
 <input
 type="text"
 value={formData.registrationDiscountCode || siteContent.registrationDiscountCode || 'BENVENUTO5'}
 onChange={(e) => setFormData({ ...formData, registrationDiscountCode: e.target.value.toUpperCase().trim() })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm font-mono font-bold text-[#FF4D00] uppercase focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1.5">
 Percentuale Sconto (%)
 </label>
 <div className="flex items-center gap-2">
 <input
 type="number"
 min={1}
 max={90}
 value={formData.registrationDiscountPercent ?? siteContent.registrationDiscountPercent ?? 5}
 onChange={(e) => setFormData({ ...formData, registrationDiscountPercent: Number(e.target.value) })}
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm font-mono font-bold text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 <span className="text-[#FF4D00] font-mono font-bold">%</span>
 </div>
 </div>

 <button
 type="button"
 onClick={() => {
 const newCode = (formData.registrationDiscountCode || 'BENVENUTO5').toUpperCase().trim();
 const newPct = Number(formData.registrationDiscountPercent) || 5;
 const updatedVouchers = (siteContent.vouchers || []).map((v) =>
 v.isRegistrationVoucher || v.isRegistrationWelcome || v.id === 'vch-welcome-5'
 ? {
 ...v,
 code: newCode,
 discountValue: newPct,
 title: `Sconto Benvenuto Registrazione (-${newPct}%)`,
 description: `Sconto Benvenuto ${newPct}% automatico alla registrazione su tutte le sessioni e prodotti`,
 }
 : v
 );
 updateSiteContent({
 registrationDiscountCode: newCode,
 registrationDiscountPercent: newPct,
 vouchers: updatedVouchers,
 });
 setDeskActionNotice(`Impostazioni Sconto Registrazione (${newCode} -${newPct}%) aggiornate!`);
 setTimeout(() => setDeskActionNotice(null), 4000);
 }}
 className="px-5 py-2.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-mono text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
 >
 <Save className="w-4 h-4" />
 <span>Salva Sconto Registrazione</span>
 </button>
 </div>
 </div>

 {/* Product Vouchers & Custom Discount Codes */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-6">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
 <div>
 <h3 className="text-xl font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Tag className="w-5 h-5 text-[#FF4D00]" />
 <span>Gestione Voucher & Codici Sconto sui Prodotti</span>
 </h3>
 <p className="text-xs text-[#888885] font-mono mt-1">
 Crea voucher personalizzati (in % o in €) validi su tutti i servizi o su prodotti specifici (es. Mix & Master, Beat Esclusivo, Registrazione).
 </p>
 </div>

 <button
 type="button"
 onClick={() => setShowAddVoucher(!showAddVoucher)}
 className="px-4 py-2.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-mono text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer self-start sm:self-auto"
 >
 <Plus className="w-4 h-4" />
 <span>+ Crea Nuovo Voucher Sconto</span>
 </button>
 </div>

 {showAddVoucher && (
 <form onSubmit={handleCreateVoucher} className="p-6 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/40 space-y-4">
 <span className="text-xs font-mono uppercase text-[#FF4D00] font-bold block">
 Nuovo Codice Sconto / Voucher Promozionale
 </span>

 <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Codice Voucher *
 </label>
 <input
 type="text"
 required
 placeholder="Es. ESTATE15, BEAT20"
 value={newVoucherCode}
 onChange={(e) => setNewVoucherCode(e.target.value.toUpperCase())}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-sm font-mono font-bold text-[#FF4D00] uppercase outline-none focus:border-[#FF4D00]"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Nome / Titolo Promo *
 </label>
 <input
 type="text"
 required
 placeholder="Es. Promo Mix & Master"
 value={newVoucherTitle}
 onChange={(e) => setNewVoucherTitle(e.target.value)}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-sm text-[#EDEDEB] outline-none focus:border-[#FF4D00]"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Tipo di Sconto
 </label>
 <select
 value={newVoucherType}
 onChange={(e) => setNewVoucherType(e.target.value as 'percentage' | 'fixed')}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] outline-none focus:border-[#FF4D00]"
 >
 <option value="percentage">Percentuale (%)</option>
 <option value="fixed">Importo Fisso (€)</option>
 </select>
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Valore Sconto ({newVoucherType === 'percentage' ? '%' : '€'}) *
 </label>
 <input
 type="number"
 min={1}
 required
 value={newVoucherValue}
 onChange={(e) => setNewVoucherValue(Number(e.target.value))}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-sm font-mono font-bold text-emerald-400 outline-none focus:border-[#FF4D00]"
 />
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Descrizione per il Cliente
 </label>
 <input
 type="text"
 placeholder="Es. Sconto valido sulle sessioni di Mix & Master"
 value={newVoucherDesc}
 onChange={(e) => setNewVoucherDesc(e.target.value)}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] outline-none focus:border-[#FF4D00]"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Spesa Minima Ordine (€ - Opzionale)
 </label>
 <input
 type="number"
 min={0}
 value={newVoucherMinOrder}
 onChange={(e) => setNewVoucherMinOrder(Number(e.target.value))}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] outline-none focus:border-[#FF4D00]"
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-2">
 Prodotti / Servizi su cui è Applicabile lo Sconto:
 </label>
 <div className="flex flex-wrap gap-2">
 <button
 type="button"
 onClick={() => setNewVoucherApplicableProducts(['all'])}
 className={`px-3 py-1.5 rounded-sm text-xs font-mono border transition-all cursor-pointer ${
 newVoucherApplicableProducts.includes('all')
 ? 'bg-[#FF4D00] text-black font-bold border-[#FF4D00]'
 : 'bg-[#141414] text-[#EDEDEB]/80 border-white/[0.12] hover:border-white/[0.12]'
 }`}
 >
 ✓ Tutti i Prodotti & Servizi
 </button>

 {SERVICE_OPTIONS.map((srv) => {
 const isSelected = newVoucherApplicableProducts.includes(srv.id);
 return (
 <button
 key={srv.id}
 type="button"
 onClick={() => {
 const withoutAll = newVoucherApplicableProducts.filter((p) => p !== 'all');
 if (withoutAll.includes(srv.id)) {
 const next = withoutAll.filter((p) => p !== srv.id);
 setNewVoucherApplicableProducts(next.length > 0 ? next : ['all']);
 } else {
 setNewVoucherApplicableProducts([...withoutAll, srv.id]);
 }
 }}
 className={`px-3 py-1.5 rounded-sm text-xs font-mono border transition-all cursor-pointer ${
 isSelected
 ? 'bg-[#FF4D00] text-black font-bold border-[#FF4D00]'
 : 'bg-[#141414] text-[#EDEDEB]/80 border-white/[0.12] hover:border-white/[0.12]'
 }`}
 >
 {srv.title}
 </button>
 );
 })}
 </div>
 </div>

 {/* Destinatario Account & Opzione Monouso (Sconti Personalizzati) */}
 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] space-y-3">
 <span className="text-[11px] font-mono uppercase tracking-wider text-[#FF4D00] font-bold block flex items-center gap-1.5">
 <User className="w-3.5 h-3.5" />
 <span>Destinatario Sconto Personalizzato & Limiti Account</span>
 </span>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Assegna a un Account Specifico
 </label>
 <select
 value={newVoucherRecipientType === 'all' ? 'all' : (registeredUsers.some(u => u.email.toLowerCase() === newVoucherAssignedEmail.toLowerCase()) ? newVoucherAssignedEmail : 'custom')}
 onChange={(e) => {
 const val = e.target.value;
 if (val === 'all') {
 setNewVoucherRecipientType('all');
 setNewVoucherAssignedEmail('');
 } else if (val === 'custom') {
 setNewVoucherRecipientType('specific');
 setNewVoucherAssignedEmail('');
 } else {
 setNewVoucherRecipientType('specific');
 setNewVoucherAssignedEmail(val);
 }
 }}
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] outline-none focus:border-[#FF4D00]"
 >
 <option value="all">🌐 Tutti gli Account (Voucher Pubblico)</option>
 {registeredUsers.length > 0 && (
 <optgroup label="Clienti Registrati">
 {registeredUsers.map((u) => (
 <option key={u.email} value={u.email}>
 👤 {u.name} ({u.email})
 </option>
 ))}
 </optgroup>
 )}
 <option value="custom">✏️ Inserisci un'altra email a mano...</option>
 </select>
 </div>

 {newVoucherRecipientType === 'specific' && (
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Email Account Cliente Riservatario *
 </label>
 <input
 type="email"
 required
 placeholder="cliente@esempio.com"
 value={newVoucherAssignedEmail}
 onChange={(e) => setNewVoucherAssignedEmail(e.target.value.toLowerCase().trim())}
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/50 text-xs font-mono text-[#FF4D00] outline-none focus:border-[#FF4D00]"
 />
 </div>
 )}
 </div>

 <div className="pt-2 border-t border-white/[0.12] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
 <label className="flex items-center gap-2 cursor-pointer select-none">
 <input
 type="checkbox"
 checked={newVoucherSingleUse}
 onChange={(e) => setNewVoucherSingleUse(e.target.checked)}
 className="w-4 h-4 rounded-sm text-[#FF4D00] focus:ring-[#FF4D00] bg-[#0A0A0A] border-white/[0.12]"
 />
 <span className="text-xs font-mono text-[#EDEDEB]/80">
 <strong>Monouso per account:</strong> utilizzabile 1 sola volta da ciascun account cliente
 </span>
 </label>

 {newVoucherRecipientType === 'specific' && newVoucherAssignedEmail && (
 <span className="text-[10px] font-mono text-[#FF4D00] bg-[#FF4D00]/20 px-2.5 py-0.5 rounded-sm border border-[#FF4D00]/40 font-bold">
 🔒 Non trasferibile: vincolato a {newVoucherAssignedEmail}
 </span>
 )}
 </div>
 </div>

 <div className="flex items-center justify-end gap-3 pt-2">
 <button
 type="button"
 onClick={() => setShowAddVoucher(false)}
 className="px-4 py-2 rounded-sm bg-[#1C1C1C] text-[#EDEDEB]/80 text-xs font-mono cursor-pointer"
 >
 Annulla
 </button>
 <button
 type="submit"
 className="px-5 py-2 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-mono text-xs font-extrabold uppercase cursor-pointer"
 >
 Salva & Attiva Voucher
 </button>
 </div>
 </form>
 )}

 {/* Existing Vouchers Grid */}
 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
 {(siteContent.vouchers || []).map((v) => {
 const products =
 Array.isArray(v.applicableProducts) && v.applicableProducts.length > 0
 ? v.applicableProducts
 : v.targetProduct
 ? [v.targetProduct]
 : ['all'];
 const isPercentage = v.discountType === 'percentage' || v.discountType === 'percent';
 const isWelcomeVoucher = Boolean(v.isRegistrationVoucher || v.isRegistrationWelcome);
 const isPersonalized = Boolean(v.assignedToEmail);

 return (
 <div
 key={v.id}
 className={`p-5 rounded-sm border flex flex-col justify-between gap-4 transition-all ${
 v.active
 ? isPersonalized
 ? 'bg-[#0A0A0A]/95 border-[#FF4D00]/40 shadow-lg '
 : 'bg-[#0A0A0A]/95 border-[#FF4D00]/40'
 : 'bg-[#0A0A0A]/40 border-white/[0.12] opacity-60'
 }`}
 >
 <div>
 <div className="flex items-center justify-between gap-2 mb-2">
 <div className="flex items-center gap-1.5">
 <span className="px-3 py-1 rounded-sm bg-[#FF4D00]/20 border border-[#FF4D00]/40 text-[#FF4D00] font-mono text-sm font-black tracking-wider">
 {v.code}
 </span>
 {isWelcomeVoucher && (
 <span className="px-2 py-0.5 rounded-md bg-[#FF4D00]/15 border border-[#FF4D00]/30 text-[#FF4D00] text-[9px] font-mono uppercase font-bold">
 ★ Benvenuto
 </span>
 )}
 </div>
 <span className="text-lg font-heading font-black text-emerald-400">
 {isPercentage ? `-${v.discountValue}%` : `-${v.discountValue} €`}
 </span>
 </div>

 <h4 className="text-sm font-heading font-bold text-[#EDEDEB] mb-1">
 {v.title || (isWelcomeVoucher ? `Sconto Benvenuto (-${v.discountValue}%)` : `Voucher ${v.code}`)}
 </h4>
 <p className="text-xs text-[#888885] font-light mb-3">
 {v.description}
 </p>

 <div className="text-[11px] font-mono text-[#888885] space-y-2">
 {/* Target Account Badge */}
 <div className="pt-1">
 {isPersonalized ? (
 <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#FF4D00]/15 border border-[#FF4D00]/30 text-[#FF4D00] text-[10px]">
 <User className="w-3 h-3 text-[#FF4D00]" />
 <span>Riservato: <strong>{v.assignedToEmail}</strong></span>
 <span className="text-[9px] text-[#FF4D00] font-bold">(Non trasferibile)</span>
 </div>
 ) : (
 <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#141414] border border-white/[0.12] text-[#888885] text-[10px]">
 <Globe className="w-3 h-3 text-[#888885]" />
 <span>Valido per tutti i clienti</span>
 </div>
 )}
 </div>

 <div>
 Prodotti:{' '}
 <span className="text-[#EDEDEB]">
 {products.includes('all')
 ? 'Tutti i Servizi & Prodotti'
 : products
 .map((pid) => SERVICE_OPTIONS.find((s) => s.id === pid)?.title || pid)
 .join(', ')}
 </span>
 </div>

 <div className="flex items-center justify-between text-[10px]">
 <span>
 Regola:{' '}
 <strong className={v.singleUsePerAccount ? 'text-[#FF4D00]' : 'text-[#EDEDEB]/80'}>
 {v.singleUsePerAccount ? 'Monouso per account (1 volta)' : 'Utilizzi multipli'}
 </strong>
 </span>
 {v.minOrderAmount ? (
 <span>Min: <strong className="text-[#FF4D00]">{v.minOrderAmount} €</strong></span>
 ) : null}
 </div>

 <div className="pt-1 border-t border-white/[0.12]">
 <div className="flex items-center justify-between text-[11px]">
 <span>Utilizzi registrati:</span>
 <span className="text-emerald-400 font-bold">{v.usageCount || 0}</span>
 </div>
 {v.usedByEmails && v.usedByEmails.length > 0 && (
 <div className="mt-1 p-2 rounded-sm bg-[#141414] border border-white/[0.12] text-[10px] text-[#888885]">
 <span className="text-[#888885] block mb-0.5 font-bold uppercase text-[9px]">Riscattato da ({v.usedByEmails.length}):</span>
 <span className="text-emerald-300 break-all">{v.usedByEmails.join(', ')}</span>
 </div>
 )}
 </div>
 </div>
 </div>

 <div className="flex items-center justify-between pt-3 border-t border-white/[0.12]">
 <button
 type="button"
 onClick={() => updateVoucher(v.id, { active: !v.active })}
 className={`px-3 py-1.5 rounded-sm text-[11px] font-mono font-bold uppercase cursor-pointer ${
 v.active
 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
 : 'bg-[#1C1C1C] text-[#888885]'
 }`}
 >
 {v.active ? '✓ Attivo' : 'Disattivato'}
 </button>

 {!isWelcomeVoucher && (
 <button
 type="button"
 onClick={() => deleteVoucher(v.id)}
 className="p-2 rounded-sm bg-[#141414] hover:bg-red-950/60 text-red-400 transition-colors cursor-pointer"
 title="Elimina Voucher"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 )}
 </div>
 </div>
 );
 })}
 </div>
 </div>
 </div>
 )}

 {/* TAB: GESTIONE ORARI & IMPEGNI CALENDARIO */}
 {activeTab === 'calendar' && (
 <MasterCalendarControl />
 )}

 {/* TAB 3: DESK PRENOTAZIONI OPERATIVO (SOLO NUOVE IN ATTESA) */}
 {activeTab === 'desk' && (
 <div className="space-y-6">
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <div className="flex items-center gap-2">
 <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D00] animate-pulse" />
 <h3 className="text-xl font-heading font-bold text-[#EDEDEB]">
 Desk Prenotazioni Operativo (Nuove Richieste)
 </h3>
 </div>
 <p className="text-xs text-[#888885] font-mono mt-1">
 Le sessioni appena prenotate arrivano qui. Una volta <strong className="text-emerald-400">confermate</strong> o <strong className="text-red-400">annullate</strong>, vengono rimosse dal desk e spostate automaticamente nello <strong>Storico & Archivio</strong> assieme all'invio email e alla sincronizzazione con Google Calendar.
 </p>
 </div>

 <div className="flex flex-wrap items-center gap-2">
 <button
 type="button"
 onClick={() => setShowAddDirectSession(true)}
 className="px-4 py-2 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-extrabold text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
 >
 <Plus className="w-4 h-4" />
 <span>+ Nuova Sessione Fuori Sito</span>
 </button>

 <button
 type="button"
 onClick={() => setActiveTab('history')}
 className="px-4 py-2 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] border border-white/[0.12] text-xs font-mono text-[#EDEDEB]/80 hover:text-[#EDEDEB] flex items-center gap-2 transition-all cursor-pointer"
 >
 <Archive className="w-4 h-4 text-[#FF4D00]" />
 <span>Vai allo Storico ({historicalBookings.length})</span>
 </button>
 </div>
 </div>

 {pendingBookings.length === 0 ? (
 <div className="p-12 text-center rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <div className="w-14 h-14 rounded-sm bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
 <Check className="w-7 h-7" />
 </div>
 <div>
 <h4 className="text-base font-heading font-bold text-[#EDEDEB]">
 Desk Operativo Pulito
 </h4>
 <p className="text-xs text-[#888885] font-mono max-w-md mx-auto mt-1">
 Non ci sono prenotazioni in attesa di decisione. Tutte le sessioni precedentemente confermate o annullate sono archiviate nello Storico Completo.
 </p>
 </div>
 <button
 type="button"
 onClick={() => setActiveTab('history')}
 className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#FF4D00] text-black font-bold font-mono text-xs uppercase tracking-wider hover:bg-[#E52521] transition-all cursor-pointer"
 >
 <Archive className="w-4 h-4" />
 <span>Consulta Storico Sessioni ({historicalBookings.length})</span>
 </button>
 </div>
 ) : (
 <div className="space-y-4">
 {pendingBookings.map((b) => {
 const paypalCheckoutUrl = b.paypalPaymentUrl || getPayPalPaymentUrl(b.estimatedPrice, b.orderCode || b.id, siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL);
 const orderCodeDisplay = b.orderCode || `#${b.id.slice(-6).toUpperCase()}`;

 return (
 <div 
 key={b.id}
 className="p-6 rounded-sm bg-[#141414] border border-[#FF4D00]/50 hover:border-[#FF4D00] shadow-xl transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative overflow-hidden"
 >
 <div className="absolute top-0 left-0 w-1.5 h-full bg-[#FF4D00]" />

 <div className="space-y-2.5 flex-1 pl-2">
 <div className="flex flex-wrap items-center gap-2.5">
 <span className="font-heading font-bold text-lg text-[#EDEDEB]">
 {b.userName}
 </span>
 
 <span className="px-2.5 py-0.5 rounded-md bg-[#0A0A0A] text-[#FF4D00] font-mono text-xs border border-[#FF4D00]/40 font-bold">
 {orderCodeDisplay}
 </span>

 <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-sm bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40 font-semibold animate-pulse">
 In Attesa di Revisione
 </span>

 <span className="text-[10px] font-mono text-[#888885]">
 Ricevuta il: {new Date(b.createdAt).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}
 </span>
 </div>

 <div className="text-xs text-[#EDEDEB]/80 font-mono space-y-1.5 bg-[#0A0A0A]/70 p-3.5 rounded-sm border border-white/[0.12]">
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
 <p><span className="text-[#888885]">Servizio:</span> <strong className="text-[#FF4D00]">{b.serviceTitle}</strong></p>
 {b.selectedMic && (
 <p><span className="text-[#888885]">Microfono:</span> <span className="text-[#FF4D00] font-semibold">{b.selectedMic}</span> {b.selectedMicFee ? `(+${b.selectedMicFee}€ fisso)` : '(Standard 0€)'}</p>
 )}
 <p><span className="text-[#888885]">Data & Orario:</span> <span className="text-[#EDEDEB] font-semibold">{b.date} alle {b.time}</span> ({b.hours} ore)</p>
 <p><span className="text-[#888885]">Email:</span> <span className="text-[#EDEDEB]">{b.userEmail}</span></p>
 <p><span className="text-[#888885]">Telefono:</span> <span className="text-[#EDEDEB]">{b.userPhone || 'Non specificato'}</span></p>
 </div>

 <div className="pt-2 border-t border-white/[0.12] flex flex-wrap items-center justify-between gap-3">
 <div className="flex items-center gap-2">
 <span className="text-[#888885]">Prezzo Preventivo (€):</span>
 <input
 type="number"
 min="1"
 step="1"
 value={quotePriceDrafts[b.id] ?? (b.estimatedPrice > 0 ? String(b.estimatedPrice) : '')}
 onChange={(e) =>
 setQuotePriceDrafts((prev) => ({ ...prev, [b.id]: e.target.value }))
 }
 placeholder="Es. 60"
 className="w-24 px-2.5 py-1 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/40 focus:border-[#FF4D00] text-emerald-400 font-bold text-sm font-mono outline-none"
 />
 {b.estimatedPrice > 0 && (
 <span className="text-[11px] text-emerald-400 font-mono">
 (Inviato: {b.estimatedPrice}€)
 </span>
 )}
 </div>
 <span className="text-[11px] text-[#FF4D00] font-mono">
 Destinatario PayPal: {siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL}
 </span>
 </div>

 {b.notes && (
 <p className="pt-1 text-[#EDEDEB]/80 italic border-t border-white/[0.12] mt-1">
 Note progetto: "{b.notes}"
 </p>
 )}
 </div>
 </div>

 {/* Desk Immediate Actions: Conferma (moves to Storico) or Annulla (moves to Storico) */}
 <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 w-full lg:w-auto shrink-0">
 <div className="flex items-center gap-2 w-full sm:w-auto">
 <button
 type="button"
 onClick={() => handleConfirmFromDesk(b)}
 className="flex-1 sm:flex-initial px-4 py-2.5 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/25 cursor-pointer"
 title="Conferma la prenotazione, invia l'email con codice ordine e link PayPal, sincronizza su Google Calendar e sposta nello Storico"
 >
 <CheckCircle2 className="w-4 h-4" />
 <span>Invia Preventivo al Cliente</span>
 </button>

 <button
 type="button"
 onClick={() => handleCancelFromDesk(b)}
 className="px-3.5 py-2.5 rounded-sm bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-[#EDEDEB] border border-red-500/40 text-xs font-mono uppercase transition-all cursor-pointer"
 title="Rifiuta o annulla la prenotazione e spostala nello Storico"
 >
 Annulla
 </button>
 </div>

 {/* Quick copy PayPal & View full Dossier */}
 <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
 <button
 type="button"
 onClick={() => copyToClipboard(paypalCheckoutUrl, b.id)}
 className="px-3 py-1.5 rounded-sm bg-[#0A0A0A] hover:bg-[#1C1C1C] text-[#FF4D00] border border-white/[0.12] text-xs font-mono flex items-center gap-1.5 transition-all"
 title="Copia link pagamento PayPal"
 >
 {copiedOrderId === b.id ? (
 <>
 <Check className="w-3.5 h-3.5 text-emerald-400" />
 <span className="text-emerald-400">Copiato!</span>
 </>
 ) : (
 <>
 <Copy className="w-3.5 h-3.5" />
 <span>PayPal ({b.estimatedPrice}€)</span>
 </>
 )}
 </button>

 <button
 type="button"
 onClick={() => {
 setSelectedBookingForDrive(b);
 setDriveFormRecipientEmail(b.userEmail);
 setDriveFormRecipientName(b.userName);
 setDriveFormOrderCode(b.orderCode);
 setDriveFormFileName(b.driveDeliveryTitle || `${b.serviceTitle} - Master WAV 24bit.zip`);
 setDriveFormUrl(b.driveDeliveryUrl || '');
 setDriveFormNotes(b.driveDeliveryNotes || `Master finale sessione #${b.orderCode} (Igor Rozanov - 171 Studio)`);
 setActiveTab('deliveries');
 setShowAddDriveDelivery(true);
 }}
 className="px-3 py-1.5 rounded-sm bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-[#EDEDEB] border border-blue-500/40 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
 title="Invia file tramite link Google Drive con notifica di conferma download"
 >
 <FolderOpen className="w-3.5 h-3.5 text-blue-400" />
 <span>{b.driveDeliveryUrl ? 'Drive Collegato' : '+ Invia Drive'}</span>
 </button>

 <button
 type="button"
 onClick={() => setSelectedBookingDossier(b)}
 className="px-3 py-1.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 hover:text-[#EDEDEB] text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
 title="Apri scheda dettagliata cliente"
 >
 <Eye className="w-3.5 h-3.5" />
 <span>Dossier</span>
 </button>
 </div>

 {/* 1-Click Fast Actions for Email & Calendar */}
 <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto justify-end pt-1">
 <button
 type="button"
 onClick={() => openGmailWebCompose(b.id, 'receipt')}
 className="px-2.5 py-1 rounded-sm bg-[#0A0A0A] hover:bg-[#1C1C1C] text-blue-300 border border-white/[0.12] text-[11px] font-mono flex items-center gap-1 transition-all cursor-pointer"
 title="Apri email di ricezione/preventivo già compilata su Gmail Web"
 >
 <Mail className="w-3 h-3 text-blue-400" />
 <span>Gmail Ricevuta</span>
 </button>

 <button
 type="button"
 onClick={() => openGoogleCalendarWeb(b.id)}
 className="px-2.5 py-1 rounded-sm bg-[#0A0A0A] hover:bg-[#1C1C1C] text-[#FF4D00] border border-white/[0.12] text-[11px] font-mono flex items-center gap-1 transition-all cursor-pointer"
 title="Aggiungi a Google Calendar (1 Click)"
 >
 <Calendar className="w-3 h-3 text-[#FF4D00]" />
 <span>Google Cal</span>
 </button>

 <button
 type="button"
 onClick={() => downloadBookingCalendarIcs(b.id)}
 className="px-2.5 py-1 rounded-sm bg-[#0A0A0A] hover:bg-[#1C1C1C] text-[#EDEDEB]/80 border border-white/[0.12] text-[11px] font-mono flex items-center gap-1 transition-all cursor-pointer"
 title="Scarica .ICS per Apple Calendar o Outlook"
 >
 <Download className="w-3 h-3 text-[#888885]" />
 <span>.ICS</span>
 </button>
 </div>
 </div>
 </div>
 );
 })}
 </div>
 )}
 </div>
 )}

 {/* TAB: CONSEGNA FILE CLIENTI VIA GOOGLE DRIVE */}
 {activeTab === 'deliveries' && (
 <div className="space-y-6 animate-in fade-in duration-200">
 
 {/* Top Header Card */}
 <div className="p-6 sm:p-7 rounded-sm bg-[#141414] border border-emerald-500/40 shadow-xl space-y-4">
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div className="space-y-1.5">
 <div className="flex items-center gap-2 flex-wrap">
 <span className="text-[10px] font-mono tracking-widest px-2.5 py-0.5 rounded-sm bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold uppercase flex items-center gap-1.5">
 <FolderOpen className="w-3.5 h-3.5 text-emerald-400" />
 <span>CONSEGNA CLOUD MASTER • ESCLUSIVAMENTE GOOGLE DRIVE LINK</span>
 </span>
 <span className="text-[10px] font-mono text-[#888885]">
 Nessun limite di storage sul server
 </span>
 </div>
 <h3 className="text-xl sm:text-2xl font-heading font-black text-[#EDEDEB]">
 Gestione Consegne Audio & File Progetti
 </h3>
 <p className="text-xs text-[#EDEDEB]/80 font-mono max-w-3xl leading-relaxed">
 Divisione chiara tra i <strong className="text-[#FF4D00]">file inviati dai clienti</strong> (stems, basi WAV) e i <strong className="text-emerald-400">progetti presi in carico da consegnare</strong>. Le consegne ai clienti avvengono <strong className="text-[#EDEDEB] underline">esclusivamente tramite Google Drive link</strong>.
 </p>
 </div>

 <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-end sm:self-auto">
 <button
 type="button"
 onClick={() => {
 setShowAddDriveDelivery(!showAddDriveDelivery);
 if (!showAddDriveDelivery && !driveFormUrl) {
 setDriveFormFileType('mix_master');
 }
 }}
 className="px-4 py-2.5 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-black font-heading font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
 >
 <Plus className="w-4 h-4" />
 <span>{showAddDriveDelivery ? 'Chiudi Modulo' : '+ Nuova Consegna Google Drive'}</span>
 </button>

 <button
 type="button"
 onClick={() => {
 openDownloadReceiptModal({
 title: 'Test Consegna 171 Studio',
 driveUrl: 'https://drive.google.com/drive/folders/171_STUDIO_DEMO_DRIVE_FOLDER',
 fileName: '171Studio_Master_Test_24bit_WAV.zip',
 orderCode: '171-ORD-558291',
 downloadedAt: new Date().toISOString(),
 downloadedBy: 'master',
 userEmail: MASTER_EMAIL,
 message: 'Simulazione notifica di conferma download completata!',
 });
 }}
 className="px-3.5 py-2.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 hover:text-[#EDEDEB] text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer border border-white/[0.12]"
 title="Testa la comparsa della notifica di conferma download"
 >
 <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
 <span>Test Notifica Download</span>
 </button>
 </div>
 </div>

 {/* MANDATORY DRIVE LINK NOTICE BANNER */}
 <div className="p-3.5 rounded-sm bg-emerald-950/40 border border-emerald-500/30 flex items-start sm:items-center gap-3 text-xs font-mono text-emerald-200">
 <FolderOpen className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
 <div className="space-y-0.5">
 <span className="font-bold uppercase text-[#EDEDEB] block">
 REGOLA DI CONSEGNA: SOLO ED ESCLUSIVAMENTE LINK GOOGLE DRIVE
 </span>
 <span className="text-[#EDEDEB]/80 text-[11px] block">
 A 171 Studio la consegna dei Master finali (WAV 24-bit 96kHz) e degli Stems avviene unicamente incollando il link pubblico/condiviso della cartella Google Drive. In questo modo i file non occupano spazio sul database e l'artista scarica direttamente a banda piena. Quando il cliente apre il link, viene registrata automaticamente la ricevuta di download.
 </span>
 </div>
 </div>
 </div>

 {/* Quick Stats Summary */}
 {(() => {
 const clientSentFiles = clientFiles.filter(f => f.uploadedBy === 'cliente');
 const inChargeBookings = bookings.filter(b => b.status === 'in_attesa' || b.status === 'confermata');
 const awaitingDeliveryBookings = inChargeBookings.filter(b => !b.driveDeliveryUrl);
 const driveDeliveries = clientFiles.filter(f => f.isDriveDelivery || f.driveUrl);

 return (
 <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
 <div 
 onClick={() => setDeliverySubTab('progetti_aperti')}
 className={`p-4 rounded-sm border transition-all cursor-pointer ${
 deliverySubTab === 'progetti_aperti'
 ? 'bg-[#141414] border-emerald-500/60 shadow-lg shadow-emerald-500/10'
 : 'bg-[#141414] border-white/[0.12] hover:border-white/[0.12]'
 }`}
 >
 <span className="text-[11px] font-mono text-[#888885] uppercase block">Progetti Presi in Carico</span>
 <span className="text-2xl font-heading font-black text-[#EDEDEB] mt-1 block">
 {inChargeBookings.length}
 </span>
 <span className="text-[10px] text-[#FF4D00] font-mono">
 {awaitingDeliveryBookings.length} in attesa di invio link Drive
 </span>
 </div>

 <div 
 onClick={() => setDeliverySubTab('file_ricevuti')}
 className={`p-4 rounded-sm border transition-all cursor-pointer ${
 deliverySubTab === 'file_ricevuti'
 ? 'bg-[#141414] border-[#FF4D00]/60 shadow-lg '
 : 'bg-[#141414] border-white/[0.12] hover:border-white/[0.12]'
 }`}
 >
 <span className="text-[11px] font-mono text-[#888885] uppercase block">File Inviati dai Clienti</span>
 <span className="text-2xl font-heading font-black text-[#FF4D00] mt-1 block">
 {clientSentFiles.length}
 </span>
 <span className="text-[10px] text-[#888885] font-mono">Stems, WAV e basi per sessioni</span>
 </div>

 <div 
 onClick={() => setDeliverySubTab('tutte_consegne')}
 className={`p-4 rounded-sm border transition-all cursor-pointer ${
 deliverySubTab === 'tutte_consegne'
 ? 'bg-[#141414] border-blue-500/60 shadow-lg shadow-blue-500/10'
 : 'bg-[#141414] border-white/[0.12] hover:border-white/[0.12]'
 }`}
 >
 <span className="text-[11px] font-mono text-[#888885] uppercase block">Consegne Drive Inviate</span>
 <span className="text-2xl font-heading font-black text-blue-400 mt-1 block">
 {driveDeliveries.length}
 </span>
 <span className="text-[10px] text-[#888885] font-mono">Link Google Drive condivisi</span>
 </div>

 <div className="p-4 rounded-sm bg-[#141414] border border-emerald-500/30">
 <span className="text-[11px] font-mono text-[#888885] uppercase block">Download Confermati</span>
 <span className="text-2xl font-heading font-black text-emerald-400 mt-1 block">
 {driveDeliveries.filter(f => f.deliveryStatus === 'download_confermato').length}
 </span>
 <span className="text-[10px] text-emerald-400 font-mono">Conferma e ricevuta registrate</span>
 </div>
 </div>
 );
 })()}

 {/* MAIN THREE-WAY SUBTAB SWITCHER */}
 <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.12] pb-4">
 <button
 type="button"
 onClick={() => setDeliverySubTab('progetti_aperti')}
 className={`px-4 py-2.5 rounded-sm font-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
 deliverySubTab === 'progetti_aperti'
 ? 'bg-emerald-500 text-black font-bold shadow-lg shadow-emerald-500/20'
 : 'bg-[#141414] text-[#EDEDEB]/80 hover:text-[#EDEDEB] border border-white/[0.12]'
 }`}
 >
 <FolderOpen className="w-3.5 h-3.5" />
 <span>Progetti Aperti & Presi in Carico (File da mandare io)</span>
 <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold ${
 deliverySubTab === 'progetti_aperti' ? 'bg-black text-[#EDEDEB]' : 'bg-[#1C1C1C] text-[#EDEDEB]/80'
 }`}>
 {bookings.filter(b => b.status === 'in_attesa' || b.status === 'confermata').length}
 </span>
 </button>

 <button
 type="button"
 onClick={() => setDeliverySubTab('file_ricevuti')}
 className={`px-4 py-2.5 rounded-sm font-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
 deliverySubTab === 'file_ricevuti'
 ? 'bg-[#FF4D00] text-black font-bold shadow-lg '
 : 'bg-[#141414] text-[#EDEDEB]/80 hover:text-[#EDEDEB] border border-white/[0.12]'
 }`}
 >
 <Upload className="w-3.5 h-3.5" />
 <span>File Inviati dai Clienti (Stems / Basi Ricevuti)</span>
 <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold ${
 deliverySubTab === 'file_ricevuti' ? 'bg-black text-[#EDEDEB]' : 'bg-[#1C1C1C] text-[#EDEDEB]/80'
 }`}>
 {clientFiles.filter(f => f.uploadedBy === 'cliente').length}
 </span>
 </button>

 <button
 type="button"
 onClick={() => setDeliverySubTab('tutte_consegne')}
 className={`px-4 py-2.5 rounded-sm font-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
 deliverySubTab === 'tutte_consegne'
 ? 'bg-blue-500 text-[#EDEDEB] font-bold shadow-lg shadow-blue-500/20'
 : 'bg-[#141414] text-[#EDEDEB]/80 hover:text-[#EDEDEB] border border-white/[0.12]'
 }`}
 >
 <CheckCircle2 className="w-3.5 h-3.5" />
 <span>Archivio Consegne Drive Inviate</span>
 <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold ${
 deliverySubTab === 'tutte_consegne' ? 'bg-white text-black' : 'bg-[#1C1C1C] text-[#EDEDEB]/80'
 }`}>
 {clientFiles.filter(f => f.isDriveDelivery || f.driveUrl).length}
 </span>
 </button>
 </div>

 {/* New Drive Delivery Form Modal/Accordion */}
 {showAddDriveDelivery && (
 <form
 onSubmit={(e) => {
 e.preventDefault();
 if (!driveFormUrl.trim() || !driveFormRecipientEmail.trim() || !driveFormFileName.trim()) {
 setDeskActionNotice('Compila tutti i campi obbligatori (Email, Nome File e Link Google Drive).');
 setTimeout(() => setDeskActionNotice(null), 4000);
 return;
 }

 const matchBooking = driveFormOrderCode.trim()
 ? bookings.find(b => b.orderCode === driveFormOrderCode.trim())
 : undefined;
 if (matchBooking) {
 updateBookingDriveDelivery(matchBooking.id, driveFormUrl.trim(), driveFormFileName.trim(), driveFormNotes.trim());
 } else {
 addDriveDelivery({
 userEmail: driveFormRecipientEmail.trim().toLowerCase(),
 userName: driveFormRecipientName.trim() || driveFormRecipientEmail.split('@')[0],
 bookingOrderCode: driveFormOrderCode.trim() || undefined,
 fileName: driveFormFileName.trim(),
 driveUrl: driveFormUrl.trim(),
 fileType: driveFormFileType,
 notes: driveFormNotes.trim() || undefined,
 });
 }

 setDeskActionNotice(`Consegna file via Google Drive registrata con successo per ${driveFormRecipientEmail.trim()}! Il cliente può ora scaricarla dal portale.`);
 setTimeout(() => setDeskActionNotice(null), 6000);

 setShowAddDriveDelivery(false);
 setDriveFormRecipientEmail('');
 setDriveFormRecipientName('');
 setDriveFormOrderCode('');
 setDriveFormUrl('');
 setDriveFormFileName('');
 setDriveFormNotes('');
 setSelectedBookingForDrive(null);
 }}
 className="p-6 sm:p-7 rounded-sm bg-[#0A0A0A] border border-emerald-500/50 space-y-5 animate-in fade-in"
 >
 <div className="flex items-center justify-between border-b border-white/[0.12] pb-3">
 <div className="flex items-center gap-2">
 <FolderOpen className="w-5 h-5 text-emerald-400" />
 <h4 className="text-base font-heading font-bold text-[#EDEDEB] uppercase tracking-wider">
 Nuova Consegna File al Cliente tramite Google Drive
 </h4>
 </div>
 <button
 type="button"
 onClick={() => setShowAddDriveDelivery(false)}
 className="text-[#888885] hover:text-[#EDEDEB] p-1"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 {/* Fast Booking Selector */}
 {bookings.length > 0 && (
 <div className="p-3.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono">
 <label className="block text-[#FF4D00] font-bold uppercase mb-1.5">
 Seleziona un Progetto Aperto per pre-compilare i dati del cliente:
 </label>
 <select
 value={driveFormOrderCode}
 onChange={(e) => {
 const selectedCode = e.target.value;
 setDriveFormOrderCode(selectedCode);
 const targetB = bookings.find(b => b.orderCode === selectedCode);
 if (targetB) {
 setDriveFormRecipientEmail(targetB.userEmail);
 setDriveFormRecipientName(targetB.userName);
 setDriveFormFileName(`${targetB.userName.replace(/\s+/g, '_')}_${targetB.serviceTitle.replace(/\s+/g, '_')}_Master24bit.zip`);
 if (targetB.driveDeliveryUrl) setDriveFormUrl(targetB.driveDeliveryUrl);
 if (targetB.driveDeliveryNotes) setDriveFormNotes(targetB.driveDeliveryNotes);
 }
 }}
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] outline-none focus:border-[#FF4D00]"
 >
 <option value="">-- Seleziona sessione dall'elenco --</option>
 {bookings.map(b => (
 <option key={b.id} value={b.orderCode}>
 #{b.orderCode} • {b.userName} ({b.userEmail}) — {b.serviceTitle} ({b.date}) {b.driveDeliveryUrl ? '✓ Link già inviato' : '🔴 Da inviare'}
 </option>
 ))}
 </select>
 </div>
 )}

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
 <div>
 <label className="block text-[#888885] uppercase mb-1">
 Email Destinatario Cliente *
 </label>
 <input
 type="email"
 required
 value={driveFormRecipientEmail}
 onChange={(e) => setDriveFormRecipientEmail(e.target.value)}
 placeholder="Es. artista@gmail.com"
 className="w-full px-3.5 py-2.5 rounded-sm bg-[#141414] border border-white/[0.12] text-[#EDEDEB] outline-none focus:border-emerald-400"
 />
 </div>

 <div>
 <label className="block text-[#888885] uppercase mb-1">
 Nome Artista / Cliente *
 </label>
 <input
 type="text"
 required
 value={driveFormRecipientName}
 onChange={(e) => setDriveFormRecipientName(e.target.value)}
 placeholder="Es. Igor Rozanov"
 className="w-full px-3.5 py-2.5 rounded-sm bg-[#141414] border border-white/[0.12] text-[#EDEDEB] outline-none focus:border-emerald-400"
 />
 </div>

 <div>
 <label className="block text-[#888885] uppercase mb-1">
 Codice Ordine Sessione (Opzionale)
 </label>
 <input
 type="text"
 value={driveFormOrderCode}
 onChange={(e) => setDriveFormOrderCode(e.target.value)}
 placeholder="Es. 171-ORD-558291"
 className="w-full px-3.5 py-2.5 rounded-sm bg-[#141414] border border-white/[0.12] text-[#EDEDEB] outline-none focus:border-emerald-400"
 />
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 text-xs font-mono">
 <div className="sm:col-span-8">
 <label className="block text-emerald-400 font-bold uppercase mb-1 flex items-center gap-1.5">
 <FolderOpen className="w-3.5 h-3.5 text-emerald-400" />
 <span>Link Google Drive (Solo Link Drive Valido) *</span>
 </label>
 <input
 type="url"
 required
 value={driveFormUrl}
 onChange={(e) => setDriveFormUrl(e.target.value)}
 placeholder="https://drive.google.com/drive/folders/..."
 className="w-full px-3.5 py-2.5 rounded-sm bg-[#141414] border border-emerald-500/40 text-emerald-300 outline-none focus:border-emerald-400 font-mono"
 />
 <span className="text-[10px] text-[#888885] mt-1 block">
 Incolla il link di condivisione della cartella o file Google Drive con accesso abilitato per il cliente.
 </span>
 </div>

 <div className="sm:col-span-4">
 <label className="block text-[#888885] uppercase mb-1">
 Tipologia File
 </label>
 <select
 value={driveFormFileType}
 onChange={(e) => setDriveFormFileType(e.target.value as ClientFileItem['fileType'])}
 className="w-full px-3.5 py-2.5 rounded-sm bg-[#141414] border border-white/[0.12] text-[#EDEDEB] outline-none focus:border-emerald-400"
 >
 <option value="mix_master">Mix & Master Finale (WAV 24-bit)</option>
 <option value="stems_progetto">Stems Multitraccia (.ZIP)</option>
 <option value="base_wav">Base Strumentale Beat (.WAV)</option>
 <option value="registrazione_vocale">Take Vocali / Provini</option>
 <option value="analisi_dsp">Report Analisi DSP / Key & BPM</option>
 </select>
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
 <div>
 <label className="block text-[#888885] uppercase mb-1">
 Nome File / Titolo Pacchetto *
 </label>
 <input
 type="text"
 required
 value={driveFormFileName}
 onChange={(e) => setDriveFormFileName(e.target.value)}
 placeholder="Es. The_God_Cypher_Master_24bit_WAV.zip"
 className="w-full px-3.5 py-2.5 rounded-sm bg-[#141414] border border-white/[0.12] text-[#EDEDEB] outline-none focus:border-emerald-400"
 />
 </div>

 <div>
 <label className="block text-[#888885] uppercase mb-1">
 Note Tecniche per il Cliente
 </label>
 <input
 type="text"
 value={driveFormNotes}
 onChange={(e) => setDriveFormNotes(e.target.value)}
 placeholder="Es. Master finale calibrato per streaming (-14 LUFS) pronto per Spotify & Apple Music"
 className="w-full px-3.5 py-2.5 rounded-sm bg-[#141414] border border-white/[0.12] text-[#EDEDEB] outline-none focus:border-emerald-400"
 />
 </div>
 </div>

 <div className="flex items-center justify-end gap-3 pt-2">
 <button
 type="button"
 onClick={() => setShowAddDriveDelivery(false)}
 className="px-4 py-2.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 text-xs font-mono uppercase cursor-pointer"
 >
 Annulla
 </button>
 <button
 type="submit"
 className="px-6 py-2.5 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-black font-heading font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 cursor-pointer"
 >
 <FolderOpen className="w-4 h-4" />
 <span>Invia Link Google Drive al Cliente</span>
 </button>
 </div>
 </form>
 )}

 {/* VIEW 1: PROGETTI APERTI E PRESI IN CARICO (FILE CHE DEVO MANDARE IO) */}
 {deliverySubTab === 'progetti_aperti' && (
 <div className="space-y-4">
 <div className="flex items-center justify-between">
 <div>
 <h4 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <FolderOpen className="w-5 h-5 text-emerald-400" />
 <span>Progetti Aperti & Presi in Carico (File da Mandare)</span>
 </h4>
 <p className="text-xs text-[#888885] font-mono">
 Elenco delle sessioni attive dello studio. Controlla quali progetti hanno già il link Google Drive inviato e quali sono ancora in attesa della tua consegna.
 </p>
 </div>
 </div>

 {(() => {
 const activeProjects = bookings.filter(b => b.status === 'confermata' || (b.status === 'in_attesa' && b.driveDeliveryUrl));
 
 if (activeProjects.length === 0) {
 return (
 <div className="p-12 rounded-sm bg-[#141414] border border-white/[0.12] text-center space-y-3 font-mono">
 <Calendar className="w-10 h-10 text-[#666663] mx-auto" />
 <p className="text-[#888885] text-sm">
 Nessun ticket di consegna aperto al momento. Ogni sessione confermata apre automaticamente un ticket qui per inviare i file Drive al cliente.
 </p>
 </div>
 );
 }

 return (
 <div className="grid grid-cols-1 gap-4">
 {activeProjects.map((project, idx) => {
 const hasDrive = Boolean(project.driveDeliveryUrl);
 const isConfirmed = project.driveDeliveryStatus === 'download_confermato';
 const draftUrl = ticketDriveDrafts[project.id] ?? project.driveDeliveryUrl ?? '';

 return (
 <div
 key={project.id}
 className={`p-5 sm:p-6 rounded-sm bg-[#0A0A0A] border transition-all space-y-4 ${
 isConfirmed
 ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/10'
 : hasDrive
 ? 'border-blue-500/40 shadow-lg shadow-blue-500/5'
 : 'border-[#FF4D00]/45 shadow-lg '
 }`}
 >
 <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
 <div className="space-y-1.5">
 <div className="flex flex-wrap items-center gap-2">
 <span className="px-2.5 py-0.5 rounded-sm bg-[#FF4D00]/15 border border-[#FF4D00]/40 text-[#FF4D00] font-mono text-xs font-bold">
 TICKET #{idx + 1} • {project.orderCode}
 </span>

 {isConfirmed ? (
 <span className="px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
 <CheckCircle2 className="w-3 h-3 text-emerald-400" />
 <span>SCARICATO DAL CLIENTE</span>
 </span>
 ) : hasDrive ? (
 <span className="px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase bg-blue-500/20 text-blue-300 border border-blue-500/40 flex items-center gap-1">
 <CheckCircle2 className="w-3 h-3 text-blue-400" />
 <span>LINK INVIATO • IN ATTESA DOWNLOAD</span>
 </span>
 ) : (
 <span className="px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40 flex items-center gap-1 animate-pulse">
 <Clock className="w-3 h-3 text-[#FF4D00]" />
 <span>TICKET APERTO • DA CONSEGNARE</span>
 </span>
 )}
 </div>

 <h4 className="text-lg font-heading font-bold text-[#EDEDEB]">
 {project.serviceTitle}
 </h4>

 <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#EDEDEB]/80">
 <span className="text-[#888885]">
 Cliente: <strong className="text-[#EDEDEB]">{project.userName}</strong> ({project.userEmail})
 </span>
 <span>
 Sessione: <strong className="text-[#EDEDEB]">{project.date}</strong> alle <strong className="text-[#EDEDEB]">{project.time}</strong>
 </span>
 </div>
 </div>
 </div>

 {/* Direct inline Drive Link input inside the Ticket */}
 <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2 border-t border-white/[0.12]">
 <input
 type="url"
 value={draftUrl}
 onChange={(e) => setTicketDriveDrafts((prev) => ({ ...prev, [project.id]: e.target.value }))}
 placeholder="Incolla qui il link Google Drive della cartella/file per questo ticket..."
 className="flex-1 px-3.5 py-2.5 rounded-sm bg-[#141414] border border-white/[0.12] focus:border-emerald-400 text-xs font-mono text-emerald-300 outline-none"
 />
 <button
 type="button"
 onClick={() => {
 const cleanUrl = draftUrl.trim();
 if (!cleanUrl) {
 setDeskActionNotice('Inserisci prima un link Google Drive valido nel ticket.');
 setTimeout(() => setDeskActionNotice(null), 4000);
 return;
 }
 const fileTitle = `${project.userName.replace(/\s+/g, '_')}_${project.serviceTitle.replace(/\s+/g, '_')}_Master24bit.zip`;
 updateBookingDriveDelivery(project.id, cleanUrl, fileTitle, `Consegna Ticket #${project.orderCode}`);
 setDeskActionNotice(`Ticket #${project.orderCode}: Link Google Drive inviato a ${project.userName}!`);
 setTimeout(() => setDeskActionNotice(null), 5000);
 }}
 className="px-4 py-2.5 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
 >
 <FolderOpen className="w-3.5 h-3.5" />
 <span>{hasDrive ? 'Aggiorna Link Ticket' : 'Invia Link Ticket'}</span>
 </button>
 {hasDrive && (
 <a
 href={project.driveDeliveryUrl}
 target="_blank"
 rel="noopener noreferrer"
 className="px-3 py-2.5 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] border border-white/[0.12] text-emerald-300 text-xs font-mono font-bold uppercase text-center shrink-0"
 >
 Apri Drive
 </a>
 )}
 </div>
 </div>
 );
 })}
 </div>
 );
 })()}
 </div>
 )}

 {/* VIEW 2: FILE INVIATI DAI CLIENTI (STEMS / BASI / PROVINI RICEVUTI) */}
 {deliverySubTab === 'file_ricevuti' && (
 <div className="space-y-4">
 <div className="flex items-center justify-between">
 <div>
 <h4 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <Upload className="w-5 h-5 text-[#FF4D00]" />
 <span>File Inviati dai Clienti (Stems, Basi WAV & Take Vocali)</span>
 </h4>
 <p className="text-xs text-[#888885] font-mono">
 File caricati direttamente dagli artisti dal loro account per le prossime sessioni in studio.
 </p>
 </div>
 </div>

 {(() => {
 const clientFilesReceived = clientFiles.filter(f => f.uploadedBy === 'cliente');

 if (clientFilesReceived.length === 0) {
 return (
 <div className="p-12 rounded-sm bg-[#141414] border border-white/[0.12] text-center space-y-3 font-mono">
 <FileText className="w-10 h-10 text-[#666663] mx-auto" />
 <p className="text-[#888885] text-sm">
 Nessun file o stem caricato finora dai clienti.
 </p>
 <p className="text-[#888885] text-xs">
 Quando un cliente registrato carica le sue basi o stems da "Il Mio Account", appariranno qui pronte per il download.
 </p>
 </div>
 );
 }

 return (
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 {clientFilesReceived.map((file) => (
 <div
 key={file.id}
 className="p-5 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/30 hover:border-[#FF4D00] transition-all flex flex-col justify-between gap-4"
 >
 <div className="space-y-3">
 <div className="flex items-center justify-between gap-2">
 <span className="px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40">
 CARICATO DAL CLIENTE
 </span>
 <span className="text-xs font-mono text-[#888885]">{file.fileSize}</span>
 </div>

 <div>
 <h4 className="text-base font-heading font-bold text-[#EDEDEB] break-all">
 {file.fileName}
 </h4>
 <div className="text-xs font-mono text-[#888885] mt-1">
 Artista: <strong className="text-[#EDEDEB]">{file.userName || file.userEmail.split('@')[0]}</strong> ({file.userEmail})
 {file.bookingOrderCode && <span className="text-[#FF4D00] block">Ordine: #{file.bookingOrderCode}</span>}
 </div>
 </div>

 {file.notes && (
 <p className="text-xs font-mono text-[#EDEDEB]/80 bg-[#141414] p-3 rounded-sm border border-white/[0.12]">
 <strong className="text-[#FF4D00] block mb-0.5">Note dell'Artista:</strong>
 {file.notes}
 </p>
 )}
 </div>

 <div className="pt-3 border-t border-white/[0.12] flex items-center justify-between gap-2 text-xs font-mono">
 <span className="text-[#888885] text-[11px]">
 Ricevuto il {new Date(file.createdAt).toLocaleDateString('it-IT')}
 </span>

 <div className="flex items-center gap-2">
 <button
 type="button"
 onClick={() => {
 const content = `171 STUDIO MESSINA - RICEZIONE FILE CLIENTE\nNome: ${file.fileName}\nArtista: ${file.userName} (${file.userEmail})\nData: ${new Date(file.createdAt).toLocaleString('it-IT')}\nNote: ${file.notes || 'N/D'}`;
 const blob = new Blob([content], { type: 'text/plain' });
 const url = URL.createObjectURL(blob);
 const a = document.createElement('a');
 a.href = url;
 a.download = `${file.fileName}.txt`;
 a.click();
 URL.revokeObjectURL(url);
 }}
 className="px-3 py-1.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
 >
 <Download className="w-3.5 h-3.5" />
 <span>Scarica File</span>
 </button>

 <button
 type="button"
 onClick={() => {
 if (window.confirm(`Vuoi rimuovere il file "${file.fileName}"?`)) {
 deleteClientFile(file.id);
 setDeskActionNotice('File rimosso.');
 setTimeout(() => setDeskActionNotice(null), 3000);
 }
 }}
 className="p-1.5 rounded-sm bg-[#141414] hover:bg-red-950/60 text-[#888885] hover:text-red-400 border border-white/[0.12] transition-colors cursor-pointer"
 title="Elimina file"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </button>
 </div>
 </div>
 </div>
 ))}
 </div>
 );
 })()}
 </div>
 )}

 {/* VIEW 3: ARCHIVIO TUTTE LE CONSEGNE DRIVE INVIATE */}
 {deliverySubTab === 'tutte_consegne' && (
 <div className="space-y-4">
 {/* Filter Bar & Search */}
 <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs font-mono">
 <div className="flex flex-wrap items-center gap-2">
 <button
 type="button"
 onClick={() => setDeliveryFilter('tutte')}
 className={`px-3 py-1.5 rounded-sm transition-all cursor-pointer ${
 deliveryFilter === 'tutte'
 ? 'bg-[#FF4D00] text-black font-bold'
 : 'bg-[#141414] text-[#888885] hover:text-[#EDEDEB]'
 }`}
 >
 Tutte le Consegne ({clientFiles.filter(f => f.isDriveDelivery || f.driveUrl).length})
 </button>

 <button
 type="button"
 onClick={() => setDeliveryFilter('in_attesa')}
 className={`px-3 py-1.5 rounded-sm transition-all cursor-pointer ${
 deliveryFilter === 'in_attesa'
 ? 'bg-blue-500 text-[#EDEDEB] font-bold'
 : 'bg-[#141414] text-[#888885] hover:text-[#EDEDEB]'
 }`}
 >
 In Attesa di Download ({clientFiles.filter(f => (f.isDriveDelivery || f.driveUrl) && f.deliveryStatus !== 'download_confermato').length})
 </button>

 <button
 type="button"
 onClick={() => setDeliveryFilter('confermate')}
 className={`px-3 py-1.5 rounded-sm transition-all cursor-pointer ${
 deliveryFilter === 'confermate'
 ? 'bg-emerald-500 text-black font-bold'
 : 'bg-[#141414] text-[#888885] hover:text-[#EDEDEB]'
 }`}
 >
 Download Confermati ({clientFiles.filter(f => (f.isDriveDelivery || f.driveUrl) && f.deliveryStatus === 'download_confermato').length})
 </button>
 </div>

 <div className="relative">
 <Search className="w-3.5 h-3.5 text-[#888885] absolute left-3 top-2.5" />
 <input
 type="text"
 value={deliverySearch}
 onChange={(e) => setDeliverySearch(e.target.value)}
 placeholder="Cerca per artista, email, ordine o file..."
 className="w-full sm:w-64 pl-8 pr-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-[#EDEDEB] text-xs outline-none focus:border-[#FF4D00]"
 />
 </div>
 </div>

 {/* List of Drive Deliveries */}
 {(() => {
 const driveFiles = clientFiles.filter(f => {
 if (!f.isDriveDelivery && !f.driveUrl) return false;
 if (deliveryFilter === 'in_attesa' && f.deliveryStatus === 'download_confermato') return false;
 if (deliveryFilter === 'confermate' && f.deliveryStatus !== 'download_confermato') return false;
 if (deliverySearch.trim()) {
 const q = deliverySearch.toLowerCase();
 return (
 f.fileName.toLowerCase().includes(q) ||
 f.userEmail.toLowerCase().includes(q) ||
 (f.userName && f.userName.toLowerCase().includes(q)) ||
 (f.bookingOrderCode && f.bookingOrderCode.toLowerCase().includes(q))
 );
 }
 return true;
 });

 if (driveFiles.length === 0) {
 return (
 <div className="p-12 rounded-sm bg-[#141414] border border-white/[0.12] text-center space-y-3 font-mono">
 <FolderOpen className="w-10 h-10 text-[#666663] mx-auto" />
 <p className="text-[#888885] text-sm">
 Nessuna consegna file Google Drive trovata per i filtri selezionati.
 </p>
 <button
 type="button"
 onClick={() => setShowAddDriveDelivery(true)}
 className="px-4 py-2 rounded-sm bg-emerald-500 text-black font-bold uppercase text-xs"
 >
 + Effettua la prima consegna con Google Drive
 </button>
 </div>
 );
 }

 return (
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 {driveFiles.map((file) => {
 const isConfirmed = file.deliveryStatus === 'download_confermato';
 const driveLink = file.driveUrl || file.downloadUrl || '#';

 return (
 <div
 key={file.id}
 className={`p-5 rounded-sm bg-[#0A0A0A] border transition-all flex flex-col justify-between gap-4 ${
 isConfirmed
 ? 'border-emerald-500/40 shadow-lg shadow-emerald-500/5'
 : 'border-blue-500/40 shadow-lg shadow-blue-500/5'
 }`}
 >
 <div className="space-y-3">
 <div className="flex flex-wrap items-center justify-between gap-2">
 <span className="px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase bg-[#141414] text-[#EDEDEB]/80 border border-white/[0.12] flex items-center gap-1.5">
 <FolderOpen className="w-3 h-3 text-emerald-400" />
 <span>GOOGLE DRIVE LINK</span>
 {file.bookingOrderCode && <strong className="text-[#FF4D00]">#{file.bookingOrderCode}</strong>}
 </span>

 {/* Live Confirmation Status Badge */}
 <span
 className={`px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase border flex items-center gap-1 ${
 isConfirmed
 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
 : 'bg-blue-500/20 text-blue-300 border-blue-500/40 animate-pulse'
 }`}
 >
 {isConfirmed ? (
 <>
 <CheckCircle2 className="w-3 h-3 text-emerald-400" />
 <span>DOWNLOAD CONFERMATO ({file.downloadCount || 1}x)</span>
 </>
 ) : (
 <>
 <Clock className="w-3 h-3 text-blue-400" />
 <span>IN ATTESA DI DOWNLOAD</span>
 </>
 )}
 </span>
 </div>

 {/* File Name & Recipient Info */}
 <div>
 <h4 className="text-base font-heading font-bold text-[#EDEDEB] break-all flex items-center gap-2">
 <span>{file.fileName}</span>
 </h4>
 <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#888885] mt-1">
 <span className="text-[#EDEDEB]">
 Artista: <strong className="text-[#EDEDEB]">{file.userName || file.userEmail.split('@')[0]}</strong>
 </span>
 <span className="text-[#888885]">({file.userEmail})</span>
 </div>
 </div>

 {file.notes && (
 <p className="text-xs font-mono text-[#EDEDEB]/80 bg-[#141414] p-3 rounded-sm border border-white/[0.12]">
 {file.notes}
 </p>
 )}

 {/* Drive URL Link Bar */}
 <div className="p-2.5 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-blue-300 select-all break-all flex items-center justify-between gap-2">
 <span className="truncate">{driveLink}</span>
 <button
 type="button"
 onClick={() => {
 navigator.clipboard.writeText(driveLink);
 setDeskActionNotice('Link Google Drive copiato negli appunti!');
 setTimeout(() => setDeskActionNotice(null), 3500);
 }}
 className="px-2 py-1 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 text-[10px] uppercase font-bold shrink-0 flex items-center gap-1 cursor-pointer"
 title="Copia link Google Drive"
 >
 <Copy className="w-3 h-3" />
 <span>Copia</span>
 </button>
 </div>

 {/* Confirmation Timestamp Details */}
 {isConfirmed && file.lastDownloadedAt && (
 <div className="p-2.5 rounded-sm bg-emerald-950/40 border border-emerald-500/30 text-[11px] font-mono text-emerald-300 space-y-1">
 <div className="flex items-center justify-between gap-2">
 <span>Data e Ora di Scaricamento:</span>
 <strong>
 {new Date(file.lastDownloadedAt).toLocaleDateString('it-IT')} alle {new Date(file.lastDownloadedAt).toLocaleTimeString('it-IT')}
 {file.lastDownloadedBy ? ` (${file.lastDownloadedBy})` : ''}
 </strong>
 </div>
 <div className="text-[10px] text-[#FF4D00]">
 Auto-eliminazione dal database dopo 48h dal primo download
 {file.expiresAt ? ` • Scade il ${new Date(file.expiresAt).toLocaleString('it-IT')}` : ''}
 </div>
 </div>
 )}
 </div>

 {/* Card Action Buttons */}
 <div className="pt-3 border-t border-white/[0.12] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
 <span className="text-[#888885] text-[11px]">
 Inviato il {new Date(file.createdAt).toLocaleDateString('it-IT')}
 </span>

 <div className="flex items-center gap-2">
 <button
 type="button"
 onClick={() => {
 window.open(driveLink, '_blank', 'noopener,noreferrer');
 confirmDriveFileDownload(file.id, 'master', currentUser?.email || MASTER_EMAIL);
 }}
 className="px-3.5 py-1.5 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/20 cursor-pointer text-xs"
 title="Apri file su Drive e attiva notifica di conferma download"
 >
 <FolderOpen className="w-3.5 h-3.5" />
 <span>Scarica / Testa Link</span>
 <ExternalLink className="w-3 h-3" />
 </button>

 <button
 type="button"
 onClick={() => {
 if (window.confirm(`Vuoi rimuovere la consegna "${file.fileName}"?`)) {
 deleteClientFile(file.id);
 setDeskActionNotice('Consegna file rimossa con successo.');
 setTimeout(() => setDeskActionNotice(null), 3500);
 }
 }}
 className="p-1.5 rounded-sm bg-[#141414] hover:bg-red-950/60 text-[#888885] hover:text-red-400 border border-white/[0.12] transition-colors cursor-pointer"
 title="Elimina consegna"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </button>
 </div>
 </div>
 </div>
 );
 })}
 </div>
 );
 })()}
 </div>
 )}
 </div>
 )}

 {/* TAB: ORDINI & STATISTICHE "THE GOD CYPHER" (SOLO MASTER ACCOUNT) */}
 {activeTab === 'album_orders' && (
 <div className="space-y-6 animate-in fade-in duration-200">
 
 {/* Feedback banner */}
 {orderActionNotice && (
 <div className="p-4 rounded-sm bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-mono text-xs flex items-center justify-between">
 <span>{orderActionNotice}</span>
 <button 
 type="button" 
 onClick={() => setOrderActionNotice(null)}
 className="text-emerald-400 hover:text-[#EDEDEB]"
 >
 ✕
 </button>
 </div>
 )}

 {/* Top Header & Overview */}
 <div className="p-6 sm:p-7 rounded-sm bg-[#141414] border border-red-700/60 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
 <div>
 <div className="flex items-center gap-2 mb-1">
 <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
 <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 font-bold px-2 py-0.5 rounded-sm bg-red-950/80 border border-red-700/60">
 PANNELLO MASTER • STATISTICHE & VENDITE ALBUM
 </span>
 </div>
 <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#EDEDEB]">
 Ordini "The God Cypher"
 </h3>
 <p className="text-sm text-[#EDEDEB]/80 font-light mt-0.5">
 Monitoraggio vendite CD Deluxe (€9.99), download digitali (€4.99), tracciamento spedizioni e gestione ritiri in sede.
 </p>
 </div>

 <div className="flex items-center gap-3">
 <button
 type="button"
 onClick={() => {
 const randomCode = Math.floor(1000 + Math.random() * 9000);
 const demoOrder = {
 userEmail: 'cliente.demo@email.it',
 userName: 'Marco Demo',
 userPhone: '+39 347 1234567',
 orderType: 'physical' as const,
 productTitle: 'The God Cypher — CD Deluxe Pack',
 basePrice: 9.99,
 shippingFee: 5.00,
 totalAmount: 14.99,
 shippingMethod: 'shipping' as const,
 shippingAddress: 'Via Garibaldi 45',
 shippingCity: 'Messina',
 shippingZip: '98122',
 notes: 'Spedizione rapida richiesta',
 };
 createAlbumOrder(demoOrder);
 setOrderActionNotice(`Ordine di prova #171-TGC-${randomCode} generato con successo.`);
 setTimeout(() => setOrderActionNotice(null), 4000);
 }}
 className="px-4 py-2 rounded-sm bg-[#0A0A0A] hover:bg-[#1C1C1C] text-[#EDEDEB]/80 border border-white/[0.12] text-xs font-mono uppercase tracking-wider cursor-pointer"
 title="Crea un ordine di prova per testare il flusso"
 >
 + Ordine Test Demo
 </button>
 </div>
 </div>

 {/* REAL-TIME STATS CARDS */}
 {(() => {
 const totalRevenue = albumOrders.reduce((sum, o) => sum + o.totalAmount, 0);
 const physicalOrders = albumOrders.filter(o => o.orderType === 'physical');
 const digitalOrders = albumOrders.filter(o => o.orderType === 'digital');
 const shippingOrders = physicalOrders.filter(o => o.shippingMethod === 'shipping');
 const pickupOrders = physicalOrders.filter(o => o.shippingMethod === 'pickup');
 const toShipOrders = shippingOrders.filter(o => o.status !== 'spedito');
 const readyPickupOrders = pickupOrders.filter(o => o.status === 'pronto_ritiro');
 const validatedEmails = albumOrders.filter(o => o.emailValidationStatus === 'convalidata');

 return (
 <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
 
 {/* Total Revenue */}
 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] shadow-lg">
 <div className="flex items-center justify-between text-[#888885] text-xs font-mono mb-1">
 <span>Incasso Totale</span>
 <DollarSign className="w-4 h-4 text-emerald-400" />
 </div>
 <div className="text-2xl font-heading font-black text-[#EDEDEB]">
 €{totalRevenue.toFixed(2)}
 </div>
 <div className="text-[10px] font-mono text-emerald-400 mt-1">
 {albumOrders.length} ordini registrati
 </div>
 </div>

 {/* Physical CD Orders */}
 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] shadow-lg">
 <div className="flex items-center justify-between text-[#888885] text-xs font-mono mb-1">
 <span>CD Fisici (€9.99)</span>
 <Disc className="w-4 h-4 text-red-500" />
 </div>
 <div className="text-2xl font-heading font-black text-[#EDEDEB]">
 {physicalOrders.length}
 </div>
 <div className="text-[10px] font-mono text-[#888885] mt-1">
 {shippingOrders.length} spediti • {pickupOrders.length} ritiri
 </div>
 </div>

 {/* Digital Download Orders */}
 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] shadow-lg">
 <div className="flex items-center justify-between text-[#888885] text-xs font-mono mb-1">
 <span>Digitali (€4.99 / €2.99)</span>
 <Download className="w-4 h-4 text-[#FF4D00]" />
 </div>
 <div className="text-2xl font-heading font-black text-[#EDEDEB]">
 {digitalOrders.length}
 </div>
 <div className="text-[10px] font-mono text-[#FF4D00] mt-1">
 {digitalOrders.filter(o => o.basePrice >= 4).length} Master • {digitalOrders.filter(o => o.basePrice < 4).length} MP3
 </div>
 </div>

 {/* Da Spedire */}
 <div className={`p-4 rounded-sm border shadow-lg ${
 toShipOrders.length > 0 
 ? 'bg-red-950/40 border-red-600/70' 
 : 'bg-[#141414] border-white/[0.12]'
 }`}>
 <div className="flex items-center justify-between text-[#888885] text-xs font-mono mb-1">
 <span>Da Spedire</span>
 <Truck className={`w-4 h-4 ${toShipOrders.length > 0 ? 'text-red-400 animate-bounce' : 'text-[#888885]'}`} />
 </div>
 <div className={`text-2xl font-heading font-black ${toShipOrders.length > 0 ? 'text-red-400' : 'text-[#EDEDEB]'}`}>
 {toShipOrders.length}
 </div>
 <div className="text-[10px] font-mono text-[#888885] mt-1">
 Richiede tracking
 </div>
 </div>

 {/* Ritiro in Sede */}
 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] shadow-lg">
 <div className="flex items-center justify-between text-[#888885] text-xs font-mono mb-1">
 <span>Ritiri in Sede</span>
 <MapPin className="w-4 h-4 text-[#FF4D00]" />
 </div>
 <div className="text-2xl font-heading font-black text-[#EDEDEB]">
 {pickupOrders.length}
 </div>
 <div className="text-[10px] font-mono text-[#FF4D00] mt-1">
 {readyPickupOrders.length} pronti per ritiro
 </div>
 </div>

 {/* Email Convalidate */}
 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] shadow-lg">
 <div className="flex items-center justify-between text-[#888885] text-xs font-mono mb-1">
 <span>Email Convalidate</span>
 <CheckCircle2 className="w-4 h-4 text-emerald-400" />
 </div>
 <div className="text-2xl font-heading font-black text-[#EDEDEB]">
 {validatedEmails.length}
 </div>
 <div className="text-[10px] font-mono text-[#888885] mt-1">
 di {albumOrders.length} totali
 </div>
 </div>

 </div>
 );
 })()}

 {/* FILTERS & SEARCH BAR */}
 <div className="p-4 sm:p-5 rounded-sm bg-[#141414] border border-white/[0.12] flex flex-col sm:flex-row items-center justify-between gap-4">
 <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
 {[
 { id: 'all', label: `Tutti (${albumOrders.length})` },
 { id: 'da_spedire', label: `Da Spedire (${albumOrders.filter(o => o.shippingMethod === 'shipping' && o.status !== 'spedito').length})` },
 { id: 'ritiro_studio', label: `Ritiri in Sede (${albumOrders.filter(o => o.shippingMethod === 'pickup').length})` },
 { id: 'digital', label: `Digitali (${albumOrders.filter(o => o.orderType === 'digital').length})` },
 { id: 'convalidati', label: `Email Convalidate (${albumOrders.filter(o => o.emailValidationStatus === 'convalidata').length})` },
 ].map((f) => (
 <button
 key={f.id}
 type="button"
 onClick={() => setAlbumOrdersFilter(f.id as typeof albumOrdersFilter)}
 className={`px-3 py-1.5 rounded-sm text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
 albumOrdersFilter === f.id
 ? 'bg-red-700 text-[#EDEDEB] font-bold shadow-md'
 : 'bg-[#0A0A0A] text-[#888885] hover:text-[#EDEDEB] border border-white/[0.12]'
 }`}
 >
 {f.label}
 </button>
 ))}
 </div>

 <div className="relative w-full sm:w-64">
 <Search className="w-4 h-4 text-[#888885] absolute left-3 top-1/2 -translate-y-1/2" />
 <input
 type="text"
 placeholder="Cerca ordine, nome, email..."
 value={albumOrdersSearch}
 onChange={(e) => setAlbumOrdersSearch(e.target.value)}
 className="w-full pl-9 pr-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-red-500 focus:outline-none"
 />
 </div>
 </div>

 {/* ORDERS LIST */}
 <div className="space-y-4">
 {(() => {
 const filtered = albumOrders.filter((order) => {
 if (albumOrdersFilter === 'da_spedire' && (order.shippingMethod !== 'shipping' || order.status === 'spedito')) return false;
 if (albumOrdersFilter === 'ritiro_studio' && order.shippingMethod !== 'pickup') return false;
 if (albumOrdersFilter === 'digital' && order.orderType !== 'digital') return false;
 if (albumOrdersFilter === 'convalidati' && order.emailValidationStatus !== 'convalidata') return false;

 if (albumOrdersSearch.trim()) {
 const q = albumOrdersSearch.toLowerCase().trim();
 return (
 order.orderCode.toLowerCase().includes(q) ||
 order.userName.toLowerCase().includes(q) ||
 order.userEmail.toLowerCase().includes(q) ||
 (order.shippingCity && order.shippingCity.toLowerCase().includes(q)) ||
 (order.trackingNumber && order.trackingNumber.toLowerCase().includes(q))
 );
 }
 return true;
 });

 if (filtered.length === 0) {
 return (
 <div className="p-12 text-center rounded-sm bg-[#141414] border border-white/[0.12] space-y-3">
 <Disc className="w-12 h-12 text-[#666663] mx-auto" />
 <h4 className="text-lg font-heading font-bold text-[#EDEDEB]">Nessun ordine trovato</h4>
 <p className="text-xs text-[#888885] max-w-md mx-auto">
 Gli ordini effettuati sulla pagina "The God Cypher" appariranno qui in tempo reale con tutte le opzioni per inserire il numero di tracciamento o la data di ritiro.
 </p>
 </div>
 );
 }

 return filtered.map((order) => (
 <div
 key={order.id}
 className="p-5 sm:p-6 rounded-sm bg-[#141414] border border-white/[0.12] hover:border-red-800/50 transition-all shadow-xl space-y-4"
 >
 {/* Row 1: Header & Status Badges */}
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.12]">
 <div className="flex items-center gap-3">
 <span className="text-xs font-mono font-bold text-red-400 bg-red-950/80 px-3 py-1 rounded-sm border border-red-700/60">
 ORDINE #{order.orderCode}
 </span>
 <span className="text-xs font-mono text-[#888885]">
 {new Date(order.createdAt).toLocaleString('it-IT')}
 </span>
 </div>

 <div className="flex flex-wrap items-center gap-2">
 {/* Product Badge */}
 <span className={`px-2.5 py-1 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider ${
 order.orderType === 'physical'
 ? 'bg-red-900/40 text-red-300 border border-red-700/60'
 : 'bg-[#1C1C1C] text-[#FF4D00] border border-[#FF4D00]/40'
 }`}>
 {order.orderType === 'physical' ? 'CD Fisico Deluxe' : 'Download Digitale Master'}
 </span>

 {/* Email Validation Status */}
 <span className={`px-2.5 py-1 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 ${
 order.emailValidationStatus === 'convalidata'
 ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
 : 'bg-[#FF4D00]/10 text-[#FF4D00] border border-[#FF4D00]/60'
 }`}>
 <Mail className="w-3 h-3" />
 <span>{order.emailValidationStatus === 'convalidata' ? 'Email Convalidata' : 'Email da Convalidare'}</span>
 </span>

 {/* Shipping/Pickup status badge */}
 {order.shippingMethod === 'shipping' && (
 <span className={`px-2.5 py-1 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 ${
 order.status === 'spedito'
 ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
 : 'bg-red-950 text-red-300 border border-red-700/60 animate-pulse'
 }`}>
 <Truck className="w-3 h-3" />
 <span>{order.status === 'spedito' ? 'Spedito con Tracking' : 'Da Spedire'}</span>
 </span>
 )}

 {order.shippingMethod === 'pickup' && (
 <span className={`px-2.5 py-1 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 ${
 order.status === 'completato'
 ? 'bg-[#1C1C1C] text-[#EDEDEB]/80 border border-white/[0.12]'
 : order.pickupStatus === 'pronto_ritiro'
 ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
 : 'bg-[#FF4D00]/10 text-[#FF4D00] border border-[#FF4D00]/60'
 }`}>
 <MapPin className="w-3 h-3" />
 <span>
 {order.status === 'completato' 
 ? 'Ritirato in Sede' 
 : order.pickupStatus === 'pronto_ritiro' 
 ? 'Pronto per il Ritiro' 
 : 'In Preparazione Ritiro'}
 </span>
 </span>
 )}
 </div>
 </div>

 {/* Row 2: Customer & Order Details */}
 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
 {/* Customer */}
 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-1">
 <span className="text-[10px] text-[#888885] uppercase tracking-wider block font-bold">CLIENTE:</span>
 <div className="text-[#EDEDEB] font-bold text-sm">{order.userName}</div>
 <div className="text-[#EDEDEB]/80">{order.userEmail}</div>
 {order.userPhone && <div className="text-[#888885]">Tel: {order.userPhone}</div>}
 </div>

 {/* Delivery / Shipping details */}
 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-1">
 <span className="text-[10px] text-[#888885] uppercase tracking-wider block font-bold">MODALITÀ CONSEGNA:</span>
 {order.shippingMethod === 'shipping' ? (
 <>
 <div className="text-[#FF4D00] font-bold">Spedizione con Corriere Espresso (+€5.00)</div>
 <div className="text-[#EDEDEB]">{order.shippingAddress || 'Indirizzo non specificato'}</div>
 <div className="text-[#888885]">{order.shippingCity} {order.shippingZip}</div>
 </>
 ) : order.shippingMethod === 'pickup' ? (
 <>
 <div className="text-emerald-400 font-bold">Ritiro a Mano in Sede (Gratuito)</div>
 <div className="text-[#EDEDEB]/80">171 Studio Messina • Via 171 Studio</div>
 <div className="text-[#888885]">{order.pickupSlot || 'Dal Lunedì al Sabato 10:00 - 20:00'}</div>
 </>
 ) : (
 <>
 <div className="text-[#FF4D00] font-bold">Download Digitale Immediato</div>
 <div className="text-[#888885]">14 Tracce WAV 24b + MP3 320k + Grafiche</div>
 </>
 )}
 </div>

 {/* Price Breakdown & PayPal */}
 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-2 flex flex-col justify-between">
 <div>
 <span className="text-[10px] text-[#888885] uppercase tracking-wider block font-bold">TOTALE INCASSO:</span>
 <div className="text-2xl font-black text-[#EDEDEB] font-heading">€{order.totalAmount.toFixed(2)}</div>
 <div className="text-[10px] text-[#888885]">
 Base: €{order.basePrice.toFixed(2)} {order.shippingFee > 0 ? `+ Spedizione: €${order.shippingFee.toFixed(2)}` : ''}
 </div>
 </div>
 <div className="pt-1.5 border-t border-white/[0.12] text-[10px] space-y-0.5">
 <div className="text-emerald-400 font-bold flex items-center gap-1">
 <CheckCircle2 className="w-3 h-3 text-emerald-400" />
 <span>{order.paymentStatus === 'saldato' ? 'Saldato via PayPal' : 'In attesa saldo PayPal'}</span>
 </div>
 <div className="text-[#888885] truncate">
 Destinatario: <strong className="text-[#FF4D00]">{order.paypalEmail || '171studiomessina@gmail.com'}</strong>
 </div>
 {order.paypalTransactionId && (
 <div className="text-[#EDEDEB]/80 font-mono select-all truncate">
 TX: <strong className="text-emerald-400">{order.paypalTransactionId}</strong>
 </div>
 )}
 {order.paypalPaidAt && (
 <div className="text-[9px] text-[#888885]">
 Data: {new Date(order.paypalPaidAt).toLocaleString('it-IT')}
 </div>
 )}
 </div>
 </div>
 </div>

 {/* Row 3: Action Controls (Tracking, Pickup schedule, Email validation, PayPal confirmation) */}
 <div className="pt-3 border-t border-white/[0.12] flex flex-wrap items-center justify-between gap-3">
 
 {/* Left Actions: Email validation, PayPal confirm & Specific fulfillment controls */}
 <div className="flex flex-wrap items-center gap-2">

 {/* PayPal Manual Confirmation if pending */}
 {order.paymentStatus !== 'saldato' && (
 <button
 type="button"
 onClick={() => {
 const enteredTx = window.prompt(
 `Conferma ricezione pagamento su 171studiomessina@gmail.com per Ordine #${order.orderCode} (€${order.totalAmount.toFixed(2)}).\n\nInserisci l'ID Transazione / Codice Ricevuta PayPal:`,
 order.paypalTransactionId || ''
 );
 if (enteredTx === null) return;
 try {
 confirmAlbumOrderPayPalPayment(order.id, enteredTx.trim() || undefined);
 setOrderActionNotice(`Pagamento PayPal registrato per #${order.orderCode} (€${order.totalAmount.toFixed(2)} a 171studiomessina@gmail.com).`);
 setTimeout(() => setOrderActionNotice(null), 4000);
 } catch (err: any) {
 alert(err?.message || 'Errore durante la registrazione del pagamento.');
 }
 }}
 className="px-3 py-1.5 rounded-sm bg-[#ffc439] hover:bg-[#f4b82d] text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md"
 >
 <Check className="w-3.5 h-3.5" />
 <span>Conferma Saldo PayPal</span>
 </button>
 )}
 
 {/* Email Validation Button */}
 {order.emailValidationStatus !== 'convalidata' ? (
 <button
 type="button"
 onClick={() => {
 validateAlbumOrderEmail(order.id);
 setOrderActionNotice(`Email di convalida registrata per l'ordine #${order.orderCode} (${order.userEmail}).`);
 setTimeout(() => setOrderActionNotice(null), 4000);
 }}
 className="px-3 py-1.5 rounded-sm bg-emerald-600 hover:bg-emerald-500 text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md"
 >
 <Mail className="w-3.5 h-3.5" />
 <span>Convalida Email Ordine</span>
 </button>
 ) : (
 <div className="px-3 py-1.5 rounded-sm bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 font-mono text-xs flex items-center gap-1.5">
 <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
 <span>Email Convalidata {order.emailValidatedAt ? `il ${new Date(order.emailValidatedAt).toLocaleDateString('it-IT')}` : ''}</span>
 </div>
 )}

 {/* Shipping Tracking Controls */}
 {order.shippingMethod === 'shipping' && (
 <>
 {order.trackingNumber ? (
 <div className="flex items-center gap-2">
 <span className="px-3 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs font-mono text-[#EDEDEB]/80">
 🚚 Tracking: <strong className="text-emerald-400">{order.trackingNumber}</strong> ({order.trackingCarrier || 'Poste SDA'})
 </span>
 <button
 type="button"
 onClick={() => {
 setEditingTrackingId(order.id);
 setTrackingNumberInput(order.trackingNumber || '');
 setTrackingCarrierInput(order.trackingCarrier || 'Poste Italiane SDA');
 }}
 className="px-2.5 py-1.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 text-xs font-mono cursor-pointer"
 >
 Modifica Tracking
 </button>
 </div>
 ) : (
 <button
 type="button"
 onClick={() => {
 setEditingTrackingId(order.id);
 setTrackingNumberInput('');
 setTrackingCarrierInput('Poste Italiane SDA');
 }}
 className="px-3 py-1.5 rounded-sm bg-red-700 hover:bg-red-600 text-[#EDEDEB] font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md shadow-red-950"
 >
 <Truck className="w-3.5 h-3.5" />
 <span>Assegna Numero Tracciamento</span>
 </button>
 )}
 </>
 )}

 {/* Pickup Readiness Controls */}
 {order.shippingMethod === 'pickup' && (
 <>
 <button
 type="button"
 onClick={() => {
 setEditingPickupId(order.id);
 setPickupDateInput(order.pickupReadyDate || new Date().toISOString().split('T')[0]);
 setPickupTimeSlotInput('10:00 - 20:00');
 }}
 className="px-3 py-1.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md"
 >
 <MapPin className="w-3.5 h-3.5" />
 <span>Imposta Data Ritiro in Sede</span>
 </button>

 {order.status !== 'completato' && (
 <button
 type="button"
 onClick={() => {
 updateAlbumOrder(order.id, { status: 'completato' });
 setOrderActionNotice(`Ordine #${order.orderCode} segnato come ritirato con successo.`);
 setTimeout(() => setOrderActionNotice(null), 4000);
 }}
 className="px-3 py-1.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 font-mono text-xs cursor-pointer"
 >
 Segna come Ritirato
 </button>
 )}
 </>
 )}

 </div>

 {/* Right Action: Delete */}
 <div>
 <button
 type="button"
 onClick={() => {
 if (window.confirm(`Sei sicuro di voler eliminare l'ordine #${order.orderCode}?`)) {
 deleteAlbumOrder(order.id);
 }
 }}
 className="p-1.5 rounded-sm bg-[#0A0A0A] hover:bg-red-950/60 text-[#888885] hover:text-red-400 border border-white/[0.12] transition-colors cursor-pointer"
 title="Elimina ordine"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </button>
 </div>

 </div>

 {/* Inline Modal/Editor: Assign Tracking Number */}
 {editingTrackingId === order.id && (
 <div className="mt-3 p-4 rounded-sm bg-black border border-red-700/60 space-y-3 animate-in fade-in duration-150">
 <div className="flex items-center justify-between text-xs font-mono font-bold text-[#EDEDEB]">
 <span>ASSEGNA NUMERO DI TRACCIAMENTO — ORDINE #{order.orderCode}</span>
 <button onClick={() => setEditingTrackingId(null)} className="text-[#888885] hover:text-[#EDEDEB]">✕</button>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
 <div className="sm:col-span-2">
 <label className="block text-[10px] font-mono text-[#888885] uppercase mb-1">Numero di Tracciamento *</label>
 <input
 type="text"
 placeholder="es. POSTE-IT-98234129 o 1Z9999999999999999"
 value={trackingNumberInput}
 onChange={(e) => setTrackingNumberInput(e.target.value)}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] font-mono focus:border-red-500 focus:outline-none"
 />
 </div>

 <div>
 <label className="block text-[10px] font-mono text-[#888885] uppercase mb-1">Corriere</label>
 <select
 value={trackingCarrierInput}
 onChange={(e) => setTrackingCarrierInput(e.target.value)}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] font-mono focus:border-red-500 focus:outline-none"
 >
 <option value="Poste Italiane SDA">Poste Italiane SDA</option>
 <option value="GLS Express">GLS Express</option>
 <option value="DHL Express">DHL Express</option>
 <option value="BRT Bartolini">BRT Bartolini</option>
 <option value="UPS Express">UPS Express</option>
 </select>
 </div>
 </div>

 <div className="flex items-center justify-end gap-2 pt-1">
 <button
 type="button"
 onClick={() => setEditingTrackingId(null)}
 className="px-3 py-1.5 rounded-sm bg-[#1C1C1C] text-[#888885] text-xs font-mono"
 >
 Annulla
 </button>
 <button
 type="button"
 onClick={() => {
 if (!trackingNumberInput.trim()) return;
 setAlbumOrderTracking(order.id, trackingNumberInput.trim(), trackingCarrierInput);
 setEditingTrackingId(null);
 setOrderActionNotice(`Numero di tracciamento #${trackingNumberInput.trim()} assegnato all'ordine #${order.orderCode} e stato aggiornato a SPEDITO.`);
 setTimeout(() => setOrderActionNotice(null), 4000);
 }}
 className="px-4 py-1.5 rounded-sm bg-red-700 hover:bg-red-600 text-[#EDEDEB] font-mono text-xs font-bold uppercase tracking-wider"
 >
 Salva & Segna come Spedito
 </button>
 </div>
 </div>
 )}

 {/* Inline Modal/Editor: Set Local Pickup Readiness */}
 {editingPickupId === order.id && (
 <div className="mt-3 p-4 rounded-sm bg-black border border-[#FF4D00]/60 space-y-3 animate-in fade-in duration-150">
 <div className="flex items-center justify-between text-xs font-mono font-bold text-[#EDEDEB]">
 <span>IMPOSTA QUANDO È POSSIBILE IL RITIRO PRESSO LO STUDIO — ORDINE #{order.orderCode}</span>
 <button onClick={() => setEditingPickupId(null)} className="text-[#888885] hover:text-[#EDEDEB]">✕</button>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 <div>
 <label className="block text-[10px] font-mono text-[#888885] uppercase mb-1">Data Disponibilità Ritiro *</label>
 <input
 type="date"
 value={pickupDateInput}
 onChange={(e) => setPickupDateInput(e.target.value)}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] font-mono focus:border-[#FF4D00] focus:outline-none"
 />
 </div>

 <div>
 <label className="block text-[10px] font-mono text-[#888885] uppercase mb-1">Fascia Oraria Ritiro</label>
 <input
 type="text"
 placeholder="es. 10:00 - 20:00 (Lunedì - Sabato)"
 value={pickupTimeSlotInput}
 onChange={(e) => setPickupTimeSlotInput(e.target.value)}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] font-mono focus:border-[#FF4D00] focus:outline-none"
 />
 </div>
 </div>

 <div className="flex items-center justify-end gap-2 pt-1">
 <button
 type="button"
 onClick={() => setEditingPickupId(null)}
 className="px-3 py-1.5 rounded-sm bg-[#1C1C1C] text-[#888885] text-xs font-mono"
 >
 Annulla
 </button>
 <button
 type="button"
 onClick={() => {
 setAlbumOrderPickupReady(order.id, pickupDateInput, pickupTimeSlotInput);
 setEditingPickupId(null);
 setOrderActionNotice(`Ritiro in sede confermato per l'ordine #${order.orderCode}: disponibile dal ${pickupDateInput} ore ${pickupTimeSlotInput}.`);
 setTimeout(() => setOrderActionNotice(null), 4000);
 }}
 className="px-4 py-1.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-mono text-xs font-bold uppercase tracking-wider"
 >
 Conferma Disponibilità Ritiro in Studio
 </button>
 </div>
 </div>
 )}

 </div>
 ));
 })()}
 </div>

 </div>
 )}

 {/* TAB: GESTIONE PLUGIN BUG REPORTS (SOLO MASTER ACCOUNT) */}
 {activeTab === 'plugin_bug_reports' && (
 <div className="space-y-6 animate-in fade-in duration-200">
 
 {/* Action notification banner */}
 {bugActionNotice && (
 <div className="p-4 rounded-sm bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-mono text-xs flex items-center justify-between">
 <span>{bugActionNotice}</span>
 <button 
 type="button" 
 onClick={() => setBugActionNotice(null)}
 className="text-emerald-400 hover:text-[#EDEDEB]"
 >
 ✕
 </button>
 </div>
 )}

 {/* Header Title & Subtitle */}
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/[0.12] pb-5">
 <div>
 <div className="flex items-center gap-2 mb-1">
 <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 font-bold px-2 py-0.5 rounded-sm bg-red-950/80 border border-red-700/60">
 LABORATORIO DSP 171 • BUG TRACKER
 </span>
 {pluginBugReports.filter(b => b.status !== 'risolto').length > 0 && (
 <span className="text-[10px] font-mono uppercase tracking-wider text-[#FF4D00] font-bold px-2 py-0.5 rounded-sm bg-[#FF4D00]/20 border border-[#FF4D00]/40 animate-pulse">
 ● {pluginBugReports.filter(b => b.status !== 'risolto').length} Segnalazioni Attive
 </span>
 )}
 </div>
 <h2 className="text-xl sm:text-2xl font-heading font-black text-[#EDEDEB]">
 Plugin Bug Reports & Feedback Tecnico
 </h2>
 <p className="text-xs text-[#888885] font-mono">
 Gestisci le anomalie segnalate dagli utenti nei plugin 171 Studio. Imposta lo stato, comunica note e pianifica le patch di rilascio.
 </p>
 </div>
 </div>

 {/* Statistics summary row */}
 <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] shadow-lg">
 <span className="text-[10px] font-mono uppercase text-[#888885] block mb-1">Totale Segnalazioni</span>
 <div className="text-2xl font-heading font-black text-[#EDEDEB]">{pluginBugReports.length}</div>
 <div className="text-[10px] font-mono text-[#888885] mt-1">Tutti i report inviati</div>
 </div>

 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] shadow-lg">
 <span className="text-[10px] font-mono uppercase text-[#FF4D00] block mb-1">Da Esaminare</span>
 <div className="text-2xl font-heading font-black text-[#FF4D00]">
 {pluginBugReports.filter(b => b.status === 'aperto').length}
 </div>
 <div className="text-[10px] font-mono text-[#FF4D00] mt-1">Nuovi report non letti</div>
 </div>

 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] shadow-lg">
 <span className="text-[10px] font-mono uppercase text-[#FF4D00] block mb-1">In Esame</span>
 <div className="text-2xl font-heading font-black text-[#FF4D00]">
 {pluginBugReports.filter(b => b.status === 'in_esame').length}
 </div>
 <div className="text-[10px] font-mono text-[#888885] mt-1">In analisi da Igor Rozanov</div>
 </div>

 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12] shadow-lg">
 <span className="text-[10px] font-mono uppercase text-emerald-400 block mb-1">Risolti / Patch</span>
 <div className="text-2xl font-heading font-black text-emerald-300">
 {pluginBugReports.filter(b => b.status === 'risolto').length}
 </div>
 <div className="text-[10px] font-mono text-emerald-400/80 mt-1">Bug risolti o fixati</div>
 </div>

 <div className={`p-4 rounded-sm border shadow-lg ${
 pluginBugReports.some(b => b.severity === 'critica' && b.status !== 'risolto')
 ? 'bg-red-950/40 border-red-600/70'
 : 'bg-[#141414] border-white/[0.12]'
 }`}>
 <span className="text-[10px] font-mono uppercase text-red-400 block mb-1 font-bold">Critici (Crash DAW)</span>
 <div className="text-2xl font-heading font-black text-red-400">
 {pluginBugReports.filter(b => b.severity === 'critica').length}
 </div>
 <div className="text-[10px] font-mono text-[#888885] mt-1">
 {pluginBugReports.filter(b => b.severity === 'critica' && b.status !== 'risolto').length} ancora aperti
 </div>
 </div>
 </div>

 {/* Filters & Search Bar */}
 <div className="p-4 sm:p-5 rounded-sm bg-[#141414] border border-white/[0.12] flex flex-col sm:flex-row items-center justify-between gap-4">
 <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
 {[
 { id: 'all', label: `Tutti (${pluginBugReports.length})` },
 { id: 'aperti', label: `Aperti (${pluginBugReports.filter(b => b.status === 'aperto').length})` },
 { id: 'in_esame', label: `In Esame (${pluginBugReports.filter(b => b.status === 'in_esame').length})` },
 { id: 'risolti', label: `Risolti (${pluginBugReports.filter(b => b.status === 'risolto').length})` },
 { id: 'critici', label: `Critici / Crash (${pluginBugReports.filter(b => b.severity === 'critica').length})` },
 ].map((f) => (
 <button
 key={f.id}
 type="button"
 onClick={() => setBugReportFilter(f.id as typeof bugReportFilter)}
 className={`px-3 py-1.5 rounded-sm text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
 bugReportFilter === f.id
 ? 'bg-red-700 text-[#EDEDEB] font-bold shadow-md'
 : 'bg-[#0A0A0A] text-[#888885] hover:text-[#EDEDEB] border border-white/[0.12]'
 }`}
 >
 {f.label}
 </button>
 ))}
 </div>

 <div className="relative w-full sm:w-64">
 <Search className="w-4 h-4 text-[#888885] absolute left-3 top-1/2 -translate-y-1/2" />
 <input
 type="text"
 placeholder="Cerca plugin, utente, DAW..."
 value={bugReportSearch}
 onChange={(e) => setBugReportSearch(e.target.value)}
 className="w-full pl-9 pr-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-red-500 focus:outline-none"
 />
 </div>
 </div>

 {/* Bug Reports Cards List */}
 <div className="space-y-4">
 {(() => {
 const filtered = pluginBugReports.filter((report) => {
 if (bugReportFilter === 'aperti' && report.status !== 'aperto') return false;
 if (bugReportFilter === 'in_esame' && report.status !== 'in_esame') return false;
 if (bugReportFilter === 'risolti' && report.status !== 'risolto') return false;
 if (bugReportFilter === 'critici' && report.severity !== 'critica') return false;

 if (bugReportSearch.trim()) {
 const q = bugReportSearch.toLowerCase().trim();
 return (
 report.pluginName.toLowerCase().includes(q) ||
 report.userName.toLowerCase().includes(q) ||
 report.userEmail.toLowerCase().includes(q) ||
 report.dawUsed.toLowerCase().includes(q) ||
 report.operatingSystem.toLowerCase().includes(q) ||
 report.description.toLowerCase().includes(q)
 );
 }
 return true;
 });

 if (filtered.length === 0) {
 return (
 <div className="p-12 text-center rounded-sm bg-[#141414] border border-white/[0.12] space-y-3">
 <Bug className="w-12 h-12 text-[#666663] mx-auto" />
 <h4 className="text-lg font-heading font-bold text-[#EDEDEB]">Nessuna segnalazione trovata</h4>
 <p className="text-xs text-[#888885] max-w-md mx-auto">
 Non ci sono bug report con i filtri selezionati. I report inviati dagli artisti appariranno qui con tutte le informazioni tecniche.
 </p>
 </div>
 );
 }

 return filtered.map((report) => (
 <div
 key={report.id}
 className="p-5 sm:p-6 rounded-sm bg-[#141414] border border-white/[0.12] hover:border-red-800/50 transition-all shadow-xl space-y-4"
 >
 {/* Top Bar: Plugin, Badges & Timestamp */}
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.12]">
 <div className="flex items-center gap-3">
 <span className="text-xs font-mono font-bold text-[#EDEDEB] bg-red-950/80 px-3 py-1 rounded-sm border border-red-700/60">
 {report.pluginName}
 </span>
 <span className="text-xs font-mono text-[#888885]">
 {new Date(report.createdAt).toLocaleString('it-IT')}
 </span>
 </div>

 <div className="flex flex-wrap items-center gap-2">
 {/* Format & DAW */}
 <span className="px-2.5 py-1 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider bg-[#0A0A0A] text-[#EDEDEB]/80 border border-white/[0.12]">
 {report.format || 'VST3'} • {report.dawUsed}
 </span>

 {/* Severity Badge */}
 <span className={`px-2.5 py-1 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider ${
 report.severity === 'critica'
 ? 'bg-red-950 text-red-300 border border-red-600'
 : report.severity === 'media'
 ? 'bg-[#FF4D00]/10 text-[#FF4D00] border border-[#FF4D00]'
 : 'bg-blue-950 text-blue-300 border border-blue-600'
 }`}>
 Gravità: {report.severity}
 </span>

 {/* Status Badge */}
 <span className={`px-2.5 py-1 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider ${
 report.status === 'risolto'
 ? 'bg-emerald-950 text-emerald-300 border border-emerald-600'
 : report.status === 'in_esame'
 ? 'bg-[#1C1C1C] text-[#FF4D00] border border-[#FF4D00]/40'
 : 'bg-[#FF4D00]/10 text-[#FF4D00] border border-[#FF4D00]'
 }`}>
 {report.status === 'risolto' && '✓ Risolto / Patch Pronta'}
 {report.status === 'in_esame' && '⏳ In Esame nel Lab'}
 {report.status === 'aperto' && '● Aperto / Da Esaminare'}
 {report.status === 'archiviato' && 'Archiviato'}
 </span>
 </div>
 </div>

 {/* Body: User Details & Technical Environment */}
 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-1">
 <span className="text-[10px] text-[#888885] uppercase tracking-wider block font-bold">SEGNALATO DA:</span>
 <div className="text-[#EDEDEB] font-bold text-sm">{report.userName}</div>
 <div className="text-[#EDEDEB]/80 flex items-center gap-1.5">
 <span>{report.userEmail}</span>
 <a
 href={`mailto:${report.userEmail}?subject=${encodeURIComponent(`171 Studio - Riscontro su Bug Report ${report.pluginName}`)}`}
 className="text-[#FF4D00] hover:text-[#EDEDEB]"
 title="Rispondi via email"
 >
 <Mail className="w-3.5 h-3.5" />
 </a>
 </div>
 </div>

 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-1">
 <span className="text-[10px] text-[#888885] uppercase tracking-wider block font-bold">AMBIENTE TECNICO:</span>
 <div className="text-[#EDEDEB]">OS: <strong className="text-[#FF4D00]">{report.operatingSystem}</strong></div>
 <div className="text-[#EDEDEB]/80">DAW: <strong className="text-[#EDEDEB]">{report.dawUsed}</strong></div>
 <div className="text-[#888885]">Formato: {report.format || 'VST3 (64-bit)'}</div>
 </div>

 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-1">
 <span className="text-[10px] text-[#888885] uppercase tracking-wider block font-bold">PRIORITÀ SVILUPPO:</span>
 <div className={`text-base font-bold font-heading ${
 report.severity === 'critica' ? 'text-red-400' : report.severity === 'media' ? 'text-[#FF4D00]' : 'text-blue-400'
 }`}>
 {report.severity === 'critica' ? 'Priorità Alta (Crash DAW)' : report.severity === 'media' ? 'Priorità Media (Audio Glitch)' : 'Priorità Bassa (GUI/Typo)'}
 </div>
 <div className="text-[10px] text-[#888885]">ID Report: #{report.id}</div>
 </div>
 </div>

 {/* Anomaly Description ("Che cosa succedeva") */}
 <div className="p-4 rounded-sm bg-black/60 border border-white/[0.12] space-y-2 text-xs font-mono">
 <span className="text-[10px] text-[#888885] uppercase tracking-wider block font-bold">
 CHE COSA SUCCEDEVA (DESCRIZIONE):
 </span>
 <p className="text-[#EDEDEB] leading-relaxed whitespace-pre-wrap">
 {report.description}
 </p>

 {report.stepsToReproduce && (
 <div className="mt-2 pt-2 border-t border-white/[0.12] text-[11px] text-[#888885]">
 <span className="text-[10px] uppercase font-bold text-[#EDEDEB]/80 block mb-1">
 Passaggi per riprodurre:
 </span>
 <div className="whitespace-pre-wrap bg-[#0A0A0A] p-2.5 rounded-sm border border-white/[0.12]">
 {report.stepsToReproduce}
 </div>
 </div>
 )}
 </div>

 {/* Admin Notes Section */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/30 space-y-2 text-xs font-mono">
 <div className="flex items-center justify-between">
 <span className="text-[10px] font-bold text-[#FF4D00] uppercase tracking-wider">
 NOTE DELLO SVILUPPATORE 171 STUDIO (VISIBILI AL CLIENTE):
 </span>
 {editingAdminNotesId !== report.id && (
 <button
 type="button"
 onClick={() => {
 setEditingAdminNotesId(report.id);
 setAdminNotesInput(report.adminNotes || '');
 }}
 className="text-[11px] text-[#FF4D00] hover:text-[#EDEDEB] flex items-center gap-1 cursor-pointer"
 >
 <Edit3 className="w-3 h-3" />
 <span>{report.adminNotes ? 'Modifica Nota' : 'Aggiungi Nota'}</span>
 </button>
 )}
 </div>

 {editingAdminNotesId === report.id ? (
 <div className="space-y-2 pt-1">
 <textarea
 rows={2}
 value={adminNotesInput}
 onChange={(e) => setAdminNotesInput(e.target.value)}
 placeholder="es. Bug confermato in riproduzione su FL Studio 21. Fix implementato nel branch release, patch disponibile nel prossimo aggiornamento..."
 className="w-full px-3 py-2 rounded-sm bg-black border border-white/[0.12] text-[#EDEDEB] text-xs outline-none focus:border-[#FF4D00] resize-none"
 />
 <div className="flex items-center gap-2 justify-end">
 <button
 type="button"
 onClick={() => setEditingAdminNotesId(null)}
 className="px-3 py-1 rounded-sm bg-[#1C1C1C] text-[#EDEDEB]/80 text-xs cursor-pointer hover:bg-[#262626]"
 >
 Annulla
 </button>
 <button
 type="button"
 onClick={() => {
 updatePluginBugReportStatus(report.id, report.status, adminNotesInput.trim());
 setEditingAdminNotesId(null);
 setBugActionNotice(`Nota sviluppatore salvata per il report #${report.id}.`);
 setTimeout(() => setBugActionNotice(null), 4000);
 }}
 className="px-3 py-1 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-bold text-xs cursor-pointer"
 >
 Salva Nota
 </button>
 </div>
 </div>
 ) : (
 <p className="text-[#EDEDEB]/80 italic text-[11px]">
 {report.adminNotes || 'Nessuna nota tecnica ancora inserita.'}
 </p>
 )}
 </div>

 {/* Actions Bar */}
 <div className="pt-2 border-t border-white/[0.12] flex flex-wrap items-center justify-between gap-3">
 <div className="flex flex-wrap items-center gap-2">
 {/* Reward button for verified bug */}
 {report.rewardGranted ? (
 <div className="px-3 py-1.5 rounded-sm bg-emerald-950/40 border border-emerald-500/70 text-emerald-300 font-mono text-xs font-bold flex items-center gap-1.5 shadow-md">
 <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
 <span>Ricompensa Assegnata: Buono {report.rewardVoucherCode} (-25€) & Badge Bug Hunter</span>
 </div>
 ) : (
 <button
 type="button"
 onClick={() => {
 if (window.confirm(`Vuoi approvare questo bug come "Problema Reale Verificato" e assegnare all'account ${report.userEmail} un Voucher da 25€, il Badge Tester Certificato e la licenza gratuita a vita dei futuri plugin?`)) {
 const res = verifyPluginBugReportAndReward(report.id, 25);
 if (res.success) {
 setBugActionNotice(res.message);
 setTimeout(() => setBugActionNotice(null), 6000);
 }
 }
 }}
 className="px-3.5 py-1.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-mono text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-lg "
 >
 <Sparkles className="w-3.5 h-3.5 text-black" />
 <span>Approva Feedback Verificato & Assegna Ricompensa (25€ + Badge)</span>
 </button>
 )}

 {report.status !== 'in_esame' && (
 <button
 type="button"
 onClick={() => {
 updatePluginBugReportStatus(report.id, 'in_esame');
 setBugActionNotice(`Report #${report.id} segnato come "In Esame".`);
 setTimeout(() => setBugActionNotice(null), 4000);
 }}
 className="px-3 py-1.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md"
 >
 <span>Segna In Esame</span>
 </button>
 )}

 {report.status !== 'risolto' && (
 <button
 type="button"
 onClick={() => {
 updatePluginBugReportStatus(report.id, 'risolto');
 setBugActionNotice(`Report #${report.id} segnato come "Risolto".`);
 setTimeout(() => setBugActionNotice(null), 4000);
 }}
 className="px-3 py-1.5 rounded-sm bg-emerald-600 hover:bg-emerald-500 text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md"
 >
 <Check className="w-3.5 h-3.5" />
 <span>Segna Risolto</span>
 </button>
 )}

 {report.status === 'risolto' && (
 <button
 type="button"
 onClick={() => {
 updatePluginBugReportStatus(report.id, 'aperto');
 setBugActionNotice(`Report #${report.id} riaperto.`);
 setTimeout(() => setBugActionNotice(null), 4000);
 }}
 className="px-3 py-1.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
 >
 <span>Riapri Segnalazione</span>
 </button>
 )}

 {report.status !== 'archiviato' && (
 <button
 type="button"
 onClick={() => {
 updatePluginBugReportStatus(report.id, 'archiviato');
 setBugActionNotice(`Report #${report.id} archiviato.`);
 setTimeout(() => setBugActionNotice(null), 4000);
 }}
 className="px-3 py-1.5 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] text-[#888885] hover:text-[#EDEDEB] border border-white/[0.12] font-mono text-xs cursor-pointer"
 >
 <span>Archivia</span>
 </button>
 )}
 </div>

 <button
 type="button"
 onClick={() => {
 if (window.confirm(`Sei sicuro di voler eliminare la segnalazione #${report.id}?`)) {
 deletePluginBugReport(report.id);
 setBugActionNotice(`Report #${report.id} eliminato.`);
 setTimeout(() => setBugActionNotice(null), 4000);
 }
 }}
 className="p-2 rounded-sm bg-[#0A0A0A] hover:bg-red-950/60 text-[#888885] hover:text-red-400 border border-white/[0.12] transition-colors cursor-pointer"
 title="Elimina bug report"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 </div>

 </div>
 ));
 })()}
 </div>

 </div>
 )}

 {/* TAB: GESTIONE DONAZIONI PLUGIN & EARLY SUPPORTERS (SOLO MASTER ACCOUNT) */}
 {activeTab === 'plugin_donations' && (
 <div className="space-y-6 animate-in fade-in duration-200">
 
 {/* Action notification banner */}
 {donationActionNotice && (
 <div className="p-4 rounded-sm bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-mono text-xs flex items-center justify-between">
 <span>{donationActionNotice}</span>
 <button 
 type="button" 
 onClick={() => setDonationActionNotice(null)}
 className="text-emerald-400 hover:text-[#EDEDEB] font-bold ml-4"
 >
 Chiudi
 </button>
 </div>
 )}

 {/* Header & Controls */}
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <div className="flex items-center gap-2">
 <Heart className="w-5 h-5 text-[#FF4D00] fill-[#FF4D00]" />
 <h3 className="text-xl font-heading font-bold text-[#EDEDEB]">
 Donazioni Plugin & Early Supporters
 </h3>
 </div>
 <p className="text-xs text-[#888885] font-mono mt-1">
 Monitoraggio transazioni PayPal, registrazione donazioni e sblocco Lifetime Pass (&ge; 20€) per 171PluginInnovation.
 </p>
 </div>

 <div className="flex flex-wrap items-center gap-2">
 <span className="text-xs font-mono text-[#FF4D00] px-3 py-1.5 rounded-sm bg-[#FF4D00]/10 border border-[#FF4D00]/30">
 PayPal: <strong>{siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL}</strong>
 </span>
 </div>
 </div>

 {/* 4 Stats Cards */}
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12]">
 <span className="text-[10px] font-mono uppercase text-[#888885] block mb-1">Totale Donazioni</span>
 <span className="text-2xl font-heading font-black text-[#EDEDEB]">{pluginDonations.length}</span>
 <span className="text-[10px] font-mono text-[#888885] block mt-0.5">Tutti i record registrati</span>
 </div>

 <div className="p-4 rounded-sm bg-[#141414] border border-[#FF4D00]/40">
 <span className="text-[10px] font-mono uppercase text-[#FF4D00] block mb-1">🌟 Early Supporters (&ge;20€)</span>
 <span className="text-2xl font-heading font-black text-[#FF4D00]">
 {(() => {
 const emails = Array.from(new Set(pluginDonations.map(d => (d.userEmail || '').trim().toLowerCase()).filter(Boolean)));
 const cumulativeQualifiers = emails.filter(email => {
 const sum = pluginDonations
 .filter(d => (d.userEmail || '').trim().toLowerCase() === email && (d.status === 'convalidata' || d.paymentStatus === 'saldato'))
 .reduce((s, d) => s + d.amount, 0);
 return sum >= 20;
 }).length;
 const directPasses = pluginDonations.filter(d => d.isEarlySupporterPass && (d.status === 'convalidata' || d.paymentStatus === 'saldato')).length;
 return Math.max(cumulativeQualifiers, directPasses);
 })()}
 </span>
 <span className="text-[10px] font-mono text-[#FF4D00] block mt-0.5">Con Lifetime Pass a vita (cumulati &ge;20€)</span>
 </div>

 <div className="p-4 rounded-sm bg-[#141414] border border-emerald-500/40">
 <span className="text-[10px] font-mono uppercase text-emerald-400 block mb-1">Convalidate (Saldate)</span>
 <span className="text-2xl font-heading font-black text-emerald-400">
 {pluginDonations.filter(d => d.status === 'convalidata' || d.paymentStatus === 'saldato').length}
 </span>
 <span className="text-[10px] font-mono text-emerald-300 block mt-0.5">Pagamento verificato</span>
 </div>

 <div className="p-4 rounded-sm bg-[#141414] border border-white/[0.12]">
 <span className="text-[10px] font-mono uppercase text-[#888885] block mb-1">Incasso Donazioni Totale</span>
 <span className="text-2xl font-heading font-black text-[#EDEDEB]">
 €{pluginDonations
 .filter(d => d.status === 'convalidata' || d.paymentStatus === 'saldato')
 .reduce((sum, d) => sum + d.amount, 0)
 .toFixed(2)}
 </span>
 <span className="text-[10px] font-mono text-[#888885] block mt-0.5">Ricevuti su PayPal</span>
 </div>
 </div>

 {/* Filters & Search */}
 <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-sm bg-[#141414] border border-white/[0.12]">
 <div className="flex flex-wrap items-center gap-2">
 {[
 { id: 'all', label: `Tutte (${pluginDonations.length})` },
 { id: 'early_supporters', label: `Early Supporters (${pluginDonations.filter(d => d.isEarlySupporterPass || d.amount >= 20).length})` },
 { id: 'convalidate', label: `Convalidate (${pluginDonations.filter(d => d.status === 'convalidata' || d.paymentStatus === 'saldato').length})` },
 { id: 'in_attesa', label: `In Attesa (${pluginDonations.filter(d => d.status === 'in_attesa_pagamento' && d.paymentStatus !== 'saldato').length})` },
 ].map((filterTab) => (
 <button
 key={filterTab.id}
 type="button"
 onClick={() => setDonationFilter(filterTab.id as typeof donationFilter)}
 className={`px-3 py-1.5 rounded-sm font-mono text-xs uppercase tracking-wider transition-all cursor-pointer ${
 donationFilter === filterTab.id
 ? 'bg-[#FF4D00] text-black font-bold shadow-md'
 : 'bg-[#0A0A0A] text-[#888885] hover:text-[#EDEDEB] border border-white/[0.12]'
 }`}
 >
 {filterTab.label}
 </button>
 ))}
 </div>

 <div className="relative w-full sm:w-64">
 <Search className="w-3.5 h-3.5 text-[#888885] absolute left-3 top-1/2 -translate-y-1/2" />
 <input
 type="text"
 value={donationSearch}
 onChange={(e) => setDonationSearch(e.target.value)}
 placeholder="Cerca per codice, email, TX..."
 className="w-full pl-8 pr-3 py-1.5 rounded-sm bg-black border border-white/[0.12] text-[#EDEDEB] font-mono text-xs focus:border-[#FF4D00] focus:outline-none"
 />
 </div>
 </div>

 {/* Donations List */}
 <div className="space-y-3">
 {(() => {
 const filtered = pluginDonations.filter((don) => {
 if (donationFilter === 'early_supporters' && !don.isEarlySupporterPass && don.amount < 20) return false;
 if (donationFilter === 'convalidate' && don.status !== 'convalidata' && don.paymentStatus !== 'saldato') return false;
 if (donationFilter === 'in_attesa' && (don.status === 'convalidata' || don.paymentStatus === 'saldato')) return false;

 if (donationSearch.trim()) {
 const q = donationSearch.toLowerCase();
 const matchCode = don.donationCode.toLowerCase().includes(q);
 const matchEmail = don.userEmail.toLowerCase().includes(q);
 const matchName = don.userName.toLowerCase().includes(q);
 const matchTx = (don.paypalTransactionId || '').toLowerCase().includes(q);
 if (!matchCode && !matchEmail && !matchName && !matchTx) return false;
 }

 return true;
 });

 if (filtered.length === 0) {
 return (
 <div className="p-8 rounded-sm bg-[#141414] border border-white/[0.12] text-center font-mono text-xs text-[#888885]">
 Nessuna donazione trovata per i filtri selezionati.
 </div>
 );
 }

 return filtered.map((don) => {
 const isSaldato = don.status === 'convalidata' || don.paymentStatus === 'saldato';
 const userCleanEmail = (don.userEmail || '').trim().toLowerCase();
 const donorConfirmed = pluginDonations.filter(
 (d) => (d.userEmail || '').trim().toLowerCase() === userCleanEmail && (d.status === 'convalidata' || d.paymentStatus === 'saldato')
 );
 const donorCumulativeSum = donorConfirmed.reduce((sum, d) => sum + d.amount, 0);
 const isEarly = don.isEarlySupporterPass || don.amount >= 20 || donorCumulativeSum >= 20;

 return (
 <div
 key={don.id}
 className={`p-4 sm:p-5 rounded-sm border transition-all text-xs font-mono space-y-3 ${
 isSaldato
 ? 'bg-[#141414] border-white/[0.12]'
 : 'bg-[#141414] border-[#FF4D00]/60'
 }`}
 >
 <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.12] pb-2.5">
 <div className="flex items-center gap-2">
 <span className="font-bold text-[#EDEDEB] text-sm">#{don.donationCode}</span>
 <span className="text-[#888885] text-[11px]">
 {new Date(don.createdAt).toLocaleString('it-IT')}
 </span>
 {isEarly && (
 <span className="px-2 py-0.5 rounded-sm bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40 text-[9px] font-black uppercase">
 🌟 Early Supporter (Lifetime Pass)
 </span>
 )}
 </div>

 <div className="flex items-center gap-2">
 <span className="text-base font-heading font-black text-[#EDEDEB]">
 €{don.amount.toFixed(2)}
 </span>
 <span
 className={`px-2.5 py-0.5 rounded-sm text-[10px] font-bold uppercase border ${
 isSaldato
 ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/60'
 : 'bg-[#FF4D00]/10 text-[#FF4D00] border-[#FF4D00]/60'
 }`}
 >
 {isSaldato ? '✓ Saldato / Convalidato' : '● In Attesa Convalida'}
 </span>
 </div>
 </div>

 <div className="flex flex-wrap items-center justify-between gap-2 text-[#EDEDEB]/80">
 <div>
 <span className="text-[#888885] text-[10px] uppercase block">Donatore:</span>
 <strong className="text-[#EDEDEB]">{don.userName}</strong> ({don.userEmail})
 </div>
 <div className="text-right">
 <span className="text-[#888885] text-[10px] uppercase block">Totale Cumulato Utente:</span>
 <span className="text-[#FF4D00] font-bold">€{donorCumulativeSum.toFixed(2)}</span>
 <span className="text-[#888885] text-[11px]"> / €20.00 ({donorConfirmed.length} saldate)</span>
 </div>
 </div>

 {don.notes && (
 <div className="text-[#888885] italic text-[11px] bg-black/40 p-2 rounded-sm border border-white/[0.12]">
 "{don.notes}"
 </div>
 )}

 {/* Transaction Details or Quick Verification for Master */}
 <div className="pt-2 border-t border-white/[0.12] flex flex-wrap items-center justify-between gap-3">
 {isSaldato ? (
 <div className="flex flex-wrap items-center gap-3 text-[11px]">
 <span className="text-[#888885]">
 TX PayPal: <strong className="text-emerald-400 font-mono">{don.paypalTransactionId || 'VERIFICATA'}</strong>
 </span>
 {don.paypalPaidAt && (
 <span className="text-[#888885]">
 (Convalidata: {new Date(don.paypalPaidAt).toLocaleString('it-IT')})
 </span>
 )}
 </div>
 ) : (
 <div className="flex-1 flex flex-wrap items-center gap-2">
 <input
 type="text"
 placeholder="Codice Transazione PayPal (es. 9XY81742...)"
 value={verifyingDonationId === don.id ? manualDonationTxInput : ''}
 onFocus={() => {
 setVerifyingDonationId(don.id);
 setManualDonationTxInput('');
 }}
 onChange={(e) => {
 setVerifyingDonationId(don.id);
 setManualDonationTxInput(e.target.value);
 }}
 className="px-3 py-1.5 rounded-sm bg-black border border-white/[0.12] text-[#EDEDEB] text-xs font-mono focus:border-[#FF4D00] focus:outline-none min-w-[240px]"
 />
 <button
 type="button"
 onClick={() => {
 const tx = (verifyingDonationId === don.id ? manualDonationTxInput : '').trim();
 try {
 const confirmed = confirmPluginDonationPayPal(don.id, tx || undefined, don.amount);
 if (confirmed) {
 setDonationActionNotice(
 `Donazione #${don.donationCode} convalidata con successo! ${confirmed.isEarlySupporterPass ? 'Badge Early Supporter Lifetime Pass attivato sul profilo.' : ''}`
 );
 setTimeout(() => setDonationActionNotice(null), 5000);
 setVerifyingDonationId(null);
 setManualDonationTxInput('');
 }
 } catch (err: any) {
 alert(err.message || 'Errore nella convalida della donazione.');
 }
 }}
 className="px-3 py-1.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-bold text-xs uppercase cursor-pointer"
 >
 Convalida Saldo & Assegna Badge
 </button>
 </div>
 )}

 <button
 type="button"
 onClick={() => {
 if (window.confirm(`Sei sicuro di voler eliminare la donazione #${don.donationCode}?`)) {
 deletePluginDonation(don.id);
 setDonationActionNotice(`Donazione #${don.donationCode} eliminata.`);
 setTimeout(() => setDonationActionNotice(null), 4000);
 }
 }}
 className="p-2 rounded-sm bg-[#0A0A0A] hover:bg-red-950/60 text-[#888885] hover:text-red-400 border border-white/[0.12] transition-colors cursor-pointer"
 title="Elimina donazione"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 </div>
 </div>
 );
 });
 })()}
 </div>

 </div>
 )}

 {/* TAB 4: STORICO & ARCHIVIO COMPLETO SESSIONI */}
 {activeTab === 'history' && (
 <div className="space-y-6">
 {/* Header & Controls */}
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <div className="flex items-center gap-2">
 <Archive className="w-5 h-5 text-[#FF4D00]" />
 <h3 className="text-xl font-heading font-bold text-[#EDEDEB]">
 Storico & Archivio Completo Sessioni
 </h3>
 </div>
 <p className="text-xs text-[#888885] font-mono mt-1">
 Tutte le sessioni confermate, completate o annullate con riepilogo dati cliente, tracking PayPal e sincronizzazione con Google Calendar di 171 Studio.
 </p>
 </div>

 <div className="flex flex-wrap items-center gap-2">
 <button
 type="button"
 onClick={() => setShowAddDirectSession(true)}
 className="px-4 py-2 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-extrabold text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
 >
 <Plus className="w-4 h-4" />
 <span>+ Nuova Sessione Fuori Sito</span>
 </button>

 {/* Google Calendar Connection Status Badge & Action */}
 <div className="flex items-center gap-2 bg-[#141414] p-2 rounded-sm border border-white/[0.12]">
 <div className="flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs font-mono">
 <span className={`w-2 h-2 rounded-full ${isGoogleCalendarConnected ? 'bg-emerald-400 animate-pulse' : 'bg-[#FF4D00]'}`} />
 <span className="text-[#EDEDEB]/80">
 Google Calendar: {isGoogleCalendarConnected ? 'Connesso' : 'Pronto (OAuth)'}
 </span>
 </div>

 {!isGoogleCalendarConnected && (
 <button
 type="button"
 onClick={connectGoogleCalendar}
 className="px-3 py-1 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black text-xs font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
 title="Connetti Google Calendar per abilitare la sincronizzazione automatica bidirezionale"
 >
 Connetti Calendar
 </button>
 )}
 </div>
 </div>
 </div>

 {/* Search Bar & Sub-Filters */}
 <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-sm bg-[#141414] border border-white/[0.12]">
 {/* Search Input */}
 <div className="relative flex-1">
 <Search className="w-4 h-4 text-[#888885] absolute left-3 top-1/2 -translate-y-1/2" />
 <input
 type="text"
 value={historySearch}
 onChange={(e) => setHistorySearch(e.target.value)}
 placeholder="Cerca per artista, codice ordine (#171-ORD-...), email o telefono..."
 className="w-full pl-9 pr-4 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] font-mono placeholder:text-[#666663] focus:border-[#FF4D00] outline-none"
 />
 {historySearch && (
 <button
 type="button"
 onClick={() => setHistorySearch('')}
 className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888885] hover:text-[#EDEDEB]"
 >
 <X className="w-3.5 h-3.5" />
 </button>
 )}
 </div>

 {/* Filter Pills */}
 <div className="flex items-center gap-1 bg-[#0A0A0A] p-1 rounded-sm border border-white/[0.12]">
 {(['tutte', 'confermata', 'completata', 'annullata'] as const).map((tab) => (
 <button
 key={tab}
 type="button"
 onClick={() => setHistoryFilter(tab)}
 className={`px-3 py-1 rounded-sm text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
 historyFilter === tab
 ? 'bg-[#FF4D00] text-black font-bold'
 : 'text-[#888885] hover:text-[#EDEDEB]'
 }`}
 >
 {tab === 'tutte' ? 'Tutte nello Storico' : tab}
 </button>
 ))}
 </div>
 </div>

 {/* Historical KPI Counters */}
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
 <div className="p-3 rounded-sm bg-[#141414] border border-white/[0.12]">
 <span className="text-[#888885] uppercase block">Archiviate</span>
 <span className="text-xl font-heading font-bold text-[#EDEDEB] mt-0.5 block">{historicalBookings.length}</span>
 </div>
 <div className="p-3 rounded-sm bg-[#141414] border border-white/[0.12]">
 <span className="text-emerald-500 uppercase block">Confermate</span>
 <span className="text-xl font-heading font-bold text-emerald-400 mt-0.5 block">
 {historicalBookings.filter(b => b.status === 'confermata').length}
 </span>
 </div>
 <div className="p-3 rounded-sm bg-[#141414] border border-white/[0.12]">
 <span className="text-blue-500 uppercase block">Completate</span>
 <span className="text-xl font-heading font-bold text-blue-400 mt-0.5 block">
 {historicalBookings.filter(b => b.status === 'completata').length}
 </span>
 </div>
 <div className="p-3 rounded-sm bg-[#141414] border border-white/[0.12]">
 <span className="text-[#FF4D00] uppercase block">Volume Incassi</span>
 <span className="text-xl font-heading font-bold text-[#FF4D00] mt-0.5 block">
 {historicalBookings.filter(b => b.status !== 'annullata').reduce((acc, b) => acc + (b.estimatedPrice || 0), 0)} €
 </span>
 </div>
 </div>

 {/* List of Historical Bookings */}
 {filteredHistoricalBookings.length === 0 ? (
 <div className="p-12 text-center rounded-sm bg-[#141414] border border-white/[0.12] text-[#888885] font-mono text-xs">
 {historicalBookings.length === 0 
 ? 'Nessuna sessione archiviata nello storico. Quando confermerai o annullerai una richiesta dal Desk Prenotazioni, apparirà qui con tutti i dettagli.'
 : 'Nessun risultato trovato per i filtri selezionati.'}
 </div>
 ) : (
 <div className="space-y-4">
 {filteredHistoricalBookings.map((b) => {
 const paypalCheckoutUrl = b.paypalPaymentUrl || getPayPalPaymentUrl(b.estimatedPrice, b.orderCode || b.id, siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL);
 const orderCodeDisplay = b.orderCode || `#${b.id.slice(-6).toUpperCase()}`;
 const calendarUrl = b.calendarEventUrl || getGoogleCalendarWebUrl(b);

 return (
 <div
 key={b.id}
 className="p-6 rounded-sm bg-[#141414] border border-white/[0.12] hover:border-white/[0.12] transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
 >
 <div className="space-y-2 flex-1">
 <div className="flex flex-wrap items-center gap-2.5">
 <span className="font-heading font-bold text-lg text-[#EDEDEB]">
 {b.userName}
 </span>

 <span className="px-2.5 py-0.5 rounded-md bg-[#0A0A0A] text-[#FF4D00] font-mono text-xs border border-white/[0.12] font-bold">
 {orderCodeDisplay}
 </span>

 {/* Status badge */}
 <span className={`text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-sm border ${
 b.status === 'confermata' ? 'bg-emerald-950 text-emerald-400 border-emerald-500/40' :
 b.status === 'completata' ? 'bg-blue-950 text-blue-400 border-blue-500/40' :
 'bg-red-950 text-red-400 border-red-500/40'
 }`}>
 {b.status}
 </span>

 {/* Direct Studio Session Badge */}
 {b.source === 'studio_diretto' ? (
 <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-sm border bg-[#FF4D00]/20 text-[#FF4D00] border-[#FF4D00]/40 flex items-center gap-1 font-bold">
 <Sparkles className="w-3 h-3 text-[#FF4D00]" />
 <span>DIRETTA IN STUDIO</span>
 </span>
 ) : null}

 {/* Payment badge & method */}
 <span className={`text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-sm border ${
 b.paymentStatus === 'saldato' ? 'bg-emerald-950 text-emerald-400 border-emerald-500/30' :
 b.paymentStatus === 'pagamento_in_studio' ? 'bg-[#FF4D00]/10 text-[#FF4D00] border-[#FF4D00]/30' :
 'bg-[#1C1C1C] text-[#EDEDEB]/80 border-white/[0.12]'
 }`}>
 {b.paymentStatus === 'saldato' ? '✓ Saldato' : b.paymentStatus === 'pagamento_in_studio' ? 'In Studio' : 'In attesa'}
 {b.paymentMethod && ` (${b.paymentMethod.replace('_', ' ')})`}
 </span>

 {/* Google Calendar Status badge */}
 {b.calendarSynced ? (
 <a
 href={calendarUrl}
 target="_blank"
 rel="noopener noreferrer"
 className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono hover:bg-emerald-500/30 transition-colors"
 title="Apri evento in Google Calendar"
 >
 <Calendar className="w-3 h-3 text-emerald-400" />
 <span>In Google Calendar</span>
 <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
 </a>
 ) : (
 <button
 type="button"
 onClick={() => handleSyncCalendarSingle(b)}
 disabled={syncingBookingId === b.id}
 className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-[#1C1C1C] text-[#888885] hover:text-[#FF4D00] border border-white/[0.12] hover:border-[#FF4D00]/40 text-[10px] font-mono transition-colors cursor-pointer"
 title="Sincronizza sessione su Google Calendar"
 >
 <Calendar className="w-3 h-3 text-[#FF4D00]" />
 <span>{syncingBookingId === b.id ? 'Sincronizzazione...' : 'Sincronizza Calendar'}</span>
 </button>
 )}
 </div>

 <div className="text-xs text-[#EDEDEB]/80 font-mono space-y-1">
 <p>
 <span className="text-[#888885]">Servizio / Lavorazione:</span> <strong className="text-[#FF4D00]">{b.serviceTitle}</strong>
 {b.artistProjectName && (
 <span className="text-[#888885] ml-2">[{b.artistProjectName}]</span>
 )}
 </p>
 {b.servicesRendered && b.servicesRendered.length > 0 && (
 <div className="flex flex-wrap gap-1 py-0.5">
 {b.servicesRendered.map((s, idx) => (
 <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-[#0A0A0A] text-[#FF4D00] border border-white/[0.12]">
 • {s}
 </span>
 ))}
 </div>
 )}
 <p><span className="text-[#888885]">Data & Orario:</span> <span className="text-[#EDEDEB] font-semibold">{b.date} alle {b.time}</span> ({b.hours}h di sessione)</p>
 <p><span className="text-[#888885]">Contatti:</span> <span className="text-[#EDEDEB]">{b.userEmail}</span> | <span>{b.userPhone || 'Presso 171 Studio'}</span></p>
 <p><span className="text-[#888885]">Importo Concordato / Pagato:</span> <strong className="text-emerald-400 font-bold text-sm">{b.estimatedPrice} €</strong></p>
 
 {b.cancellationReason && (
 <p className="text-red-400 bg-red-950/40 border border-red-500/30 p-2 rounded-sm">
 Motivo annullamento: {b.cancellationReason}
 </p>
 )}

 {b.processedAt && (
 <p className="text-[10px] text-[#888885] pt-1">
 Archiviata il: {new Date(b.processedAt).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })} da {b.processedBy || MASTER_EMAIL}
 </p>
 )}
 </div>
 </div>

 {/* Historical Actions */}
 <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 w-full lg:w-auto">
 <div className="flex items-center gap-2">
 {/* Open Complete Dossier */}
 <button
 type="button"
 onClick={() => setSelectedBookingDossier(b)}
 className="px-3.5 py-1.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB] hover:text-[#EDEDEB] text-xs font-mono uppercase flex items-center gap-1.5 transition-colors cursor-pointer border border-white/[0.12]"
 title="Visualizza scheda completa sessione con tutti i dettagli e opzione stampa"
 >
 <Eye className="w-3.5 h-3.5 text-[#FF4D00]" />
 <span>Scheda Completa</span>
 </button>

 {/* Re-send email */}
 <button
 type="button"
 onClick={() => sendConfirmationEmail(b.id)}
 className="px-3 py-1.5 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] text-[#EDEDEB]/80 hover:text-[#EDEDEB] text-xs font-mono uppercase flex items-center gap-1 transition-all border border-white/[0.12]"
 title="Re-invia email con codice e link PayPal all'artista"
 >
 <Mail className="w-3.5 h-3.5 text-[#FF4D00]" />
 <span>Re-invia</span>
 </button>

 {/* 1-Click Gmail Web */}
 <button
 type="button"
 onClick={() => openGmailWebCompose(b.id, 'confirmation')}
 className="px-3 py-1.5 rounded-sm bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-[#EDEDEB] border border-blue-500/40 text-xs font-mono uppercase flex items-center gap-1 transition-all cursor-pointer"
 title="Apri email di conferma già compilata su Gmail Web (1 Click)"
 >
 <Globe className="w-3.5 h-3.5 text-blue-400" />
 <span>Gmail Web</span>
 </button>

 {/* 1-Click Universal Calendar .ICS */}
 <button
 type="button"
 onClick={() => downloadBookingCalendarIcs(b.id)}
 className="p-1.5 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] text-[#EDEDEB]/80 hover:text-[#EDEDEB] border border-white/[0.12] transition-all cursor-pointer"
 title="Scarica file .ICS per Apple Calendar o Outlook"
 >
 <Download className="w-3.5 h-3.5 text-[#888885]" />
 </button>

 {/* Mark completed */}
 <button
 type="button"
 onClick={() => updateBookingStatus(b.id, b.status === 'completata' ? 'confermata' : 'completata')}
 className="px-3 py-1.5 rounded-sm bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-[#EDEDEB] border border-blue-500/40 text-xs font-mono uppercase transition-all cursor-pointer"
 title="Segna come completata o riapri"
 >
 {b.status === 'completata' ? 'Riapri' : 'Completata'}
 </button>

 {/* Cancel confirmed/completed session */}
 {b.status !== 'annullata' && (
 <button
 type="button"
 onClick={() => handleCancelFromDesk(b)}
 className="px-3 py-1.5 rounded-sm bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-[#EDEDEB] border border-red-500/40 text-xs font-mono uppercase transition-all cursor-pointer"
 title="Annulla questa sessione e segnala nello Storico"
 >
 Annulla
 </button>
 )}
 </div>

 {/* Payment & Restore actions */}
 <div className="flex items-center gap-2 pt-1">
 <button
 type="button"
 onClick={() => copyToClipboard(paypalCheckoutUrl, b.id)}
 className="px-3 py-1.5 rounded-sm bg-[#0A0A0A] hover:bg-[#1C1C1C] text-[#FF4D00] border border-[#FF4D00]/30 text-xs font-mono flex items-center gap-1.5 transition-all"
 title="Copia il link diretto di pagamento PayPal con l'importo esatto"
 >
 {copiedOrderId === b.id ? (
 <>
 <Check className="w-3.5 h-3.5 text-emerald-400" />
 <span className="text-emerald-400">Link Copiato!</span>
 </>
 ) : (
 <>
 <Copy className="w-3.5 h-3.5" />
 <span>PayPal ({b.estimatedPrice}€)</span>
 </>
 )}
 </button>

 <button
 type="button"
 onClick={() => updateBookingPayment(b.id, b.paymentStatus === 'saldato' ? 'in_attesa' : 'saldato')}
 className={`px-2.5 py-1.5 rounded-sm text-[10px] font-mono uppercase border transition-all ${
 b.paymentStatus === 'saldato'
 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
 : 'bg-[#141414] text-[#888885] border-white/[0.12] hover:text-[#EDEDEB]'
 }`}
 >
 {b.paymentStatus === 'saldato' ? '✓ Saldato' : 'Segna Saldato'}
 </button>

 {/* Restore to Desk */}
 <button
 type="button"
 onClick={() => {
 restoreBookingToDesk(b.id);
 setDeskActionNotice(`Sessione #${b.orderCode} ripristinata nel Desk Prenotazioni attive.`);
 }}
 className="p-2 rounded-sm bg-[#0A0A0A] hover:bg-[#E52521] hover:text-black text-[#888885] border border-white/[0.12] transition-colors cursor-pointer"
 title="Ripristina al Desk Operativo (In Attesa)"
 >
 <RotateCcw className="w-3.5 h-3.5" />
 </button>

 {/* Delete permanently */}
 <button
 type="button"
 onClick={() => setBookingToDelete(b)}
 className="p-2 rounded-sm bg-[#0A0A0A] hover:bg-red-500 hover:text-[#EDEDEB] text-[#888885] border border-white/[0.12] transition-colors cursor-pointer"
 title="Elimina definitivamente dall'archivio"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </button>
 </div>
 </div>
 </div>
 );
 })}
 </div>
 )}
 </div>
 )}

 {/* TAB: ANALYTICS & TREND PRENOTAZIONI CON RECHARTS */}
 {activeTab === 'analytics' && (
 <BookingAnalyticsDashboard bookings={bookings} />
 )}

 {/* TAB: FISCALITÀ, IVA & AUTOMAZIONE TASSE */}
 {activeTab === 'fiscal' && (
 <FiscalTaxPanel />
 )}

 {/* TAB 4: REGISTRO EMAIL AUTOMATICHE & EDITOR TESTI EMAIL */}
 {activeTab === 'emails' && (
 <div className="space-y-8">
 {/* BANNER ARCHITETTURA INVIO SENZA GOOGLE OAUTH */}
 <div className="p-6 rounded-sm bg-[#141414] border border-blue-500/40 shadow-xl space-y-3">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.12] pb-3">
 <div className="flex items-center gap-2.5">
 <div className="w-9 h-9 rounded-sm bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
 <Globe className="w-5 h-5" />
 </div>
 <div>
 <h4 className="text-sm font-heading font-bold text-[#EDEDEB]">
 Sistema Invio Email & Automazioni (Senza Google OAuth)
 </h4>
 <span className="text-[10px] font-mono text-blue-300">
 Nessuna configurazione complessa di Google Cloud richiesta per l'invio e il calendario
 </span>
 </div>
 </div>

 <div className="flex items-center gap-2">
 <span className="px-2.5 py-1 rounded-sm bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-mono font-bold">
 ✓ GMAIL WEB 1-CLICK ATTIVO
 </span>
 <span className="px-2.5 py-1 rounded-sm bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10px] font-mono font-bold">
 ✓ CALENDARIO .ICS & WEB ATTIVO
 </span>
 </div>
 </div>

 <p className="text-xs text-[#EDEDEB]/80 font-mono leading-relaxed">
 Dato che il sito è distribuito come Single Page Application statica su GitHub Pages senza backend proprietario, le email e i calendari operano tramite:
 </p>

 <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono pt-1">
 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-1">
 <strong className="text-blue-400 block flex items-center gap-1.5">
 <Globe className="w-4 h-4 text-blue-400" />
 <span>1. Gmail Web (1 Click)</span>
 </strong>
 <p className="text-[#888885] text-[11px] leading-relaxed">
 Apre la tua casella <code className="text-[#EDEDEB]">mail.google.com</code> autenticata con destinatario, codice ordine, orari e link PayPal già formattati nel corpo. Premi solo "Invia"!
 </p>
 </div>

 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-1">
 <strong className="text-emerald-400 block flex items-center gap-1.5">
 <Mail className="w-4 h-4 text-emerald-400" />
 <span>2. App Posta (Mailto)</span>
 </strong>
 <p className="text-[#888885] text-[11px] leading-relaxed">
 Apre l'app predefinita del computer o smartphone (Apple Mail su iPhone/Mac, Outlook su Windows, Thunderbird).
 </p>
 </div>

 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-1">
 <strong className="text-[#FF4D00] block flex items-center gap-1.5">
 <Send className="w-4 h-4 text-[#FF4D00]" />
 <span>3. Webhook / EmailJS</span>
 </strong>
 <p className="text-[#888885] text-[11px] leading-relaxed">
 Opzionale: collega un webhook gratuito (Make, Zapier, Formspree) o EmailJS per invio 100% in background senza click manuali.
 </p>
 </div>
 </div>
 </div>

 {/* CONFIGURAZIONE WEBHOOK & EMAILJS (OPZIONALE) */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-5 shadow-xl">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.12] pb-3">
 <div>
 <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF4D00] font-bold block">
 CONNETTORE ESTERNO OPZIONALE (AUTOMAZIONE ZERO-CLICK)
 </span>
 <h4 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2 mt-0.5">
 <Send className="w-4 h-4 text-[#FF4D00]" />
 <span>Configurazione Webhook & EmailJS</span>
 </h4>
 </div>

 <div className="flex items-center gap-2">
 <button
 type="button"
 onClick={handleTestWebhook}
 disabled={isTestingWebhook || !formData.emailWebhookUrl}
 className="px-3.5 py-2 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 disabled:opacity-50 text-xs font-mono flex items-center gap-1.5 cursor-pointer border border-white/[0.12]"
 title="Invia una richiesta POST di prova all'URL specificato"
 >
 <Send className="w-3.5 h-3.5 text-[#FF4D00]" />
 <span>{isTestingWebhook ? 'Verifica in corso...' : 'Testa Webhook Ora'}</span>
 </button>

 <button
 type="button"
 onClick={() => {
 updateSiteContent({
 ...siteContent,
 emailWebhookUrl: formData.emailWebhookUrl?.trim(),
 emailjsServiceId: formData.emailjsServiceId?.trim(),
 emailjsTemplateIdReceipt: formData.emailjsTemplateIdReceipt?.trim(),
 emailjsTemplateIdConfirmation: formData.emailjsTemplateIdConfirmation?.trim(),
 emailjsPublicKey: formData.emailjsPublicKey?.trim(),
 });
 setDeskActionNotice('✅ Configurazione Webhook & EmailJS salvata con successo nel CMS!');
 setTimeout(() => setDeskActionNotice(null), 5000);
 }}
 className="px-4 py-2 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-extrabold text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md"
 >
 <Save className="w-4 h-4" />
 <span>Salva Configurazione</span>
 </button>
 </div>
 </div>

 {webhookTestNotice && (
 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/40 text-xs font-mono text-[#FF4D00]">
 {webhookTestNotice}
 </div>
 )}

 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
 <div className="space-y-1 md:col-span-2">
 <label className="block text-[11px] uppercase text-[#888885]">
 URL Webhook Automatico (Make.com / Zapier / Formspree / Cloudflare Worker)
 </label>
 <input
 type="url"
 placeholder="https://hook.eu2.make.com/... oppure https://formspree.io/f/..."
 value={formData.emailWebhookUrl || ''}
 onChange={(e) => setFormData({ ...formData, emailWebhookUrl: e.target.value })}
 className="w-full px-3.5 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 <span className="text-[10px] text-[#888885] block">
 Quando un cliente prenota o il master conferma, verrà inviato un payload JSON completo a questo endpoint.
 </span>
 </div>

 <div className="space-y-1">
 <label className="block text-[11px] uppercase text-[#888885]">
 EmailJS Service ID (Opzionale)
 </label>
 <input
 type="text"
 placeholder="es. service_171studio"
 value={formData.emailjsServiceId || ''}
 onChange={(e) => setFormData({ ...formData, emailjsServiceId: e.target.value })}
 className="w-full px-3.5 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>

 <div className="space-y-1">
 <label className="block text-[11px] uppercase text-[#888885]">
 EmailJS Public Key (Opzionale)
 </label>
 <input
 type="text"
 placeholder="es. user_xxxxxxxxxxxxxxx"
 value={formData.emailjsPublicKey || ''}
 onChange={(e) => setFormData({ ...formData, emailjsPublicKey: e.target.value })}
 className="w-full px-3.5 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>

 <div className="space-y-1">
 <label className="block text-[11px] uppercase text-[#888885]">
 EmailJS Template ID (Ricevuta Prenotazione)
 </label>
 <input
 type="text"
 placeholder="es. template_receipt_171"
 value={formData.emailjsTemplateIdReceipt || ''}
 onChange={(e) => setFormData({ ...formData, emailjsTemplateIdReceipt: e.target.value })}
 className="w-full px-3.5 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>

 <div className="space-y-1">
 <label className="block text-[11px] uppercase text-[#888885]">
 EmailJS Template ID (Conferma Master)
 </label>
 <input
 type="text"
 placeholder="es. template_confirmed_171"
 value={formData.emailjsTemplateIdConfirmation || ''}
 onChange={(e) => setFormData({ ...formData, emailjsTemplateIdConfirmation: e.target.value })}
 className="w-full px-3.5 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-mono"
 />
 </div>
 </div>
 </div>

 {/* MASTER EMAIL TEMPLATE EDITOR */}
 <form onSubmit={handleSaveEmailTemplates} className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-[#FF4D00]/40 space-y-6 shadow-xl">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.12] pb-4">
 <div>
 <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF4D00] font-bold block">
 PERSONALIZZAZIONE TESTI EMAIL AUTOMATICHE (MASTER)
 </span>
 <h3 className="text-xl font-heading font-bold text-[#EDEDEB] flex items-center gap-2 mt-0.5">
 <Edit3 className="w-5 h-5 text-[#FF4D00]" />
 <span>Modifica il Testo delle Email Automatiche</span>
 </h3>
 <p className="text-xs text-[#888885] font-mono mt-1">
 Personalizza l'oggetto, il corpo del messaggio e la firma delle email automatiche inviate ai clienti. Variabili dinamiche supportate:{' '}
 <code className="text-[#FF4D00]">{'{nome}'}</code>,{' '}
 <code className="text-[#FF4D00]">{'{codice_ordine}'}</code>,{' '}
 <code className="text-[#FF4D00]">{'{servizio}'}</code>,{' '}
 <code className="text-[#FF4D00]">{'{data}'}</code>,{' '}
 <code className="text-[#FF4D00]">{'{ora}'}</code>,{' '}
 <code className="text-[#FF4D00]">{'{importo}'}</code>,{' '}
 <code className="text-[#FF4D00]">{'{sconto}'}</code>.
 </p>
 </div>

 <div className="flex items-center gap-2 shrink-0">
 <button
 type="button"
 onClick={handleResetEmailTemplates}
 className="px-3.5 py-2 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 text-xs font-mono flex items-center gap-1.5 cursor-pointer"
 >
 <RotateCcw className="w-3.5 h-3.5" />
 <span>Ripristina Default</span>
 </button>
 <button
 type="submit"
 className="px-5 py-2.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-mono text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer"
 >
 <Save className="w-4 h-4" />
 <span>Salva Testi Email</span>
 </button>
 </div>
 </div>

 <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
 {/* Email 1: Prenotazione Ricevuta */}
 <div className="p-5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-4">
 <div className="flex items-center justify-between border-b border-white/[0.12] pb-2.5">
 <span className="text-xs font-mono uppercase text-[#FF4D00] font-bold">
 1. Email Automatica alla Prenotazione (Verifica Disponibilità)
 </span>
 <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FF4D00]/15 text-[#FF4D00]">
 PRENOTAZIONE_RICEVUTA
 </span>
 </div>

 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">
 Oggetto Email 1
 </label>
 <input
 type="text"
 value={emailTemplatesForm.receiptSubject || ''}
 onChange={(e) => setEmailTemplatesForm({ ...emailTemplatesForm, receiptSubject: e.target.value })}
 className="w-full px-3.5 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">
 Intestazione Principale Email 1
 </label>
 <input
 type="text"
 value={emailTemplatesForm.receiptHeading || ''}
 onChange={(e) => setEmailTemplatesForm({ ...emailTemplatesForm, receiptHeading: e.target.value })}
 className="w-full px-3.5 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">
 Messaggio Principale di Ricezione
 </label>
 <textarea
 rows={3}
 value={emailTemplatesForm.receiptIntro || ''}
 onChange={(e) => setEmailTemplatesForm({ ...emailTemplatesForm, receiptIntro: e.target.value })}
 className="w-full px-3.5 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>

 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">
 Nota Prossimo Step / Chiusura Email 1
 </label>
 <textarea
 rows={3}
 value={emailTemplatesForm.receiptNextStep || ''}
 onChange={(e) => setEmailTemplatesForm({ ...emailTemplatesForm, receiptNextStep: e.target.value })}
 className="w-full px-3.5 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>
 </div>

 {/* Email 2: Conferma Ordine Ufficiale */}
 <div className="p-5 rounded-sm bg-[#0A0A0A] border border-emerald-500/30 space-y-4">
 <div className="flex items-center justify-between border-b border-white/[0.12] pb-2.5">
 <span className="text-xs font-mono uppercase text-emerald-400 font-bold">
 2. Email Automatica alla Conferma del Master (Con Link PayPal)
 </span>
 <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
 PRENOTAZIONE_CONFERMATA
 </span>
 </div>

 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">
 Oggetto Email 2 (Conferma Ordine)
 </label>
 <input
 type="text"
 value={emailTemplatesForm.confirmationSubject || ''}
 onChange={(e) => setEmailTemplatesForm({ ...emailTemplatesForm, confirmationSubject: e.target.value })}
 className="w-full px-3.5 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">
 Testo Principale Conferma Sessione
 </label>
 <textarea
 rows={3}
 value={emailTemplatesForm.confirmationIntro || ''}
 onChange={(e) => setEmailTemplatesForm({ ...emailTemplatesForm, confirmationIntro: e.target.value })}
 className="w-full px-3.5 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] focus:border-[#FF4D00] outline-none resize-none"
 />
 </div>

 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">
 Testo Pulsante / Invito Pagamento PayPal Anticipato
 </label>
 <input
 type="text"
 value={emailTemplatesForm.confirmationPayPalCta || ''}
 onChange={(e) => setEmailTemplatesForm({ ...emailTemplatesForm, confirmationPayPalCta: e.target.value })}
 className="w-full px-3.5 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">
 Nome Firma Ufficiale (Email Conferma)
 </label>
 <input
 type="text"
 value={emailTemplatesForm.confirmationSignature || ''}
 onChange={(e) => setEmailTemplatesForm({ ...emailTemplatesForm, confirmationSignature: e.target.value })}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-[#FF4D00] font-bold focus:border-[#FF4D00] outline-none"
 />
 </div>
 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1">
 Firma Staff (Email Ricezione)
 </label>
 <input
 type="text"
 value={emailTemplatesForm.receiptSignature || ''}
 onChange={(e) => setEmailTemplatesForm({ ...emailTemplatesForm, receiptSignature: e.target.value })}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>
 </div>
 </div>
 </form>

 <div className="flex items-center justify-between">
 <div>
 <h3 className="text-xl font-heading font-bold text-[#EDEDEB]">
 Registro Email Automatiche Inviate (Outbox)
 </h3>
 <p className="text-xs text-[#888885] font-mono">
 Tutte le email automatiche inviate all'email registrata dell'artista con codice ordine e richiesta di saldo PayPal ({siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL}).
 </p>
 </div>

 <div className="px-3 py-1 rounded-sm bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono">
 Totale inviate: {emailLogs.length}
 </div>
 </div>

 {emailLogs.length === 0 ? (
 <div className="p-12 text-center rounded-sm bg-[#141414] border border-white/[0.12] text-[#888885] font-mono text-xs">
 Nessuna email registrata nell'outbox. Le email verranno registrate automaticamente non appena un utente prenota o viene confermata una sessione.
 </div>
 ) : (
 <div className="space-y-4">
 {emailLogs.map((log) => (
 <div 
 key={log.id}
 className="p-6 rounded-sm bg-[#141414] border border-white/[0.12] hover:border-[#FF4D00]/30 transition-all space-y-3"
 >
 <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.12] pb-3">
 <div className="flex flex-wrap items-center gap-2">
 <span className={`px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase ${
 log.type === 'PRENOTAZIONE_CONFERMATA' 
 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
 : 'bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/30'
 }`}>
 {log.type.replace('_', ' ')}
 </span>
 <span className={`px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase ${
 log.deliveryMethod === 'gmail_api'
 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
 : log.deliveryMethod === 'webhook'
 ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
 : log.deliveryMethod === 'emailjs'
 ? 'bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40'
 : 'bg-[#FF4D00]/15 text-[#FF4D00] border border-[#FF4D00]/30'
 }`}>
 {log.deliveryMethod === 'gmail_api'
 ? `✓ INVIATA VIA GMAIL API (${log.gmailMessageId || 'OK'})`
 : log.deliveryMethod === 'webhook'
 ? '✓ INVIATA VIA WEBHOOK'
 : log.deliveryMethod === 'emailjs'
 ? '✓ INVIATA VIA EMAILJS'
 : '● IN CODA (CLICCA GMAIL WEB)'}
 </span>
 <span className="font-mono text-xs font-bold text-[#EDEDEB]">
 {log.subject}
 </span>
 </div>

 <span className="text-[11px] font-mono text-[#888885]">
 Inviata il: {log.sentAt}
 </span>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono text-[#EDEDEB]/80">
 <div>
 <span className="text-[#888885] block">Mittente Ufficiale:</span>
 <span className="text-[#FF4D00] font-semibold">{log.senderEmail || MASTER_EMAIL}</span>
 </div>

 <div>
 <span className="text-[#888885] block">Destinatario:</span>
 <span className="text-[#EDEDEB] font-semibold">{log.recipientName} ({log.recipientEmail})</span>
 </div>

 <div>
 <span className="text-[#888885] block">Codice Ordine:</span>
 <span className="text-[#FF4D00] font-bold">{log.orderCode}</span>
 </div>

 <div>
 <span className="text-[#888885] block">Richiesta Saldo PayPal:</span>
 <span className="text-emerald-400 font-bold">{log.amount} € su {log.paypalEmail}</span>
 </div>
 </div>

 {/* Body Preview toggle */}
 <div className="pt-2">
 <details className="text-xs font-mono text-[#888885] group">
 <summary className="cursor-pointer text-[#FF4D00] hover:text-[#FF4D00] select-none flex items-center gap-1">
 <span>Mostra Testo Completo dell'Email Inviata</span>
 </summary>
 <pre className="mt-3 p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB]/80 text-[11px] font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
 {log.summary}
 </pre>
 </details>
 </div>

 <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
 {/* 1-Click Gmail Web */}
 <button
 type="button"
 onClick={() => {
 if (log.gmailWebComposeUrl && isSafeExternalUrl(log.gmailWebComposeUrl)) {
 window.open(log.gmailWebComposeUrl, '_blank', 'noopener,noreferrer');
 } else {
 openGmailWebCompose(log.bookingId, log.type === 'PRENOTAZIONE_CONFERMATA' ? 'confirmation' : 'receipt');
 }
 }}
 className="px-3.5 py-1.5 rounded-sm bg-blue-500 hover:bg-blue-400 text-[#EDEDEB] font-extrabold text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
 title="Apri email pre-compilata su mail.google.com in 1 click"
 >
 <Globe className="w-3.5 h-3.5" />
 <span>Invia con Gmail Web (1 Click)</span>
 </button>

 {/* Mailto link */}
 <button
 type="button"
 onClick={() => {
 if (log.mailtoUrl) {
 window.location.href = log.mailtoUrl;
 } else {
 openMailtoCompose(log.bookingId, log.type === 'PRENOTAZIONE_CONFERMATA' ? 'confirmation' : 'receipt');
 }
 }}
 className="px-3 py-1.5 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] text-[#EDEDEB]/80 hover:text-[#EDEDEB] border border-white/[0.12] text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
 title="Apri con client di posta (Apple Mail / Outlook)"
 >
 <Mail className="w-3.5 h-3.5" />
 <span>App Posta</span>
 </button>

 {/* Copy text */}
 <button
 type="button"
 onClick={() => {
 navigator.clipboard.writeText(`Riepilogo Notifica 171 Studio Messina:\n\n${log.summary}\n\nLink Pagamento PayPal: ${log.paypalLink}`);
 setDeskActionNotice(`✅ Testo notifica ordine #${log.orderCode} copiato negli appunti!`);
 setTimeout(() => setDeskActionNotice(null), 4000);
 }}
 className="px-3 py-1.5 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] text-[#EDEDEB]/80 hover:text-[#EDEDEB] border border-white/[0.12] text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
 title="Copia testo per WhatsApp o chat privata"
 >
 <Copy className="w-3.5 h-3.5" />
 <span>Copia Testo</span>
 </button>

 {/* Re-send via API / Webhook */}
 <button
 type="button"
 onClick={async () => {
 const res =
 log.type === 'PRENOTAZIONE_CONFERMATA'
 ? await sendConfirmationEmailViaGmail(log.bookingId)
 : await sendReceiptEmailViaGmail(log.bookingId);
 if (res.success) {
 setDeskActionNotice(
 `✅ Email inviata con successo via Webhook / API a ${log.recipientEmail}!`
 );
 } else {
 setDeskActionNotice(`Avviso Invio: ${res.error}`);
 }
 setTimeout(() => setDeskActionNotice(null), 6000);
 }}
 className="px-3.5 py-1.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#FF4D00] border border-white/[0.12] text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
 >
 <Send className="w-3.5 h-3.5" />
 <span>Invia via Webhook / API</span>
 </button>

 <a
 href={log.paypalLink}
 target="_blank"
 rel="noopener noreferrer"
 className="px-3 py-1.5 rounded-sm bg-[#0A0A0A] text-[#FF4D00] hover:text-[#EDEDEB] border border-[#FF4D00]/30 text-xs font-mono flex items-center gap-1.5 transition-all"
 >
 <ExternalLink className="w-3.5 h-3.5" />
 <span>Verifica PayPal ({log.amount}€)</span>
 </a>
 </div>
 </div>
 ))}
 </div>
 )}
 </div>
 )}

 {/* TAB 5: GESTIONE PLUGIN INNOVATION & UPLOAD CARTELLE .ZIP */}
 {activeTab === 'plugins' && (
 <div className="space-y-8">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
 <div>
 <h3 className="text-xl font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <FolderArchive className="w-5 h-5 text-[#FF4D00]" />
 <span>Suite 171 Plugin Innovation & Caricamento Cartelle .ZIP</span>
 </h3>
 <p className="text-xs text-[#888885] font-mono mt-1">
 Catalogo Suite Innovation: {siteContent.plugins.length} Plugin Ufficiali • <strong className="text-emerald-400 font-bold">{siteContent.plugins.reduce((sum, p) => sum + (p.downloadCount || 0), 0)} Download Totali</strong> verificati. Dopo ogni download si apre la pagina di ringraziamento e feedback donazione.
 </p>
 </div>

 <button
 type="button"
 onClick={() => setShowAddPlugin(!showAddPlugin)}
 className="px-4 py-2.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-extrabold text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-all self-start sm:self-auto cursor-pointer"
 >
 <Plus className="w-4 h-4" />
 <span>+ Nuovo Plugin / Carica .ZIP</span>
 </button>
 </div>

 {showAddPlugin && (
 <form onSubmit={handleCreatePlugin} className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-[#FF4D00]/40 space-y-5 shadow-2xl">
 <div className="flex items-center justify-between border-b border-white/[0.12] pb-3">
 <span className="text-xs font-mono uppercase text-[#FF4D00] font-bold">
 Aggiungi Nuovo Plugin & Carica Archivio .ZIP
 </span>
 <span className="text-[11px] font-mono text-emerald-400">
 Download Gratuito Clienti + Pagina Feedback/Donazione
 </span>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Nome Plugin *
 </label>
 <input
 type="text"
 required
 placeholder="Es. 171 Tape Saturator"
 value={newPluginName}
 onChange={(e) => setNewPluginName(e.target.value)}
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] outline-none focus:border-[#FF4D00]"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Badge Categoria
 </label>
 <input
 type="text"
 placeholder="Es. VOCAL FX, TAPE SATURATION"
 value={newPluginBadge}
 onChange={(e) => setNewPluginBadge(e.target.value)}
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] outline-none focus:border-[#FF4D00]"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Versione Release
 </label>
 <input
 type="text"
 placeholder="v1.0.0"
 value={newPluginVersion}
 onChange={(e) => setNewPluginVersion(e.target.value)}
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm font-mono text-[#EDEDEB] outline-none focus:border-[#FF4D00]"
 />
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Stato
 </label>
 <select
 value={newPluginStatus}
 onChange={(e) => setNewPluginStatus(e.target.value as PluginItem['status'])}
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] outline-none focus:border-[#FF4D00] font-mono text-xs"
 >
 <option value="DISPONIBILE">DISPONIBILE</option>
 <option value="IN ARRIVO">IN ARRIVO</option>
 <option value="BETA IN TESTING">BETA IN TESTING</option>
 <option value="IN SVILUPPO">IN SVILUPPO</option>
 <option value="PROTOTIPO DSP">PROTOTIPO DSP</option>
 </select>
 </div>
 </div>

 {/* .ZIP File Upload Box */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-dashed border-[#FF4D00]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div className="flex items-start gap-3">
 <div className="w-10 h-10 rounded-sm bg-[#FF4D00]/15 border border-[#FF4D00]/30 flex items-center justify-center text-[#FF4D00] shrink-0">
 <FolderArchive className="w-5 h-5" />
 </div>
 <div>
 <span className="text-xs font-mono font-bold text-[#EDEDEB] block">
 Carica Cartella Compressa (.ZIP) del Plugin
 </span>
 <span className="text-[11px] font-mono text-[#888885] block">
 {newPluginZipName
 ? `✓ File selezionato: ${newPluginZipName} (${newPluginZipSize})`
 : 'Seleziona dal tuo computer la cartella .zip contenente VST3 / AU / Manuale.'}
 </span>
 </div>
 </div>

 <label className="px-4 py-2 rounded-sm bg-[#FF4D00]/20 hover:bg-[#E52521]/30 text-[#FF4D00] border border-[#FF4D00]/40 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shrink-0">
 <Upload className="w-4 h-4" />
 <span>{newPluginZipName ? 'Cambia File .ZIP' : 'Sfoglia & Carica .ZIP'}</span>
 <input
 type="file"
 accept=".zip,.rar,.7z,.pkg,.dmg,.exe,application/zip"
 onChange={handleNewPluginZipSelect}
 className="hidden"
 />
 </label>
 </div>

 <div>
 <label className="block text-xs font-mono uppercase text-[#888885] mb-1">
 Descrizione Funzionalità Audio DSP *
 </label>
 <textarea
 rows={2}
 required
 placeholder="Descrivi l'elaborazione del segnale e lo scopo del plugin..."
 value={newPluginDesc}
 onChange={(e) => setNewPluginDesc(e.target.value)}
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] outline-none focus:border-[#FF4D00] resize-none"
 />
 </div>

 <div className="flex items-center justify-end gap-3 pt-2">
 <button
 type="button"
 onClick={() => setShowAddPlugin(false)}
 className="px-4 py-2 rounded-sm bg-[#1C1C1C] text-[#EDEDEB]/80 text-xs font-mono cursor-pointer"
 >
 Annulla
 </button>
 <button
 type="submit"
 className="px-5 py-2.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-extrabold text-xs font-mono uppercase cursor-pointer"
 >
 Pubblica Plugin & .ZIP
 </button>
 </div>
 </form>
 )}

 {/* Plugin Cards with Direct .ZIP Upload / Update */}
 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
 {siteContent.plugins.map((plugin) => (
 <div 
 key={plugin.id}
 className="p-6 rounded-sm bg-[#141414] border border-white/[0.12] hover:border-[#FF4D00]/40 transition-all flex flex-col justify-between gap-4"
 >
 <div>
 <div className="flex items-center justify-between mb-2">
 <span className="text-[10px] font-mono uppercase tracking-widest text-[#888885]">
 {plugin.badge} • {plugin.version || 'v1.0.0'}
 </span>
 <span className="text-[10px] font-mono text-emerald-400 font-bold">
 {plugin.downloadCount || 0} Download
 </span>
 </div>

 <h4 className="text-xl font-heading font-bold text-[#EDEDEB] mb-1">
 {plugin.name}
 </h4>

 <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-[#FF4D00]/10 text-[#FF4D00] border border-[#FF4D00]/30 inline-block mb-3">
 {plugin.status}
 </span>

 <p className="text-xs text-[#EDEDEB]/80 font-light leading-relaxed mb-4">
 {plugin.description}
 </p>

 {/* Active .ZIP Package Info & Upload Button */}
 <div className="p-3.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-2.5">
 <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
 <span className="text-[#888885] flex items-center gap-1.5 truncate">
 <FolderArchive className="w-3.5 h-3.5 text-[#FF4D00] shrink-0" />
 <span className="text-[#EDEDEB] truncate">
 {plugin.zipFileName || `${plugin.name.replace(/\s+/g, '_')}.zip`}
 </span>
 </span>
 <span className="text-emerald-400 shrink-0">
 {plugin.zipFileSize || (plugin.status === 'IN ARRIVO' ? 'In Arrivo' : 'N/D')}
 </span>
 </div>

 <div className="flex items-center gap-2">
 <label className="flex-1 py-2 px-3 rounded-sm bg-[#FF4D00]/20 hover:bg-[#E52521]/30 text-[#FF4D00] border border-[#FF4D00]/40 text-[11px] font-mono font-bold uppercase text-center flex items-center justify-center gap-1.5 cursor-pointer transition-all">
 <Upload className="w-3.5 h-3.5" />
 <span>
 {uploadingZipForPluginId === plugin.id
 ? 'Caricamento...'
 : plugin.zipDataUrl
 ? 'Aggiorna Cartella .ZIP'
 : 'Carica Cartella .ZIP'}
 </span>
 <input
 type="file"
 accept=".zip,.rar,.7z,.pkg,.dmg,.exe,application/zip"
 onChange={(e) => handleExistingPluginZipUpload(plugin, e)}
 className="hidden"
 />
 </label>

 {plugin.downloadUrl || plugin.zipDataUrl ? (
 <button
 type="button"
 onClick={() => triggerPluginZipFileDownload(plugin)}
 className="p-2 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] text-[#EDEDEB]/80 hover:text-[#EDEDEB] border border-white/[0.12] transition-colors cursor-pointer"
 title="Scarica e testa il pacchetto .ZIP"
 >
 <Download className="w-4 h-4" />
 </button>
 ) : (
 <div
 className="p-2 rounded-sm bg-[#0A0A0A] text-[#666663] border border-white/[0.12] cursor-not-allowed"
 title="Download non ancora disponibile (Plugin in arrivo)"
 >
 <Download className="w-4 h-4 opacity-40" />
 </div>
 )}
 </div>
 </div>
 </div>

 <div className="flex items-center justify-between pt-3 border-t border-white/[0.12]">
 <span className="text-[11px] font-mono text-[#888885]">
 {plugin.zipDataUrl ? '✓ Archivio Master Caricato' : '✓ Pacchetto .ZIP Attivo'}
 </span>

 <button
 type="button"
 onClick={() => deletePlugin(plugin.id)}
 className="p-2 rounded-sm bg-[#0A0A0A] text-red-400 hover:text-red-300 hover:bg-red-950/50 transition-colors cursor-pointer"
 title="Rimuovi plugin"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 </div>
 </div>
 ))}
 </div>

 {/* Client Feedbacks collected from the Post-Download Thank You Page */}
 <div className="p-6 sm:p-8 rounded-sm bg-[#141414] border border-white/[0.12] space-y-4">
 <div className="flex items-center justify-between">
 <div>
 <h4 className="text-lg font-heading font-bold text-[#EDEDEB] flex items-center gap-2">
 <MessageSquare className="w-5 h-5 text-[#FF4D00]" />
 <span>Feedback Ricevuti sui Plugin ({pluginFeedbacks.length})</span>
 </h4>
 <p className="text-xs text-[#888885] font-mono">
 Recensioni e suggerimenti inviati dagli utenti nella pagina post-download gratuito dei plugin.
 </p>
 </div>
 </div>

 {pluginFeedbacks.length === 0 ? (
 <div className="p-6 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-center text-xs font-mono text-[#888885]">
 Nessun feedback ancora inviato. Appariranno qui non appena gli utenti lasceranno una recensione dopo il download gratuito.
 </div>
 ) : (
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 {pluginFeedbacks.map((fb) => (
 <div key={fb.id} className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-2">
 <div className="flex items-center justify-between">
 <span className="text-xs font-mono font-bold text-[#FF4D00]">{fb.pluginName}</span>
 <div className="flex items-center gap-0.5 text-[#FF4D00]">
 {Array.from({ length: 5 }).map((_, idx) => (
 <Star
 key={idx}
 className={`w-3.5 h-3.5 ${idx < fb.rating ? 'fill-[#FF4D00] text-[#FF4D00]' : 'text-[#444442]'}`}
 />
 ))}
 </div>
 </div>
 <p className="text-xs text-[#EDEDEB] italic">"{fb.comment}"</p>
 <div className="flex items-center justify-between text-[10px] font-mono text-[#888885] pt-1 border-t border-white/[0.12]">
 <span>
 {fb.userName} ({fb.userEmail}) {fb.dawUsed ? `• DAW: ${fb.dawUsed}` : ''}
 </span>
 <span>{new Date(fb.createdAt).toLocaleDateString('it-IT')}</span>
 </div>
 </div>
 ))}
 </div>
 )}
 </div>
 </div>
 )}

 {/* TAB 6: REGISTRO ATTIVITÀ UTENTI (AUDIT LOG) */}
 {activeTab === 'audit' && (
 <div className="space-y-6">
 <div>
 <h3 className="text-xl font-heading font-bold text-[#EDEDEB]">
 Registro Attività in Tempo Reale
 </h3>
 <p className="text-xs text-[#888885] font-mono">
 Tutte le azioni svolte sul sito (accessi, prenotazioni, invio email, download plugin, modifiche master) registrate per l'account master.
 </p>
 </div>

 <div className="rounded-sm bg-[#141414] border border-white/[0.12] overflow-hidden">
 <div className="overflow-x-auto">
 <table className="w-full text-left text-xs font-mono">
 <thead className="bg-[#0A0A0A] text-[#888885] border-b border-white/[0.12]">
 <tr>
 <th className="p-4">Orario / Data</th>
 <th className="p-4">Utente</th>
 <th className="p-4">Azione</th>
 <th className="p-4">Dettagli</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-neutral-800/60">
 {activities.map((act) => (
 <tr key={act.id} className="hover:bg-[#1C1C1C] transition-colors">
 <td className="p-4 text-[#888885] whitespace-nowrap">
 {act.timestamp}
 </td>
 <td className="p-4 text-[#EDEDEB]">
 <span className="font-semibold block">{act.userName}</span>
 <span className="text-[10px] text-[#888885]">{act.userEmail}</span>
 </td>
 <td className="p-4 whitespace-nowrap">
 <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold ${
 act.action === 'BOOKING_CREATED' ? 'bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40' :
 act.action === 'EMAIL_SENT' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
 act.action === 'PLUGIN_DOWNLOADED' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' :
 act.action === 'LOGIN' ? 'bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40' :
 act.action === 'CMS_EDIT' ? 'bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40' :
 'bg-[#1C1C1C] text-[#EDEDEB]/80'
 }`}>
 {act.action}
 </span>
 </td>
 <td className="p-4 text-[#EDEDEB]/80 font-light">
 {act.details}
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 </div>
 )}

 {/* TAB UTENTI REGISTRATI (PANNELLO MASTER) */}
 {activeTab === 'users' && (
 <div className="space-y-6">
 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-sm bg-[#141414] border border-white/[0.12]">
 <div>
 <div className="flex items-center gap-3">
 <div className="w-10 h-10 rounded-sm bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
 <Users className="w-5 h-5" />
 </div>
 <div>
 <h2 className="text-xl font-heading font-black text-[#EDEDEB] uppercase tracking-wider">
 Account e Artisti Registrati
 </h2>
 <p className="text-xs text-[#888885] font-mono mt-0.5">
 {registeredUsers.length} utenti sincronizzati nel database di 171 Studio
 </p>
 </div>
 </div>
 </div>

 <div className="flex flex-wrap items-center gap-3">
 <button
 type="button"
 onClick={() => exportUsersToCsv(registeredUsers)}
 className="px-3.5 py-2 rounded-sm bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
 title="Esporta utenti registrati in CSV"
 >
 <Download className="w-3.5 h-3.5" />
 <span>Esporta CSV</span>
 </button>

 <button
 type="button"
 onClick={() => setUsersViewMode((m) => (m === 'table' ? 'classic' : 'table'))}
 className="px-3.5 py-2 rounded-sm bg-[#0A0A0A] hover:bg-[#1C1C1C] border border-white/[0.12] text-[#EDEDEB]/80 text-xs font-mono transition-all cursor-pointer"
 >
 {usersViewMode === 'table' ? 'Vista Completa' : 'Vista Tabella Pro'}
 </button>

 <button
 type="button"
 onClick={handlePurgeFakeAccounts}
 disabled={isPurgingAccounts}
 className="px-3.5 py-2 rounded-sm bg-red-950/80 hover:bg-red-900 border border-red-600/50 text-red-300 hover:text-[#EDEDEB] text-xs font-mono flex items-center gap-1.5 transition-all shadow-md cursor-pointer disabled:opacity-50"
 title="Elimina tutti gli account con domini inesistenti, temporanei o fake"
 >
 <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
 <span>{isPurgingAccounts ? 'Pulizia in corso...' : 'Pulisci Domini Inesistenti'}</span>
 </button>

 <div className="relative">
 <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#888885]" />
 <input
 type="text"
 placeholder="Cerca nome o email..."
 value={userSearchQuery}
 onChange={(e) => setUserSearchQuery(e.target.value)}
 className="pl-9 pr-4 py-2 rounded-sm bg-black border border-white/[0.12] text-xs font-mono text-[#EDEDEB] placeholder-[#888885] focus:border-blue-500 outline-none w-56 sm:w-72"
 />
 </div>
 {userSearchQuery && (
 <button
 type="button"
 onClick={() => setUserSearchQuery('')}
 className="p-2 rounded-sm bg-[#1C1C1C] text-[#888885] hover:text-[#EDEDEB] text-xs font-mono"
 title="Pulisci ricerca"
 >
 <X className="w-4 h-4" />
 </button>
 )}
 </div>
 </div>

 {purgeFeedback && (
 <div className="mb-4 p-3.5 rounded-sm bg-[#FF4D00]/10 border border-[#FF4D00]/50 text-[#FF4D00] text-xs font-mono flex items-center gap-2 shadow-lg">
 <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
 <span>{purgeFeedback}</span>
 </div>
 )}

 <div className="rounded-sm bg-[#141414] border border-white/[0.12] overflow-hidden shadow-2xl">
 {registeredUsers.length === 0 ? (
 <div className="p-12 text-center text-[#888885] font-mono text-sm space-y-3">
 <Users className="w-10 h-10 mx-auto text-[#666663] opacity-60" />
 <p className="text-[#EDEDEB] font-semibold text-base">Nessun utente o artista registrato al momento</p>
 <p className="text-xs text-[#888885] max-w-md mx-auto">
 Il sito e il database Cloud Firestore sono attivi e sincronizzati. Non appena un cliente creerà il proprio account (con Google o Registrazione Email) oppure effettuerà una prenotazione in studio, apparirà automaticamente qui in tempo reale con tutte le relative statistiche.
 </p>
 </div>
 ) : usersViewMode === 'table' ? (
 <div className="p-4 sm:p-6">
 <MasterDataTable
 data={registeredUsers}
 columns={userTableColumns}
 searchPlaceholder="Filtra clienti per nome, email o plugin..."
 pageSize={12}
 emptyMessage="Nessun utente corrispondente."
 />
 </div>
 ) : (
 <div className="overflow-x-auto">
 <table className="w-full text-left border-collapse text-xs">
 <thead>
 <tr className="border-b border-white/[0.12] bg-black/40 text-[#888885] font-mono uppercase text-[10px] tracking-wider">
 <th className="p-4">Utente / Artista</th>
 <th className="p-4">Email</th>
 <th className="p-4 text-center">Prenotazioni</th>
 <th className="p-4 text-center">Ordini Album</th>
 <th className="p-4 text-center">Voucher Attivi</th>
 <th className="p-4 text-right">Azioni Rapide</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-neutral-800/60 font-mono">
 {registeredUsers
 .filter((u) => {
 if (isIgnoredUserEmail(u.email)) return false;
 if (!userSearchQuery) return true;
 const q = userSearchQuery.toLowerCase();
 return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
 })
 .map((u) => {
 const userEmailClean = u.email.toLowerCase().trim();
 const userBookings = bookings.filter((b) => (b.userEmail || '').toLowerCase().trim() === userEmailClean);
 const userAlbumOrders = albumOrders.filter((o) => (o.userEmail || '').toLowerCase().trim() === userEmailClean);
 const userVouchers = (siteContent.vouchers || []).filter(
 (v) => (v.assignedToEmail || '').toLowerCase().trim() === userEmailClean
 );

 return (
 <tr key={u.email} className="hover:bg-[#1C1C1C] transition-colors">
 <td className="p-4">
 <div className="flex items-center gap-3">
 <div className="w-8 h-8 rounded-sm bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center font-bold text-xs uppercase">
 {u.name.slice(0, 2) || 'UT'}
 </div>
 <div>
 <span className="font-bold text-[#EDEDEB] text-sm block">{u.name}</span>
 <span className="text-[10px] text-[#888885] font-mono">Artista Registrato</span>
 </div>
 </div>
 </td>
 <td className="p-4">
 <div className="flex items-center gap-2">
 <span className="text-[#EDEDEB]/80 font-mono">{u.email}</span>
 <button
 type="button"
 onClick={() => {
 navigator.clipboard.writeText(u.email);
 setDeskActionNotice(`Email ${u.email} copiata negli appunti!`);
 setTimeout(() => setDeskActionNotice(null), 3000);
 }}
 className="p-1 rounded text-[#888885] hover:text-[#FF4D00] transition-colors"
 title="Copia email"
 >
 <Copy className="w-3.5 h-3.5" />
 </button>
 </div>
 </td>
 <td className="p-4 text-center">
 {userBookings.length > 0 ? (
 <span className="px-2 py-0.5 rounded-sm bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/30 text-[11px] font-bold">
 {userBookings.length} sessioni
 </span>
 ) : (
 <span className="text-[#666663] text-[11px]">-</span>
 )}
 </td>
 <td className="p-4 text-center">
 {userAlbumOrders.length > 0 ? (
 <span className="px-2 py-0.5 rounded-sm bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/30 text-[11px] font-bold">
 {userAlbumOrders.length} ordini
 </span>
 ) : (
 <span className="text-[#666663] text-[11px]">-</span>
 )}
 </td>
 <td className="p-4 text-center">
 {userVouchers.length > 0 ? (
 <span className="px-2 py-0.5 rounded-sm bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
 {userVouchers.map(v => v.code).join(', ')}
 </span>
 ) : (
 <span className="text-[#666663] text-[11px]">-</span>
 )}
 </td>
 <td className="p-4 text-right">
 <div className="flex items-center justify-end gap-2">
 <button
 type="button"
 onClick={() => window.open(getGmailWebComposeUrl(u.email, `171 Studio Messina — Contatto per ${u.name}`, `Gentile ${u.name},\n\n`), '_blank', 'noopener,noreferrer')}
 className="px-2.5 py-1.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 text-[11px] font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
 title="Apri Gmail Web per scrivere a questo utente"
 >
 <Mail className="w-3.5 h-3.5 text-[#FF4D00]" />
 <span>Email</span>
 </button>
 <button
 type="button"
 onClick={() => {
 setNewVoucherRecipientType('specific');
 setNewVoucherAssignedEmail(u.email);
 setShowAddVoucher(true);
 setActiveTab('vouchers');
 }}
 className="px-2.5 py-1.5 rounded-sm bg-[#FF4D00]/10 hover:bg-[#E52521]/20 border border-[#FF4D00]/30 text-[#FF4D00] text-[11px] font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
 title="Crea voucher riservato per questo utente"
 >
 <Tag className="w-3.5 h-3.5" />
 <span>Voucher</span>
 </button>
 <button
 type="button"
 onClick={() => setUserToDelete(u)}
 className="px-2.5 py-1.5 rounded-sm bg-red-500/15 hover:bg-red-500 border border-red-500/30 text-red-400 hover:text-[#EDEDEB] text-[11px] font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
 title="Elimina account manualmente"
 >
 <Trash2 className="w-3.5 h-3.5" />
 <span>Elimina</span>
 </button>
 </div>
 </td>
 </tr>
 );
 })}
 </tbody>
 </table>
 </div>
 )}
 </div>
 </div>
 )}
 {selectedBookingDossier && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-in fade-in">
 <div className="w-full max-w-2xl bg-[#141414] border border-[#FF4D00]/40 rounded-sm p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-6">
 
 {/* Modal Header */}
 <div className="flex items-start justify-between gap-4 border-b border-white/[0.12] pb-4">
 <div>
 <div className="flex items-center gap-2">
 <span className="text-[10px] font-mono tracking-widest px-2.5 py-0.5 rounded-sm bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40 font-bold uppercase">
 DOSSIER SESSIONE UFFICIALE
 </span>
 <span className="text-xs font-mono text-[#888885]">
 {selectedBookingDossier.orderCode}
 </span>
 </div>
 <h3 className="text-xl sm:text-2xl font-heading font-black text-[#EDEDEB] mt-1">
 {selectedBookingDossier.serviceTitle}
 </h3>
 </div>

 <div className="flex items-center gap-2">
 <button
 type="button"
 onClick={() => window.print()}
 className="p-2 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 hover:text-[#EDEDEB] transition-colors cursor-pointer"
 title="Stampa Scheda o Salva in PDF"
 >
 <Printer className="w-4 h-4" />
 </button>
 <button
 type="button"
 onClick={() => setSelectedBookingDossier(null)}
 className="p-2 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#888885] hover:text-[#EDEDEB] transition-colors cursor-pointer"
 >
 <X className="w-4 h-4" />
 </button>
 </div>
 </div>

 {/* Badges Strip */}
 <div className="flex flex-wrap items-center gap-2">
 <span className={`text-xs font-mono uppercase px-3 py-1 rounded-sm border font-bold ${
 selectedBookingDossier.status === 'confermata' ? 'bg-emerald-950 text-emerald-400 border-emerald-500/40' :
 selectedBookingDossier.status === 'completata' ? 'bg-blue-950 text-blue-400 border-blue-500/40' :
 selectedBookingDossier.status === 'in_attesa' ? 'bg-[#FF4D00]/10 text-[#FF4D00] border-[#FF4D00]/40 animate-pulse' :
 'bg-red-950 text-red-400 border-red-500/40'
 }`}>
 Stato: {selectedBookingDossier.status}
 </span>

 <span className={`text-xs font-mono uppercase px-3 py-1 rounded-sm border ${
 selectedBookingDossier.paymentStatus === 'saldato' ? 'bg-emerald-950 text-emerald-400 border-emerald-500/30 font-bold' :
 'bg-[#1C1C1C] text-[#EDEDEB]/80 border-white/[0.12]'
 }`}>
 PayPal: {selectedBookingDossier.paymentStatus === 'saldato' ? 'Saldato' : 'In Sospeso / Da Saldare'}
 </span>

 {selectedBookingDossier.calendarSynced && (
 <span className="text-xs font-mono px-3 py-1 rounded-sm bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5 font-semibold">
 <Calendar className="w-3.5 h-3.5" />
 <span>Sincronizzato in Google Calendar</span>
 </span>
 )}
 </div>

 {/* Client & Session Information Dossier */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-2">
 <span className="text-[#888885] uppercase tracking-widest text-[10px] block font-bold">
 Dati Artista / Cliente
 </span>
 <p><span className="text-[#888885]">Nome:</span> <strong className="text-[#EDEDEB]">{selectedBookingDossier.userName}</strong></p>
 <p><span className="text-[#888885]">Email:</span> <span className="text-[#EDEDEB]">{selectedBookingDossier.userEmail}</span></p>
 <p><span className="text-[#888885]">Telefono:</span> <span className="text-[#EDEDEB]">{selectedBookingDossier.userPhone || 'Non specificato'}</span></p>
 <p><span className="text-[#888885]">ID Artista:</span> <span className="text-[#888885]">{selectedBookingDossier.userId}</span></p>
 </div>

 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] space-y-2">
 <span className="text-[#888885] uppercase tracking-widest text-[10px] block font-bold">
 Dettagli Sessione & Orario
 </span>
 <p><span className="text-[#888885]">Data Prenotata:</span> <strong className="text-[#FF4D00]">{selectedBookingDossier.date}</strong></p>
 <p><span className="text-[#888885]">Fascia Oraria:</span> <strong className="text-[#EDEDEB]">{selectedBookingDossier.time}</strong></p>
 <p><span className="text-[#888885]">Durata Studio:</span> <span className="text-[#EDEDEB]">{selectedBookingDossier.hours} ore</span></p>
 <p><span className="text-[#888885]">Location:</span> <span className="text-[#888885]">171 Studio - Messina</span></p>
 </div>
 </div>

 {/* Financial & PayPal Information */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/30 text-xs font-mono space-y-3">
 <div className="flex items-center justify-between border-b border-white/[0.12] pb-2">
 <span className="text-[#888885] uppercase text-[10px] font-bold">
 Riepilogo Finanziario & PayPal Studio
 </span>
 <strong className="text-emerald-400 text-lg font-bold">
 {selectedBookingDossier.estimatedPrice} €
 </strong>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#EDEDEB]/80">
 <p><span className="text-[#888885]">Beneficiario PayPal:</span> <span className="text-[#EDEDEB] font-bold">{siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL}</span></p>
 <p><span className="text-[#888885]">Metodo:</span> <span>Saldo anticipato PayPal o in studio</span></p>
 </div>

 <div className="flex flex-wrap items-center gap-2 pt-2">
 <a
 href={selectedBookingDossier.paypalPaymentUrl || getPayPalPaymentUrl(selectedBookingDossier.estimatedPrice, selectedBookingDossier.orderCode, siteContent.paypalEmail || STUDIO_PAYPAL_EMAIL)}
 target="_blank"
 rel="noopener noreferrer"
 className="px-3 py-1.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-bold text-xs flex items-center gap-1.5 transition-colors"
 >
 <ExternalLink className="w-3.5 h-3.5" />
 <span>Apri Checkout PayPal ({selectedBookingDossier.estimatedPrice}€)</span>
 </a>

 <button
 type="button"
 onClick={() => updateBookingPayment(selectedBookingDossier.id, selectedBookingDossier.paymentStatus === 'saldato' ? 'in_attesa' : 'saldato')}
 className="px-3 py-1.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB] text-xs transition-colors cursor-pointer"
 >
 {selectedBookingDossier.paymentStatus === 'saldato' ? 'Segna come Non Saldato' : '✓ Segna come Saldato'}
 </button>
 </div>
 </div>

 {/* Google Calendar & Universal Calendar Section */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs font-mono space-y-2">
 <span className="text-[#888885] uppercase text-[10px] font-bold block">
 Google Calendar & Calendario Universale (.ICS)
 </span>
 <div className="flex flex-wrap items-center justify-between gap-3">
 <span className="text-[#EDEDEB]/80">
 {selectedBookingDossier.calendarSynced 
 ? `Sincronizzato: ID Evento #${selectedBookingDossier.calendarEventId || 'primary'}`
 : 'Disponibile per sincronizzazione immediata con 1 click (senza autorizzazioni).'}
 </span>

 <div className="flex flex-wrap items-center gap-2">
 <button
 type="button"
 onClick={() => openGoogleCalendarWeb(selectedBookingDossier.id)}
 className="px-3 py-1.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#FF4D00] border border-white/[0.12] text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
 title="Aggiungi automaticamente al tuo Google Calendar"
 >
 <Calendar className="w-3.5 h-3.5" />
 <span>Aggiungi a Google Cal (1 Click)</span>
 <ExternalLink className="w-3 h-3" />
 </button>

 <button
 type="button"
 onClick={() => downloadBookingCalendarIcs(selectedBookingDossier.id)}
 className="px-3 py-1.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB] border border-white/[0.12] text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
 title="Scarica file .ICS universale compatibile con iPhone, Mac, Windows Outlook e Android"
 >
 <Download className="w-3.5 h-3.5" />
 <span>Scarica .ICS</span>
 </button>
 </div>
 </div>
 </div>

 {/* Email Dispatch Section (Senza Google OAuth) */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-blue-500/30 text-xs font-mono space-y-3">
 <div className="flex items-center justify-between border-b border-white/[0.12] pb-2">
 <span className="text-blue-400 uppercase text-[10px] font-bold flex items-center gap-1.5">
 <Mail className="w-3.5 h-3.5" />
 <span>Invio Email al Cliente (Senza Google OAuth)</span>
 </span>
 <span className="text-[10px] text-[#888885] font-mono">
 Destinatario: {selectedBookingDossier.userEmail}
 </span>
 </div>

 <p className="text-[#EDEDEB]/80 text-[11px]">
 Invia con 1 click l'email di conferma o ricevuta con codice ordine e link PayPal già compilati:
 </p>

 <div className="flex flex-wrap items-center gap-2 pt-1">
 <button
 type="button"
 onClick={() => openGmailWebCompose(selectedBookingDossier.id, 'confirmation')}
 className="px-3.5 py-1.5 rounded-sm bg-blue-500 hover:bg-blue-400 text-[#EDEDEB] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
 title="Apre mail.google.com con il testo di conferma pronto per l'invio"
 >
 <Globe className="w-3.5 h-3.5" />
 <span>Invia Conferma via Gmail Web (1 Click)</span>
 </button>

 <button
 type="button"
 onClick={() => openGmailWebCompose(selectedBookingDossier.id, 'receipt')}
 className="px-3 py-1.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#FF4D00] border border-white/[0.12] text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
 title="Apre mail.google.com con il riepilogo/ricevuta pronto"
 >
 <Mail className="w-3.5 h-3.5" />
 <span>Invia Ricevuta via Gmail Web</span>
 </button>

 <button
 type="button"
 onClick={() => openMailtoCompose(selectedBookingDossier.id, 'confirmation')}
 className="px-3 py-1.5 rounded-sm bg-[#141414] hover:bg-[#1C1C1C] text-[#EDEDEB]/80 border border-white/[0.12] text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
 title="Invia tramite programma di posta del computer (Apple Mail / Outlook)"
 >
 <Mail className="w-3.5 h-3.5" />
 <span>App Posta (Mailto)</span>
 </button>
 </div>
 </div>

 {/* Google Drive Delivery Section in Dossier */}
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-emerald-500/40 text-xs font-mono space-y-3">
 <div className="flex items-center justify-between border-b border-white/[0.12] pb-2">
 <span className="text-emerald-400 uppercase text-[10px] font-bold flex items-center gap-1.5">
 <FolderOpen className="w-3.5 h-3.5" />
 <span>Consegna File e Master via Google Drive</span>
 </span>
 <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
 selectedBookingDossier.driveDeliveryStatus === 'download_confermato'
 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
 : selectedBookingDossier.driveDeliveryUrl
 ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
 : 'bg-[#1C1C1C] text-[#888885]'
 }`}>
 {selectedBookingDossier.driveDeliveryStatus === 'download_confermato'
 ? `✓ Download Confermato (${selectedBookingDossier.driveDownloadedAt ? new Date(selectedBookingDossier.driveDownloadedAt).toLocaleDateString('it-IT') : ''})`
 : selectedBookingDossier.driveDeliveryUrl
 ? '⏳ In attesa di download'
 : 'Non ancora consegnato'}
 </span>
 </div>

 <div className="flex flex-col sm:flex-row items-center gap-2">
 <input
 type="url"
 placeholder="Incolla link Google Drive per questa sessione..."
 defaultValue={selectedBookingDossier.driveDeliveryUrl || ''}
 id={`dossier-drive-input-${selectedBookingDossier.id}`}
 className="flex-1 px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-[#EDEDEB] text-xs outline-none focus:border-emerald-400 font-mono"
 />
 <button
 type="button"
 onClick={() => {
 const input = document.getElementById(`dossier-drive-input-${selectedBookingDossier.id}`) as HTMLInputElement;
 if (input && input.value.trim()) {
 updateBookingDriveDelivery(selectedBookingDossier.id, input.value.trim());
 setDeskActionNotice(`Link Google Drive salvato per l'ordine #${selectedBookingDossier.orderCode}!`);
 setTimeout(() => setDeskActionNotice(null), 4000);
 }
 }}
 className="px-4 py-2 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-black font-bold uppercase text-xs flex items-center gap-1 cursor-pointer shrink-0"
 >
 <Save className="w-3.5 h-3.5" />
 <span>Salva Link Drive</span>
 </button>
 {selectedBookingDossier.driveDeliveryUrl && (
 <button
 type="button"
 onClick={() => {
 if (selectedBookingDossier.driveDeliveryUrl && isSafeExternalUrl(selectedBookingDossier.driveDeliveryUrl)) {
 window.open(selectedBookingDossier.driveDeliveryUrl, '_blank', 'noopener,noreferrer');
 }
 confirmBookingDriveDownload(selectedBookingDossier.id, 'master');
 }}
 className="px-3.5 py-2 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB] text-xs flex items-center gap-1 cursor-pointer border border-white/[0.12] shrink-0"
 >
 <FolderOpen className="w-3.5 h-3.5 text-emerald-400" />
 <span>Apri & Notifica</span>
 </button>
 )}
 </div>
 </div>

 {/* Project Notes */}
 {selectedBookingDossier.notes && (
 <div className="p-4 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs font-mono space-y-1">
 <span className="text-[#888885] uppercase text-[10px] font-bold block">Note e Specifiche Progetto Fornite dall'Artista</span>
 <p className="text-[#EDEDEB] italic">"{selectedBookingDossier.notes}"</p>
 </div>
 )}

 {/* Audit History Timeline */}
 <div className="p-4 rounded-sm bg-[#0A0A0A]/60 border border-white/[0.12] text-[11px] font-mono space-y-1 text-[#888885]">
 <span className="text-[#888885] uppercase text-[10px] font-bold block">Audit Trail & Tracciamento Storico</span>
 <p>• Creata il: {new Date(selectedBookingDossier.createdAt).toLocaleString('it-IT')}</p>
 {selectedBookingDossier.processedAt && (
 <p>• Gestita e archiviata il: {new Date(selectedBookingDossier.processedAt).toLocaleString('it-IT')} da {selectedBookingDossier.processedBy || MASTER_EMAIL}</p>
 )}
 {selectedBookingDossier.cancellationReason && (
 <p className="text-red-400">• Motivo Annullamento: {selectedBookingDossier.cancellationReason}</p>
 )}
 {selectedBookingDossier.calendarSyncedAt && (
 <p className="text-emerald-400">• Sincronizzata su Google Calendar il: {new Date(selectedBookingDossier.calendarSyncedAt).toLocaleString('it-IT')}</p>
 )}
 </div>

 {/* Close Button */}
 <div className="flex items-center justify-end pt-2">
 <button
 type="button"
 onClick={() => setSelectedBookingDossier(null)}
 className="px-6 py-2.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB] text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
 >
 Chiudi Scheda
 </button>
 </div>

 </div>
 </div>
 )}

 {/* MODAL: AGGIUNGI SESSIONE DIRETTA IN STUDIO (OFFLINE / FUORI SITO) */}
 {showAddDirectSession && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-in fade-in duration-200">
 <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-sm bg-[#141414] border border-[#FF4D00]/40 p-6 sm:p-8 space-y-6 shadow-2xl">
 
 <div className="flex items-start justify-between border-b border-white/[0.12] pb-4">
 <div>
 <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-sm bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/40 font-bold flex items-center gap-1.5 w-fit">
 <Sparkles className="w-3 h-3" />
 <span>REGISTRAZIONE MANUALE SESSIONE 171 STUDIO</span>
 </span>
 <h3 className="text-xl sm:text-2xl font-heading font-black text-[#EDEDEB] mt-2">
 Aggiungi Sessione Fuori Sito (Offline / Diretta)
 </h3>
 <p className="text-xs text-[#888885] font-mono mt-0.5">
 Inserisci sessioni concordate di persona, su WhatsApp o per telefono, con i servizi erogati e i prezzi pagati.
 </p>
 </div>

 <button
 type="button"
 onClick={() => setShowAddDirectSession(false)}
 className="p-2 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#888885] hover:text-[#EDEDEB] transition-colors cursor-pointer"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 <form onSubmit={handleCreateDirectSession} className="space-y-4 text-xs font-mono">
 {/* Artista e Progetto */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block uppercase text-[#888885] mb-1 font-bold">
 Nome Artista / Cliente *
 </label>
 <input
 type="text"
 required
 value={directArtistName}
 onChange={(e) => setDirectArtistName(e.target.value)}
 placeholder="Es. Marco Rossi / Darko 171"
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block uppercase text-[#888885] mb-1">
 Titolo Brano / Nome Progetto
 </label>
 <input
 type="text"
 value={directArtistProject}
 onChange={(e) => setDirectArtistProject(e.target.value)}
 placeholder="Es. Singolo 'Messina Trap' o Album EP"
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 {/* Contatti Artista (Opzionali) */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block uppercase text-[#888885] mb-1">
 Email Artista (Opzionale)
 </label>
 <input
 type="email"
 value={directArtistEmail}
 onChange={(e) => setDirectArtistEmail(e.target.value)}
 placeholder="artista@email.it"
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block uppercase text-[#888885] mb-1">
 Telefono / WhatsApp (Opzionale)
 </label>
 <input
 type="tel"
 value={directArtistPhone}
 onChange={(e) => setDirectArtistPhone(e.target.value)}
 placeholder="+39 340 000 0000"
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 {/* Servizio Principale & Preset Rapidi */}
 <div>
 <label className="block uppercase text-[#888885] mb-1 font-bold">
 Servizio Principale Erogato *
 </label>
 <input
 type="text"
 required
 value={directServiceTitle}
 onChange={(e) => setDirectServiceTitle(e.target.value)}
 placeholder="Es. Registrazione Vocale, Mix & Master Stereo..."
 className="w-full px-4 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-sm text-[#EDEDEB] focus:border-[#FF4D00] outline-none font-bold"
 />

 {/* Preset Chips */}
 <div className="flex flex-wrap gap-1.5 mt-2">
 {[
 'Registrazione Vocale',
 'Mix & Master Stereo',
 'Produzione Beat Inedito',
 'Vocal Tuning & Melodyne',
 'Sessione Notturna Full',
 'Doppiaggio & Voiceover',
 'Mastering Analogico DDP',
 ].map((preset) => (
 <button
 key={preset}
 type="button"
 onClick={() => {
 setDirectServiceTitle(preset);
 handleAddDirectTag(preset);
 }}
 className="px-2.5 py-1 rounded-sm bg-[#0A0A0A] hover:bg-[#1C1C1C] border border-white/[0.12] hover:border-[#FF4D00]/40 text-[10px] text-[#EDEDEB]/80 hover:text-[#EDEDEB] transition-colors cursor-pointer"
 >
 + {preset}
 </button>
 ))}
 </div>
 </div>

 {/* Servizi Erogati / Dettaglio Voci (Tag List) */}
 <div>
 <label className="block uppercase text-[#888885] mb-1">
 Elenco Servizi & Lavorazioni Erogate:
 </label>
 <div className="flex flex-wrap gap-1.5 p-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] min-h-[42px] items-center">
 {directServicesTags.map((tag) => (
 <span 
 key={tag}
 className="px-2.5 py-1 rounded-sm bg-[#FF4D00]/20 text-[#FF4D00] border border-[#FF4D00]/30 text-[11px] flex items-center gap-1.5 font-bold"
 >
 <span>{tag}</span>
 <button
 type="button"
 onClick={() => handleRemoveDirectTag(tag)}
 className="text-[#888885] hover:text-red-400 font-bold"
 >
 ×
 </button>
 </span>
 ))}
 
 <div className="flex items-center gap-1.5 flex-1 min-w-[140px]">
 <input
 type="text"
 value={customTagInput}
 onChange={(e) => setCustomTagInput(e.target.value)}
 onKeyDown={(e) => {
 if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
 e.preventDefault();
 if (customTagInput.trim()) {
 handleAddDirectTag(customTagInput);
 setCustomTagInput('');
 }
 }
 }}
 placeholder="Aggiungi lavorazione e premi Invio..."
 className="w-full bg-transparent text-[#EDEDEB] text-xs outline-none px-2 py-1 placeholder:text-[#666663]"
 />
 {customTagInput.trim() && (
 <button
 type="button"
 onClick={() => {
 handleAddDirectTag(customTagInput);
 setCustomTagInput('');
 }}
 className="px-2 py-1 rounded bg-[#FF4D00] text-black font-bold text-[10px]"
 >
 Aggiungi
 </button>
 )}
 </div>
 </div>
 </div>

 {/* Data, Orario e Durata Ore */}
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
 <div>
 <label className="block uppercase text-[#888885] mb-1">
 Data Sessione *
 </label>
 <input
 type="date"
 required
 value={directDate}
 onChange={(e) => setDirectDate(e.target.value)}
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block uppercase text-[#888885] mb-1">
 Orario Inizio *
 </label>
 <input
 type="text"
 required
 value={directTime}
 onChange={(e) => setDirectTime(e.target.value)}
 placeholder="15:00"
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block uppercase text-[#888885] mb-1">
 Ore Impiegate
 </label>
 <input
 type="number"
 min={1}
 max={24}
 value={directHours}
 onChange={(e) => setDirectHours(Number(e.target.value))}
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 {/* Prezzo Pagato, Metodo Pagamento e Stato */}
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-sm bg-[#0A0A0A] border border-[#FF4D00]/30">
 <div>
 <label className="block uppercase text-[#FF4D00] font-bold mb-1">
 Prezzo Pagato (€) *
 </label>
 <input
 type="number"
 min={0}
 required
 value={directPrice}
 onChange={(e) => setDirectPrice(Number(e.target.value))}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-base font-bold text-emerald-400 focus:border-[#FF4D00] outline-none"
 />
 </div>

 <div>
 <label className="block uppercase text-[#888885] mb-1">
 Metodo di Pagamento
 </label>
 <select
 value={directPaymentMethod}
 onChange={(e) => setDirectPaymentMethod(e.target.value as any)}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 >
 <option value="contanti">Contanti in Studio</option>
 <option value="pos_carta">POS / Carta di Debito o Credito</option>
 <option value="bonifico">Bonifico Bancario</option>
 <option value="paypal">PayPal</option>
 <option value="altro">Altro / Baratto</option>
 </select>
 </div>

 <div>
 <label className="block uppercase text-[#888885] mb-1">
 Stato Pagamento
 </label>
 <select
 value={directPaymentStatus}
 onChange={(e) => setDirectPaymentStatus(e.target.value as any)}
 className="w-full px-3 py-2 rounded-sm bg-[#141414] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 >
 <option value="saldato">✓ Saldato Interamente</option>
 <option value="pagamento_in_studio">Acconto / In Studio</option>
 <option value="in_attesa">In Attesa di Ricezione</option>
 </select>
 </div>
 </div>

 {/* Stato Sessione & Note */}
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
 <div>
 <label className="block uppercase text-[#888885] mb-1">
 Stato Sessione
 </label>
 <select
 value={directStatus}
 onChange={(e) => setDirectStatus(e.target.value as any)}
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 >
 <option value="confermata">Confermata (In Calendario)</option>
 <option value="completata">Completata (Eseguita & Archiviata)</option>
 </select>
 </div>

 <div className="sm:col-span-2">
 <label className="block uppercase text-[#888885] mb-1">
 Note Interne / Dettagli Tecnici
 </label>
 <input
 type="text"
 value={directNotes}
 onChange={(e) => setDirectNotes(e.target.value)}
 placeholder="Es. Microfono Neumann U87, pre-amplificatore valvolare..."
 className="w-full px-3 py-2 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
 />
 </div>
 </div>

 {/* Action Buttons */}
 <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.12]">
 <button
 type="button"
 onClick={() => setShowAddDirectSession(false)}
 className="px-5 py-2.5 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 text-xs font-mono uppercase transition-colors cursor-pointer"
 >
 Annulla
 </button>

 <button
 type="submit"
 className="px-6 py-2.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-xl flex items-center gap-2 cursor-pointer"
 >
 <Check className="w-4 h-4" />
 <span>Salva Sessione Fuori Sito ({directPrice}€)</span>
 </button>
 </div>

 </form>

 </div>
 </div>
 )}

 {bookingToCancel && (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
 <div className="w-full max-w-md rounded-sm bg-[#141414] border border-red-500/40 p-6 space-y-4 shadow-2xl">
 <div className="flex items-center justify-between">
 <h4 className="text-lg font-heading font-bold text-[#EDEDEB]">
 Annulla Sessione #{bookingToCancel.orderCode}
 </h4>
 <button
 type="button"
 onClick={() => setBookingToCancel(null)}
 className="text-[#888885] hover:text-[#EDEDEB] cursor-pointer"
 >
 <X className="w-5 h-5" />
 </button>
 </div>
 <p className="text-xs font-mono text-[#EDEDEB]/80">
 La sessione di <strong className="text-[#EDEDEB]">{bookingToCancel.userName}</strong> ({bookingToCancel.date} alle {bookingToCancel.time}) verrà spostata nello <strong>Storico</strong> con stato <strong className="text-red-400">ANNULLATA</strong>.
 </p>
 <div>
 <label className="block text-[11px] font-mono uppercase text-[#888885] mb-1.5">
 Motivo annullamento (opzionale)
 </label>
 <input
 type="text"
 value={cancelReasonDraft}
 onChange={(e) => setCancelReasonDraft(e.target.value)}
 placeholder="Es. Richiesta dall'artista o orario non disponibile"
 className="w-full px-3.5 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-xs font-mono text-[#EDEDEB] focus:border-red-400 outline-none"
 />
 </div>
 <div className="flex items-center justify-end gap-2 pt-2">
 <button
 type="button"
 onClick={() => setBookingToCancel(null)}
 className="px-4 py-2 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 text-xs font-mono uppercase cursor-pointer"
 >
 Chiudi
 </button>
 <button
 type="button"
 onClick={confirmCancelBooking}
 className="px-4 py-2 rounded-sm bg-red-600 hover:bg-red-500 text-[#EDEDEB] font-bold text-xs font-mono uppercase cursor-pointer"
 >
 Conferma Annullamento
 </button>
 </div>
 </div>
 </div>
 )}

 {bookingToDelete && (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
 <div className="w-full max-w-md rounded-sm bg-[#141414] border border-red-500/40 p-6 space-y-4 shadow-2xl">
 <h4 className="text-lg font-heading font-bold text-[#EDEDEB]">
 Elimina Sessione #{bookingToDelete.orderCode}
 </h4>
 <p className="text-xs font-mono text-[#EDEDEB]/80">
 Sei sicuro di voler eliminare definitivamente la sessione di <strong className="text-[#EDEDEB]">{bookingToDelete.userName}</strong> dall&apos;archivio? Questa azione non può essere annullata.
 </p>
 <div className="flex items-center justify-end gap-2 pt-2">
 <button
 type="button"
 onClick={() => setBookingToDelete(null)}
 className="px-4 py-2 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 text-xs font-mono uppercase cursor-pointer"
 >
 Annulla
 </button>
 <button
 type="button"
 onClick={() => {
 const target = bookingToDelete;
 setBookingToDelete(null);
 deleteBookingPermanently(target.id);
 setDeskActionNotice(`Sessione #${target.orderCode} eliminata definitivamente dall'archivio.`);
 setTimeout(() => setDeskActionNotice(null), 5000);
 }}
 className="px-4 py-2 rounded-sm bg-red-600 hover:bg-red-500 text-[#EDEDEB] font-bold text-xs font-mono uppercase cursor-pointer"
 >
 Elimina Definitivamente
 </button>
 </div>
 </div>
 </div>
 )}

 {userToDelete && (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
 <div className="w-full max-w-md rounded-sm bg-[#141414] border border-red-500/40 p-6 space-y-4 shadow-2xl">
 <h4 className="text-lg font-heading font-bold text-[#EDEDEB]">
 Elimina Account Cliente
 </h4>
 <p className="text-xs font-mono text-[#EDEDEB]/80">
 Sei sicuro di voler eliminare manualmente l&apos;account di <strong className="text-[#EDEDEB]">{userToDelete.name}</strong> ({userToDelete.email})?
 </p>
 <div className="flex items-center justify-end gap-2 pt-2">
 <button
 type="button"
 onClick={() => setUserToDelete(null)}
 className="px-4 py-2 rounded-sm bg-[#1C1C1C] hover:bg-[#262626] text-[#EDEDEB]/80 text-xs font-mono uppercase cursor-pointer"
 >
 Annulla
 </button>
 <button
 type="button"
 onClick={async () => {
 const target = userToDelete;
 setUserToDelete(null);
 await deleteUserAccount(target.email);
 setPurgeFeedback(`Account ${target.email} eliminato manualmente.`);
 setTimeout(() => setPurgeFeedback(null), 5000);
 }}
 className="px-4 py-2 rounded-sm bg-red-600 hover:bg-red-500 text-[#EDEDEB] font-bold text-xs font-mono uppercase cursor-pointer"
 >
 Elimina Account
 </button>
 </div>
 </div>
 </div>
 )}

 <MasterCommandPalette
 open={commandOpen}
 onOpenChange={setCommandOpen}
 onSelectTab={(tab: MasterTabId) => setActiveTab(tab)}
 onExportBookingsCsv={() => exportBookingsToCsv(bookings)}
 onExportUsersCsv={() => exportUsersToCsv(registeredUsers)}
 onExportOrdersCsv={() => exportAlbumOrdersToCsv(albumOrders)}
 onExportBackupJson={handleExportDatabaseBackup}
 onNewDirectSession={() => setShowAddDirectSession(true)}
 />

 </div>
 );
};