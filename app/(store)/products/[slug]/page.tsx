import { client } from '@/sanity/lib/client'
import { getProductBySlugQuery } from '@/sanity/lib/queries'
import { notFound } from 'next/navigation'
import { AddToCartButton } from './AddToCartButton'
import { PortableText } from '@portabletext/react'
import { PICKUP_TEXT, SHIPPING_TEXT } from '@/lib/fulfilment'
import { ProductGallery } from '@/components/ProductGallery'
export const revalidate = 60

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const { slug } = await params
  const product = await client.fetch(getProductBySlugQuery, { slug })

  if (!product) {
    notFound()
  }

  const isPickup = product.fulfilment === 'pickup'
  const returnsText = product.shippingReturns || 'Free returns within 30 days.'
  const fulfilmentText = { shipping: SHIPPING_TEXT, pickup: PICKUP_TEXT }[product.fulfilment as string]
  const shippingText = fulfilmentText ? `${fulfilmentText}\n${returnsText}` : returnsText
  const careText = product.careInstructions || 'Wipe clean only. Avoid prolonged exposure to harsh moisture.'
  const gallery: { url: string; alt?: string }[] = product.gallery ?? []
  const images = [
    ...(product.imageUrl ? [{ src: product.imageUrl, alt: product.title }] : []),
    ...gallery
      .filter((g) => g.url)
      .map((g) => ({ src: g.url, alt: g.alt || product.title })),
  ]

  return (
    <div className="pt-24 pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-16 glass-card p-8 md:p-12">

        {/* Images */}
        <div className="lg:w-1/2">
          <ProductGallery images={images} title={product.title} />
        </div>

        {/* Product Details */}
        <div className="lg:w-1/2 flex flex-col justify-center">
          {product.category && (
            <span className="text-xs font-sans font-semibold tracking-widest text-[#335474]/60 uppercase mb-4 block">
              {product.category.title}
            </span>
          )}
          <h1 className="text-4xl sm:text-5xl font-light tracking-wide mb-4 text-[#335474] font-serif">{product.title}</h1>
          <p className="text-2xl font-medium mb-8 text-[#335474] font-sans">${(product.price / 100).toFixed(2)}</p>

          <div className="prose font-light mb-12 whitespace-pre-line leading-relaxed text-[#335474]/80">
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

          <div className="mt-12 pt-8 border-t border-[#335474]/15 grid grid-cols-2 gap-8 text-sm text-[#335474]/70">
            <div>
              <h4 className="font-medium text-[#335474] mb-2 tracking-wide font-serif">{isPickup ? 'Pick-up' : 'Shipping'} & Returns</h4>
              <p className="whitespace-pre-line font-light leading-relaxed">{shippingText}</p>
            </div>
            <div>
              <h4 className="font-medium text-[#335474] mb-2 tracking-wide font-serif">Care Instructions</h4>
              <p className="whitespace-pre-line font-light leading-relaxed">{careText}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
