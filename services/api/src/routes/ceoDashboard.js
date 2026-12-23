'use strict';

/**
 * Analytics CEO dashboard API — always reads kissflow_mirror.
 * Query params (period, date_from, date_to, entity, process_id, …) are owned here
 * so the analytics team can evolve filters without touching notification/mail code.
 */

const express = require('express');
const { ok, fail } = require('../lib/envelope');
const { isDatabaseConfigured, withPoolClient } = require('../lib/db');
const { DEFAULT_REPORT_TIMEZONE } = require('../lib/reportTimezone');
const { loadApplicationDashboard } = require('../lib/appDashboard');
const { loadApplicationRecords } = require('../lib/appRecords');
const { loadRecordWorkflowTimeline } = require('../lib/workflowProgress');
const { isP2pApplication } = require('../lib/p2pDashboard');

const router = express.Router();

/** App IDs exposed as CEO dashboards */
const CEO_APPS = {
  techhelpdesk: 'IT_Service_Management_A00',
  travel: 'Expense_and_Travel_Management_A00',
  expense: 'EMS_001_A00',
  solar: 'Solar_Site_Expense_Governance_Syst_A00',
  project: 'Project_Management_Tracker_A00',
  lead: 'Lead_Trcaker_A00',
  p2p: 'Procurement_to_Pay_A00',
};

function normalizeEnvironment(value) {
  const lower = String(value || 'production').toLowerCase();
  if (lower === 'production' || lower === 'prod') return 'production';
  if (lower === 'development' || lower === 'dev') return 'development';
  return lower;
}

function normalizeRouteApplicationId(applicationId) {
  const id = String(applicationId || '').trim();
  const m = id.match(/^(?:production|development|uat|staging)-(.+)$/i);
  return m ? m[1] : id;
}

function resolveCeoApp(param) {
  const key = String(param || '').trim().toLowerCase();
  if (CEO_APPS[key]) return CEO_APPS[key];
  return normalizeRouteApplicationId(param);
}

function resolvePublicCeoHost() {
  const raw = String(
    process.env.CEO_DASHBOARD_HOST
      || process.env.PUBLIC_CEO_HOST
      || process.env.VITE_CEO_HOST
      || '',
  ).trim().replace(/\/+$/, '');
  return raw || 'https://<analytics-ceo-host>';
}

router.get('/ceo-apps', (_req, res) => {
  const host = resolvePublicCeoHost();
  return ok(res, _req.correlationId, {
    apps: Object.entries(CEO_APPS).map(([slug, application_id]) => ({
      slug,
      application_id,
      path: `/${slug}`,
      deploy_path_hint: `${host}/${slug}`,
    })),
    ceo_host: host,
    data_source: 'kissflow_mirror',
  });
});

/** KPI dashboard — mirror only. Analytics query-param surface. */
router.get('/application/:applicationId', async (req, res) => {
  const environment = normalizeEnvironment(req.query.environment);
  const applicationId = resolveCeoApp(req.params.applicationId);
  if (!applicationId) {
    return fail(res, req.correlationId, 'APP_ID_REQUIRED', 'applicationId is required', 400);
  }

  if (!isDatabaseConfigured()) {
    return ok(res, req.correlationId, {
      warning: 'DATABASE_NOT_CONFIGURED',
      metrics: { total: 0, pending: 0, completed: 0, rejected: 0 },
      by_process: [],
      users: [],
      entities: [],
    });
  }

  try {
    const preferMirror = true;
    const preferCache = req.query.fast !== '0';
    const timeoutMs = 25000;
    const payload = await withPoolClient(async (client) => {
      await client.query(`SET statement_timeout = ${Number(timeoutMs)}`);
      return loadApplicationDashboard(client, {
        environment,
        applicationId,
        entity: req.query.entity,
        user: req.query.user || req.query.assignee,
        processId: req.query.process_id || req.query.processId,
        resourceType: req.query.resource_type || req.query.resourceType,
        resourceId: req.query.resource_id || req.query.resourceId,
        period: req.query.period,
        dateFrom: req.query.date_from || req.query.dateFrom || req.query.from,
        dateTo: req.query.date_to || req.query.dateTo || req.query.to,
        excludeBot: req.query.exclude_bot || req.query.excludeBot,
        preferCache,
        allowStaleCache: req.query.stale !== '0',
        forceFullSql: false,
        preferMirror,
      });
    });
    return ok(res, req.correlationId, {
      ...payload,
      generated_at: new Date().toISOString(),
      timezone: DEFAULT_REPORT_TIMEZONE,
      analytics_host: true,
      data_plane: 'kissflow_mirror',
    });
  } catch (err) {
    if (err.code === 'APP_NOT_FOUND') {
      return fail(res, req.correlationId, 'APP_NOT_FOUND', err.message, 404);
    }
    if (err.code === '42P01') {
      return ok(res, req.correlationId, { warning: 'SCHEMA_NOT_MIGRATED', by_process: [], users: [], entities: [] });
    }
    if (err.code === '57014' || /statement timeout/i.test(String(err.message || ''))) {
      return fail(res, req.correlationId, 'APP_DASHBOARD_TIMEOUT', 'App dashboard timed out', 504, true);
    }
    return fail(res, req.correlationId, 'APP_DASHBOARD_FAILED', err.message, 500, true);
  }
});

