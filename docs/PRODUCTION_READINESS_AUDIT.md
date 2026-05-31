# LaunchForge Production Readiness Audit

Date: 2026-05-31

## Scope

This pass hardens the existing Phase 1-16 product without adding a new product module. The audit covers Firestore rules, protected API routes, public Dispatch mirrors, billing safety, analytics privacy, team/review access, repair tools, environment diagnostics, error handling, mobile/accessibility risk, and deployment readiness.

## Security Findings

### Hardened

- Public Dispatch mirrors are readable only when `isPublic == true` and `disabledByAdmin != true`.
- Public mirror documents, public post mirrors, and analytics subcollections are server-written only.
- User payment history and billing events are not client-writable.
- Workspace, invitation, review-link, comment, approval, and activity-log writes are server/API controlled.
- Top-level project writes now validate allowed fields, immutable ownership, bounded string/list sizes, enum values, and stats bounds.
- Project repair actions are Admin SDK-backed and logged.

### Remaining Risks

- Client Firestore rules do not provide true rate limiting. Public contact/support submissions still rely on strict validation plus client cooldown; stronger abuse protection needs a backend contact endpoint or App Check.
- Admin analytics are limited-query operational views, not warehouse-grade analytics.
- Firebase emulator tests are not configured yet, so rule verification is still manual until emulator coverage is added.

## API Route Checklist

- Protected server routes verify Firebase ID tokens with Admin SDK.
- Admin routes check `users/{uid}.role in ["owner", "admin"]`.
- Billing verification recomputes Razorpay signatures server-side.
- Razorpay webhook handling remains server-only and idempotent.
- Audit route checks Admin config, auth, ownership, quota, cooldown, and SSRF-safe URL validation before network fetch.
- Dispatch publish/mirror routes use Admin SDK instead of trusting client mirror writes.
- Public analytics endpoint stores no IP address or full user agent.

## Environment Checklist

- Firebase client vars are required for browser auth and Firestore.
- Firebase Admin vars are required for audits, billing verification, Dispatch mirror sync, admin APIs, review APIs, and public metadata.
- Razorpay vars are required only for paid checkout.
- `NEXT_PUBLIC_APP_URL` is required for canonical metadata, public links, sitemap, and Razorpay checkout context.
- Admin diagnostics expose only env presence/status, never secret values.

## Mobile And Accessibility Notes

- Prefer card/table layouts that wrap at mobile widths instead of wide fixed grids.
- Keep editor/canvas actions wrapping in caption, Launch Studio, Dispatch, and team review pages.
- Buttons and icon actions need visible labels or aria labels.
- Charts should keep text summaries so data is not color-only.
- Error, success, and warning states use readable warm-theme styling.

## Manual QA Checklist

- Auth: signup, login, logout, password reset.
- Projects: create, edit, archive, list, repair stats.
- Launch Radar: generate checklist, toggle items, filter, category progress.
- Reports: copy summary, print report, rule recommendations.
- Brand Vault: save, reload, completion score, image fallback.
- Captions: generate, edit, copy, save, duplicate, archive.
- Launch Studio: save, export PNG, duplicate, archive, template locks.
- Dispatch: settings save, publish, unpublish, archive, repair mirror, public routes.
- Website Audits: valid URL, invalid URL, unsafe URL, timeout/unreachable.
- Billing: plan display, Razorpay order, verify success/failure, usage gates.
- Admin: access denial for normal users, owner access, plan/status/support/moderation actions.
- Templates: Free/Pro/Studio locks and legacy template display.
- Analytics: page/post/CTA/share counters and owner/admin dashboards.
- Team: invite, accept, role change, removal, review link, comments, approvals.

## Post-Launch Monitoring

- Watch server logs for `audit`, `billing`, `dispatch`, `analytics`, `admin`, and `team` categories.
- Review admin logs after manual plan/status/moderation/repair actions.
- Check failed audit errors for Admin env or URL-safety misconfiguration.
- Monitor Razorpay payment docs and billing events after test-mode and live-mode changes.
- Periodically run project repair on support-reported projects with mismatched derived stats.

## Phase 20 Public Beta Addendum

- Public launch stance remains controlled beta, not a broad mass-market launch.
- Public metadata now supports optional Google Search Console verification through `NEXT_PUBLIC_GSC_VERIFICATION`.
- Optional Google Analytics loading is controlled by `NEXT_PUBLIC_GA_ID` and does not replace LaunchForge internal public analytics.
- The sitemap includes marketing, help, demo, and enabled public launch mirrors; private dashboard/admin/API/invite/review/auth routes are excluded or disallowed.
- Final public launch operations now live in:
  - `docs/PUBLIC_LAUNCH_CHECKLIST.md`
  - `docs/ROLLBACK_PLAN.md`
  - `docs/LAUNCH_CONTENT_PACK.md`
  - `docs/FINAL_LAUNCH_REPORT.md`
- Remaining launch risk: production smoke and mobile QA still need to be executed against the deployed environment before widening access.

## Recommended Emulator Tests

Add Firestore emulator tests for:

- normal user cannot change `role`, `plan`, `entitlements`, payment docs, billing events, admin logs, or public analytics counters.
- workspace viewer can read but not edit project content.
- removed workspace member loses reads.
- public disabled page is not readable.
- public mirror writes are denied to all clients.
- project update rejects unknown fields and ownership changes.
