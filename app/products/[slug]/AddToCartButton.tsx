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
          imageUrl: product.images?.[0]
        })
      }}
      className="bg-black text-white px-8 py-5 rounded-full font-medium tracking-wide hover:bg-gray-900 transition-colors w-full sm:w-auto text-lg flex items-center justify-center gap-3"
    >
      Add to Cart — ${(product.price / 100).toFixed(2)}
    </button>
  )
}
