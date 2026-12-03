import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

import { tamperReceiptForDrill, verifyReceiptChain } from '../shared/decisionLedger';
import { buildVendorOverlapGraph } from '../shared/overlapGraph';
import type {
  DecisionReceiptEntry,
  GateStatus,
  McpDecisionCommand,
  McpToolExecutionResult,
  McpToolName,
  OverlapGraphNode,
  RenewalContractRecord,
  RenewalEvaluation,
  RenewalVerdict,
  WhatIfReclaimInput,
  WhatIfReclaimResult,
  WorkspaceState
} from '../shared/types';
import {
  executeMcpToolCall,
  fetchWorkspaceState,
  generateRenewalBrief,
  runSeatReclaimSimulation,
  submitRenewalDecision
} from './bridgeClient';

type TabKey = 'gates' | 'overlap' | 'rovo';

interface AppState {
  workspace: WorkspaceState | null;
  activeTab: TabKey;
  selectedContractId: string;
  whatIfInput: WhatIfReclaimInput;
  whatIfResult: WhatIfReclaimResult | null;
  overlapDepth: 1 | 2;
  selectedNodeId: string | null;
  mcpTool: McpToolName;
  mcpResult: McpToolExecutionResult | null;
  decisionCommand: McpDecisionCommand;
  actorId: string;
  rationale: string;
  postJiraComment: boolean;
  decisionFeedback: { ok: boolean; text: string } | null;
  tamperDrillActive: boolean;
  tamperedLedger: DecisionReceiptEntry[] | null;
  exportFormat: 'markdown' | 'adf' | null;
  exportText: string;
}

