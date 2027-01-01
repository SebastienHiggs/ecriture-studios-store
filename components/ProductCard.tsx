import Link from 'next/link'
import { imageSrcSet, sizedImage } from '@/lib/images'

const widths = [300, 600, 900, 1200]
const sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw'
// Shown instead of the hover photo on touch screens, so they never download it
const blank = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

interface ProductCardProps {
  product: {
    _id: string
    title: string
    slug: string
    price: number
    imageUrl?: string
    secondaryImageUrl?: string
  }
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/products/${product.slug}`} className="group flex flex-col items-center">
      <div className="relative w-full" style={{ aspectRatio: '4/5' }}>
        {product.imageUrl ? (
          <>
            <img
              src={sizedImage(product.imageUrl, 600)}
              srcSet={imageSrcSet(product.imageUrl, widths)}
              sizes={sizes}
              loading="lazy"
              alt={product.title}
              className={`w-full h-full object-contain transition-opacity duration-500 ${product.secondaryImageUrl ? 'group-hover:opacity-0' : ''}`}
            />
            {product.secondaryImageUrl && (
              <picture>
                <source
                  media="(hover: hover)"
                  srcSet={imageSrcSet(product.secondaryImageUrl, widths)}
                  sizes={sizes}
                />
                <img
                  src={blank}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-contain transition-opacity duration-500 opacity-0 group-hover:opacity-100"
                />
              </picture>
            )}
          </>
        ) : (
          <div className="w-full h-full" />
        )}
      </div>
      <span className="mt-3 text-sm text-center text-[#335474] font-light">{product.title}</span>
    </Link>
  )
}
