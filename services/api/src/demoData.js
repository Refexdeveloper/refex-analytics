'use strict';

/** Demo fixtures shaped like backend AppDashboardData / records for real AppDashboardTab UI. */
function baseDash(app) {
  return {
    environment: 'production',
    application_id: app.application_id,
    application_name: app.application_name,
    snapshot_at: new Date().toISOString(),
    data_source: 'kissflow_mirror',
    data_plane: 'kissflow_mirror',
    analytics_host: true,
    demo: true,
    filters: {
      entity: '',
      user: '',
      process_id: '',
      period: 'mtd',
      date_from: null,
      date_to: null,
      supports_entity_filter: true,
      supports_period_filter: true,
    },
    generated_at: new Date().toISOString(),
    timezone: 'Asia/Kolkata',
    users: [],
    entities: app.entities || [],
    warnings: ['ANALYTICS_DEMO — set DATABASE_URL/PGPASSWORD for live kissflow_mirror'],
  };
}

const FIXTURES = {
  IT_Service_Management_A00: {
    ...baseDash({
      application_id: 'IT_Service_Management_A00',
      application_name: 'Tech Helpdesk',
      entities: [
        { id: 'RIL', label: 'RIL', count: 544 },
        { id: 'Extrovis', label: 'Extrovis', count: 740 },
      ],
    }),
    metrics: { total: 1284, pending: 196, completed: 1020, rejected: 68, open: 196, closed: 1020 },
    by_process: [
      {
        process_id: 'Live_IT_Service_Request_Extrovis_A00',
        process_name: 'Extrovis',
        process_label: 'Extrovis',
        total: 740,
        pending: 110,
        completed: 600,
        open_count: 110,
      },
      {
        process_id: 'Live_IT_Service_Request_A00',
        process_name: 'Refex',
        process_label: 'Refex',
        total: 544,
        pending: 86,
        completed: 420,
        open_count: 86,
      },
    ],
  },
  Expense_and_Travel_Management_A00: {
    ...baseDash({
      application_id: 'Expense_and_Travel_Management_A00',
      application_name: 'Travel Management',
      entities: [{ id: 'RIL_RMC', label: 'RIL RMC', count: 412 }],
    }),
    metrics: { total: 412, pending: 57, completed: 340, rejected: 15, open: 57, closed: 340 },
    by_process: [
      {
        process_id: 'Travel_Management_A02',
        process_name: 'Travel Management',
        process_label: 'Travel Management',
        total: 280,
        pending: 40,
        completed: 230,
      },
      {
        process_id: 'Travel_Desk',
        process_name: 'Travel Desk',
        process_label: 'Travel Desk',
        total: 132,
        pending: 17,
        completed: 110,
      },
    ],
  },
  EMS_001_A00: {
    ...baseDash({
      application_id: 'EMS_001_A00',
      application_name: 'Expense Management',
      entities: [{ id: 'RIL_RMC', label: 'RIL RMC', count: 890 }],
    }),
    metrics: { total: 890, pending: 120, completed: 740, rejected: 30, open: 120, closed: 740 },
    by_process: [
      {
        process_id: 'Travel_Expense_A00',
        process_name: 'Travel Expense',
        process_label: 'Travel Expense',
        total: 890,
        pending: 120,
        completed: 740,
      },
    ],
  },
  Solar_Site_Expense_Governance_Syst_A00: {
    ...baseDash({
      application_id: 'Solar_Site_Expense_Governance_Syst_A00',
      application_name: 'Solar Reimbursement',
      entities: [
        { id: 'Operation', label: 'Operation', count: 180 },
        { id: 'Finance', label: 'Finance', count: 76 },
      ],
    }),
    metrics: { total: 256, pending: 48, completed: 200, rejected: 8, open: 48, closed: 200 },
    by_process: [
      {
        process_id: 'Technician_Reimbursement__YTLM',
        process_name: 'Technician Reimbursement',
        process_label: 'Technician Reimbursement',
        total: 256,
        pending: 48,
        completed: 200,
      },
    ],
  },
  Project_Management_Tracker_A00: {
    ...baseDash({
      application_id: 'Project_Management_Tracker_A00',
      application_name: 'Project Management Tracker',
      entities: [{ id: 'RIL', label: 'RIL', count: 640 }],
    }),
    metrics: { total: 640, pending: 88, completed: 520, rejected: 32, open: 88, closed: 520 },
    by_process: [
      {
        process_id: 'Project_Sub_Task_A01',
        process_name: 'Project Task',
        process_label: 'Project Task',
        total: 420,
        pending: 60,
        completed: 340,
      },
      {
        process_id: 'Sub_Task_Process_A00',
        process_name: 'Sub Task',
        process_label: 'Sub Task',
        total: 220,
        pending: 28,
        completed: 180,
      },
    ],
  },
  Lead_Trcaker_A00: {
    ...baseDash({
      application_id: 'Lead_Trcaker_A00',
      application_name: 'Lead Tracker',
      entities: [
        { id: 'Refex', label: 'Refex', count: 910 },
        { id: 'Venwind', label: 'Venwind', count: 210 },
      ],
    }),
    metrics: { total: 1120, pending: 140, completed: 900, rejected: 80, open: 140, closed: 900 },
    by_process: [
      {
        process_id: 'Lead_tracker_1_A00',
        process_name: 'Lead Tracker Process',
        process_label: 'Lead Tracker Process',
        total: 910,
        pending: 110,
        completed: 740,
      },
      {
        process_id: 'Vindview_Sales_Management_A00',
        process_name: 'Vindview Sales',
        process_label: 'Vindview Sales',
        total: 210,
        pending: 30,
        completed: 160,
      },
    ],
  },
  Procurement_to_Pay_A00: {
    ...baseDash({
      application_id: 'Procurement_to_Pay_A00',
      application_name: 'Procurement to Pay',
      entities: [{ id: 'RIL_RMC', label: 'RIL RMC', count: 380 }],
    }),
    metrics: { total: 380, pending: 54, completed: 300, rejected: 26, open: 54, closed: 300 },
    by_process: [
      {
        process_id: 'p2p_system',
        process_name: 'Procurement to Pay',
        process_label: 'Procurement to Pay',
        total: 380,
        pending: 54,
        completed: 300,
      },
    ],
  },
};

