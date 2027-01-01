import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { client } from '@/sanity/lib/client'
import { getCheckoutItemsQuery, ticketDateParams } from '@/sanity/lib/queries'
import { formatEventWhen } from '@/lib/events'
import { sizedImage } from '@/lib/images'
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

interface Timeslot {
  _key: string
  label: string
  capacity: number | null
  booked: number | null
}

interface CatalogueItem {
  _id: string
  _type: 'product' | 'ticket'
  title: string
  price: number
  fulfilment: Fulfilment | null // null for tickets
  onSale: boolean // false once an event has finished or been hidden
  // The rest are for tickets only
  date: string | null
  endDate: string | null
  allDay: boolean | null
  venue: string | null
  sheetTab: string | null
  timeslots: Timeslot[] | null
  optionGroups: { title: string; options: string[] | null }[] | null
  imageUrl: string | null
}

// Timeslots and options become metadata the webhook relies on, so only accept
// choices the event really offers, and insist on a timeslot if it has them.
// Products have neither.
const findSlot = (item: IncomingItem, entry: CatalogueItem) =>
  (entry.timeslots ?? []).find((slot) => slot.label === item.timeslot)

function validChoices(item: IncomingItem, entry: CatalogueItem): boolean {
  const hasTimeslots = (entry.timeslots ?? []).length > 0
  return (
    (hasTimeslots ? Boolean(findSlot(item, entry)) : !item.timeslot) &&
    (item.options ?? []).every((opt) =>
      (entry.optionGroups ?? []).some(
        (group) => group.title === opt.group && group.options?.includes(opt.value)
      )
    )
  )
}

// A message if the basket holds more places in any timeslot than are left. The
// same slot can be on several lines, with different food and drink choices.
function overbooked(items: IncomingItem[], byId: Map<string, CatalogueItem>): string | null {
  const wanted = new Map<Timeslot, number>()
  for (const item of items) {
    const entry = byId.get(item._id)!
    const slot = findSlot(item, entry)
    if (!slot) continue
    const total = (wanted.get(slot) ?? 0) + item.quantity
    wanted.set(slot, total)
    const left = Math.max(0, (slot.capacity ?? 20) - (slot.booked ?? 0))
    if (total > left) {
      const name = `${entry.title} (${slot.label})`
      return left === 0
        ? `${name} is now full. Please remove it and try again.`
        : `Only ${left} ${left === 1 ? 'place is' : 'places are'} left for ${name}. Please change the quantity and try again.`
    }
  }
  return null
}

const refuse = (error: string) => NextResponse.json({ error }, { status: 400 })

export async function POST(req: Request) {
  try {
    const { items } = (await req.json()) as { items: IncomingItem[] }

    if (!items || items.length === 0) {
      return refuse('No items in cart')
    }
    if (items.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1)) {
      return refuse('Something in your basket has an invalid quantity. Please remove it and try again.')
    }

    // Never trust the browser's price: look everything up in Sanity.
    const catalogue = await client.fetch<CatalogueItem[]>(
      getCheckoutItemsQuery,
      { ids: items.map((item) => item._id), ...ticketDateParams() },
      { cache: 'no-store' }
    )
    const byId = new Map(catalogue.map((entry) => [entry._id, entry]))

    if (
      items.some((item) => {
        const entry = byId.get(item._id)
        return !entry || !entry.onSale || !validChoices(item, entry)
      })
    ) {
      return refuse('Something in your basket is no longer available. Please remove it and try again.')
    }

    const full = overbooked(items, byId)
    if (full) return refuse(full)

    // Don't guess how to get it to the customer: it must be set in the Studio.
    const unset = catalogue.find((entry) => entry._type === 'product' && !entry.fulfilment)
    if (unset) {
      return refuse(`${unset.title} isn't available to order just yet. Please remove it and try again.`)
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
      // Everything the ticket needs travels with the order, so the webhook can
      // issue it even if the event is edited or Sanity is down. Option keys never
      // start with an underscore, so those can't clash.
      if (entry._type === 'ticket') {
        const slot = findSlot(item, entry)
        metadata.sanity_id = item._id
        metadata._type = 'ticket'
        if (slot) {
          metadata.timeslot = slot.label
          metadata._slot_key = slot._key
        }
        if (entry.date) metadata._when = formatEventWhen({ ...entry, date: entry.date })
        if (entry.venue) metadata._venue = entry.venue.trim().slice(0, 500)
        if (entry.sheetTab) metadata._sheet_tab = entry.sheetTab.trim().slice(0, 500)
      }
      // Products only: the webhook prints any extra ticket metadata on the
      // guest's PDF and in the bookings sheet.
      if (entry.fulfilment && fulfilment) metadata.fulfilment = fulfilment

      return {
        price_data: {
          currency: 'aud',
          product_data: {
            name: entry.title,
            images: entry.imageUrl ? [sizedImage(entry.imageUrl, 600)] : [],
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
      // Stripe's default is 24 hours, by when the event could be over or full.
      // 30 minutes is the shortest it allows, so leave a little room.
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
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
    return NextResponse.json(
      { error: 'We couldn’t start checkout. Please try again in a moment.' },
      { status: 500 }
    )
  }
}
