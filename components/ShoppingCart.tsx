'use client'

import React from 'react'
import { X, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useCart } from './CartProvider'

export function ShoppingCart() {
  const { isCartOpen, setIsCartOpen, items, updateQuantity, removeItem, cartTotal } = useCart()

  if (!isCartOpen) return null

  const handleCheckout = async () => {
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      })
      const data = await response.json()
      if (data.url) {
        window.location.href = data.url
      }
    } catch (error) {
      console.error('Checkout error:', error)
      alert('Failed to initiate checkout process.')
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#D8CBBA]/20 backdrop-blur-sm z-50 transition-opacity cursor-pointer delay-100"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Slide-over panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white/70 backdrop-blur-xl border-l border-white/60 shadow-2xl shadow-[rgba(3,37,66,0.08)] flex flex-col transform transition-transform duration-300 ease-in-out">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/40">
          <h2 className="text-lg font-light tracking-wide text-[#193B59] flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#56738C]" />
            Your Selection
          </h2>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-2 -mr-2 text-[#8697A6] hover:text-[#193B59] rounded-full hover:bg-white/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-[#56738C] gap-4">
              <ShoppingBag className="w-12 h-12 opacity-30 mix-blend-overlay" />
              <p className="font-light">Your basket is empty — begin your collection.</p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="text-[#193B59] underline underline-offset-4 hover:opacity-70 transition-opacity"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item._id} className="flex gap-4 glass-panel p-3 rounded-2xl">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="w-20 h-20 object-cover rounded-xl bg-white/30 border border-white/40 shadow-sm" />
                ) : (
                  <div className="w-20 h-20 bg-white/40 rounded-xl border border-white/40 flex items-center justify-center shadow-sm">
                    <ShoppingBag className="w-6 h-6 text-[#8697A6]" />
                  </div>
                )}

                <div className="flex-1 flex flex-col">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-medium text-[#193B59]">{item.title}</h3>
                    <p className="text-sm font-medium ml-4 text-[#56738C]">${(item.price / 100).toFixed(2)}</p>
                  </div>

                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center bg-white/50 border border-white/40 rounded-full shadow-sm overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="px-2 py-1 text-[#56738C] hover:bg-white/60 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-sm text-[#193B59] font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="px-2 py-1 text-[#56738C] hover:bg-white/60 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item._id)}
                      className="text-xs text-[#8697A6] hover:text-[#e47e7e] underline underline-offset-2 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-white/40 px-6 py-6 bg-white/30 backdrop-blur-md">
            <div className="flex justify-between text-base font-medium mb-4 text-[#193B59]">
              <p>Subtotal</p>
              <p>${(cartTotal / 100).toFixed(2)}</p>
            </div>
            <p className="text-sm text-[#56738C] mb-6 flex justify-between font-light">
              <span>Shipping calculated at checkout.</span>
            </p>
            <button
              onClick={handleCheckout}
              className="w-full bg-[#D8CBBA] text-[#193B59] border border-white/60 px-6 py-4 rounded-full font-medium tracking-wide hover:bg-white hover:text-[#032542] hover:shadow-lg hover:shadow-[#D8CBBA]/50 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              Checkout
            </button>
          </div>
        )}
      </div>
    </>
  )
}
