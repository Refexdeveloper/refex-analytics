# Refex Analytics (CEO dashboards)

Standalone repo for **analytics / CEO dashboards** on PostgreSQL **`kissflow_mirror`**.

Notification Engine (mail, cron, schedule-runner) stays in the other repo.  
Analytics owns **query params + dashboard logic** here; deploy from this repo updates CEO URLs.

## CEO URLs (local)

| Dashboard | Path |
|-----------|------|
| Tech Helpdesk | http://localhost:5179/techhelpdesk |
| Travel | http://localhost:5179/travel |
| Expense | http://localhost:5179/expense |
| Solar | http://localhost:5179/solar |

Query params (analytics-owned): `period`, `entity`, `process_id`, `date_from`, `date_to`, …

## Run locally

```bash
# API (port 8090)
cd services/api && npm install && npm run dev

# UI (port 5179) — proxies /api → 8090
cd apps/ceo-ui && npm install && npm run dev
```

### Data modes

| Mode | When | How |
|------|------|-----|
| **Live mirror** | `DATABASE_URL` or `PGPASSWORD` set to Cloud SQL / Postgres with `kissflow_mirror` | Unset `ANALYTICS_DEMO` |
| **Demo** (local showcase) | No DB password in env | `ANALYTICS_DEMO=1` — fixtures so UI/URLs work offline |

Analytics team edits query params in `apps/ceo-ui` + mirror SQL in `services/api` — not in the notification repo.

## Deploy URLs (target)

After Cloud Run deploy of the CEO UI (+ API):

- `https://refex-analytics-ceo-<hash>-el.a.run.app/techhelpdesk`
- `…/travel` · `…/expense` · `…/solar`

Point Kissflow CEO components at those paths.

## Layout

- `apps/ceo-ui` — CEO embed UI
- `services/api` — mirror-only dashboard/records API (`preferMirror: true`)
- No mail / cron / schedule-runner in this repo
