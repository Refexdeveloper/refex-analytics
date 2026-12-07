'use strict';

/** Local showcase fixtures when Cloud SQL password is not available. */
const FIXTURES = {
  IT_Service_Management_A00: {
    application_id: 'IT_Service_Management_A00',
    application_name: 'Tech Helpdesk',
    environment: 'production',
    data_source: 'kissflow_mirror_demo',
    data_plane: 'kissflow_mirror',
    snapshot_at: new Date().toISOString(),
    metrics: { total: 1284, pending: 196, completed: 1020, rejected: 68 },
    by_process: [
      { process_id: 'Live_IT_Service_Request_Extrovis_A00', process_label: 'Extrovis', total: 740, pending: 110, completed: 600 },
      { process_id: 'Live_IT_Service_Request_A00', process_label: 'Refex', total: 544, pending: 86, completed: 420 },
    ],
    entities: [
      { id: 'RIL', label: 'RIL' },
      { id: 'Extrovis', label: 'Extrovis' },
    ],
    filters: { period: 'mtd', entity: '', process_id: '', supports_entity_filter: true },
  },
  Expense_and_Travel_Management_A00: {
    application_id: 'Expense_and_Travel_Management_A00',
    application_name: 'Travel Management',
    environment: 'production',
    data_source: 'kissflow_mirror_demo',
    data_plane: 'kissflow_mirror',
    snapshot_at: new Date().toISOString(),
    metrics: { total: 412, pending: 57, completed: 340, rejected: 15 },
    by_process: [
      { process_id: 'Travel_Management_A02', process_label: 'Travel Management', total: 280, pending: 40, completed: 230 },
      { process_id: 'Travel_Desk', process_label: 'Travel Desk', total: 132, pending: 17, completed: 110 },
    ],
    entities: [{ id: 'RIL_RMC', label: 'RIL RMC' }],
    filters: { period: 'mtd', supports_entity_filter: true },
  },
  EMS_001_A00: {
    application_id: 'EMS_001_A00',
    application_name: 'Expense Management',
    environment: 'production',
    data_source: 'kissflow_mirror_demo',
    data_plane: 'kissflow_mirror',
    snapshot_at: new Date().toISOString(),
    metrics: { total: 890, pending: 120, completed: 740, rejected: 30 },
    by_process: [
      { process_id: 'Travel_Expense_A00', process_label: 'Travel Expense', total: 890, pending: 120, completed: 740 },
    ],
    entities: [{ id: 'RIL_RMC', label: 'RIL RMC' }],
    filters: { period: 'mtd', supports_entity_filter: true },
  },
  Solar_Site_Expense_Governance_Syst_A00: {
    application_id: 'Solar_Site_Expense_Governance_Syst_A00',
    application_name: 'Solar Reimbursement',
    environment: 'production',
    data_source: 'kissflow_mirror_demo',
    data_plane: 'kissflow_mirror',
    snapshot_at: new Date().toISOString(),
    metrics: { total: 256, pending: 48, completed: 200, rejected: 8 },
    by_process: [
      { process_id: 'Technician_Reimbursement__YTLM', process_label: 'Technician Reimbursement', total: 256, pending: 48, completed: 200 },
    ],
    entities: [{ id: 'Operation', label: 'Operation' }, { id: 'Finance', label: 'Finance' }],
    filters: { period: 'mtd', supports_entity_filter: true },
  },
};

function normalizeId(id) {
  return String(id || '').trim().replace(/^(production|development)-/i, '');
}

function demoDashboard(applicationId) {
  const id = normalizeId(applicationId);
  const base = FIXTURES[id];
  if (!base) return null;
  return {
    ...base,
    generated_at: new Date().toISOString(),
    analytics_host: true,
    demo: true,
  };
}

function demoRecords(applicationId) {
  const dash = demoDashboard(applicationId);
  if (!dash) return null;
  const items = (dash.by_process || []).slice(0, 2).flatMap((p, i) => [
    {
      request_id: `${p.process_id.slice(0, 8)}-${1000 + i}`,
      status: 'Pending',
      assignee: 'Demo Agent',
      requester: 'demo.user@refex.co.in',
    },
    {
      request_id: `${p.process_id.slice(0, 8)}-${2000 + i}`,
      status: 'Completed',
      assignee: 'Demo Agent',
      requester: 'ceo.office@refex.co.in',
    },
  ]);
  return {
    items,
    total: items.length,
    columns: ['request_id', 'status', 'assignee', 'requester'],
    generated_at: new Date().toISOString(),
    data_plane: 'kissflow_mirror',
    demo: true,
  };
}

module.exports = { demoDashboard, demoRecords, FIXTURES };
