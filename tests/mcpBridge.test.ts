import { describe, expect, it } from 'vitest';
import {
  dispatchRenewalDecisionAction,
  evaluateRenewalGateAction,
  inspectVendorOverlapAction,
  simulateSeatReclaimAction
} from '../src/index';
import { buildSeedReceipts } from '../src/shared/decisionLedger';
import { cloneContracts, findContractByKeyOrId } from '../src/shared/fixtures';
import { dispatchMcpTool } from '../src/shared/mcpBridge';

describe('MCP Bridge, Rovo Actions & Fixtures', () => {
  it('resolves contracts by contractId, Jira issue key, vendorId, or partial vendor name', () => {
    const contracts = cloneContracts();
    expect(findContractByKeyOrId(contracts, 'PROC-412').contractId).toBe('RNW-2026-CRM-01');
    expect(findContractByKeyOrId(contracts, 'datadog-apm').contractId).toBe('RNW-2026-OBS-02');
    expect(findContractByKeyOrId(contracts, 'Okta').contractId).toBe('RNW-2026-SEC-03');
    expect(findContractByKeyOrId(contracts, 'unknown-key').contractId).toBe('RNW-2026-CRM-01');
  });

  it('dispatches evaluate-renewal-gate with 5-step reasoning trace and citations', () => {
    const contracts = cloneContracts();
    const receipts = buildSeedReceipts(contracts);
    const res = dispatchMcpTool(
      'evaluate-renewal-gate',
      { contractOrIssueKey: 'PROC-412' },
      { contracts, receipts }
    );

    expect(res.ok).toBe(true);
    expect(res.reasoningTrace).toHaveLength(5);
    expect(res.citations.jiraKeys).toContain('PROC-412');
    expect(res.citations.teamworkGraphNodes).toContain('tg:vendor:salesforce-ent');
  });

  it('dispatches simulate-seat-reclaim with non-destructive waste savings', () => {
    const contracts = cloneContracts();
    const receipts = buildSeedReceipts(contracts);
    const res = dispatchMcpTool(
      'simulate-seat-reclaim',
      {
        contractOrIssueKey: 'RNW-2026-OBS-02',
        reclaimIdleSeats: 44,
        consolidateOverlapVendor: true,
        submitOptOutNotice: true
      },
      { contracts, receipts }
    );

    expect(res.ok).toBe(true);
    expect(res.summary).toContain('$48,400/yr');
  });

  it('dispatches inspect-vendor-overlap respecting maxDepth=1', () => {
    const contracts = cloneContracts();
    const receipts = buildSeedReceipts(contracts);
    const res = dispatchMcpTool(
      'inspect-vendor-overlap',
      { contractOrIssueKey: 'RNW-2026-CRM-01', maxDepth: 1 },
      { contracts, receipts }
    );

    expect(res.ok).toBe(true);
    expect(res.summary).toContain('2 duplicate tool(s)');
  });

  it('dispatches dispatch-renewal-decision and updates ledger on valid trigger_opt_out', () => {
    const contracts = cloneContracts();
    const receipts = buildSeedReceipts(contracts);
    const res = dispatchMcpTool(
      'dispatch-renewal-decision',
      {
        contractOrIssueKey: 'RNW-2026-CRM-01',
        decisionCommand: 'trigger_opt_out',
        actorId: 'usr-proc-claire',
        actorName: 'Claire Bennett',
        actorRole: 'Senior Procurement Lead',
        rationale: 'Submitted written opt-out notice prior to auto-renew billing cycle.'
      },
      { contracts, receipts, nowIso: '2026-12-03T13:00:00Z' }
    );

    expect(res.ok).toBe(true);
    expect(receipts['RNW-2026-CRM-01']).toHaveLength(2);
    expect(res.summary).toContain('trigger_opt_out');
  });

  it('rejects requester solo approval via dispatch-renewal-decision MCP tool', () => {
    const contracts = cloneContracts();
    const receipts = buildSeedReceipts(contracts);
    const res = dispatchMcpTool(
      'dispatch-renewal-decision',
      {
        contractOrIssueKey: 'RNW-2026-SEC-03',
        decisionCommand: 'approve_renewal',
        actorId: 'usr-req-kevin',
        actorName: 'Kevin Sato',
        rationale: 'Requester attempting self-approval via MCP tool.'
      },
      { contracts, receipts }
    );

    expect(res.ok).toBe(false);
    expect(res.error).toContain('Separation of duties');
  });

  it('supports Forge rovoActions wrappers cleanly outside live Forge runtime', async () => {
    const evalRes = await evaluateRenewalGateAction({
      payload: { contractOrIssueKey: 'PROC-418' }
    });
    expect(evalRes.ok).toBe(true);

    const simRes = await simulateSeatReclaimAction({
      payload: { contractOrIssueKey: 'PROC-412', reclaimIdleSeats: 100 }
    });
    expect(simRes.ok).toBe(true);

    const ovRes = await inspectVendorOverlapAction({
      payload: { contractOrIssueKey: 'PROC-431', maxDepth: 2 }
    });
    expect(ovRes.ok).toBe(true);

    const dispReject = await dispatchRenewalDecisionAction({
      payload: {
        contractOrIssueKey: 'PROC-412',
        decisionCommand: 'approve_renewal',
        actorId: 'usr-req-daniel',
        actorName: 'Daniel Cho',
        rationale: 'Should reject requester self-approval.'
      }
    });
    expect(dispReject.ok).toBe(false);
  });

  it('executes trigger_opt_out through Forge action wrapper without throwing', async () => {
    const res = await dispatchRenewalDecisionAction({
      payload: {
        contractOrIssueKey: 'PROC-412',
        decisionCommand: 'trigger_opt_out',
        actorId: 'usr-proc-claire',
        actorName: 'Claire Bennett',
        rationale: 'Issued non-renewal hold via Forge Rovo action wrapper.'
      }
    });
    expect(res.ok).toBe(true);
  });

  it('normalizes unknown decisionCommand safely to trigger_opt_out', () => {
    const contracts = cloneContracts();
    const receipts = buildSeedReceipts(contracts);
    const res = dispatchMcpTool(
      'dispatch-renewal-decision',
      {
        contractOrIssueKey: 'RNW-2026-DES-04',
        decisionCommand: 'unknown_cmd',
        actorId: 'usr-proc-claire',
        actorName: 'Claire Bennett',
        rationale: 'Testing fallback command normalization safely.'
      },
      { contracts, receipts }
    );
    expect(res.ok).toBe(true);
    expect(res.summary).toContain('trigger_opt_out');
  });
});
