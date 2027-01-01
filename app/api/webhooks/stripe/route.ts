import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { writeClient } from '@/sanity/lib/write-client'
import { groq } from 'next-sanity'
import { appendBookingRows, orderAlreadyLogged, type BookingRow } from '@/lib/sheets'
import { buildTicketPdf, ticketCode } from '@/lib/ticket'
import { sendTicketEmail } from '@/lib/email'

// pdf-lib, qrcode and crypto need the Node runtime (not edge).
export const runtime = 'nodejs'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2026-02-25.clover',
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || ''

// Fallback event name, only used if a line item somehow has no product name.
const EVENT_NAME = process.env.EVENT_NAME || 'Ecriture Studios Event'

// Default Sheet tab when an event doesn't set its own `sheetTab` in Sanity.
const DEFAULT_TAB = process.env.GOOGLE_SHEETS_TAB || 'Sheet1'

// Turn slugged option metadata keys back into readable labels, e.g.
// "hot_drinks" -> "Hot Drinks".
function deslug(key: string): string {
  return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export async function POST(req: Request) {
  const rawBody = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Webhook verification failed'
    return NextResponse.json({ error: message }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session

    // Retrieve line items with product metadata expanded
    const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
      expand: ['data.price.product'],
    })

    // ── Existing behaviour: bump Sanity `booked` for each ticket line item ──
    for (const item of lineItems.data) {
      const product = item.price?.product as Stripe.Product | undefined
      const { sanity_id, timeslot } = product?.metadata ?? {}

      if (!sanity_id || !timeslot) continue

      // Find the _key of the matching timeslot in Sanity
      const doc = await writeClient.fetch<{ timeslotKey: string } | null>(
        groq`*[_type == "ticket" && _id == $id][0]{
          "timeslotKey": timeslots[label == $label][0]._key
        }`,
        { id: sanity_id, label: timeslot }
      )

      if (!doc?.timeslotKey) continue

      await writeClient
        .patch(sanity_id)
        .inc({ [`timeslots[_key == "${doc.timeslotKey}"].booked`]: 1 })
        .commit()
    }

    // ── New: log to the Sheet + email each guest a ticket with a QR code. ──
    // Wrapped so any failure here NEVER fails the webhook (a missed row is
    // annoying; a failed webhook makes Stripe retry forever).
    try {
      const name =
        session.customer_details?.individual_name ?? session.customer_details?.name ?? 'Guest'
      const email = session.customer_details?.email

      // Each event logs to its own Sheet tab (set on the Sanity ticket as
      // `sheetTab`). Cache lookups so we only hit Sanity once per event.
      const tabCache = new Map<string, string>()
      async function tabForTicket(sanityId?: string): Promise<string> {
        if (!sanityId) return DEFAULT_TAB
        const cached = tabCache.get(sanityId)
        if (cached) return cached
        const doc = await writeClient.fetch<{ sheetTab?: string } | null>(
          groq`*[_type == "ticket" && _id == $id][0]{ sheetTab }`,
          { id: sanityId }
        )
        const tab = doc?.sheetTab?.trim() || DEFAULT_TAB
        tabCache.set(sanityId, tab)
        return tab
      }

      // Group each ticket's row + email by destination tab so we can dedupe and
      // append per tab (an order could, in theory, span events/tabs).
      const byTab = new Map<string, { rows: BookingRow[]; emails: (() => Promise<void>)[] }>()

      for (const item of lineItems.data) {
        const product = item.price?.product as Stripe.Product | undefined
        const meta = product?.metadata ?? {}
        if (!meta.timeslot) continue // tickets only (skip accessories)

        // Use the real product/event name (per event), falling back to EVENT_NAME.
        const eventName = product?.name || EVENT_NAME
        const tab = await tabForTicket(meta.sanity_id)
        const code = ticketCode()
        const choices = Object.entries(meta)
          .filter(([k]) => k !== 'sanity_id' && k !== 'timeslot')
          .map(([k, v]) => `${deslug(k)}: ${v}`)
          .join('; ')
        const amount = ((item.amount_total ?? 0) / 100).toFixed(2)

        const group = byTab.get(tab) ?? { rows: [], emails: [] }
        group.rows.push([
          new Date().toISOString(), // Timestamp
          code,                     // Ticket Code
          session.id,               // Order ID
          name,                     // Name
          email ?? '',              // Email
          eventName,                // Event
          meta.timeslot,            // Timeslot
          choices,                  // Choices
          item.quantity ?? 1,       // Quantity
          amount,                   // Amount
          '',                       // Attended (ticked at the door)
        ])

        if (email) {
          const timeslot = meta.timeslot
          group.emails.push(async () => {
            const pdfBase64 = await buildTicketPdf({ eventName, name, timeslot, choices, code })
            await sendTicketEmail({ to: email, eventName, name, timeslot, choices, code, pdfBase64 })
          })
        }
        byTab.set(tab, group)
      }

      // Per-tab idempotency: Stripe retries events, so skip a tab if this order is
      // already logged there. Write the row (durable ledger) before sending emails.
      for (const [tab, group] of byTab) {
        if (await orderAlreadyLogged(session.id, tab)) continue
        await appendBookingRows(group.rows, tab)
        for (const send of group.emails) await send()
      }
    } catch (err) {
      console.error('Sheet/email step failed (webhook still OK):', err)
    }
  }

  return NextResponse.json({ received: true })
}
