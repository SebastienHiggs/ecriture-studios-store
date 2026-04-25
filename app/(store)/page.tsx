import Link from 'next/link'
import Image from 'next/image'
import { client } from '@/sanity/lib/client'
import { getAllProductsQuery, getTicketsQuery } from '@/sanity/lib/queries'
import { ProductCard } from '@/components/ProductCard'
import { TicketCard } from '@/components/TicketCard'

export const revalidate = 60

export default async function Home() {
  const products = await client.fetch(getAllProductsQuery)
  const tickets = await client.fetch(getTicketsQuery)

  return (
    <div>

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section id="hero" className="min-h-[calc(100dvh-4rem)] flex items-center justify-center px-8">
        <div className="glass-card text-center flex flex-col items-center max-w-2xl mx-auto px-8 py-16 md:px-16 md:py-24">
          <Image
            src="/quadruple_blue_logo_nobg.png"
            alt=""
            width={2000}
            height={1414}
            className="w-24 h-auto mb-8 opacity-80"
          />
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-light tracking-wide text-[#335474] mb-6 font-serif leading-tight">
            garments <br />in celebration of relationship as sanctuary
          </h1>
          <p className="text-base md:text-lg text-[#335474]/80 max-w-sm mb-10 font-light italic leading-relaxed">
            The beauty of interior worlds colliding
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
            <a
              href="#collection"
              className="border border-[#335474]/50 text-[#335474] px-8 py-3.5 rounded-full font-medium hover:bg-[#335474]/10 transition-all text-center text-sm tracking-wide w-full sm:w-auto"
            >
              Shop Collection
            </a>
            <a
              href="#story"
              className="border border-[#335474]/50 text-[#335474] px-8 py-3.5 rounded-full font-medium hover:bg-[#335474]/10 transition-all text-center text-sm tracking-wide w-full sm:w-auto"
            >
              Our Story
            </a>
          </div>
        </div>
      </section>

      {/* ── EVENTS ───────────────────────────────────────────────── */}
      {tickets.length > 0 && (
        <section id="events" className="py-32 md:py-40 px-8 lg:px-12">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-16">
              <span className="text-xs font-sans font-semibold tracking-widest uppercase text-[#335474]/60 block mb-4">Upcoming</span>
              <h2 className="text-2xl md:text-3xl font-light tracking-widest text-[#335474] font-serif">Events & Tickets</h2>
            </div>
            <div className="space-y-8">
              {tickets.map((ticket: any) => (
                <TicketCard key={ticket._id} ticket={ticket} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── COLLECTION ───────────────────────────────────────────── */}
      <section id="collection" className="py-32 md:py-40 px-6 sm:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-baseline mb-16">
            <h2 className="text-2xl md:text-3xl font-light tracking-widest text-[#335474] font-serif">The Collection</h2>
            <Link
              href="/shop"
              className="text-xs font-sans font-medium tracking-widest uppercase text-[#335474]/70 border-b border-[#335474]/30 pb-0.5 hover:text-[#335474] hover:border-[#335474] transition-colors"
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
        </div>
      </section>

      {/* ── STORY ────────────────────────────────────────────────── */}
      <section id="story" className="py-32 md:py-40 px-8 lg:px-12 pb-40">
        <div className="max-w-2xl mx-auto glass-card p-8 md:p-16 text-center">
          <Image
            src="/blue_ecriture_studios_with_logo_nobg.png"
            alt="Ecriture Studios"
            width={2000}
            height={1414}
            className="h-20 w-auto mx-auto mb-10 opacity-80"
          />
          <h2 className="text-3xl md:text-5xl font-light tracking-wide mb-10 text-[#335474] font-serif">Our Story</h2>
          <div className="space-y-6 font-light leading-relaxed text-left">
            <p className="text-lg text-[#335474] font-normal text-center leading-relaxed">
              Ecriture Studios is a song of praise; a meditation on the word through the medium of bridal garments.
            </p>
            <p className="text-[#335474]/80">
              Our bridal garments celebrate the beauty of interior worlds colliding; a sanctuary space crafted through relationship.
            </p>
            <div className="text-[#335474]/80 text-center italic space-y-1">
              <p>Ecriture is&hellip;</p>
              <p>celestial / ethereal / heavenly / serene</p>
              <p>girly / vintage / romantic</p>
              <p>suggestive / intimate</p>
              <p>concerned with the sacred space the wearer and the viewer inhabits</p>
            </div>
            <p className="text-[#335474]/80">
              Everything from the interior decor to the packaging is an extension of this unique world; nostalgic, tactile and handmade with the love and care of a home cooked meal, a crochet blanket or a toy made from cereal boxes. These objects are sigils carrying stories and fingerprints hidden deep inside us.
            </p>
          </div>
        </div>
      </section>

      {/* ── CONTACT ──────────────────────────────────────────────── */}
      <section id="contact" className="py-32 md:py-40 px-8 lg:px-12 pb-40">
        <div className="max-w-2xl mx-auto glass-card p-8 md:p-16 text-center">
          <h2 className="text-3xl md:text-5xl font-light tracking-wide mb-6 text-[#335474] font-serif">Contact Us</h2>
          <p className="text-[#335474]/80 font-light leading-relaxed mb-10">
            Follow our journey and reach out to us on Instagram.
          </p>
          <a
            href="https://www.instagram.com/ecriture_studios/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 border border-[#335474]/50 text-[#335474] px-8 py-3.5 hover:bg-[#335474]/10 transition-all font-light tracking-wide"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
            </svg>
            @ecriture_studios
          </a>
        </div>
      </section>

    </div>
  )
}
