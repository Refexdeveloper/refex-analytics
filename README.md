# Refex Analytics (CEO dashboards)

Standalone repo for **analytics / CEO dashboards** on PostgreSQL **`kissflow_mirror`**.

Notification Engine (mail, cron, schedule-runner) stays in the other repo.  
Analytics owns **query params + dashboard logic** here.

**HOLD — no git push / no remote / no Cloud Run / no Kissflow cutover until you explicitly approve.**  
Local commits only. See [`docs/ANALYTICS_PROCESS.md`](docs/ANALYTICS_PROCESS.md).

## CEO views & URLs (separate per app)

| View | Dashboard | Records |
|------|-----------|---------|
| Tech Helpdesk | http://localhost:5179/techhelpdesk | …/techhelpdesk/records |
| Travel | http://localhost:5179/travel | …/travel/records |
| Expense | http://localhost:5179/expense | …/expense/records |
| Solar | http://localhost:5179/solar | …/solar/records |

Index: http://localhost:5179/ — each card opens as its own view; URL stays on the short path.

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
