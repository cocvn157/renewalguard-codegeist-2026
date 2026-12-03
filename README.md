# RenewalGuard Forge — Atlassian Codegeist 2026 (Track 2: Business Teams)

**RenewalGuard Forge** is an Atlassian Forge Custom UI, Rovo Agent, Rovo Skill, Rovo MCP Server, and Teamwork Graph app that prevents silent SaaS auto-renewal rollovers, audits idle software licenses and cross-department shadow-IT overlap, enforces DPA/SOC2 Type II and liability-cap legal SLAs, and seals CFO/Procurement quorum decisions in a FIPS 180-4 SHA-256 hash-chained receipt ledger.

## Key Links
- **GitHub Repository:** https://github.com/cocvn157/renewalguard-codegeist-2026
- **Live Standalone Governance Desk (GitHub Pages):** https://cocvn157.github.io/renewalguard-codegeist-2026/
- **HD Demo Video (Direct CDN):** https://cdn.jsdelivr.net/gh/cocvn157/renewalguard-codegeist-2026@media/renewalguard-demo.mp4
- **Devpost Submission Packet:** [`DEVPOST_SUBMISSION.md`](DEVPOST_SUBMISSION.md)

## Four Hard Business Governance Gates
1. **Notice-Window & Auto-Renewal Opt-Out Clock (`NOTICE_OPTOUT_CLOCK`):** Tracks days remaining before contractual `30/60/90`-day cancellation deadlines and automatically flags missed deadlines that trigger unwanted `12/24`-month rollovers.
2. **License Utilization & Shadow-IT Waste (`LICENSE_WASTE_OVERLAP`):** Audits paid vs 30-day active seats, computes recoverable annual license waste (`USD`), and queries Teamwork Graph department ownership edges to expose duplicate SaaS tools.
3. **Legal Redline & Security Attestation SLA (`LEGAL_SECURITY_SLA`):** Validates signed DPA addendums, SOC2 Type II expiry windows, subprocessor locks, and liability-cap variance against corporate thresholds.
4. **CFO/Procurement Quorum & SHA-256 Ledger (`QUORUM_AUDIT_LEDGER`):** Enforces spend-tier quorum (`2` independent approvers under `$100k/yr`, `3` independent approvers at `$100k+/yr`), blocks requester solo self-approval, and seals every decision in a FIPS 180-4 SHA-256 hash chain stored in `@forge/kvs`.

## Forge Modules & Rovo MCP Tools
- `jira:issuePanel` (`renewalguard-issue-panel`) & `jira:globalPage` (`renewalguard-global-desk`)
- `rovo:agent` (`renewalguard-procurement-copilot`) + `rovo:skill` (`renewalguard-governance-skill`) + `rovo:mcp` (`renewalguard-mcp-server`)
- 4 Forge `action` tools:
  - `evaluate-renewal-gate`
  - `simulate-seat-reclaim`
  - `inspect-vendor-overlap`
  - `dispatch-renewal-decision` (`approve_renewal`, `trigger_opt_out`, `reclaim_idle_seats`)

## Quick Verification (PowerShell)
```powershell
npm.cmd install
npx.cmd tsc --noEmit
npm.cmd run test
npm.cmd run validate:manifest
npm.cmd run build
```

## Forge Deployment (90-Day Developer Site)
```powershell
forge login
forge register --name "RenewalGuard Forge"
forge deploy -e development
forge install --site <your-90day-site>.atlassian.net --product jira --environment development
```
