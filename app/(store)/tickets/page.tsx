import { client } from '@/sanity/lib/client'
import { getTicketsQuery } from '@/sanity/lib/queries'
import { TicketCard } from '@/components/TicketCard'
import { withStripePrices } from '@/lib/stripe-server'

export const revalidate = 60

export default async function TicketsPage() {
  const tickets = await withStripePrices(await client.fetch(getTicketsQuery))

  return (
    <div className="pt-24 pb-32 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16 glass-panel p-6 md:p-10">
        <h1 className="text-4xl md:text-5xl font-light tracking-wide mb-4 text-[#335474] font-serif">Events & Tickets</h1>
        <p className="text-[#335474]/80 text-lg max-w-2xl mx-auto font-light">
          Join us for intimate events and collection experiences. You are invited to step into fragmented worlds, remembered through living interiors. Limited availability.
        </p>
      </div>

      {tickets.length > 0 ? (
        <div className="space-y-8">
          {tickets.map((ticket: any) => (
            <TicketCard key={ticket._id} ticket={ticket} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center text-[#335474]/60 glass-card">
          <p>No upcoming experiences at the moment. Please check back later.</p>
        </div>
      )}
    </div>
  )
}
