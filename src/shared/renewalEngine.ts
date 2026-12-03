import type {
  GateCheckResult,
  LedgerVerificationResult,
  McpDecisionCommand,
  RenewalContractRecord,
  RenewalEvaluation,
  RenewalVerdict,
  DecisionReceiptEntry,
  WhatIfReclaimInput,
  WhatIfReclaimResult
} from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function computeDaysBetweenUtc(fromIso: string, toIso: string): number {
  const fromMs = Date.parse(fromIso);
  const toMs = Date.parse(toIso);
  if (Number.isNaN(fromMs) || Number.isNaN(toMs)) return 0;
  return Math.floor((toMs - fromMs) / (1000 * 60 * 60 * 24));
}

export function evaluateRenewalContract(
  contract: RenewalContractRecord,
  ledger: DecisionReceiptEntry[],
  verification: LedgerVerificationResult
): RenewalEvaluation {
  const hardBlockers: string[] = [];

  // Gate 1: Notice-Window & Auto-Renewal Opt-Out Clock (25 pts)
  const daysUntilOptOutDeadline = computeDaysBetweenUtc(
    contract.noticeSpec.evaluatedAtUtc,
    contract.noticeSpec.noticeDeadlineUtc
  );
  const optOutTriggeredInLedger = ledger.some((e) => e.decisionCommand === 'trigger_opt_out');
  const effectiveOptOutSent = contract.noticeSpec.optOutNoticeSent || optOutTriggeredInLedger;
  const autoRenewLocked = daysUntilOptOutDeadline <= 0 && !effectiveOptOutSent;

  let gate1Score = 25;
  let gate1Status: 'PASS' | 'WARN' | 'FAIL' = 'PASS';
  const gate1Findings: string[] = [
    `Notice window: ${contract.noticeSpec.noticeWindowDays} days before ${contract.noticeSpec.renewalDateUtc.slice(0, 10)} (deadline ${contract.noticeSpec.noticeDeadlineUtc.slice(0, 10)}).`,
    `Auto-renewal term risk: ${contract.noticeSpec.autoRenewTermMonths} months ($${((contract.annualSpendUsd * contract.noticeSpec.autoRenewTermMonths) / 12).toLocaleString('en-US')} commitment).`
  ];

  if (autoRenewLocked) {
    gate1Score = 0;
    gate1Status = 'FAIL';
    gate1Findings.push(
      `Opt-out deadline passed ${Math.abs(daysUntilOptOutDeadline)} day(s) ago with no written cancellation notice; auto-renewal lock triggered.`
    );
    hardBlockers.push(
      `Notice window missed (${Math.abs(daysUntilOptOutDeadline)}d past ${contract.noticeSpec.noticeWindowDays}-day opt-out deadline)`
    );
  } else if (effectiveOptOutSent) {
    gate1Score = 25;
    gate1Status = 'PASS';
    gate1Findings.push('Protective non-renewal / opt-out notice recorded; auto-renewal rollover disarmed.');
  } else if (daysUntilOptOutDeadline <= 14) {
    gate1Score = 13;
    gate1Status = 'WARN';
    gate1Findings.push(
      `Urgent: ${daysUntilOptOutDeadline} day(s) remaining before ${contract.noticeSpec.noticeWindowDays}-day opt-out lock.`
    );
  } else {
    gate1Findings.push(`${daysUntilOptOutDeadline} day(s) remaining before cancellation opt-out deadline.`);
  }

  const gate1: GateCheckResult = {
    id: 'NOTICE_OPTOUT_CLOCK',
    title: 'Notice-Window & Opt-Out Clock',
    weight: 25,
    score: gate1Score,
    status: gate1Status,
    summary: autoRenewLocked
      ? `Locked (${Math.abs(daysUntilOptOutDeadline)}d overdue) — ${contract.noticeSpec.autoRenewTermMonths}mo rollover risk`
      : effectiveOptOutSent
        ? `Opt-out notice filed — ${contract.noticeSpec.noticeWindowDays}d window protected`
        : `${daysUntilOptOutDeadline}d until ${contract.noticeSpec.noticeWindowDays}d opt-out deadline`,
    findings: gate1Findings,
    remediation: autoRenewLocked || gate1Status === 'WARN'
      ? 'Dispatch trigger_opt_out immediately to preserve renegotiation leverage before rollover lock.'
      : 'Notice deadline is protected; track renewal milestone in Jira.'
  };

  // Gate 2: License Utilization & Shadow-IT Seat Waste Audit (25 pts)
  const reclaimLedgerCount = ledger.filter((e) => e.decisionCommand === 'reclaim_idle_seats').length;
  const effectivePaidSeats = contract.licenseSpec.paidSeats;
  const activeSeats = clamp(contract.licenseSpec.activeSeats30d, 0, effectivePaidSeats);
  const idleSeats = Math.max(0, effectivePaidSeats - activeSeats);
  const utilizationPct =
    effectivePaidSeats > 0 ? Math.round((activeSeats / effectivePaidSeats) * 1000) / 10 : 100;
  const seatWasteUsd = idleSeats * contract.licenseSpec.annualCostPerSeatUsd;

  const activeOverlaps = contract.overlappingVendors.filter((v) => !v.consolidated);
  const overlapWasteUsd = activeOverlaps.reduce((sum, v) => sum + v.annualSpendUsd, 0);
  const totalRecoverableWasteUsd = seatWasteUsd + overlapWasteUsd;

  let gate2Score = 25;
  let gate2Status: 'PASS' | 'WARN' | 'FAIL' = 'PASS';
  const gate2Findings: string[] = [
    `Active utilization: ${activeSeats}/${effectivePaidSeats} paid seats (${utilizationPct}%), ${idleSeats} idle seats ($${seatWasteUsd.toLocaleString('en-US')}/yr waste).`,
    `SSO provisioned seats: ${contract.licenseSpec.ssoProvisionedSeats}.`
  ];

  if (activeOverlaps.length > 0) {
    for (const ov of activeOverlaps) {
      gate2Findings.push(
        `Teamwork Graph overlap: ${ov.vendorName} (${ov.department}, $${ov.annualSpendUsd.toLocaleString('en-US')}/yr, ${ov.activeUsers} users) — ${ov.overlapReason}.`
      );
    }
  } else {
    gate2Findings.push('No unconsolidated duplicate SaaS vendors found in Teamwork Graph.');
  }

  if (utilizationPct < 65 || overlapWasteUsd >= 25000) {
    gate2Score = utilizationPct < 60 && overlapWasteUsd >= 25000 ? 4 : 8;
    gate2Status = 'FAIL';
    hardBlockers.push(
      `High license/overlap waste ($${totalRecoverableWasteUsd.toLocaleString('en-US')}/yr recoverable; ${utilizationPct}% seat utilization)`
    );
  } else if (utilizationPct < 85 || overlapWasteUsd > 0) {
    gate2Score = reclaimLedgerCount > 0 ? 19 : 16;
    gate2Status = 'WARN';
  }

  const gate2: GateCheckResult = {
    id: 'LICENSE_WASTE_OVERLAP',
    title: 'License Utilization & Shadow-IT Waste',
    weight: 25,
    score: gate2Score,
    status: gate2Status,
    summary: `${utilizationPct}% utilized · $${totalRecoverableWasteUsd.toLocaleString('en-US')}/yr recoverable waste (${activeOverlaps.length} overlap${activeOverlaps.length === 1 ? '' : 's'})`,
    findings: gate2Findings,
    remediation:
      gate2Status === 'PASS'
        ? 'Seat utilization and vendor consolidation meet corporate spend targets.'
        : `Reclaim ${idleSeats} idle seats ($${seatWasteUsd.toLocaleString('en-US')}) and consolidate ${activeOverlaps.length} overlapping department subscription(s).`
  };

  // Gate 3: Legal Redline & Security Attestation SLA (25 pts)
  let gate3Score = 25;
  let gate3Status: 'PASS' | 'WARN' | 'FAIL' = 'PASS';
  const gate3Findings: string[] = [
    `DPA ${contract.legalSpec.dpaReference}: ${contract.legalSpec.dpaSigned ? 'Signed' : 'Missing'} · Subprocessor lock: ${contract.legalSpec.subprocessorLockVerified ? 'Verified' : 'Unverified'}.`,
    `SOC2 Type II validity: ${contract.legalSpec.soc2DaysRemaining} day(s) remaining (expires ${contract.legalSpec.soc2Type2ValidUntilUtc.slice(0, 10)}).`,
    `Liability cap multiple: ${contract.legalSpec.liabilityCapMultiple}x vs ${contract.legalSpec.requiredLiabilityCapMultiple}x policy (${contract.legalSpec.liabilityCapVariancePct}% variance).`
  ];

  if (
    !contract.legalSpec.dpaSigned ||
    contract.legalSpec.soc2DaysRemaining <= 0 ||
    contract.legalSpec.liabilityCapVariancePct > 20
  ) {
    gate3Score = !contract.legalSpec.dpaSigned || contract.legalSpec.soc2DaysRemaining <= 0 ? 4 : 9;
    gate3Status = 'FAIL';
    if (contract.legalSpec.soc2DaysRemaining <= 0) {
      hardBlockers.push(
        `SOC2 Type II attestation expired ${Math.abs(contract.legalSpec.soc2DaysRemaining)} day(s) ago`
      );
    }
    if (!contract.legalSpec.dpaSigned) {
      hardBlockers.push('Signed DPA addendum missing');
    }
    if (contract.legalSpec.liabilityCapVariancePct > 20) {
      hardBlockers.push(
        `Liability cap variance ${contract.legalSpec.liabilityCapVariancePct}% exceeds 20% legal SLA limit`
      );
    }
  } else if (
    contract.legalSpec.soc2DaysRemaining <= 30 ||
    contract.legalSpec.liabilityCapVariancePct > 10 ||
    !contract.legalSpec.subprocessorLockVerified
  ) {
    gate3Score = 16;
    gate3Status = 'WARN';
  }

  const gate3: GateCheckResult = {
    id: 'LEGAL_SECURITY_SLA',
    title: 'Legal Redline & Security SLA',
    weight: 25,
    score: gate3Score,
    status: gate3Status,
    summary:
      contract.legalSpec.soc2DaysRemaining <= 0
        ? `SOC2 expired (${Math.abs(contract.legalSpec.soc2DaysRemaining)}d ago) · ${contract.legalSpec.liabilityCapVariancePct}% cap variance`
        : `SOC2 ${contract.legalSpec.soc2DaysRemaining}d valid · ${contract.legalSpec.liabilityCapVariancePct}% cap variance`,
    findings: gate3Findings,
    remediation:
      gate3Status === 'PASS'
        ? 'DPA, SOC2 Type II attestation, and liability cap comply with InfoSec & Legal policy.'
        : 'Obtain refreshed SOC2 Type II bridge letter and cap liability-cap variance <= 10% before signature.'
  };

  // Gate 4: CFO/Procurement Quorum Sign-Off & SHA-256 Audit Ledger (25 pts)
  const requiredQuorum: 2 | 3 = contract.annualSpendUsd >= 100000 ? 3 : 2;
  const seenApprovers = new Set<string>();
  const independentApprovers = contract.quorumSpec.approvals.filter((a) => {
    if (a.accountId === contract.requester.accountId) return false;
    if (seenApprovers.has(a.accountId)) return false;
    seenApprovers.add(a.accountId);
    return true;
  });

  // Also count unique non-requester approve_renewal / reclaim_idle_seats ledger actors if valid
  for (const entry of ledger) {
    if (
      entry.decisionCommand === 'approve_renewal' &&
      entry.actorId !== contract.requester.accountId &&
      !seenApprovers.has(entry.actorId)
    ) {
      seenApprovers.add(entry.actorId);
      independentApprovers.push({
        accountId: entry.actorId,
        displayName: entry.actorName,
        role: entry.actorRole,
        graphNodeId: `tg:user:${entry.actorId}`,
        approvedAtUtc: entry.recordedAtUtc
      });
    }
  }

  const independentApproverCount = independentApprovers.length;
  const requesterOnlyApproval =
    contract.quorumSpec.approvals.some((a) => a.accountId === contract.requester.accountId) &&
    independentApproverCount === 0;

  let gate4Score = 25;
  let gate4Status: 'PASS' | 'WARN' | 'FAIL' = 'PASS';
  const gate4Findings: string[] = [
    `Spend tier: ${contract.quorumSpec.spendTierLabel} ($${contract.annualSpendUsd.toLocaleString('en-US')}/yr) requires ${requiredQuorum} independent approver(s).`,
    `Independent approvals recorded: ${independentApproverCount}/${requiredQuorum} (requester ${contract.requester.displayName} excluded from self-approval).`,
    `SHA-256 ledger status: ${verification.valid ? 'VERIFIED' : 'TAMPERED'} (${verification.entryCount} receipt(s)).`
  ];

  if (!verification.valid) {
    gate4Score = 0;
    gate4Status = 'FAIL';
    hardBlockers.push(`SHA-256 audit ledger integrity failure: ${verification.reason}`);
  } else if (independentApproverCount === 0) {
    gate4Score = 5;
    gate4Status = 'FAIL';
    hardBlockers.push(
      `0/${requiredQuorum} independent quorum sign-offs (requester solo approval blocked)`
    );
  } else if (independentApproverCount < requiredQuorum) {
    gate4Score = 15;
    gate4Status = 'WARN';
  }

  const gate4: GateCheckResult = {
    id: 'QUORUM_AUDIT_LEDGER',
    title: 'CFO/Procurement Quorum & Ledger',
    weight: 25,
    score: gate4Score,
    status: gate4Status,
    summary: !verification.valid
      ? `Ledger integrity alert at seq #${verification.brokenAtSeq ?? '?'}`
      : `${independentApproverCount}/${requiredQuorum} independent quorum · ${verification.entryCount} SHA-256 receipt(s)`,
    findings: gate4Findings,
    remediation: !verification.valid
      ? 'Restore untampered SHA-256 ledger before executing any procurement command.'
      : independentApproverCount < requiredQuorum
        ? `Collect ${requiredQuorum - independentApproverCount} additional independent Finance/Legal/Procurement sign-off(s).`
        : 'Spend-tier quorum and SHA-256 audit chain verified.'
  };

  const gates = [gate1, gate2, gate3, gate4];
  const readinessScore = clamp(
    gates.reduce((sum, g) => sum + g.score, 0),
    0,
    100
  );

  let verdict: RenewalVerdict = 'READY_TO_RENEW';
  let recommendedCommand: McpDecisionCommand = 'approve_renewal';

  if (hardBlockers.length > 0 || readinessScore < 55) {
    verdict = 'BLOCKED_HOLD_OPTOUT';
    recommendedCommand = 'trigger_opt_out';
  } else if (
    readinessScore < 85 ||
    gates.some((g) => g.status !== 'PASS')
  ) {
    verdict = 'REVIEW_RECLAIM_SEATS';
    recommendedCommand =
      gate2Status !== 'PASS' ? 'reclaim_idle_seats' : 'trigger_opt_out';
  }

  return {
    contractId: contract.contractId,
    jiraIssueKey: contract.jiraIssueKey,
    readinessScore,
    verdict,
    recommendedCommand,
    daysUntilOptOutDeadline,
    autoRenewLocked,
    utilizationPct,
    idleSeats,
    seatWasteUsd,
    overlapWasteUsd,
    totalRecoverableWasteUsd,
    requiredQuorum,
    independentApproverCount,
    requesterSoloApprovalBlocked: requesterOnlyApproval || true,
    hardBlockers,
    gates
  };
}

