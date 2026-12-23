import { describe, expect, it } from 'vitest';
import {
  kissflowCeoDashboardUrl,
  listCeoDashboardUrls,
  normalizeCeoHost,
  resolveCeoDashboardHost,
} from './ceoDashboardUrls';

describe('ceoDashboardUrls host config', () => {
  it('normalizes trailing slashes on configured hosts', () => {
    expect(normalizeCeoHost('https://analytics.example.com/')).toBe('https://analytics.example.com');
    expect(normalizeCeoHost('  https://a.run.app  ')).toBe('https://a.run.app');
  });

  it('uses an explicit host override for Kissflow CEO help-text links', () => {
    const host = 'https://refex-analytics-ui.example.run.app';
    expect(kissflowCeoDashboardUrl('IT_Service_Management_A00', host)).toBe(
      `${host}/techhelpdesk`,
    );
    expect(kissflowCeoDashboardUrl('production-Expense_and_Travel_Management_A00', host)).toBe(
      `${host}/travel`,
    );
    expect(kissflowCeoDashboardUrl('EMS_001_A00', host)).toBe(`${host}/expense`);
    expect(kissflowCeoDashboardUrl('Solar_Site_Expense_Governance_Syst_A00', host)).toBe(
      `${host}/solar`,
    );
    expect(kissflowCeoDashboardUrl('Project_Management_Tracker_A00', host)).toBe(`${host}/project`);
    expect(kissflowCeoDashboardUrl('Lead_Trcaker_A00', host)).toBe(`${host}/lead`);
    expect(kissflowCeoDashboardUrl('Procurement_to_Pay_A00', host)).toBe(`${host}/p2p`);
  });

  it('rebuilds help-text link list when the configured URL changes', () => {
    const local = listCeoDashboardUrls('http://localhost:5179');
    expect(local[0].url).toBe('http://localhost:5179/techhelpdesk');
    expect(local[0].recordsUrl).toBe('http://localhost:5179/techhelpdesk/records');

    const deployed = listCeoDashboardUrls('https://ceo.refex-analytics.example');
    expect(deployed.map((row) => row.url)).toEqual([
      'https://ceo.refex-analytics.example/techhelpdesk',
      'https://ceo.refex-analytics.example/travel',
      'https://ceo.refex-analytics.example/expense',
      'https://ceo.refex-analytics.example/solar',
      'https://ceo.refex-analytics.example/project',
      'https://ceo.refex-analytics.example/lead',
      'https://ceo.refex-analytics.example/p2p',
    ]);
  });

  it('leaves unknown applications without a CEO component URL', () => {
    expect(kissflowCeoDashboardUrl('Unknown_App_A00', 'https://x.example')).toBe('');
  });

  it('falls back to a resolvable host when no override is passed', () => {
    expect(resolveCeoDashboardHost('')).toMatch(/^https?:\/\//);
  });
});
