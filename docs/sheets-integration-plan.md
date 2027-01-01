# Order → Sheet + Ticket Email (in-app: googleapis + Resend)

> **Updated January 2027.** Where this differs from the text below, this is right:
> - The steps live in `lib/ticket-orders.ts`. Each **seat** gets its own code, sheet
>   row and PDF page, and one email covers the whole order.
> - Codes are worked out from the order, so a repeat delivery gives the same code.
> - Each step is safe to repeat. What has been done is kept in a private Sanity
>   document, `ticketOrder.<session id>`. If a step fails the webhook returns 500 and
>   Stripe tries again; resending the event from Stripe also works.
> - Tickets are recognised by `_type: ticket` in the metadata, not by a timeslot.
> - A tab name that doesn't exist falls back to the default tab.
> - Set `OWNER_ALERT_EMAIL` to be emailed when an order needs attention.

Goal: when someone completes checkout, automatically (a) log their booking to a
Google Sheet for catering/planning, and (b) email them a ticket with a QR code
that carries a unique id we can check off at the door later.

**Status: code-complete.** Everything below is wired directly into the app's
Stripe webhook — no Pipedream, no external workflow tool. What remains is config
+ verification (see Phase 4).

## The shape of it

```
Customer checks out
      ↓
Stripe processes payment   ← source of truth (never lost)
      ↓
checkout.session.completed
      ↓
app/api/webhooks/stripe/route.ts   ← verifies signature, then:
      │
      ├─ (existing) increments Sanity `booked` for each ticket line item
      │
      └─ (ticketing) for each ticket line item:
           • mint a unique code            (lib/ticket.ts → ticketCode)
           • build a one-page PDF w/ QR    (lib/ticket.ts → buildTicketPdf)
           • email the ticket to the guest (lib/email.ts  → sendTicketEmail)
           • append a row to Google Sheet  (lib/sheets.ts → appendBookingRows)
```

It's all one webhook handler. The Sheet + email path is wrapped in a `try/catch`
so any failure there **never** fails the webhook — a missed row is annoying, but
a failed webhook makes Stripe retry forever. Stripe stays the record of truth.

## Multiple events → multiple tabs

