import { client } from '@/sanity/lib/client'
import { getAllProductsQuery } from '@/sanity/lib/queries'
import { ProductCard } from '@/components/ProductCard'

export const revalidate = 60

export default async function ShopPage() {
  const products = await client.fetch(getAllProductsQuery)

  return (
    <div className="pt-24 pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-16 glass-panel p-10 rounded-3xl text-center">
        <h1 className="text-4xl md:text-5xl font-light tracking-wide mb-4 text-[#2d4c63] font-serif">Everyday Objects</h1>
        <p className="text-[#567a97] text-lg max-w-2xl mx-auto font-light leading-relaxed">
          Our entire collection, designed for everyday utility and finished with ethereal grace.
        </p>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {products.map((product: any) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center text-[#567a97] glass-card">
          <p>No ethereal goods available currently. Add some gently in Sanity Studio!</p>
        </div>
      )}
    </div>
  )
}
