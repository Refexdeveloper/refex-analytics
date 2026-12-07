/**
 * Analytics query-param surface — team owns these filters in this repo only.
 * All reads hit analytics-api → kissflow_mirror (never live Kissflow).
 */
export async function fetchCeoDashboard(applicationId, params = {}) {
  const q = new URLSearchParams({
    environment: 'production',
    mirror: '1',
    embed: '1',
    fast: '1',
    stale: '1',
    ...Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
    ),
  });
  const res = await fetch(`/api/v1/dashboard/application/${encodeURIComponent(applicationId)}?${q}`);
  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(json?.error?.message || `Dashboard HTTP ${res.status}`);
  }
  return json.data;
}

export async function fetchCeoRecords(applicationId, params = {}) {
  const q = new URLSearchParams({
    environment: 'production',
    mirror: '1',
    limit: String(params.limit || 25),
    offset: String(params.offset || 0),
    ...Object.fromEntries(
      Object.entries(params).filter(([k, v]) => k !== 'limit' && k !== 'offset' && v !== undefined && v !== null && v !== ''),
    ),
  });
  const res = await fetch(`/api/v1/dashboard/application/${encodeURIComponent(applicationId)}/records?${q}`);
  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(json?.error?.message || `Records HTTP ${res.status}`);
  }
  return json.data;
}
