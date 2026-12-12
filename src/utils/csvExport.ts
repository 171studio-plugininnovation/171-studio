import type { AlbumOrderRecord, BookingRecord } from '../types/cms';

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports tabular data as a UTF-8 BOM CSV file compatible with Excel, Numbers, and Google Sheets.
 */
export function exportToCsv(filename: string, headers: string[], rows: unknown[][]): void {
  const headerLine = headers.map(escapeCsvCell).join(';');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(';'));
  const csvContent = '\uFEFF' + [headerLine, ...bodyLines].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportBookingsToCsv(bookings: BookingRecord[]): void {
  const headers = [
    'ID',
    'Codice Ordine',
    'Cliente',
    'Email',
    'Telefono',
    'Servizio',
    'Data',
    'Ora',
    'Ore',
    'Totale EUR',
    'Stato',
    'Pagamento',
    'Creato Il',
  ];
  const rows = bookings.map((b) => [
    b.id,
    b.orderCode || '',
    b.userName,
    b.userEmail,
    b.userPhone || '',
    b.serviceTitle,
    b.date,
    b.time,
    b.hours,
    b.estimatedPrice,
    b.status,
    b.paymentStatus || 'non_pagato',
    b.createdAt || '',
  ]);
  const stamp = new Date().toISOString().split('T')[0];
  exportToCsv(`171studio-prenotazioni-${stamp}.csv`, headers, rows);
}

export interface RegisteredUserSummary {
  email: string;
  name: string;
}

export function exportUsersToCsv(users: RegisteredUserSummary[]): void {
  const headers = ['Nome', 'Email'];
  const rows = users.map((u) => [u.name, u.email]);
  const stamp = new Date().toISOString().split('T')[0];
  exportToCsv(`171studio-utenti-${stamp}.csv`, headers, rows);
}

export function exportAlbumOrdersToCsv(orders: AlbumOrderRecord[]): void {
  const headers = [
    'ID',
    'Codice Ordine',
    'Cliente',
    'Email',
    'Tipo',
    'Prodotto',
    'Totale EUR',
    'Consegna',
    'Stato',
    'Pagamento',
    'Tracking',
    'Creato Il',
  ];
  const rows = orders.map((o) => [
    o.id,
    o.orderCode || '',
    o.userName,
    o.userEmail,
    o.orderType,
    o.productTitle,
    o.totalAmount,
    o.shippingMethod,
    o.status,
    o.paymentStatus || 'non_pagato',
    o.trackingNumber || '',
    o.createdAt || '',
  ]);
  const stamp = new Date().toISOString().split('T')[0];
  exportToCsv(`171studio-ordini-album-${stamp}.csv`, headers, rows);
}
