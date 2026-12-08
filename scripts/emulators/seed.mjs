// Seeds the LOCAL Firebase emulators (never kemko-ca) with three test accounts and example contact submissions:
// a super admin, a staff member the super admin shared Contact Inbox and Users with, and a staff member with nothing shared.
// Run while `firebase emulators:start --only auth,firestore,functions,storage --project demo-kemko` is up:
//   node scripts/emulators/seed.mjs
// Every account uses the password below. The submissions go through the real submitContactInquiry function,
// which saves them to contactInquiries and, in the emulator, logs the email instead of sending it.
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

export const PROJECT = "demo-kemko";
export const PASSWORD = "Test-only-123!";
export const ACCOUNTS = [
  { key: "super", email: "super.admin@kemko.test", firstName: "Sam", lastName: "Superadmin", type: "super_admin", miniApps: [] },
  { key: "shared", email: "staff.shared@kemko.test", firstName: "Avery", lastName: "Staff", type: "staff", miniApps: ["contact", "users"] },
  { key: "staff", email: "staff@kemko.test", firstName: "Uma", lastName: "Staff", type: "staff", miniApps: [] },
];
const SUBMISSIONS = [
  { inquiryType: "product", productName: "SandWeb", name: "TEST DATA – Jordan Field", email: "jordan.test@example.com", company: "Example Energy (test)", phone: "403-555-0101", message: "TEST DATA. We are planning a 12-well pad near Grande Prairie and want pricing and lead times for SandWeb. Can someone call me this week?" },
  { inquiryType: "operations", name: "TEST DATA – Priya Ops", email: "priya.test@example.com", company: "Sample Drilling Ltd. (test)", message: "TEST DATA. Looking for drilling fluid support on two rigs starting in January. Please send a contact for the Alberta field team." },
  { inquiryType: "general", name: "TEST DATA – Chris Caller", phone: "780-555-0199", message: "TEST DATA. Phone-only enquiry: please call me back about becoming a distributor in Saskatchewan." },
  { inquiryType: "product", productName: "Sand Control", name: "TEST DATA – Morgan Archive", email: "morgan.test@example.com", company: "Archive Co. (test)", message: "TEST DATA. This one is archived to show the Archived folder." },
];

process.env.FIRESTORE_EMULATOR_HOST ||= "127.0.0.1:8080";
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= "127.0.0.1:9099";
const FUNCTIONS = `http://127.0.0.1:5001/${PROJECT}/us-central1`;

async function main() {
  initializeApp({ projectId: PROJECT });
  const auth = getAuth();
  const db = getFirestore();
  for (const account of ACCOUNTS) {
    const existing = await auth.getUserByEmail(account.email).catch(() => null);
    const user = existing ?? await auth.createUser({ email: account.email, password: PASSWORD, emailVerified: true, displayName: `${account.firstName} ${account.lastName}` });
    await db.collection("users").doc(user.uid).set({ email: account.email, firstName: account.firstName, lastName: account.lastName, type: account.type, miniApps: account.miniApps, photo: null, invite: null, disabled: false, createdAt: FieldValue.serverTimestamp(), createdBy: "seed", updatedAt: FieldValue.serverTimestamp(), updatedBy: "seed" });
    console.log(`${account.type.padEnd(11)} ${account.email.padEnd(26)} shared=${JSON.stringify(account.miniApps)}  uid=${user.uid}`);
  }
  const existing = await db.collection("contactInquiries").get();
  if (existing.empty) {
    for (const submission of SUBMISSIONS) {
      const response = await fetch(`${FUNCTIONS}/submitContactInquiry`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: { ...submission, website: "" } }) });
      const body = await response.json();
      if (!response.ok) throw new Error(JSON.stringify(body));
      if (submission.name.includes("Archive")) await db.collection("contactInquiries").doc(body.result.inquiryId).update({ archived: true });
      console.log(`submission  ${body.result.inquiryId}  notificationSent=${body.result.notificationSent} (emulator: logged, not emailed)`);
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
  console.log(`Password for every test account: ${PASSWORD}`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
