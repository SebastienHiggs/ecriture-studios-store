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
      <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center bg-black overflow-hidden">
        {/* Abstract animated gradient background can go here */}
        <div className="absolute inset-0 bg-gradient-to-tr from-gray-900 via-black to-gray-800 opacity-60" />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white mb-6 animate-fade-in">
            Form. Function. Future.
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mb-10 font-light">
            Elevating everyday essentials with uncompromising design and meticulous craftsmanship.
          </p>
          <div className="flex gap-4">
            <Link 
              href="/accessories" 
              className="bg-white text-black px-8 py-4 rounded-full font-medium hover:bg-gray-100 transition-colors"
            >
              Shop Collection
            </Link>
            <Link 
              href="/about" 
              className="bg-transparent border border-white/30 text-white px-8 py-4 rounded-full font-medium hover:bg-white/10 transition-colors"
            >
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <div className="flex justify-between items-end mb-12">
          <h2 className="text-3xl font-medium tracking-tight">Latest Arrivals</h2>
          <Link href="/accessories" className="text-sm font-medium underline underline-offset-4 hover:opacity-70 transition-opacity">
            View All
          </Link>
        </div>
        
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            {products.slice(0, 4).map((product: any) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center text-gray-500 bg-gray-50 rounded-2xl">
            <p>No products yet. Add some in Sanity Studio!</p>
          </div>
        )}
      </section>

      {/* Highlighted Event/Ticket */}
      {tickets.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-32">
          <div className="bg-gray-100 rounded-3xl overflow-hidden flex flex-col md:flex-row">
            <div className="md:w-1/2 p-12 lg:p-20 flex flex-col justify-center">
              <span className="text-sm font-bold tracking-widest uppercase mb-4 text-gray-500">Upcoming Event</span>
              <h2 className="text-4xl lg:text-5xl font-bold tracking-tight mb-6">{tickets[0].eventName}</h2>
              <p className="text-gray-600 mb-8 max-w-md text-lg">
                Join us for our next exclusive showcase. Limited availability.
              </p>
              <Link 
                href="/tickets" 
                className="inline-flex items-center justify-center bg-black text-white px-8 py-4 rounded-full font-medium w-fit hover:bg-gray-900 transition-colors"
              >
                Get Tickets
              </Link>
            </div>
            {tickets[0].imageUrl ? (
              <div className="md:w-1/2 h-64 md:h-auto relative">
                <img 
                  src={tickets[0].imageUrl} 
                  alt={tickets[0].eventName} 
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="md:w-1/2 h-64 md:h-auto bg-gray-200" />
            )}
          </div>
        </section>
      )}
    </div>
  )
}
