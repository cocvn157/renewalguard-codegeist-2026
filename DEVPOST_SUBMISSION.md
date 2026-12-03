# Atlassian Codegeist 2026 Submission — RenewalGuard Forge

- **App Name:** RenewalGuard Forge
- **Primary Track:** Track 2 — Apps for Business Teams (`$120,000` cash prize pool)
- **Bonus Categories Targeted (`$1,500` each):**
  - Best Rovo Agent & Skill (`rovo:agent` + `rovo:skill`)
  - Best Rovo MCP Server Integration (`rovo:mcp` + 4 Forge `action` modules)
  - Best Teamwork Graph Integration (`read:graph:issue:jira`, `read:graph:project:jira`, `read:graph:page:confluence`, `read:graph:team:atlassian`, `read:graph:user:atlassian`)
- **Submission Deadline:** December 23, 2026 (`03:00 VN`)

## Problem Statement

Enterprise Finance, Procurement, and Legal teams routinely lose hundreds of thousands of dollars every quarter when SaaS contracts silently roll over past `30/60/90`-day cancellation opt-out windows, departments pay for hundreds of idle seats alongside duplicate shadow-IT tools, expired SOC2 Type II attestations or risky liability caps slip into renewal signatures, or a single department requester attempts to self-approve a six-figure vendor contract without CFO/Procurement quorum.

## What RenewalGuard Forge Delivers

1. **Jira Issue Panel & Global Governance Desk (`RenewalGuard SaaS Renewal Gate` / `RenewalGuard Governance Desk`):**
   - Evaluates every SaaS renewal across 4 hard business gates (`NOTICE_OPTOUT_CLOCK`, `LICENSE_WASTE_OVERLAP`, `LEGAL_SECURITY_SLA`, `QUORUM_AUDIT_LEDGER`) into a deterministic `0–100` readiness score and actionable verdict (`READY_TO_RENEW`, `REVIEW_RECLAIM_SEATS`, `BLOCKED_HOLD_OPTOUT`).
2. **Non-Destructive Seat Reclamation & Contract What-If Simulator:**
   - Lets Finance and Procurement teams model reclaiming idle seats, consolidating overlapping department SaaS tools, filing written opt-out notices, refreshing SOC2 Type II validity, capping liability variance, and adding independent CFO/Legal quorum before signing.
3. **Teamwork Graph SaaS Ownership & Shadow-IT Overlap Explorer:**
   - Renders an interactive `940×300` SVG topology (`Contract -> SaaS Vendor -> Primary Owner / Duplicate Overlapping Tools -> Department Owners & CFO Approver`) with `Depth 1` / `Depth 2` toggle and per-node Teamwork Graph URN (`tg:vendor:...`, `tg:team:...`, `tg:user:...`) inspection.
4. **Rovo Agent (`RenewalGuard Procurement Co-Pilot`), Rovo Skill & MCP Server:**
   - Exposes 4 Forge actions (`evaluate-renewal-gate`, `simulate-seat-reclaim`, `inspect-vendor-overlap`, `dispatch-renewal-decision`) with 5-step grounded reasoning traces and Jira/Confluence/Teamwork Graph citations.
5. **Deterministic Decision Ledger (FIPS 180-4 SHA-256) & Jira ADF v1 Export:**
   - Executes `approve_renewal`, `trigger_opt_out`, or `reclaim_idle_seats`, enforces spend-tier quorum (`2` vs `3` independent approvers) and requester separation-of-duties, seals hash-chained receipts in `@forge/kvs`, includes a live Tamper Detection Drill, and exports Markdown or Jira ADF v1 packets.

## Forge Deployment Steps (Shared 90-Day Developer Site — PowerShell)

RenewalGuard Forge uses a synthetic placeholder app ID in `manifest.yml` (`ari:cloud:ecosystem::app/00000000-0000-4000-8000-000000000000`) and deploys cleanly alongside existing entries on your shared 90-day Atlassian developer site:

```powershell
# 1. Authenticate Forge CLI
forge login

# 2. Build Custom UI bundle, run 59 Vitest tests & Forge AST lint
npm.cmd run build
npm.cmd run test
npm.cmd run validate:manifest

# 3. Register a new Forge App ID into manifest.yml, deploy, and install into Jira
forge register --name "RenewalGuard Forge"
forge deploy -e development
forge install --site <your-90day-site>.atlassian.net --product jira --environment development
```

## Links

- **GitHub Repository:** https://github.com/cocvn157/renewalguard-codegeist-2026
- **Live Standalone App (GitHub Pages):** https://cocvn157.github.io/renewalguard-codegeist-2026/
- **HD Demo Video (Direct CDN):** https://cdn.jsdelivr.net/gh/cocvn157/renewalguard-codegeist-2026@media/renewalguard-demo.mp4
