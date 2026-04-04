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
      <section id="hero" className="min-h-[calc(100dvh-4rem)] flex items-center justify-center px-4">
        <div className="text-center flex flex-col items-center max-w-2xl mx-auto bg-[#032542]/55 backdrop-blur-lg border border-white/15 px-8 py-16 md:px-16 md:py-24 shadow-[0_8px_32px_0_rgba(3,37,66,0.35)] [outline:1px_solid_rgba(255,255,255,0.5)] [outline-offset:-8px]">
          <Image
            src="/square-logo-nobg.png"
            alt=""
            width={64}
            height={64}
            className="w-14 h-14 mb-8 opacity-80"
            style={{ filter: 'brightness(0) invert(1)' }}
          />
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-light tracking-wide text-white mb-6 font-serif leading-tight">
            garments <br />in celebration of relationship as sanctuary
          </h1>
          <p className="text-base md:text-lg text-white/80 max-w-sm mb-10 font-light italic leading-relaxed">
            The beauty of interior worlds colliding
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
            <a
              href="#collection"
              className="border border-white/50 text-white px-8 py-3.5 rounded-full font-medium hover:bg-white/15 transition-all text-center text-sm tracking-wide w-full sm:w-auto"
            >
              Shop Collection
            </a>
            <a
              href="#story"
              className="border border-white/50 text-white px-8 py-3.5 rounded-full font-medium hover:bg-white/15 transition-all text-center text-sm tracking-wide w-full sm:w-auto"
            >
              Our Story
            </a>
          </div>
        </div>
      </section>

      {/* ── COLLECTION ───────────────────────────────────────────── */}
      <section id="collection" className="py-32 md:py-40 px-6 sm:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-baseline mb-16">
            <h2 className="text-2xl md:text-3xl font-light tracking-widest text-white font-serif">The Collection</h2>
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
        </div>
      </section>

      {/* ── EVENTS ───────────────────────────────────────────────── */}
      {tickets.length > 0 && (
        <section id="events" className="py-32 md:py-40 px-6 sm:px-8 lg:px-12">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="text-xs font-sans font-semibold tracking-widest uppercase text-white/50 block mb-4">Upcoming</span>
              <h2 className="text-2xl md:text-3xl font-light tracking-widest text-white font-serif">Events & Tickets</h2>
            </div>
            <div className="space-y-8">
              {tickets.map((ticket: any) => (
                <TicketCard key={ticket._id} ticket={ticket} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── STORY ────────────────────────────────────────────────── */}
      <section id="story" className="py-32 md:py-40 px-4 sm:px-8 lg:px-12 pb-40">
        <div className="max-w-3xl mx-auto glass-card p-8 md:p-16 text-center">
          <Image
            src="/medium-logo-nobg.png"
            alt="Ecriture Studios"
            width={100}
            height={60}
            className="h-16 w-auto mx-auto mb-10 opacity-80"
            style={{ filter: 'brightness(0) invert(1)' }}
          />
          <h2 className="text-3xl md:text-5xl font-light tracking-wide mb-10 text-white font-serif">Our Story</h2>
          <div className="space-y-6 font-light leading-relaxed text-left">
            <p className="text-lg text-white font-normal text-center leading-relaxed">
              Ecriture Studios is a song of praise — a meditation on the word through the medium of bridal garments.
            </p>
            <p className="text-white/80">
              We are concerned with the spiritual space that the viewer inhabits. Garments in celebration of relationship as sanctuary, and the beauty of interior worlds colliding.
            </p>
            <p className="text-white/80">
              Our event &ldquo;A Mother&apos;s Wardrobe&rdquo; is an intimate collection of vintage garments; the fabric pages through which a generation&apos;s personal history unfolds. You are invited to step into the fragmented remains of a family home, remembered through the space&apos;s &lsquo;lived in&rsquo; interior. Curated antiques evoke the familiarity, warmth and community forged by the entwining of two souls.
            </p>
            <p className="text-white/80">
              Everything within this world — from the decor to the packaging — is an extension of this ethos; tactile, nostalgic, handmade with the love and care of a home cooked meal, a crocheted blanket, a toy made from cereal boxes and magazine cutouts. These objects are sigils carrying the fingerprints and stories hidden deep within us.
            </p>
          </div>
        </div>
      </section>

      {/* ── CONTACT ──────────────────────────────────────────────── */}
      <section id="contact" className="py-32 md:py-40 px-4 sm:px-8 lg:px-12 pb-40">
        <div className="max-w-3xl mx-auto glass-card p-8 md:p-16 text-center">
          <h2 className="text-3xl md:text-5xl font-light tracking-wide mb-6 text-white font-serif">Contact Us</h2>
          <p className="text-white/80 font-light leading-relaxed mb-10">
            Follow our journey and reach out to us on Instagram.
          </p>
          <a
            href="https://www.instagram.com/ecriture_studios/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 border border-white/50 text-white px-8 py-3.5 hover:bg-white/15 transition-all font-light tracking-wide"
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
