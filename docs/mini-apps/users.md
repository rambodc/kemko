# Users (`users`)

Shareable. Route `/users/*`. Super admins manage people here. A staff member sees the tile only if a super admin shared it with them, and then sees the list **read-only**: no Invite, Edit, Send invite or Disable, and `/users/new` and `/users/:uid/edit` go back to the list. On the server `listUsers` uses `requireMiniApp(request, "users")` and every change uses `requireSuperAdmin`.

## Screens

Routes live under `/users/*` (nested `Routes` in `src/users/UsersApp.tsx`, which loads the list once and shares it):

- `/users` — the list (`src/users/UserList.tsx`). Search (name, email, role, shared app names), filter chips with counts (All, Super admins, Staff, Disabled, Invite issues), and for super admins an "Invite user" button. Each card: photo or person icon, name, email, the role with its apps ("All mini apps", the shared app chips, or "Profile only"), badges for You, Disabled, invite status, and last sign-in. Super admin actions: Edit, Send/Resend invite, Disable/Enable (not on yourself).
- `/users/new` and `/users/:uid/edit` (super admins) — the form (`src/users/UserForm.tsx`). Sections: Name, Sign-in (email), Access: role (Staff is preselected, or Super admin) and, for staff, a tick box for every shareable mini app in the registry with Select all / Clear. Fields are checked in the browser with the server's rules. On phones Save and Cancel stay in a sticky bar.
- Send invite and Disable confirm in an in-app `<dialog>` (`src/users/ConfirmDialog.tsx`). Results show as toasts (`src/users/Toasts.tsx`).
- You cannot disable yourself or change your own email or role. At least one active super admin must remain.

## Firestore

`users/{Firebase Auth uid}` is the access record for the whole workspace (Profile shares it). Only Cloud Functions write it. `firestore.rules` let a person read their own record, and accounts that can open Users read every record. Fields set here:

- `email`, `firstName`, `lastName`
- `type` — `super_admin` or `staff` (default `staff`)
- `miniApps` — staff only: the shared app ids, only from `ASSIGNABLE_MINI_APP_IDS` (today `contact`, `users`). `profile` is for everyone and is not stored. Super admins store `[]`.
- `disabled` (boolean)
- `photo` — `null` on create; Profile owns it
- `invite` — `null`, or `{ status, at, by, resendId, error, checkedAt }` (`functions/invite.js`)
- `createdAt`, `createdBy`, `updatedAt`, `updatedBy`

Create sets a random password and `emailVerified: true`, then emails a one-time Firebase reset link that leads to `https://kemko-ca.web.app/signin`.

## Code

- Frontend: `src/users/UsersApp.tsx`, `UserList.tsx`, `UserForm.tsx`, `ConfirmDialog.tsx`, `Toasts.tsx`, `userHelpers.ts`, `users.css`. Callables in `src/core/api.ts`: `listUsers`, `createUser`, `updateUser`, `setUserDisabled`, `sendUserInvite`.
- Functions: `functions/users-functions.js` (those five callables, each `requireSuperAdmin`), `functions/users.js` (validation, last-super-admin and self-change rules), `functions/invite.js`, `functions/mailer.js` (`sendInviteEmail`). `listUsers`, `createUser` and `sendUserInvite` use the `RESEND_API_KEY` secret. In the emulator no email is sent.

## Connections

`resolveAccess` in `functions/core.js` loads `users/{uid}` and grants `miniAppsFor(type, miniApps)` only when the verified email matches, both names are present, the role is known and the record is not disabled. `getAccess` feeds the dashboard and route guards.
