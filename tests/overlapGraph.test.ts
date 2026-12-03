import { describe, expect, it } from 'vitest';
import { verifyReceiptChain } from '../src/shared/decisionLedger';
import { cloneContracts, findContractByKeyOrId } from '../src/shared/fixtures';
import { buildVendorOverlapGraph } from '../src/shared/overlapGraph';
import { evaluateRenewalContract } from '../src/shared/renewalEngine';

describe('OverlapGraph — Teamwork Graph Vendor & Shadow-IT Topology', () => {
  it('builds depth-2 graph for Salesforce with 2 overlapping vendors and department owners', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const ev = evaluateRenewalContract(crm, [], verifyReceiptChain([]));
    const graph = buildVendorOverlapGraph(crm, ev, 2);

    expect(graph.overlapCount).toBe(2);
    expect(graph.duplicateSpendUsd).toBe(66600);
    expect(graph.seatWasteUsd).toBe(109200);
    expect(graph.totalRecoverableUsd).toBe(175800);
    expect(graph.affectedDepartments).toEqual([
      'Revenue Operations',
      'Growth Marketing',
      'Enterprise Sales'
    ]);
    expect(graph.nodes.some((n) => n.id === 'tg:vendor:hubspot-ent')).toBe(true);
    expect(graph.nodes.some((n) => n.id === 'tg:user:marcus-vance')).toBe(true);
  });

  it('reduces node count when depth=1 is requested', () => {
    const contracts = cloneContracts();
    const crm = findContractByKeyOrId(contracts, 'RNW-2026-CRM-01');
    const ev = evaluateRenewalContract(crm, [], verifyReceiptChain([]));
    const d1 = buildVendorOverlapGraph(crm, ev, 1);
    const d2 = buildVendorOverlapGraph(crm, ev, 2);

    expect(d1.nodes.length).toBeLessThan(d2.nodes.length);
    expect(d1.edges.length).toBeLessThan(d2.edges.length);
    expect(d1.nodes.some((n) => n.kind === 'approver')).toBe(false);
  });

  it('renders clean zero-overlap node for Okta Workforce Identity', () => {
    const contracts = cloneContracts();
    const okta = findContractByKeyOrId(contracts, 'RNW-2026-SEC-03');
    const ev = evaluateRenewalContract(okta, [], verifyReceiptChain([]));
    const graph = buildVendorOverlapGraph(okta, ev, 2);

    expect(graph.overlapCount).toBe(0);
    expect(graph.duplicateSpendUsd).toBe(0);
    expect(graph.nodes.some((n) => n.id === 'overlap:none' && n.status === 'PASS')).toBe(true);
  });

  it('marks consolidated overlapping vendors as PASS and excludes them from duplicateSpendUsd', () => {
    const contracts = cloneContracts();
    const obs = findContractByKeyOrId(contracts, 'RNW-2026-OBS-02');
    obs.overlappingVendors[0].consolidated = true;
    const ev = evaluateRenewalContract(obs, [], verifyReceiptChain([]));
    const graph = buildVendorOverlapGraph(obs, ev, 2);

    expect(graph.overlapCount).toBe(0);
    expect(graph.duplicateSpendUsd).toBe(0);
    const ovNode = graph.nodes.find((n) => n.id === 'tg:vendor:newrelic-apm');
    expect(ovNode?.status).toBe('PASS');
  });

  it('keeps all SVG coordinates within the 940x300 viewBox', () => {
    const contracts = cloneContracts();
    for (const contract of contracts) {
      const ev = evaluateRenewalContract(contract, [], verifyReceiptChain([]));
      const graph = buildVendorOverlapGraph(contract, ev, 2);
      for (const node of graph.nodes) {
        expect(node.x).toBeGreaterThanOrEqual(0);
        expect(node.x + 164).toBeLessThanOrEqual(940);
        expect(node.y).toBeGreaterThanOrEqual(0);
        expect(node.y + 52).toBeLessThanOrEqual(300);
      }
    }
  });

  it('maps Figma + Miro overlap correctly for Design Systems', () => {
    const contracts = cloneContracts();
    const figma = findContractByKeyOrId(contracts, 'PROC-431');
    const ev = evaluateRenewalContract(figma, [], verifyReceiptChain([]));
    const graph = buildVendorOverlapGraph(figma, ev, 2);

    expect(graph.rootVendorGraphId).toBe('tg:vendor:figma-org');
    expect(graph.overlapCount).toBe(1);
    expect(graph.duplicateSpendUsd).toBe(14400);
    expect(graph.affectedDepartments).toContain('Product Management');
  });
});
