// Single source of truth for the private workspace's mini apps and roles.
// Read by the Cloud Functions (access checks, user validation) and by the browser (dashboard launcher, routes,
// route guards, private-path lists, the Users screen), so a mini app is added or changed here first.
//
// Add a mini app (see docs/mini-apps.md):
//   1) add one entry to MINI_APPS below: id, name, description, route, icon, accent colour and who can open it
//   2) add its lazy-loaded screen (and icon, if new) in src/auth/miniApps.tsx; the compiler fails until you do
//   3) guard its callables with requireMiniApp(request, "<id>") (functions/core.js); if the browser reads Firestore
//      directly, use canOpen("<id>") in firestore.rules
//   4) add noindex headers and a "/spa.html" rewrite (route and route/**) for it in firebase.json, and docs/mini-apps/<id>.md plus a line in AGENTS.md
// Tests fail if any of these is forgotten. A new shareable app shows up automatically as a tick box in the Users app.
//
// Roles (users/{uid}.type). New accounts are staff unless the super admin picks super admin.
//   super_admin   sees and uses every mini app; the only role that can create users, change roles or shared apps, and disable users
//   staff         sees Profile, plus only the mini apps a super admin has shared with them (users/{uid}.miniApps)
//
// Three kinds of mini app:
//   shareable         (default)          a super admin ticks, per staff member, whether they get it
//   `superAdminOnly`                     only super admins ever see or use it; it can never be shared with staff
//   `everyone`                           every signed-in account has it automatically; it is never shared or removed
// `accent` is the tile colour (a hex). Order here is the dashboard order. Profile is always first, for everyone.

export const MINI_APPS = /** @type {const} */ ([
  { id: "profile", name: "Profile", description: "Your name, email, photo and password.", route: "/profile", icon: "CircleUserRound", accent: "#42c159", superAdminOnly: false, everyone: true },
  { id: "contact", name: "Contact Inbox", description: "Messages sent through the website contact form.", route: "/contact-inbox", icon: "Inbox", accent: "#14b8a6", superAdminOnly: false, everyone: false },
  { id: "users", name: "Users", description: "Everyone with workspace access. Super admins invite people and choose their apps; staff can only view.", route: "/users", icon: "UsersRound", accent: "#84cc16", superAdminOnly: false, everyone: false },
]);

export const SUPER_ADMIN = "super_admin";
export const STAFF = "staff";
/** Every role, most powerful first. To add one, also update miniAppsFor below and isRole() in firestore.rules. */
export const USER_TYPES = /** @type {const} */ ([SUPER_ADMIN, STAFF]);
/** The role a new account gets unless the super admin picks another. */
export const DEFAULT_USER_TYPE = STAFF;

export const MINI_APP_IDS = MINI_APPS.map((app) => app.id);
/** The mini apps a super admin may share with a staff member (not the super-admin-only ones, and not the ones everyone already has). */
export const ASSIGNABLE_MINI_APP_IDS = MINI_APPS.filter((app) => !app.superAdminOnly && !app.everyone).map((app) => app.id);
/** The mini apps every signed-in account has, whatever their role or shared apps. */
export const EVERYONE_MINI_APP_IDS = MINI_APPS.filter((app) => app.everyone).map((app) => app.id);

/** The mini apps an account can open, in registry order: all of them for a super admin; for staff the ones everyone has plus the shared ones. */
export function miniAppsFor(type, shared) {
  if (type === SUPER_ADMIN) return [...MINI_APP_IDS];
  if (type !== STAFF) return [];
  return MINI_APPS.filter((app) => app.everyone || (ASSIGNABLE_MINI_APP_IDS.includes(app.id) && Array.isArray(shared) && shared.includes(app.id))).map((app) => app.id);
}