/** Kissflow progress for the horizontal workflow stepper. */
router.get('/records/:instanceId/timeline', async (req, res) => {
  const environment = normalizeEnvironment(req.query.environment);
  const instanceId = String(req.params.instanceId || '').trim();
  const processId = String(req.query.process_id || '').trim();
  if (!instanceId) {
    return fail(res, req.correlationId, 'INSTANCE_ID_REQUIRED', 'instanceId is required', 400);
  }
  try {
    const payload = await loadRecordWorkflowTimeline({ environment, instanceId, processId });
    return ok(res, req.correlationId, payload);
  } catch {
    return ok(res, req.correlationId, { workflow: [], events: [], warning: 'TIMELINE_UNAVAILABLE' });
  }
});

/** Records list — mirror only. */
router.get('/application/:applicationId/records', async (req, res) => {
  const environment = normalizeEnvironment(req.query.environment);
  const applicationId = resolveCeoApp(req.params.applicationId);
  if (!applicationId) {
    return fail(res, req.correlationId, 'APP_ID_REQUIRED', 'applicationId is required', 400);
  }

  try {
    if (isP2pApplication(applicationId)) {
      const payload = await loadApplicationRecords(null, {
        applicationId,
        environment,
        entity: req.query.entity,
        status: req.query.status,
        search: req.query.search || req.query.q,
        assigned: req.query.assigned || req.query.assigned_to,
        requester: req.query.requester || req.query.requested_by,
        dateFrom: req.query.date_from || req.query.dateFrom || req.query.from,
        dateTo: req.query.date_to || req.query.dateTo || req.query.to,
        limit: req.query.limit,
        offset: req.query.offset,
      });
      return ok(res, req.correlationId, {
        ...payload,
        generated_at: new Date().toISOString(),
        timezone: DEFAULT_REPORT_TIMEZONE,
        data_plane: 'kissflow_mirror',
      });
    }

    if (!isDatabaseConfigured()) {
      return ok(res, req.correlationId, {
        warning: 'DATABASE_NOT_CONFIGURED',
        items: [],
        total: 0,
        columns: [],
      });
    }

    const timeoutMs = req.query.inventory === '1' ? 90000 : 25000;
    const payload = await withPoolClient(async (client) => {
      await client.query(`SET statement_timeout = ${Number(timeoutMs)}`);
      return loadApplicationRecords(client, {
        applicationId,
        environment,
        entity: req.query.entity,
        status: req.query.status,
        search: req.query.search || req.query.q,
        assigned: req.query.assigned || req.query.assigned_to,
        requester: req.query.requester || req.query.requested_by,
        dateFrom: req.query.date_from || req.query.dateFrom || req.query.from,
        dateTo: req.query.date_to || req.query.dateTo || req.query.to,
        limit: req.query.limit,
        offset: req.query.offset,
        forceLive: false,
        preferMirror: true,
        inventory: req.query.inventory === '1' || req.query.inventory === 'true',
      });
    });
    return ok(res, req.correlationId, {
      ...payload,
      generated_at: payload.generated_at || new Date().toISOString(),
      timezone: DEFAULT_REPORT_TIMEZONE,
      data_plane: 'kissflow_mirror',
    });
  } catch (err) {
    if (err.code === 'APP_NOT_FOUND') {
      return fail(res, req.correlationId, 'APP_NOT_FOUND', err.message, 404);
    }
    if (err.code === '57014' || /statement timeout/i.test(String(err.message || ''))) {
      return fail(res, req.correlationId, 'RECORDS_TIMEOUT', 'Records query timed out', 504, true);
    }
    return fail(res, req.correlationId, 'RECORDS_FAILED', err.message, 500, true);
  }
});

module.exports = router;
