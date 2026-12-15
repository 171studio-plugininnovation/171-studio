import DOMPurify from 'dompurify';
import { z } from 'zod';

/**
 * Sanitizes HTML markup using cure53/DOMPurify to neutralize XSS payloads.
 */
export function sanitizeHtml(dirtyHtml: string): string {
  return DOMPurify.sanitize(dirtyHtml, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
  });
}

/**
 * Strips all HTML tags from plain-text user inputs (names, notes, reviews).
 */
export function sanitizePlainText(input: string): string {
  return DOMPurify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
}

export const BookingInputSchema = z.object({
  nome: z.string().trim().min(2, 'Inserisci il tuo nome (minimo 2 caratteri)').max(80),
  email: z.string().trim().email('Inserisci un indirizzo email valido').max(120),
  telefono: z.string().trim().min(5, 'Inserisci un numero di telefono valido').max(30),
  notes: z.string().max(2000).optional(),
});

export const FeedbackInputSchema = z.object({
  comment: z.string().trim().min(3, 'Il commento deve avere almeno 3 caratteri').max(1200),
  rating: z.number().int().min(1).max(5),
});

export const CookieConsentSchema = z.object({
  necessary: z.literal(true),
  functional: z.boolean(),
  analytics: z.boolean(),
  updatedAt: z.string(),
});

export const BugReportInputSchema = z.object({
  pluginName: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10, 'Descrivi il problema (minimo 10 caratteri)').max(2000),
  daw: z.string().trim().max(80).optional(),
  os: z.string().trim().max(80).optional(),
});

/**
 * Validates that an external URL uses a safe protocol (https: or http:) and blocks javascript:/data: XSS schemes.
 */
export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl, window.location.origin);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Escapes HTML special characters to prevent injection inside HTML email templates.
 */
export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
