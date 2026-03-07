import { client } from '@/sanity/lib/client'
import { getTicketsQuery } from '@/sanity/lib/queries'
import { TicketCard } from '@/components/TicketCard'

export const revalidate = 60 // Revalidate every 60 seconds

export default async function TicketsPage() {
  const tickets = await client.fetch(getTicketsQuery)

  return (
    <div className="pt-24 pb-32 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">Events & Tickets</h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          Join us for exclusive showcases, collection launches, and immersive experiences.
        </p>
      </div>

      {tickets.length > 0 ? (
        <div className="space-y-8">
          {tickets.map((ticket: any) => (
            <TicketCard key={ticket._id} ticket={ticket} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center text-gray-500 bg-gray-50 rounded-2xl border border-gray-100">
          <p>No upcoming events at the moment. Please check back later.</p>
        </div>
      )}
    </div>
  )
}
