import { describe, expect, it } from 'vitest';
import type { AppRecordRow } from '@/services/appRecordsApi';
import { buildTravelWorkflow, travelAgingLabel } from './travelWorkflow';
import { presentWorkflowTrail, workflowDueLabel, workflowStepDisplayName } from './workflowTimeline';

const NOW = new Date('2026-12-14T04:42:00Z');

function booking(overrides: Partial<AppRecordRow> = {}): AppRecordRow {
  return {
    id: 'inst-1',
    request_id: 'TRB-RIL_Ash Handling-FY26-015',
    process_id: 'Travel booking',
    status: 'open',
    current_step: 'Booked',
    requested_by: 'Vishesh H Mehta',
    assigned_to: 'Vishesh H Mehta',
    created_at: '2026-12-12T15:54:00Z',
    ...overrides,
  };
}

describe('travel workflow timeline', () => {
  it('counts aging in IST calendar days', () => {
    expect(travelAgingLabel('2026-12-12T15:54:00Z', NOW)).toBe('2 days');
    expect(travelAgingLabel('2026-12-14T02:00:00Z', NOW)).toBe('0 days');
    expect(travelAgingLabel('2026-12-13T12:00:00Z', NOW)).toBe('1 day');
  });

  it('puts the request date on Start and aging on the current step', () => {
    const steps = buildTravelWorkflow(booking(), null, NOW);
    const start = steps.find((step) => step.name === 'Start');
    const booked = steps.find((step) => step.name === 'Booked');
    expect(start?.at).toBe('2026-12-12T15:54:00Z');
    expect(booked?.state).toBe('current');
    expect(booked?.aging).toBe('2 days');
    expect(steps.filter((step) => step.name === 'Travel Desk - Shares Booking Options')[0]?.at).toBeUndefined();
  });

  it('uses step times from the timeline when they are present', () => {
    const steps = buildTravelWorkflow(booking(), [
      { name: 'Start', acted_at: '2026-12-12T15:54:00Z' },
      { name: 'Travel Desk - Shares Booking Options', acted_at: '2026-12-13T04:00:00Z' },
      { name: 'Booked', entered_at: '2026-12-13T10:00:00Z' },
    ], NOW);
    const desk = steps.find((step) => step.name === 'Travel Desk - Shares Booking Options');
    const booked = steps.find((step) => step.name === 'Booked');
    expect(desk?.aging).toBe('1 day');
    expect(booked?.at).toBe('2026-12-13T10:00:00Z');
    expect(booked?.aging).toBe('0 days');
  });
});

