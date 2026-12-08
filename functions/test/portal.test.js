import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { URL } from "node:url";
import { resolveAccess, requireMiniApp, requireSuperAdmin } from "../core.js";
import { INQUIRY_TYPES, publicInquiry, validateInquiry, visibleInquiries } from "../contact.js";
import { EMAIL_FROM, sendInquiryNotification, sendInviteEmail } from "../mailer.js";
import { ASSIGNABLE_MINI_APP_IDS, DEFAULT_USER_TYPE, EVERYONE_MINI_APP_IDS, MINI_APPS, MINI_APP_IDS, STAFF, SUPER_ADMIN, USER_TYPES, miniAppsFor } from "../miniApps.js";
import { assertActiveSuperAdminRemains, assertSelfChangeIsSafe, notYourself, userView, validateAccess, validateUserFields } from "../users.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const fakeDb = (records) => ({ collection: (name) => { assert.equal(name, "users"); return { doc: (id) => ({ get: async () => ({ exists: id in records, data: () => records[id] }) }) }; } });
const request = (uid, email, verified = true) => ({ auth: { uid, token: { email, email_verified: verified } } });
const named = (fields) => ({ firstName: "Test", lastName: "Person", photo: null, disabled: false, ...fields });
const database = fakeDb({
  boss: named({ email: "boss@kemko.test", type: "super_admin", miniApps: [] }),
  shared: named({ email: "shared@kemko.test", type: "staff", miniApps: ["contact", "users"] }),
  inbox: named({ email: "inbox@kemko.test", type: "staff", miniApps: ["contact"] }),
  plain: named({ email: "plain@kemko.test", type: "staff", miniApps: [] }),
  sneaky: named({ email: "sneaky@kemko.test", type: "staff", miniApps: ["profile", "nope"] }),
  odd: named({ email: "odd@kemko.test", type: "admin", miniApps: ["contact"] }),
  moved: named({ email: "someone-else@kemko.test", type: "super_admin", miniApps: [] }),
  off: named({ email: "off@kemko.test", type: "staff", miniApps: ["contact"], disabled: true }),
  nameless: { email: "nameless@kemko.test", type: "staff", miniApps: [], disabled: false },
});

