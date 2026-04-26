import Link from 'next/link'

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
              src={product.imageUrl}
              alt={product.title}
              className={`w-full h-full object-contain transition-opacity duration-500 ${product.secondaryImageUrl ? 'group-hover:opacity-0' : ''}`}
            />
            {product.secondaryImageUrl && (
              <img
                src={product.secondaryImageUrl}
                alt={`${product.title} alternate view`}
                className="absolute inset-0 w-full h-full object-contain transition-opacity duration-500 opacity-0 group-hover:opacity-100"
              />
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
