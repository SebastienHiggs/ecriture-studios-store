'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag, Menu, X } from 'lucide-react'
import { useCart } from './CartProvider'

export function Header({ hasTickets = false }: { hasTickets?: boolean }) {
  const { items, setIsCartOpen } = useCart()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <>
    <header className="fixed top-0 w-full bg-[#faf7ef] z-40 border-b border-[#335474]/15 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4 md:gap-8">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-2 text-[#335474] hover:bg-[#335474]/10 rounded-full transition-all flex items-center justify-center cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/" className="hover:opacity-70 transition-opacity">
              <Image
                src="/blue_ecriture_studios_with_stars_nobg.png"
                alt="Ecriture Studios"
                width={1868}
                height={240}
                className="h-8 w-auto"
              />
            </Link>
            <nav className="hidden md:flex gap-6 text-sm font-medium text-[#335474]/80 font-sans">
              {hasTickets && <a href="/#events" className="hover:text-[#335474] transition-colors">Tickets</a>}
              <a href="/#collection" className="hover:text-[#335474] transition-colors">Shop</a>
              <a href="/#story" className="hover:text-[#335474] transition-colors">Our Story</a>
              <a href="/#contact" className="hover:text-[#335474] transition-colors">Contact</a>
            </nav>
          </div>

          <div className="flex items-center">
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-[#335474] hover:bg-[#335474]/10 rounded-full transition-all flex items-center justify-center cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#335474] text-[#faf7ef] shadow-sm text-[10px] sm:text-xs w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center font-medium translate-x-1/4 -translate-y-1/4">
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

          <div className="relative w-4/5 max-w-sm bg-[#f7f5f2] border-r border-[#335474]/15 shadow-2xl h-full flex flex-col pt-6 pb-8 px-6 animate-slide-in-left">
            <div className="flex items-center justify-between mb-12">
              <Image
                src="/blue_ecriture_studios_with_stars_nobg.png"
                alt="Ecriture Studios"
                width={1868}
                height={240}
                className="h-7 w-auto"
              />
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 -mr-2 text-[#335474]/70 hover:text-[#335474] rounded-full hover:bg-[#335474]/10 transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-8 text-xl font-light text-[#335474]">
              {hasTickets && <a href="/#events" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#335474]/70 transition-colors border-b border-[#335474]/15 pb-4">Experiences</a>}
              <a href="/#collection" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#335474]/70 transition-colors border-b border-[#335474]/15 pb-4">Shop Collection</a>
              <a href="/#story" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#335474]/70 transition-colors border-b border-[#335474]/15 pb-4">Our Story</a>
              <a href="/#contact" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#335474]/70 transition-colors border-b border-[#335474]/15 pb-4">Contact</a>
            </nav>

            <div className="mt-auto text-sm text-[#335474]/50 font-light">
              <p>Ecriture Studios © {new Date().getFullYear()}</p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
