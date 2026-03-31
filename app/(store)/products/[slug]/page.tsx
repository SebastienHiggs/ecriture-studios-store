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

  const shippingText = product.shippingReturns || 'Complimentary shipping. Free returns within 30 days.'
  const careText = product.careInstructions || 'Wipe clean only. Avoid prolonged exposure to harsh moisture.'
  const gallery: string[] = product.gallery ?? []

  return (
    <div className="pt-24 pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-16 glass-card p-8 md:p-12">

        {/* Images */}
        <div className="lg:w-1/2 flex flex-col gap-4">
          {/* Primary image */}
          {product.imageUrl && (
            <div className="aspect-square rounded-2xl overflow-hidden bg-white">
              <img
                src={product.imageUrl}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Gallery */}
          {gallery.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {gallery.map((url: string, i: number) => (
                <div key={i} className="aspect-square rounded-xl overflow-hidden bg-white">
                  <img
                    src={url}
                    alt={`${product.title} ${i + 2}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          {!product.imageUrl && (
            <div className="aspect-square rounded-2xl bg-white/10 flex items-center justify-center text-white/40">
              No Image Available
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="lg:w-1/2 flex flex-col justify-center">
          {product.category && (
            <span className="text-xs font-sans font-semibold tracking-widest text-white/60 uppercase mb-4 block">
              {product.category.title}
            </span>
          )}
          <h1 className="text-4xl sm:text-5xl font-light tracking-wide mb-4 text-white font-serif">{product.title}</h1>
          <p className="text-2xl font-medium mb-8 text-white font-sans">${(product.price / 100).toFixed(2)}</p>

          <div className="prose prose-invert font-light mb-12 whitespace-pre-line leading-relaxed text-white/80">
            {product.description ? (
              Array.isArray(product.description) ? (
                <PortableText value={product.description} />
              ) : (
                <p>{product.description}</p>
              )
            ) : (
              <p>A signature piece, crafted with serene intention.</p>
            )}
          </div>

          <AddToCartButton product={product} />

          <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-2 gap-8 text-sm text-white/70 font-sans">
            <div>
              <h4 className="font-medium text-white mb-2 tracking-wide">Shipping & Returns</h4>
              <p className="whitespace-pre-line font-light leading-relaxed">{shippingText}</p>
            </div>
            <div>
              <h4 className="font-medium text-white mb-2 tracking-wide">Care Instructions</h4>
              <p className="whitespace-pre-line font-light leading-relaxed">{careText}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
