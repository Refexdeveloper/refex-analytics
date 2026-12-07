'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const dashboardRouter = require('./routes/ceoDashboard');
const { isDatabaseConfigured } = require('./lib/db');
const { demoDashboard, demoRecords } = require('./demoData');

const PORT = Number(process.env.PORT || 8090);
const HOST = process.env.HOST || '0.0.0.0';
const forceDemo = String(process.env.ANALYTICS_DEMO || '').toLowerCase() === '1'
  || String(process.env.ANALYTICS_DEMO || '').toLowerCase() === 'true';
const useDemo = forceDemo || !isDatabaseConfigured();

const CEO_SLUGS = {
  techhelpdesk: 'IT_Service_Management_A00',
  travel: 'Expense_and_Travel_Management_A00',
  expense: 'EMS_001_A00',
  solar: 'Solar_Site_Expense_Governance_Syst_A00',
};

function resolveAppId(param) {
  const key = String(param || '').trim().toLowerCase();
  if (CEO_SLUGS[key]) return CEO_SLUGS[key];
  return String(param || '').replace(/^(production|development)-/i, '');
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

app.get('/healthz', (_req, res) => {
  res.json({
    ok: true,
    service: 'refex-analytics-api',
    mirror_only: true,
    database_configured: isDatabaseConfigured(),
    demo_mode: useDemo,
  });
});

if (useDemo) {
  console.warn('[analytics-api] DEMO MODE — set DATABASE_URL/PGPASSWORD for live kissflow_mirror');

  app.get('/api/v1/dashboard/ceo-apps', (req, res) => {
    res.json({
      success: true,
      correlation_id: req.correlationId,
      data: {
        apps: Object.entries(CEO_SLUGS).map(([slug, application_id]) => ({
          slug,
          application_id,
          path: `/${slug}`,
        })),
        data_source: 'kissflow_mirror_demo',
      },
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
