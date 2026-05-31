# LaunchForge Public Launch Checklist

Date: 2026-05-31

Use this checklist for a controlled public beta launch. This is not a broad mass-market launch gate.

## Positioning

- [ ] Public copy says: "LaunchForge helps you prepare, package, publish, and track product launches from one premium dashboard."
- [ ] Pages describe the current state as public beta or controlled beta where appropriate.
- [ ] No page claims AI generation, guaranteed launch success, full SEO audits, security audits, legal audits, or compliance certification.
- [ ] Auto Website Audit is described as basic public-signal checking.
- [ ] Analytics are described as lightweight engagement counters.

## Environment

- [ ] Firebase client variables are configured in production.
- [ ] Firebase Admin variables are configured for server APIs.
- [ ] Razorpay variables are configured before paid checkout is promoted.
- [ ] `NEXT_PUBLIC_APP_URL` matches the production origin.
- [ ] Optional `NEXT_PUBLIC_GSC_VERIFICATION` is set only after Search Console verification is ready.
- [ ] Optional `NEXT_PUBLIC_GA_ID` is set only if external GA tracking is intentionally enabled.
- [ ] No service account JSON, Razorpay secret, or private key is committed.

## Static Checks

Run before deploy:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

- [ ] Typecheck passes.
- [ ] Lint passes.
- [ ] Production build passes.
- [ ] No `npm test` command is assumed unless a test script is added later.

## Public Pages

- [ ] `/` has the public beta positioning and correct CTAs.
- [ ] `/pricing` shows plan limits, expiry behavior, and beta pricing notice.
- [ ] `/contact` explains support and urgent billing reference details.
- [ ] `/legal/privacy`, `/legal/terms`, and `/legal/refund` mention beta limits, Razorpay billing, public pages, analytics, review links, and audit limits.
- [ ] `/help` and help articles render.
- [ ] `/demo/launchforge` renders without private Firestore data.
- [ ] `/sitemap.xml` includes marketing, help, demo, and enabled public launch pages only.
- [ ] `/robots.txt` blocks dashboard, admin, API, invite, review, and auth routes.

## Product Smoke

- [ ] Signup, login, logout, and login persistence work.
- [ ] Project creation, editing, and overview work.
- [ ] Launch Radar generation, filters, toggles, scores, blockers, and reports work.
- [ ] Brand Vault save/reload and completion score work.
- [ ] Caption Studio generate, save, copy, duplicate, and archive work.
- [ ] Launch Studio save, export PNG, duplicate, and archive work.
- [ ] Dispatch settings, publish, unpublish, archive, repair, and public routes work.
- [ ] Auto Audit handles valid, invalid, unsafe, timeout, and Admin-not-configured states safely.
- [ ] Launch Health explains contributors and links to weak modules.
- [ ] Analytics counters and dashboards work after public page activity.
- [ ] Billing gates, plan display, and Razorpay test checkout are verified.
- [ ] Feedback widget and contact form show friendly success/error states.
- [ ] Admin owner access, support, feedback, public page moderation, and diagnostics work.

## Mobile QA

- [ ] Landing, pricing, contact, help, legal, and demo pages work at 360px, 390px, 768px, and desktop.
- [ ] Dashboard home, project overview, Radar, Audit, Brand Vault, Captions, Launch Studio, Dispatch, Health, Analytics, Templates, Billing, Team, Admin, Review, and public Launch pages have no horizontal overflow.
- [ ] CTAs wrap cleanly and remain readable.
- [ ] Forms, filters, charts, and Launch Studio canvas remain usable.

## Launch Day

- [ ] Deploy app build.
- [ ] Deploy Firestore rules and indexes.
- [ ] Confirm Admin owner role is set manually in Firestore.
- [ ] Run `/admin/settings` diagnostics.
- [ ] Publish one test Dispatch page and verify public/private separation.
- [ ] Run one safe Website Audit.
- [ ] Complete one Razorpay test payment before promoting paid checkout.
- [ ] Invite the first small beta group only after smoke tests pass.

## First Week Monitoring

- [ ] Review `/admin/feedback` daily.
- [ ] Review `/admin/support` daily.
- [ ] Watch server logs for audit, billing, dispatch, analytics, admin, and team errors.
- [ ] Check public page analytics for suspicious spikes or failed tracking.
- [ ] Check Razorpay payment history and failed billing events.
- [ ] Keep rollback steps ready.
