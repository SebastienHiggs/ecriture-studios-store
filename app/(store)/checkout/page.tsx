'use client'

import Link from 'next/link'
import { useCart } from '@/components/CartProvider'
import { PaymentForm } from './PaymentForm'

export default function CheckoutPage() {
  const { items, loaded } = useCart()

  if (loaded && items.length === 0) {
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
        {loaded ? (
          <PaymentForm />
        ) : (
          <p role="status" className="text-center text-[#335474] py-8">
            Loading your basket…
          </p>
        )}
      </div>
    </div>
  )
}
