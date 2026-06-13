import { groq } from 'next-sanity'

// Local preview escape hatch: set SHOW_HIDDEN_EVENTS=true in .env.local to make
// hidden events render on the store so you can preview an unpublished event
// without ever un-hiding it in production. The var is server-only and is never
// set in production, so the public store always filters hidden events out.
const hiddenFilter = process.env.SHOW_HIDDEN_EVENTS === 'true' ? '' : ' && hidden != true'

// Fetch upcoming, non-hidden tickets (date >= now). Past events are intentionally
// excluded from the public listings, and events flagged "Hide from store" are too;
// the Studio still shows everything.
export const getTicketsQuery = groq`
  *[_type == "ticket" && date >= now()${hiddenFilter}]
    | order(coalesce(displayOrder, 9999) asc, date asc) {
    _id,
    eventName,
    "slug": slug.current,
    date,
    endDate,
    allDay,
    price,
    "timeslots": timeslots[]{ _key, label, capacity, booked },
    "optionGroups": optionGroups[]{ _key, title, required, options },
    description,
    "imageUrl": image.asset->url
  }
`

// Count upcoming, non-hidden tickets — used to conditionally show the Events nav links
export const getTicketCountQuery = groq`count(*[_type == "ticket" && date >= now()${hiddenFilter}])`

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
