import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { issueTickets, ticketLines } from '@/lib/ticket-orders'

// pdf-lib, qrcode and crypto need the Node runtime (not edge).
export const runtime = 'nodejs'
export const maxDuration = 60

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2026-02-25.clover',
})

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is not set, so orders cannot be processed')
    return NextResponse.json({ error: 'Webhook is not configured' }, { status: 500 })
  }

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

  if (
    event.type === 'checkout.session.completed' ||
    event.type === 'checkout.session.async_payment_succeeded'
  ) {
    const session = event.data.object
    // Slow payment methods finish checkout first and pay later; the second event
    // above arrives when they do.
    if (session.payment_status === 'unpaid') return NextResponse.json({ received: true })

    // Stripe returns 10 lines at a time unless asked for all of them.
    const items = await stripe.checkout.sessions
      .listLineItems(session.id, { limit: 100, expand: ['data.price.product'] })
      .autoPagingToArray({ limit: 1000 })
    const lines = ticketLines(session.id, items)

    // An error makes Stripe deliver the order again later, which is safe to repeat.
    if (lines.length > 0 && !(await issueTickets(session, lines))) {
      return NextResponse.json({ error: 'Some steps failed' }, { status: 500 })
    }
  }

  return NextResponse.json({ received: true })
}
