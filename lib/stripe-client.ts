import { loadStripe, type Stripe } from '@stripe/stripe-js'

let stripePromise: Promise<Stripe | null> | null = null

export function getStripe() {
  if (!stripePromise) {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
    if (!key) {
      throw new Error(
        'Missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY — add it to .env.local'
      )
    }
    // Forget a failed load, so that trying again really does try again.
    stripePromise = loadStripe(key).catch((err) => {
      stripePromise = null
      throw err
    })
  }
  return stripePromise
}
