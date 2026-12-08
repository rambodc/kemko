# Repository operating rules

Short map for this repo. Read the matching page in [docs/mini-apps/](docs/mini-apps/) before opening code. Public site, email, and blocked actions stay in [docs/APP_GUIDE.md](docs/APP_GUIDE.md).

When a pull request changes a mini app, update `docs/mini-apps/<id>.md` in that pull request. When a mini app is added, renamed, or removed, update the list below. Update `docs/APP_GUIDE.md` when the public site, email, auth, or deploy behavior changes.

## App rules

- This is the Kemko site and portal (Firebase project `kemko-ca`, https://kemko-ca.web.app). Keep the emerald theme and KEMKO branding: tokens in `src/auth/portal.css` and `src/styles.css`, chrome in `src/auth/Shell.tsx`, light/dark switch in `src/auth/Theme.tsx` (localStorage key `kemko-portal-theme`). Logos live under `public/brand/kemko/`.
- On viewports up to 800px, inputs, textareas, and selects are 16px (`src/styles.css`) so phones do not zoom.
- Firestore collections: `users` (Users, Profile) and `contactInquiries` (Contact Inbox). Only Cloud Functions write them. The app reads through callables; `firestore.rules` also allow access-checked reads (own `users` record; all records and `contactInquiries` only for accounts that can open Users / Contact Inbox). The browser does not use Storage.
- Roles are `super_admin` (everything) and `staff` (default: Profile plus the mini apps shared in `users/{uid}.miniApps`). Only super admins create users, change roles or share apps.
- No legacy code. When you replace something, delete the old code in the same change.
- `functions/miniApps.js` is the only mini-app registry (id, name, route, icon, accent, everyone / superAdminOnly / shareable). To add a mini app follow [docs/mini-apps.md](docs/mini-apps.md): add the entry, add its lazy screen and icon in `src/auth/miniApps.tsx` (routes are built from the registry), guard its callables with `requireMiniApp`, add noindex headers and `/spa.html` rewrites in `firebase.json`, and add `docs/mini-apps/<id>.md` plus a line below.
- Test locally with the emulators only (`--project demo-kemko`, see docs/mini-apps.md). They never send email.

## Deployment

- Never deploy Firebase Hosting, Functions, Firestore rules, indexes, or Storage directly from a local shell.
- Do not run `npm run deploy`, `firebase deploy`, or any equivalent local production command.
- Publish production changes by committing the intended files and pushing the `production` branch. The matching GitHub Actions workflow is the only authorized deployment path.
- `production` is the deploy branch.
- Every change uses a short-lived branch and a pull request into `production`. `main` mirrors `production` for reference.
- Do not open pull requests or create preview/test deployments unless the user explicitly requests them.
- Run focused checks once and repeat only for relevant changes or failures. Run paid AI checks only when AI behavior changes. Deploy only affected components; coordinate dependent backend/rules changes before Hosting.
- After publishing, monitor the relevant GitHub Actions run and report its final result and URL.

Pull requests run `.github/workflows/firebase-hosting-pull-request.yml` (PR: Firebase Hosting), `firebase-functions-pull-request.yml` (PR: Firebase Functions), and `firebase-rules-pull-request.yml` (PR: Firebase Rules), each on its own path filter. A push to `production` runs `firebase-hosting-merge.yml` (Production: Firebase Hosting), `firebase-functions-merge.yml` (Production: Firebase Functions), and `firebase-rules-merge.yml` (Production: Firebase Rules). Those three production workflows also run on `workflow_dispatch`.

## Mini apps

- **Profile** (`profile`, everyone, `/profile`) — name, email, role, photo, password, and log out. [docs/mini-apps/profile.md](docs/mini-apps/profile.md)
- **Contact Inbox** (`contact`, shareable, `/contact-inbox`) — website contact-form submissions. [docs/mini-apps/contact.md](docs/mini-apps/contact.md)
- **Users** (`users`, shareable; staff view only, `/users`) — invite users, set roles and shared apps, disable. [docs/mini-apps/users.md](docs/mini-apps/users.md)
