'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const dashboardRouter = require('./routes/ceoDashboard');
const authRouter = require('./routes/auth');
const { isDatabaseConfigured } = require('./lib/db');
const { demoDashboard, demoRecords, demoProcesses } = require('./demoData');

const PORT = Number(process.env.PORT || 8090);
const HOST = process.env.HOST || '0.0.0.0';
const forceDemo = String(process.env.ANALYTICS_DEMO || '').toLowerCase() === '1'
  || String(process.env.ANALYTICS_DEMO || '').toLowerCase() === 'true';
const useDemo = forceDemo || !isDatabaseConfigured();

/** CEO short-path apps (Kissflow embeds) */
const CEO_SLUGS = {
  techhelpdesk: 'IT_Service_Management_A00',
  travel: 'Expense_and_Travel_Management_A00',
  expense: 'EMS_001_A00',
  solar: 'Solar_Site_Expense_Governance_Syst_A00',
  project: 'Project_Management_Tracker_A00',
  lead: 'Lead_Trcaker_A00',
  p2p: 'Procurement_to_Pay_A00',
};

/**
 * Full Notification Engine production catalog (same as admin-ui REFEX_APP_CATALOG).
 * Applications + Dashboard list every app; only CEO_SLUGS get short embed URLs.
 */
const NE_APP_CATALOG = [
  {
    application_id: 'Project_Management_Tracker_A00',
    application_name: 'Project Management Tracker',
    process_name: 'Project Task',
  },
  {
    application_id: 'Lead_Trcaker_A00',
    application_name: 'Lead Tracker',
    process_name: 'Lead Tracker Process',
  },
  {
    application_id: 'Solar_Site_Expense_Governance_Syst_A00',
    application_name: 'Solar Expense Hub',
    process_name: 'Reinvestment Request',
  },
  {
    application_id: 'IT_Service_Management_A00',
    application_name: 'Tech Helpdesk',
    process_name: 'Live IT Service Request',
  },
  {
    application_id: 'Expense_and_Travel_Management_A00',
    application_name: 'Travel Management',
    process_name: 'Travel Management',
  },
  {
    application_id: 'Procurement_to_Pay_A00',
    application_name: 'Procurement to Pay',
    process_name: 'Procurement to Pay',
  },
  {
    application_id: 'EMS_001_A00',
    application_name: 'Expense Management System',
    process_name: 'Expense Request',
  },
];

const CEO_SLUG_BY_APP_ID = Object.fromEntries(
  Object.entries(CEO_SLUGS).map(([slug, id]) => [id, slug]),
);

function resolveAppId(param) {
  const key = String(param || '').trim().toLowerCase();
  if (CEO_SLUGS[key]) return CEO_SLUGS[key];
  return String(param || '').replace(/^(production|development)-/i, '');
}

function catalogEntry(applicationId) {
  const id = resolveAppId(applicationId);
  return NE_APP_CATALOG.find((row) => row.application_id === id) || null;
}

function embedUrlForApp(applicationId) {
  const slug = CEO_SLUG_BY_APP_ID[resolveAppId(applicationId)];
  return slug ? `/${slug}` : null;
}

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.use((req, res, next) => {
  req.correlationId = req.headers['x-correlation-id'] || crypto.randomUUID();
  res.setHeader('x-correlation-id', req.correlationId);
  next();
});

function resolvePublicCeoHost() {
  const raw = String(
    process.env.CEO_DASHBOARD_HOST
      || process.env.PUBLIC_CEO_HOST
      || process.env.VITE_CEO_HOST
      || '',
  ).trim().replace(/\/+$/, '');
  return raw || null;
}

app.get('/healthz', (_req, res) => {
  res.json({
    ok: true,
    service: 'refex-analytics-api',
    mirror_only: true,
    database_configured: isDatabaseConfigured(),
    demo_mode: useDemo,
    ceo_host: resolvePublicCeoHost(),
  });
});

/** Public CEO host for UI help-text links (updates when CEO_DASHBOARD_HOST is set). */
app.get('/api/v1/config/ceo-host', (_req, res) => {
  const ceoHost = resolvePublicCeoHost();
  return res.json({
    success: true,
    correlation_id: _req.correlationId,
    data: {
      ceo_host: ceoHost,
      public_ceo_host: ceoHost,
      source: ceoHost
        ? (process.env.CEO_DASHBOARD_HOST ? 'CEO_DASHBOARD_HOST'
          : process.env.PUBLIC_CEO_HOST ? 'PUBLIC_CEO_HOST'
            : 'VITE_CEO_HOST')
        : 'unset',
      paths: Object.keys(CEO_SLUGS).map((slug) => `/${slug}`),
      help: 'Set CEO_DASHBOARD_HOST (API) and VITE_CEO_HOST (UI build) to your analytics Cloud Run URL so CEO help-text links match.',
    },
  });
});

