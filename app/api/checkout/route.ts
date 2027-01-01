import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { client } from '@/sanity/lib/client'
import { getCheckoutItemsQuery } from '@/sanity/lib/queries'
import { orderFulfilment, PICKUP_LOCATION, SHIPPING_RATE, type Fulfilment } from '@/lib/fulfilment'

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
  _type: 'product' | 'ticket'
  title: string
  price: number
  fulfilment: Fulfilment | null // null for tickets
  timeslots: string[] | null // tickets only
  optionGroups: { title: string; options: string[] | null }[] | null // tickets only
  imageUrl: string | null
}

// Timeslots and options become metadata the webhook relies on, so only accept
// choices the event really offers. Products have neither.
function validChoices(item: IncomingItem, entry: CatalogueItem): boolean {
  return (
    (!item.timeslot || (entry.timeslots ?? []).includes(item.timeslot)) &&
    (item.options ?? []).every((opt) =>
      (entry.optionGroups ?? []).some(
        (group) => group.title === opt.group && group.options?.includes(opt.value)
      )
    )
  )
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

    if (
      items.some((item) => {
        const entry = byId.get(item._id)
        return !entry || !validChoices(item, entry)
      })
    ) {
      return NextResponse.json(
        { error: 'Something in your basket is no longer available. Please remove it and try again.' },
        { status: 400 }
      )
    }

    // Don't guess how to get it to the customer: it must be set in the Studio.
    const unset = catalogue.find((entry) => entry._type === 'product' && !entry.fulfilment)
    if (unset) {
      return NextResponse.json(
        { error: `${unset.title} isn't available to order just yet. Please remove it and try again.` },
        { status: 400 }
      )
    }

    const fulfilment = orderFulfilment(catalogue)

    const lineItems = items.map((item) => {
      const entry = byId.get(item._id)!
      const metadata: Record<string, string> = {}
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
      // Set after the options, so an option can never replace these.
      if (item.timeslot) {
        metadata.sanity_id = item._id
        metadata.timeslot = item.timeslot
      }
      // Products only: the webhook prints any extra ticket metadata on the
      // guest's PDF and in the bookings sheet.
      if (entry.fulfilment && fulfilment) metadata.fulfilment = fulfilment

      return {
        price_data: {
          currency: 'aud',
          product_data: {
            name: entry.title,
            images: entry.imageUrl ? [entry.imageUrl] : [],
            ...(entry.fulfilment && fulfilment === 'pickup' && {
              description: `Pick-up from ${PICKUP_LOCATION}`,
            }),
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
      // Only ask for an address if something is being posted.
      ...(fulfilment === 'shipping' && {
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
      // The shipping form asks for a name; otherwise ask for it directly.
      ...(fulfilment !== 'shipping' && {
        name_collection: { individual: { enabled: true } },
      }),
      ...(fulfilment === 'pickup' && {
        custom_text: {
          submit: {
            message: `Pick-up is from ${PICKUP_LOCATION}. We will email you to arrange a time.`,
          },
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
