# Order → Sheet + Ticket Email Plan (Pipedream + Resend)

Goal: when someone completes checkout, automatically (a) log their booking to a
Google Sheet for catering/planning, and (b) email them a ticket with a QR code
that carries a unique id we can check off at the door later.

## What changed from v1

v1 wired Google Sheets directly into the app webhook with `googleapis` and a
service-account key. We're dropping that. Instead **Pipedream** subscribes to the
Stripe event and does all the work — Sheet append, QR generation, and the Resend
email. Upshot: **almost no code in this repo changes.** The fiddly
service-account auth and the multiline `GOOGLE_PRIVATE_KEY`-on-Vercel pain both
go away (Pipedream holds the Google + Resend connections).

## The shape of it

```
Customer checks out
      ↓
Stripe processes payment   ← source of truth (never lost)
      ↓
checkout.session.completed   ── fires to TWO endpoints ──┐
      │                                                   │
      ↓ (1) our app webhook                               ↓ (2) Pipedream (NEW)
  app/api/webhooks/stripe/route.ts                    Stripe trigger
  → increments Sanity `booked`                            ↓
  (unchanged — keep as is)                            for each ticket line item:
                                                        • generate unique code
                                                        • append row to Google Sheet
                                                        • render QR for the code
                                                        • Resend → email the ticket
```

Stripe lets one event hit multiple webhook endpoints, so the app webhook and
Pipedream run side by side and independently. We deliberately **don't** move the
Sanity logic into Pipedream — it already works in-app and keeps the app
self-contained. Pipedream only owns the new Sheet + email path.

## What the QR / unique id should be

Recommendation: **generate a short unique code per ticket inside Pipedream**
(e.g. a `nanoid`/UUID), encode *that* in the QR, and write it into its own
column in the Sheet. Then check-off later = scan QR → get code → find the row →
tick an `Attended` column. The Sheet becomes the door ledger.

Why not the alternatives:
- **Name** — not unique (two guests can share a name, one guest books twice),
  and nothing to reconcile against. Fine on the ticket as *display* text, bad as
  the *identifier*.
- **Stripe session id** — unique per *order*, not per *ticket*; a 2-timeslot
  order would share one code. Usable (`{session_id}-{index}`) but uglier than a
  purpose-made code, and leaks a Stripe id into the QR.

Since the code is generated in Pipedream, **nothing in this repo needs to change
for this** — Pipedream is the only place that mints and stores it.

## What a Sheet row looks like

One row **per ticket line item** (each timeslot booking is its own row).

| Column | Source |
|---|---|
| Timestamp | Stripe event time |
| Ticket Code | generated in Pipedream (also QR payload + check-off key) |
| Order ID | Stripe checkout session id (dedupe key) |
| Name | `session.customer_details.name` |
| Email | `session.customer_details.email` |
| Event | line item / product name |
| Timeslot | product metadata `timeslot` |
| Choices | option groups joined, e.g. `Hot Drinks: Earl Grey; Sweet Snacks: Macarons` |
| Quantity | line item quantity |
| Amount | line item amount |
| Attended | blank — you tick this at the door |

## Phase 1 — Accounts & connections (browser, ~20 min)

- [ ] **Google Sheet:** create it, add the header row above, note the Sheet URL.
      (With Pipedream you'll connect Google via OAuth — no service-account JSON,
      no sharing-with-a-`...iam.gserviceaccount.com` step.)
- [ ] **Pipedream account** (pipedream.com). Connect: Stripe, Google Sheets, Resend.
- [ ] **Resend account** (resend.com): verify your sending domain (or use
      `onboarding@resend.dev` for first tests), grab an API key, connect it in
      Pipedream.

## Phase 2 — Build the Pipedream workflow

- [ ] **Trigger:** Stripe → "New Event" (or the `checkout.session.completed`
      trigger). Connect your Stripe account; Pipedream registers its own webhook
      endpoint in Stripe automatically. Filter to `checkout.session.completed`.
