export interface CookieConsentPreferences {
  necessary: boolean; // Always true (Auth, Session, Security)
  functional: boolean; // Spotify/YouTube embeds, audio preferences
  analytics: boolean; // Studio telemetry & traffic counter
  updatedAt: string;
}

const COOKIE_STORAGE_KEY = '171_cookie_consent_v1';

export const DEFAULT_COOKIE_PREFERENCES: CookieConsentPreferences = {
  necessary: true,
  functional: true,
  analytics: true,
  updatedAt: '',
};

export function getCookieConsent(): CookieConsentPreferences | null {
  try {
    const raw = localStorage.getItem(COOKIE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CookieConsentPreferences;
    if (typeof parsed !== 'object' || parsed === null) return null;
    return {
      necessary: true,
      functional: Boolean(parsed.functional),
      analytics: Boolean(parsed.analytics),
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveCookieConsent(
  prefs: Pick<CookieConsentPreferences, 'functional' | 'analytics'>
): CookieConsentPreferences {
  const full: CookieConsentPreferences = {
    necessary: true,
    functional: Boolean(prefs.functional),
    analytics: Boolean(prefs.analytics),
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(full));
  } catch {}
  return full;
}

export function openCookieSettingsModal(): void {
  window.dispatchEvent(new CustomEvent('171-open-cookie-settings'));
}
