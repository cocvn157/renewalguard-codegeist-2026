import { describe, expect, it } from 'vitest';
import { buildSeedReceipts, verifyReceiptChain } from '../src/shared/decisionLedger';
import { cloneContracts, findContractByKeyOrId } from '../src/shared/fixtures';
import {
  computeDaysBetweenUtc,
  evaluateRenewalContract,
  simulateSeatReclaim
} from '../src/shared/renewalEngine';

describe('RenewalEngine — 4 Hard Business Gates & What-If Simulator', () => {
  it('computes positive days when opt-out deadline is in the future', () => {
    expect(computeDaysBetweenUtc('2026-12-03T12:00:00Z', '2026-12-14T23:59:59Z')).toBe(11);
  });

  it('computes negative days when opt-out deadline has passed', () => {
    expect(computeDaysBetweenUtc('2026-12-03T12:00:00Z', '2026-11-29T23:59:59Z')).toBe(-4);
  });

  it('returns 0 for invalid UTC timestamps', () => {
    expect(computeDaysBetweenUtc('invalid', '2026-12-03T00:00:00Z')).toBe(0);
  });

  it('flags RNW-2026-CRM-01 as BLOCKED_HOLD_OPTOUT with auto-renewal lock', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const receipts = buildSeedReceipts(contracts)[crm.contractId];
    const ev = evaluateRenewalContract(crm, receipts, verifyReceiptChain(receipts));

    expect(ev.verdict).toBe('BLOCKED_HOLD_OPTOUT');
    expect(ev.autoRenewLocked).toBe(true);
    expect(ev.recommendedCommand).toBe('trigger_opt_out');
    expect(ev.hardBlockers.length).toBeGreaterThanOrEqual(4);
  });

  it('calculates exact idle seats and seat waste USD for Salesforce Enterprise', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'PROC-412');
    const receipts = buildSeedReceipts(contracts)[crm.contractId];
    const ev = evaluateRenewalContract(crm, receipts, verifyReceiptChain(receipts));

    expect(ev.idleSeats).toBe(182);
    expect(ev.seatWasteUsd).toBe(109200);
    expect(ev.overlapWasteUsd).toBe(66600);
    expect(ev.totalRecoverableWasteUsd).toBe(175800);
    expect(ev.utilizationPct).toBe(58.6);
  });

  it('evaluates RNW-2026-SEC-03 (Okta) as READY_TO_RENEW with score 100', () => {
    const contracts = cloneContracts();
    const okta = findContractByKeyOrId(contracts, 'RNW-2026-SEC-03');
    const receipts = buildSeedReceipts(contracts)[okta.contractId];
    const ev = evaluateRenewalContract(okta, receipts, verifyReceiptChain(receipts));

    expect(ev.verdict).toBe('READY_TO_RENEW');
    expect(ev.readinessScore).toBe(100);
    expect(ev.recommendedCommand).toBe('approve_renewal');
    expect(ev.hardBlockers).toHaveLength(0);
  });

  it('enforces 3-person quorum for Tier-1 >= $100k contracts', () => {
    const contracts = cloneContracts();
    const obs = findContractByKeyOrId(contracts, 'RNW-2026-OBS-02');
    const ev = evaluateRenewalContract(obs, [], verifyReceiptChain([]));

    expect(ev.requiredQuorum).toBe(3);
    expect(ev.independentApproverCount).toBe(2);
    expect(ev.verdict).toBe('REVIEW_RECLAIM_SEATS');
  });

  it('enforces 2-person quorum for Tier-2 < $100k contracts', () => {
    const contracts = cloneContracts();
    const figma = findContractByKeyOrId(contracts, 'RNW-2026-DES-04');
    const ev = evaluateRenewalContract(figma, [], verifyReceiptChain([]));

    expect(ev.requiredQuorum).toBe(2);
    expect(ev.independentApproverCount).toBe(1);
  });

  it('excludes contract requester from counting toward independent quorum', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const ev = evaluateRenewalContract(crm, [], verifyReceiptChain([]));

    expect(crm.quorumSpec.approvals).toHaveLength(1);
    expect(ev.independentApproverCount).toBe(0);
    expect(ev.requesterSoloApprovalBlocked).toBe(true);
  });

  it('detects expired SOC2 Type II and high liability-cap variance in Legal SLA gate', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const ev = evaluateRenewalContract(crm, [], verifyReceiptChain([]));
    const legalGate = ev.gates.find((g) => g.id === 'LEGAL_SECURITY_SLA');

    expect(legalGate?.status).toBe('FAIL');
    expect(legalGate?.score).toBe(4);
  });

  it('warns on urgent notice deadline within 14 days (Datadog 11d)', () => {
    const contracts = cloneContracts();
    const obs = findContractByKeyOrId(contracts, 'PROC-418');
    const ev = evaluateRenewalContract(obs, [], verifyReceiptChain([]));
    const noticeGate = ev.gates.find((g) => g.id === 'NOTICE_OPTOUT_CLOCK');

    expect(noticeGate?.status).toBe('WARN');
    expect(noticeGate?.score).toBe(13);
  });

  it('simulates reclaiming idle seats without mutating original contract', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const receipts = buildSeedReceipts(contracts)[crm.contractId];
    const sim = simulateSeatReclaim(
      crm,
      { reclaimIdleSeats: 160 },
      receipts,
      verifyReceiptChain(receipts)
    );

    expect(crm.licenseSpec.paidSeats).toBe(440);
    expect(sim.wasteSavedUsd).toBe(96000);
    expect(sim.after.seatWasteUsd).toBe(13200);
  });

  it('simulates full remediation of CRM-01 into READY_TO_RENEW', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const receipts = buildSeedReceipts(contracts)[crm.contractId];
    const ver = verifyReceiptChain(receipts);

    const step1 = simulateSeatReclaim(
      crm,
      {
        reclaimIdleSeats: 182,
        consolidateOverlapVendor: true,
        submitOptOutNotice: true,
        updateSoc2ExpiryDays: 180,
        capLiabilityVariancePct: 5,
        addIndependentQuorumSignoff: true
      },
      receipts,
      ver
    );

    expect(step1.after.gates[0].status).toBe('PASS');
    expect(step1.after.gates[1].status).toBe('PASS');
    expect(step1.after.gates[2].status).toBe('PASS');
    expect(step1.wasteSavedUsd).toBe(175800);
    expect(step1.scoreDelta).toBeGreaterThan(60);
  });

  it('caps seat reclamation at available idle seats', () => {
    const contracts = cloneContracts();
    const figma = findContractByKeyOrId(contracts, 'RNW-2026-DES-04');
    const sim = simulateSeatReclaim(
      figma,
      { reclaimIdleSeats: 9999 },
      [],
      verifyReceiptChain([])
    );

    expect(sim.after.idleSeats).toBe(0);
    expect(sim.after.utilizationPct).toBe(100);
  });

  it('clears Datadog REVIEW_RECLAIM_SEATS into READY_TO_RENEW with What-If fixes', () => {
    const contracts = cloneContracts();
    const obs = findContractByKeyOrId(contracts, 'RNW-2026-OBS-02');
    const sim = simulateSeatReclaim(
      obs,
      {
        reclaimIdleSeats: 44,
        consolidateOverlapVendor: true,
        submitOptOutNotice: true,
        addIndependentQuorumSignoff: true
      },
      [],
      verifyReceiptChain([])
    );

    expect(sim.after.readinessScore).toBe(100);
    expect(sim.after.verdict).toBe('READY_TO_RENEW');
  });

  it('drops Gate 4 to FAIL score 0 when ledger verification fails', () => {
    const contracts = cloneContracts();
    const okta = findContractByKeyOrId(contracts, 'RNW-2026-SEC-03');
    const ev = evaluateRenewalContract(okta, [], {
      valid: false,
      entryCount: 1,
      brokenAtSeq: 1,
      reason: 'Tampered',
      latestHash: 'abc'
    });

    const gate4 = ev.gates.find((g) => g.id === 'QUORUM_AUDIT_LEDGER');
    expect(gate4?.status).toBe('FAIL');
    expect(gate4?.score).toBe(0);
    expect(ev.verdict).toBe('BLOCKED_HOLD_OPTOUT');
  });

  it('flags missing DPA as FAIL in Legal Security SLA gate', () => {
    const contracts = cloneContracts();
    const okta = findContractByKeyOrId(contracts, 'RNW-2026-SEC-03');
    okta.legalSpec.dpaSigned = false;
    const ev = evaluateRenewalContract(okta, [], verifyReceiptChain([]));
    const gate3 = ev.gates.find((g) => g.id === 'LEGAL_SECURITY_SLA');

    expect(gate3?.status).toBe('FAIL');
    expect(ev.hardBlockers).toContain('Signed DPA addendum missing');
  });
});
