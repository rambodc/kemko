// Firestore and Storage rules: access-checked reads, no browser writes. Run: npm run test:rules (starts the emulators).
import { after, before, test } from "node:test";
import { readFile } from "node:fs/promises";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { getBytes, ref, uploadString } from "firebase/storage";

let environment;
const person = (email, type, miniApps = [], extra = {}) => ({ email, firstName: "Test", lastName: "Person", type, miniApps, disabled: false, ...extra });
before(async () => {
  environment = await initializeTestEnvironment({
    projectId: "demo-kemko-rules",
    firestore: { rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8") },
    storage: { rules: await readFile(new URL("../storage.rules", import.meta.url), "utf8") },
  });
  await environment.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "users/boss"), person("boss@kemko.test", "super_admin"));
    await setDoc(doc(db, "users/inbox"), person("inbox@kemko.test", "staff", ["contact"]));
    await setDoc(doc(db, "users/viewer"), person("viewer@kemko.test", "staff", ["users"]));
    await setDoc(doc(db, "users/plain"), person("plain@kemko.test", "staff"));
    await setDoc(doc(db, "users/off"), person("off@kemko.test", "staff", ["contact", "users"], { disabled: true }));
    await setDoc(doc(db, "users/odd"), person("odd@kemko.test", "admin", ["contact", "users"]));
    await setDoc(doc(db, "contactInquiries/one"), { name: "TEST", message: "hello", archived: false });
  });
});
after(async () => environment?.cleanup());
const as = (uid, email = `${uid}@kemko.test`, verified = true) => environment.authenticatedContext(uid, { email, email_verified: verified });

test("contact submissions: super admins and staff it was shared with read, nobody writes", async () => {
  await assertSucceeds(getDocs(collection(as("boss").firestore(), "contactInquiries")));
  await assertSucceeds(getDoc(doc(as("inbox").firestore(), "contactInquiries/one")));
  for (const db of [as("viewer").firestore(), as("plain").firestore(), as("off").firestore(), as("odd").firestore(), as("inbox", "inbox@kemko.test", false).firestore(), as("ghost").firestore(), environment.unauthenticatedContext().firestore()]) {
    await assertFails(getDoc(doc(db, "contactInquiries/one")));
  }
  for (const uid of ["boss", "inbox"]) await assertFails(setDoc(doc(as(uid).firestore(), "contactInquiries/new"), { message: "x" }));
});

test("user records: your own, or all of them with the Users app; never written from a browser", async () => {
  await assertSucceeds(getDoc(doc(as("plain").firestore(), "users/plain")));
  await assertSucceeds(getDoc(doc(as("boss").firestore(), "users/plain")));
  await assertSucceeds(getDoc(doc(as("viewer").firestore(), "users/boss")));
  await assertFails(getDoc(doc(as("inbox").firestore(), "users/plain")));
  await assertFails(getDoc(doc(as("plain").firestore(), "users/boss")));
  await assertFails(getDoc(doc(as("off").firestore(), "users/off")));
  await assertFails(setDoc(doc(as("plain").firestore(), "users/plain"), { miniApps: ["contact"] }, { merge: true }));
  await assertFails(setDoc(doc(as("boss").firestore(), "users/new"), person("new@kemko.test", "staff")));
  await assertFails(getDoc(doc(as("boss").firestore(), "anything/else")));
});

test("Storage stays closed to every browser", async () => {
  const bucket = (uid) => as(uid).storage("gs://demo-kemko-rules.appspot.com");
  await assertFails(getBytes(ref(bucket("boss"), "profile-photos/boss/avatar.jpg")));
  await assertFails(uploadString(ref(bucket("boss"), "anything/file.txt"), "x"));
});
