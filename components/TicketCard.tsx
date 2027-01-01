'use client'

import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { PortableText } from '@portabletext/react'
import { ChevronDown, X } from 'lucide-react'
import { formatEventWhen } from '@/lib/events'
import { imageSrcSet, sizedImage } from '@/lib/images'
import { useCart } from './CartProvider'

interface Timeslot {
  _key: string
  label: string
  capacity: number
  booked: number
}

interface OptionGroup {
  _key: string
  title: string
  required?: boolean
  options?: string[]
}

interface TicketCardProps {
  ticket: {
    _id: string
    eventName: string
    slug: string
    date: string
    endDate?: string
    allDay?: boolean
    venue?: string
    price: number
    timeslots?: Timeslot[]
    optionGroups?: OptionGroup[]
    description?: any
    imageUrl?: string
  }
}

// Native <select> styled to match the brand. Native is the most robust option
// on mobile (it uses the OS picker). The chevron is decorative only — taps pass
// straight through to the select.
const selectClass =
  'w-full appearance-none cursor-pointer border border-[#335474]/50 text-[#335474] pl-8 pr-12 py-3.5 rounded-full font-medium hover:bg-[#335474]/10 transition-all focus:outline-none'

export function TicketCard({ ticket }: TicketCardProps) {
  const { addItem } = useCart()

  const timeslots = ticket.timeslots ?? []
  const hasTimeslots = timeslots.length > 0
  const groups = (ticket.optionGroups ?? []).filter((g) => (g.options?.length ?? 0) > 0)

  // A lone timeslot needs no picker — auto-select it and hide the dropdown. The
  // picker only appears when there's a real choice (2+ slots).
  const singleTimeslot = timeslots.length === 1 ? timeslots[0] : null
  const showTimeslotPicker = timeslots.length > 1

  // The modal is only worth opening when the customer has something to choose:
  // multiple timeslots, or any food/drink option group. A single auto-selected
  // timeslot with no options goes straight to the cart.
  const hasIntake = showTimeslotPicker || groups.length > 0

  // The whole event is sold out only when it has timeslots and every one is full.
  // (Drink/snack options have no capacity, so they can't sell an event out.)
  const soldOut =
    hasTimeslots &&
    timeslots.every((s) => (s.capacity ?? 20) - (s.booked ?? 0) <= 0)

  // Pre-select the lone timeslot so it rides along even when the picker is hidden.
  const [timeslot, setTimeslot] = useState(singleTimeslot?.label ?? '')
  const [selections, setSelections] = useState<Record<string, string>>({})
  const [isModalOpen, setIsModalOpen] = useState(false)

  const canPurchase =
    (!hasTimeslots || timeslot) &&
    groups.every((g) => !g.required || selections[g._key])

  // Close the modal on Escape, and lock background scroll while it's open.
  useEffect(() => {
    if (!isModalOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [isModalOpen])

  const when = formatEventWhen(ticket)

  const handlePurchase = () => {
    const options = groups
      .map((g) => ({ group: g.title, value: selections[g._key] }))
      .filter((o): o is { group: string; value: string } => Boolean(o.value))
    addItem({
      _id: ticket._id,
      title: ticket.eventName,
      price: ticket.price,
      quantity: 1,
      imageUrl: ticket.imageUrl,
      date: ticket.date,
      endDate: ticket.endDate,
      allDay: ticket.allDay,
      venue: ticket.venue,
      ...(timeslot && { timeslot }),
      ...(options.length > 0 && { options }),
    })
    // Reset for the next purchase and close the modal (addItem opens the cart).
    setTimeslot(singleTimeslot?.label ?? '')
    setSelections({})
    setIsModalOpen(false)
  }

  return (
    <div className="flex flex-col md:flex-row glass-card hover:shadow-2xl hover:shadow-[rgba(3,37,66,0.15)] transition-shadow">
      {ticket.imageUrl && (
        <div className="md:w-1/3 flex-shrink-0 p-8 pb-0 md:pb-8 md:pr-0">
          <div className="relative aspect-[4/3] md:aspect-auto md:h-full overflow-hidden">
            <img
              src={sizedImage(ticket.imageUrl, 800)}
              srcSet={imageSrcSet(ticket.imageUrl, [400, 800, 1200])}
              sizes="(min-width: 768px) 220px, 90vw"
              loading="lazy"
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
              {when}
            </span>
            <h3 className="text-2xl font-light tracking-wide text-[#335474] font-serif">{ticket.eventName}</h3>
            {ticket.venue && (
              <p className="mt-2 text-sm text-[#335474] font-sans whitespace-pre-line">{ticket.venue}</p>
            )}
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

        <button
          onClick={() => (hasIntake ? setIsModalOpen(true) : handlePurchase())}
          disabled={soldOut}
          className="border border-[#335474]/50 text-[#335474] px-8 py-3.5 rounded-full font-medium w-fit hover:bg-[#335474]/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          {soldOut ? 'Sold Out' : 'Purchase Ticket'}
        </button>
      </div>

      {isModalOpen && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Purchase ${ticket.eventName}`}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-[#D8CBBA]/20 backdrop-blur-sm cursor-pointer"
            onClick={() => setIsModalOpen(false)}
          />

          {/* Panel. The close button lives inside an inner wrapper, not directly
              on .glass-card — whose `> *` rule force-resets children to
              position:relative and would cancel the button's absolute placement
              (Tailwind v4 can't beat that unlayered rule by specificity). */}
          <div className="glass-card relative w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="relative p-8">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 z-10 p-2 text-[#335474]/50 hover:text-[#335474] rounded-full hover:bg-[#335474]/10 transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="pr-10">
                <span className="text-xs font-semibold tracking-widest text-[#335474]/60 uppercase mb-2 block font-sans">
                  {when}
                </span>
                <h3 className="text-2xl font-light tracking-wide text-[#335474] font-serif mb-6">
                  {ticket.eventName}
                </h3>
                {ticket.venue && (
                  <p className="-mt-4 mb-6 text-sm text-[#335474] font-sans whitespace-pre-line">{ticket.venue}</p>
                )}
              </div>

              <div className="flex flex-col gap-4 mb-8">
                {showTimeslotPicker && (
                  <label className="flex items-center gap-3">
                    <span className="shrink-0 font-sans font-medium text-[#335474]">Timeslot:</span>
                    <div className="relative flex-1">
                      <select
                        value={timeslot}
                        onChange={(e) => setTimeslot(e.target.value)}
                        className={selectClass}
                      >
                        <option value="">Select…</option>
                        {timeslots.map((slot) => {
                          const full = (slot.capacity ?? 20) - (slot.booked ?? 0) <= 0
                          return (
                            <option key={slot._key} value={slot.label} disabled={full}>
                              {slot.label}{full ? ' — Full' : ''}
                            </option>
                          )
                        })}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-[#335474]/60" />
                    </div>
                  </label>
                )}

                {groups.map((group) => (
                  <label className="flex items-center gap-3" key={group._key}>
                    <span className="shrink-0 font-sans font-medium text-[#335474]">
                      {group.title}:
                    </span>
                    <div className="relative flex-1">
                      <select
                        value={selections[group._key] ?? ''}
                        onChange={(e) =>
                          setSelections((s) => ({ ...s, [group._key]: e.target.value }))
                        }
                        className={selectClass}
                      >
                        <option value="">{group.required ? 'Select…' : 'Select… (optional)'}</option>
                        {group.options!.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-[#335474]/60" />
                    </div>
                  </label>
                ))}
              </div>

              <button
                onClick={handlePurchase}
                disabled={!canPurchase}
                className="w-full border border-[#335474]/50 text-[#335474] px-8 py-3.5 rounded-full font-medium hover:bg-[#335474]/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Add to Cart — ${(ticket.price / 100).toFixed(2)}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
