import { Link } from 'react-router-dom';
import { CEO_VIEWS, ceoViewPath } from '@/lib/ceoViews';

export default function CeoViewsHome() {
  return (
    <div className="min-h-screen bg-[#F0F4F8] px-6 py-10">
      <div className="mx-auto max-w-4xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
          Analytics · separate CEO views
        </p>
        <h1 className="mb-2 text-3xl font-semibold text-slate-900">CEO dashboards</h1>
        <p className="mb-8 max-w-2xl text-sm text-slate-600">
          Each dashboard opens as its own view and URL. Same embed UI as Notification Engine
          (kissflow_mirror). Use these paths in Kissflow after deploy approval.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {CEO_VIEWS.map((view) => (
            <div
              key={view.slug}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-slate-900">{view.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{view.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to={ceoViewPath(view.slug, 'dashboard')}
                  className="inline-flex rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
                >
                  Open dashboard
                </Link>
                <Link
                  to={ceoViewPath(view.slug, 'records')}
                  className="inline-flex rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Open records
                </Link>
              </div>
              <p className="mt-3 font-mono text-xs text-teal-700">
                {ceoViewPath(view.slug)} · {ceoViewPath(view.slug, 'records')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