/** Process catalog for Applications detail (same as NE REFEX_APP_CATALOG). */
const PROCESS_CATALOG = {
  Project_Management_Tracker_A00: [
    { process_id: 'Project_Sub_Task_A01', process_name: 'Project Task' },
    { process_id: 'Sub_Task_Process_A00', process_name: 'Sub Task' },
  ],
  Lead_Trcaker_A00: [
    { process_id: 'Lead_tracker_1_A00', process_name: 'Lead Tracker Process' },
    { process_id: 'Vindview_Sales_Management_A00', process_name: 'Vindview Sales' },
  ],
  Solar_Site_Expense_Governance_Syst_A00: [
    { process_id: 'Technician_Reimbursement__YTLM', process_name: 'Reinvestment Request' },
  ],
  IT_Service_Management_A00: [
    { process_id: 'Live_IT_Service_Request_A00', process_name: 'Live IT Service Request' },
  ],
  Expense_and_Travel_Management_A00: [
    { process_id: 'Travel_Management_A02', process_name: 'Travel Management' },
  ],
  Procurement_to_Pay_A00: [{ process_id: 'p2p_system', process_name: 'Procurement to Pay' }],
  EMS_001_A00: [{ process_id: 'Travel_Expense_A00', process_name: 'Expense Request' }],
};

function normalizeId(id) {
  return String(id || '').trim().replace(/^(production|development)-/i, '');
}

function demoDashboard(applicationId) {
  const id = normalizeId(applicationId);
  const base = FIXTURES[id];
  if (!base) return null;
  return { ...base, generated_at: new Date().toISOString() };
}

function demoProcesses(applicationId) {
  const id = normalizeId(applicationId);
  const rows = PROCESS_CATALOG[id] || [];
  return rows.map((row, index) => ({
    environment: 'production',
    application_id: id,
    process_id: row.process_id,
    process_name: row.process_name,
    is_current: true,
    sort_order: index,
  }));
}

function demoRecords(applicationId) {
  const dash = demoDashboard(applicationId);
  if (!dash) return null;
  const items = [];
  for (let i = 0; i < 12; i += 1) {
    items.push({
      id: `demo-${i}`,
      request_id: `REQ-2026-${1000 + i}`,
      item_id: `Item_${1000 + i}`,
      status: i % 3 === 0 ? 'Pending' : 'Completed',
      Status: i % 3 === 0 ? 'Pending' : 'Completed',
      assignee: i % 2 === 0 ? 'Demo Agent' : 'Support Desk',
      assigned_to: i % 2 === 0 ? 'Demo Agent' : 'Support Desk',
      requester: 'demo.user@refex.co.in',
      requested_by: 'demo.user@refex.co.in',
      created_at: new Date(Date.now() - i * 86400000).toISOString(),
      _created_at: new Date(Date.now() - i * 86400000).toISOString(),
    });
  }
  return {
    items,
    total: items.length,
    columns: [
      { key: 'request_id', label: 'Request ID' },
      { key: 'status', label: 'Status' },
      { key: 'assignee', label: 'Assignee' },
      { key: 'requester', label: 'Requester' },
    ],
    generated_at: new Date().toISOString(),
    data_plane: 'kissflow_mirror',
    data_source: 'kissflow_mirror',
    demo: true,
  };
}

module.exports = { demoDashboard, demoRecords, demoProcesses, FIXTURES, PROCESS_CATALOG };