export function simulateSeatReclaim(
  contract: RenewalContractRecord,
  simulation: WhatIfReclaimInput,
  ledger: DecisionReceiptEntry[],
  verification: LedgerVerificationResult
): WhatIfReclaimResult {
  const before = evaluateRenewalContract(contract, ledger, verification);
  const simulated: RenewalContractRecord = JSON.parse(
    JSON.stringify(contract)
  ) as RenewalContractRecord;
  const appliedActions: string[] = [];

  if (typeof simulation.reclaimIdleSeats === 'number' && simulation.reclaimIdleSeats > 0) {
    const maxReclaimable = Math.max(
      0,
      simulated.licenseSpec.paidSeats - simulated.licenseSpec.activeSeats30d
    );
    const actualReclaim = Math.min(Math.floor(simulation.reclaimIdleSeats), maxReclaimable);
    if (actualReclaim > 0) {
      simulated.licenseSpec.paidSeats -= actualReclaim;
      simulated.annualSpendUsd = Math.max(
        0,
        simulated.annualSpendUsd - actualReclaim * simulated.licenseSpec.annualCostPerSeatUsd
      );
      appliedActions.push(
        `Reclaimed ${actualReclaim} idle seat(s) ($${(actualReclaim * simulated.licenseSpec.annualCostPerSeatUsd).toLocaleString('en-US')}/yr saved)`
      );
    }
  }

  if (simulation.consolidateOverlapVendor) {
    let consolidatedCount = 0;
    let savedUsd = 0;
    simulated.overlappingVendors = simulated.overlappingVendors.map((v) => {
      if (!v.consolidated) {
        consolidatedCount += 1;
        savedUsd += v.annualSpendUsd;
        return { ...v, consolidated: true };
      }
      return v;
    });
    if (consolidatedCount > 0) {
      appliedActions.push(
        `Consolidated ${consolidatedCount} overlapping vendor(s) ($${savedUsd.toLocaleString('en-US')}/yr duplicate spend eliminated)`
      );
    }
  }

  if (simulation.submitOptOutNotice) {
    simulated.noticeSpec.optOutNoticeSent = true;
    simulated.noticeSpec.optOutNoticeRef = 'OPTOUT-SIM-2026-12';
    appliedActions.push('Filed written auto-renewal opt-out notice to disarm rollover lock');
  }

  if (typeof simulation.updateSoc2ExpiryDays === 'number' && simulation.updateSoc2ExpiryDays > 0) {
    simulated.legalSpec.soc2DaysRemaining = Math.floor(simulation.updateSoc2ExpiryDays);
    simulated.legalSpec.subprocessorLockVerified = true;
    appliedActions.push(
      `Refreshed SOC2 Type II attestation (${simulated.legalSpec.soc2DaysRemaining}d valid)`
    );
  }

  if (typeof simulation.capLiabilityVariancePct === 'number' && simulation.capLiabilityVariancePct >= 0) {
    simulated.legalSpec.liabilityCapVariancePct = simulation.capLiabilityVariancePct;
    appliedActions.push(
      `Negotiated liability cap variance down to ${simulation.capLiabilityVariancePct}%`
    );
  }

  if (simulation.addIndependentQuorumSignoff) {
    const candidates = [
      simulated.procurementLead,
      simulated.legalCounsel,
      simulated.financeApprover
    ];
    const existingIds = new Set(simulated.quorumSpec.approvals.map((a) => a.accountId));
    const nextApprover = candidates.find(
      (c) => c.accountId !== simulated.requester.accountId && !existingIds.has(c.accountId)
    );
    if (nextApprover) {
      simulated.quorumSpec.approvals.push({
        accountId: nextApprover.accountId,
        displayName: nextApprover.displayName,
        role: nextApprover.role,
        graphNodeId: nextApprover.graphNodeId,
        approvedAtUtc: '2026-12-03T12:15:00Z'
      });
      appliedActions.push(`Added independent quorum sign-off (${nextApprover.displayName})`);
    }
  }

  const after = evaluateRenewalContract(simulated, ledger, verification);
  const wasteSavedUsd = Math.max(
    0,
    before.totalRecoverableWasteUsd - after.totalRecoverableWasteUsd
  );

  const recommendations: string[] = [];
  if (after.verdict === 'READY_TO_RENEW') {
    recommendations.push(
      `All 4 gates pass (${after.readinessScore}/100). Safe to execute approve_renewal with CFO/Procurement quorum.`
    );
  } else {
    for (const gate of after.gates) {
      if (gate.status !== 'PASS') {
        recommendations.push(`${gate.title}: ${gate.remediation}`);
      }
    }
  }

  return {
    contractId: contract.contractId,
    appliedActions,
    before,
    after,
    scoreDelta: after.readinessScore - before.readinessScore,
    wasteSavedUsd,
    recommendations
  };
}
