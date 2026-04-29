'use client'

import { useCart } from '@/components/CartProvider'

export function AddToCartButton({ product }: { product: any }) {
  const { addItem } = useCart()

  return (
    <button
      onClick={() => {
        addItem({
          _id: product._id,
          title: product.title,
          price: product.price,
          quantity: 1,
          imageUrl: product.imageUrl,
          stripePriceId: product.stripePriceId,
        })
      }}
      className="border border-[#335474]/50 text-[#335474] px-8 py-3.5 rounded-full font-medium hover:bg-[#335474]/10 transition-all w-full sm:w-auto flex items-center justify-center gap-3"
    >
      Add to Basket — ${(product.price / 100).toFixed(2)}
    </button>
  )
}
