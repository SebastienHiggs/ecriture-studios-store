import { groq } from 'next-sanity'

// Local preview escape hatch: set SHOW_HIDDEN_EVENTS=true in .env.local to make
// hidden events render on the store so you can preview an unpublished event
// without ever un-hiding it in production. The var is server-only and is never
// set in production, so the public store always filters hidden events out.
const hiddenFilter = process.env.SHOW_HIDDEN_EVENTS === 'true' ? '' : ' && hidden != true'

// An event stays on the store until it has actually finished, not when it starts:
//   - end time set  -> visible until that end time passes
//   - no end time   -> visible until midnight at the end of its day
// All-day events always use the midnight rule (their end time is ignored, per the
// schema). Both bounds come in as params computed at request time — see
// ticketDateParams() — so the comparison is a plain ISO string compare.
const upcomingFilter = `(
      (allDay != true && defined(endDate) && endDate >= $now) ||
      ((allDay == true || !defined(endDate)) && date >= $startOfToday)
    )`

// Params for the ticket queries. startOfToday is midnight UTC, which is never
// later than midnight in a timezone west of UTC — so an event with no end time
// can linger a few hours into the next day but never disappears early.
export function ticketDateParams() {
  const now = new Date()
  return {
    now: now.toISOString(),
    startOfToday: `${now.toISOString().slice(0, 10)}T00:00:00Z`,
  }
}

// Fetch upcoming, non-hidden tickets. Events drop off once they finish (see
// upcomingFilter); events flagged "Hide from store" are excluded too. The Studio
// still shows everything.
export const getTicketsQuery = groq`
  *[_type == "ticket" && ${upcomingFilter}${hiddenFilter}]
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
export const getTicketCountQuery = groq`count(*[_type == "ticket" && ${upcomingFilter}${hiddenFilter}])`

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
    fulfilment,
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

// Look up basket items at checkout, so price and fulfilment come from Sanity
// rather than the browser. Checkout refuses products with no fulfilment set.
export const getCheckoutItemsQuery = groq`
  *[_type in ["product", "ticket"] && _id in $ids] {
    _id,
    _type,
    "title": coalesce(title, eventName),
    price,
    fulfilment,
    "timeslots": timeslots[].label,
    "optionGroups": optionGroups[]{ title, options },
    "imageUrl": coalesce(primaryImage, image).asset->url
  }
`

// Refresh what a saved basket displays
export const getCartItemsQuery = groq`
  *[_type in ["product", "ticket"] && _id in $ids] {
    _id,
    "title": coalesce(title, eventName),
    price,
    fulfilment
  }
`
