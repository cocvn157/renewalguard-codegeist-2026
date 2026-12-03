---
name: renewalguard-governance-skill
description: Evaluate SaaS vendor renewals across 30/60/90-day auto-renewal opt-out clocks, license utilization and shadow-IT overlap, DPA/SOC2 legal SLAs, CFO/Procurement quorum, and deterministic SHA-256 audit receipts.
---

# RenewalGuard SaaS Renewal Governance Skill

Use this skill whenever a Finance Lead, Procurement Officer, IT Asset Manager, or Department Head asks whether an enterprise SaaS contract renewal is safe to approve, needs a non-destructive seat-reclamation What-If check, wants to inspect Teamwork Graph duplicate vendor overlap, or requests executing `approve_renewal`, `trigger_opt_out`, or `reclaim_idle_seats`.

## Mandatory Renewal Governance Rules

1. **Ground every decision in live tool output**:
   - Call `evaluate-renewal-gate` first to inspect all 4 hard gates (`NOTICE_OPTOUT_CLOCK`, `LICENSE_WASTE_OVERLAP`, `LEGAL_SECURITY_SLA`, and `QUORUM_AUDIT_LEDGER`).
   - Cite exact Jira procurement keys (e.g. `PROC-412`), Contract IDs (e.g. `RNW-2026-CRM-01`), USD waste/savings figures, and Teamwork Graph node URNs (`tg:vendor:...`, `tg:team:...`, `tg:user:...`).
2. **Non-destructive seat & vendor What-If simulation**:
   - Call `simulate-seat-reclaim` to test reclaiming idle licenses, consolidating duplicate department tools, sending opt-out notices before the lock deadline, refreshing SOC2 attestations, capping liability-cap variance, or adding independent CFO/Procurement quorum without mutating Forge storage.
3. **Verify Teamwork Graph ownership & shadow-IT overlap**:
   - Call `inspect-vendor-overlap` to trace overlapping vendor subscriptions, department owners, and recoverable annual spend before renewing.
4. **Enforce spend-tier quorum & requester separation of duties**:
   - Never allow a contract requester (`requester.accountId`) to solo-approve `approve_renewal` or bypass `2`-person (`<$100k`) / `3`-person (`>=$100k`) CFO/Procurement quorum.
5. **Deterministic MCP decision & SHA-256 audit receipts**:
   - Call `dispatch-renewal-decision` (`approve_renewal`, `trigger_opt_out`, or `reclaim_idle_seats`) only when explicitly asked to seal a governance decision into the FIPS 180-4 SHA-256 hash-chained receipt ledger.
