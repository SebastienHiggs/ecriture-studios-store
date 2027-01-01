import Link from 'next/link'
import Stripe from 'stripe'
import { ClearBasket } from './ClearBasket'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2026-02-25.clover',
})

type Outcome = 'paid' | 'unpaid' | 'unknown'

// Stripe sends customers here after paying, but also if they cancel or are
// declined on another company's payment page, so ask Stripe what happened.
async function getOutcome(sessionId: unknown): Promise<Outcome> {
  if (typeof sessionId !== 'string' || !sessionId.startsWith('cs_')) return 'unpaid'
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, undefined, {
      timeout: 10_000,
    })
    return session.status === 'complete' ? 'paid' : 'unpaid'
  } catch (err) {
    if (err instanceof Stripe.errors.StripeInvalidRequestError) return 'unpaid' // no such order
    console.error('Could not look up the order:', err)
    return 'unknown'
  }
}

const content: Record<Outcome, { title: string; text: string; href: string; link: string }> = {
  paid: {
    title: 'Order Confirmed',
    text: 'Thank you for your purchase. We’ve received your order and will begin processing it shortly. If it’s for pick-up, we’ll email you to arrange a time.',
    href: '/',
    link: 'Return to Home',
  },
  unpaid: {
    title: 'Payment Not Completed',
    text: 'This order hasn’t been paid for. Anything in your basket is still there, so you can try again whenever you’re ready.',
    href: '/checkout',
    link: 'Return to Checkout',
  },
  unknown: {
    title: 'Checking Your Order',
    text: 'We couldn’t confirm your payment just now. Please refresh this page in a minute before paying again.',
    href: '/',
    link: 'Return to Home',
  },
}

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>
}) {
  const outcome = await getOutcome((await searchParams).session_id)
  const { title, text, href, link } = content[outcome]

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-[#335474]">
      {outcome === 'paid' && (
        <>
          <ClearBasket />
          <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mb-8">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </>
      )}
      <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-center">{title}</h1>
      <p className="text-lg mb-10 text-center max-w-md">{text}</p>
      <Link
        href={href}
        className="bg-black text-white px-8 py-4 rounded-full font-medium hover:bg-gray-900 transition-colors"
      >
        {link}
      </Link>
    </div>
  )
}
