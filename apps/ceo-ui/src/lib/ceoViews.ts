/**
 * Separate CEO dashboard views — one stable URL per app (Kissflow-ready).
 * Browser address stays on these paths; each opens the full embed dashboard.
 */

export type CeoViewDef = {
  slug: string;
  title: string;
  applicationId: string;
  /** Route id used by ApplicationDetail / APIs */
  routeApplicationId: string;
  description: string;
};

export const CEO_VIEWS: CeoViewDef[] = [
  {
    slug: 'techhelpdesk',
    title: 'Tech Helpdesk',
    applicationId: 'IT_Service_Management_A00',
    routeApplicationId: 'production-IT_Service_Management_A00',
    description: 'ITSM CEO embed — Dashboard & Records',
  },
  {
    slug: 'travel',
    title: 'Travel Management',
    applicationId: 'Expense_and_Travel_Management_A00',
    routeApplicationId: 'production-Expense_and_Travel_Management_A00',
    description: 'Travel CEO embed — Dashboard & Records',
  },
  {
    slug: 'expense',
    title: 'Expense Management',
    applicationId: 'EMS_001_A00',
    routeApplicationId: 'production-EMS_001_A00',
    description: 'EMS CEO embed — Dashboard & Records',
  },
  {
    slug: 'solar',
    title: 'Solar Reimbursement',
    applicationId: 'Solar_Site_Expense_Governance_Syst_A00',
    routeApplicationId: 'production-Solar_Site_Expense_Governance_Syst_A00',
    description: 'Solar CEO embed — Dashboard & Records',
  },
  {
    slug: 'project',
    title: 'Project Management',
    applicationId: 'Project_Management_Tracker_A00',
    routeApplicationId: 'production-Project_Management_Tracker_A00',
    description: 'Project Management CEO embed — Dashboard & Records',
  },
  {
    slug: 'lead',
    title: 'Lead Tracker',
    applicationId: 'Lead_Trcaker_A00',
    routeApplicationId: 'production-Lead_Trcaker_A00',
    description: 'Lead Tracker CEO embed — Dashboard & Records',
  },
  {
    slug: 'p2p',
    title: 'Procurement to Pay',
    applicationId: 'Procurement_to_Pay_A00',
    routeApplicationId: 'production-Procurement_to_Pay_A00',
    description: 'Procurement to Pay CEO embed — Dashboard & Records',
  },
];

export function ceoViewBySlug(slug?: string | null): CeoViewDef | undefined {
  const key = String(slug || '')
    .trim()
    .toLowerCase()
    .replace(/^\//, '');
  return CEO_VIEWS.find((v) => v.slug === key);
}

export function ceoViewByPathname(pathname: string): CeoViewDef | undefined {
  const part = pathname.split('/').filter(Boolean)[0];
  return ceoViewBySlug(part);
}

/** Public path for a CEO view (dashboard default). */
export function ceoViewPath(slug: string, tab: 'dashboard' | 'records' = 'dashboard'): string {
  if (tab === 'records') return `/${slug}/records`;
  return `/${slug}`;
}
