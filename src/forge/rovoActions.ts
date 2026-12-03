import { dispatchMcpTool } from '../shared/mcpBridge';
import type { McpDecisionCommand } from '../shared/types';
import { loadContractsAndReceipts, persistRenewalDecisionReceipt } from './forgeDataService';

function extractPayload(event: unknown): Record<string, unknown> {
  if (!event || typeof event !== 'object') return {};
  const obj = event as Record<string, unknown>;
  if (obj.payload && typeof obj.payload === 'object') {
    return obj.payload as Record<string, unknown>;
  }
  return obj;
}

export async function evaluateRenewalGateAction(event: unknown) {
  const args = extractPayload(event);
  const { contracts, receipts } = await loadContractsAndReceipts();
  return dispatchMcpTool('evaluate-renewal-gate', args, { contracts, receipts });
}

export async function simulateSeatReclaimAction(event: unknown) {
  const args = extractPayload(event);
  const { contracts, receipts } = await loadContractsAndReceipts();
  return dispatchMcpTool('simulate-seat-reclaim', args, { contracts, receipts });
}

export async function inspectVendorOverlapAction(event: unknown) {
  const args = extractPayload(event);
  const { contracts, receipts } = await loadContractsAndReceipts();
  return dispatchMcpTool('inspect-vendor-overlap', args, { contracts, receipts });
}

export async function dispatchRenewalDecisionAction(event: unknown) {
  const args = extractPayload(event);
  const { contracts, receipts } = await loadContractsAndReceipts();
  const persisted = await persistRenewalDecisionReceipt({
    contractOrIssueKey: String(args.contractOrIssueKey ?? 'RNW-2026-CRM-01'),
    decisionCommand: String(args.decisionCommand ?? 'trigger_opt_out') as McpDecisionCommand,
    actorId: String(args.actorId ?? ''),
    actorName: String(args.actorName ?? ''),
    actorRole: typeof args.actorRole === 'string' ? args.actorRole : 'Procurement Lead',
    rationale: String(args.rationale ?? ''),
    postJiraComment: Boolean(args.postJiraComment)
  });

  if (!persisted.ok) {
    return dispatchMcpTool('dispatch-renewal-decision', args, { contracts, receipts });
  }

  receipts[persisted.contract.contractId] = persisted.ledger;
  return dispatchMcpTool(
    'evaluate-renewal-gate',
    { contractOrIssueKey: persisted.contract.contractId },
    { contracts, receipts }
  );
}
