'use client'

import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { useCart } from './CartProvider'

export function Header() {
  const { items, setIsCartOpen } = useCart()
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <header className="fixed top-0 w-full bg-white/40 backdrop-blur-lg z-40 border-b border-white/50 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-xl font-medium tracking-wide text-[#2d4c63] hover:opacity-80 transition-opacity drop-shadow-sm">
              ✨ Ecriture Studios
            </Link>
            <nav className="hidden md:flex gap-6 text-sm font-medium text-[#567a97]">
              <Link href="/" className="hover:text-[#2d4c63] transition-colors">Home</Link>
              <Link href="/shop" className="hover:text-[#2d4c63] transition-colors">Shop</Link>
              <Link href="/tickets" className="hover:text-[#2d4c63] transition-colors">Tickets</Link>
              <Link href="/about" className="hover:text-[#2d4c63] transition-colors">Our Story</Link>
            </nav>
          </div>

          <div className="flex items-center">
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-[#476882] hover:bg-white/60 hover:shadow-inner rounded-full transition-all flex items-center justify-center cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#8cbade] text-white shadow-sm text-[10px] sm:text-xs w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center font-medium translate-x-1/4 -translate-y-1/4">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
