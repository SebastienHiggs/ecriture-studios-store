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
  }
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart()

  return (
    <div className="group flex flex-col gap-4">
      <Link href={`/products/${product.slug}`} className="block relative aspect-square overflow-hidden bg-gray-100 rounded-xl">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <ShoppingBag className="w-12 h-12 opacity-20" />
          </div>
        )}
      </Link>
      
      <div className="flex justify-between items-start gap-4">
        <div>
          <h3 className="font-medium text-black group-hover:underline underline-offset-4 decoration-1">
            <Link href={`/products/${product.slug}`}>{product.title}</Link>
          </h3>
          <p className="text-gray-500 mt-1">${(product.price / 100).toFixed(2)}</p>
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
          className="p-2 -mr-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-full transition-colors cursor-pointer shrink-0"
          aria-label="Add to cart"
        >
          <ShoppingBag className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}
