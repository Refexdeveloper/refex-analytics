import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { CEO_APPS, DEPLOY_HOST_HINT } from './ceoApps';
import CeoDashboard from './CeoDashboard';

function Home() {
  return (
    <div className="shell">
      <div className="pill">Analytics repo · kissflow_mirror only</div>
      <h1 className="brand">Refex CEO Dashboards</h1>
      <p className="sub">
        Separate from notification/mail. Analytics team owns query params here; deploy reflects on these
        URLs. Local: <code>http://localhost:5179/&lt;slug&gt;</code> · Deploy hint:{' '}
        <code>{DEPLOY_HOST_HINT}/&lt;slug&gt;</code>
      </p>
      <div className="grid">
        {CEO_APPS.map((app) => (
          <Link key={app.slug} to={`/${app.slug}`} className="card">
            <h3>{app.title}</h3>
            <p>{app.blurb}</p>
            <div className="path">/{app.slug}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {CEO_APPS.map((app) => (
        <Route key={app.slug} path={`/${app.slug}`} element={<CeoDashboard app={app} />} />
      ))}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
