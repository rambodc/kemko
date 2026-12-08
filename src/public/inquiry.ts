import { httpsCallable } from "firebase/functions";
import { functions } from "../core/firebase";

/** Lead forms on /chemicals/sandweb and /sand-control. They use the same callable and payload shape as the
 *  Contact page form, so every lead lands in the same inbox as a "product" inquiry tagged with the product. */
export type LeadForm = { name: string; company: string; email: string; phone: string; wellLocation: string; message: string; website: string };

export async function submitLead(form: LeadForm, productName: string) {
  const { wellLocation, ...rest } = form;
  const location = wellLocation.trim();
  const message = location ? `Well location or region: ${location}\n\n${form.message}` : form.message;
  await httpsCallable(functions, "submitContactInquiry")({ ...rest, inquiryType: "product", productName, message: message.slice(0, 3000) });
}
