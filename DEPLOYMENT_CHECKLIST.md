# LaunchForge Deployment Checklist

## Before Deploy

- Confirm this is a controlled beta release and public copy says LaunchForge Beta v0.1 where appropriate.
- Confirm `.env.local` contains Firebase client vars.
- Confirm Firebase Admin vars are present for server APIs:
  - `FIREBASE_ADMIN_PROJECT_ID`
  - `FIREBASE_ADMIN_CLIENT_EMAIL`
  - `FIREBASE_ADMIN_PRIVATE_KEY`
- Confirm Razorpay vars are present before enabling checkout:
  - `RAZORPAY_KEY_ID`
  - `RAZORPAY_KEY_SECRET`
  - `RAZORPAY_WEBHOOK_SECRET`
  - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- Confirm `NEXT_PUBLIC_APP_URL` is the production origin.
- Optional public launch SEO/analytics:
  - `NEXT_PUBLIC_GSC_VERIFICATION` for Google Search Console verification.
  - `NEXT_PUBLIC_GA_ID` for optional Google Analytics loading.
  - Leave both blank to disable them safely.
- Set the first owner manually in Firestore: `users/{uid}.role = "owner"`.
- Run admin diagnostics from `/admin/settings`.
- Confirm `/dashboard/onboarding`, `/demo/launchforge`, `/help`, and `/admin/feedback` render.
- Read `docs/BETA_LAUNCH_CHECKLIST.md`, `docs/PUBLIC_LAUNCH_CHECKLIST.md`, `docs/ROLLBACK_PLAN.md`, and `docs/BETA_USER_TEST_SCRIPT.md`.

## Static Checks

Run:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

There is no configured unit-test or Firestore emulator test script yet. Add emulator tests before relying on automated rule regression coverage.

## Firebase

- Deploy Firestore rules after reviewing `firestore.rules`.
- Keep `firestore.indexes.json` unchanged unless Firebase reports a required index.
- Verify public Dispatch pages still read only `publicLaunchPages` mirror docs.
- Verify direct client writes to public mirrors and analytics subcollections are denied.
- Verify `betaFeedback` allows signed-in creates and admin review only.
- Verify demo project flags are accepted on project docs and normal projects stay within plan limits.

## Billing

- Use Razorpay test mode first.
- Complete Pro and Studio test payments.
- Confirm `/dashboard/billing` plan badge, payment history, and usage gates update.
- Confirm failed/cancelled payments do not unlock plans.
- Configure webhook secret and verify invalid webhook signatures are rejected.

## Public Pages

- Confirm public CTAs route correctly:
  - Start free: `/signup`
  - Login: `/login`
  - Pricing: `/pricing`
  - Demo: `/demo/launchforge`
  - Contact: `/contact`
- Publish one Dispatch page.
- Open `/launch/{publicSlug}`, `/launch/{publicSlug}/updates`, and one post.
- Disable the page from admin and confirm public routes hide it.
- Verify `/robots.txt` and `/sitemap.xml`.
- Confirm `/sitemap.xml` includes marketing, help, demo, and enabled public launch pages only.
- Confirm `/robots.txt` disallows dashboard, admin, API, invite, review, and auth routes.
- Test copy/share and safe analytics counters.
- Confirm Dispatch pages state they are user-generated and beta public pages do not expose private project docs.

## Website Audits

- Run one safe public HTTPS audit.
- Test invalid URL, localhost, private IP, unsupported protocol, and unreachable URL.
- Confirm invalid/unsafe attempts do not consume quota.
- Confirm failed audits save friendly failure state, not stack traces.
- Confirm audit copy says basic public-signal checking only, not legal/security review.

## Onboarding And Demo

- Sign up as a new user and confirm onboarding opens.
- Choose a preferred use case and save it.
- Create the demo project once and confirm it seeds Launch Radar, Brand Vault, one caption, one design, and one private Dispatch draft.
- Confirm demo project does not publish a public Dispatch page by default.
- Confirm demo project does not increment Free project usage.

## Help And Feedback

- Open every `/help/*` page from the help index.
- Confirm dashboard sidebar/topbar help links work.
- Submit beta feedback from the dashboard widget.
- Open `/admin/feedback`, filter feedback, and update status.

## Collaboration

- Create a workspace invite and accept it with another account.
- Verify viewer/editor role differences.
- Create a client review link and confirm `/review/{token}` exposes only selected snapshots.
- Disable the review link and confirm it becomes unavailable.

## Go-Live Notes

- Do not commit service account JSON files.
- Do not expose Razorpay secret keys to the client.
- Keep `NEXT_PUBLIC_GA_ID` blank unless external GA tracking is intentionally enabled.
- Keep Admin role promotion manual until a later dedicated admin-management phase.
- Keep public analytics aggregate-only; do not store IP addresses or visitor identity.
- Keep the first beta group small and review support, feedback, billing, audit, public page, and admin logs daily for the first week.
- Record final pass/fail in `docs/FINAL_LAUNCH_REPORT.md` before inviting users.
