import { appendDecisionReceipt, verifyReceiptChain } from './decisionLedger';
import { findContractByKeyOrId } from './fixtures';
import { buildVendorOverlapGraph } from './overlapGraph';
import { evaluateRenewalContract, simulateSeatReclaim } from './renewalEngine';
import type {
  DecisionReceiptEntry,
  McpDecisionCommand,
  McpToolExecutionResult,
  McpToolName,
  RenewalContractRecord
} from './types';

const VALID_DECISIONS: McpDecisionCommand[] = [
  'approve_renewal',
  'trigger_opt_out',
  'reclaim_idle_seats'
];

export function dispatchMcpTool(
  tool: McpToolName,
  args: Record<string, unknown>,
  context: {
    contracts: RenewalContractRecord[];
    receipts: Record<string, DecisionReceiptEntry[]>;
    nowIso?: string;
  }
): McpToolExecutionResult {
  const { contracts, receipts, nowIso } = context;

  if (tool === 'evaluate-renewal-gate') {
    const key =
      typeof args.contractOrIssueKey === 'string' ? args.contractOrIssueKey : 'RNW-2026-CRM-01';
    const contract = findContractByKeyOrId(contracts, key);
    const ledger = receipts[contract.contractId] ?? [];
    const verification = verifyReceiptChain(ledger);
    const evaluation = evaluateRenewalContract(contract, ledger, verification);
    const overlap = buildVendorOverlapGraph(contract, evaluation, 2);

    return {
      ok: true,
      tool,
      summary: `${contract.contractId} (${contract.vendorName}) scored ${evaluation.readinessScore}/100 — ${evaluation.verdict}. Recoverable waste: $${evaluation.totalRecoverableWasteUsd.toLocaleString('en-US')}/yr, recommended MCP command: ${evaluation.recommendedCommand}.`,
      reasoningTrace: [
        `1. Resolved contract ${contract.contractId} (${contract.jiraIssueKey}) on ${contract.vendorGraphNodeId}.`,
        `2. Checked Notice-Window Opt-Out Clock (${contract.noticeSpec.noticeWindowDays}d notice, ${evaluation.daysUntilOptOutDeadline}d to deadline, locked=${evaluation.autoRenewLocked}).`,
        `3. Audited ${contract.licenseSpec.activeSeats30d}/${contract.licenseSpec.paidSeats} seats (${evaluation.utilizationPct}% util, $${evaluation.seatWasteUsd.toLocaleString('en-US')} idle) + $${evaluation.overlapWasteUsd.toLocaleString('en-US')} Teamwork Graph overlap.`,
        `4. Verified Legal/Security SLA (SOC2 ${contract.legalSpec.soc2DaysRemaining}d, ${contract.legalSpec.liabilityCapVariancePct}% liability cap variance) and ${evaluation.independentApproverCount}/${evaluation.requiredQuorum} quorum.`,
        `5. Verified SHA-256 decision ledger (${verification.entryCount} entries, valid=${verification.valid}) and recommended ${evaluation.recommendedCommand}.`
      ],
      citations: {
        jiraKeys: [contract.jiraIssueKey],
        confluenceIds: [contract.confluenceContractPageId, contract.confluenceDpaPageId],
        teamworkGraphNodes: [
          contract.vendorGraphNodeId,
          contract.teamGraphNodeId,
          ...contract.overlappingVendors.map((v) => v.graphNodeId)
        ]
      },
      data: {
        contract,
        evaluation,
        overlap,
        verification
      }
    };
  }

  if (tool === 'simulate-seat-reclaim') {
    const key =
      typeof args.contractOrIssueKey === 'string' ? args.contractOrIssueKey : 'RNW-2026-CRM-01';
    const contract = findContractByKeyOrId(contracts, key);
    const ledger = receipts[contract.contractId] ?? [];
    const verification = verifyReceiptChain(ledger);

    const sim = simulateSeatReclaim(
      contract,
      {
        reclaimIdleSeats:
          typeof args.reclaimIdleSeats === 'number' ? args.reclaimIdleSeats : undefined,
        consolidateOverlapVendor: Boolean(args.consolidateOverlapVendor),
        submitOptOutNotice: Boolean(args.submitOptOutNotice),
        updateSoc2ExpiryDays:
          typeof args.updateSoc2ExpiryDays === 'number' ? args.updateSoc2ExpiryDays : undefined,
        capLiabilityVariancePct:
          typeof args.capLiabilityVariancePct === 'number'
            ? args.capLiabilityVariancePct
            : undefined,
        addIndependentQuorumSignoff: Boolean(args.addIndependentQuorumSignoff)
      },
      ledger,
      verification
    );

    return {
      ok: true,
      tool,
      summary: `What-If simulation for ${contract.contractId}: readiness ${sim.before.readinessScore} -> ${sim.after.readinessScore}/100 (${sim.before.verdict} -> ${sim.after.verdict}), waste reduced by $${sim.wasteSavedUsd.toLocaleString('en-US')}/yr.`,
      reasoningTrace: [
        `1. Snapshotted baseline gates for ${contract.contractId} (${sim.before.readinessScore}/100, $${sim.before.totalRecoverableWasteUsd.toLocaleString('en-US')}/yr waste).`,
        `2. Applied ${sim.appliedActions.length} isolated What-If override(s): ${sim.appliedActions.join('; ') || 'none'}.`,
        `3. Re-evaluated Notice Clock, License/Shadow-IT Waste, Legal/SOC2 SLA, and CFO/Procurement Quorum.`,
        `4. Computed readiness delta (${sim.scoreDelta >= 0 ? `+${sim.scoreDelta}` : sim.scoreDelta}) and annual savings ($${sim.wasteSavedUsd.toLocaleString('en-US')}/yr).`,
        `5. Recommended next decision: ${sim.after.recommendedCommand}.`
      ],
      citations: {
        jiraKeys: [contract.jiraIssueKey],
        confluenceIds: [contract.confluenceContractPageId, contract.confluenceDpaPageId],
        teamworkGraphNodes: [contract.vendorGraphNodeId, contract.teamGraphNodeId]
      },
      data: {
        simulation: sim
      }
    };
  }

  if (tool === 'inspect-vendor-overlap') {
    const key =
      typeof args.contractOrIssueKey === 'string' ? args.contractOrIssueKey : 'RNW-2026-CRM-01';
    const maxDepth = typeof args.maxDepth === 'number' && args.maxDepth === 1 ? 1 : 2;
    const contract = findContractByKeyOrId(contracts, key);
    const ledger = receipts[contract.contractId] ?? [];
    const verification = verifyReceiptChain(ledger);
    const evaluation = evaluateRenewalContract(contract, ledger, verification);
    const overlap = buildVendorOverlapGraph(contract, evaluation, maxDepth);

    return {
      ok: true,
      tool,
      summary: `Teamwork Graph SaaS overlap for ${contract.vendorName} (${contract.contractId}): ${overlap.overlapCount} duplicate tool(s), $${overlap.totalRecoverableUsd.toLocaleString('en-US')}/yr total recoverable across ${overlap.affectedDepartments.length} department(s).`,
      reasoningTrace: [
        `1. Anchored graph traversal at ${contract.vendorGraphNodeId} (${contract.ownerTeamName}) at depth ${maxDepth}.`,
        `2. Inspected ${contract.overlappingVendors.length} overlapping Teamwork Graph SaaS subscription(s) ($${overlap.duplicateSpendUsd.toLocaleString('en-US')}/yr duplicate spend).`,
        `3. Quantified ${evaluation.idleSeats} idle paid seats ($${evaluation.seatWasteUsd.toLocaleString('en-US')}/yr direct license waste).`,
        `4. Aggregated department owners: ${overlap.affectedDepartments.join(', ')}.`,
        `5. Built ${overlap.nodes.length}-node, ${overlap.edges.length}-edge governance topology.`
      ],
      citations: {
        jiraKeys: [contract.jiraIssueKey],
        confluenceIds: [contract.confluenceContractPageId],
        teamworkGraphNodes: [
          contract.vendorGraphNodeId,
          ...contract.overlappingVendors.map((v) => v.graphNodeId),
          ...contract.overlappingVendors.map((v) => v.teamGraphNodeId)
        ]
      },
      data: {
        overlap,
        evaluation
      }
    };
  }

  // dispatch-renewal-decision
  const key =
    typeof args.contractOrIssueKey === 'string' ? args.contractOrIssueKey : 'RNW-2026-CRM-01';
  const contract = findContractByKeyOrId(contracts, key);
  const rawCommand =
    typeof args.decisionCommand === 'string' ? args.decisionCommand.trim() : 'trigger_opt_out';
  const decisionCommand = VALID_DECISIONS.includes(rawCommand as McpDecisionCommand)
    ? (rawCommand as McpDecisionCommand)
    : 'trigger_opt_out';

  const existingLedger = receipts[contract.contractId] ?? [];
  const existingVerification = verifyReceiptChain(existingLedger);
  const evaluation = evaluateRenewalContract(contract, existingLedger, existingVerification);

  const actorId = typeof args.actorId === 'string' ? args.actorId : '';
  const actorName = typeof args.actorName === 'string' ? args.actorName : '';
  const actorRole = typeof args.actorRole === 'string' ? args.actorRole : 'Procurement Lead';
  const rationale = typeof args.rationale === 'string' ? args.rationale : '';

  const appended = appendDecisionReceipt(contract, evaluation, existingLedger, {
    decisionCommand,
    actorId,
    actorName,
    actorRole,
    rationale,
    recordedAtUtc: nowIso
  });

  if (!appended.ok) {
    return {
      ok: false,
      tool,
      summary: appended.error ?? 'Decision dispatch rejected.',
      error: appended.error,
      reasoningTrace: [
        `1. Evaluated ${contract.contractId} (${contract.jiraIssueKey}) before executing ${decisionCommand}.`,
        `2. Checked requester separation of duties against ${contract.requester.graphNodeId} and spend-tier quorum (${evaluation.requiredQuorum}).`,
        `3. Rejected decision dispatch: ${appended.error}`
      ],
      citations: {
        jiraKeys: [contract.jiraIssueKey],
        confluenceIds: [contract.confluenceContractPageId],
        teamworkGraphNodes: [contract.vendorGraphNodeId, contract.requester.graphNodeId]
      },
      data: {
        evaluation,
        verification: appended.verification
      }
    };
  }

  receipts[contract.contractId] = appended.ledger;
  const latest = appended.ledger[appended.ledger.length - 1];
  const updatedEvaluation = evaluateRenewalContract(contract, appended.ledger, appended.verification);

  return {
    ok: true,
    tool,
    summary: `Executed ${decisionCommand} on ${contract.contractId} (${contract.jiraIssueKey}); sealed SHA-256 receipt #${latest.seq} (${latest.hash.slice(0, 14)}...).`,
    reasoningTrace: [
      `1. Loaded ${contract.contractId} (${contract.jiraIssueKey}) and verified pre-conditions for ${decisionCommand}.`,
      `2. Confirmed independent approver ${actorName} (${actorId}) distinct from requester ${contract.requester.accountId}.`,
      `3. Bound spend governance metrics ($${contract.annualSpendUsd.toLocaleString('en-US')}/yr, $${evaluation.totalRecoverableWasteUsd.toLocaleString('en-US')}/yr waste).`,
      `4. Minted FIPS 180-4 SHA-256 receipt #${latest.seq}: ${latest.hash.slice(0, 16)}...`,
      `5. Updated contract readiness score: ${updatedEvaluation.readinessScore}/100 (${updatedEvaluation.verdict}).`
    ],
    citations: {
      jiraKeys: [contract.jiraIssueKey],
      confluenceIds: [contract.confluenceContractPageId, contract.confluenceDpaPageId],
      teamworkGraphNodes: [contract.vendorGraphNodeId, contract.financeApprover.graphNodeId]
    },
    data: {
      receipt: latest,
      ledger: appended.ledger,
      verification: appended.verification,
      evaluation: updatedEvaluation
    }
  };
}
