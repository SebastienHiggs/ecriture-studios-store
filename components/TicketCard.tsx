'use client'

import React from 'react'

interface TicketCardProps {
  ticket: {
    _id: string
    eventName: string
    slug: string
    date: string
    price: number
    description?: any
    imageUrl?: string
  }
}

export function TicketCard({ ticket }: TicketCardProps) {
  const dateObj = new Date(ticket.date)

  return (
    <div className="flex flex-col md:flex-row gap-8 glass-card overflow-hidden hover:shadow-2xl hover:shadow-[rgba(3,37,66,0.1)] transition-shadow">
      {ticket.imageUrl && (
        <div className="md:w-1/3 aspect-[4/3] md:aspect-auto bg-[#032542]/40 relative border-r border-white/15">
          <img
            src={ticket.imageUrl}
            alt={ticket.eventName}
            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-90"
          />
        </div>
      )}
      <div className={`p-8 ${ticket.imageUrl ? 'md:w-2/3' : 'w-full'} flex flex-col justify-center`}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-sm font-semibold tracking-widest text-white/60 uppercase mb-2 block font-sans">
              {dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
            <h3 className="text-2xl font-light tracking-wide text-white font-serif">{ticket.eventName}</h3>
          </div>
          <div className="text-xl font-medium text-white font-sans">
            ${(ticket.price / 100).toFixed(2)}
          </div>
        </div>

        <p className="text-white/80 mb-8 max-w-2xl font-light">
          You are invited to step into the fragmented remains of a family home, remembered through the space&apos;s &lsquo;lived in&rsquo; interior. Curated antiques evoke the familiarity, warmth and community forged by the entwining of two souls.
        </p>

        <button className="bg-[#D8CBBA] text-[#032542] border border-white/30 px-8 py-4 rounded-full font-medium w-fit hover:bg-white hover:text-[#032542] shadow-sm hover:shadow-md transition-all font-sans">
          Purchase Ticket
        </button>
      </div>
    </div>
  )
}
