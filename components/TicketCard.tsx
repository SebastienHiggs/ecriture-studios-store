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
    <div className="flex flex-col md:flex-row gap-8 bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {ticket.imageUrl && (
        <div className="md:w-1/3 aspect-[4/3] md:aspect-auto bg-gray-100 relative">
          <img 
            src={ticket.imageUrl} 
            alt={ticket.eventName}
            className="absolute inset-0 w-full h-full object-cover" 
          />
        </div>
      )}
      <div className={`p-8 ${ticket.imageUrl ? 'md:w-2/3' : 'w-full'} flex flex-col justify-center`}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-sm font-bold tracking-widest text-gray-500 uppercase mb-2 block">
              {dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
            <h3 className="text-2xl font-bold tracking-tight">{ticket.eventName}</h3>
          </div>
          <div className="text-xl font-medium">
            ${(ticket.price / 100).toFixed(2)}
          </div>
        </div>
        
        <p className="text-gray-600 mb-8 max-w-2xl">
          Experience our latest collection in an immersive environment. Limited availability.
        </p>

        <button className="bg-black text-white px-8 py-4 rounded-full font-medium w-fit hover:bg-gray-900 transition-colors">
          Purchase Ticket
        </button>
      </div>
    </div>
  )
}
