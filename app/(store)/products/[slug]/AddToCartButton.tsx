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
      className="bg-[#aeddfc] text-[#2d4c63] border border-white/60 px-8 py-5 rounded-full font-medium tracking-wide hover:bg-white hover:text-[#1e3a5f] shadow-sm hover:shadow-lg hover:shadow-sky-900/10 transition-all w-full sm:w-auto text-lg flex items-center justify-center gap-3 backdrop-blur-md"
    >
      Add to Basket — ${(product.price / 100).toFixed(2)}
    </button>
  )
}
