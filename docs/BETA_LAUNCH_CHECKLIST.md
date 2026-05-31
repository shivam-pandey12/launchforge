# LaunchForge Beta Launch Checklist

Use this checklist before inviting the first controlled beta users.

## Environment

- Confirm Firebase client variables are set in production.
- Confirm Firebase Admin variables are set for audits, demo project seeding, admin actions, Dispatch repair, review APIs, and billing verification.
- Confirm Razorpay variables are set before enabling paid checkout.
- Confirm `NEXT_PUBLIC_APP_URL` matches the production domain.
- Confirm optional `NEXT_PUBLIC_GSC_VERIFICATION` and `NEXT_PUBLIC_GA_ID` are set only if Search Console or Google Analytics are intentionally enabled.
- Confirm no service account JSON or Razorpay secret is committed.

## Firebase

- Deploy the latest `firestore.rules`.
- Deploy `firestore.indexes.json` if Firebase reports required indexes.
- Manually set the first owner in Firestore: `users/{yourUid}.role = "owner"`.
- Open `/admin/settings` and confirm diagnostics do not expose secret values.

## Product Smoke Test

- Sign up as a new user and confirm `/dashboard/onboarding` opens.
- Choose a preferred use case, create the demo project, skip, resume, and complete onboarding.
- Create a real project and confirm demo projects do not count against the Free project limit.
- Generate Launch Radar, toggle items, and confirm readiness stats update.
- Save Brand Vault, create a caption, save/export a Launch Studio design, create a Dispatch draft, run a safe website audit, and open Launch Health.
- Submit beta feedback from the dashboard and confirm `/admin/feedback` can review it.

## Public Pages

- Publish one Dispatch page and one post.
- Open `/launch/{publicSlug}`, `/launch/{publicSlug}/updates`, and `/launch/{publicSlug}/updates/{postSlug}`.
- Confirm copy/share buttons work and public analytics counters stay aggregate-only.
- Disable the page from admin and confirm public routes hide data.

## Billing

- Test Free limits.
- Complete Razorpay test checkout for Pro and Studio.
- Confirm plan badge, entitlements, payment history, and usage meters update.
- Confirm failed or cancelled payment does not unlock a plan.
- Verify webhook signature rejection with an invalid signature.

## Legal And Copy

- Review landing, pricing, contact, privacy, terms, and refund pages for beta wording.
- Confirm claims stay honest: no AI, no launch-success guarantee, audit is public-signal checking only, analytics is lightweight engagement tracking.
- Confirm public pages and client review links are described as user-generated content.
- Confirm the Phase 20 public launch docs are complete:
  - `docs/PUBLIC_LAUNCH_CHECKLIST.md`
  - `docs/ROLLBACK_PLAN.md`
  - `docs/LAUNCH_CONTENT_PACK.md`
  - `docs/FINAL_LAUNCH_REPORT.md`

## Mobile QA

- Test landing, onboarding, dashboard, module pages, public pages, admin, and help at 360px, 390px, 768px, and desktop width.
- Confirm buttons wrap cleanly, cards stack, charts remain readable, and no horizontal overflow appears.

## First 10 Beta Users

- Invite a small group with clear expectations.
- Ask each user to create a project or demo project, run Launch Radar, save Brand Vault, generate one caption, create one design, publish or draft Dispatch, run an audit, and submit feedback.
- Review support messages, beta feedback, audit errors, billing errors, and public page analytics daily during the first week.

## Rollback

- Keep a known-good deployment target available.
- If billing, public pages, or audits fail, disable the affected CTA/copy first rather than removing saved user data.
- Do not delete user projects, public mirrors, feedback, or payment history during rollback.
- Follow `docs/ROLLBACK_PLAN.md` for billing, Dispatch, audit, analytics, support, and deployment incidents.
