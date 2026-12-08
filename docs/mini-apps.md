# Mini apps: how the workspace is built and how to add one

After sign-in everyone lands on `/dashboard`, a launcher of mini-app tiles. There are two roles (`users/{uid}.type`):

- **Super admin** (`super_admin`) sees and uses every mini app, including ones added later. Only a super admin can create users, change roles, choose which apps a staff member gets, send invites and disable accounts.
- **Staff** (`staff`, the default for new accounts) sees **Profile** plus only the mini apps a super admin has shared with them, stored as `users/{uid}.miniApps` (an array of app ids).

| Mini app | Super admin | Staff |
| --- | --- | --- |
| Profile | ✓ | ✓ always |
| Contact Inbox | ✓ | only if shared (read, archive) |
| Users | ✓ (create, invite, change role and apps, disable) | only if shared, **view only** |

Access is enforced three times: the launcher and route guards show only what the account can open, every callable checks it on the server (`requireMiniApp` / `requireSuperAdmin` in `functions/core.js`), and `firestore.rules` (`canOpen("<id>")`) repeat it for any direct read; `storage.rules` keep every path closed and carry the same `canOpen` helper for a future app that needs files. Browsers never write Firestore, so nobody can share an app with themselves.

## The registry

`functions/miniApps.js` is the one list. Each entry declares:

```js
{ id: "contact", name: "Contact Inbox", description: "…", route: "/contact-inbox", icon: "Inbox", accent: "#14b8a6", superAdminOnly: false, everyone: false }
```

`everyone: true` means every account has it (Profile). `superAdminOnly: true` means it can never be shared with staff. Anything else is **shareable**: it appears automatically as a tick box in the Users app and in `ASSIGNABLE_MINI_APP_IDS`. It lives in `functions/` because the Cloud Functions enforce the same access and only that folder is deployed with them. The browser imports it directly. `src/auth/miniApps.tsx` adds the two things a server file can't hold: the icon component and the lazy-loaded screen:

```tsx
export const SCREENS = { contact: lazy(() => import("../contact/ContactApp")), … };
```

`src/App.tsx` builds every route from the registry: `<route>/*` behind `<RequireMiniApp app={id}>`, so a mini app can have its own sub-routes with a nested `<Routes>`.

## Add a mini app

1. Add the entry to `MINI_APPS` in `functions/miniApps.js` (order = launcher order).
2. Create the screen, for example `src/reports/ReportsApp.tsx` with a default export, using `PageShell` from `src/auth/Shell.tsx` (`<PageShell title="Reports" appId="reports" back>`) so it gets the KEMKO bar and Back button.
3. In `src/auth/miniApps.tsx`, add the screen to `SCREENS` and, if the icon is new, the lucide icon to `ICONS`. TypeScript fails until both exist.
4. Guard every callable the app uses with `await requireMiniApp(request, "reports")`. If the browser reads Firestore or Storage directly, add a `match` with `allow read: if canOpen("reports");`.
5. Add noindex headers and a `"destination": "/spa.html"` rewrite for `/<route>` and `/<route>/**` in `firebase.json` (there is no catch-all rewrite: public pages are prerendered files and unknown URLs get a real 404).
6. Add `docs/mini-apps/<id>.md` and a line in `AGENTS.md`.

A shareable app needs nothing else: super admins can tick it for staff straight away. `npm test` and `cd functions && npm test` fail if a step is missing (registry vs. icons and screens, noindex headers, docs page, guarded callables, rules roles and app ids).

## Add a role later

Add it to `USER_TYPES` in `functions/miniApps.js` with what it opens in `miniAppsFor`, add its label and hint in `src/auth/miniApps.tsx`, and add it to `isRole()` and `canOpen()` in `firestore.rules` (and `canOpen` in `storage.rules`). The tests check that the rules list the same roles.

## Run it locally

```bash
export PATH=/path/to/jdk/bin:$PATH        # the Firestore emulator needs Java
firebase emulators:start --only auth,firestore,functions,storage --project demo-kemko
node scripts/emulators/seed.mjs            # test super admin, staff with Contact Inbox + Users shared, staff with nothing shared, TEST DATA submissions
node scripts/emulators/check-roles.mjs     # end-to-end access checks (callables and Firestore rules)
npm run test:rules                         # Firestore and Storage rules unit tests (starts its own emulators)
VITE_USE_EMULATORS=true VITE_FIREBASE_PROJECT_ID=demo-kemko npm run dev
```

The `demo-kemko` project never touches kemko-ca, and the emulator never sends email (Resend calls are logged instead). Put any value in `functions/.secret.local` as `RESEND_API_KEY=…` so the functions load; that file is git-ignored.