test("registry is the Kemko mini apps", () => {
  assert.deepEqual(MINI_APP_IDS, ["profile", "contact", "users"]);
  assert.deepEqual([...USER_TYPES], ["super_admin", "staff"]);
  assert.equal(DEFAULT_USER_TYPE, STAFF);
  for (const app of MINI_APPS) {
    for (const key of ["id", "name", "description", "route", "icon", "accent"]) assert.equal(typeof app[key], "string");
    assert.match(app.route, /^\/[a-z0-9-]+$/);
    assert.match(app.accent, /^#[0-9a-f]{6}$/);
    assert.equal(app.superAdminOnly && app.everyone, false);
  }
  assert.deepEqual(EVERYONE_MINI_APP_IDS, ["profile"]);
  assert.deepEqual(ASSIGNABLE_MINI_APP_IDS, ["contact", "users"]);
  assert.equal(MINI_APPS[0].id, "profile");
});

test("super admins open everything; staff open Profile plus what was shared", () => {
  assert.deepEqual(miniAppsFor(SUPER_ADMIN, []), MINI_APP_IDS);
  assert.deepEqual(miniAppsFor(STAFF, []), ["profile"]);
  assert.deepEqual(miniAppsFor(STAFF, ["users"]), ["profile", "users"]);
  assert.deepEqual(miniAppsFor(STAFF, ["users", "contact", "nope"]), ["profile", "contact", "users"]);
  assert.deepEqual(miniAppsFor("admin", ["contact"]), []);
  assert.deepEqual(miniAppsFor(STAFF, undefined), ["profile"]);
});

test("resolveAccess comes only from a matching active users/{uid} record", async () => {
  assert.deepEqual((await resolveAccess(request("boss", "BOSS@kemko.test"), database)).miniApps, MINI_APP_IDS);
  assert.deepEqual((await resolveAccess(request("shared", "shared@kemko.test"), database)).miniApps, ["profile", "contact", "users"]);
  assert.deepEqual((await resolveAccess(request("inbox", "inbox@kemko.test"), database)).miniApps, ["profile", "contact"]);
  assert.deepEqual((await resolveAccess(request("plain", "plain@kemko.test"), database)).miniApps, ["profile"]);
  assert.deepEqual((await resolveAccess(request("sneaky", "sneaky@kemko.test"), database)).miniApps, ["profile"]);
  for (const [uid, address, verified] of [["odd", "odd@kemko.test"], ["moved", "boss@kemko.test"], ["off", "off@kemko.test"], ["nameless", "nameless@kemko.test"], ["plain", "plain@kemko.test", false], ["ghost", "ghost@kemko.test"]]) {
    assert.equal(await resolveAccess(request(uid, address, verified ?? true), database), null, uid);
  }
  assert.equal(await resolveAccess({}, database), null);
});

test("shared apps open on the server; only super admins manage users", async () => {
  assert.equal((await requireMiniApp(request("inbox", "inbox@kemko.test"), "contact", database)).uid, "inbox");
  assert.equal((await requireMiniApp(request("shared", "shared@kemko.test"), "users", database)).uid, "shared");
  await assert.rejects(() => requireMiniApp(request("plain", "plain@kemko.test"), "contact", database), /not authorized/);
  await assert.rejects(() => requireMiniApp(request("inbox", "inbox@kemko.test"), "users", database), /not authorized/);
  await assert.rejects(() => requireMiniApp(request("boss", "boss@kemko.test"), "typo", database), /Unknown mini app/);
  assert.equal((await requireSuperAdmin(request("boss", "boss@kemko.test"), database)).type, "super_admin");
  await assert.rejects(() => requireSuperAdmin(request("shared", "shared@kemko.test"), database), /not authorized/);
});

test("contact inquiries are validated and the inbox view filters them", () => {
  assert.deepEqual(INQUIRY_TYPES, ["operations", "product", "general", "careers"]);
  const result = validateInquiry({ inquiryType: "product", productName: "SandWeb", name: "  Pat ", email: "PAT@EXAMPLE.COM", phone: "", company: "Rig Co", message: "Question.", website: "" });
  assert.equal(result.email, "pat@example.com");
  assert.equal(result.archived, false);
  assert.throws(() => validateInquiry({ inquiryType: "operations", name: "A", message: "Hello", website: "spam" }), /could not be submitted/);
  assert.throws(() => validateInquiry({ inquiryType: "general", name: "A", message: "Hello" }), /email address or a phone/);
  const one = publicInquiry("one", { inquiryType: "operations", name: "Field", company: "Rig Co", message: "Need fluid support", archived: false });
  const two = publicInquiry("two", { inquiryType: "general", name: "Jane", email: "jane@example.com", message: "Hi", archived: true });
  assert.equal(visibleInquiries([one, two], { archived: false, query: "rig" }).length, 1);
  assert.equal(visibleInquiries([one, two], { archived: true, query: "" })[0].id, "two");
});

test("user rules: staff by default, shareable apps only, one active super admin, no self lock-out", () => {
  assert.deepEqual(validateAccess({}), { type: "staff", miniApps: [] });
  assert.deepEqual(validateAccess({ type: "super_admin", miniApps: ["contact"] }), { type: "super_admin", miniApps: [] });
  assert.deepEqual(validateAccess({ type: "staff", miniApps: ["users", "contact", "contact"] }), { type: "staff", miniApps: ["contact", "users"] });
  assert.throws(() => validateAccess({ type: "staff", miniApps: ["profile"] }), /Everyone already has/);
  assert.throws(() => validateAccess({ type: "staff", miniApps: ["nope"] }), /does not exist/);
  assert.throws(() => validateAccess({ type: "admin" }), /valid role/);
  const ok = validateUserFields({ firstName: "  Ana  Maria ", lastName: "Ng", email: " ANA@Kemko.ca " });
  assert.deepEqual(ok, { firstName: "Ana Maria", lastName: "Ng", email: "ana@kemko.ca", type: "staff", miniApps: [] });
  assert.deepEqual(userView("u", { type: "staff", miniApps: ["users", "gone", "contact"] }).miniApps, ["contact", "users"]);
  assert.deepEqual(userView("u", { type: "super_admin", miniApps: ["profile"] }).miniApps, []);
  const records = [{ uid: "a", type: "super_admin", disabled: false }, { uid: "b", type: "staff", disabled: false }];
  assert.throws(() => assertActiveSuperAdminRemains(records, "a", { type: "staff", disabled: false }), /at least one super admin/);
  assert.throws(() => assertActiveSuperAdminRemains(records, "a", { type: "super_admin", disabled: true }), /at least one super admin/);
  assert.doesNotThrow(() => assertActiveSuperAdminRemains([...records, { uid: "c", type: "super_admin" }], "a", { type: "staff", disabled: false }));
  assert.throws(() => notYourself({ uid: "a" }, "a", "disable"), /can't disable your own/);
  assert.throws(() => assertSelfChangeIsSafe({ uid: "a" }, "a", { email: "a@b.co", type: "super_admin", miniApps: [] }, { email: "a@b.co", type: "staff", miniApps: [] }), /another super admin/);
  assert.doesNotThrow(() => assertSelfChangeIsSafe({ uid: "a" }, "a", { email: "a@b.co", type: "super_admin", miniApps: [] }, { email: "a@b.co", type: "super_admin", miniApps: [] }));
});

test("the emulator never sends email", async () => {
  assert.equal(EMAIL_FROM, "Kemko Website <website@uniquem.ca>");
  const env = globalThis.process.env;
  env.FUNCTIONS_EMULATOR = "true";
  try {
    const fetchImpl = async () => { throw new Error("Resend must not be called in the emulator"); };
    assert.match((await sendInquiryNotification({ inquiryType: "general", name: "A", email: "a@example.com", message: "Hi" }, "key", { inquiryId: "x", fetchImpl })).id, /^emulator-dry-run-/);
    assert.match((await sendInviteEmail({ to: "n@example.com", firstName: "N", invitedBy: "b", link: "https://x" }, "key", { idempotencyKey: "k", fetchImpl })).id, /^emulator-dry-run-/);
  } finally { delete env.FUNCTIONS_EMULATOR; }
});

test("every callable except the public inquiry and getAccess is guarded on the server", () => {
  const sources = { "../index.js": read("../index.js"), "../profile-functions.js": read("../profile-functions.js"), "../users-functions.js": read("../users-functions.js") };
  const callables = (source) => source.split(/export const (\w+) = onCall\(/).slice(1).reduce((all, part, index, parts) => (index % 2 === 0 ? [...all, { name: part, body: parts[index + 1].split(/\nexport /)[0] }] : all), []);
  const open = new Set(["submitContactInquiry", "getAccess"]);
  const names = [];
  for (const [file, source] of Object.entries(sources)) {
    for (const { name, body } of callables(source)) {
      names.push(name);
      if (open.has(name)) continue;
      const guard = name === "listUsers" ? /requireMiniApp\(request, "users"\)/ : file.includes("users") ? /requireSuperAdmin\(request\)/ : file.includes("profile") ? /requireMiniApp\(request, "profile"\)/ : /requireMiniApp\(request, "contact"\)/;
      assert.match(body, guard, `${name} in ${file}`);
    }
  }
  assert.deepEqual(names.sort(), ["archiveContactInquiry", "createUser", "getAccess", "getMyPhoto", "listContactInquiries", "listUsers", "removeMyPhoto", "restoreContactInquiry", "sendUserInvite", "setMyPhoto", "setUserDisabled", "submitContactInquiry", "updateUser"]);
});

test("Firestore and Storage rules use the registry's roles and shareable app ids", () => {
  const rules = read("../../firestore.rules");
  const storage = read("../../storage.rules");
  assert.ok(rules.includes(`function isRole(type) { return type in ${JSON.stringify(USER_TYPES)}; }`));
  for (const id of [...rules.matchAll(/canOpen\("([^"]+)"\)/g)].map((match) => match[1])) assert.ok(ASSIGNABLE_MINI_APP_IDS.includes(id), id);
  assert.match(rules, /match \/contactInquiries\/\{inquiryId\} \{\s*allow read: if canOpen\("contact"\);\s*allow write: if false;/);
  assert.match(rules, /match \/users\/\{uid\} \{\s*allow read: if isActive\(\) && \(request\.auth\.uid == uid \|\| canOpen\("users"\)\);\s*allow write: if false;/);
  for (const text of [rules, storage]) assert.match(text, /me\(\)\.type == "super_admin"|account\(\)\.type == "super_admin"/);
  assert.match(rules, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
  assert.match(storage, /match \/\{allPaths=\*\*\} \{\s*allow read, write: if false;/);
});
