# Contact Inbox (`contact`)

Shareable: super admins, and staff it was shared with. Routes `/contact-inbox` and `/contact-inbox/:inquiryId` (nested in `src/contact/ContactApp.tsx`).

## Screens

- Inbox (`src/contact/ContactInbox.tsx`): Active and Archived, search (`?archived=1`, `?q=`), newest first. Each row shows the sender, email or phone, company, type and product, and the start of the message.
- Message (`src/contact/ContactDetail.tsx`): type, product, date, name, email, phone, company, status, the message, and any stored `legacy` fields. Archive and Restore.

The public form is not this mini app. It is `/contact-us` in `src/public/PublicSite.tsx` and calls `submitContactInquiry` without sign-in.

## Firestore

`contactInquiries/{id}`. Only `submitContactInquiry` creates documents and only the archive/restore callables change them; the browser cannot write. `firestore.rules` allow reads only for accounts that can open it (`canOpen("contact")`).

Written by `validateInquiry` in `functions/contact.js`:

- `schemaVersion` (1), `inquiryType` (`operations`, `product`, `general`; older stored inquiries may still say `careers`)
- `name`, `message`, `archived` (false on create), `createdAt`
- `email` and/or `phone` (at least one), optional `productName`, `company`

The inbox callable loads the latest 500 by `createdAt` and filters in memory.

## Code

- Frontend: `src/contact/ContactApp.tsx`, `ContactInbox.tsx`, `ContactDetail.tsx`, `inbox.ts`.
- Functions: `submitContactInquiry`, `listContactInquiries`, `archiveContactInquiry`, `restoreContactInquiry` in `functions/index.js`. List, archive and restore call `requireMiniApp(request, "contact")`.

## Connections

Each public submission is saved first, then emailed to `CONTACT_NOTIFY_EMAIL` (`functions/.env`, `rambodr@uniquem.ca`) from `Kemko Website <website@uniquem.ca>` through Resend. The submission is kept even when the email fails. In the Firebase emulator the email is only logged.
