'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useCart } from '@/components/CartProvider'

export default function SuccessPage() {
  const { clearCart } = useCart()

  // Clear cart upon successful checkout
  useEffect(() => {
    clearCart()
  }, [])

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
      <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mb-8">
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Order Confirmed</h1>
      <p className="text-gray-600 text-lg mb-10 text-center max-w-md">
        Thank you for your purchase. We've received your order and will begin processing it shortly. If it includes a pick-up piece, we&apos;ll email you to arrange a time.
      </p>
      <Link 
        href="/"
        className="bg-black text-white px-8 py-4 rounded-full font-medium hover:bg-gray-900 transition-colors"
      >
        Return to Home
      </Link>
    </div>
  )
}
