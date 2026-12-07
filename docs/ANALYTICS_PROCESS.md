# Analytics team process (no deploy until approval)

## Ownership split

| Repo | Owns |
|------|------|
| **refex-analytics** (this repo) | CEO dashboards UI, query params, mirror-read API / KPI SQL surface |
| **notification_project** | Mail, cron, schedule-runner, Cloud Scheduler, SMTP |

Do **not** change mail/cron code in this repo. Do **not** deploy Cloud Run / push Kissflow CEO URLs until product owner approves.

## CEO dashboards (stable paths)

| Slug | Application ID |
|------|----------------|
| `/techhelpdesk` | `IT_Service_Management_A00` |
| `/travel` | `Expense_and_Travel_Management_A00` |
| `/expense` | `EMS_001_A00` |
| `/solar` | `Solar_Site_Expense_Governance_Syst_A00` |

After an **approved** deploy, Kissflow CEO components point at:

`https://<analytics-ceo-host>/<slug>`

Until then, use local URLs only (`http://localhost:5179/<slug>`).

## Where to change what

1. **CEO UI (same as NE embed)** → `apps/ceo-ui/src` is the Admin UI embed stack (`AppDashboardTab`, KPI cards, Filters, Records, MIS, Adoption, etc.). Do not redesign; change filters/query behaviour in the same places as notification Admin UI.
2. **CEO paths** → `apps/ceo-ui/src/router/config.tsx` (`/techhelpdesk` → embed application detail).
3. **API mirror read** → `services/api/src/routes/ceoDashboard.js` (`preferMirror: true`).
4. **KPI / records SQL helpers** → `services/api/src/lib/appDashboard.js`, `appRecords.js`, `mirrorStore.js`.

## Local run

```bash
# Terminal 1 — API
cd services/api
cp .env.example .env   # add DATABASE_URL or PGPASSWORD for live mirror
# For UI-only work without DB: ANALYTICS_DEMO=1
npm install && npm run dev

# Terminal 2 — UI
cd apps/ceo-ui
npm install && npm run dev
```

- API: `http://localhost:8090`
- UI: `http://localhost:5179`

## Data modes

- **Live:** Postgres with `kissflow_mirror` schema; unset `ANALYTICS_DEMO`
- **Demo:** `ANALYTICS_DEMO=1` — fixtures for UI/process testing only

## Approval gate (deploy)

1. Finish code + local verify on all 4 CEO paths  
2. Get explicit approval from owner  
3. Then: remote git host → Cloud Run UI+API → cutover Kissflow CEO URLs  

**Do not skip step 2.**
