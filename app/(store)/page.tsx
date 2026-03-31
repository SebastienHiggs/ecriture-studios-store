import Link from 'next/link'
import { client } from '@/sanity/lib/client'
import { getAllProductsQuery, getTicketsQuery } from '@/sanity/lib/queries'
import { ProductCard } from '@/components/ProductCard'

export default async function Home() {
  const products = await client.fetch(getAllProductsQuery)
  const tickets = await client.fetch(getTicketsQuery)

  return (
    <div>
      {/* Hero — fills exactly one viewport, nothing below visible until scroll */}
      <section className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="text-center flex flex-col items-center max-w-2xl mx-auto glass-card px-8 py-16 md:px-16 md:py-24">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-light tracking-wide text-white mb-6 font-serif leading-tight">
            Celestial.<br />Romantic.<br />Intimate.
          </h1>
          <p className="text-base md:text-lg text-white/80 max-w-sm mb-10 font-light leading-relaxed">
            Garments in celebration of relationship as sanctuary — and the beauty of interior worlds.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Link
              href="/shop"
              className="bg-white/80 backdrop-blur-sm text-white/80 px-8 py-3.5 rounded-full font-medium shadow-sm hover:bg-white hover:text-white/90 hover:shadow-md transition-all text-center font-sans text-sm tracking-wide"
            >
              Shop Collection
            </Link>
            <Link
              href="/about"
              className="bg-transparent border border-white/60 text-white/80 px-8 py-3.5 rounded-full font-medium hover:bg-white/30 backdrop-blur-sm transition-all text-center font-sans text-sm tracking-wide"
            >
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-28 md:py-40">
        <div className="flex justify-between items-baseline mb-16">
          <h2 className="text-2xl md:text-3xl font-light tracking-widest text-white font-serif">Latest Arrivals</h2>
          <Link
            href="/shop"
            className="text-xs font-sans font-medium tracking-widest uppercase text-white/60 border-b border-white/30 pb-0.5 hover:text-white hover:border-white transition-colors"
          >
            View All
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-14">
            {products.slice(0, 4).map((product: any) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center text-white/60">
            <p>No products found. Add some in Sanity Studio!</p>
          </div>
        )}
      </section>

      {/* Highlighted Event/Ticket */}
      {tickets.length > 0 && (
        <section className="px-6 sm:px-8 lg:px-12 pb-40">
          <div className="max-w-7xl mx-auto glass-card overflow-hidden flex flex-col md:flex-row shadow-xl shadow-[rgba(3,37,66,0.08)]">
            <div className="md:w-1/2 p-12 lg:p-20 flex flex-col justify-center bg-white/30">
              <span className="text-xs font-sans font-semibold tracking-widest uppercase mb-6 text-white/60">Upcoming Event</span>
              <h2 className="text-3xl lg:text-4xl font-light tracking-wide mb-6 text-white font-serif">{tickets[0].eventName}</h2>
              <p className="text-white/80 mb-10 max-w-sm leading-relaxed font-light">
                An intimate collection of vintage garments; the fabric pages through which a generation&apos;s personal history unfolds.
              </p>
              <Link
                href="/tickets"
                className="inline-flex items-center justify-center bg-[#D8CBBA] text-white border border-white/50 shadow-sm px-8 py-3.5 rounded-full font-sans text-sm font-medium tracking-wide w-fit hover:bg-white hover:shadow-md transition-all"
              >
                Get Tickets
              </Link>
            </div>
            {tickets[0].imageUrl ? (
              <div className="md:w-1/2 h-72 md:h-auto relative">
                <img
                  src={tickets[0].imageUrl}
                  alt={tickets[0].eventName}
                  className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-80"
                />
              </div>
            ) : (
              <div className="md:w-1/2 h-72 md:h-auto bg-gradient-to-br from-[#D8CBBA] to-[#f0e8df]" />
            )}
          </div>
        </section>
      )}
    </div>
  )
}
