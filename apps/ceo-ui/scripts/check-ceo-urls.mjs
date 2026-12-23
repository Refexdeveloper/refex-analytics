/** Quick check: help-text links follow configured host. */
function normalizeCeoHost(value) {
  return String(value || '').trim().replace(/\/+$/, '');
}

function listUrls(host) {
  const base = normalizeCeoHost(host);
  return ['techhelpdesk', 'travel', 'expense', 'solar', 'project', 'lead', 'p2p'].map((slug) => `${base}/${slug}`);
}

const a = listUrls('https://refex-analytics-ui.example.run.app/');
const b = listUrls('http://localhost:5179');
if (a[0] !== 'https://refex-analytics-ui.example.run.app/techhelpdesk') {
  console.error('FAIL configured host', a);
  process.exit(1);
}
if (b[0] !== 'http://localhost:5179/techhelpdesk') {
  console.error('FAIL local host', b);
  process.exit(1);
}
console.log('PASS ceo help-text links follow configured host');
console.log(JSON.stringify({ configured: a, local: b }, null, 2));
