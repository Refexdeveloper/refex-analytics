'use strict';

/**
 * Analytics login — same contract as Notification Engine Admin UI.
 * Live: platform users in DB. Demo (no DB): fixed local usernames.
 */

const express = require('express');
const { ok, fail } = require('../lib/envelope');
const { resolveSession } = require('../lib/session');
const { verifyPassword } = require('../lib/password');
const { signPlatformToken, verifyPlatformToken, extractBearerToken } = require('../lib/platformToken');
const { isDatabaseConfigured, initDatabase } = require('../lib/db');
const {
  ensureBootstrapAdmin,
  ensureAasikAdmin,
  ensureRefexAnalyticsUser,
  loadPlatformUserByLogin,
  normalizeRole,
} = require('../lib/platformUsers');

const router = express.Router();

const forceDemo =
  String(process.env.ANALYTICS_DEMO || '').toLowerCase() === '1' ||
  String(process.env.ANALYTICS_DEMO || '').toLowerCase() === 'true';
const useDemoAuth = forceDemo || !isDatabaseConfigured();

/** Demo accounts when kissflow_mirror DB is not configured */
const DEMO_USERS = [
  {
    id: 'demo-admin',
    email: 'mohamedaasik.m@refex.co.in',
    username: 'admin',
    display_name: 'Mohamed Asaik',
    role: 'ADMIN',
    password: process.env.PLATFORM_BOOTSTRAP_PASSWORD || 'Refex@2026',
  },
  {
    id: 'demo-aasik',
    email: 'aasik@refex.co.in',
    username: 'aasik',
    display_name: 'Aasik',
    role: 'ADMIN',
    password: 'Aasik@2026',
  },
  {
    id: 'demo-analytics',
    email: 'analytics@refex.co.in',
    username: 'analytics',
    display_name: 'Analytics User',
    role: 'ANALYTICS',
    password: process.env.ANALYTICS_DEMO_PASSWORD || 'Analytics@2026',
  },
  {
    id: 'demo-refex-analytics',
    email: 'refex_analytics@refex.co.in',
    username: 'refex_analytics',
    display_name: 'Refex Analytics',
    role: 'ANALYTICS',
    password: process.env.REFEX_ANALYTICS_PASSWORD || 'Welcome@2026',
  },
];

function loginPayload(user) {
  const role = normalizeRole(user.role) || 'VIEWER';
  const token = signPlatformToken({
    sub: user.id,
    email: user.email,
    role,
    name: user.display_name,
  });
  return {
    access_token: token,
    token_type: 'Bearer',
    user: {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      role,
    },
  };
}

function findDemoUser(login) {
  const raw = String(login || '')
    .trim()
    .toLowerCase();
  if (!raw) return null;
  return (
    DEMO_USERS.find((u) => u.username && u.username.toLowerCase() === raw) ||
    DEMO_USERS.find((u) => u.email.toLowerCase() === raw) ||
    DEMO_USERS.find((u) => u.email.toLowerCase().startsWith(`${raw}@`)) ||
    null
  );
}

router.get('/session', async (req, res) => {
  try {
    const bearer = extractBearerToken(req);
    if (bearer && bearer !== 'backend-session') {
      const payload = verifyPlatformToken(bearer);
      if (payload?.email) {
        if (useDemoAuth) {
          return ok(res, req.correlationId, {
            subject: `platform:${payload.email}`,
            email: payload.email,
            display_name: payload.name || String(payload.email).split('@')[0],
            role: normalizeRole(payload.role) || 'VIEWER',
            source: 'platform_demo',
            admin_user_id: payload.sub,
          });
        }
        const session = await resolveSession(req);
        if (session && session.source !== 'dev_stub') {
          return ok(res, req.correlationId, session);
        }
        // Token valid but platform row missing — still honor signed claims
        return ok(res, req.correlationId, {
          subject: `platform:${payload.email}`,
          email: payload.email,
          display_name: payload.name || String(payload.email).split('@')[0],
          role: normalizeRole(payload.role) || 'VIEWER',
          source: 'platform_token',
          admin_user_id: payload.sub,
        });
      }
    }
    return fail(res, req.correlationId, 'UNAUTHENTICATED', 'No session context', 401);
  } catch (err) {
    return fail(res, req.correlationId, 'SESSION_FAILED', err.message, 500, true);
  }
});

router.post('/login', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const email = String(body.email || body.username || '').trim();
    const password = String(body.password || '');

    if (!email || !password) {
      return fail(res, req.correlationId, 'VALIDATION_FAILED', 'username/email and password are required', 400);
    }

    if (useDemoAuth) {
      const demo = findDemoUser(email);
      if (!demo || demo.password !== password) {
        return fail(res, req.correlationId, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
      }
      return ok(res, req.correlationId, loginPayload(demo));
    }

    await initDatabase();
    await ensureBootstrapAdmin();
    await ensureAasikAdmin();
    await ensureRefexAnalyticsUser();

    const user = await loadPlatformUserByLogin(email);
    if (!user || !user.is_active) {
      return fail(res, req.correlationId, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
    }
    if (!user.password_hash || !verifyPassword(password, user.password_hash)) {
      return fail(res, req.correlationId, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
    }

    return ok(res, req.correlationId, loginPayload(user));
  } catch (err) {
    return fail(res, req.correlationId, 'LOGIN_FAILED', err.message, 500, true);
  }
});

router.post('/logout', (req, res) => {
  return ok(res, req.correlationId, { logged_out: true });
});

router.post('/forgot-password', (req, res) => {
  if (useDemoAuth) {
    return ok(res, req.correlationId, {
      queued: true,
      message: 'Demo mode: ask an admin for the shared demo password (no email reset).',
    });
  }
  return fail(
    res,
    req.correlationId,
    'SMTP_NOT_CONFIGURED',
    'Password reset is not configured on analytics-api. Use Platform users on Notification Engine, or set live DB auth.',
    503,
    true,
  );
});

module.exports = router;
