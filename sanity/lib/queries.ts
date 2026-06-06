import { groq } from 'next-sanity'

// Fetch upcoming tickets (date >= now). Past events are intentionally excluded
// from the public listings; the Studio still shows everything.
export const getTicketsQuery = groq`
  *[_type == "ticket" && date >= now()]
    | order(coalesce(displayOrder, 9999) asc, date asc) {
    _id,
    eventName,
    "slug": slug.current,
    date,
    endDate,
    allDay,
    price,
    "timeslots": timeslots[]{ _key, label, capacity, booked },
    sweetSnacks,
    savourySnacks,
    drinks,
    description,
    "imageUrl": image.asset->url
  }
`

// Count upcoming tickets — used to conditionally show the Events nav links
export const getTicketCountQuery = groq`count(*[_type == "ticket" && date >= now()])`

// Fetch all accessory products
export const getAccessoriesQuery = groq`
  *[_type == "product" && category->slug.current == "accessories"]
    | order(coalesce(displayOrder, 9999) asc, _createdAt desc) {
    _id,
    title,
    "slug": slug.current,
    price,
    description,
    "imageUrl": primaryImage.asset->url,
    "secondaryImageUrl": secondaryImage.asset->url
  }
`

// Fetch all products
export const getAllProductsQuery = groq`
  *[_type == "product"]
    | order(coalesce(displayOrder, 9999) asc, _createdAt desc) {
    _id,
    title,
    "slug": slug.current,
    price,
    description,
    "imageUrl": primaryImage.asset->url,
    "secondaryImageUrl": secondaryImage.asset->url
  }
`

// Fetch a single product by slug
export const getProductBySlugQuery = groq`
  *[_type == "product" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    price,
    description,
    shippingReturns,
    careInstructions,
    "imageUrl": primaryImage.asset->url,
    "secondaryImageUrl": secondaryImage.asset->url,
    "gallery": gallery[]{ "url": asset->url, alt },
    category->{
        title
    }
  }
`
