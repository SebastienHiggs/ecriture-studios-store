import { client } from '@/sanity/lib/client'
import { getProductBySlugQuery } from '@/sanity/lib/queries'
import { notFound } from 'next/navigation'
import { AddToCartButton } from './AddToCartButton'
import { PortableText } from '@portabletext/react'

export const revalidate = 60

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const { slug } = await params
  const product = await client.fetch(getProductBySlugQuery, { slug })

  if (!product) {
    notFound()
  }

  // Fallbacks for editable text
  const shippingText = product.shippingReturns || 'Complimentary shipping across the skies. Free gentle returns within 30 days.'
  const careText = product.careInstructions || 'Wipe clean only. Relishes soft light. Avoid prolonged exposure to harsh moisture.'

  return (
    <div className="pt-24 pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-16 glass-card p-8 md:p-12">
        {/* Image Gallery */}
        <div className="lg:w-1/2">
          {product.images && product.images.length > 0 ? (
            <div className="aspect-square relative glass-panel rounded-3xl overflow-hidden border border-white/50 shadow-inner">
              <img 
                src={product.images[0]} 
                alt={product.title} 
                className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-90"
              />
            </div>
          ) : (
            <div className="aspect-square glass-panel rounded-3xl flex items-center justify-center text-[#9db4c8]">
              No Image Available
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="lg:w-1/2 flex flex-col justify-center">
          {product.category && (
            <span className="text-sm font-semibold tracking-widest text-[#6087a3] uppercase mb-4 block">
              {product.category.title}
            </span>
          )}
          <h1 className="text-4xl sm:text-5xl font-light tracking-wide mb-4 text-[#2d4c63] font-serif">{product.title}</h1>
          <p className="text-2xl font-medium mb-8 text-[#476882]">${(product.price / 100).toFixed(2)}</p>

          <div className="prose prose-lg text-[#567a97] font-light mb-12 whitespace-pre-line leading-relaxed">
            {product.description ? (
              Array.isArray(product.description) ? (
                <PortableText value={product.description} />
              ) : (
                <p>{product.description}</p>
              )
            ) : (
              <p>A signature piece. Elevating everyday utility through premium materials and uncompromising design, reflecting the soft glow of the sky.</p>
            )}
          </div>

          <AddToCartButton product={product} />

          <div className="mt-12 pt-8 border-t border-white/40 grid grid-cols-2 gap-8 text-sm text-[#567a97]">
            <div>
              <h4 className="font-medium text-[#2d4c63] mb-2 tracking-wide">Shipping & Returns</h4>
              <p className="whitespace-pre-line font-light leading-relaxed">{shippingText}</p>
            </div>
            <div>
              <h4 className="font-medium text-[#2d4c63] mb-2 tracking-wide">Care Instructions</h4>
              <p className="whitespace-pre-line font-light leading-relaxed">{careText}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
