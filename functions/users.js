// Pure rules for the Users mini app (no Firebase here, so they are easy to test).
import { HttpsError } from "firebase-functions/v2/https";
import { ASSIGNABLE_MINI_APP_IDS, DEFAULT_USER_TYPE, EVERYONE_MINI_APP_IDS, MINI_APP_IDS, STAFF, SUPER_ADMIN, USER_TYPES } from "./miniApps.js";
import { email } from "./core.js";
import { photoThumb, validateNames } from "./profile.js";
import { inviteView } from "./invite.js";

const invalid = (message) => new HttpsError("invalid-argument", message);

/** Validates the access a super admin picked. The role defaults to staff. A super admin stores no mini apps (they get
 * every one automatically); staff store exactly the shared list, which may only contain mini apps that exist and can be shared. */
export function validateAccess(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw invalid("Choose a role.");
  const type = value.type ?? DEFAULT_USER_TYPE;
  const miniApps = value.miniApps ?? [];
  if (!USER_TYPES.includes(type)) throw invalid("Choose a valid role.");
  if (type === SUPER_ADMIN) return { type, miniApps: [] };
  if (!Array.isArray(miniApps)) throw invalid("Choose the mini apps to share with this person.");
  for (const id of miniApps) {
    if (typeof id !== "string" || !MINI_APP_IDS.includes(id)) throw invalid("One of the chosen mini apps does not exist.");
    if (EVERYONE_MINI_APP_IDS.includes(id)) throw invalid("Everyone already has that mini app.");
    if (!ASSIGNABLE_MINI_APP_IDS.includes(id)) throw invalid("That mini app is for super admins only.");
  }
  return { type: STAFF, miniApps: ASSIGNABLE_MINI_APP_IDS.filter((id) => miniApps.includes(id)) };
}

/** Everything a super admin sets about a person: names, email and access. The photo and the password are never part of this. */
export function validateUserFields(value) {
  return { ...validateNames(value), email: email(value?.email), ...validateAccess(value) };
}

/** A super admin can't disable their own account (that could lock everyone out). */
export function notYourself(actor, uid, what) {
  if (actor.uid === uid) throw new HttpsError("failed-precondition", `You can't ${what} your own account.`);
}
/** A super admin can fix their own name, but their own email, role and mini apps need another super admin. */
export function assertSelfChangeIsSafe(actor, uid, current, next) {
  if (actor.uid !== uid) return;
  if (next.email !== current.email || next.type !== current.type || next.miniApps.join() !== current.miniApps.join()) {
    throw new HttpsError("failed-precondition", "You can change your own name here. Ask another super admin to change your email, role or apps.");
  }
}

/** `records` are every user record ({ uid, type, disabled }). `next` is the account after the change ({ type, disabled }), or null when it is removed.
 * Throws unless at least one active super admin is left. Disabled super admins do not count. */
export function assertActiveSuperAdminRemains(records, uid, next) {
  const others = records.filter((record) => record.uid !== uid && record.type === SUPER_ADMIN && record.disabled !== true).length;
  const stays = next && next.type === SUPER_ADMIN && next.disabled !== true ? 1 : 0;
  if (others + stays === 0) throw new HttpsError("failed-precondition", "There must always be at least one super admin.");
}

/** What the Users screen needs about one record. Never a password, the full photo, or Resend's email id. */
export function userView(uid, data, lastSignInAt) {
  return {
    uid,
    firstName: data.firstName,
    lastName: data.lastName,
    photo: photoThumb(data),
    email: data.email,
    type: data.type,
    miniApps: data.type === SUPER_ADMIN ? [] : ASSIGNABLE_MINI_APP_IDS.filter((id) => Array.isArray(data.miniApps) && data.miniApps.includes(id)),
    disabled: data.disabled === true,
    createdAt: data.createdAt?.toDate?.().toISOString() ?? null,
    updatedAt: data.updatedAt?.toDate?.().toISOString() ?? null,
    createdBy: data.createdBy,
    invite: inviteView(data.invite),
    lastSignInAt: lastSignInAt ?? null,
  };
}
