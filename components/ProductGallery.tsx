'use client'

import useEmblaCarousel from 'embla-carousel-react'
import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Lightbox from 'yet-another-react-lightbox'
import { imageSrcSet, sizedImage } from '@/lib/images'
import 'yet-another-react-lightbox/styles.css'

interface GalleryImage {
  src: string
  alt: string
}

interface ProductGalleryProps {
  images: GalleryImage[]
  title: string
}

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true })
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState(-1)

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])
  const scrollTo = useCallback((i: number) => emblaApi?.scrollTo(i), [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap())
    emblaApi.on('select', onSelect)
    return () => { emblaApi.off('select', onSelect) }
  }, [emblaApi])

  if (images.length === 0) {
    return (
      <div className="aspect-square bg-white/10 flex items-center justify-center text-white/40">
        No Image Available
      </div>
    )
  }

  const slides = images.map(({ src, alt }) => ({ src: sizedImage(src, 2000), alt }))

  return (
    <>
      <div className="flex flex-col gap-4">

        {/* Main carousel */}
        <div className="relative group">
          <div className="overflow-hidden cursor-zoom-in" ref={emblaRef}>
            <div className="flex">
              {images.map(({ src, alt }, i) => (
                <div
                  key={i}
                  className="flex-[0_0_100%] min-w-0"
                  onClick={() => setLightboxIndex(i)}
                >
                  <div className="aspect-square bg-white overflow-hidden">
                    <img
                      src={sizedImage(src, 1200)}
                      srcSet={imageSrcSet(src, [600, 900, 1200, 1800])}
                      sizes="(min-width: 1024px) 560px, 100vw"
                      loading={i === 0 ? 'eager' : 'lazy'}
                      alt={alt || `${title} ${i + 1}`}
                      className="w-full h-full object-cover select-none"
                      draggable={false}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {images.length > 1 && (
            <>
              <button
                onClick={scrollPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-[#032542]/70 backdrop-blur-sm text-white p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#032542]/90"
                aria-label="Previous"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={scrollNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-[#032542]/70 backdrop-blur-sm text-white p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#032542]/90"
                aria-label="Next"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Dots */}
        {images.length > 1 && (
          <div className="flex justify-center gap-2">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => scrollTo(i)}
                aria-label={`Image ${i + 1}`}
                className={`h-1.5 transition-all ${
                  i === selectedIndex ? 'bg-white w-4' : 'bg-white/40 w-1.5 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        )}

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {images.map(({ src, alt }, i) => (
              <button
                key={i}
                onClick={() => scrollTo(i)}
                className={`flex-shrink-0 w-16 h-16 overflow-hidden transition-opacity ${
                  i === selectedIndex
                    ? 'opacity-100 outline outline-1 outline-white'
                    : 'opacity-50 hover:opacity-80'
                }`}
              >
                <img src={sizedImage(src, 160)} loading="lazy" alt={alt || `${title} ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        index={lightboxIndex}
        slides={slides}
        styles={{ root: { '--yarl__color_backdrop': 'rgba(0,0,0,0.95)' } }}
      />
    </>
  )
}
