import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, LayoutDashboard, Table2 } from 'lucide-react';
import Layout from '@/components/feature/Layout';
import { CEO_VIEWS, ceoViewPath } from '@/lib/ceoViews';
import { listCeoDashboardUrls, normalizeCeoHost, resolveCeoDashboardHost } from '@/lib/ceoDashboardUrls';
import { apiV1Fetch } from '@/services/backendApi';

type CeoHostConfig = {
  ceo_host?: string;
  public_ceo_host?: string;
};

/**
 * Separate CEO dashboard URLs (Kissflow-ready).
 * Help-text links follow VITE_CEO_HOST / API ceo_host / current origin.
 */
export default function CeoViewsHome() {
  const [configuredHost, setConfiguredHost] = useState(() => resolveCeoDashboardHost());

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await apiV1Fetch<CeoHostConfig>('/config/ceo-host');
      if (cancelled || !res.ok) return;
      const fromApi = normalizeCeoHost(res.data?.ceo_host || res.data?.public_ceo_host);
      if (fromApi) setConfiguredHost(fromApi);
      else setConfiguredHost(resolveCeoDashboardHost());
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const urls = useMemo(() => listCeoDashboardUrls(configuredHost), [configuredHost]);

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
          Use these short links in Kissflow or bookmarks. Each opens its own CEO dashboard URL.
        </p>
        <p className="mt-3 rounded-xl border border-sky-100 bg-sky-50/80 px-3 py-2 text-sm text-sky-900">
          <span className="font-semibold">Configured host:</span>{' '}
          <span className="break-all font-mono text-[13px]">{configuredHost}</span>
          <span className="mt-1 block text-xs text-sky-800/80">
            Set <code className="rounded bg-white/80 px-1">VITE_CEO_HOST</code> (UI) or{' '}
            <code className="rounded bg-white/80 px-1">CEO_DASHBOARD_HOST</code> (API) so these
            help-text links match your deployed analytics URL. They update automatically when that
            host is configured.
          </span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {CEO_VIEWS.map((view) => {
          const entry = urls.find((row) => row.url.endsWith(`/${view.slug}`)) || urls.find((row) => row.title === view.title);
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
              </div>

              <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 px-3 py-2.5 font-mono text-[11px] text-slate-600">
                <p className="text-[10px] font-sans font-semibold uppercase tracking-wide text-slate-400">
                  Kissflow / bookmark links (from configured host)
                </p>
                <p className="flex items-start gap-1.5">
                  <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-teal-600" />
                  <a
                    className="break-all text-teal-800 underline-offset-2 hover:underline"
                    href={entry?.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {entry?.url}
                  </a>
                </p>
                <p className="break-all pl-4">
                  <a
                    className="text-slate-500 underline-offset-2 hover:underline"
                    href={entry?.recordsUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {entry?.recordsUrl}
                  </a>
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
}
