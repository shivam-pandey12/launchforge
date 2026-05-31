# LaunchForge Rollback Plan

Date: 2026-05-31

This rollback plan is for a controlled public beta. Rollback should protect user data first. Do not delete projects, payments, public mirrors, feedback, support messages, comments, analytics rollups, or admin logs as part of emergency recovery.

## Immediate Triage

1. Identify the failed surface: auth, dashboard, billing, public Dispatch pages, Auto Audit, analytics, admin, or deploy/runtime.
2. Capture the exact production URL, user account email, project ID if available, timestamp, and visible error.
3. Check server logs for the matching category: `auth`, `billing`, `audit`, `dispatch`, `analytics`, `admin`, `team`, or `public`.
4. Check `/admin/settings` diagnostics if Admin-backed routes fail.
5. Decide whether to disable a feature CTA, roll back the app deploy, roll back Firestore rules, or pause invitations.

## App Deployment Rollback

Use the hosting provider's previous successful deployment rollback feature where available.

- Firebase App Hosting or Hosting: roll back to the last known good release in the Firebase console or CLI.
- Vercel/Netlify style hosts: promote the previous successful deployment.
- VPS/self-hosted: redeploy the previous build artifact or previous commit.

After rollback:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

Run a minimal production smoke: login, dashboard, project open, public page open, billing page open, and contact form visible.

## Firestore Rules Rollback

If a rules deploy blocks legitimate owner/admin access:

1. Restore the previous known-good `firestore.rules` from source control or release artifact.
2. Deploy rules only.
3. Test owner reads for projects and public reads for enabled Dispatch mirrors.
4. Confirm public mirror writes and analytics writes are still denied to clients.

Never loosen rules broadly just to make a UI error disappear.

## Billing Incident

If Razorpay checkout, order creation, or payment verification fails:

1. Stop promoting paid upgrades in public copy if the issue is active.
2. Keep existing paid user data intact.
3. Verify `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID`.
4. Confirm `/api/billing/create-order` and `/api/billing/verify-payment` return safe errors, not stack traces.
5. Use `/admin/users/[userId]` plan tools only for confirmed support cases and log the action.

## Public Dispatch Incident

If a public page exposes stale or incorrect content:

1. Disable the page from `/admin/public-pages` or the project Dispatch page.
2. Run "Repair public page sync" for the affected project.
3. Confirm `/launch/[publicSlug]`, `/updates`, and post URLs hide disabled pages.
4. Re-enable only after private settings and published posts match the intended public mirror.

## Website Audit Incident

If Auto Audit starts failing broadly:

1. Check Firebase Admin diagnostics.
2. Confirm Admin environment variables are present and private key format is valid.
3. Confirm unsafe URL attempts are blocked before quota is consumed.
4. Temporarily de-emphasize the audit CTA in support messaging if the issue is server-wide.
5. Do not auto-complete Launch Radar checklist items from audit results.

## Analytics Incident

If public analytics counters spike or fail:

1. Confirm `/api/public-analytics/track` rejects disabled/private pages.
2. Confirm direct client writes to analytics subcollections are denied.
3. Keep analytics framed as lightweight guidance, not a full attribution platform.
4. If necessary, ignore analytics counters in support decisions until corrected.

## Support Process During Rollback

- Reply with clear beta language and an expected next update window.
- Ask for the registered email and Razorpay/order reference only for billing issues.
- Do not ask users to send secrets, passwords, private keys, or payment card details.
- Log admin actions when changing plan/status/public page state.

## Maintenance Mode TODO

Phase 20 does not implement maintenance mode. Add a future feature flag that can:

- hide public upgrade CTAs,
- show a temporary status banner,
- keep login and existing project reads available where safe,
- disable risky write actions without deleting data.
