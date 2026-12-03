import type {
  GateStatus,
  OverlapGraphEdge,
  OverlapGraphNode,
  RenewalContractRecord,
  RenewalEvaluation,
  VendorOverlapAnalysis
} from './types';

export function buildVendorOverlapGraph(
  contract: RenewalContractRecord,
  evaluation: RenewalEvaluation,
  maxDepth: 1 | 2 = 2
): VendorOverlapAnalysis {
  const nodes: OverlapGraphNode[] = [];
  const edges: OverlapGraphEdge[] = [];

  const contractStatus: GateStatus =
    evaluation.verdict === 'READY_TO_RENEW'
      ? 'PASS'
      : evaluation.verdict === 'REVIEW_RECLAIM_SEATS'
        ? 'WARN'
        : 'FAIL';

  const contractNodeId = `contract:${contract.contractId}`;
  nodes.push({
    id: contractNodeId,
    label: `${contract.contractId}`,
    kind: 'contract',
    status: contractStatus,
    x: 42,
    y: 124,
    meta: `${contract.jiraIssueKey} · $${contract.annualSpendUsd.toLocaleString('en-US')}/yr · ${contract.noticeSpec.noticeWindowDays}d notice`,
    annualUsd: contract.annualSpendUsd
  });

  const vendorNodeId = contract.vendorGraphNodeId;
  const licenseGate = evaluation.gates.find((g) => g.id === 'LICENSE_WASTE_OVERLAP');
  const vendorStatus: GateStatus = licenseGate?.status ?? 'WARN';

  nodes.push({
    id: vendorNodeId,
    label: contract.vendorName,
    kind: 'vendor',
    status: vendorStatus,
    x: 274,
    y: 124,
    meta: `${vendorNodeId} · ${evaluation.utilizationPct}% seat util ($${evaluation.seatWasteUsd.toLocaleString('en-US')} idle waste)`,
    annualUsd: contract.annualSpendUsd
  });

  edges.push({
    from: contractNodeId,
    to: vendorNodeId,
    label: `${contract.licenseSpec.activeSeats30d}/${contract.licenseSpec.paidSeats} seats`,
    status: vendorStatus
  });

  const ownerTeamId = contract.teamGraphNodeId;
  nodes.push({
    id: ownerTeamId,
    label: contract.ownerTeamName,
    kind: 'team',
    status: 'PASS',
    x: 528,
    y: 46,
    meta: `${ownerTeamId} · Requester ${contract.requester.displayName} (${contract.requester.graphNodeId})`
  });

  edges.push({
    from: vendorNodeId,
    to: ownerTeamId,
    label: 'Primary owner',
    status: 'PASS'
  });

  const activeOverlaps = contract.overlappingVendors;
  const affectedDepartments = Array.from(
    new Set([contract.ownerTeamName, ...activeOverlaps.map((o) => o.department)])
  );

  if (activeOverlaps.length === 0) {
    const cleanId = 'overlap:none';
    nodes.push({
      id: cleanId,
      label: 'Zero duplicate SaaS',
      kind: 'overlap',
      status: 'PASS',
      x: 528,
      y: 204,
      meta: 'Teamwork Graph cross-department scan found 0 overlapping subscriptions'
    });
    edges.push({
      from: vendorNodeId,
      to: cleanId,
      label: '$0 overlap',
      status: 'PASS'
    });
  } else {
    activeOverlaps.forEach((ov, idx) => {
      const yPos = activeOverlaps.length === 1 ? 206 : 162 + idx * 78;
      const ovStatus: GateStatus = ov.consolidated ? 'PASS' : 'FAIL';
      nodes.push({
        id: ov.graphNodeId,
        label: ov.vendorName,
        kind: 'overlap',
        status: ovStatus,
        x: 528,
        y: yPos,
        meta: `${ov.graphNodeId} · ${ov.department} · $${ov.annualSpendUsd.toLocaleString('en-US')}/yr (${ov.activeUsers} users) · ${ov.consolidated ? 'CONSOLIDATED' : 'DUPLICATE'}`,
        annualUsd: ov.annualSpendUsd
      });
      edges.push({
        from: vendorNodeId,
        to: ov.graphNodeId,
        label: ov.consolidated ? 'Consolidated' : `-$${Math.round(ov.annualSpendUsd / 1000)}k overlap`,
        status: ovStatus
      });

      if (maxDepth === 2) {
        nodes.push({
          id: ov.teamGraphNodeId,
          label: ov.department,
          kind: 'team',
          status: ovStatus,
          x: 756,
          y: yPos,
          meta: `${ov.teamGraphNodeId} · Owner ${ov.ownerName} · ${ov.overlapReason}`
        });
        edges.push({
          from: ov.graphNodeId,
          to: ov.teamGraphNodeId,
          label: ov.ownerName,
          status: ovStatus
        });
      }
    });
  }

  if (maxDepth === 2) {
    const quorumGate = evaluation.gates.find((g) => g.id === 'QUORUM_AUDIT_LEDGER');
    const quorumStatus: GateStatus = quorumGate?.status ?? 'WARN';
    nodes.push({
      id: contract.financeApprover.graphNodeId,
      label: `${contract.financeApprover.displayName}`,
      kind: 'approver',
      status: quorumStatus,
      x: 756,
      y: 46,
      meta: `${contract.financeApprover.graphNodeId} · ${contract.financeApprover.role} · Quorum ${evaluation.independentApproverCount}/${evaluation.requiredQuorum}`
    });
    edges.push({
      from: ownerTeamId,
      to: contract.financeApprover.graphNodeId,
      label: `Quorum ${evaluation.independentApproverCount}/${evaluation.requiredQuorum}`,
      status: quorumStatus
    });
  }

  const unconsolidatedSpend = activeOverlaps
    .filter((o) => !o.consolidated)
    .reduce((sum, o) => sum + o.annualSpendUsd, 0);

  return {
    contractId: contract.contractId,
    rootVendorGraphId: contract.vendorGraphNodeId,
    overlapCount: activeOverlaps.filter((o) => !o.consolidated).length,
    duplicateSpendUsd: unconsolidatedSpend,
    seatWasteUsd: evaluation.seatWasteUsd,
    totalRecoverableUsd: evaluation.seatWasteUsd + unconsolidatedSpend,
    affectedDepartments,
    nodes,
    edges
  };
}
