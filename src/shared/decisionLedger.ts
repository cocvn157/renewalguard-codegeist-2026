import type {
  DecisionReceiptEntry,
  LedgerVerificationResult,
  McpDecisionCommand,
  RenewalContractRecord,
  RenewalEvaluation,
  VendorOverlapAnalysis
} from './types';

// Pure FIPS 180-4 SHA-256 (works identically in Forge Node.js runtime and browser Custom UI)
const K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ]);
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K256[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

const GENESIS_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

function canonicalPayload(entry: Omit<DecisionReceiptEntry, 'hash'>): string {
  return JSON.stringify({
    seq: entry.seq,
    contractId: entry.contractId,
    jiraIssueKey: entry.jiraIssueKey,
    vendorName: entry.vendorName,
    decisionCommand: entry.decisionCommand,
    verdict: entry.verdict,
    readinessScore: entry.readinessScore,
    annualSpendUsd: entry.annualSpendUsd,
    recoverableWasteUsd: entry.recoverableWasteUsd,
    actorId: entry.actorId,
    actorName: entry.actorName,
    actorRole: entry.actorRole,
    rationale: entry.rationale,
    recordedAtUtc: entry.recordedAtUtc,
    prevHash: entry.prevHash
  });
}

export function buildSeedReceipts(
  contracts: RenewalContractRecord[]
): Record<string, DecisionReceiptEntry[]> {
  const receipts: Record<string, DecisionReceiptEntry[]> = {};
  for (const contract of contracts) {
    if (contract.contractId === 'RNW-2026-SEC-03') {
      const base: Omit<DecisionReceiptEntry, 'hash'> = {
        seq: 1,
        contractId: contract.contractId,
        jiraIssueKey: contract.jiraIssueKey,
        vendorName: contract.vendorName,
        decisionCommand: 'approve_renewal',
        verdict: 'READY_TO_RENEW',
        readinessScore: 100,
        annualSpendUsd: contract.annualSpendUsd,
        recoverableWasteUsd: 4200,
        actorId: contract.financeApprover.accountId,
        actorName: contract.financeApprover.displayName,
        actorRole: contract.financeApprover.role,
        rationale:
          '95.0% active Okta seat utilization, SOC2 valid 240d, zero duplicate SSO tools, and 2/2 Finance/Procurement quorum verified.',
        recordedAtUtc: '2026-12-02T08:20:00Z',
        prevHash: GENESIS_HASH
      };
      receipts[contract.contractId] = [{ ...base, hash: sha256Hex(canonicalPayload(base)) }];
    } else if (contract.contractId === 'RNW-2026-CRM-01') {
      const base: Omit<DecisionReceiptEntry, 'hash'> = {
        seq: 1,
        contractId: contract.contractId,
        jiraIssueKey: contract.jiraIssueKey,
        vendorName: contract.vendorName,
        decisionCommand: 'reclaim_idle_seats',
        verdict: 'BLOCKED_HOLD_OPTOUT',
        readinessScore: 13,
        annualSpendUsd: contract.annualSpendUsd,
        recoverableWasteUsd: 175800,
        actorId: contract.procurementLead.accountId,
        actorName: contract.procurementLead.displayName,
        actorRole: contract.procurementLead.role,
        rationale:
          'Flagged 182 idle Salesforce seats ($109,200/yr) and $66,600/yr HubSpot/Outreach overlap; escalated opt-out hold pending legal SOC2 refresh.',
        recordedAtUtc: '2026-12-03T09:10:00Z',
        prevHash: GENESIS_HASH
      };
      receipts[contract.contractId] = [{ ...base, hash: sha256Hex(canonicalPayload(base)) }];
    } else {
      receipts[contract.contractId] = [];
    }
  }
  return receipts;
}

export function verifyReceiptChain(ledger: DecisionReceiptEntry[]): LedgerVerificationResult {
  if (ledger.length === 0) {
    return {
      valid: true,
      entryCount: 0,
      brokenAtSeq: null,
      reason: 'No renewal decision receipts recorded yet.',
      latestHash: GENESIS_HASH
    };
  }

  let expectedPrev = GENESIS_HASH;
  for (let i = 0; i < ledger.length; i++) {
    const entry = ledger[i];
    if (entry.seq !== i + 1) {
      return {
        valid: false,
        entryCount: ledger.length,
        brokenAtSeq: entry.seq,
        reason: `Sequence gap detected at seq ${entry.seq} (expected ${i + 1}).`,
        latestHash: entry.hash
      };
    }
    if (entry.prevHash !== expectedPrev) {
      return {
        valid: false,
        entryCount: ledger.length,
        brokenAtSeq: entry.seq,
        reason: `prevHash mismatch at seq ${entry.seq}.`,
        latestHash: entry.hash
      };
    }
    const recomputed = sha256Hex(
      canonicalPayload({
        seq: entry.seq,
        contractId: entry.contractId,
        jiraIssueKey: entry.jiraIssueKey,
        vendorName: entry.vendorName,
        decisionCommand: entry.decisionCommand,
        verdict: entry.verdict,
        readinessScore: entry.readinessScore,
        annualSpendUsd: entry.annualSpendUsd,
        recoverableWasteUsd: entry.recoverableWasteUsd,
        actorId: entry.actorId,
        actorName: entry.actorName,
        actorRole: entry.actorRole,
        rationale: entry.rationale,
        recordedAtUtc: entry.recordedAtUtc,
        prevHash: entry.prevHash
      })
    );
    if (recomputed !== entry.hash) {
      return {
        valid: false,
        entryCount: ledger.length,
        brokenAtSeq: entry.seq,
        reason: `SHA-256 digest tampered at seq ${entry.seq}.`,
        latestHash: entry.hash
      };
    }
    expectedPrev = entry.hash;
  }

  return {
    valid: true,
    entryCount: ledger.length,
    brokenAtSeq: null,
    reason: `All ${ledger.length} receipt(s) verified against FIPS 180-4 SHA-256 chain.`,
    latestHash: ledger[ledger.length - 1].hash
  };
}

export function appendDecisionReceipt(
  contract: RenewalContractRecord,
  evaluation: RenewalEvaluation,
  existingLedger: DecisionReceiptEntry[],
  input: {
    decisionCommand: McpDecisionCommand;
    actorId: string;
    actorName: string;
    actorRole?: string;
    rationale: string;
    recordedAtUtc?: string;
  }
): {
  ok: boolean;
  error?: string;
  ledger: DecisionReceiptEntry[];
  verification: LedgerVerificationResult;
} {
  const cleanRationale = input.rationale.trim();
  const cleanActorId = input.actorId.trim();
  const cleanActorName = input.actorName.trim();

  if (!cleanActorId || !cleanActorName) {
    return {
      ok: false,
      error: 'actorId and actorName are required to seal a decision receipt.',
      ledger: existingLedger,
      verification: verifyReceiptChain(existingLedger)
    };
  }
  if (cleanRationale.length < 10) {
    return {
      ok: false,
      error: 'Decision rationale must be at least 10 characters.',
      ledger: existingLedger,
      verification: verifyReceiptChain(existingLedger)
    };
  }

  // Enforce separation of duties & quorum on approve_renewal
  if (input.decisionCommand === 'approve_renewal') {
    if (cleanActorId === contract.requester.accountId) {
      return {
        ok: false,
        error: `Separation of duties: contract requester ${contract.requester.displayName} cannot execute approve_renewal.`,
        ledger: existingLedger,
        verification: verifyReceiptChain(existingLedger)
      };
    }
    if (evaluation.verdict === 'BLOCKED_HOLD_OPTOUT') {
      return {
        ok: false,
        error: `Cannot execute approve_renewal while ${contract.contractId} has hard blockers (${evaluation.hardBlockers[0] ?? 'gate failure'}).`,
        ledger: existingLedger,
        verification: verifyReceiptChain(existingLedger)
      };
    }
    if (evaluation.independentApproverCount < evaluation.requiredQuorum) {
      // Allow this approval only if it satisfies the remaining 1 quorum slot and no non-quorum blockers exist
      const alreadySigned = contract.quorumSpec.approvals.some((a) => a.accountId === cleanActorId);
      const projectedCount = alreadySigned
        ? evaluation.independentApproverCount
        : evaluation.independentApproverCount + 1;
      if (projectedCount < evaluation.requiredQuorum) {
        return {
          ok: false,
          error: `Spend-tier quorum requires ${evaluation.requiredQuorum} independent approvers (${projectedCount}/${evaluation.requiredQuorum} after this action).`,
          ledger: existingLedger,
          verification: verifyReceiptChain(existingLedger)
        };
      }
    }
  }

  const prevVerification = verifyReceiptChain(existingLedger);
  if (!prevVerification.valid) {
    return {
      ok: false,
      error: `Existing ledger integrity failure: ${prevVerification.reason}`,
      ledger: existingLedger,
      verification: prevVerification
    };
  }

  const prevHash =
    existingLedger.length > 0 ? existingLedger[existingLedger.length - 1].hash : GENESIS_HASH;

  const unsignedEntry: Omit<DecisionReceiptEntry, 'hash'> = {
    seq: existingLedger.length + 1,
    contractId: contract.contractId,
    jiraIssueKey: contract.jiraIssueKey,
    vendorName: contract.vendorName,
    decisionCommand: input.decisionCommand,
    verdict: evaluation.verdict,
    readinessScore: evaluation.readinessScore,
    annualSpendUsd: contract.annualSpendUsd,
    recoverableWasteUsd: evaluation.totalRecoverableWasteUsd,
    actorId: cleanActorId,
    actorName: cleanActorName,
    actorRole: input.actorRole?.trim() || 'Procurement Lead',
    rationale: cleanRationale,
    recordedAtUtc: input.recordedAtUtc ?? new Date().toISOString(),
    prevHash
  };

  const nextEntry: DecisionReceiptEntry = {
    ...unsignedEntry,
    hash: sha256Hex(canonicalPayload(unsignedEntry))
  };

  const updatedLedger = [...existingLedger, nextEntry];
  return {
    ok: true,
    ledger: updatedLedger,
    verification: verifyReceiptChain(updatedLedger)
  };
}

export function tamperReceiptForDrill(ledger: DecisionReceiptEntry[]): DecisionReceiptEntry[] {
  if (ledger.length === 0) return ledger;
  const copy = ledger.map((e) => ({ ...e }));
  copy[0].rationale = `${copy[0].rationale} [TAMPERED_AUDIT_CHECK]`;
  return copy;
}

export function exportRenewalBriefMarkdown(
  contract: RenewalContractRecord,
  evaluation: RenewalEvaluation,
  overlap: VendorOverlapAnalysis,
  ledger: DecisionReceiptEntry[]
): string {
  const gateLines = evaluation.gates
    .map((g) => `- **${g.title}** [${g.status} ${g.score}/${g.weight}]: ${g.summary}`)
    .join('\n');
  const receiptLine =
    ledger.length > 0
      ? `Latest Receipt #${ledger[ledger.length - 1].seq} (${ledger[ledger.length - 1].decisionCommand}) · SHA-256 \`${ledger[ledger.length - 1].hash.slice(0, 16)}...\``
      : 'No SHA-256 decision receipt recorded yet.';

  return [
    `# RenewalGuard Forge Brief — ${contract.contractId} (${contract.jiraIssueKey})`,
    '',
    `- **Vendor:** ${contract.vendorName} (\`${contract.vendorGraphNodeId}\`)`,
    `- **Annual Spend:** $${contract.annualSpendUsd.toLocaleString('en-US')}/yr · **Recoverable Waste:** $${evaluation.totalRecoverableWasteUsd.toLocaleString('en-US')}/yr`,
    `- **Verdict:** \`${evaluation.verdict}\` · Readiness \`${evaluation.readinessScore}/100\` · Recommended MCP Command \`${evaluation.recommendedCommand}\``,
    `- **Opt-Out Deadline:** ${contract.noticeSpec.noticeDeadlineUtc.slice(0, 10)} (${evaluation.daysUntilOptOutDeadline}d delta, ${contract.noticeSpec.noticeWindowDays}d notice)`,
    `- **Affected Teamwork Graph Departments (${overlap.affectedDepartments.length}):** ${overlap.affectedDepartments.join(', ')}`,
    '',
    '## Hard Business Gates',
    gateLines,
    '',
    '## SHA-256 Governance Ledger',
    receiptLine
  ].join('\n');
}

export function exportRenewalBriefAdf(
  contract: RenewalContractRecord,
  evaluation: RenewalEvaluation,
  overlap: VendorOverlapAnalysis,
  ledger: DecisionReceiptEntry[]
) {
  const gateItems = evaluation.gates.map((g) => ({
    type: 'listItem',
    content: [
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: `${g.title} [${g.status} ${g.score}/${g.weight}]: `, marks: [{ type: 'strong' }] },
          { type: 'text', text: g.summary }
        ]
      }
    ]
  }));

  const latest = ledger[ledger.length - 1];
  return {
    version: 1,
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 3 },
        content: [
          {
            type: 'text',
            text: `RenewalGuard Forge — ${contract.vendorName} (${contract.contractId} / ${contract.jiraIssueKey})`
          }
        ]
      },
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: `Verdict: ${evaluation.verdict} | Readiness: ${evaluation.readinessScore}/100 | Annual Spend: $${contract.annualSpendUsd.toLocaleString('en-US')} | Recoverable Waste: $${evaluation.totalRecoverableWasteUsd.toLocaleString('en-US')}/yr | Recommended: ${evaluation.recommendedCommand}`
          }
        ]
      },
      {
        type: 'bulletList',
        content: gateItems
      },
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: `Departments (${overlap.affectedDepartments.join(', ')}) | Quorum ${evaluation.independentApproverCount}/${evaluation.requiredQuorum} | ${latest ? `Receipt #${latest.seq} SHA-256 ${latest.hash.slice(0, 16)}...` : 'No receipt yet'}`
          }
        ]
      }
    ]
  };
}
