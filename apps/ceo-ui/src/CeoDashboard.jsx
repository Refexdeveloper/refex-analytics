import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchCeoDashboard, fetchCeoRecords } from './api';

const PERIODS = [
  { value: 'mtd', label: 'Month to date' },
  { value: 'last_7d', label: 'Last 7 days' },
  { value: 'last_30d', label: 'Last 30 days' },
  { value: 'all', label: 'All time' },
];

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n.toLocaleString('en-IN') : '—';
}

export default function CeoDashboard({ app }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const period = searchParams.get('period') || 'mtd';
  const entity = searchParams.get('entity') || '';
  const processId = searchParams.get('process_id') || '';
  const dateFrom = searchParams.get('date_from') || '';
  const dateTo = searchParams.get('date_to') || '';

  const [dash, setDash] = useState(null);
  const [records, setRecords] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const query = useMemo(
    () => ({
      period: period === 'all' ? '' : period,
      entity: entity || undefined,
      process_id: processId || undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
    }),
    [period, entity, processId, dateFrom, dateTo],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [d, r] = await Promise.all([
        fetchCeoDashboard(app.applicationId, query),
        fetchCeoRecords(app.applicationId, { ...query, limit: 20 }),
      ]);
      setDash(d);
      setRecords(r);
    } catch (err) {
      setError(err.message || String(err));
      setDash(null);
      setRecords(null);
    } finally {
      setLoading(false);
    }
  }, [app.applicationId, query]);

  useEffect(() => {
    void load();
  }, [load]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  }

  const metrics = dash?.metrics || {};
  const processes = dash?.by_process || [];
  const entities = dash?.entities || dash?.filters?.entities || [];
  const items = records?.items || [];

  return (
    <div className="shell">
      <Link className="back" to="/">
        ← All CEO dashboards
      </Link>
      <div className="topbar">
        <div>
          <div className="pill">mirror · analytics-owned query params</div>
          <h1 className="brand" style={{ fontSize: '2rem' }}>
            {app.title}
          </h1>
          <p className="sub" style={{ marginBottom: 0 }}>
            App <code>{app.applicationId}</code> · path <code>/{app.slug}</code>
          </p>
        </div>
        <div className="filters">
          <label>
            Period
            <select value={period} onChange={(e) => updateFilter('period', e.target.value)}>
              {PERIODS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Entity
            <select value={entity} onChange={(e) => updateFilter('entity', e.target.value)}>
              <option value="">All</option>
              {(Array.isArray(entities) ? entities : []).map((en) => {
                const id = en.id || en.entity_id || en;
                const label = en.label || en.entity_label || id;
                return (
                  <option key={String(id)} value={String(id)}>
                    {label}
                  </option>
                );
              })}
            </select>
          </label>
          <label>
            Process
            <select value={processId} onChange={(e) => updateFilter('process_id', e.target.value)}>
              <option value="">All</option>
              {processes.map((p) => (
                <option key={p.process_id} value={p.process_id}>
                  {p.process_label || p.process_name || p.process_id}
                </option>
              ))}
            </select>
          </label>
          <label>
            From
            <input type="date" value={dateFrom} onChange={(e) => updateFilter('date_from', e.target.value)} />
          </label>
          <label>
            To
            <input type="date" value={dateTo} onChange={(e) => updateFilter('date_to', e.target.value)} />
          </label>
          <button type="button" onClick={() => void load()}>
            Refresh
          </button>
        </div>
      </div>

      {error ? <div className="err">{error}</div> : null}
      {loading && !dash ? <div className="loading">Loading kissflow_mirror…</div> : null}

      {dash ? (
        <>
          <div className="kpi-row">
            <div className="kpi">
              <div className="label">Total</div>
              <div className="value">{num(metrics.total)}</div>
            </div>
            <div className="kpi">
              <div className="label">Pending / Open</div>
              <div className="value">{num(metrics.pending ?? metrics.open)}</div>
            </div>
            <div className="kpi">
              <div className="label">Completed</div>
              <div className="value">{num(metrics.completed ?? metrics.closed)}</div>
            </div>
            <div className="kpi">
              <div className="label">Rejected</div>
              <div className="value">{num(metrics.rejected)}</div>
            </div>
          </div>

          <div className="meta">
            Source: <strong>{dash.data_source || dash.data_plane || 'kissflow_mirror'}</strong>
            {dash.snapshot_at ? <> · Snapshot {new Date(dash.snapshot_at).toLocaleString()}</> : null}
            {dash.generated_at ? <> · Generated {new Date(dash.generated_at).toLocaleString()}</> : null}
          </div>

          <div className="panel" style={{ marginTop: 16 }}>
            <h2>By process</h2>
            <table>
              <thead>
                <tr>
                  <th>Process</th>
                  <th>Total</th>
                  <th>Pending</th>
                  <th>Completed</th>
                </tr>
              </thead>
              <tbody>
                {processes.length === 0 ? (
                  <tr>
                    <td colSpan={4}>No process rows</td>
                  </tr>
                ) : (
                  processes.map((p) => (
                    <tr key={p.process_id}>
                      <td>{p.process_label || p.process_name || p.process_id}</td>
                      <td>{num(p.total)}</td>
                      <td>{num(p.pending ?? p.open_count)}</td>
                      <td>{num(p.completed ?? p.closed)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      {records ? (
        <div className="panel">
          <h2>Records ({num(records.total)})</h2>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Status</th>
                <th>Assignee</th>
                <th>Requester</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4}>No records for these filters</td>
                </tr>
              ) : (
                items.map((row, i) => (
                  <tr key={row.id || row.request_id || row.item_id || i}>
                    <td>{row.request_id || row.item_id || row.id || '—'}</td>
                    <td>{row.status || row.Status || '—'}</td>
                    <td>{row.assignee || row.assigned_to || row.Assigned_To || '—'}</td>
                    <td>{row.requester || row.requested_by || row.Requester || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
