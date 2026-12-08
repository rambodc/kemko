// Checks access end to end against the LOCAL emulators (run seed.mjs first):
//   node scripts/emulators/check-roles.mjs
// Signs in as each seeded account and calls the real callables, then reads Firestore directly as each account
// so the security rules are exercised too. Nothing here talks to kemko-ca.
import assert from "node:assert/strict";
import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore, setDoc } from "firebase/firestore";
import { connectFunctionsEmulator, getFunctions, httpsCallable } from "firebase/functions";
import { ACCOUNTS, PASSWORD, PROJECT } from "./seed.mjs";

const app = initializeApp({ apiKey: "demo-key", projectId: PROJECT, authDomain: `${PROJECT}.firebaseapp.com` });
const auth = getAuth(app);
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
const db = getFirestore(app);
connectFirestoreEmulator(db, "127.0.0.1", 8080);
const functions = getFunctions(app, "us-central1");
connectFunctionsEmulator(functions, "127.0.0.1", 5001);
const call = (name, data) => httpsCallable(functions, name)(data).then((result) => result.data);
const denied = async (promise, what) => {
  await assert.rejects(promise, (error) => /permission-denied|not authorized|PERMISSION_DENIED|insufficient permissions|failed-precondition/i.test(`${error.code} ${error.message}`), what);
  console.log(`  ✔ refused: ${what}`);
};
const allowed = async (promise, what) => { const value = await promise; console.log(`  ✔ allowed: ${what}`); return value; };
const account = (key) => ACCOUNTS.find((item) => item.key === key);
const as = async (key) => { await signOut(auth); await signInWithEmailAndPassword(auth, account(key).email, PASSWORD); console.log(`\n${account(key).type} ${account(key).email} (shared: ${JSON.stringify(account(key).miniApps)})`); return auth.currentUser.uid; };
const ids = {};
const profileOf = (key, over = {}) => ({ uid: ids[key], firstName: account(key).firstName, lastName: account(key).lastName, email: account(key).email, type: account(key).type, miniApps: account(key).miniApps, ...over });

await as("super");
assert.deepEqual((await allowed(call("getAccess"), "getAccess")).miniApps, ["profile", "contact", "users"]);
const { users } = await allowed(call("listUsers"), "listUsers");
for (const item of ACCOUNTS) ids[item.key] = users.find((user) => user.email === item.email).uid;
const inbox = await allowed(call("listContactInquiries", { archived: false }), "listContactInquiries");
assert.ok(inbox.inquiries.length >= 3);
await allowed(getDocs(collection(db, "contactInquiries")), "read contactInquiries in Firestore (rules)");
await allowed(getDocs(collection(db, "users")), "read every user record in Firestore (rules)");
await denied(setDoc(doc(db, "contactInquiries", "browser-write"), { message: "x" }), "write contactInquiries from the browser (rules)");
const email = `new-person-${Date.now()}@kemko.test`;
const created = await allowed(call("createUser", { firstName: "New", lastName: "Person", email }), "createUser with no role picked");
assert.equal(created.invite.sent, true, "invite is a dry run in the emulator");
let fresh = (await call("listUsers")).users.find((user) => user.uid === created.uid);
assert.equal(fresh.type, "staff", "new accounts default to staff");
assert.deepEqual(fresh.miniApps, [], "new staff get nothing shared");
await allowed(call("updateUser", { uid: created.uid, firstName: "New", lastName: "Person", email, type: "staff", miniApps: ["contact"] }), "share Contact Inbox with the new staff member");
fresh = (await call("listUsers")).users.find((user) => user.uid === created.uid);
assert.deepEqual(fresh.miniApps, ["contact"]);
await allowed(call("setUserDisabled", { uid: created.uid, disabled: true }), "setUserDisabled");
await denied(call("updateUser", profileOf("super", { uid: ids.super, type: "staff" })), "demoting yourself (last super admin)");

await as("shared");
assert.deepEqual((await allowed(call("getAccess"), "getAccess")).miniApps, ["profile", "contact", "users"]);
await allowed(call("listUsers"), "listUsers (view only)");
await allowed(call("listContactInquiries", { archived: false }), "listContactInquiries");
await allowed(call("archiveContactInquiry", { inquiryId: inbox.inquiries[0].id }).then(() => call("restoreContactInquiry", { inquiryId: inbox.inquiries[0].id })), "archive + restore a message");
await allowed(getDocs(collection(db, "contactInquiries")), "read contactInquiries in Firestore (rules)");
await allowed(getDocs(collection(db, "users")), "read user records in Firestore (rules, Users shared)");
await denied(call("createUser", { firstName: "Not", lastName: "Allowed", email: `nope-${Date.now()}@kemko.test` }), "createUser");
await denied(call("updateUser", profileOf("staff", { miniApps: ["contact"] })), "share an app with someone else");
await denied(call("updateUser", profileOf("staff", { type: "super_admin" })), "change someone's role");
await denied(call("updateUser", profileOf("shared", { type: "super_admin" })), "promote yourself to super admin");
await denied(call("setUserDisabled", { uid: ids.staff, disabled: true }), "setUserDisabled");
await denied(call("sendUserInvite", { uid: ids.staff }), "sendUserInvite");
await denied(setDoc(doc(db, "users", ids.shared), { type: "super_admin" }, { merge: true }), "write own user record from the browser (rules)");

await as("staff");
assert.deepEqual((await allowed(call("getAccess"), "getAccess")).miniApps, ["profile"]);
await allowed(getDoc(doc(db, "users", ids.staff)), "read own user record in Firestore (rules)");
await denied(getDoc(doc(db, "users", ids.super)), "read another user's record in Firestore (rules)");
await denied(call("listUsers"), "listUsers");
await denied(call("listContactInquiries", { archived: false }), "listContactInquiries");
await denied(call("archiveContactInquiry", { inquiryId: inbox.inquiries[0].id }), "archiveContactInquiry");
await denied(getDocs(collection(db, "contactInquiries")), "read contactInquiries in Firestore (rules)");
await denied(getDoc(doc(db, "contactInquiries", inbox.inquiries[0].id)), "read one contact submission in Firestore (rules)");
await denied(call("createUser", { firstName: "Not", lastName: "Allowed", email: `nope2-${Date.now()}@kemko.test` }), "createUser");
await denied(setDoc(doc(db, "users", ids.staff), { miniApps: ["contact", "users"] }, { merge: true }), "share apps with yourself from the browser (rules)");

await signOut(auth);
console.log("\nsigned out");
await denied(call("listContactInquiries", { archived: false }), "listContactInquiries");
await denied(getDocs(collection(db, "contactInquiries")), "read contactInquiries in Firestore (rules)");
console.log("\nAll access checks passed.");
process.exit(0);
