import React, { useMemo, useState } from 'react';
import {
  Landmark, Calculator, CheckCircle2, Save,
  ShieldCheck, FileSpreadsheet
} from 'lucide-react';
import { toast } from 'sonner';
import { useStudio } from '../context/StudioContext';
import { calculateVatBreakdown } from '../utils/pricing';

export const FiscalTaxPanel: React.FC = () => {
  const {
    siteContent,
    updateSiteContent,
    bookings,
    albumOrders,
    pluginDonations,
  } = useStudio();

  const [fiscalRegime, setFiscalRegime] = useState<'ordinario_iva_22' | 'forfettario_0'>(
    siteContent.fiscalRegime || 'ordinario_iva_22'
  );
  const [vatRatePercent, setVatRatePercent] = useState<number>(siteContent.vatRatePercent ?? 22);
  const [taxReservePercent, setTaxReservePercent] = useState<number>(siteContent.taxReservePercent ?? 25);
  const [fiscalBusinessName, setFiscalBusinessName] = useState<string>(
    siteContent.fiscalBusinessName || '171 Studio — Igor Rozanov'
  );
  const [fiscalVatNumber, setFiscalVatNumber] = useState<string>(siteContent.fiscalVatNumber || '');
  const [fiscalSdiCode, setFiscalSdiCode] = useState<string>(siteContent.fiscalSdiCode || '');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveFiscalSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent({
      fiscalRegime,
      vatEnabled: fiscalRegime === 'ordinario_iva_22',
      vatRatePercent: fiscalRegime === 'ordinario_iva_22' ? Math.max(0, vatRatePercent) : 0,
      pricesIncludeVat: false,
      taxReservePercent: Math.max(0, Math.min(80, taxReservePercent)),
      fiscalBusinessName: fiscalBusinessName.trim(),
      fiscalVatNumber: fiscalVatNumber.trim(),
      fiscalSdiCode: fiscalSdiCode.trim().toUpperCase(),
    });
    setSavedNotice(true);
    toast.success('Configurazione fiscale e IVA aggiornata');
    setTimeout(() => setSavedNotice(false), 3500);
  };

  // Compute fiscal ledger across paid/confirmed bookings, album orders, and donations
  const fiscalSummary = useMemo(() => {
    const validBookings = bookings.filter(
      (b) => b.status === 'confermata' || b.status === 'completata' || b.paymentStatus === 'saldato'
    );
    const validOrders = albumOrders.filter(
      (o) => o.paymentStatus === 'saldato' || o.status === 'completato' || o.status === 'spedito'
    );
    const validDonations = pluginDonations.filter(
      (d) => d.status === 'convalidata' || d.paymentStatus === 'saldato'
    );

    let grossTotal = 0;
    let vatTotal = 0;
    let netTotal = 0;

    const rows: Array<{
      date: string;
      code: string;
      type: string;
      customer: string;
      net: number;
      vat: number;
      gross: number;
    }> = [];

    validBookings.forEach((b) => {
      const gross = Number(b.estimatedPrice || 0);
      let net = b.netPrice ?? gross;
      let vat = b.vatAmount ?? 0;
      if (b.netPrice === undefined && b.vatAmount === undefined) {
        const vb = calculateVatBreakdown(gross, {
          vatEnabled: fiscalRegime === 'ordinario_iva_22',
          vatRatePercent,
          pricesIncludeVat: true,
          fiscalRegime,
        });
        net = vb.netAmount;
        vat = vb.vatAmount;
      }
      grossTotal += gross;
      netTotal += net;
      vatTotal += vat;
      rows.push({
        date: b.date || b.createdAt.slice(0, 10),
        code: b.orderCode || b.id,
        type: `Sessione: ${b.serviceTitle}`,
        customer: b.userName || b.userEmail,
        net,
        vat,
        gross,
      });
    });

    validOrders.forEach((o) => {
      const gross = Number(o.totalAmount || 0);
      const vb = calculateVatBreakdown(gross, {
        vatEnabled: fiscalRegime === 'ordinario_iva_22',
        vatRatePercent,
        pricesIncludeVat: true,
        fiscalRegime,
      });
      grossTotal += gross;
      netTotal += vb.netAmount;
      vatTotal += vb.vatAmount;
      rows.push({
        date: o.createdAt.slice(0, 10),
        code: o.orderCode,
        type: o.productTitle,
        customer: o.userName || o.userEmail,
        net: vb.netAmount,
        vat: vb.vatAmount,
        gross,
      });
    });

    validDonations.forEach((d) => {
      const gross = Number(d.amount || 0);
      grossTotal += gross;
      netTotal += gross;
      rows.push({
        date: d.createdAt.slice(0, 10),
        code: d.donationCode,
        type: 'Donazione Supporto Suite',
        customer: d.userName || d.userEmail || 'Supporter',
        net: gross,
        vat: 0,
        gross,
      });
    });

    const taxReserveAmount = Number(((netTotal * taxReservePercent) / 100).toFixed(2));
    const totalTaxesToSetAside = Number((vatTotal + taxReserveAmount).toFixed(2));
    const netProfitAfterTaxes = Number((grossTotal - totalTaxesToSetAside).toFixed(2));

    return {
      grossTotal: Number(grossTotal.toFixed(2)),
      netTotal: Number(netTotal.toFixed(2)),
      vatTotal: Number(vatTotal.toFixed(2)),
      taxReserveAmount,
      totalTaxesToSetAside,
      netProfitAfterTaxes,
      rows,
    };
  }, [bookings, albumOrders, pluginDonations, fiscalRegime, vatRatePercent, taxReservePercent]);

  const handleExportCsv = () => {
    const header = ['Data', 'Codice Ordine', 'Descrizione', 'Cliente', 'Imponibile (EUR)', 'IVA (EUR)', 'Totale Lordo (EUR)'];
    const csvRows = [
      header.join(';'),
      ...fiscalSummary.rows.map((r) =>
        [
          r.date,
          r.code,
          `"${r.type.replace(/"/g, '""')}"`,
          `"${r.customer.replace(/"/g, '""')}"`,
          r.net.toFixed(2).replace('.', ','),
          r.vat.toFixed(2).replace('.', ','),
          r.gross.toFixed(2).replace('.', ','),
        ].join(';')
      ),
    ];
    const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `registro_fiscale_171studio_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast.success('Registro fiscale CSV esportato');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="p-6 rounded-sm bg-[#141414] border border-[#FF4D00]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#FF4D00]/15 border border-[#FF4D00]/30 text-[#FF4D00] text-[10px] font-mono uppercase tracking-widest font-bold">
            <Landmark className="w-3.5 h-3.5" />
            <span>AUTOMAZIONE FISCALE, IVA & ACCANTONAMENTO TASSE</span>
          </div>
          <h2 className="text-2xl font-heading font-black text-[#EDEDEB]">
            Centro Fiscale & Calcolo Automatico Tasse
          </h2>
          <p className="text-xs text-[#888885] max-w-2xl">
            Gestisci l&apos;applicazione automatica dell&apos;IVA (22%) su prenotazioni, album e link PayPal (`tax=`), monitora l&apos;accantonamento imposte/INPS e scarica il registro corrispettivi CSV pronto per commercialista e F24.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="px-4 py-2.5 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Esporta Registro CSV (F24 / Commercialista)</span>
        </button>
      </div>

      {/* Live Fiscal KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-sm bg-[#141414] border border-white/[0.12] space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#888885]">Incasso Lordo Confermato</span>
          <div className="text-2xl font-heading font-black text-[#EDEDEB]">€{fiscalSummary.grossTotal.toFixed(2)}</div>
          <span className="text-[11px] font-mono text-[#888885] block">
            Imponibile Netto: €{fiscalSummary.netTotal.toFixed(2)}
          </span>
        </div>

        <div className="p-5 rounded-sm bg-[#141414] border border-[#FF4D00]/40 space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#FF4D00] font-bold">IVA Raccolta da Versare</span>
          <div className="text-2xl font-heading font-black text-[#FF4D00]">€{fiscalSummary.vatTotal.toFixed(2)}</div>
          <span className="text-[11px] font-mono text-[#888885] block">
            Aliquota attiva: {fiscalRegime === 'ordinario_iva_22' ? `${vatRatePercent}%` : '0% (Forfettario)'}
          </span>
        </div>

        <div className="p-5 rounded-sm bg-[#141414] border border-[#E52521]/40 space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#E52521] font-bold">Accantonamento Imposte ({taxReservePercent}%)</span>
          <div className="text-2xl font-heading font-black text-[#E52521]">€{fiscalSummary.taxReserveAmount.toFixed(2)}</div>
          <span className="text-[11px] font-mono text-[#888885] block">
            Totale da riservare (IVA + Tasse): €{fiscalSummary.totalTaxesToSetAside.toFixed(2)}
          </span>
        </div>

        <div className="p-5 rounded-sm bg-[#141414] border border-emerald-500/40 space-y-1">
          <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">Utile Netto Reale Disponibile</span>
          <div className="text-2xl font-heading font-black text-emerald-400">€{fiscalSummary.netProfitAfterTaxes.toFixed(2)}</div>
          <span className="text-[11px] font-mono text-[#888885] block">
            Al netto di IVA e fondo tasse
          </span>
        </div>
      </div>

      {/* Fiscal Settings Form */}
      <form onSubmit={handleSaveFiscalSettings} className="p-6 rounded-sm bg-[#141414] border border-white/[0.12] space-y-5">
        <div className="flex items-center justify-between border-b border-white/[0.12] pb-3">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#FF4D00]" />
            <h3 className="font-heading font-bold text-lg text-[#EDEDEB]">Impostazioni Regime Fiscale & Checkout</h3>
          </div>
          {savedNotice && (
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Impostazioni fiscali salvate!</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
          <div>
            <label className="block text-[#888885] uppercase mb-1.5">Regime Fiscale</label>
            <select
              value={fiscalRegime}
              onChange={(e) => setFiscalRegime(e.target.value as 'ordinario_iva_22' | 'forfettario_0')}
              className="w-full px-3.5 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
            >
              <option value="ordinario_iva_22">Regime Ordinario (+ IVA 22%)</option>
              <option value="forfettario_0">Regime Forfettario (Esente IVA 0%)</option>
            </select>
          </div>

          <div>
            <label className="block text-[#888885] uppercase mb-1.5">Aliquota IVA (%)</label>
            <input
              type="number"
              min={0}
              max={30}
              step={1}
              disabled={fiscalRegime === 'forfettario_0'}
              value={fiscalRegime === 'forfettario_0' ? 0 : vatRatePercent}
              onChange={(e) => setVatRatePercent(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] focus:border-[#FF4D00] outline-none disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-[#888885] uppercase mb-1.5">% Accantonamento Tasse/INPS</label>
            <input
              type="number"
              min={0}
              max={80}
              step={1}
              value={taxReservePercent}
              onChange={(e) => setTaxReservePercent(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
            />
          </div>

          <div>
            <label className="block text-[#888885] uppercase mb-1.5">Ragione Sociale / Intestatario</label>
            <input
              type="text"
              value={fiscalBusinessName}
              onChange={(e) => setFiscalBusinessName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
            />
          </div>

          <div>
            <label className="block text-[#888885] uppercase mb-1.5">Partita IVA (visibile nel Footer)</label>
            <input
              type="text"
              value={fiscalVatNumber}
              onChange={(e) => setFiscalVatNumber(e.target.value)}
              placeholder="es. IT01234567890"
              className="w-full px-3.5 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] focus:border-[#FF4D00] outline-none"
            />
          </div>

          <div>
            <label className="block text-[#888885] uppercase mb-1.5">Codice Destinatario SDI</label>
            <input
              type="text"
              value={fiscalSdiCode}
              onChange={(e) => setFiscalSdiCode(e.target.value.toUpperCase())}
              placeholder="es. M5UXCR1"
              className="w-full px-3.5 py-2.5 rounded-sm bg-[#0A0A0A] border border-white/[0.12] text-[#EDEDEB] focus:border-[#FF4D00] outline-none uppercase"
            />
          </div>
        </div>

        <div className="p-4 rounded-sm bg-[#FF4D00]/10 border border-[#FF4D00]/30 text-xs text-[#EDEDEB] space-y-1.5">
          <div className="font-bold text-[#FF4D00] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Come funziona il pagamento automatico delle tasse</span>
          </div>
          <p className="text-[#EDEDEB]/85 leading-relaxed">
            1. <strong>Riscossione automatica IVA al Checkout</strong>: su ogni prenotazione e ordine album, il sito aggiunge l&apos;IVA (22%) e la passa a PayPal tramite il parametro <code className="text-[#FF4D00]">tax=</code>.<br />
            2. <strong>Accantonamento e Registro F24</strong>: ogni incasso aggiorna automaticamente l&apos;IVA da versare e il fondo imposte qui sopra.<br />
            3. <strong>Addebito automatico F24 / Fatturazione Elettronica</strong>: per motivi bancari e legali italiani, il versamento F24 all&apos;Agenzia delle Entrate richiede un intermediario autorizzato (es. <em>Fatture in Cloud / Aruba Fatturazione / Stripe Tax + Make.com</em>). Esportando il CSV o collegando il Webhook Make.com nella tab Email &amp; Automazioni puoi automatizzare anche l&apos;emissione della fattura elettronica SDI.
          </p>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-sm bg-[#FF4D00] hover:bg-[#E52521] text-[#0A0A0A] font-heading font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Salva Configurazione Fiscale</span>
          </button>
        </div>
      </form>
    </div>
  );
};
