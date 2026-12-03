import Resolver from '@forge/resolver';
import {
  exportRenewalBriefAdf,
  exportRenewalBriefMarkdown,
  verifyReceiptChain
} from '../shared/decisionLedger';
import { findContractByKeyOrId } from '../shared/fixtures';
import { dispatchMcpTool } from '../shared/mcpBridge';
import { buildVendorOverlapGraph } from '../shared/overlapGraph';
import { evaluateRenewalContract, simulateSeatReclaim } from '../shared/renewalEngine';
import type { McpDecisionCommand, McpToolName, WhatIfReclaimInput } from '../shared/types';
import {
  buildForgeWorkspaceState,
  loadContractsAndReceipts,
  persistRenewalDecisionReceipt
} from './forgeDataService';

const resolver = new Resolver();

resolver.define('getWorkspaceState', async (req) => {
  const payload = (req.payload ?? {}) as { contractOrIssueKey?: string };
  const ctx = (req.context ?? {}) as {
    extension?: {
      issue?: { key?: string };
      project?: { key?: string };
    };
  };
  const issueKey = ctx.extension?.issue?.key ?? null;
  const projectKey = ctx.extension?.project?.key ?? null;

  return buildForgeWorkspaceState({
    contractOrIssueKey: payload.contractOrIssueKey,
    issueKey,
    projectKey
  });
});

resolver.define('simulateSeatReclaim', async (req) => {
  const payload = (req.payload ?? {}) as {
    contractOrIssueKey?: string;
    simulation?: WhatIfReclaimInput;
  };
  const { contracts, receipts } = await loadContractsAndReceipts();
  const contract = findContractByKeyOrId(contracts, payload.contractOrIssueKey);
  const ledger = receipts[contract.contractId] ?? [];
  const verification = verifyReceiptChain(ledger);
  return simulateSeatReclaim(contract, payload.simulation ?? {}, ledger, verification);
});

resolver.define('runMcpTool', async (req) => {
  const payload = (req.payload ?? {}) as {
    tool?: McpToolName;
    args?: Record<string, unknown>;
  };
  const { contracts, receipts } = await loadContractsAndReceipts();
  const tool = payload.tool ?? 'evaluate-renewal-gate';

  if (tool === 'dispatch-renewal-decision') {
    const args = payload.args ?? {};
    const persisted = await persistRenewalDecisionReceipt({
      contractOrIssueKey: String(args.contractOrIssueKey ?? 'RNW-2026-CRM-01'),
      decisionCommand: String(args.decisionCommand ?? 'trigger_opt_out') as McpDecisionCommand,
      actorId: String(args.actorId ?? ''),
      actorName: String(args.actorName ?? ''),
      actorRole: typeof args.actorRole === 'string' ? args.actorRole : undefined,
      rationale: String(args.rationale ?? ''),
      postJiraComment: Boolean(args.postJiraComment)
    });
    if (!persisted.ok) {
      return dispatchMcpTool('dispatch-renewal-decision', args, { contracts, receipts });
    }
    receipts[persisted.contract.contractId] = persisted.ledger;
    const latest = persisted.ledger[persisted.ledger.length - 1];
    const updatedEval = evaluateRenewalContract(
      persisted.contract,
      persisted.ledger,
      persisted.verification
    );
    return {
      ok: true,
      tool,
      summary: `Executed ${latest.decisionCommand} on ${persisted.contract.contractId} (${persisted.contract.jiraIssueKey}); sealed SHA-256 receipt #${latest.seq}.`,
      reasoningTrace: [
        `1. Loaded contract ${persisted.contract.contractId} (${persisted.contract.jiraIssueKey}).`,
        `2. Enforced separation of duties against requester ${persisted.contract.requester.graphNodeId}.`,
        `3. Recorded receipt #${latest.seq} into @forge/kvs (${persisted.verification.entryCount} entries).`,
        `4. Verified FIPS 180-4 SHA-256 chain integrity: ${persisted.verification.latestHash.slice(0, 16)}...`,
        `5. Updated renewal readiness score: ${updatedEval.readinessScore}/100 (${updatedEval.verdict}).`
      ],
      citations: {
        jiraKeys: [persisted.contract.jiraIssueKey],
        confluenceIds: [
          persisted.contract.confluenceContractPageId,
          persisted.contract.confluenceDpaPageId
        ],
        teamworkGraphNodes: [
          persisted.contract.vendorGraphNodeId,
          persisted.contract.financeApprover.graphNodeId
        ]
      },
      data: {
        receipt: latest,
        ledger: persisted.ledger,
        verification: persisted.verification,
        evaluation: updatedEval
      }
    };
  }

  return dispatchMcpTool(tool, payload.args ?? {}, { contracts, receipts });
});

resolver.define('dispatchRenewalDecision', async (req) => {
  const payload = (req.payload ?? {}) as {
    contractOrIssueKey: string;
    decisionCommand: McpDecisionCommand;
    actorId: string;
    actorName: string;
    actorRole?: string;
    rationale: string;
    postJiraComment?: boolean;
  };
  const persisted = await persistRenewalDecisionReceipt(payload);
  return {
    ok: persisted.ok,
    error: persisted.error,
    ledger: persisted.ledger,
    verification: persisted.verification
  };
});

resolver.define('exportRenewalBrief', async (req) => {
  const payload = (req.payload ?? {}) as { contractOrIssueKey?: string };
  const { contracts, receipts } = await loadContractsAndReceipts();
  const contract = findContractByKeyOrId(contracts, payload.contractOrIssueKey);
  const ledger = receipts[contract.contractId] ?? [];
  const verification = verifyReceiptChain(ledger);
  const evaluation = evaluateRenewalContract(contract, ledger, verification);
  const overlap = buildVendorOverlapGraph(contract, evaluation, 2);

  return {
    contractId: contract.contractId,
    markdown: exportRenewalBriefMarkdown(contract, evaluation, overlap, ledger),
    adf: exportRenewalBriefAdf(contract, evaluation, overlap, ledger)
  };
});

export const handler = resolver.getDefinitions();