- [ ] **Fetch line items:** the event payload doesn't include expanded products,
      so add a Stripe step: list line items for `session.id` with
      `expand[]=data.price.product` — same call the app webhook makes — so each
      item carries `metadata.sanity_id`, `metadata.timeslot`, and the option keys.
- [ ] **Loop per ticket line item** (skip items with no `timeslot` metadata —
      that's how we tell a ticket from an accessory). For each:
  - [ ] **Mint code** — Node step: `nanoid()` (or `crypto.randomUUID()`).
  - [ ] **Append row** — Google Sheets "Add Single Row" with the columns above.
  - [ ] **Render QR** — encode the code. Easiest with no extra deps: build a URL
        like `https://api.qrserver.com/v1/create-qr-code/?data=<code>&size=300x300`
        and drop it straight into the email `<img src>`. (Or a Node `qrcode` step
        that returns a data-URI if you'd rather not depend on a third-party
        image host.)
  - [ ] **Send email** — Resend step: to `customer_details.email`, with the
        ticket layout (name, event, timeslot, the QR image, the code as text
        fallback).

## Phase 3 — Make it safe

- [ ] **Idempotency:** Stripe retries events, so a session can arrive twice →
      duplicate rows + duplicate emails (worse than a dup row). Guard it: before
      processing, look up `Order ID` in the Sheet (Google Sheets "Find Row") and
      bail if it's already there. Pipedream also dedupes by event id on the
      Stripe trigger — lean on that too.
- [ ] **Don't let one failure cascade:** if the email step fails, the row still
      wrote (and vice versa). Pipedream retries per step; fine for our volume.
- [ ] The app webhook's Sanity `booked` increment has the *same* retry-dup
      exposure today (independent of this) — still worth guarding in its own pass.

## Phase 4 — Test

- [ ] In Stripe **test mode**, do a real test purchase (or `stripe trigger
      checkout.session.completed`) → confirm one Sheet row + one email per ticket.
- [ ] Replay the same event in Stripe → confirm **no** duplicate row/email.
- [ ] Buy 2 different timeslots in one order → confirm 2 rows + 2 emails, each
      with its own code/QR.
- [ ] Scan a QR → confirm it reads back the exact code in the Sheet.

## Does the repo change at all?

Mostly no. Two optional touch-ups, neither required to ship:
1. Nothing is needed for the happy path — Pipedream reads metadata the
   `checkout` route already attaches (`timeslot`, `sanity_id`, option groups).
2. *If* you later want the code minted at purchase time (so the app also knows
   it), generate it in `app/api/checkout/route.ts` and stash it in product
   metadata — but generating in Pipedream is simpler and keeps this repo clean.

## Open questions / decisions

1. **QR payload** — recommend a generated per-ticket code (above), not name.
2. **One row per ticket only, or also accessories?** Recommend tickets only
   (the `timeslot`-metadata filter gives this for free).
3. **QR rendering** — third-party image URL (zero deps, simplest) vs. a `qrcode`
   Node step returning a data-URI (no external dependency, slightly more setup).
   Recommend starting with the URL, switch later if you dislike the dependency.
4. Capacity bugs still live in the app webhook, independent of this work:
   quantity > 1 counts as 1 booked seat; no server-side "slot still available?"
   check (oversell risk).

## Effort

Roughly **45–60 min**, almost all of it clicking through the Pipedream workflow
and verifying the Resend domain — there's little-to-no code to write or deploy.

## Reference (current code touchpoints)

- `app/api/webhooks/stripe/route.ts` — the app webhook; verifies signatures,
  handles `checkout.session.completed`, fetches line items with product metadata
  expanded, increments Sanity `booked`. **Unchanged** under this plan.
- `app/api/checkout/route.ts` — attaches `timeslot`, `sanity_id`, and each option
  group to line-item product metadata. This is what Pipedream reads back.
