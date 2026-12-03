import { describe, expect, it } from 'vitest';
import {
  appendDecisionReceipt,
  buildSeedReceipts,
  sha256Hex,
  verifyReceiptChain
} from '../src/shared/decisionLedger';
import { cloneContracts, findContractByKeyOrId } from '../src/shared/fixtures';
import { buildVendorOverlapGraph } from '../src/shared/overlapGraph';
import { evaluateRenewalContract, simulateSeatReclaim } from '../src/shared/renewalEngine';

describe('EdgeCases — Spend Tiers, Boundary Thresholds & Multi-Receipt Chains', () => {
  it('flags liability cap variance exactly at 20% as WARN, and 21% as FAIL', () => {
    const contracts = cloneContracts();
    const okta = findContractByKeyOrId(contracts, 'RNW-2026-SEC-03');
    okta.legalSpec.liabilityCapVariancePct = 20;
    const warnEv = evaluateRenewalContract(okta, [], verifyReceiptChain([]));
    expect(warnEv.gates.find((g) => g.id === 'LEGAL_SECURITY_SLA')?.status).toBe('WARN');

    okta.legalSpec.liabilityCapVariancePct = 21;
    const failEv = evaluateRenewalContract(okta, [], verifyReceiptChain([]));
    expect(failEv.gates.find((g) => g.id === 'LEGAL_SECURITY_SLA')?.status).toBe('FAIL');
  });

  it('flags SOC2 expiry at 30 days as WARN and 31 days as PASS', () => {
    const contracts = cloneContracts();
    const okta = findContractByKeyOrId(contracts, 'RNW-2026-SEC-03');
    okta.legalSpec.soc2DaysRemaining = 30;
    const warnEv = evaluateRenewalContract(okta, [], verifyReceiptChain([]));
    expect(warnEv.gates.find((g) => g.id === 'LEGAL_SECURITY_SLA')?.status).toBe('WARN');

    okta.legalSpec.soc2DaysRemaining = 31;
    const passEv = evaluateRenewalContract(okta, [], verifyReceiptChain([]));
    expect(passEv.gates.find((g) => g.id === 'LEGAL_SECURITY_SLA')?.status).toBe('PASS');
  });

  it('flags notice deadline at exactly 0 days as autoRenewLocked when opt-out not sent', () => {
    const contracts = cloneContracts();
    const okta = findContractByKeyOrId(contracts, 'RNW-2026-SEC-03');
    okta.noticeSpec.noticeDeadlineUtc = okta.noticeSpec.evaluatedAtUtc;
    const ev = evaluateRenewalContract(okta, [], verifyReceiptChain([]));

    expect(ev.autoRenewLocked).toBe(true);
    expect(ev.gates.find((g) => g.id === 'NOTICE_OPTOUT_CLOCK')?.status).toBe('FAIL');
  });

  it('clears autoRenewLocked when trigger_opt_out receipt exists in ledger', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const seed = buildSeedReceipts(contracts)[crm.contractId];
    const baseEv = evaluateRenewalContract(crm, seed, verifyReceiptChain(seed));
    const appended = appendDecisionReceipt(crm, baseEv, seed, {
      decisionCommand: 'trigger_opt_out',
      actorId: crm.procurementLead.accountId,
      actorName: crm.procurementLead.displayName,
      rationale: 'Filed written non-renewal opt-out notice.'
    });
    expect(appended.ok).toBe(true);

    const updatedEv = evaluateRenewalContract(crm, appended.ledger, appended.verification);
    expect(updatedEv.autoRenewLocked).toBe(false);
    expect(updatedEv.gates.find((g) => g.id === 'NOTICE_OPTOUT_CLOCK')?.status).toBe('PASS');
  });

  it('handles zero paidSeats gracefully without division by zero', () => {
    const contracts = cloneContracts();
    const okta = findContractByKeyOrId(contracts, 'RNW-2026-SEC-03');
    okta.licenseSpec.paidSeats = 0;
    okta.licenseSpec.activeSeats30d = 0;
    const ev = evaluateRenewalContract(okta, [], verifyReceiptChain([]));

    expect(ev.utilizationPct).toBe(100);
    expect(ev.idleSeats).toBe(0);
    expect(ev.seatWasteUsd).toBe(0);
  });

  it('deduplicates repeated quorum approvals from the same actorId', () => {
    const contracts = cloneContracts();
    const figma = findContractByKeyOrId(contracts, 'RNW-2026-DES-04');
    figma.quorumSpec.approvals.push({ ...figma.quorumSpec.approvals[0] });
    const ev = evaluateRenewalContract(figma, [], verifyReceiptChain([]));

    expect(ev.independentApproverCount).toBe(1);
  });

  it('supports chaining 3 sequential SHA-256 receipts cleanly', () => {
    const contracts = cloneContracts();
    const obs = findContractByKeyOrId(contracts, 'RNW-2026-OBS-02');
    let ledger = buildSeedReceipts(contracts)[obs.contractId];

    for (let i = 0; i < 3; i++) {
      const ev = evaluateRenewalContract(obs, ledger, verifyReceiptChain(ledger));
      const res = appendDecisionReceipt(obs, ev, ledger, {
        decisionCommand: i === 0 ? 'reclaim_idle_seats' : 'trigger_opt_out',
        actorId: obs.procurementLead.accountId,
        actorName: obs.procurementLead.displayName,
        rationale: `Governance checkpoint step #${i + 1} verified.`,
        recordedAtUtc: `2026-12-03T12:0${i}:00Z`
      });
      expect(res.ok).toBe(true);
      ledger = res.ledger;
    }

    expect(ledger).toHaveLength(3);
    expect(ledger[1].prevHash).toBe(ledger[0].hash);
    expect(ledger[2].prevHash).toBe(ledger[1].hash);
    expect(verifyReceiptChain(ledger).valid).toBe(true);
  });

  it('produces deterministic 64-char hex SHA-256 digests', () => {
    const h1 = sha256Hex('renewalguard-test-payload');
    const h2 = sha256Hex('renewalguard-test-payload');
    expect(h1).toHaveLength(64);
    expect(h1).toMatch(/^[0-9a-f]{64}$/);
    expect(h1).toBe(h2);
  });

  it('allows approve_renewal when 1 of 2 quorum exists and 2nd independent approver signs clean contract', () => {
    const contracts = cloneContracts();
    const figma = findContractByKeyOrId(contracts, 'RNW-2026-DES-04');
    figma.licenseSpec.activeSeats30d = 150;
    figma.overlappingVendors[0].consolidated = true;
    figma.legalSpec.liabilityCapVariancePct = 5;
    figma.noticeSpec.optOutNoticeSent = true;

    const ev = evaluateRenewalContract(figma, [], verifyReceiptChain([]));
    expect(ev.verdict).toBe('REVIEW_RECLAIM_SEATS');
    expect(ev.independentApproverCount).toBe(1);

    const res = appendDecisionReceipt(figma, ev, [], {
      decisionCommand: 'approve_renewal',
      actorId: figma.financeApprover.accountId,
      actorName: figma.financeApprover.displayName,
      actorRole: figma.financeApprover.role,
      rationale: 'VP Finance providing 2nd independent quorum sign-off after seat cleanup.'
    });

    expect(res.ok).toBe(true);
    const finalEv = evaluateRenewalContract(figma, res.ledger, res.verification);
    expect(finalEv.verdict).toBe('READY_TO_RENEW');
    expect(finalEv.readinessScore).toBe(100);
  });

  it('handles What-If simulation with zero overrides without changing score', () => {
    const contracts = cloneContracts();
    const obs = findContractByKeyOrId(contracts, 'RNW-2026-OBS-02');
    const sim = simulateSeatReclaim(obs, {}, [], verifyReceiptChain([]));

    expect(sim.appliedActions).toHaveLength(0);
    expect(sim.scoreDelta).toBe(0);
    expect(sim.wasteSavedUsd).toBe(0);
  });

  it('includes all overlapping vendors in overlapGraph edge list', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const ev = evaluateRenewalContract(crm, [], verifyReceiptChain([]));
    const graph = buildVendorOverlapGraph(crm, ev, 2);

    const edgeLabels = graph.edges.map((e) => e.label);
    expect(edgeLabels.some((l) => l.includes('48k'))).toBe(true);
    expect(edgeLabels.some((l) => l.includes('19k'))).toBe(true);
  });

  it('verifies unverified subprocessor lock drops Legal SLA to WARN', () => {
    const contracts = cloneContracts();
    const okta = findContractByKeyOrId(contracts, 'RNW-2026-SEC-03');
    okta.legalSpec.subprocessorLockVerified = false;
    const ev = evaluateRenewalContract(okta, [], verifyReceiptChain([]));

    expect(ev.gates.find((g) => g.id === 'LEGAL_SECURITY_SLA')?.status).toBe('WARN');
  });
});
