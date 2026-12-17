import React, { useEffect } from 'react';
import { Command } from 'cmdk';
import {
  Search,
  Calendar,
  Cpu,
  Users,
  Landmark,
  Disc,
  Activity,
  Mail,
  Download,
  Plus,
  Eye,
  Inbox,
  Archive,
  BarChart3,
  Bug,
  Heart,
  Tag,
  Sliders,
  Edit3,
  FolderOpen,
  X,
} from 'lucide-react';

export type MasterTabId =
  | 'preview'
  | 'cms'
  | 'pricing'
  | 'vouchers'
  | 'calendar'
  | 'desk'
  | 'deliveries'
  | 'album_orders'
  | 'plugin_bug_reports'
  | 'plugin_donations'
  | 'history'
  | 'analytics'
  | 'fiscal'
  | 'emails'
  | 'plugins'
  | 'audit'
  | 'users';

interface MasterCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTab: (tab: MasterTabId) => void;
  onExportBookingsCsv: () => void;
  onExportUsersCsv: () => void;
  onExportOrdersCsv: () => void;
  onExportBackupJson: () => void;
  onNewDirectSession: () => void;
}

const TAB_ITEMS: { id: MasterTabId; label: string; keywords: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'desk', label: 'Desk Prenotazioni', keywords: 'prenotazioni sessioni studio', icon: Inbox },
  { id: 'calendar', label: 'Calendario & Orari', keywords: 'calendario slot google calendar', icon: Calendar },
  { id: 'users', label: 'Utenti Registrati', keywords: 'clienti account email ruoli', icon: Users },
  { id: 'fiscal', label: 'Fiscalità & Tasse (IVA 22%)', keywords: 'fiscale tasse iva f24 fatture', icon: Landmark },
  { id: 'album_orders', label: 'Ordini The God Cypher', keywords: 'album cd vinile ordini', icon: Disc },
  { id: 'plugins', label: 'Suite Plugin 171', keywords: 'realtune easyvoice cleanreso perfectpre', icon: Cpu },
  { id: 'deliveries', label: 'Consegne & Stems Drive', keywords: 'stems master mix consegne', icon: FolderOpen },
  { id: 'analytics', label: 'Analytics & Trend', keywords: 'grafici statistiche trend', icon: BarChart3 },
  { id: 'emails', label: 'Email & Automazioni', keywords: 'gmail template email outbox', icon: Mail },
  { id: 'vouchers', label: 'Voucher & Sconti', keywords: 'codici sconto promo', icon: Tag },
  { id: 'pricing', label: 'Listino & Tariffe', keywords: 'prezzi ore microfoni', icon: Sliders },
  { id: 'cms', label: 'CMS Testi & Playlist', keywords: 'testi sito spotify youtube', icon: Edit3 },
  { id: 'plugin_bug_reports', label: 'Plugin Bug Reports', keywords: 'bug segnalazioni tester', icon: Bug },
  { id: 'plugin_donations', label: 'Donazioni & Supporter', keywords: 'paypal supporter donazioni', icon: Heart },
  { id: 'audit', label: 'Audit Log Eventi', keywords: 'log attività sicurezza', icon: Activity },
  { id: 'history', label: 'Storico & Archivio', keywords: 'archivio completate annullate', icon: Archive },
  { id: 'preview', label: 'Anteprima Live Sito', keywords: 'preview desktop mobile', icon: Eye },
];

export const MasterCommandPalette: React.FC<MasterCommandPaletteProps> = ({
  open,
  onOpenChange,
  onSelectTab,
  onExportBookingsCsv,
  onExportUsersCsv,
  onExportOrdersCsv,
  onExportBackupJson,
  onNewDirectSession,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  const runAndClose = (fn: () => void) => {
    fn();
    onOpenChange(false);
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/85 flex items-start justify-center pt-20 px-4"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-xl rounded-sm border border-white/[0.12] bg-[#0A0A0A] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="w-full text-[#EDEDEB]" label="Comando Rapido Master">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.12] bg-[#141414]">
            <Search className="w-4 h-4 text-[#FF4D00] shrink-0" />
            <Command.Input
              autoFocus
              placeholder="Cerca sezione, azione o export CSV... (ESC per chiudere)"
              className="w-full bg-transparent text-sm text-[#EDEDEB] placeholder:text-[#888885] outline-none"
            />
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="p-1 rounded-sm text-[#888885] hover:text-[#EDEDEB] hover:bg-[#0A0A0A] cursor-pointer"
              aria-label="Chiudi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <Command.List className="max-h-96 overflow-y-auto p-2 space-y-2">
            <Command.Empty className="py-8 text-center text-xs font-mono text-[#888885]">
              Nessun comando trovato.
            </Command.Empty>

            <Command.Group
              heading="Azioni Rapide & Export"
              className="text-[10px] font-mono uppercase tracking-widest text-[#888885] px-2 py-1"
            >
              <Command.Item
                value="nuova sessione fuori sito prenota"
                onSelect={() => runAndClose(onNewDirectSession)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-sm text-xs font-mono text-[#FF4D00] aria-selected:bg-[#FF4D00]/15 aria-selected:text-[#EDEDEB] cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#FF4D00]" />
                <span>+ Nuova Sessione Fuori Sito</span>
              </Command.Item>
              <Command.Item
                value="export csv prenotazioni excel"
                onSelect={() => runAndClose(onExportBookingsCsv)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-sm text-xs font-mono text-[#EDEDEB] aria-selected:bg-[#141414] aria-selected:text-[#EDEDEB] cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Esporta Prenotazioni in CSV (Excel)</span>
              </Command.Item>
              <Command.Item
                value="export csv utenti clienti excel"
                onSelect={() => runAndClose(onExportUsersCsv)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-sm text-xs font-mono text-[#EDEDEB] aria-selected:bg-[#141414] aria-selected:text-[#EDEDEB] cursor-pointer"
              >
                <Download className="w-4 h-4 text-blue-400" />
                <span>Esporta Utenti Registrati in CSV</span>
              </Command.Item>
              <Command.Item
                value="export csv ordini album the god cypher"
                onSelect={() => runAndClose(onExportOrdersCsv)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-sm text-xs font-mono text-[#EDEDEB] aria-selected:bg-[#141414] aria-selected:text-[#EDEDEB] cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#E52521]" />
                <span>Esporta Ordini Album in CSV</span>
              </Command.Item>
              <Command.Item
                value="backup completo json database firestore"
                onSelect={() => runAndClose(onExportBackupJson)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-sm text-xs font-mono text-[#EDEDEB] aria-selected:bg-[#141414] aria-selected:text-[#EDEDEB] cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#FF4D00]" />
                <span>Scarica Backup Completo JSON</span>
              </Command.Item>
            </Command.Group>

            <Command.Group
              heading="Sezioni Gestionale"
              className="text-[10px] font-mono uppercase tracking-widest text-[#888885] px-2 py-1"
            >
              {TAB_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Command.Item
                    key={item.id}
                    value={`${item.label} ${item.keywords}`}
                    onSelect={() => runAndClose(() => onSelectTab(item.id))}
                    className="flex items-center gap-3 px-3 py-2 rounded-sm text-xs font-mono text-[#888885] aria-selected:bg-[#141414] aria-selected:text-[#EDEDEB] cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-[#888885]" />
                    <span>{item.label}</span>
                  </Command.Item>
                );
              })}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
};
