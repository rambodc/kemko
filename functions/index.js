import { onCall } from "firebase-functions/v2/https";
import { contactNotifyEmail, db, callable, resendApiKey, resolveAccess } from "./core.js";
import { validateInquiry } from "./contact.js";
import { sendInquiryNotification } from "./mailer.js";

export const submitContactInquiry = onCall({ ...callable, secrets: [resendApiKey] }, async (request) => {
  const inquiry = validateInquiry(request.data);
  const ref = db.collection("contactInquiries").doc();
  await ref.set(inquiry);
  let notificationSent = false;
  try {
    await sendInquiryNotification({ ...inquiry, notificationTimestamp: new Date().toISOString() }, resendApiKey.value(), { inquiryId: ref.id, to: contactNotifyEmail.value() });
    notificationSent = true;
  } catch (error) {
    globalThis.console.error("Inquiry email notification failed", error instanceof Error ? error.message : error);
  }
  return { success: true, inquiryId: ref.id, notificationSent };
});

/** What the signed-in account may open (its type and the mini app ids from miniApps.js) and who it is.
 * type is null and profile is null without access. */
export const getAccess = onCall(callable, async (request) => {
  const access = await resolveAccess(request);
  return { type: access?.type ?? null, miniApps: access?.miniApps ?? [], profile: access?.profile ?? null };
});

export * from "./profile-functions.js";