const state: AppState = {
  workspace: null,
  activeTab: 'gates',
  selectedContractId: 'RNW-2026-CRM-01',
  whatIfInput: {},
  whatIfResult: null,
  overlapDepth: 2,
  selectedNodeId: null,
  mcpTool: 'evaluate-renewal-gate',
  mcpResult: null,
  decisionCommand: 'trigger_opt_out',
  actorId: 'usr-proc-claire',
  rationale:
    'Verified 30/60/90-day opt-out window, idle seat reclamation, and independent Finance/Procurement quorum.',
  postJiraComment: false,
  decisionFeedback: null,
  tamperDrillActive: false,
  tamperedLedger: null,
  exportFormat: null,
  exportText: ''
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

type IconName =
  | 'shield'
  | 'clock'
  | 'layers'
  | 'scale'
  | 'lock'
  | 'sliders'
  | 'network'
  | 'terminal'
  | 'check'
  | 'alert'
  | 'file'
  | 'rotate';

function iconSvg(name: IconName): string {
  const paths: Record<IconName, string> = {
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    sliders: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
    network: '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
    terminal: '<path d="m4 17 6-6-6-6"/><path d="M12 19h8"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'
  };
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}

function formatUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

function statusBadgeClass(status: GateStatus): string {
  if (status === 'PASS') return 'badge-pass';
  if (status === 'WARN') return 'badge-warn';
  return 'badge-fail';
}

function statusFillClass(status: GateStatus): string {
  if (status === 'PASS') return 'pass';
  if (status === 'WARN') return 'warn';
  return 'fail';
}

function verdictBadgeClass(verdict: RenewalVerdict): string {
  if (verdict === 'READY_TO_RENEW') return 'badge-pass';
  if (verdict === 'REVIEW_RECLAIM_SEATS') return 'badge-warn';
  return 'badge-fail';
}

function verdictLabel(verdict: RenewalVerdict): string {
  if (verdict === 'READY_TO_RENEW') return 'Ready to renew';
  if (verdict === 'REVIEW_RECLAIM_SEATS') return 'Reclaim seats before sign-off';
  return 'Blocked — hold / opt out';
}

function getActiveBundle(): {
  contract: RenewalContractRecord;
  evaluation: RenewalEvaluation;
  ledger: DecisionReceiptEntry[];
} {
  const ws = state.workspace!;
  const contract =
    ws.contracts.find((c) => c.contractId === state.selectedContractId) ?? ws.contracts[0];
  const evaluation = ws.evaluations[contract.contractId];
  const ledger = ws.receipts[contract.contractId] ?? [];
  return { contract, evaluation, ledger };
}

function renderTopbar(contract: RenewalContractRecord): string {
  const ws = state.workspace!;
  const options = ws.contracts
    .map(
      (c) =>
        `<option value="${escapeHtml(c.contractId)}" ${c.contractId === contract.contractId ? 'selected' : ''}>${escapeHtml(c.jiraIssueKey)} · ${escapeHtml(c.vendorName)} (${formatUsd(c.annualSpendUsd)})</option>`
    )
    .join('');

  return `
    <header class="topbar">
      <div class="brand-group">
        <div class="brand-mark">${iconSvg('shield')}</div>
        <div>
          <div class="brand-title-row">
            <h1 class="brand-title">RenewalGuard Forge</h1>
            <span class="badge ${ws.mode === 'forge-live' ? 'badge-accent' : 'badge-neutral'}">
              ${ws.mode === 'forge-live' ? 'Forge Jira runtime' : 'Standalone governance desk'}
            </span>
          </div>
          <p class="brand-subtitle">SaaS renewal opt-out clock, license waste audit, and CFO quorum ledger</p>
        </div>
      </div>
      <div class="header-controls">
        <label class="field-label" for="contractSelect">Active renewal</label>
        <select id="contractSelect" class="contract-select tabular">${options}</select>
      </div>
    </header>
  `;
}

function renderTabs(): string {
  const tabs: { key: TabKey; label: string; icon: IconName }[] = [
    { key: 'gates', label: 'Renewal gates & What-If', icon: 'sliders' },
    { key: 'overlap', label: 'Teamwork Graph & overlap', icon: 'network' },
    { key: 'rovo', label: 'Rovo MCP & SHA-256 ledger', icon: 'terminal' }
  ];

  return `
    <nav class="tab-bar" aria-label="RenewalGuard sections">
      ${tabs
        .map(
          (t) =>
            `<button type="button" class="tab-btn ${state.activeTab === t.key ? 'active' : ''}" data-tab="${t.key}">
              ${iconSvg(t.icon)}
              <span>${escapeHtml(t.label)}</span>
            </button>`
        )
        .join('')}
    </nav>
  `;
}

function renderOverview(
  contract: RenewalContractRecord,
  evaluation: RenewalEvaluation
): string {
  const optOutClockText =
    evaluation.daysUntilOptOutDeadline <= 0
      ? `${Math.abs(evaluation.daysUntilOptOutDeadline)}d overdue`
      : `${evaluation.daysUntilOptOutDeadline}d left`;

  const blockersHtml =
    evaluation.hardBlockers.length > 0
      ? `
      <div class="blocker-banner" role="alert">
        <div class="blocker-heading">
          ${iconSvg('alert')}
          <span>${evaluation.hardBlockers.length} hard governance blocker${evaluation.hardBlockers.length === 1 ? '' : 's'} active</span>
        </div>
        <ul class="blocker-list">
          ${evaluation.hardBlockers.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      </div>
    `
      : '';

  return `
    <section class="overview-grid">
      <div class="card card-compact">
        <div class="brand-title-row">
          <span class="badge ${verdictBadgeClass(evaluation.verdict)}">${escapeHtml(verdictLabel(evaluation.verdict))}</span>
          <span class="badge badge-neutral mono">${escapeHtml(contract.jiraIssueKey)}</span>
          <span class="badge badge-neutral mono">${escapeHtml(contract.contractId)}</span>
        </div>
        <h2 class="dossier-title">${escapeHtml(contract.vendorName)}</h2>
        <div class="dossier-meta">
          <span>Owner: <strong>${escapeHtml(contract.ownerTeamName)}</strong></span>
          <span>Requester: <strong>${escapeHtml(contract.requester.displayName)}</strong></span>
          <span>Renewal: <strong class="tabular">${escapeHtml(contract.noticeSpec.renewalDateUtc.slice(0, 10))}</strong></span>
          <span>Readiness: <strong class="tabular">${evaluation.readinessScore}/100</strong></span>
        </div>
      </div>

      <div class="card card-compact">
        <div class="stat-label">Annual contract spend</div>
        <div class="stat-value tabular">${formatUsd(contract.annualSpendUsd)}</div>
        <div class="stat-sub tabular">${contract.noticeSpec.autoRenewTermMonths}-mo term · ${contract.quorumSpec.spendTierLabel === 'TIER_1_EXEC_100K' ? 'Tier-1 CFO' : 'Tier-2'}</div>
      </div>

      <div class="card card-compact">
        <div class="stat-label">Recoverable annual waste</div>
        <div class="stat-value tabular ${evaluation.totalRecoverableWasteUsd > 25000 ? 'fail' : evaluation.totalRecoverableWasteUsd > 0 ? 'warn' : 'pass'}">${formatUsd(evaluation.totalRecoverableWasteUsd)}</div>
        <div class="stat-sub tabular">${evaluation.idleSeats} idle seats + ${contract.overlappingVendors.filter((v) => !v.consolidated).length} overlap</div>
      </div>

      <div class="card card-compact">
        <div class="stat-label">Opt-out notice clock</div>
        <div class="stat-value tabular ${evaluation.autoRenewLocked ? 'fail' : evaluation.daysUntilOptOutDeadline <= 14 ? 'warn' : 'pass'}">${escapeHtml(optOutClockText)}</div>
        <div class="stat-sub tabular">${contract.noticeSpec.noticeWindowDays}d notice · due ${contract.noticeSpec.noticeDeadlineUtc.slice(0, 10)}</div>
      </div>

      <div class="card card-compact">
        <div class="stat-label">Independent quorum</div>
        <div class="stat-value tabular ${evaluation.independentApproverCount >= evaluation.requiredQuorum ? 'pass' : 'accent'}">${evaluation.independentApproverCount}/${evaluation.requiredQuorum}</div>
        <div class="stat-sub">Solo requester blocked</div>
      </div>
    </section>
    ${blockersHtml}
  `;
}

function gateIcon(gateId: string): IconName {
  if (gateId === 'NOTICE_OPTOUT_CLOCK') return 'clock';
  if (gateId === 'LICENSE_WASTE_OVERLAP') return 'layers';
  if (gateId === 'LEGAL_SECURITY_SLA') return 'scale';
  return 'lock';
}

function renderGatesTab(
  contract: RenewalContractRecord,
  evaluation: RenewalEvaluation
): string {
  const gateCards = evaluation.gates
    .map((g) => {
      const pct = Math.round((g.score / g.weight) * 100);
      return `
        <article class="card gate-card">
          <div class="gate-top">
            <div class="gate-name">
              ${iconSvg(gateIcon(g.id))}
              <span>${escapeHtml(g.title)}</span>
            </div>
            <span class="badge ${statusBadgeClass(g.status)} tabular">${g.status} · ${g.score}/${g.weight}</span>
          </div>
          <div class="gate-score-row">
            <div class="progress-track">
              <div class="progress-fill ${statusFillClass(g.status)}" style="width: ${pct}%"></div>
            </div>
          </div>
          <div class="gate-summary">${escapeHtml(g.summary)}</div>
          <ul class="findings-list">
            ${g.findings.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
          </ul>
          <div class="remediation-box">
            <strong>Next step:</strong> ${escapeHtml(g.remediation)}
          </div>
        </article>
      `;
    })
    .join('');

  const maxIdle = Math.max(0, contract.licenseSpec.paidSeats - contract.licenseSpec.activeSeats30d);
  const sim = state.whatIfResult;
  const currentReclaim = state.whatIfInput.reclaimIdleSeats ?? 0;

  return `
    <div class="section-grid-2">
      ${gateCards}
    </div>

    <section class="card" style="margin-top: 16px;">
      <div class="section-header">
        <div>
          <h3 class="section-title">${iconSvg('sliders')}<span>Non-destructive seat reclamation &amp; contract What-If simulator</span></h3>
          <p class="section-desc">Test seat rightsizing, overlapping SaaS consolidation, opt-out filing, and quorum sign-offs before sealing a decision.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" id="runSimBtn" class="btn btn-primary btn-sm">Run What-If evaluation</button>
          <button type="button" id="resetSimBtn" class="btn btn-sm">${iconSvg('rotate')}<span>Reset</span></button>
        </div>
      </div>

      <div class="sim-grid">
        <div class="field-group">
          <label class="field-label" for="simReclaimSeats">Reclaim idle paid seats (0 to ${maxIdle} available)</label>
          <input id="simReclaimSeats" class="input-field tabular" type="number" min="0" max="${maxIdle}" value="${currentReclaim}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="simSoc2Days">Refresh SOC2 Type II validity (days remaining)</label>
          <input id="simSoc2Days" class="input-field tabular" type="number" min="0" max="365" placeholder="e.g. 180" value="${state.whatIfInput.updateSoc2ExpiryDays ?? ''}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="simLiabilityPct">Negotiated liability-cap variance (%)</label>
          <input id="simLiabilityPct" class="input-field tabular" type="number" min="0" max="50" placeholder="e.g. 8" value="${state.whatIfInput.capLiabilityVariancePct ?? ''}" />
        </div>
        <div class="field-group" style="justify-content: flex-end;">
          <label class="checkbox-row">
            <input type="checkbox" id="simOptOut" ${state.whatIfInput.submitOptOutNotice ? 'checked' : ''} />
            <span>File written auto-renewal opt-out notice</span>
          </label>
        </div>
        <label class="checkbox-row">
          <input type="checkbox" id="simConsolidate" ${state.whatIfInput.consolidateOverlapVendor ? 'checked' : ''} />
          <span>Consolidate Teamwork Graph overlapping vendors</span>
        </label>
        <label class="checkbox-row">
          <input type="checkbox" id="simAddQuorum" ${state.whatIfInput.addIndependentQuorumSignoff ? 'checked' : ''} />
          <span>Add independent Finance / Procurement quorum sign-off</span>
        </label>
      </div>

      ${
        sim
          ? `
        <div class="sim-compare">
          <div>
            <div class="stat-label">Readiness score delta</div>
            <div class="stat-value tabular ${sim.scoreDelta > 0 ? 'pass' : 'accent'}">${sim.before.readinessScore} -> ${sim.after.readinessScore}/100</div>
            <div class="stat-sub tabular">${sim.scoreDelta >= 0 ? `+${sim.scoreDelta}` : sim.scoreDelta} points</div>
          </div>
          <div>
            <div class="stat-label">Projected verdict</div>
            <div style="margin-top: 8px;"><span class="badge ${verdictBadgeClass(sim.after.verdict)}">${escapeHtml(verdictLabel(sim.after.verdict))}</span></div>
            <div class="stat-sub mono" style="margin-top: 6px;">Recommended: ${escapeHtml(sim.after.recommendedCommand)}</div>
          </div>
          <div>
            <div class="stat-label">Annual spend recovered</div>
            <div class="stat-value tabular pass">${formatUsd(sim.wasteSavedUsd)}/yr</div>
            <div class="stat-sub">${sim.appliedActions.length} remediation(s) applied</div>
          </div>
        </div>
      `
          : ''
      }
    </section>
  `;
}

function nodeColors(status: GateStatus): { fill: string; stroke: string; badge: string } {
  if (status === 'PASS') return { fill: '#ECFDF5', stroke: '#15803D', badge: '#15803D' };
  if (status === 'WARN') return { fill: '#FFFBEB', stroke: '#B45309', badge: '#B45309' };
  return { fill: '#FEF2F2', stroke: '#B91C1C', badge: '#B91C1C' };
}

function renderOverlapTab(
  contract: RenewalContractRecord,
  evaluation: RenewalEvaluation
): string {
  const overlap = buildVendorOverlapGraph(contract, evaluation, state.overlapDepth);
  const selectedNode: OverlapGraphNode =
    overlap.nodes.find((n) => n.id === state.selectedNodeId) ?? overlap.nodes[1] ?? overlap.nodes[0];

  const nodeMap = new Map(overlap.nodes.map((n) => [n.id, n]));
  const boxWidth = 164;
  const boxHeight = 52;

  const edgesSvg = overlap.edges
    .map((e) => {
      const from = nodeMap.get(e.from);
      const to = nodeMap.get(e.to);
      if (!from || !to) return '';
      const x1 = from.x + boxWidth;
      const y1 = from.y + boxHeight / 2;
      const x2 = to.x;
      const y2 = to.y + boxHeight / 2;
      const midX = Math.round((x1 + x2) / 2);
      const midY = Math.round((y1 + y2) / 2) - 6;
      const stroke =
        e.status === 'PASS' ? '#15803D' : e.status === 'WARN' ? '#B45309' : '#B91C1C';

      return `
        <g>
          <path d="M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-opacity="0.7" />
          <rect x="${midX - 42}" y="${midY - 9}" width="84" height="16" rx="4" fill="#FFFFFF" stroke="#E5E2DA" />
          <text x="${midX}" y="${midY + 2}" text-anchor="middle" font-size="10" font-family="IBM Plex Mono, monospace" fill="#57534E">${escapeHtml(e.label)}</text>
        </g>
      `;
    })
    .join('');

  const nodesSvg = overlap.nodes
    .map((n) => {
      const colors = nodeColors(n.status);
      const isSelected = selectedNode && n.id === selectedNode.id;
      const shortLabel = n.label.length > 20 ? `${n.label.slice(0, 18)}..` : n.label;
      return `
        <g class="graph-node" data-node-id="${escapeHtml(n.id)}">
          <rect x="${n.x}" y="${n.y}" width="${boxWidth}" height="${boxHeight}" rx="8" fill="${colors.fill}" stroke="${isSelected ? '#1D4ED8' : colors.stroke}" stroke-width="${isSelected ? '2.25' : '1.25'}" />
          <text x="${n.x + 10}" y="${n.y + 20}" font-size="11" font-weight="600" font-family="IBM Plex Sans, sans-serif" fill="#1C1917">${escapeHtml(shortLabel)}</text>
          <text x="${n.x + 10}" y="${n.y + 38}" font-size="10" font-family="IBM Plex Mono, monospace" fill="${colors.badge}">${escapeHtml(n.kind)} · ${n.status}</text>
        </g>
      `;
    })
    .join('');

  const overlapRows =
    contract.overlappingVendors.length === 0
      ? `<tr><td colspan="5" style="color:var(--ink-muted);">No duplicate SaaS subscriptions mapped in Teamwork Graph for ${escapeHtml(contract.vendorName)}.</td></tr>`
      : contract.overlappingVendors
          .map(
            (v) => `
          <tr>
            <td><strong>${escapeHtml(v.vendorName)}</strong><div class="mono" style="color:var(--ink-muted);">${escapeHtml(v.graphNodeId)}</div></td>
            <td>${escapeHtml(v.department)}<div style="font-size:12px;color:var(--ink-muted);">Owner: ${escapeHtml(v.ownerName)}</div></td>
            <td class="tabular">${v.activeUsers} users</td>
            <td class="tabular">${formatUsd(v.annualSpendUsd)}/yr</td>
            <td><span class="badge ${v.consolidated ? 'badge-pass' : 'badge-fail'}">${v.consolidated ? 'Consolidated' : 'Duplicate spend'}</span></td>
          </tr>
        `
          )
          .join('');

  return `
    <div class="split-wide-left">
      <section class="card">
        <div class="section-header">
          <div>
            <h3 class="section-title">${iconSvg('network')}<span>Teamwork Graph SaaS ownership &amp; shadow-IT overlap</span></h3>
            <p class="section-desc">Click any node to inspect its Teamwork Graph URN, owning department, and recoverable spend.</p>
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-sm ${state.overlapDepth === 1 ? 'btn-primary' : ''}" data-depth="1">Depth 1</button>
            <button type="button" class="btn btn-sm ${state.overlapDepth === 2 ? 'btn-primary' : ''}" data-depth="2">Depth 2</button>
          </div>
        </div>
        <div class="svg-frame">
          <svg class="svg-canvas" viewBox="0 0 940 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Teamwork Graph SaaS overlap topology">
            ${edgesSvg}
            ${nodesSvg}
          </svg>
        </div>
      </section>

      <aside class="card">
        <div class="section-header">
          <h3 class="section-title">${iconSvg('file')}<span>Teamwork Graph node inspector</span></h3>
          <span class="badge ${statusBadgeClass(selectedNode.status)}">${selectedNode.status}</span>
        </div>
        <div class="field-group">
          <div class="stat-label">Selected node</div>
          <div style="font-size:16px;font-weight:600;">${escapeHtml(selectedNode.label)}</div>
          <div class="mono" style="color:var(--accent);">${escapeHtml(selectedNode.id)}</div>
        </div>
        <div class="remediation-box" style="margin-top:12px;">
          ${escapeHtml(selectedNode.meta)}
        </div>
        <div style="margin-top:16px; display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <div class="stat-label">Idle seat waste</div>
            <div class="stat-value tabular" style="font-size:18px;">${formatUsd(overlap.seatWasteUsd)}/yr</div>
          </div>
          <div>
            <div class="stat-label">Duplicate SaaS</div>
            <div class="stat-value tabular" style="font-size:18px;">${formatUsd(overlap.duplicateSpendUsd)}/yr</div>
          </div>
        </div>
        <div style="margin-top:12px;">
          <div class="stat-label">Affected departments (${overlap.affectedDepartments.length})</div>
          <div style="margin-top:6px; display:flex; flex-wrap:wrap; gap:6px;">
            ${overlap.affectedDepartments.map((d) => `<span class="badge badge-neutral">${escapeHtml(d)}</span>`).join('')}
          </div>
        </div>
      </aside>
    </div>

    <section class="card" style="margin-top:16px;">
      <div class="section-header">
        <div>
          <h3 class="section-title">${iconSvg('layers')}<span>Department SaaS overlap register</span></h3>
          <p class="section-desc">Cross-team subscriptions flagged by Teamwork Graph ownership edges.</p>
        </div>
        <span class="badge badge-neutral tabular">Total recoverable: ${formatUsd(overlap.totalRecoverableUsd)}/yr</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Overlapping vendor</th>
              <th>Department &amp; owner</th>
              <th>Active users</th>
              <th>Annual spend</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${overlapRows}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderRovoTab(
  contract: RenewalContractRecord,
  evaluation: RenewalEvaluation,
  ledger: DecisionReceiptEntry[]
): string {
  const effectiveLedger =
    state.tamperDrillActive && state.tamperedLedger ? state.tamperedLedger : ledger;
  const verification = verifyReceiptChain(effectiveLedger);

  const actorOptions = [
    {
      id: contract.procurementLead.accountId,
      label: `${contract.procurementLead.displayName} (${contract.procurementLead.role})`
    },
    {
      id: contract.financeApprover.accountId,
      label: `${contract.financeApprover.displayName} (${contract.financeApprover.role})`
    },
    {
      id: contract.legalCounsel.accountId,
      label: `${contract.legalCounsel.displayName} (${contract.legalCounsel.role})`
    },
    {
      id: contract.requester.accountId,
      label: `${contract.requester.displayName} (Requester — blocked from solo approval)`
    }
  ];

  const mcpTools: { value: McpToolName; label: string }[] = [
    { value: 'evaluate-renewal-gate', label: 'evaluate-renewal-gate' },
    { value: 'simulate-seat-reclaim', label: 'simulate-seat-reclaim' },
    { value: 'inspect-vendor-overlap', label: 'inspect-vendor-overlap' },
    { value: 'dispatch-renewal-decision', label: 'dispatch-renewal-decision' }
  ];

  const receiptsHtml =
    effectiveLedger.length === 0
      ? `<div style="font-size:13px; color:var(--ink-muted);">No SHA-256 decision receipts sealed yet for ${escapeHtml(contract.contractId)}.</div>`
      : effectiveLedger
          .slice()
          .reverse()
          .map(
            (r) => `
          <div class="receipt-item">
            <div class="receipt-head">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="badge badge-neutral mono">#${r.seq}</span>
                <strong>${escapeHtml(r.decisionCommand)}</strong>
                <span class="badge ${verdictBadgeClass(r.verdict)}">${escapeHtml(r.verdict)}</span>
              </div>
              <span class="mono" style="color:var(--ink-muted);">${escapeHtml(r.recordedAtUtc)}</span>
            </div>
            <div style="font-size:13px; color:var(--ink-secondary);">${escapeHtml(r.rationale)}</div>
            <div class="mono" style="color:var(--ink-muted); font-size:11px;">
              Actor: ${escapeHtml(r.actorName)} (${escapeHtml(r.actorRole)}) · SHA-256: ${escapeHtml(r.hash.slice(0, 28))}...
            </div>
          </div>
        `
          )
          .join('');

  return `
    <div class="split-wide-left">
      <section class="card">
        <div class="section-header">
          <div>
            <h3 class="section-title">${iconSvg('terminal')}<span>Rovo Procurement Co-Pilot &amp; MCP server inspector</span></h3>
            <p class="section-desc">Execute Forge Rovo MCP tools with 5-step grounded reasoning traces and Jira/Confluence/Teamwork Graph citations.</p>
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <select id="mcpToolSelect" class="select-field mono">
            ${mcpTools
              .map(
                (t) =>
                  `<option value="${t.value}" ${state.mcpTool === t.value ? 'selected' : ''}>${t.label}</option>`
              )
              .join('')}
          </select>
          <button type="button" id="runMcpBtn" class="btn btn-primary btn-sm">Invoke Rovo MCP tool</button>
        </div>

        ${
          state.mcpResult
            ? `
          <div style="margin-top:14px;">
            <div class="feedback-bar ${state.mcpResult.ok ? 'ok' : 'err'}">
              ${escapeHtml(state.mcpResult.summary)}
            </div>
            <div style="margin-top:12px;">
              <div class="stat-label">Grounded reasoning trace</div>
              <ol class="trace-list">
                ${state.mcpResult.reasoningTrace.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
              </ol>
            </div>
            <div style="margin-top:12px; display:flex; flex-wrap:wrap; gap:6px;">
              ${state.mcpResult.citations.jiraKeys.map((k) => `<span class="badge badge-accent mono">${escapeHtml(k)}</span>`).join('')}
              ${state.mcpResult.citations.confluenceIds.map((c) => `<span class="badge badge-neutral mono">${escapeHtml(c)}</span>`).join('')}
              ${state.mcpResult.citations.teamworkGraphNodes.slice(0, 4).map((g) => `<span class="badge badge-neutral mono">${escapeHtml(g)}</span>`).join('')}
            </div>
            <pre class="code-block">${escapeHtml(JSON.stringify(state.mcpResult.data, null, 2).slice(0, 2000))}</pre>
          </div>
        `
            : `<div class="remediation-box" style="margin-top:12px;">Select any MCP tool above and click <strong>Invoke Rovo MCP tool</strong> to inspect live Forge output.</div>`
        }
      </section>

      <section class="card">
        <div class="section-header">
          <div>
            <h3 class="section-title">${iconSvg('lock')}<span>Seal governance decision (SHA-256)</span></h3>
            <p class="section-desc">Enforces spend-tier quorum (${evaluation.independentApproverCount}/${evaluation.requiredQuorum}) and blocks solo requester self-approval.</p>
          </div>
        </div>

        <div class="field-group">
          <label class="field-label" for="decisionCmdSelect">MCP decision command</label>
          <select id="decisionCmdSelect" class="select-field mono">
            <option value="trigger_opt_out" ${state.decisionCommand === 'trigger_opt_out' ? 'selected' : ''}>trigger_opt_out</option>
            <option value="reclaim_idle_seats" ${state.decisionCommand === 'reclaim_idle_seats' ? 'selected' : ''}>reclaim_idle_seats</option>
            <option value="approve_renewal" ${state.decisionCommand === 'approve_renewal' ? 'selected' : ''}>approve_renewal</option>
          </select>
        </div>

        <div class="field-group" style="margin-top:10px;">
          <label class="field-label" for="actorSelect">Approver / operator</label>
          <select id="actorSelect" class="select-field">
            ${actorOptions
              .map(
                (a) =>
                  `<option value="${escapeHtml(a.id)}" ${state.actorId === a.id ? 'selected' : ''}>${escapeHtml(a.label)}</option>`
              )
              .join('')}
          </select>
        </div>

        <div class="field-group" style="margin-top:10px;">
          <label class="field-label" for="rationaleInput">Audit rationale</label>
          <textarea id="rationaleInput" class="textarea-field">${escapeHtml(state.rationale)}</textarea>
        </div>

        <label class="checkbox-row" style="margin-top:10px;">
          <input type="checkbox" id="postJiraCheck" ${state.postJiraComment ? 'checked' : ''} />
          <span>Post Jira ADF v1 summary comment on ${escapeHtml(contract.jiraIssueKey)}</span>
        </label>

        <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" id="dispatchDecisionBtn" class="btn btn-primary btn-sm">Seal SHA-256 receipt</button>
          <button type="button" id="exportMdBtn" class="btn btn-sm">Export Markdown</button>
          <button type="button" id="exportAdfBtn" class="btn btn-sm">Export Jira ADF v1</button>
        </div>

        ${
          state.decisionFeedback
            ? `<div class="feedback-bar ${state.decisionFeedback.ok ? 'ok' : 'err'}">${escapeHtml(state.decisionFeedback.text)}</div>`
            : ''
        }

        ${
          state.exportFormat
            ? `<pre class="code-block">${escapeHtml(state.exportText)}</pre>`
            : ''
        }
      </section>
    </div>

    <section class="card" style="margin-top:16px;">
      <div class="section-header">
        <div>
          <h3 class="section-title">${iconSvg('check')}<span>FIPS 180-4 SHA-256 decision receipt ledger</span></h3>
          <p class="section-desc">${escapeHtml(verification.reason)}</p>
        </div>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <span class="badge ${verification.valid ? 'badge-pass' : 'badge-fail'}">
            ${verification.valid ? 'Chain verified' : `Tamper detected at #${verification.brokenAtSeq ?? '?'}`}
          </span>
          ${
            state.tamperDrillActive
              ? `<button type="button" id="restoreLedgerBtn" class="btn btn-sm">Restore untampered ledger</button>`
              : `<button type="button" id="tamperDrillBtn" class="btn btn-danger btn-sm">Run tamper detection drill</button>`
          }
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:8px;">
        ${receiptsHtml}
      </div>
    </section>
  `;
}

function render(): void {
  const root = document.getElementById('app');
  if (!root || !state.workspace) return;

  const { contract, evaluation, ledger } = getActiveBundle();

  let tabBody = '';
  if (state.activeTab === 'gates') {
    tabBody = renderGatesTab(contract, evaluation);
  } else if (state.activeTab === 'overlap') {
    tabBody = renderOverlapTab(contract, evaluation);
  } else {
    tabBody = renderRovoTab(contract, evaluation, ledger);
  }

  root.innerHTML = `
    <div class="app-shell">
      ${renderTopbar(contract)}
      ${renderTabs()}
      ${renderOverview(contract, evaluation)}
      ${tabBody}
      <footer class="app-footer">
        <span>RenewalGuard Forge · Atlassian Forge Custom UI + Rovo Agent + MCP Server + Teamwork Graph</span>
        <span class="mono">Contract ${escapeHtml(contract.contractId)} · ${escapeHtml(contract.confluenceContractPageId)}</span>
      </footer>
    </div>
  `;

  bindEvents(contract);
}

function resolveActorMeta(contract: RenewalContractRecord, actorId: string): {
  actorName: string;
  actorRole: string;
} {
  const people = [
    contract.procurementLead,
    contract.financeApprover,
    contract.legalCounsel,
    contract.requester
  ];
  const found = people.find((p) => p.accountId === actorId) ?? contract.procurementLead;
  return { actorName: found.displayName, actorRole: found.role };
}

function bindEvents(contract: RenewalContractRecord): void {
  const contractSelect = document.getElementById('contractSelect') as HTMLSelectElement | null;
  contractSelect?.addEventListener('change', async () => {
    state.selectedContractId = contractSelect.value;
    state.whatIfInput = {};
    state.whatIfResult = null;
    state.selectedNodeId = null;
    state.mcpResult = null;
    state.decisionFeedback = null;
    state.tamperDrillActive = false;
    state.tamperedLedger = null;
    state.exportFormat = null;
    state.workspace = await fetchWorkspaceState(state.selectedContractId);
    render();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab as TabKey;
      render();
    });
  });

  document.getElementById('runSimBtn')?.addEventListener('click', async () => {
    const seatsRaw = (document.getElementById('simReclaimSeats') as HTMLInputElement | null)?.value;
    const soc2Raw = (document.getElementById('simSoc2Days') as HTMLInputElement | null)?.value;
    const liabRaw = (document.getElementById('simLiabilityPct') as HTMLInputElement | null)?.value;

    const input: WhatIfReclaimInput = {
      reclaimIdleSeats: seatsRaw && Number(seatsRaw) > 0 ? Number(seatsRaw) : undefined,
      updateSoc2ExpiryDays: soc2Raw && Number(soc2Raw) > 0 ? Number(soc2Raw) : undefined,
      capLiabilityVariancePct:
        liabRaw !== undefined && liabRaw !== '' ? Number(liabRaw) : undefined,
      submitOptOutNotice: Boolean(
        (document.getElementById('simOptOut') as HTMLInputElement | null)?.checked
      ),
      consolidateOverlapVendor: Boolean(
        (document.getElementById('simConsolidate') as HTMLInputElement | null)?.checked
      ),
      addIndependentQuorumSignoff: Boolean(
        (document.getElementById('simAddQuorum') as HTMLInputElement | null)?.checked
      )
    };
    state.whatIfInput = input;
    state.whatIfResult = await runSeatReclaimSimulation(contract.contractId, input);
    render();
  });

  document.getElementById('resetSimBtn')?.addEventListener('click', () => {
    state.whatIfInput = {};
    state.whatIfResult = null;
    render();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-depth]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.overlapDepth = btn.dataset.depth === '1' ? 1 : 2;
      render();
    });
  });

  document.querySelectorAll<SVGGElement>('[data-node-id]').forEach((node) => {
    node.addEventListener('click', () => {
      state.selectedNodeId = node.dataset.nodeId ?? null;
      render();
    });
  });

  const mcpSelect = document.getElementById('mcpToolSelect') as HTMLSelectElement | null;
  mcpSelect?.addEventListener('change', () => {
    state.mcpTool = mcpSelect.value as McpToolName;
  });

  document.getElementById('runMcpBtn')?.addEventListener('click', async () => {
    const args: Record<string, unknown> = {
      contractOrIssueKey: contract.contractId
    };
    if (state.mcpTool === 'simulate-seat-reclaim') {
      args.reclaimIdleSeats = Math.max(
        0,
        contract.licenseSpec.paidSeats - contract.licenseSpec.activeSeats30d
      );
      args.consolidateOverlapVendor = true;
      args.submitOptOutNotice = true;
    } else if (state.mcpTool === 'inspect-vendor-overlap') {
      args.maxDepth = state.overlapDepth;
    } else if (state.mcpTool === 'dispatch-renewal-decision') {
      const meta = resolveActorMeta(contract, state.actorId);
      args.decisionCommand = state.decisionCommand;
      args.actorId = state.actorId;
      args.actorName = meta.actorName;
      args.actorRole = meta.actorRole;
      args.rationale = state.rationale;
    }
    state.mcpResult = await executeMcpToolCall(state.mcpTool, args);
    state.workspace = await fetchWorkspaceState(contract.contractId);
    render();
  });

  const cmdSelect = document.getElementById('decisionCmdSelect') as HTMLSelectElement | null;
  cmdSelect?.addEventListener('change', () => {
    state.decisionCommand = cmdSelect.value as McpDecisionCommand;
  });

  const actorSelect = document.getElementById('actorSelect') as HTMLSelectElement | null;
  actorSelect?.addEventListener('change', () => {
    state.actorId = actorSelect.value;
  });

  const rationaleInput = document.getElementById('rationaleInput') as HTMLTextAreaElement | null;
  rationaleInput?.addEventListener('input', () => {
    state.rationale = rationaleInput.value;
  });

  const postJiraCheck = document.getElementById('postJiraCheck') as HTMLInputElement | null;
  postJiraCheck?.addEventListener('change', () => {
    state.postJiraComment = postJiraCheck.checked;
  });

  document.getElementById('dispatchDecisionBtn')?.addEventListener('click', async () => {
    const meta = resolveActorMeta(contract, state.actorId);
    const res = await submitRenewalDecision({
      contractOrIssueKey: contract.contractId,
      decisionCommand: state.decisionCommand,
      actorId: state.actorId,
      actorName: meta.actorName,
      actorRole: meta.actorRole,
      rationale: state.rationale,
      postJiraComment: state.postJiraComment
    });
    if (res.ok) {
      state.decisionFeedback = {
        ok: true,
        text: `Sealed receipt #${res.ledger.length} (${state.decisionCommand}) — SHA-256 ${res.verification.latestHash.slice(0, 16)}...`
      };
      state.tamperDrillActive = false;
      state.tamperedLedger = null;
      state.workspace = await fetchWorkspaceState(contract.contractId);
    } else {
      state.decisionFeedback = {
        ok: false,
        text: res.error ?? 'Decision dispatch rejected by governance policy.'
      };
    }
    render();
  });

  document.getElementById('exportMdBtn')?.addEventListener('click', async () => {
    const packet = await generateRenewalBrief(contract.contractId);
    state.exportFormat = 'markdown';
    state.exportText = packet.markdown;
    render();
  });

  document.getElementById('exportAdfBtn')?.addEventListener('click', async () => {
    const packet = await generateRenewalBrief(contract.contractId);
    state.exportFormat = 'adf';
    state.exportText = JSON.stringify(packet.adf, null, 2);
    render();
  });

  document.getElementById('tamperDrillBtn')?.addEventListener('click', () => {
    const currentLedger = state.workspace?.receipts[contract.contractId] ?? [];
    if (currentLedger.length === 0) {
      state.decisionFeedback = {
        ok: false,
        text: 'Seal at least 1 receipt before running the tamper detection drill.'
      };
    } else {
      state.tamperDrillActive = true;
      state.tamperedLedger = tamperReceiptForDrill(currentLedger);
    }
    render();
  });

  document.getElementById('restoreLedgerBtn')?.addEventListener('click', () => {
    state.tamperDrillActive = false;
    state.tamperedLedger = null;
    render();
  });
}

async function bootstrap(): Promise<void> {
  state.workspace = await fetchWorkspaceState(state.selectedContractId);
  state.selectedContractId = state.workspace.activeContractId;
  render();
}

void bootstrap();
