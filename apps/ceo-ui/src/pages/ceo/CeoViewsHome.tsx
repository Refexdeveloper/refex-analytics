import { Link } from 'react-router-dom';
import { ExternalLink, LayoutDashboard, Table2 } from 'lucide-react';
import Layout from '@/components/feature/Layout';
import { CEO_VIEWS, ceoViewPath } from '@/lib/ceoViews';
import { listCeoDashboardUrls } from '@/lib/ceoDashboardUrls';

/**
 * Separate CEO dashboard URLs (Kissflow-ready).
 * Dashboard + Applications stay the same NE Admin sections;
 * this page is the extra option with one stable path per app.
 */
export default function CeoViewsHome() {
  const urls = listCeoDashboardUrls();

  return (
    <Layout
      breadcrumbs={[{ label: 'CEO dashboards', path: '/ceo' }]}
      title="CEO dashboards"
    >
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F6CBD]">
          Separate URLs · same embed UI as Notification Engine
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900 sm:text-3xl">CEO dashboards</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Use these short links in Kissflow or bookmarks. Each opens its own dashboard URL
          (not the Applications detail path). Dashboard and Applications in the sidebar match
          Notification Engine.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {CEO_VIEWS.map((view, i) => {
          const entry = urls[i];
          return (
            <div
              key={view.slug}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_4px_18px_rgba(112,144,176,0.10)]"
            >
              <h2 className="text-lg font-semibold text-slate-900">{view.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{view.description}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to={`${ceoViewPath(view.slug)}?embed=1&mirror=1&tab=dashboard`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F6CBD] px-3 py-2 text-sm font-semibold text-white hover:bg-[#0A5A9E]"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Open dashboard
                </Link>
                <Link
                  to={`${ceoViewPath(view.slug, 'records')}?embed=1&mirror=1&tab=records`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Table2 className="h-3.5 w-3.5" />
                  Open records
                </Link>
                <Link
                  to={`/applications/${view.routeApplicationId}?tab=dashboard`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50/80 px-3 py-2 text-sm font-medium text-teal-800 hover:bg-teal-50"
                >
                  Applications view
                </Link>
              </div>

              <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 px-3 py-2.5 font-mono text-[11px] text-slate-600">
                <p className="flex items-start gap-1.5">
                  <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-teal-600" />
                  <span className="break-all text-teal-800">{entry?.url}</span>
                </p>
                <p className="break-all pl-4 text-slate-500">{entry?.recordsUrl}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
}
