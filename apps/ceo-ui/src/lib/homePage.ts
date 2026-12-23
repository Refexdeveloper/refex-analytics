import { ceoViewByPathname } from '@/lib/ceoViews';

/** Consolidated overview shown after login and when Home is clicked. */
export const HOME_PATH = '/dashboard';

/** Application dashboards, including CEO short URLs such as /travel. */
export function isApplicationDashboardPath(pathname: string): boolean {
  const path = String(pathname || '');
  if (/^\/applications\/[^/]+/.test(path)) return true;
  return Boolean(ceoViewByPathname(path));
}
