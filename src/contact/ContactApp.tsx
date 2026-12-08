import { Navigate, Route, Routes } from "react-router-dom";
import ContactInbox from "./ContactInbox";
import ContactDetail from "./ContactDetail";

/** Contact Inbox: the list at `/contact-inbox`, one message at `/contact-inbox/:inquiryId`. */
export default function ContactApp() {
  return <Routes>
    <Route index element={<ContactInbox />} />
    <Route path=":inquiryId" element={<ContactDetail />} />
    <Route path="*" element={<Navigate to="/contact-inbox" replace />} />
  </Routes>;
}
