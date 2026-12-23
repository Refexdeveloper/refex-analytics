# Refex Analytics (CEO dashboards)

Standalone repo for **analytics / CEO dashboards** on PostgreSQL **`kissflow_mirror`**.

Notification Engine (mail, cron, schedule-runner) stays in the other repo.  
Analytics owns **query params + dashboard logic** here.

See [`docs/ANALYTICS_PROCESS.md`](docs/ANALYTICS_PROCESS.md). Git: `https://github.com/Refexdeveloper/refex-analytics`  
**Cloud Run / Kissflow cutover: only after explicit approval.**

## Login (same as Notification Engine)

Open http://localhost:5179/ → redirects to **`/login`** (username + password).

| Username / email | Password | Notes |
|------------------|----------|--------|
| `refex_analytics` | `Welcome@2026` | Primary analytics login (demo + live DB bootstrap) |
| `mohamedaasik.m@refex.co.in` | `Refex@2026` | Demo / bootstrap admin |
| `aasik@refex.co.in` | `Aasik@2026` | Demo admin |
| `analytics@refex.co.in` | `Analytics@2026` | Demo analytics role |

After login: **Dashboard** and **Applications** (same shell as NE).  
**CEO dashboards** picker: `/ceo` (sidebar link). Short embed URLs still work without login for Kissflow.

CEO help-text links follow the configured host:
- UI: `VITE_CEO_HOST=https://your-analytics-ui.run.app`
- API: `CEO_DASHBOARD_HOST=https://your-analytics-ui.run.app`
- If unset, links use the current browser origin (local → `http://localhost:5179`).

## CEO views & URLs (separate per app)

| View | Dashboard | Records |
|------|-----------|---------|
| Tech Helpdesk | http://localhost:5179/techhelpdesk | …/techhelpdesk/records |
| Travel | http://localhost:5179/travel | …/travel/records |
| Expense | http://localhost:5179/expense | …/expense/records |
| Solar | http://localhost:5179/solar | …/solar/records |
| Project Management | http://localhost:5179/project | …/project/records |
| Lead Tracker | http://localhost:5179/lead | …/lead/records |
| Procurement to Pay | http://localhost:5179/p2p | …/p2p/records |

## Run locally

```bash
cd services/api && npm install && npm run dev
cd apps/ceo-ui && npm install && npm run dev
```

### Data modes

| Mode | When | How |
|------|------|-----|
| **Live mirror** | `DATABASE_URL` or `PGPASSWORD` set | Unset `ANALYTICS_DEMO` |
| **Demo** | No DB password / UI-only | `ANALYTICS_DEMO=1` |

## Layout

- `apps/ceo-ui` — CEO UI + query params
- `services/api` — mirror-only dashboard/records API
- `docs/ANALYTICS_PROCESS.md` — team handoff + approval gate
- **No** mail / cron / schedule-runner
