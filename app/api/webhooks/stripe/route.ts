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

// The event these tickets are for — shown on the ticket/email/Sheet.
const EVENT_NAME = process.env.EVENT_NAME || 'Ecriture Studios Event'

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
      // Idempotency: Stripe retries events, so guard against duplicate rows/emails.
      if (await orderAlreadyLogged(session.id)) {
        return NextResponse.json({ received: true, note: 'order already logged' })
      }

      const name = session.customer_details?.name ?? 'Guest'
      const email = session.customer_details?.email
      const rows: BookingRow[] = []

      for (const item of lineItems.data) {
        const product = item.price?.product as Stripe.Product | undefined
        const meta = product?.metadata ?? {}
        if (!meta.timeslot) continue // tickets only (skip accessories)

        const code = ticketCode()
        const choices = Object.entries(meta)
          .filter(([k]) => k !== 'sanity_id' && k !== 'timeslot')
          .map(([k, v]) => `${deslug(k)}: ${v}`)
          .join('; ')
        const amount = ((item.amount_total ?? 0) / 100).toFixed(2)

        rows.push([
          new Date().toISOString(), // Timestamp
          code,                     // Ticket Code
          session.id,               // Order ID
          name,                     // Name
          email ?? '',              // Email
          product?.name ?? '',      // Event
          meta.timeslot,            // Timeslot
          choices,                  // Choices
          item.quantity ?? 1,       // Quantity
          amount,                   // Amount
          '',                       // Attended (ticked at the door)
        ])

        if (email) {
          const pdfBase64 = await buildTicketPdf({
            eventName: EVENT_NAME,
            name,
            timeslot: meta.timeslot,
            choices,
            code,
          })
          await sendTicketEmail({
            to: email,
            eventName: EVENT_NAME,
            name,
            timeslot: meta.timeslot,
            choices,
            code,
            pdfBase64,
          })
        }
      }

      await appendBookingRows(rows)
    } catch (err) {
      console.error('Sheet/email step failed (webhook still OK):', err)
    }
  }

  return NextResponse.json({ received: true })
}
