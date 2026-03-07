import { client } from '@/sanity/lib/client'
import { getProductBySlugQuery } from '@/sanity/lib/queries'
import { notFound } from 'next/navigation'
import { AddToCartButton } from './AddToCartButton'

export const revalidate = 60

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const { slug } = await params
  const product = await client.fetch(getProductBySlugQuery, { slug })

  if (!product) {
    notFound()
  }

  // Fallbacks for editable text
  const descriptionText = product.description || 'A signature Ecriture Studio piece. Elevating everyday utility through premium materials and uncompromising design.'
  const shippingText = product.shippingReturns || 'Complimentary shipping on all orders. Free returns within 30 days.'
  const careText = product.careInstructions || 'Wipe clean only. Avoid prolonged exposure to moisture and direct heat.'

  return (
    <div className="pt-24 pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-16">
        {/* Image Gallery */}
        <div className="lg:w-1/2">
          {product.images && product.images.length > 0 ? (
            <div className="aspect-square relative bg-gray-100 rounded-3xl overflow-hidden">
              <img 
                src={product.images[0]} 
                alt={product.title} 
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="aspect-square bg-gray-100 rounded-3xl flex items-center justify-center text-gray-400">
              No Image Available
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="lg:w-1/2 flex flex-col justify-center">
          {product.category && (
            <span className="text-sm font-bold tracking-widest text-gray-500 uppercase mb-4 block">
              {product.category.title}
            </span>
          )}
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">{product.title}</h1>
          <p className="text-2xl font-light mb-8">${(product.price / 100).toFixed(2)}</p>

          <div className="prose prose-lg text-gray-600 font-light mb-12 whitespace-pre-line">
            <p>{descriptionText}</p>
          </div>

          <AddToCartButton product={product} />

          <div className="mt-12 pt-8 border-t border-gray-100 grid grid-cols-2 gap-8 text-sm text-gray-500">
            <div>
              <h4 className="font-medium text-black mb-2">Shipping & Returns</h4>
              <p className="whitespace-pre-line">{shippingText}</p>
            </div>
            <div>
              <h4 className="font-medium text-black mb-2">Care Instructions</h4>
              <p className="whitespace-pre-line">{careText}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