The flow is generic: **every** `ticket` document in Sanity flows through this same
path, so adding a new event (e.g. "A Mother's Wardrobe – Teddy Charm Supper
Workshop") needs no code. Each event chooses its own Google Sheet tab via the
**Bookings Sheet Tab** (`sheetTab`) field on the ticket in the Studio:

- `sheetTab` blank → logs to the default tab (`GOOGLE_SHEETS_TAB`, else `Sheet1`).
- `sheetTab = "Sheet2"` → logs to Sheet2. (Must match the tab name **exactly**.)

The webhook reads `sheetTab` from Sanity (keyed by the ticket's `_id`, which rides
along in Stripe product metadata as `sanity_id`), groups each order's rows by tab,
and appends + dedupes **per tab**. Event names on the ticket PDF / email / Sheet
come from the actual product name per line item — `EVENT_NAME` is only a fallback.

## The unique id (QR payload + check-off key)

A short, human-readable code is minted **per ticket line item** in
`lib/ticket.ts` (`ticketCode()` — 8 chars from an unambiguous alphabet, no
`0/O/1/I`). That same code is:
- encoded in the QR on the PDF ticket,
- printed as text on the ticket (read aloud / typed at the door if a scan fails),
- written to the **Ticket Code** column in the Sheet.

Check-off later = scan QR → get code → find the row → tick the **Attended**
column. The Sheet is the door ledger.

## What a Sheet row looks like

One row **per ticket line item** (each timeslot booking is its own row). Column
order is defined in `lib/sheets.ts` and **must match the Sheet's header row**:

| Column | Source (in `app/api/webhooks/stripe/route.ts`) |
|---|---|
| Timestamp | `new Date().toISOString()` |
| Ticket Code | `ticketCode()` (also QR payload + check-off key) |
| Order ID | Stripe checkout session id (dedupe key) |
| Name | `session.customer_details.name` (falls back to "Guest") |
| Email | `session.customer_details.email` |
| Event | line item / product name (the event's name; `EVENT_NAME` is fallback only) |
| Timeslot | product metadata `timeslot` |
| Choices | option groups joined, e.g. `Hot Drinks: Earl Grey; Sweet Snacks: Macarons` |
| Quantity | line item quantity |
| Amount | line item `amount_total` / 100 |
| Attended | blank — you tick this at the door |

"Tickets" are distinguished from accessories by the presence of `timeslot`
metadata; line items without it are skipped.

## Phase 1 — Accounts & connections (browser, ~20 min)  ✅ done

- [x] **Google Sheet:** created, header row added (column order above), Sheet URL
      noted. Sheet **shared with the service-account email as Editor** (else every
      write 403s).
- [x] **Google Cloud service account:** created, Sheets API enabled, JSON key
      downloaded (`GOOGLE_SERVICE_ACCOUNT_EMAIL` + `GOOGLE_PRIVATE_KEY`).
- [x] **Resend account:** sending domain verified (or `onboarding@resend.dev` for
      first tests), API key created.

## Phase 2 — Code  ✅ done

All in the repo today:

- [x] `lib/sheets.ts` — `googleapis` JWT auth (service account), `orderAlreadyLogged()`
      (reads the Order ID column for idempotency) and `appendBookingRows()`.
- [x] `lib/ticket.ts` — `ticketCode()` and `buildTicketPdf()` (QR via `qrcode`,
      PDF via `pdf-lib`, returned base64).
- [x] `lib/email.ts` — `sendTicketEmail()` via Resend, HTML body + PDF attachment.
- [x] `app/api/webhooks/stripe/route.ts` — ties it together: Sanity `booked`
      bump, then the Sheet + email path (idempotency guard, tickets-only filter,
      failures swallowed so the webhook still 200s).

## Phase 3 — Env vars  ✅ set (local + production)

All documented in `.env.placeholder`:

```
EVENT_NAME                      # shown on ticket/email/Sheet
GOOGLE_SHEETS_ID                # the long string in the Sheet URL
GOOGLE_SHEETS_TAB               # tab name (optional, defaults to "Sheet1")
GOOGLE_SERVICE_ACCOUNT_EMAIL    # ...iam.gserviceaccount.com — share the Sheet with this!
GOOGLE_PRIVATE_KEY              # from the service-account JSON; literal \n for newlines, quoted
RESEND_API_KEY                  # re_... from resend.com
RESEND_FROM                     # "Ecriture Studios <tickets@yourdomain.com>" — verify domain first
STRIPE_WEBHOOK_SECRET           # whsec_... — Stripe CLI (local) or dashboard (production)
```

> Note: `lib/email.ts` and `lib/sheets.ts` construct their clients at module
> load. If an env var is missing, the build can fail at "Collecting page data"
> (this is exactly the `RESEND_API_KEY` build break we hit). Keep all of these
> present in every environment that builds.

## Phase 4 — Test  ⬜ remaining

- [ ] In Stripe **test mode**, do a real test purchase (or `stripe trigger
      checkout.session.completed`) → confirm one Sheet row + one email per ticket.
- [ ] Replay the same event in Stripe → confirm **no** duplicate row/email
      (the `orderAlreadyLogged` guard).
- [ ] Buy 2 different timeslots in one order → confirm 2 rows + 2 emails, each
      with its own code/QR.
- [ ] Scan a QR → confirm it reads back the exact code in the Sheet.

## Known gaps / follow-ups

1. **Idempotency is best-effort, not atomic.** `orderAlreadyLogged()` reads the
   Sheet then writes — two near-simultaneous deliveries of the same event could
   both pass the check before either appends. Low risk at our volume; Stripe's
   own retry spacing makes a true race unlikely. The email is the worse dup
   (a second row is easy to ignore; a second email isn't).
2. **Sheet + email aren't transactional.** If the email send throws mid-loop, any
   rows already pushed in that request still get appended at the end — but rows
   for items after the throw won't. Acceptable for now; revisit if it bites.
3. **Capacity bugs in the Sanity `booked` path (pre-existing, independent):**
   `quantity > 1` still counts as a single booked seat, and there's no
   server-side "slot still available?" check (oversell risk).

## Reference (code touchpoints)

- `app/api/webhooks/stripe/route.ts` — the webhook; signature verify,
  `checkout.session.completed`, line-item fetch with product metadata expanded,
  Sanity `booked` bump, then Sheet log + ticket email.
- `app/api/checkout/route.ts` — attaches `timeslot`, `sanity_id`, and each option
  group to line-item product metadata. This is what the webhook reads back.
- `lib/sheets.ts` · `lib/ticket.ts` · `lib/email.ts` — Sheet, ticket/QR/PDF, email.
