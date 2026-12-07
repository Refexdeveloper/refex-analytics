/**
 * Kissflow CEO component URLs — analytics host (stable short paths).
 * Set VITE_CEO_HOST (build/runtime) so help-text links match the deployed URL.
 * Paths stay /techhelpdesk|/travel|/expense|/solar.
 */
import { CEO_VIEWS, ceoViewPath } from './ceoViews';

/** Strip trailing slash; empty → ''. */
export function normalizeCeoHost(value?: string | null): string {
  return String(value || '')
    .trim()
    .replace(/\/+$/, '');
}

/**
 * Resolve public CEO host for help texts / Kissflow component URLs.
 * Priority: explicit override → VITE_CEO_HOST → window.origin → local default.
 */
export function resolveCeoDashboardHost(override?: string | null): string {
  const fromOverride = normalizeCeoHost(override);
  if (fromOverride) return fromOverride;

  const fromEnv = normalizeCeoHost(
    typeof import.meta !== 'undefined'
      ? (import.meta as { env?: { VITE_CEO_HOST?: string } }).env?.VITE_CEO_HOST
      : '',
  );
  if (fromEnv) return fromEnv;

  if (typeof window !== 'undefined' && window.location?.origin) {
    return normalizeCeoHost(window.location.origin);
  }

  return 'http://localhost:5179';
}

/** Local / pending — update via VITE_CEO_HOST when deploy URL is known. */
export const CEO_DASHBOARD_HOST = resolveCeoDashboardHost();

/** Legacy NE Admin UI host (reference only). */
export const LEGACY_CEO_DASHBOARD_HOST = 'https://refex-admin-ui-dhwffeu7pq-el.a.run.app';

const CEO_DASHBOARD_PATH_BY_APP: Record<string, string> = Object.fromEntries(
  CEO_VIEWS.map((v) => [v.applicationId, ceoViewPath(v.slug)]),
);

export function kissflowCeoDashboardUrl(
  applicationId?: string | null,
  host = resolveCeoDashboardHost(),
): string {
  const id = String(applicationId || '').trim().replace(/^(production|development)-/i, '');
  const path = CEO_DASHBOARD_PATH_BY_APP[id];
  return path ? `${normalizeCeoHost(host) || resolveCeoDashboardHost()}${path}` : '';
}

export function listCeoDashboardUrls(
  host = resolveCeoDashboardHost(),
): { title: string; url: string; recordsUrl: string; host: string }[] {
  const base = normalizeCeoHost(host) || resolveCeoDashboardHost();
  return CEO_VIEWS.map((v) => ({
    title: v.title,
    host: base,
    url: `${base}${ceoViewPath(v.slug)}`,
    recordsUrl: `${base}${ceoViewPath(v.slug, 'records')}`,
  }));
}
