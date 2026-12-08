# Kemko

Public marketing site for Kemko (specialty chemicals for oil and gas) plus a small private workspace.
Live: https://kemko-ca.web.app (Firebase project `kemko-ca`, project number 472155709837). The kemko.ca domain moves here later.

Stack: Vite + React 19 + TypeScript + Tailwind 4, Firebase JS SDK 12, Cloud Functions (Node 22, v2 callables), Resend for email.
Design, layout and portal are adapted from the UniqEnergy site with an emerald theme and the KEMKO globe wordmark.

## Pages

Public: `/`, `/operations`, `/chemicals`, `/chemicals/sandweb`, `/technology`, `/health-safety`, `/sand-control`, `/locations`, `/contact-us`. `/careers` redirects to `/sand-control`. See [docs/public-site.md](docs/public-site.md).
Private (invite-only, email + password, verified email required): `/signin`, `/dashboard` (redirects to `/profile`), `/profile`.

## Backend

- `submitContactInquiry` stores `contactInquiries/{id}` and emails `rambodr@uniquem.ca` (`CONTACT_NOTIFY_EMAIL` in `functions/.env`) from `Kemko Website <website@uniquem.ca>`.
- `getAccess`, `getMyPhoto`, `setMyPhoto`, `removeMyPhoto` back the profile page.
- Access comes from `users/{auth uid}` = `{ email, firstName, lastName, type: "super_admin" | "staff", miniApps, photo, disabled, ... }`. No record, no access. Super admins open every mini app; staff open Profile plus the shared `miniApps` (`functions/miniApps.js`).
- `RESEND_API_KEY` is a Secret Manager secret in `kemko-ca`. Never put it in a dotenv file.
- Firestore (nam5) and Storage (US-CENTRAL1) are deny-all to browsers; functions use the Admin SDK. The one exception is the public Sand Control film and posters in Storage at `media/sand-control/`, served through Firebase download-token URLs (no rule change).
- App Check is not enforced yet (`ENFORCE_APP_CHECK=false` in `functions/.env`). To turn it on: create a reCAPTCHA Enterprise key for kemko-ca, register it in Firebase App Check, add `VITE_APPCHECK_SITE_KEY` to the GitHub `Prod` environment, then set `ENFORCE_APP_CHECK=true`.

## Local development

```
npm ci && npm ci --prefix functions
npm run dev            # http://localhost:5173
npm run lint && npm test && npm run build
```

Open `/profile?mock=1` in the dev server to see the portal as a mock signed-in user (dev builds only).

## Deploy

Push to the `production` branch. GitHub Actions (`.github/workflows/firebase-*-merge.yml`) deploy Hosting, Functions and Rules to `kemko-ca` using Workload Identity Federation
(`GCP_WIF_PROVIDER`, `GCP_SERVICE_ACCOUNT_EMAIL` on the `Prod` environment; service account `github-deployer@kemko-ca.iam.gserviceaccount.com`). Do not deploy from a local shell.