/** Same login contract as Notification Engine Admin UI */
app.use('/api/v1/auth', authRouter);

const DEFAULT_METRIC_LABELS = {
  sign_in_today: 'Signed in today',
  sign_in_rate_overall: 'Adoption · overall',
  sign_in_rate_today: 'Adoption today',
  open_tickets: 'Open',
  closed_tickets: 'Closed',
};

function demoMetricsFor(applicationId) {
  const dash = useDemo ? demoDashboard(applicationId) : null;
  if (dash?.metrics) return dash.metrics;
  // Stable demo counts for non-CEO NE apps so Dashboard cards are not empty
  const seed = String(applicationId || '').length * 17;
  return {
    total: 200 + (seed % 400),
    pending: 20 + (seed % 40),
    completed: 150 + (seed % 200),
    rejected: 5 + (seed % 10),
    open: 20 + (seed % 40),
    closed: 150 + (seed % 200),
  };
}

function buildLandingDashboard() {
  const apps = NE_APP_CATALOG.map((row) => {
    const metrics = demoMetricsFor(row.application_id);
    return {
      environment: 'production',
      application_id: row.application_id,
      application_name: row.application_name,
      snapshot_at: new Date().toISOString(),
      data_source: useDemo ? 'snapshot' : 'live',
      metrics: {
        total_users: 0,
        sign_in_today: 0,
        sign_in_rate_overall: 0,
        sign_in_rate_today: 0,
        open_tickets: Number(metrics.open ?? metrics.pending ?? 0),
        closed_tickets: Number(metrics.closed ?? metrics.completed ?? 0),
        rejected: Number(metrics.rejected ?? 0),
        total_items: Number(metrics.total ?? 0),
        opened_today: 0,
        closed_today: 0,
      },
      metric_labels: DEFAULT_METRIC_LABELS,
      embed_url: embedUrlForApp(row.application_id),
    };
  });
  return {
    environment: 'production',
    applications: apps,
    recent_sends: [],
    generated_at: new Date().toISOString(),
    refresh_mode: 'snapshot',
    timezone: 'Asia/Kolkata',
    warnings: useDemo ? ['ANALYTICS_DEMO — full NE app catalog'] : [],
  };
}

function buildApplicationsList() {
  return {
    items: NE_APP_CATALOG.map((row) => ({
      environment: 'production',
      application_id: row.application_id,
      application_name: row.application_name,
      description: row.process_name,
      is_current: true,
      last_seen_at: new Date().toISOString(),
      embed_url: embedUrlForApp(row.application_id),
    })),
    warning: useDemo ? 'Demo catalog — all Notification Engine apps' : undefined,
  };
}

/** NE-compatible landing dashboard + applications list */
app.get('/api/v1/dashboard', (req, res) => {
  return res.json({ success: true, correlation_id: req.correlationId, data: buildLandingDashboard() });
});
app.post('/api/v1/dashboard/refresh', (req, res) => {
  return res.json({
    success: true,
    correlation_id: req.correlationId,
    data: { ...buildLandingDashboard(), refreshed_at: new Date().toISOString() },
  });
});
app.get('/api/v1/applications', (req, res) => {
  return res.json({ success: true, correlation_id: req.correlationId, data: buildApplicationsList() });
});

/** NE-compatible single application (Applications detail) */
app.get('/api/v1/applications/:applicationId', (req, res) => {
  const raw = String(req.params.applicationId || '').trim();
  const applicationId = resolveAppId(raw);
  const envQ = String(req.query.environment || '').toLowerCase();
  const environment =
    envQ === 'development' || envQ === 'dev'
      ? 'development'
      : raw.toLowerCase().startsWith('development-')
        ? 'development'
        : 'production';
  const entry = catalogEntry(applicationId);
  if (!entry) {
    return res.status(404).json({
      success: false,
      correlation_id: req.correlationId,
      error: { code: 'APP_NOT_FOUND', message: 'Unknown application' },
    });
  }
  const dash = useDemo ? demoDashboard(applicationId) : null;
  return res.json({
    success: true,
    correlation_id: req.correlationId,
    data: {
      item: {
        environment,
        application_id: entry.application_id,
        application_name: dash?.application_name || entry.application_name,
        is_current: true,
        last_seen_at: new Date().toISOString(),
        embed_url: embedUrlForApp(entry.application_id),
        description: entry.process_name || 'Notification Engine application',
      },
    },
  });
});

