import { describe, expect, it } from 'vitest';
import {
  appendDecisionReceipt,
  buildSeedReceipts,
  exportRenewalBriefAdf,
  exportRenewalBriefMarkdown,
  sha256Hex,
  tamperReceiptForDrill,
  verifyReceiptChain
} from '../src/shared/decisionLedger';
import { cloneContracts, findContractByKeyOrId } from '../src/shared/fixtures';
import { buildVendorOverlapGraph } from '../src/shared/overlapGraph';
import { evaluateRenewalContract } from '../src/shared/renewalEngine';

describe('DecisionLedger — FIPS 180-4 SHA-256 Chain, Quorum & Exports', () => {
  it('matches NIST FIPS 180-4 SHA-256 vector for empty string', () => {
    expect(sha256Hex('')).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    );
  });

  it('matches NIST FIPS 180-4 SHA-256 vector for "abc"', () => {
    expect(sha256Hex('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
    );
  });

  it('verifies empty ledger cleanly', () => {
    const res = verifyReceiptChain([]);
    expect(res.valid).toBe(true);
    expect(res.entryCount).toBe(0);
    expect(res.brokenAtSeq).toBeNull();
  });

  it('builds valid seeded receipts for CRM-01 and SEC-03', () => {
    const contracts = cloneContracts();
    const seeds = buildSeedReceipts(contracts);

    expect(verifyReceiptChain(seeds['RNW-2026-CRM-01']).valid).toBe(true);
    expect(verifyReceiptChain(seeds['RNW-2026-SEC-03']).valid).toBe(true);
  });

  it('detects tampering immediately via tamperReceiptForDrill', () => {
    const contracts = cloneContracts();
    const seeds = buildSeedReceipts(contracts);
    const tampered = tamperReceiptForDrill(seeds['RNW-2026-CRM-01']);
    const verification = verifyReceiptChain(tampered);

    expect(verification.valid).toBe(false);
    expect(verification.brokenAtSeq).toBe(1);
    expect(verification.reason).toContain('tampered');
  });

  it('detects sequence gap in receipt ledger', () => {
    const contracts = cloneContracts();
    const seeds = buildSeedReceipts(contracts);
    const copy = seeds['RNW-2026-CRM-01'].map((e) => ({ ...e }));
    copy[0].seq = 3;
    const verification = verifyReceiptChain(copy);

    expect(verification.valid).toBe(false);
    expect(verification.brokenAtSeq).toBe(3);
  });

  it('detects prevHash mismatch in receipt ledger', () => {
    const contracts = cloneContracts();
    const seeds = buildSeedReceipts(contracts);
    const copy = seeds['RNW-2026-CRM-01'].map((e) => ({ ...e }));
    copy[0].prevHash = 'deadbeef';
    const verification = verifyReceiptChain(copy);

    expect(verification.valid).toBe(false);
    expect(verification.reason).toContain('prevHash mismatch');
  });

  it('blocks requester solo approval on approve_renewal', () => {
    const contracts = cloneContracts();
    const okta = findContractByKeyOrId(contracts, 'RNW-2026-SEC-03');
    const ledger = buildSeedReceipts(contracts)[okta.contractId];
    const ev = evaluateRenewalContract(okta, ledger, verifyReceiptChain(ledger));

    const res = appendDecisionReceipt(okta, ev, ledger, {
      decisionCommand: 'approve_renewal',
      actorId: okta.requester.accountId,
      actorName: okta.requester.displayName,
      rationale: 'Requester attempting self-approval on Okta renewal.'
    });

    expect(res.ok).toBe(false);
    expect(res.error).toContain('Separation of duties');
  });

  it('blocks approve_renewal when hard blockers exist (CRM-01)', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const ledger = buildSeedReceipts(contracts)[crm.contractId];
    const ev = evaluateRenewalContract(crm, ledger, verifyReceiptChain(ledger));

    const res = appendDecisionReceipt(crm, ev, ledger, {
      decisionCommand: 'approve_renewal',
      actorId: crm.financeApprover.accountId,
      actorName: crm.financeApprover.displayName,
      rationale: 'Attempting approval despite hard blockers.'
    });

    expect(res.ok).toBe(false);
    expect(res.error).toContain('hard blockers');
  });

  it('blocks approve_renewal when remaining spend-tier quorum is insufficient', () => {
    const contracts = cloneContracts();
    const figma = findContractByKeyOrId(contracts, 'RNW-2026-DES-04');
    // Remove existing approval so 0/2 are present
    figma.quorumSpec.approvals = [];
    const ev = evaluateRenewalContract(figma, [], verifyReceiptChain([]));

    const res = appendDecisionReceipt(figma, ev, [], {
      decisionCommand: 'approve_renewal',
      actorId: figma.financeApprover.accountId,
      actorName: figma.financeApprover.displayName,
      rationale: 'Single approver trying to satisfy 2-person quorum.'
    });

    expect(res.ok).toBe(false);
  });

  it('rejects short rationale (< 10 chars) and missing actorId', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const ev = evaluateRenewalContract(crm, [], verifyReceiptChain([]));

    const noActor = appendDecisionReceipt(crm, ev, [], {
      decisionCommand: 'trigger_opt_out',
      actorId: '',
      actorName: 'Claire Bennett',
      rationale: 'Valid length rationale text.'
    });
    expect(noActor.ok).toBe(false);

    const shortRat = appendDecisionReceipt(crm, ev, [], {
      decisionCommand: 'trigger_opt_out',
      actorId: 'usr-proc-claire',
      actorName: 'Claire Bennett',
      rationale: 'too short'
    });
    expect(shortRat.ok).toBe(false);
  });

  it('appends trigger_opt_out and links prevHash to prior receipt', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const seed = buildSeedReceipts(contracts)[crm.contractId];
    const ev = evaluateRenewalContract(crm, seed, verifyReceiptChain(seed));

    const res = appendDecisionReceipt(crm, ev, seed, {
      decisionCommand: 'trigger_opt_out',
      actorId: crm.procurementLead.accountId,
      actorName: crm.procurementLead.displayName,
      actorRole: crm.procurementLead.role,
      rationale: 'Sent formal non-renewal notice to preserve 24-month contract leverage.',
      recordedAtUtc: '2026-12-03T12:30:00Z'
    });

    expect(res.ok).toBe(true);
    expect(res.ledger).toHaveLength(2);
    expect(res.ledger[1].prevHash).toBe(seed[0].hash);
    expect(res.verification.valid).toBe(true);
  });

  it('refuses appending to an already-tampered ledger', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const tampered = tamperReceiptForDrill(buildSeedReceipts(contracts)[crm.contractId]);
    const ev = evaluateRenewalContract(crm, tampered, verifyReceiptChain(tampered));

    const res = appendDecisionReceipt(crm, ev, tampered, {
      decisionCommand: 'trigger_opt_out',
      actorId: crm.procurementLead.accountId,
      actorName: crm.procurementLead.displayName,
      rationale: 'Should fail because existing chain is broken.'
    });

    expect(res.ok).toBe(false);
    expect(res.error).toContain('integrity failure');
  });

  it('exports Markdown brief with USD figures and all 4 gates', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const ledger = buildSeedReceipts(contracts)[crm.contractId];
    const ev = evaluateRenewalContract(crm, ledger, verifyReceiptChain(ledger));
    const overlap = buildVendorOverlapGraph(crm, ev, 2);
    const md = exportRenewalBriefMarkdown(crm, ev, overlap, ledger);

    expect(md).toContain('RNW-2026-CRM-01');
    expect(md).toContain('$264,000/yr');
    expect(md).toContain('Notice-Window & Opt-Out Clock');
  });

  it('exports valid Jira Atlassian Document Format (ADF v1) payload', () => {
    const contracts = cloneContracts();
    const obs = findContractByKeyOrId(contracts, 'RNW-2026-OBS-02');
    const ev = evaluateRenewalContract(obs, [], verifyReceiptChain([]));
    const overlap = buildVendorOverlapGraph(obs, ev, 2);
    const adf = exportRenewalBriefAdf(obs, ev, overlap, []);

    expect(adf.version).toBe(1);
    expect(adf.type).toBe('doc');
    expect(adf.content[0].type).toBe('heading');
    expect(adf.content[2].type).toBe('bulletList');
    expect(adf.content[2].content).toHaveLength(4);
  });
});
