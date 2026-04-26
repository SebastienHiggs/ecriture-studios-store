import Stripe from 'stripe'

const stripeKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder'
const stripe = new Stripe(stripeKey, {
  apiVersion: '2026-02-25.clover',
})

interface PricedItem {
  price?: number
  stripePriceId?: string
}

async function fetchStripeUnitAmount(priceId: string): Promise<number | null> {
  try {
    const price = await stripe.prices.retrieve(priceId)
    return price.unit_amount ?? null
  } catch (err) {
    console.error(`Failed to fetch Stripe price ${priceId}:`, err)
    return null
  }
}

/**
 * Replace each item's `price` with the live Stripe unit_amount when
 * `stripePriceId` is set. Falls back to the Sanity price on lookup failure
 * or when no Stripe ID is present.
 */
export async function withStripePrices<T>(items: T[]): Promise<T[]> {
  return Promise.all(
    items.map(async (item) => {
      const priceId = (item as PricedItem)?.stripePriceId
      if (!priceId) return item
      const stripeAmount = await fetchStripeUnitAmount(priceId)
      if (stripeAmount === null) return item
      return { ...item, price: stripeAmount }
    })
  )
}

export async function withStripePrice<T>(item: T | null): Promise<T | null> {
  if (!item) return null
  const [withPrice] = await withStripePrices([item])
  return withPrice
}
