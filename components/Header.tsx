'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ShoppingBag, Menu, X } from 'lucide-react'
import { useCart } from './CartProvider'

export function Header() {
  const { items, setIsCartOpen } = useCart()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <>
    <header className="fixed top-0 w-full bg-white/40 backdrop-blur-lg z-40 border-b border-white/50 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4 md:gap-8">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-2 text-[#476882] hover:bg-white/60 rounded-full transition-all flex items-center justify-center cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/" className="text-xl md:text-xl font-medium tracking-wide text-[#2d4c63] hover:opacity-80 transition-opacity drop-shadow-sm">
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

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-sky-100/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          
          {/* Menu Panel */}
          <div className="relative w-4/5 max-w-sm bg-white/80 backdrop-blur-xl border-r border-white/50 shadow-2xl shadow-sky-900/10 h-full flex flex-col pt-6 pb-8 px-6 animate-slide-in-left">
            <div className="flex items-center justify-between mb-12">
              <span className="text-lg font-medium tracking-wide text-[#2d4c63]">
                Menu
              </span>
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 -mr-2 text-[#7da4c2] hover:text-[#2d4c63] rounded-full hover:bg-white/50 transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <nav className="flex flex-col gap-8 text-xl font-light text-[#567a97]">
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#2d4c63] transition-colors border-b border-white/40 pb-4">Home</Link>
              <Link href="/shop" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#2d4c63] transition-colors border-b border-white/40 pb-4">Shop Collection</Link>
              <Link href="/tickets" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#2d4c63] transition-colors border-b border-white/40 pb-4">Experiences</Link>
              <Link href="/about" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#2d4c63] transition-colors border-b border-white/40 pb-4">Our Story</Link>
            </nav>
            
            <div className="mt-auto text-sm text-[#7da4c2] font-light">
              <p>Ecriture Studios © {new Date().getFullYear()}</p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
