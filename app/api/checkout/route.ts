import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { client } from '@/sanity/lib/client'
import { getCheckoutItemsQuery } from '@/sanity/lib/queries'
import { PICKUP_LOCATIONS, SHIPPING_RATE, type Fulfilment } from '@/lib/fulfilment'

const stripeKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder'
const stripe = new Stripe(stripeKey, {
  apiVersion: '2026-02-25.clover',
})

interface IncomingItem {
  _id: string
  quantity: number
  timeslot?: string
  options?: { group: string; value: string }[]
}

interface CatalogueItem {
  _id: string
  title: string
  price: number
  fulfilment: Fulfilment | null // null for tickets
  imageUrl: string | null
}

export async function POST(req: Request) {
  try {
    const { items } = (await req.json()) as { items: IncomingItem[] }

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'No items in cart' }, { status: 400 })
    }

    // Never trust the browser's price: look everything up in Sanity.
    const catalogue = await client.fetch<CatalogueItem[]>(
      getCheckoutItemsQuery,
      { ids: items.map((item) => item._id) },
      { cache: 'no-store' }
    )
    const byId = new Map(catalogue.map((entry) => [entry._id, entry]))

    if (items.some((item) => !byId.has(item._id))) {
      return NextResponse.json(
        { error: 'Something in your basket is no longer available. Please remove it and try again.' },
        { status: 400 }
      )
    }

    const needsShipping = catalogue.some((entry) => entry.fulfilment === 'shipping')
    const needsPickup = catalogue.some((entry) => entry.fulfilment === 'pickup')

    const lineItems = items.map((item) => {
      const entry = byId.get(item._id)!
      const metadata: Record<string, string> = {}
      // Products only: the webhook prints any extra ticket metadata on the
      // guest's PDF and in the bookings sheet.
      if (entry.fulfilment) metadata.fulfilment = entry.fulfilment
      if (item.timeslot) {
        metadata.sanity_id = item._id
        metadata.timeslot = item.timeslot
      }
      // Flatten each chosen option into readable metadata (shown in the Stripe
      // dashboard for fulfilment). Category names are slugged into safe keys.
      for (const opt of item.options ?? []) {
        const key =
          opt.group
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 40) || 'option'
        metadata[key] = opt.value
      }

      return {
        price_data: {
          currency: 'aud',
          product_data: {
            name: entry.title,
            images: entry.imageUrl ? [entry.imageUrl] : [],
            ...(entry.fulfilment === 'pickup' && { description: 'Pick-up only' }),
            ...(Object.keys(metadata).length > 0 && { metadata }),
          },
          unit_amount: entry.price,
        },
        quantity: item.quantity,
      }
    })

    const origin = req.headers.get('origin') ?? ''

    const session = await stripe.checkout.sessions.create({
      ui_mode: 'embedded',
      mode: 'payment',
      line_items: lineItems,
      return_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      // Only ask for what the order needs: an address if something is being
      // posted, a pick-up location if something is being collected.
      ...(needsShipping && {
        shipping_address_collection: { allowed_countries: ['AU'] },
        shipping_options: [
          {
            shipping_rate_data: {
              type: 'fixed_amount',
              display_name: 'Flat-rate shipping',
              fixed_amount: { amount: SHIPPING_RATE, currency: 'aud' },
            },
          },
        ],
      }),
      ...(needsPickup && {
        custom_fields: [
          {
            key: 'pickup_location',
            label: { type: 'custom', custom: 'Pick-up location' },
            type: 'dropdown',
            dropdown: { options: PICKUP_LOCATIONS },
          },
        ],
        custom_text: {
          submit: { message: 'We will email you to arrange a pick-up time.' },
        },
      }),
    })

    return NextResponse.json({ clientSecret: session.client_secret })
  } catch (error) {
    console.error('Stripe checkout error:', error)
    const message = error instanceof Error ? error.message : 'Checkout failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
