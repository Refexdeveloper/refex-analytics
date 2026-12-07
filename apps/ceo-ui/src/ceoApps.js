/** CEO dashboard catalog — stable paths for Kissflow / deploy URLs */
export const CEO_APPS = [
  {
    slug: 'techhelpdesk',
    title: 'Tech Helpdesk',
    applicationId: 'IT_Service_Management_A00',
    blurb: 'ITSM tickets from kissflow_mirror',
  },
  {
    slug: 'travel',
    title: 'Travel Management',
    applicationId: 'Expense_and_Travel_Management_A00',
    blurb: 'Travel desk & trips from kissflow_mirror',
  },
  {
    slug: 'expense',
    title: 'Expense Management',
    applicationId: 'EMS_001_A00',
    blurb: 'EMS expenses from kissflow_mirror',
  },
  {
    slug: 'solar',
    title: 'Solar Reimbursement',
    applicationId: 'Solar_Site_Expense_Governance_Syst_A00',
    blurb: 'Solar technician reimbursements from kissflow_mirror',
  },
];

export function findCeoApp(slug) {
  return CEO_APPS.find((a) => a.slug === slug) || null;
}

/** Placeholder only — do not cut over Kissflow until deploy is approved */
export const DEPLOY_HOST_HINT = 'https://<pending-approval-analytics-host>';
