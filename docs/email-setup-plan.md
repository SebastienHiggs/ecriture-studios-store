# Email Setup Plan — Resend + React Email

## Phase 1 — Install & configure

- [ ] Create a [Resend](https://resend.com) account
- [ ] Add `RESEND_API_KEY` to `.env.local` and `.env.placeholder`
- [ ] `npm install resend @react-email/components react-email`

## Phase 2 — Build the email template (no Stripe needed)

React Email's dev server renders templates with mock data locally — no deploys, no Stripe.

- [ ] Create `emails/OrderConfirmation.tsx` — a React component that accepts:
  - Customer name + email
  - Array of items (name, quantity, price)
  - Order total
- [ ] Run `npx react-email dev` and preview at `localhost:3000`
- [ ] Style to match Ecriture Studios brand (navy + sand, serif headings)
- [ ] Confirm it looks good in the preview before wiring anything up

## Phase 3 — Send route

- [ ] Create `app/api/send-order-confirmation/route.ts`
  - Accepts order data in the POST body
  - Renders `OrderConfirmation` with Resend and sends to customer email
- [ ] Test by hitting the route manually (e.g. with a `curl` or a test button in the app)

## Phase 4 — Stripe webhook

> This phase connects real payments to the email. Skip until Phase 3 is confirmed working.

- [ ] Install the [Stripe CLI](https://stripe.com/docs/stripe-cli)
- [ ] Create `app/api/webhooks/stripe/route.ts`
  - Verifies the Stripe webhook signature
  - Handles `checkout.session.completed`
  - Extracts customer + line item info from the session
  - Calls the send route (or calls Resend directly)
- [ ] Run `stripe listen --forward-to localhost:3000/api/webhooks/stripe` to tunnel live Stripe events to local
- [ ] Add `STRIPE_WEBHOOK_SECRET` to `.env.local` and `.env.placeholder`
- [ ] Test end-to-end: real Stripe checkout → webhook fires → email arrives

## Phase 5 — Deploy

- [ ] Add `RESEND_API_KEY` and `STRIPE_WEBHOOK_SECRET` to Vercel environment variables
- [ ] Register the live webhook endpoint in the Stripe dashboard (`/api/webhooks/stripe`)
- [ ] Do a real end-to-end purchase and confirm email arrives
