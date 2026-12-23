# Analytics team process (no deploy until approval)

## Ownership split

| Repo | Owns |
|------|------|
| **refex-analytics** (this repo) | CEO dashboards UI, query params, mirror-read API / KPI SQL surface |
| **notification_project** | Mail, cron, schedule-runner, Cloud Scheduler, SMTP |

Do **not** change mail/cron code in this repo. Do **not** deploy Cloud Run / push Kissflow CEO URLs until product owner approves.

## CEO dashboards — separate views & URLs

Each CEO app is its **own view** with a **stable short URL** (address bar stays on the slug).

| View | Dashboard URL | Records URL |
|------|---------------|-------------|
| Tech Helpdesk | `/techhelpdesk` | `/techhelpdesk/records` |
| Travel | `/travel` | `/travel/records` |
| Expense | `/expense` | `/expense/records` |
| Solar | `/solar` | `/solar/records` |
| Project Management | `/project` | `/project/records` |
| Lead Tracker | `/lead` | `/lead/records` |
| Procurement to Pay | `/p2p` | `/p2p/records` |

Catalog: `apps/ceo-ui/src/lib/ceoViews.ts`  
Shell: `apps/ceo-ui/src/pages/ceo/CeoEmbedView.tsx` (same embed UI as NE)

Local examples:
- http://localhost:5179/techhelpdesk
- http://localhost:5179/travel/records
- http://localhost:5179/project
- http://localhost:5179/lead
- http://localhost:5179/p2p

After an **approved** deploy, Kissflow CEO components point at:

`https://<analytics-ceo-host>/<slug>`

Until then, use local URLs only.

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

## Approval gate (git + deploy)

**HOLD:** Do **not** `git push`, add a remote, or deploy Cloud Run until the owner explicitly says so.

1. Finish code + local verify on all 4 CEO paths  
2. Get explicit approval from owner for **git remote / push**  
3. Get explicit approval for **Cloud Run deploy** + Kissflow URL cutover  

**Do not skip steps 2–3.** Local commits only are fine.
