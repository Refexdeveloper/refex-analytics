/**
 * Kissflow CEO component URLs — analytics host (stable short paths).
 * Replace host after approved deploy; paths stay /techhelpdesk|/travel|/expense|/solar.
 */
import { CEO_VIEWS, ceoViewPath } from './ceoViews';

/** Local / pending — update when deploy is approved */
export const CEO_DASHBOARD_HOST =
  (typeof import.meta !== 'undefined' && (import.meta as { env?: { VITE_CEO_HOST?: string } }).env?.VITE_CEO_HOST) ||
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5179');

/** Legacy NE Admin UI host (reference only). */
export const LEGACY_CEO_DASHBOARD_HOST = 'https://refex-admin-ui-dhwffeu7pq-el.a.run.app';

const CEO_DASHBOARD_PATH_BY_APP: Record<string, string> = Object.fromEntries(
  CEO_VIEWS.map((v) => [v.applicationId, ceoViewPath(v.slug)]),
);

export function kissflowCeoDashboardUrl(applicationId?: string | null): string {
  const id = String(applicationId || '').trim().replace(/^(production|development)-/i, '');
  const path = CEO_DASHBOARD_PATH_BY_APP[id];
  return path ? `${CEO_DASHBOARD_HOST}${path}` : '';
}

export function listCeoDashboardUrls(host = CEO_DASHBOARD_HOST): { title: string; url: string; recordsUrl: string }[] {
  return CEO_VIEWS.map((v) => ({
    title: v.title,
    url: `${host}${ceoViewPath(v.slug)}`,
    recordsUrl: `${host}${ceoViewPath(v.slug, 'records')}`,
  }));
}
