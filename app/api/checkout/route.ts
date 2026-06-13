import { NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripeKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder'
const stripe = new Stripe(stripeKey, {
  apiVersion: '2026-02-25.clover',
})

interface IncomingItem {
  _id: string
  title: string
  price: number
  quantity: number
  imageUrl?: string
  timeslot?: string
  options?: { group: string; value: string }[]
}

export async function POST(req: Request) {
  try {
    const { items } = (await req.json()) as { items: IncomingItem[] }

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'No items in cart' }, { status: 400 })
    }

    const lineItems = items.map((item) => {
      const metadata: Record<string, string> = {}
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
            name: item.title,
            images: item.imageUrl ? [item.imageUrl] : [],
            ...(Object.keys(metadata).length > 0 && { metadata }),
          },
          unit_amount: item.price,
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
      shipping_address_collection: {
        allowed_countries: ['AU', 'NZ', 'US', 'CA', 'GB'],
      },
    })

    return NextResponse.json({ clientSecret: session.client_secret })
  } catch (error) {
    console.error('Stripe checkout error:', error)
    const message = error instanceof Error ? error.message : 'Checkout failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