app.get('/api/v1/applications/:applicationId/processes', (req, res) => {
  const applicationId = resolveAppId(req.params.applicationId);
  const items = demoProcesses(applicationId);
  if (!catalogEntry(applicationId)) {
    return res.status(404).json({
      success: false,
      correlation_id: req.correlationId,
      error: { code: 'APP_NOT_FOUND', message: 'Unknown application' },
    });
  }
  return res.json({
    success: true,
    correlation_id: req.correlationId,
    data: { items, count: items.length },
  });
});

/** Soft stubs so Applications detail tabs match NE shell without mail/cron backends */
app.get('/api/v1/applications/:applicationId/credentials-status', (req, res) => {
  return res.json({
    success: true,
    correlation_id: req.correlationId,
    data: { credentials_configured: false, note: 'Analytics host — credentials live on Notification Engine' },
  });
});
app.get('/api/v1/applications/:applicationId/engagement', (req, res) => {
  const applicationId = resolveAppId(req.params.applicationId);
  const dash = demoDashboard(applicationId) || { metrics: { total: 0, pending: 0, completed: 0 } };
  return res.json({
    success: true,
    correlation_id: req.correlationId,
    data: {
      application_id: applicationId,
      metrics: dash.metrics,
      demo: useDemo,
      data_plane: 'kissflow_mirror',
    },
  });
});
app.get('/api/v1/applications/:applicationId/history', (req, res) => {
  return res.json({
    success: true,
    correlation_id: req.correlationId,
    data: { items: [], count: 0, warning: 'Sent history is owned by Notification Engine mail plane' },
  });
});

if (useDemo) {
  console.warn('[analytics-api] DEMO MODE — set DATABASE_URL/PGPASSWORD for live kissflow_mirror');

  app.get('/api/v1/dashboard/ceo-apps', (req, res) => {
    const host = resolvePublicCeoHost() || 'https://<analytics-ceo-host>';
    res.json({
      success: true,
      correlation_id: req.correlationId,
      data: {
        apps: Object.entries(CEO_SLUGS).map(([slug, application_id]) => ({
          slug,
          application_id,
          path: `/${slug}`,
          deploy_path_hint: `${host}/${slug}`,
        })),
        ceo_host: host,
        data_source: 'kissflow_mirror_demo',
      },
    });
  });

  app.get('/api/v1/dashboard/records/:instanceId/timeline', (req, res) => {
    return res.json({
      success: true,
      correlation_id: req.correlationId,
      data: { workflow: [], events: [], warning: 'ANALYTICS_DEMO' },
    });
  });

  app.get('/api/v1/dashboard/application/:applicationId/records', (req, res) => {
    const data = demoRecords(resolveAppId(req.params.applicationId));
    if (!data) {
      return res.status(404).json({
        success: false,
        correlation_id: req.correlationId,
        error: { code: 'APP_NOT_FOUND', message: 'Unknown CEO app' },
      });
    }
    return res.json({ success: true, correlation_id: req.correlationId, data });
  });

  app.get('/api/v1/dashboard/application/:applicationId', (req, res) => {
    const data = demoDashboard(resolveAppId(req.params.applicationId));
    if (!data) {
      return res.status(404).json({
        success: false,
        correlation_id: req.correlationId,
        error: { code: 'APP_NOT_FOUND', message: 'Unknown CEO app' },
      });
    }
    return res.json({ success: true, correlation_id: req.correlationId, data });
  });
} else {
  app.use('/api/v1/dashboard', dashboardRouter);
}

app.use((req, res) => {
  res.status(404).json({
    success: false,
    correlation_id: req.correlationId,
    error: { code: 'NOT_FOUND', message: `No route ${req.method} ${req.path}` },
  });
});

app.listen(PORT, HOST, () => {
  console.log(`[analytics-api] http://${HOST}:${PORT}  demo=${useDemo} db=${isDatabaseConfigured()}`);
});
