# LaunchForge

LaunchForge by MH Horizon is a premium public-beta launch workspace for indie builders, creators, students, startups, website owners, and small teams.

It helps users prepare, package, publish, and track product launches from one dashboard with:

- Launch Radar manual checklists
- Auto Website Audit public-signal checks
- Brand Vault project identity profiles
- Caption Template Studio
- Launch Studio visual templates and PNG export
- Dispatch public update pages
- Launch Health scoring
- lightweight public-page analytics
- billing, admin, team, review, and feedback workflows

LaunchForge does not use AI for captions or visuals in the current product, and it does not guarantee launch success, SEO results, legal compliance, or security outcomes.

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Firebase Auth
- Firestore
- Firebase Admin SDK for protected server routes
- Razorpay for paid plan checkout
- Tailwind CSS

## Local Setup

Install dependencies:

```powershell
npm.cmd install
```

Create a local environment file from the example:

```powershell
Copy-Item .env.example .env.local
```

Fill the Firebase client variables first. Admin, Razorpay, Search Console, and Google Analytics variables are optional unless you are testing those features.

Run the development server:

```powershell
npm.cmd run dev
```

Open the local app at the URL printed by Next.js.

## Verification

Before pushing or deploying, run:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

There is no configured unit-test script yet.

## Firebase

Firestore configuration lives in:

- `firebase.json`
- `firestore.rules`
- `firestore.indexes.json`

Deploy rules/indexes only after reviewing the security model. Public Dispatch pages read public mirror documents; private project/user data must remain owner/admin protected.

## Environment

Never commit `.env`, `.env.local`, Firebase service account JSON, Razorpay secrets, or private keys.

Use `.env.example` for variable names only.

## Launch Docs

Operational launch documents live in `docs/`, including:

- `PUBLIC_LAUNCH_CHECKLIST.md`
- `ROLLBACK_PLAN.md`
- `FINAL_LAUNCH_REPORT.md`
- `DEPLOYMENT_CHECKLIST.md`

Use these before inviting beta users or deploying a public build.
