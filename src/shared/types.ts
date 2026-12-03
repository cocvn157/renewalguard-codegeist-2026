export type GateId =
  | 'NOTICE_OPTOUT_CLOCK'
  | 'LICENSE_WASTE_OVERLAP'
  | 'LEGAL_SECURITY_SLA'
  | 'QUORUM_AUDIT_LEDGER';

export type GateStatus = 'PASS' | 'WARN' | 'FAIL';

export type RenewalVerdict =
  | 'READY_TO_RENEW'
  | 'REVIEW_RECLAIM_SEATS'
  | 'BLOCKED_HOLD_OPTOUT';

export type McpDecisionCommand =
  | 'approve_renewal'
  | 'trigger_opt_out'
  | 'reclaim_idle_seats';

export type McpToolName =
  | 'evaluate-renewal-gate'
  | 'simulate-seat-reclaim'
  | 'inspect-vendor-overlap'
  | 'dispatch-renewal-decision';

export interface GraphPerson {
  accountId: string;
  displayName: string;
  role: string;
  department: string;
  graphNodeId: string;
}

export interface OverlappingVendor {
  vendorId: string;
  vendorName: string;
  department: string;
  ownerName: string;
  graphNodeId: string;
  teamGraphNodeId: string;
  annualSpendUsd: number;
  activeUsers: number;
  overlapReason: string;
  consolidated: boolean;
}

export interface NoticeWindowSpec {
  evaluatedAtUtc: string;
  renewalDateUtc: string;
  noticeWindowDays: 30 | 60 | 90;
  noticeDeadlineUtc: string;
  autoRenewTermMonths: number;
  optOutNoticeSent: boolean;
  optOutNoticeRef: string | null;
}

export interface LicenseUtilizationSpec {
  paidSeats: number;
  activeSeats30d: number;
  annualCostPerSeatUsd: number;
  ssoProvisionedSeats: number;
}

export interface LegalSecuritySpec {
  dpaSigned: boolean;
  dpaReference: string;
  soc2Type2ValidUntilUtc: string;
  soc2DaysRemaining: number;
  liabilityCapMultiple: number;
  requiredLiabilityCapMultiple: number;
  liabilityCapVariancePct: number;
  subprocessorLockVerified: boolean;
}

export interface QuorumApproval {
  accountId: string;
  displayName: string;
  role: string;
  graphNodeId: string;
  approvedAtUtc: string;
}

export interface QuorumPolicySpec {
  spendTierLabel: 'TIER_1_EXEC_100K' | 'TIER_2_STANDARD';
  requiredApprovals: 2 | 3;
  approvals: QuorumApproval[];
}

export interface RenewalContractRecord {
  contractId: string;
  jiraIssueKey: string;
  projectKey: string;
  vendorId: string;
  vendorName: string;
  category: string;
  vendorGraphNodeId: string;
  ownerTeamName: string;
  teamGraphNodeId: string;
  annualSpendUsd: number;
  requester: GraphPerson;
  procurementLead: GraphPerson;
  financeApprover: GraphPerson;
  legalCounsel: GraphPerson;
  noticeSpec: NoticeWindowSpec;
  licenseSpec: LicenseUtilizationSpec;
  overlappingVendors: OverlappingVendor[];
  legalSpec: LegalSecuritySpec;
  quorumSpec: QuorumPolicySpec;
  confluenceContractPageId: string;
  confluenceDpaPageId: string;
}

export interface GateCheckResult {
  id: GateId;
  title: string;
  weight: number;
  score: number;
  status: GateStatus;
  summary: string;
  findings: string[];
  remediation: string;
}

export interface RenewalEvaluation {
  contractId: string;
  jiraIssueKey: string;
  readinessScore: number;
  verdict: RenewalVerdict;
  recommendedCommand: McpDecisionCommand;
  daysUntilOptOutDeadline: number;
  autoRenewLocked: boolean;
  utilizationPct: number;
  idleSeats: number;
  seatWasteUsd: number;
  overlapWasteUsd: number;
  totalRecoverableWasteUsd: number;
  requiredQuorum: 2 | 3;
  independentApproverCount: number;
  requesterSoloApprovalBlocked: boolean;
  hardBlockers: string[];
  gates: GateCheckResult[];
}

export interface OverlapGraphNode {
  id: string;
  label: string;
  kind: 'contract' | 'vendor' | 'team' | 'overlap' | 'approver';
  status: GateStatus;
  x: number;
  y: number;
  meta: string;
  annualUsd?: number;
}

export interface OverlapGraphEdge {
  from: string;
  to: string;
  label: string;
  status: GateStatus;
}

export interface VendorOverlapAnalysis {
  contractId: string;
  rootVendorGraphId: string;
  overlapCount: number;
  duplicateSpendUsd: number;
  seatWasteUsd: number;
  totalRecoverableUsd: number;
  affectedDepartments: string[];
  nodes: OverlapGraphNode[];
  edges: OverlapGraphEdge[];
}

export interface DecisionReceiptEntry {
  seq: number;
  contractId: string;
  jiraIssueKey: string;
  vendorName: string;
  decisionCommand: McpDecisionCommand;
  verdict: RenewalVerdict;
  readinessScore: number;
  annualSpendUsd: number;
  recoverableWasteUsd: number;
  actorId: string;
  actorName: string;
  actorRole: string;
  rationale: string;
  recordedAtUtc: string;
  prevHash: string;
  hash: string;
}

export interface LedgerVerificationResult {
  valid: boolean;
  entryCount: number;
  brokenAtSeq: number | null;
  reason: string;
  latestHash: string;
}

export interface WhatIfReclaimInput {
  reclaimIdleSeats?: number;
  consolidateOverlapVendor?: boolean;
  submitOptOutNotice?: boolean;
  updateSoc2ExpiryDays?: number;
  capLiabilityVariancePct?: number;
  addIndependentQuorumSignoff?: boolean;
}

export interface WhatIfReclaimResult {
  contractId: string;
  appliedActions: string[];
  before: RenewalEvaluation;
  after: RenewalEvaluation;
  scoreDelta: number;
  wasteSavedUsd: number;
  recommendations: string[];
}

export interface McpToolExecutionResult {
  ok: boolean;
  tool: McpToolName;
  summary: string;
  reasoningTrace: string[];
  citations: {
    jiraKeys: string[];
    confluenceIds: string[];
    teamworkGraphNodes: string[];
  };
  data: Record<string, unknown>;
  error?: string;
}

export interface WorkspaceState {
  mode: 'forge-live' | 'standalone-demo';
  activeContractId: string;
  activeIssueKey: string | null;
  activeProjectKey: string | null;
  contracts: RenewalContractRecord[];
  evaluations: Record<string, RenewalEvaluation>;
  overlapGraphs: Record<string, VendorOverlapAnalysis>;
  receipts: Record<string, DecisionReceiptEntry[]>;
  ledgerVerifications: Record<string, LedgerVerificationResult>;
}
