'use client'

import { useCallback, useState } from 'react'
import Link from 'next/link'
import {
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from '@stripe/react-stripe-js'
import { useCart, type CartItem } from '@/components/CartProvider'
import { getStripe } from '@/lib/stripe-client'

export default function CheckoutPage() {
  const { items } = useCart()
  const empty = items.length === 0
  // Tied to the basket it was raised for, so changing the basket clears it.
  const [failure, setFailure] = useState<{ items: CartItem[]; message: string } | null>(null)
  const error = failure?.items === items ? failure.message : null

  const fetchClientSecret = useCallback(async () => {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    })
    const data = await res.json()
    if (!res.ok) {
      const message = data.error || 'Failed to start checkout'
      setFailure({ items, message })
      throw new Error(message)
    }
    return data.clientSecret as string
  }, [items])

  if (empty) {
    return (
      <div className="pt-32 pb-32 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="glass-card p-10">
          <h1 className="text-3xl font-light tracking-wide text-[#335474] font-serif mb-4">
            Your basket is empty
          </h1>
          <p className="text-[#335474]/70 font-light mb-8">
            Add a piece or a ticket to begin checkout.
          </p>
          <Link
            href="/shop"
            className="inline-block border border-[#335474]/50 text-[#335474] px-8 py-3.5 rounded-full font-medium hover:bg-[#335474]/10 transition-all"
          >
            Browse the shop
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-24 pb-32 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-light tracking-wide text-[#335474] font-serif mb-3">
          Checkout
        </h1>
        <p className="text-[#335474]/70 font-light">
          Secure payment via Stripe.
        </p>
      </div>

      <div className="bg-[#f7f5f2] p-4 md:p-6 shadow-[0_8px_32px_0_rgba(3,37,66,0.18)]">
        {error ? (
          <p role="alert" className="text-center text-[#335474] py-8">{error}</p>
        ) : (
          <EmbeddedCheckoutProvider
            stripe={getStripe()}
            options={{ fetchClientSecret }}
          >
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        )}
      </div>
    </div>
  )
}
