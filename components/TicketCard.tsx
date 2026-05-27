'use client'

import React, { useState } from 'react'
import { PortableText } from '@portabletext/react'
import { useCart } from './CartProvider'

interface Timeslot {
  _key: string
  label: string
  capacity: number
  booked: number
}

interface TicketCardProps {
  ticket: {
    _id: string
    eventName: string
    slug: string
    date: string
    endDate?: string
    allDay?: boolean
    price: number
    timeslots?: Timeslot[]
    sweetSnacks?: string[]
    savourySnacks?: string[]
    drinks?: string[]
    description?: any
    imageUrl?: string
  }
}

const timeFormat: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' }

const selectClass =
  'w-full border border-[#335474]/30 bg-white/60 text-[#335474] px-4 py-2.5 rounded-full text-sm font-sans focus:outline-none focus:border-[#335474]/60 appearance-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed'

export function TicketCard({ ticket }: TicketCardProps) {
  const dateObj = new Date(ticket.date)
  const endObj = ticket.endDate ? new Date(ticket.endDate) : null
  const { addItem } = useCart()

  const hasTimeslots = (ticket.timeslots?.length ?? 0) > 0
  const hasSweetSnacks = (ticket.sweetSnacks?.length ?? 0) > 0
  const hasSavourySnacks = (ticket.savourySnacks?.length ?? 0) > 0
  const hasDrinks = (ticket.drinks?.length ?? 0) > 0
  const hasIntake = hasTimeslots || hasSweetSnacks || hasSavourySnacks || hasDrinks

  const [timeslot, setTimeslot] = useState('')
  const [sweetSnack, setSweetSnack] = useState('')
  const [savourySnack, setSavourySnack] = useState('')
  const [drink, setDrink] = useState('')

  const canPurchase =
    (!hasTimeslots || timeslot) &&
    (!hasSweetSnacks || sweetSnack) &&
    (!hasSavourySnacks || savourySnack) &&
    (!hasDrinks || drink)

  const timeLabel = ticket.allDay
    ? 'All day'
    : endObj
      ? `${dateObj.toLocaleTimeString('en-US', timeFormat)} – ${endObj.toLocaleTimeString('en-US', timeFormat)}`
      : dateObj.toLocaleTimeString('en-US', timeFormat)

  const handlePurchase = () => {
    addItem({
      _id: ticket._id,
      title: ticket.eventName,
      price: ticket.price,
      quantity: 1,
      imageUrl: ticket.imageUrl,
      ...(timeslot && { timeslot }),
      ...(sweetSnack && { sweetSnack }),
      ...(savourySnack && { savourySnack }),
      ...(drink && { drink }),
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
              {timeLabel}
            </span>
            <h3 className="text-2xl font-light tracking-wide text-[#335474] font-serif">{ticket.eventName}</h3>
          </div>
          <div className="text-xl font-medium text-[#335474] font-sans ml-4 shrink-0">
            ${(ticket.price / 100).toFixed(2)}
          </div>
        </div>

        {ticket.description && (
          <div className="text-[#335474]/80 mb-8 max-w-2xl font-light prose prose-sm prose-p:my-2">
            <PortableText value={ticket.description} />
          </div>
        )}

        {hasIntake && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {hasTimeslots && (
              <div className="relative">
                <select
                  value={timeslot}
                  onChange={(e) => setTimeslot(e.target.value)}
                  className={selectClass}
                >
                  <option value="">Select a timeslot</option>
                  {ticket.timeslots!.map((slot) => {
                    const remaining = (slot.capacity ?? 20) - (slot.booked ?? 0)
                    const full = remaining <= 0
                    return (
                      <option key={slot._key} value={slot.label} disabled={full}>
                        {slot.label}{full ? ' — Full' : ` — ${remaining} spots left`}
                      </option>
                    )
                  })}
                </select>
              </div>
            )}

            {hasSweetSnacks && (
              <div className="relative">
                <select
                  value={sweetSnack}
                  onChange={(e) => setSweetSnack(e.target.value)}
                  className={selectClass}
                >
                  <option value="">Sweet snack</option>
                  {ticket.sweetSnacks!.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            )}

            {hasSavourySnacks && (
              <div className="relative">
                <select
                  value={savourySnack}
                  onChange={(e) => setSavourySnack(e.target.value)}
                  className={selectClass}
                >
                  <option value="">Savoury snack</option>
                  {ticket.savourySnacks!.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            )}

            {hasDrinks && (
              <div className="relative">
                <select
                  value={drink}
                  onChange={(e) => setDrink(e.target.value)}
                  className={selectClass}
                >
                  <option value="">Select a drink</option>
                  {ticket.drinks!.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        <button
          onClick={handlePurchase}
          disabled={!canPurchase}
          className="border border-[#335474]/50 text-[#335474] px-8 py-3.5 rounded-full font-medium w-fit hover:bg-[#335474]/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Purchase Ticket
        </button>
      </div>
    </div>
  )
}
