import { client } from '@/sanity/lib/client'
import { getAccessoriesQuery } from '@/sanity/lib/queries'
import { ProductCard } from '@/components/ProductCard'

export const revalidate = 60

export default async function AccessoriesPage() {
  const products = await client.fetch(getAccessoriesQuery)

  return (
    <div className="pt-24 pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-16">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4 text-center">Accessories</h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto text-center font-light">
          Objects designed for everyday utility.
        </p>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {products.map((product: any) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center text-gray-500 bg-gray-50 rounded-2xl border border-gray-100">
          <p>No accessories available currently. Add some in Sanity Studio!</p>
        </div>
      )}
    </div>
  )
}