describe('workflow trail', () => {
  it('keeps skipped steps blank and shows the person and time on completed steps', () => {
    const trail = presentWorkflowTrail(
      [
        { name: 'Start', assignee: 'Vishesh H Mehta', status: 'Completed', state: 'done' },
        { name: 'Travel Desk - Shares Booking Options', assignee: 'Desk', status: 'Skipped', state: 'done' },
        { name: 'Manager - Cost Approval', assignee: 'Queue', status: 'Completed', state: 'done' },
      ],
      [
        { step: 'Request raised', actor: 'Vishesh H Mehta', at: '2026-12-12T16:36:00Z' },
        { step: 'Manager - Cost Approval', actor: 'Dinesh Agarwal', at: '2026-12-12T16:55:00Z' },
      ],
      [],
    );
    expect(trail[0]).toMatchObject({ status: 'Completed', assignee: 'Vishesh H Mehta', at: '2026-12-12T16:36:00Z' });
    expect(trail[1]).toMatchObject({ status: 'Skipped', state: 'skipped', assignee: '' });
    expect(trail[1].at).toBeUndefined();
    expect(trail[2]).toMatchObject({ assignee: 'Dinesh Agarwal', at: '2026-12-12T16:55:00Z' });
  });

  it('keeps a skipped activity and a later step that the summary missed', () => {
    const trail = presentWorkflowTrail(
      [
        { name: 'Manager - Cost Approval', status: 'Completed', state: 'done' },
      ],
      [
        { step: 'Manager Cost Approval', status: 'Skipped' },
        { step: 'Boarding Pass', actor: 'Praveen V', at: '2026-12-12T17:08:00Z', status: 'Completed' },
      ],
      [],
    );
    expect(trail[0]).toMatchObject({ name: 'Manager - Cost Approval', status: 'Skipped', assignee: '' });
    expect(trail[0].at).toBeUndefined();
    expect(trail[1]).toMatchObject({ name: 'Boarding Pass', assignee: 'Praveen V', status: 'Completed', at: '2026-12-12T17:08:00Z' });
  });

  it('counts aging in IST calendar days from the previous step', () => {
    const trail = presentWorkflowTrail(
      [
        { name: 'Start', status: 'Completed', state: 'done' },
        { name: 'Manager - Cost Approval', status: 'Completed', state: 'done' },
        { name: 'Travel Desk - Shares Booking Options', status: 'Skipped', state: 'done' },
      ],
      [
        { step: 'Request raised', actor: 'Vishesh H Mehta', at: '2026-12-12T16:36:00Z' },
        { step: 'Manager - Cost Approval', actor: 'Dinesh Agarwal', at: '2026-12-13T16:55:00Z' },
      ],
      [],
      { created_at: '2026-12-12T16:36:00Z' },
    );
    expect(trail[0].aging).toBe('0 days');
    expect(trail[1].aging).toBe('1 day');
    expect(trail[2].aging).toBeUndefined();
  });

  it('keeps every person on the current step and the role on a step that has not started', () => {
    const trail = presentWorkflowTrail(
      [
        { name: 'Start', assignees: ['Chinna A'], status: 'Completed', state: 'done', at: '2026-12-10T06:45:00Z' },
        { name: 'HO Confirmation', assignees: ['Jones T'], status: 'Completed', state: 'done', at: '2026-12-10T09:35:00Z' },
        { name: 'Finance Validation', assignees: ['Finance Team', 'Santhana Bharani'], status: 'In progress', state: 'current' },
        {
          name: 'Finance Processing',
          assignees: ['Finance Team'],
          people: [{ name: 'Finance Team' }],
          status: 'Not started',
          state: 'upcoming',
        },
      ],
      [],
      [],
    );
    expect(trail.map((step) => step.name)).toEqual([
      'Start',
      'HO Confirmation',
      'Finance Validation',
      'Finance Processing',
    ]);
    expect(trail[1]).toMatchObject({ assignee: 'Jones T', at: '2026-12-10T09:35:00Z', status: 'Completed' });
    expect(trail[2].assignees).toEqual(['Finance Team', 'Santhana Bharani']);
    expect(trail[2].at).toBeUndefined();
    expect(trail[3]).toMatchObject({ status: 'Not started', assignee: 'Finance Team', assignees: ['Finance Team'] });
    expect(trail[3].people?.map((person) => person.name)).toEqual(['Finance Team']);
  });

  it('keeps the in-progress deadline and counts hours remaining', () => {
    expect(workflowDueLabel('2026-12-18T03:40:00Z', new Date('2026-12-17T09:40:00Z'))).toBe('Due in 18h');
    const trail = presentWorkflowTrail(
      [
        {
          name: 'IT Tech Reopen',
          status: 'In progress',
          state: 'current',
          deadline: '2026-12-18T03:40:50Z',
          assignees: ['IT Manager Refex', 'Bhukkay Naik'],
          people: [
            { name: 'IT Manager Refex', deadline: '2026-12-18T03:40:50Z' },
            { name: 'Bhukkay Naik', deadline: '2026-12-18T03:40:50Z' },
          ],
        },
      ],
      [],
      [],
    );
    expect(trail[0].deadline).toBe('2026-12-18T03:40:50Z');
    expect(trail[0].people?.map((person) => person.name)).toEqual(['IT Manager Refex', 'Bhukkay Naik']);
  });

  it('keeps a delegation note on the current expense step and hides it when skipped', () => {
    const trail = presentWorkflowTrail(
      [
        { name: 'HOD', status: 'Skipped', state: 'skipped', note: 'Should not show' },
        {
          name: 'Finance Validation',
          status: 'In progress',
          state: 'current',
          assignees: ['Subashini R Ravichandran'],
          note: 'Sasikumar S delegated this item to Subashini R Ravichandran.',
        },
      ],
      [],
      [],
    );
    expect(trail[0].note).toBeUndefined();
    expect(trail[0].assignees).toEqual([]);
    expect(trail[1].note).toBe('Sasikumar S delegated this item to Subashini R Ravichandran.');
  });

  it('keeps every travel expense assignee, the current deadline, and a clean step name', () => {
    expect(workflowStepDisplayName('Treasury\nExecution')).toBe('Treasury Execution');
    expect(workflowStepDisplayName('Management Approvel')).toBe('Management Approval');
    const trail = presentWorkflowTrail(
      [
        {
          name: 'L1 Manager Approval',
          status: 'In progress',
          state: 'current',
          assignees: ['Yogesh Pangarkar'],
          people: [{ name: 'Yogesh Pangarkar', deadline: '2026-12-22T17:24:00Z' }],
          deadline: '2026-12-22T17:24:00Z',
        },
        { name: 'Venwind Validation', status: 'Not started', state: 'upcoming', assignees: [] },
        {
          name: 'Finance Approver',
          status: 'Not started',
          state: 'upcoming',
          assignees: ['Vaishnavi Krishnamoorthy', 'Priyadarshni K'],
          people: [{ name: 'Vaishnavi Krishnamoorthy' }, { name: 'Priyadarshni K' }],
        },
        { name: 'Treasury\nExecution', status: 'Not started', state: 'upcoming', assignees: ['Vaishnavi Krishnamoorthy'] },
        { name: 'Management Approvel', status: 'Not started', state: 'upcoming', assignees: ['Archit Khemka'] },
      ],
      [],
      [],
    );
    expect(trail[0]).toMatchObject({
      name: 'L1 Manager Approval',
      status: 'In progress',
      deadline: '2026-12-22T17:24:00Z',
    });
    expect(trail[0].people?.map((person) => person.name)).toEqual(['Yogesh Pangarkar']);
    expect(trail[1]).toMatchObject({ name: 'Venwind Validation', status: 'Not started', assignees: [] });
    expect(trail[2].assignees).toEqual(['Vaishnavi Krishnamoorthy', 'Priyadarshni K']);
    expect(trail[3].name).toBe('Treasury Execution');
    expect(trail[4].name).toBe('Management Approval');
    expect(workflowDueLabel('2026-12-22T17:24:00Z', new Date('2026-12-22T10:24:00Z'))).toBe('Due in 7h');
  });

  it('keeps the Travel Advance Kissflow path when the timeline has not loaded', () => {
    const steps = buildTravelWorkflow({
      id: 'PkEkzDjBaWSK',
      request_id: 'TRAD-Entity_Org-036',
      process_id: 'Travel advance',
      status: 'open',
      current_step: 'InProgress',
      requested_by: 'Premkumar T',
      assigned_to: 'Vaishnavi Krishnamoorthy',
      created_at: '2026-12-22T08:17:50Z',
    }, null, NOW);
    expect(steps.map((step) => step.name)).toEqual([
      'Start',
      'L1 Manager Approval',
      'Venwind Validation',
      'Management Approval',
      'Finance Validation',
      'Finance Approval',
      'Treasury Execution',
      'Completed',
    ]);
    expect(steps[0]).toMatchObject({ status: 'Completed', assignee: 'Premkumar T' });
    expect(steps[1]).toMatchObject({ name: 'L1 Manager Approval', status: 'In progress' });
  });

  it('keeps Travel Advance Kissflow people, skip, deadline, and overdue on the horizontal trail', () => {
    const trail = presentWorkflowTrail(
      [
        { name: 'Start', assignees: ['Premkumar T'], status: 'Completed', state: 'done', at: '2026-12-22T08:20:07Z' },
        { name: 'L1 Manager Approval', assignees: ['K S Suresh'], status: 'Completed', state: 'done', at: '2026-12-22T09:45:57Z' },
        { name: 'Venwind Validation', status: 'Skipped', state: 'skipped' },
        { name: 'Management Approval', status: 'Skipped', state: 'skipped' },
        {
          name: 'Finance Validation',
          status: 'In progress',
          state: 'current',
          deadline: '2026-12-22T09:44:57Z',
          assignees: ['Vaishnavi Krishnamoorthy', 'Priyadarshni K'],
          people: [
            { name: 'Vaishnavi Krishnamoorthy', deadline: '2026-12-22T09:44:57Z' },
            { name: 'Priyadarshni K', deadline: '2026-12-22T09:44:57Z' },
          ],
        },
        {
          name: 'Finance Approval',
          status: 'Not started',
          state: 'upcoming',
          assignees: ['Priyadarshni K', 'Vaishnavi Krishnamoorthy'],
          people: [{ name: 'Priyadarshni K' }, { name: 'Vaishnavi Krishnamoorthy' }],
        },
        {
          name: 'Treasury Execution',
          status: 'Not started',
          state: 'upcoming',
          assignees: ['Vaishnavi Krishnamoorthy'],
          people: [{ name: 'Vaishnavi Krishnamoorthy' }],
        },
      ],
      [],
      [],
    );
    expect(trail.map((step) => [step.name, step.status])).toEqual([
      ['Start', 'Completed'],
      ['L1 Manager Approval', 'Completed'],
      ['Venwind Validation', 'Skipped'],
      ['Management Approval', 'Skipped'],
      ['Finance Validation', 'In progress'],
      ['Finance Approval', 'Not started'],
      ['Treasury Execution', 'Not started'],
    ]);
    expect(trail[0]).toMatchObject({ assignee: 'Premkumar T', at: '2026-12-22T08:20:07Z' });
    expect(trail[1]).toMatchObject({ assignee: 'K S Suresh', at: '2026-12-22T09:45:57Z' });
    expect(trail[2].assignees).toEqual([]);
    expect(trail[4].people?.map((person) => person.name)).toEqual(['Vaishnavi Krishnamoorthy', 'Priyadarshni K']);
    expect(trail[4].deadline).toBe('2026-12-22T09:44:57Z');
    expect(trail[5].assignees).toEqual(['Priyadarshni K', 'Vaishnavi Krishnamoorthy']);
    expect(trail[6].assignee).toBe('Vaishnavi Krishnamoorthy');
    expect(workflowDueLabel('2026-12-22T09:44:57Z', new Date('2026-12-23T04:44:57Z'))).toBe('Overdue 19h');
  });

  it('shows a sent-back Travel Advance step as Sent back', () => {
    const trail = presentWorkflowTrail(
      [
        { name: 'Finance Validation', status: 'SentBack', state: 'upcoming', assignees: ['Vaishnavi Krishnamoorthy'] },
        { name: 'Start', status: 'In progress', state: 'current', assignees: ['Bhuvaneshwari S'] },
      ],
      [],
      [],
    );
    expect(trail[0]).toMatchObject({ name: 'Finance Validation', status: 'Sent back', state: 'done' });
    expect(trail[1]).toMatchObject({ name: 'Start', status: 'In progress', state: 'current' });
  });
});
