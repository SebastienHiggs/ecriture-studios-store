'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag, Menu, X } from 'lucide-react'
import { useCart } from './CartProvider'

export function Header() {
  const { items, setIsCartOpen } = useCart()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <>
    <header className="fixed top-0 w-full bg-[#032542]/50 backdrop-blur-lg z-40 border-b border-white/15 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4 md:gap-8">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-2 text-white hover:bg-white/10 rounded-full transition-all flex items-center justify-center cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/" className="hover:opacity-70 transition-opacity">
              <Image
                src="/wide-logo-nobg.png"
                alt="Ecriture Studios"
                width={180}
                height={36}
                className="h-8 w-auto"
                style={{ filter: 'brightness(0) invert(1)' }}
              />
            </Link>
            <nav className="hidden md:flex gap-6 text-sm font-medium text-white/80 font-sans">
              <a href="/#collection" className="hover:text-white transition-colors">Shop</a>
              <a href="/#events" className="hover:text-white transition-colors">Tickets</a>
              <a href="/#story" className="hover:text-white transition-colors">Our Story</a>
              <a href="/#contact" className="hover:text-white transition-colors">Contact</a>
            </nav>
          </div>

          <div className="flex items-center">
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-white hover:bg-white/10 rounded-full transition-all flex items-center justify-center cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#8697A6] text-white shadow-sm text-[10px] sm:text-xs w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center font-medium translate-x-1/4 -translate-y-1/4">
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
          <div
            className="fixed inset-0 bg-[#032542]/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          <div className="relative w-4/5 max-w-sm bg-[#032542]/80 backdrop-blur-xl border-r border-white/15 shadow-2xl h-full flex flex-col pt-6 pb-8 px-6 animate-slide-in-left">
            <div className="flex items-center justify-between mb-12">
              <Image
                src="/medium-logo-nobg.png"
                alt="Ecriture Studios"
                width={100}
                height={60}
                className="h-12 w-auto"
                style={{ filter: 'brightness(0) invert(1)' }}
              />
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 -mr-2 text-white/60 hover:text-white rounded-full hover:bg-white/10 transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-8 text-xl font-light text-white/80 font-sans">
              <a href="/#collection" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-white transition-colors border-b border-white/15 pb-4">Shop Collection</a>
              <a href="/#events" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-white transition-colors border-b border-white/15 pb-4">Experiences</a>
              <a href="/#story" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-white transition-colors border-b border-white/15 pb-4">Our Story</a>
              <a href="/#contact" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-white transition-colors border-b border-white/15 pb-4">Contact</a>
            </nav>

            <div className="mt-auto text-sm text-white/40 font-light font-sans">
              <p>Ecriture Studios © {new Date().getFullYear()}</p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
