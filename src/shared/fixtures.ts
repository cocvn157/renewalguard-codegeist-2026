import type { RenewalContractRecord } from './types';

export const SEED_CONTRACTS: RenewalContractRecord[] = [
  {
    contractId: 'RNW-2026-CRM-01',
    jiraIssueKey: 'PROC-412',
    projectKey: 'PROC',
    vendorId: 'salesforce-ent',
    vendorName: 'Salesforce Enterprise CRM',
    category: 'Revenue Operations & CRM',
    vendorGraphNodeId: 'tg:vendor:salesforce-ent',
    ownerTeamName: 'Revenue Operations',
    teamGraphNodeId: 'tg:team:revops',
    annualSpendUsd: 264000,
    requester: {
      accountId: 'usr-req-daniel',
      displayName: 'Daniel Cho',
      role: 'Director of Revenue Ops',
      department: 'Revenue Operations',
      graphNodeId: 'tg:user:daniel-cho'
    },
    procurementLead: {
      accountId: 'usr-proc-claire',
      displayName: 'Claire Bennett',
      role: 'Senior Procurement Lead',
      department: 'Strategic Sourcing',
      graphNodeId: 'tg:user:claire-bennett'
    },
    financeApprover: {
      accountId: 'usr-cfo-marcus',
      displayName: 'Marcus Vance',
      role: 'VP Finance & FP&A',
      department: 'Finance',
      graphNodeId: 'tg:user:marcus-vance'
    },
    legalCounsel: {
      accountId: 'usr-leg-priya',
      displayName: 'Priya Nair',
      role: 'Commercial Legal Counsel',
      department: 'Legal & Compliance',
      graphNodeId: 'tg:user:priya-nair'
    },
    noticeSpec: {
      evaluatedAtUtc: '2026-12-03T12:00:00Z',
      renewalDateUtc: '2027-02-27T00:00:00Z',
      noticeWindowDays: 90,
      noticeDeadlineUtc: '2026-11-29T23:59:59Z',
      autoRenewTermMonths: 24,
      optOutNoticeSent: false,
      optOutNoticeRef: null
    },
    licenseSpec: {
      paidSeats: 440,
      activeSeats30d: 258,
      annualCostPerSeatUsd: 600,
      ssoProvisionedSeats: 412
    },
    overlappingVendors: [
      {
        vendorId: 'hubspot-ent',
        vendorName: 'HubSpot Marketing & CRM',
        department: 'Growth Marketing',
        ownerName: 'Hannah Park',
        graphNodeId: 'tg:vendor:hubspot-ent',
        teamGraphNodeId: 'tg:team:growth-marketing',
        annualSpendUsd: 48000,
        activeUsers: 42,
        overlapReason: 'Duplicate CRM pipeline & contact scoring seats across Growth and RevOps',
        consolidated: false
      },
      {
        vendorId: 'gong-seat-addon',
        vendorName: 'Outreach Call Intelligence',
        department: 'Enterprise Sales',
        ownerName: 'Devon Brooks',
        graphNodeId: 'tg:vendor:outreach-intel',
        teamGraphNodeId: 'tg:team:enterprise-sales',
        annualSpendUsd: 18600,
        activeUsers: 19,
        overlapReason: 'Overlapping call transcript indexing already bundled in Salesforce Einstein tier',
        consolidated: false
      }
    ],
    legalSpec: {
      dpaSigned: true,
      dpaReference: 'DPA-SFDC-2025-09',
      soc2Type2ValidUntilUtc: '2026-11-14T00:00:00Z',
      soc2DaysRemaining: -19,
      liabilityCapMultiple: 0.75,
      requiredLiabilityCapMultiple: 2.0,
      liabilityCapVariancePct: 28,
      subprocessorLockVerified: false
    },
    quorumSpec: {
      spendTierLabel: 'TIER_1_EXEC_100K',
      requiredApprovals: 3,
      approvals: [
        {
          accountId: 'usr-req-daniel',
          displayName: 'Daniel Cho',
          role: 'Director of Revenue Ops (Requester)',
          graphNodeId: 'tg:user:daniel-cho',
          approvedAtUtc: '2026-12-01T14:15:00Z'
        }
      ]
    },
    confluenceContractPageId: 'CONF-MSA-8841',
    confluenceDpaPageId: 'CONF-DPA-8842'
  },
  {
    contractId: 'RNW-2026-OBS-02',
    jiraIssueKey: 'PROC-418',
    projectKey: 'PROC',
    vendorId: 'datadog-apm',
    vendorName: 'Datadog Observability Suite',
    category: 'Infrastructure & Telemetry',
    vendorGraphNodeId: 'tg:vendor:datadog-apm',
    ownerTeamName: 'Cloud Platform SRE',
    teamGraphNodeId: 'tg:team:cloud-platform',
    annualSpendUsd: 138000,
    requester: {
      accountId: 'usr-req-tomas',
      displayName: 'Tomas Rivera',
      role: 'Staff SRE Manager',
      department: 'Cloud Platform',
      graphNodeId: 'tg:user:tomas-rivera'
    },
    procurementLead: {
      accountId: 'usr-proc-claire',
      displayName: 'Claire Bennett',
      role: 'Senior Procurement Lead',
      department: 'Strategic Sourcing',
      graphNodeId: 'tg:user:claire-bennett'
    },
    financeApprover: {
      accountId: 'usr-cfo-marcus',
      displayName: 'Marcus Vance',
      role: 'VP Finance & FP&A',
      department: 'Finance',
      graphNodeId: 'tg:user:marcus-vance'
    },
    legalCounsel: {
      accountId: 'usr-leg-priya',
      displayName: 'Priya Nair',
      role: 'Commercial Legal Counsel',
      department: 'Legal & Compliance',
      graphNodeId: 'tg:user:priya-nair'
    },
    noticeSpec: {
      evaluatedAtUtc: '2026-12-03T12:00:00Z',
      renewalDateUtc: '2027-02-12T00:00:00Z',
      noticeWindowDays: 60,
      noticeDeadlineUtc: '2026-12-14T23:59:59Z',
      autoRenewTermMonths: 12,
      optOutNoticeSent: false,
      optOutNoticeRef: null
    },
    licenseSpec: {
      paidSeats: 230,
      activeSeats30d: 186,
      annualCostPerSeatUsd: 600,
      ssoProvisionedSeats: 224
    },
    overlappingVendors: [
      {
        vendorId: 'newrelic-apm',
        vendorName: 'New Relic APM Legacy',
        department: 'Checkout Engineering',
        ownerName: 'Nina Patel',
        graphNodeId: 'tg:vendor:newrelic-apm',
        teamGraphNodeId: 'tg:team:checkout-eng',
        annualSpendUsd: 22000,
        activeUsers: 14,
        overlapReason: 'Duplicate APM host agents on checkout-api already covered by Datadog enterprise hosts',
        consolidated: false
      }
    ],
    legalSpec: {
      dpaSigned: true,
      dpaReference: 'DPA-DDOG-2026-02',
      soc2Type2ValidUntilUtc: '2027-04-24T00:00:00Z',
      soc2DaysRemaining: 142,
      liabilityCapMultiple: 1.85,
      requiredLiabilityCapMultiple: 2.0,
      liabilityCapVariancePct: 6,
      subprocessorLockVerified: true
    },
    quorumSpec: {
      spendTierLabel: 'TIER_1_EXEC_100K',
      requiredApprovals: 3,
      approvals: [
        {
          accountId: 'usr-proc-claire',
          displayName: 'Claire Bennett',
          role: 'Senior Procurement Lead',
          graphNodeId: 'tg:user:claire-bennett',
          approvedAtUtc: '2026-12-02T09:30:00Z'
        },
        {
          accountId: 'usr-leg-priya',
          displayName: 'Priya Nair',
          role: 'Commercial Legal Counsel',
          graphNodeId: 'tg:user:priya-nair',
          approvedAtUtc: '2026-12-02T16:40:00Z'
        }
      ]
    },
    confluenceContractPageId: 'CONF-MSA-8910',
    confluenceDpaPageId: 'CONF-DPA-8911'
  },
  {
    contractId: 'RNW-2026-SEC-03',
    jiraIssueKey: 'PROC-425',
    projectKey: 'PROC',
    vendorId: 'okta-workforce',
    vendorName: 'Okta Workforce Identity',
    category: 'Identity & Zero-Trust SSO',
    vendorGraphNodeId: 'tg:vendor:okta-workforce',
    ownerTeamName: 'Corporate InfoSec',
    teamGraphNodeId: 'tg:team:infosec',
    annualSpendUsd: 84000,
    requester: {
      accountId: 'usr-req-kevin',
      displayName: 'Kevin Sato',
      role: 'IAM Engineering Lead',
      department: 'Corporate InfoSec',
      graphNodeId: 'tg:user:kevin-sato'
    },
    procurementLead: {
      accountId: 'usr-proc-claire',
      displayName: 'Claire Bennett',
      role: 'Senior Procurement Lead',
      department: 'Strategic Sourcing',
      graphNodeId: 'tg:user:claire-bennett'
    },
    financeApprover: {
      accountId: 'usr-cfo-marcus',
      displayName: 'Marcus Vance',
      role: 'VP Finance & FP&A',
      department: 'Finance',
      graphNodeId: 'tg:user:marcus-vance'
    },
    legalCounsel: {
      accountId: 'usr-leg-priya',
      displayName: 'Priya Nair',
      role: 'Commercial Legal Counsel',
      department: 'Legal & Compliance',
      graphNodeId: 'tg:user:priya-nair'
    },
    noticeSpec: {
      evaluatedAtUtc: '2026-12-03T12:00:00Z',
      renewalDateUtc: '2027-03-12T00:00:00Z',
      noticeWindowDays: 60,
      noticeDeadlineUtc: '2027-01-10T23:59:59Z',
      autoRenewTermMonths: 12,
      optOutNoticeSent: false,
      optOutNoticeRef: null
    },
    licenseSpec: {
      paidSeats: 700,
      activeSeats30d: 665,
      annualCostPerSeatUsd: 120,
      ssoProvisionedSeats: 694
    },
    overlappingVendors: [],
    legalSpec: {
      dpaSigned: true,
      dpaReference: 'DPA-OKTA-2026-01',
      soc2Type2ValidUntilUtc: '2027-07-31T00:00:00Z',
      soc2DaysRemaining: 240,
      liabilityCapMultiple: 2.0,
      requiredLiabilityCapMultiple: 2.0,
      liabilityCapVariancePct: 0,
      subprocessorLockVerified: true
    },
    quorumSpec: {
      spendTierLabel: 'TIER_2_STANDARD',
      requiredApprovals: 2,
      approvals: [
        {
          accountId: 'usr-proc-claire',
          displayName: 'Claire Bennett',
          role: 'Senior Procurement Lead',
          graphNodeId: 'tg:user:claire-bennett',
          approvedAtUtc: '2026-12-01T11:20:00Z'
        },
        {
          accountId: 'usr-cfo-marcus',
          displayName: 'Marcus Vance',
          role: 'VP Finance & FP&A',
          graphNodeId: 'tg:user:marcus-vance',
          approvedAtUtc: '2026-12-02T08:15:00Z'
        }
      ]
    },
    confluenceContractPageId: 'CONF-MSA-8940',
    confluenceDpaPageId: 'CONF-DPA-8941'
  },
  {
    contractId: 'RNW-2026-DES-04',
    jiraIssueKey: 'PROC-431',
    projectKey: 'PROC',
    vendorId: 'figma-org',
    vendorName: 'Figma Organization + Dev Mode',
    category: 'Product Design & Prototyping',
    vendorGraphNodeId: 'tg:vendor:figma-org',
    ownerTeamName: 'Design Systems',
    teamGraphNodeId: 'tg:team:design-systems',
    annualSpendUsd: 57600,
    requester: {
      accountId: 'usr-req-sofia',
      displayName: 'Sofia Lindqvist',
      role: 'Head of Product Design',
      department: 'Design Systems',
      graphNodeId: 'tg:user:sofia-lindqvist'
    },
    procurementLead: {
      accountId: 'usr-proc-claire',
      displayName: 'Claire Bennett',
      role: 'Senior Procurement Lead',
      department: 'Strategic Sourcing',
      graphNodeId: 'tg:user:claire-bennett'
    },
    financeApprover: {
      accountId: 'usr-cfo-marcus',
      displayName: 'Marcus Vance',
      role: 'VP Finance & FP&A',
      department: 'Finance',
      graphNodeId: 'tg:user:marcus-vance'
    },
    legalCounsel: {
      accountId: 'usr-leg-priya',
      displayName: 'Priya Nair',
      role: 'Commercial Legal Counsel',
      department: 'Legal & Compliance',
      graphNodeId: 'tg:user:priya-nair'
    },
    noticeSpec: {
      evaluatedAtUtc: '2026-12-03T12:00:00Z',
      renewalDateUtc: '2027-01-11T00:00:00Z',
      noticeWindowDays: 30,
      noticeDeadlineUtc: '2026-12-12T23:59:59Z',
      autoRenewTermMonths: 12,
      optOutNoticeSent: false,
      optOutNoticeRef: null
    },
    licenseSpec: {
      paidSeats: 160,
      activeSeats30d: 94,
      annualCostPerSeatUsd: 360,
      ssoProvisionedSeats: 148
    },
    overlappingVendors: [
      {
        vendorId: 'miro-ent',
        vendorName: 'Miro Enterprise Whiteboard',
        department: 'Product Management',
        ownerName: 'Owen Gallagher',
        graphNodeId: 'tg:vendor:miro-ent',
        teamGraphNodeId: 'tg:team:product-mgmt',
        annualSpendUsd: 14400,
        activeUsers: 31,
        overlapReason: 'Overlapping FigJam diagramming workshops paid separately in Miro Enterprise',
        consolidated: false
      }
    ],
    legalSpec: {
      dpaSigned: true,
      dpaReference: 'DPA-FIG-2026-04',
      soc2Type2ValidUntilUtc: '2027-06-11T00:00:00Z',
      soc2DaysRemaining: 190,
      liabilityCapMultiple: 1.5,
      requiredLiabilityCapMultiple: 2.0,
      liabilityCapVariancePct: 14,
      subprocessorLockVerified: true
    },
    quorumSpec: {
      spendTierLabel: 'TIER_2_STANDARD',
      requiredApprovals: 2,
      approvals: [
        {
          accountId: 'usr-proc-claire',
          displayName: 'Claire Bennett',
          role: 'Senior Procurement Lead',
          graphNodeId: 'tg:user:claire-bennett',
          approvedAtUtc: '2026-12-02T17:05:00Z'
        }
      ]
    },
    confluenceContractPageId: 'CONF-MSA-8977',
    confluenceDpaPageId: 'CONF-DPA-8978'
  }
];

export function cloneContracts(): RenewalContractRecord[] {
  return JSON.parse(JSON.stringify(SEED_CONTRACTS)) as RenewalContractRecord[];
}

export function findContractByKeyOrId(
  contracts: RenewalContractRecord[],
  keyOrId?: string | null
): RenewalContractRecord {
  const normalized = (keyOrId ?? '').trim().toUpperCase();
  if (!normalized) return contracts[0];
  const exact = contracts.find(
    (c) =>
      c.contractId.toUpperCase() === normalized ||
      c.jiraIssueKey.toUpperCase() === normalized ||
      c.vendorId.toUpperCase() === normalized ||
      c.vendorName.toUpperCase().includes(normalized)
  );
  return exact ?? contracts[0];
}
