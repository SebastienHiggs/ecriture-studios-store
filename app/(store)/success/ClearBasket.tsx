'use client'

import { useEffect } from 'react'
import { useCart } from '@/components/CartProvider'

/** Empties the basket once the saved one has been read; any sooner and it comes back. */
export function ClearBasket() {
  const { loaded, clearCart } = useCart()
  useEffect(() => {
    if (loaded) clearCart()
    // Once only: clearCart is a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded])
  return null
}
