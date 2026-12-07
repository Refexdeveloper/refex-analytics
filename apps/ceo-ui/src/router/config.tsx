import { Navigate, type RouteObject } from 'react-router-dom';
import ApplicationDetail from '@/pages/applications/detail/page';
import NotFound from '@/pages/NotFound';

/**
 * Analytics CEO host — same ApplicationDetail + AppDashboardTab (embed) as notification Admin UI.
 * Stable Kissflow paths → production app id with embed=1&mirror=1.
 */
const CEO_REDIRECTS: Record<string, string> = {
  techhelpdesk: '/applications/production-IT_Service_Management_A00?tab=dashboard&embed=1&mirror=1',
  travel: '/applications/production-Expense_and_Travel_Management_A00?tab=dashboard&embed=1&mirror=1',
  expense: '/applications/production-EMS_001_A00?tab=dashboard&embed=1&mirror=1',
  solar: '/applications/production-Solar_Site_Expense_Governance_Syst_A00?tab=dashboard&embed=1&mirror=1',
};

function CeoHome() {
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-2">Refex Analytics — CEO Dashboards</h1>
      <p className="text-slate-600 mb-6 text-sm">
        Same embed UI as Notification Engine (mirror). Paths match Kissflow CEO components.
      </p>
      <ul className="space-y-3">
        {Object.entries(CEO_REDIRECTS).map(([slug, to]) => (
          <li key={slug}>
            <a className="text-teal-700 font-medium hover:underline" href={`/${slug}`}>
              /{slug}
            </a>
            <span className="text-slate-400 text-sm ml-2">→ {to.split('?')[0]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const routes: RouteObject[] = [
  { path: '/', element: <CeoHome /> },
  ...Object.entries(CEO_REDIRECTS).map(([slug, to]) => ({
    path: `/${slug}`,
    element: <Navigate to={to} replace />,
  })),
  { path: '/applications/:id', element: <ApplicationDetail /> },
  { path: '*', element: <NotFound /> },
];

export default routes;
