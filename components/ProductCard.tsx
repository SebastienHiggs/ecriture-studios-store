'use client'

import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { useCart } from './CartProvider'

interface ProductCardProps {
  product: {
    _id: string
    title: string
    slug: string
    price: number
    imageUrl?: string
    secondaryImageUrl?: string
  }
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart()

  return (
    <div className="group flex flex-col gap-4 glass-card p-4 transition-transform duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-sky-900/10 hover:border-white/80">
      <Link href={`/products/${product.slug}`} className="block relative aspect-square overflow-hidden bg-white/40 rounded-xl rounded-b-sm border border-white/30">
        {product.imageUrl ? (
          <>
            <img 
              src={product.imageUrl} 
              alt={product.title} 
              className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 mix-blend-overlay opacity-90 ${product.secondaryImageUrl ? 'group-hover:opacity-0' : 'group-hover:opacity-100'}`}
            />
            {product.secondaryImageUrl && (
              <img 
                src={product.secondaryImageUrl} 
                alt={`${product.title} alternate view`} 
                className="absolute inset-0 w-full h-full object-cover transition-all duration-500 opacity-0 group-hover:scale-105 group-hover:opacity-100 mix-blend-overlay"
              />
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#9db4c8]">
            <ShoppingBag className="w-12 h-12 opacity-30" />
          </div>
        )}
      </Link>
      
      <div className="flex justify-between items-start gap-4 px-1">
        <div>
          <h3 className="font-medium text-[#2d4c63] group-hover:text-[#476882] transition-colors">
            <Link href={`/products/${product.slug}`}>{product.title}</Link>
          </h3>
          <p className="text-[#6087a3] mt-1 text-sm">${(product.price / 100).toFixed(2)}</p>
        </div>
        <button
          onClick={(e) => {
            e.preventDefault()
            addItem({
              _id: product._id,
              title: product.title,
              price: product.price,
              quantity: 1,
              imageUrl: product.imageUrl
            })
          }}
          className="p-2 -mr-2 text-[#7da4c2] bg-white/40 hover:text-[#2d4c63] hover:bg-white/80 shadow-sm rounded-full transition-all cursor-pointer shrink-0"
          aria-label="Add to cart"
        >
          <ShoppingBag className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
