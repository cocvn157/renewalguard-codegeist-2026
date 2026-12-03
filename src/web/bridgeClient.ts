import {
  buildSeedReceipts,
  exportRenewalBriefAdf,
  exportRenewalBriefMarkdown,
  verifyReceiptChain
} from '../shared/decisionLedger';
import { cloneContracts, findContractByKeyOrId } from '../shared/fixtures';
import { dispatchMcpTool } from '../shared/mcpBridge';
import { buildVendorOverlapGraph } from '../shared/overlapGraph';
import { evaluateRenewalContract, simulateSeatReclaim } from '../shared/renewalEngine';
import type {
  DecisionReceiptEntry,
  LedgerVerificationResult,
  McpDecisionCommand,
  McpToolExecutionResult,
  McpToolName,
  RenewalContractRecord,
  RenewalEvaluation,
  VendorOverlapAnalysis,
  WhatIfReclaimInput,
  WhatIfReclaimResult,
  WorkspaceState
} from '../shared/types';

class StandaloneRenewalStore {
  contracts: RenewalContractRecord[] = cloneContracts();
  receipts: Record<string, DecisionReceiptEntry[]> = buildSeedReceipts(this.contracts);

  getWorkspaceState(contractOrIssueKey?: string): WorkspaceState {
    const active = findContractByKeyOrId(
      this.contracts,
      contractOrIssueKey ?? 'RNW-2026-CRM-01'
    );
    const evaluations: Record<string, RenewalEvaluation> = {};
    const overlapGraphs: Record<string, VendorOverlapAnalysis> = {};
    const ledgerVerifications: Record<string, LedgerVerificationResult> = {};

    for (const contract of this.contracts) {
      const ledger = this.receipts[contract.contractId] ?? [];
      const verification = verifyReceiptChain(ledger);
      const ev = evaluateRenewalContract(contract, ledger, verification);
      evaluations[contract.contractId] = ev;
      overlapGraphs[contract.contractId] = buildVendorOverlapGraph(contract, ev, 2);
      ledgerVerifications[contract.contractId] = verification;
    }

    return {
      mode: 'standalone-demo',
      activeContractId: active.contractId,
      activeIssueKey: null,
      activeProjectKey: null,
      contracts: this.contracts,
      evaluations,
      overlapGraphs,
      receipts: this.receipts,
      ledgerVerifications
    };
  }
}

type BridgeModule = typeof import('@forge/bridge');
let bridgeModulePromise: Promise<BridgeModule> | null = null;

function hasForgeBridge(): boolean {
  const g = globalThis as { __bridge?: { callBridge?: unknown } };
  return Boolean(g.__bridge && g.__bridge.callBridge);
}

async function getBridge(): Promise<BridgeModule> {
  if (!bridgeModulePromise) {
    bridgeModulePromise = import('@forge/bridge');
  }
  return bridgeModulePromise;
}

const standaloneStore = new StandaloneRenewalStore();
let isForgeHost: boolean | null = null;

async function detectForgeHost(): Promise<boolean> {
  if (isForgeHost !== null) return isForgeHost;
  try {
    if (!hasForgeBridge()) {
      isForgeHost = false;
      return false;
    }
    const bridge = await getBridge();
    const ctx = await Promise.race([
      bridge.view.getContext(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 650))
    ]);
    isForgeHost = Boolean(ctx && typeof ctx === 'object');
  } catch {
    isForgeHost = false;
  }
  return isForgeHost;
}

async function invokeForge<T>(fnKey: string, payload?: Record<string, unknown>): Promise<T> {
  const bridge = await getBridge();
  const res = await bridge.invoke<T>(fnKey, payload);
  if (res && typeof res === 'object' && 'body' in res) {
    return (res as unknown as { body: T }).body;
  }
  return res as T;
}

export async function fetchWorkspaceState(
  contractOrIssueKey?: string
): Promise<WorkspaceState> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<WorkspaceState>('getWorkspaceState', { contractOrIssueKey });
    } catch {
      // Graceful fallback
    }
  }
  return standaloneStore.getWorkspaceState(contractOrIssueKey);
}

export async function runSeatReclaimSimulation(
  contractOrIssueKey: string,
  simulation: WhatIfReclaimInput
): Promise<WhatIfReclaimResult> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<WhatIfReclaimResult>('simulateSeatReclaim', {
        contractOrIssueKey,
        simulation
      });
    } catch {
      // Fallback locally
    }
  }
  const contract = findContractByKeyOrId(standaloneStore.contracts, contractOrIssueKey);
  const ledger = standaloneStore.receipts[contract.contractId] ?? [];
  return simulateSeatReclaim(contract, simulation, ledger, verifyReceiptChain(ledger));
}

export async function executeMcpToolCall(
  tool: McpToolName,
  args: Record<string, unknown>
): Promise<McpToolExecutionResult> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<McpToolExecutionResult>('runMcpTool', { tool, args });
    } catch {
      // Fallback locally
    }
  }
  return dispatchMcpTool(tool, args, {
    contracts: standaloneStore.contracts,
    receipts: standaloneStore.receipts,
    nowIso: new Date().toISOString()
  });
}

export async function submitRenewalDecision(payload: {
  contractOrIssueKey: string;
  decisionCommand: McpDecisionCommand;
  actorId: string;
  actorName: string;
  actorRole?: string;
  rationale: string;
  postJiraComment: boolean;
}): Promise<{
  ok: boolean;
  error?: string;
  ledger: DecisionReceiptEntry[];
  verification: LedgerVerificationResult;
}> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<{
        ok: boolean;
        error?: string;
        ledger: DecisionReceiptEntry[];
        verification: LedgerVerificationResult;
      }>('dispatchRenewalDecision', payload);
    } catch {
      // Fallback locally
    }
  }
  const contract = findContractByKeyOrId(standaloneStore.contracts, payload.contractOrIssueKey);
  const res = dispatchMcpTool(
    'dispatch-renewal-decision',
    {
      contractOrIssueKey: contract.contractId,
      decisionCommand: payload.decisionCommand,
      actorId: payload.actorId,
      actorName: payload.actorName,
      actorRole: payload.actorRole ?? 'Procurement Lead',
      rationale: payload.rationale
    },
    {
      contracts: standaloneStore.contracts,
      receipts: standaloneStore.receipts,
      nowIso: new Date().toISOString()
    }
  );
  const ledger = standaloneStore.receipts[contract.contractId] ?? [];
  return {
    ok: res.ok,
    error: res.error,
    ledger,
    verification: verifyReceiptChain(ledger)
  };
}

export async function generateRenewalBrief(contractOrIssueKey: string): Promise<{
  contractId: string;
  markdown: string;
  adf: ReturnType<typeof exportRenewalBriefAdf>;
}> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<{
        contractId: string;
        markdown: string;
        adf: ReturnType<typeof exportRenewalBriefAdf>;
      }>('exportRenewalBrief', { contractOrIssueKey });
    } catch {
      // Fallback locally
    }
  }
  const contract = findContractByKeyOrId(standaloneStore.contracts, contractOrIssueKey);
  const ledger = standaloneStore.receipts[contract.contractId] ?? [];
  const verification = verifyReceiptChain(ledger);
  const evaluation = evaluateRenewalContract(contract, ledger, verification);
  const overlap = buildVendorOverlapGraph(contract, evaluation, 2);
  return {
    contractId: contract.contractId,
    markdown: exportRenewalBriefMarkdown(contract, evaluation, overlap, ledger),
    adf: exportRenewalBriefAdf(contract, evaluation, overlap, ledger)
  };
}
