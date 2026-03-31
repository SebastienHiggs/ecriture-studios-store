import Link from 'next/link'
import { client } from '@/sanity/lib/client'
import { getAllProductsQuery, getTicketsQuery } from '@/sanity/lib/queries'
import { ProductCard } from '@/components/ProductCard'

export default async function Home() {
  const products = await client.fetch(getAllProductsQuery)
  const tickets = await client.fetch(getTicketsQuery)

  return (
    <div className="pb-24">
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden pt-16">
        <div className="relative z-10 text-center px-6 py-16 max-w-4xl mx-auto flex flex-col items-center glass-card">
          <h1 className="text-5xl md:text-7xl font-light tracking-wide text-[#193B59] mb-6 animate-fade-in font-serif block">
            Celestial. Romantic. Intimate.
          </h1>
          <p className="text-lg md:text-xl text-[#56738C] max-w-2xl mb-10 font-light leading-relaxed">
            Garments in celebration of relationship as sanctuary — and the beauty of interior worlds.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-4">
            <Link
              href="/shop"
              className="bg-white/80 backdrop-blur-sm text-[#56738C] px-8 py-4 rounded-full font-medium shadow-md hover:bg-white hover:text-[#193B59] hover:shadow-lg transition-all w-full text-center"
            >
              Shop Collection
            </Link>
            <Link
              href="/about"
              className="bg-transparent border border-white/60 text-[#56738C] px-8 py-4 rounded-full font-medium hover:bg-white/30 backdrop-blur-sm transition-all w-full text-center"
            >
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <div className="flex justify-between items-end mb-12">
          <h2 className="text-3xl font-light tracking-wide text-[#193B59]">Latest Arrivals</h2>
          <Link href="/shop" className="text-sm font-medium text-[#56738C] border-b border-[#56738C]/30 pb-0.5 hover:text-[#193B59] hover:border-[#193B59] transition-colors">
            View All
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
            {products.slice(0, 4).map((product: any) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center text-[#56738C]">
            <p>No products found. Add some in Sanity Studio!</p>
          </div>
        )}
      </section>

      {/* Highlighted Event/Ticket */}
      {tickets.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-32">
          <div className="glass-card overflow-hidden flex flex-col md:flex-row shadow-xl shadow-[rgba(3,37,66,0.08)]">
            <div className="md:w-1/2 p-12 lg:p-20 flex flex-col justify-center bg-white/30">
              <span className="text-sm font-semibold tracking-widest uppercase mb-4 text-[#8697A6]">Upcoming Event</span>
              <h2 className="text-4xl lg:text-5xl font-light tracking-wide mb-6 text-[#193B59]">{tickets[0].eventName}</h2>
              <p className="text-[#56738C] mb-8 max-w-md text-lg leading-relaxed">
                An intimate collection of vintage garments; the fabric pages through which a generation&apos;s personal history unfolds.
              </p>
              <Link
                href="/tickets"
                className="inline-flex items-center justify-center bg-[#D8CBBA] text-[#193B59] border border-white/50 shadow-sm px-8 py-4 rounded-full font-medium w-fit hover:bg-white hover:shadow-md transition-all"
              >
                Get Tickets
              </Link>
            </div>
            {tickets[0].imageUrl ? (
              <div className="md:w-1/2 h-64 md:h-auto relative">
                <img
                  src={tickets[0].imageUrl}
                  alt={tickets[0].eventName}
                  className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-80"
                />
              </div>
            ) : (
              <div className="md:w-1/2 h-64 md:h-auto bg-gradient-to-br from-[#D8CBBA] to-[#f0e8df]" />
            )}
          </div>
        </section>
      )}
    </div>
  )
}
