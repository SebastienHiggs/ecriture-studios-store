import { client } from '@/sanity/lib/client'
import { getAllProductsQuery } from '@/sanity/lib/queries'
import { ProductCard } from '@/components/ProductCard'
import { withStripePrices } from '@/lib/stripe-server'

export const revalidate = 60

export default async function ShopPage() {
  const products = await withStripePrices(await client.fetch(getAllProductsQuery))

  return (
    <div className="pt-24 pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-16 text-center">
        <h1 className="text-4xl md:text-5xl font-light tracking-wide mb-4 text-white font-serif">The Collection</h1>
        <p className="text-white/80 text-lg max-w-2xl mx-auto font-light leading-relaxed">
          Bridal garments in celebration of relationship as sanctuary.
        </p>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
          {products.map((product: any) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center text-white/60">
          <p>No products available currently. Add some in Sanity Studio!</p>
        </div>
      )}
    </div>
  )
}
