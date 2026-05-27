import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { writeClient } from '@/sanity/lib/write-client'
import { groq } from 'next-sanity'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2026-02-25.clover',
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || ''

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
  }

  return NextResponse.json({ received: true })
}
