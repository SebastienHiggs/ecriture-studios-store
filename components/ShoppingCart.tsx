'use client'

import React from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { X, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useCart } from './CartProvider'
import { formatEventWhen } from '@/lib/events'
import { sizedImage } from '@/lib/images'
import { orderFulfilment, PICKUP_ORDER_TEXT, SHIPPING_TEXT } from '@/lib/fulfilment'

export function ShoppingCart() {
  const { isCartOpen, setIsCartOpen, items, updateQuantity, removeItem, cartTotal } = useCart()
  const router = useRouter()

  if (!isCartOpen) return null

  const fulfilment = orderFulfilment(items)

  const handleCheckout = () => {
    setIsCartOpen(false)
    router.push('/checkout')
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#D8CBBA]/20 backdrop-blur-sm z-50 transition-opacity cursor-pointer delay-100"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Slide-over panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#56738C]/80 backdrop-blur-xl border-l border-white/15 shadow-2xl shadow-[rgba(3,37,66,0.3)] flex flex-col transform transition-transform duration-300 ease-in-out">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/15">
          <Image
            src="/medium-logo-nobg.png"
            alt="Ecriture Studios"
            width={80}
            height={48}
            className="h-9 w-auto"
            style={{ filter: 'brightness(0) invert(1)', opacity: 0.85 }}
          />
          <h2 className="text-sm font-light tracking-widest text-white/70 font-sans uppercase">
            Your Selection
          </h2>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-2 -mr-2 text-white/60 hover:text-white rounded-full hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-white/60 gap-4">
              <ShoppingBag className="w-12 h-12 opacity-30" />
              <p className="font-light">Your basket is empty — begin your collection.</p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="text-white underline underline-offset-4 hover:text-white/70 transition-opacity"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            items.map((item) => {
              const itemKey = item.cartKey ?? item._id
              return (
              <div key={itemKey} className="flex gap-4 glass-panel p-3">
                {item.imageUrl ? (
                  <img src={sizedImage(item.imageUrl, 160)} alt={item.title} className="w-20 h-20 object-cover rounded-xl bg-[#335474]/10 border border-[#335474]/20 shadow-sm" />
                ) : (
                  <div className="w-20 h-20 bg-[#335474]/10 rounded-xl border border-[#335474]/20 flex items-center justify-center shadow-sm">
                    <ShoppingBag className="w-6 h-6 text-[#335474]/40" />
                  </div>
                )}

                <div className="flex-1 flex flex-col">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-medium text-[#335474]">{item.title}</h3>
                    <p className="text-sm font-medium ml-4 text-[#335474]/80 font-sans">${(item.price / 100).toFixed(2)}</p>
                  </div>

                  {item.fulfilment === 'pickup' && (
                    <p className="mt-1 text-xs text-[#335474]/60 font-sans">Pick-up only</p>
                  )}

                  {item.date && (
                    <div className="mt-1 text-xs text-[#335474] font-sans space-y-0.5">
                      <p>{formatEventWhen({ ...item, date: item.date })}</p>
                      {item.venue && <p className="whitespace-pre-line">{item.venue}</p>}
                    </div>
                  )}

                  {(item.timeslot || (item.options?.length ?? 0) > 0) && (
                    <div className="mt-1 text-xs text-[#335474]/60 font-sans space-y-0.5">
                      {item.timeslot && <p>{item.timeslot}</p>}
                      {item.options?.map((o) => (
                        <p key={o.group}>{o.group}: {o.value}</p>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center bg-[#335474]/10 border border-[#335474]/20 rounded-full shadow-sm overflow-hidden">
                      <button
                        onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                        className="px-2 py-1 text-[#335474] hover:bg-[#335474]/15 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-sm text-[#335474] font-medium font-sans">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                        className="px-2 py-1 text-[#335474] hover:bg-[#335474]/15 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(itemKey)}
                      className="text-xs text-[#335474]/50 hover:text-red-400 underline underline-offset-2 transition-colors font-sans"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-white/15 px-6 py-6 bg-[#56738C]/40 backdrop-blur-md">
            <div className="flex justify-between text-base font-medium mb-4 text-white">
              <p>Subtotal</p>
              <p className="font-sans">${(cartTotal / 100).toFixed(2)}</p>
            </div>
            {fulfilment && (
              <p className="text-sm text-white/60 mb-6 font-light font-sans">
                {fulfilment === 'pickup' ? PICKUP_ORDER_TEXT : SHIPPING_TEXT}
              </p>
            )}
            <button
              onClick={handleCheckout}
              className="w-full bg-[#D8CBBA] text-[#032542] border border-white/30 px-6 py-4 rounded-full font-medium tracking-wide hover:bg-white hover:text-[#032542] hover:shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 font-sans"
            >
              Checkout
            </button>
          </div>
        )}
      </div>
    </>
  )
}
