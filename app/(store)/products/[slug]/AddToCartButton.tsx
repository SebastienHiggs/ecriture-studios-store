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
          imageUrl: product.imageUrl
        })
      }}
      className="bg-[#D8CBBA] text-[#032542] border border-white/30 px-8 py-5 rounded-full font-medium tracking-wide hover:bg-white hover:text-[#032542] shadow-sm hover:shadow-lg transition-all w-full sm:w-auto text-lg flex items-center justify-center gap-3 backdrop-blur-md font-sans"
    >
      Add to Basket — ${(product.price / 100).toFixed(2)}
    </button>
  )
}
