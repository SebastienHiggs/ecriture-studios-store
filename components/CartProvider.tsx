'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import type { Fulfilment } from '@/lib/fulfilment'
import type { EventDates } from '@/lib/events'

export interface CartOption {
  group: string
  value: string
}

// Event details are for display only, and empty for products.
export interface CartItem extends Partial<{ [K in keyof EventDates]: EventDates[K] | null }> {
  _id: string
  title: string
  price: number
  quantity: number
  imageUrl?: string
  // Display only; checkout looks this up again in Sanity. Empty for tickets.
  fulfilment?: Fulfilment | null
  venue?: string | null
  timeslot?: string
  options?: CartOption[]
  // Unique per (event + timeslot + option choices) so the same event booked with
  // different selections shows as separate lines. Set automatically by addItem.
  cartKey?: string
}

interface CartContextType {
  items: CartItem[]
  // False until the saved basket has been read, when `items` is still empty
  loaded: boolean
  addItem: (item: CartItem) => void
  removeItem: (key: string) => void
  updateQuantity: (key: string, quantity: number) => void
  clearCart: () => void
  isCartOpen: boolean
  setIsCartOpen: (isOpen: boolean) => void
  cartTotal: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)

  // Load from local storage
  useEffect(() => {
    setLoaded(true)
    const savedCart = localStorage.getItem('ecriture-cart')
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart))
      } catch (e) {
        console.error('Failed to parse cart')
      }
    }
  }, [])

  // Save to local storage
  useEffect(() => {
    if (loaded) {
      localStorage.setItem('ecriture-cart', JSON.stringify(items))
    }
  }, [items, loaded])

  // Saved baskets can be out of date, so refresh from Sanity whenever the basket
  // is shown. If that fails, keep what we have: checkout looks it all up again.
  const idQuery = [...new Set(items.map((i) => i._id))]
    .sort()
    .map((id) => `id=${encodeURIComponent(id)}`)
    .join('&')
  useEffect(() => {
    if (!isCartOpen || !idQuery) return
    const controller = new AbortController()
    fetch(`/api/cart?${idQuery}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((latest: Partial<CartItem>[]) => {
        const byId = new Map(latest.map((entry) => [entry._id, entry]))
        setItems((current) => current.map((i) => ({ ...i, ...byId.get(i._id) })))
      })
      .catch(() => {})
    return () => controller.abort()
  }, [isCartOpen, idQuery])

  const addItem = (newItem: CartItem) => {
    const cartKey = [
      newItem._id,
      newItem.timeslot ?? '',
      ...(newItem.options ?? []).map((o) => `${o.group}:${o.value}`),
    ].join('|')
    const item = { ...newItem, cartKey }
    setItems((currentItems) => {
      const existingItem = currentItems.find((i) => (i.cartKey ?? i._id) === cartKey)
      if (existingItem) {
        return currentItems.map((i) =>
          (i.cartKey ?? i._id) === cartKey
            ? { ...i, quantity: i.quantity + newItem.quantity }
            : i
        )
      }
      return [...currentItems, item]
    })
    setIsCartOpen(true)
  }

  const removeItem = (key: string) => {
    setItems((currentItems) => currentItems.filter((item) => (item.cartKey ?? item._id) !== key))
  }

  const updateQuantity = (key: string, quantity: number) => {
    setItems((currentItems) =>
      currentItems.map((item) =>
        (item.cartKey ?? item._id) === key ? { ...item, quantity: Math.max(0, quantity) } : item
      ).filter(item => item.quantity > 0)
    )
  }

  const clearCart = () => setItems([])

  const cartTotal = items.reduce((total, item) => total + item.price * item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        loaded,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
