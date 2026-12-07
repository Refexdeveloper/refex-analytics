# Refex Analytics (CEO dashboards)

Standalone repo for **analytics / CEO dashboards** on PostgreSQL **`kissflow_mirror`**.

Notification Engine (mail, cron, schedule-runner) stays in the other repo.  
Analytics owns **query params + dashboard logic** here.

**Deploy / Cloud Run / Kissflow URL cutover: only after explicit approval.**  
See [`docs/ANALYTICS_PROCESS.md`](docs/ANALYTICS_PROCESS.md).

## CEO paths (local)

| Dashboard | Path |
|-----------|------|
| Tech Helpdesk | http://localhost:5179/techhelpdesk |
| Travel | http://localhost:5179/travel |
| Expense | http://localhost:5179/expense |
| Solar | http://localhost:5179/solar |

Query params (analytics-owned): `period`, `entity`, `process_id`, `date_from`, `date_to`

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
