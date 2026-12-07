import { type RouteObject } from 'react-router-dom';
import ApplicationDetail from '@/pages/applications/detail/page';
import NotFound from '@/pages/NotFound';
import CeoEmbedView from '@/pages/ceo/CeoEmbedView';
import CeoViewsHome from '@/pages/ceo/CeoViewsHome';
import { CEO_VIEWS } from '@/lib/ceoViews';

/**
 * Separate CEO views + URLs (stable paths for Kissflow / bookmarks).
 * Address bar stays on /techhelpdesk, /travel, … — not redirected away.
 */
const routes: RouteObject[] = [
  { path: '/', element: <CeoViewsHome /> },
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
  /** Optional long form (compat with NE-style deep links) */
  { path: '/applications/:id', element: <ApplicationDetail /> },
  { path: '*', element: <NotFound /> },
];

export default routes;
