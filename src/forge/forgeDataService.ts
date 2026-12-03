import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';
import {
  appendDecisionReceipt,
  buildSeedReceipts,
  exportRenewalBriefAdf,
  verifyReceiptChain
} from '../shared/decisionLedger';
import { cloneContracts, findContractByKeyOrId } from '../shared/fixtures';
import { buildVendorOverlapGraph } from '../shared/overlapGraph';
import { evaluateRenewalContract } from '../shared/renewalEngine';
import type {
  DecisionReceiptEntry,
  LedgerVerificationResult,
  McpDecisionCommand,
  RenewalContractRecord,
  RenewalEvaluation,
  VendorOverlapAnalysis,
  WorkspaceState
} from '../shared/types';

const KVS_CONTRACTS_KEY = 'renewalguard:contracts:v1';
const receiptStorageKey = (contractId: string): string =>
  `renewalguard:receipts:${contractId}:v1`;

export async function loadContractsAndReceipts(): Promise<{
  contracts: RenewalContractRecord[];
  receipts: Record<string, DecisionReceiptEntry[]>;
}> {
  let contracts: RenewalContractRecord[] = cloneContracts();
  try {
    const stored = await kvs.get<RenewalContractRecord[]>(KVS_CONTRACTS_KEY);
    if (Array.isArray(stored) && stored.length > 0) {
      contracts = stored;
    } else {
      await kvs.set(KVS_CONTRACTS_KEY, contracts);
    }
  } catch {
    // Graceful fallback outside Forge KVS runtime
  }

  const defaults = buildSeedReceipts(contracts);
  const receipts: Record<string, DecisionReceiptEntry[]> = {};

  for (const contract of contracts) {
    try {
      const storedLedger = await kvs.get<DecisionReceiptEntry[]>(
        receiptStorageKey(contract.contractId)
      );
      if (Array.isArray(storedLedger) && storedLedger.length > 0) {
        receipts[contract.contractId] = storedLedger;
      } else {
        receipts[contract.contractId] = defaults[contract.contractId] ?? [];
        await kvs.set(receiptStorageKey(contract.contractId), receipts[contract.contractId]);
      }
    } catch {
      receipts[contract.contractId] = defaults[contract.contractId] ?? [];
    }
  }

  return { contracts, receipts };
}

export async function enrichContractFromJiraContext(
  contract: RenewalContractRecord,
  issueKey?: string | null
): Promise<RenewalContractRecord> {
  if (!issueKey) return contract;
  try {
    const response = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}`, {
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) {
      return contract;
    }
    const issueJson = (await response.json()) as {
      key?: string;
      fields?: { summary?: string; project?: { key?: string } };
    };
    const summary = issueJson.fields?.summary;
    const projectKey = issueJson.fields?.project?.key;
    return {
      ...contract,
      jiraIssueKey: issueJson.key ?? contract.jiraIssueKey,
      projectKey: projectKey ?? contract.projectKey,
      vendorName: summary ? `${contract.vendorName} (${summary})` : contract.vendorName
    };
  } catch {
    return contract;
  }
}

export async function buildForgeWorkspaceState(options: {
  contractOrIssueKey?: string;
  issueKey?: string | null;
  projectKey?: string | null;
}): Promise<WorkspaceState> {
  const { contracts, receipts } = await loadContractsAndReceipts();
  const targetKey = options.contractOrIssueKey ?? options.issueKey ?? 'RNW-2026-CRM-01';
  const baseActive = findContractByKeyOrId(contracts, targetKey);
  const enrichedActive = await enrichContractFromJiraContext(baseActive, options.issueKey);

  const resolvedContracts = contracts.map((c) =>
    c.contractId === enrichedActive.contractId ? enrichedActive : c
  );

  const evaluations: Record<string, RenewalEvaluation> = {};
  const overlapGraphs: Record<string, VendorOverlapAnalysis> = {};
  const ledgerVerifications: Record<string, LedgerVerificationResult> = {};

  for (const contract of resolvedContracts) {
    const ledger = receipts[contract.contractId] ?? [];
    const verification = verifyReceiptChain(ledger);
    const ev = evaluateRenewalContract(contract, ledger, verification);
    evaluations[contract.contractId] = ev;
    overlapGraphs[contract.contractId] = buildVendorOverlapGraph(contract, ev, 2);
    ledgerVerifications[contract.contractId] = verification;
  }

  return {
    mode: 'forge-live',
    activeContractId: enrichedActive.contractId,
    activeIssueKey: options.issueKey ?? null,
    activeProjectKey: options.projectKey ?? null,
    contracts: resolvedContracts,
    evaluations,
    overlapGraphs,
    receipts,
    ledgerVerifications
  };
}

export async function persistRenewalDecisionReceipt(params: {
  contractOrIssueKey: string;
  decisionCommand: McpDecisionCommand;
  actorId: string;
  actorName: string;
  actorRole?: string;
  rationale: string;
  postJiraComment?: boolean;
}): Promise<{
  ok: boolean;
  error?: string;
  contract: RenewalContractRecord;
  ledger: DecisionReceiptEntry[];
  verification: LedgerVerificationResult;
}> {
  const { contracts, receipts } = await loadContractsAndReceipts();
  const contract = findContractByKeyOrId(contracts, params.contractOrIssueKey);
  const existingLedger = receipts[contract.contractId] ?? [];
  const existingVerification = verifyReceiptChain(existingLedger);
  const evaluation = evaluateRenewalContract(contract, existingLedger, existingVerification);

  const result = appendDecisionReceipt(contract, evaluation, existingLedger, {
    decisionCommand: params.decisionCommand,
    actorId: params.actorId,
    actorName: params.actorName,
    actorRole: params.actorRole,
    rationale: params.rationale
  });

  if (!result.ok) {
    return {
      ok: false,
      error: result.error,
      contract,
      ledger: existingLedger,
      verification: result.verification
    };
  }

  try {
    await kvs.set(receiptStorageKey(contract.contractId), result.ledger);
  } catch {
    // Non-fatal in standalone test contexts
  }

  if (params.postJiraComment) {
    try {
      const updatedEval = evaluateRenewalContract(contract, result.ledger, result.verification);
      const updatedOverlap = buildVendorOverlapGraph(contract, updatedEval, 2);
      const adfBody = exportRenewalBriefAdf(contract, updatedEval, updatedOverlap, result.ledger);
      await api.asApp().requestJira(route`/rest/api/3/issue/${contract.jiraIssueKey}/comment`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ body: adfBody })
      });
    } catch {
      // Best-effort Jira comment posting when running without live Jira issue
    }
  }

  return {
    ok: true,
    contract,
    ledger: result.ledger,
    verification: result.verification
  };
}
