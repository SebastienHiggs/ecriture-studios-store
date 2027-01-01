'use client'

import { useEffect, useRef, useState } from 'react'
import { useCart } from '@/components/CartProvider'
import { getStripe } from '@/lib/stripe-client'

const TRY_AGAIN = 'We couldn’t load the payment form. Please check your connection and try again.'

// Thrown when our server explains why it refused the order.
class Refused extends Error {}

async function fetchClientSecret(body: string, signal: AbortSignal): Promise<string> {
  const res = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    signal: AbortSignal.any([signal, AbortSignal.timeout(20_000)]),
  })
  const data = await res.json()
  if (!res.ok) throw new Refused(data.error || TRY_AGAIN)
  return data.clientSecret
}

// Stripe allows one form on the page at a time, so each waits for the one before.
let previous: Promise<void> = Promise.resolve()

/**
 * Stripe's payment form for the current basket. Stripe can't change an order once
 * its form is open, so whenever the basket changes this starts a new one. It uses
 * Stripe directly because the React wrapper leaves a form behind if it is removed
 * while still loading.
 */
export function PaymentForm() {
  const { items } = useCart()
  const container = useRef<HTMLDivElement>(null)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ run: string; error?: string } | null>(null)

  const body = JSON.stringify({
    items: items.map(({ _id, quantity, timeslot, options }) => ({ _id, quantity, timeslot, options })),
  })
  // Opening the basket refreshes prices and terms, which also call for a new form.
  const terms = JSON.stringify(items.map(({ price, fulfilment }) => [price, fulfilment ?? null]))
  const run = `${attempt} ${terms} ${body}`
  const current = result?.run === run ? result : null

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    let form: { destroy: () => void } | null = null

    const before = previous
    const start = async () => {
      // Wait for a pause, so tapping + five times doesn't start five orders.
      await new Promise((resolve) => setTimeout(resolve, 400))
      await before
      if (signal.aborted) return
      try {
        const [stripe, clientSecret] = await Promise.all([
          getStripe(),
          fetchClientSecret(body, signal),
        ])
        if (signal.aborted) return
        if (!stripe) throw new Error('Stripe is unavailable')
        const checkout = await stripe.createEmbeddedCheckoutPage({ clientSecret })
        if (signal.aborted || !container.current) return checkout.destroy()
        checkout.mount(container.current)
        form = checkout
        setResult({ run })
      } catch (err) {
        if (signal.aborted) return
        console.error('Checkout failed to load:', err)
        setResult({ run, error: err instanceof Refused ? err.message : TRY_AGAIN })
      }
    }
    previous = start()

    return () => {
      controller.abort()
      form?.destroy()
    }
  }, [run, body])

  return (
    <>
      {!current && (
        <p role="status" className="text-center text-[#335474] py-8">
          Loading secure payment…
        </p>
      )}
      {current?.error && (
        <div role="alert" className="text-center text-[#335474] py-8">
          <p className="mb-6">{current.error}</p>
          <button
            onClick={() => setAttempt((n) => n + 1)}
            className="border border-[#335474]/50 text-[#335474] px-8 py-3.5 rounded-full font-medium hover:bg-[#335474]/10 transition-all"
          >
            Try again
          </button>
        </div>
      )}
      <div ref={container} />
    </>
  )
}
