'use client'

import React from 'react'
import { PortableText } from '@portabletext/react'
import { useCart } from './CartProvider'

interface TicketCardProps {
  ticket: {
    _id: string
    eventName: string
    slug: string
    date: string
    price: number
    stripePriceId?: string
    description?: any
    imageUrl?: string
  }
}

export function TicketCard({ ticket }: TicketCardProps) {
  const dateObj = new Date(ticket.date)
  const { addItem } = useCart()

  const handlePurchase = () => {
    addItem({
      _id: ticket._id,
      title: ticket.eventName,
      price: ticket.price,
      quantity: 1,
      imageUrl: ticket.imageUrl,
      stripePriceId: ticket.stripePriceId,
    })
  }

  return (
    <div className="flex flex-col md:flex-row glass-card hover:shadow-2xl hover:shadow-[rgba(3,37,66,0.15)] transition-shadow">
      {ticket.imageUrl && (
        <div className="md:w-1/3 flex-shrink-0 p-8 pb-0 md:pb-8 md:pr-0">
          <div className="relative aspect-[4/3] md:aspect-auto md:h-full overflow-hidden">
            <img
              src={ticket.imageUrl}
              alt={ticket.eventName}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
        </div>
      )}
      <div className={`p-8 ${ticket.imageUrl ? 'md:w-2/3' : 'w-full'} flex flex-col justify-center`}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-sm font-semibold tracking-widest text-[#335474]/60 uppercase mb-2 block font-sans">
              {dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              {' · '}
              {dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
            </span>
            <h3 className="text-2xl font-light tracking-wide text-[#335474] font-serif">{ticket.eventName}</h3>
          </div>
          <div className="text-xl font-medium text-[#335474] font-sans">
            ${(ticket.price / 100).toFixed(2)}
          </div>
        </div>

        {ticket.description && (
          <div className="text-[#335474]/80 mb-8 max-w-2xl font-light prose prose-sm prose-p:my-2">
            <PortableText value={ticket.description} />
          </div>
        )}

        <button
          onClick={handlePurchase}
          className="border border-[#335474]/50 text-[#335474] px-8 py-3.5 rounded-full font-medium w-fit hover:bg-[#335474]/10 transition-all"
        >
          Purchase Ticket
        </button>
      </div>
    </div>
  )
}
