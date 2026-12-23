import { Navigate, type RouteObject } from 'react-router-dom';
import ApplicationDetail from '@/pages/applications/detail/page';
import ApplicationsPage from '@/pages/applications/page';
import DashboardPage from '@/pages/dashboard/page';
import LoginPage from '@/pages/login/page';
import ResetPasswordPage from '@/pages/reset-password/page';
import NotFound from '@/pages/NotFound';
import CeoEmbedView from '@/pages/ceo/CeoEmbedView';
import CeoViewsHome from '@/pages/ceo/CeoViewsHome';
import { CEO_VIEWS } from '@/lib/ceoViews';

/**
 * Same shell as Notification Engine Admin:
 * login → dashboard / applications.
 * Plus analytics CEO short URLs (embed, Kissflow-ready).
 */
const routes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '/home', element: <Navigate to="/dashboard" replace /> },
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/applications', element: <ApplicationsPage /> },
  { path: '/applications/:id', element: <ApplicationDetail /> },

  /** CEO picker (optional) — also reachable from nav after login */
  { path: '/ceo', element: <CeoViewsHome /> },
  ...CEO_VIEWS.flatMap((view) => [
    {
      path: `/${view.slug}`,
      element: <CeoEmbedView view={view} defaultTab="dashboard" />,
    },
    {
      path: `/${view.slug}/records`,
      element: <CeoEmbedView view={view} defaultTab="records" />,
    },
  ]),

  { path: '*', element: <NotFound /> },
];

export default routes;
