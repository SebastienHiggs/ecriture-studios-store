import { groq } from 'next-sanity'
import { startOfSydneyDay } from '@/lib/events'

// Local preview escape hatch: set SHOW_HIDDEN_EVENTS=true in .env.local to make
// hidden events render on the store so you can preview an unpublished event
// without ever un-hiding it in production. The var is server-only and is never
// set in production, so the public store always filters hidden events out.
const hiddenFilter = process.env.SHOW_HIDDEN_EVENTS === 'true' ? '' : ' && hidden != true'

// An event stays on the store until it has actually finished, not when it starts:
//   - end time set  -> visible until that end time passes
//   - no end time   -> visible until midnight (Sydney) at the end of its day
//   - all day       -> visible until midnight (Sydney) at the end of its last day
// Both bounds come in as params computed at request time (see ticketDateParams).
const upcomingFilter = `(
      (allDay != true && defined(endDate) && dateTime(endDate) >= dateTime($now)) ||
      (allDay != true && !defined(endDate) && dateTime(date) >= dateTime($startOfToday)) ||
      (allDay == true && dateTime(coalesce(endDate, date)) >= dateTime($startOfToday))
    )`

export function ticketDateParams() {
  const now = new Date()
  return {
    now: now.toISOString(),
    startOfToday: startOfSydneyDay(now).toISOString(),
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
    venue,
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
// rather than the browser. Checkout refuses products with no fulfilment set, and
// events the store no longer lists (`onSale`). Needs ticketDateParams().
export const getCheckoutItemsQuery = groq`
  *[_type in ["product", "ticket"] && _id in $ids] {
    _id,
    _type,
    "title": coalesce(title, eventName),
    price,
    fulfilment,
    "onSale": _type == "product" || (${upcomingFilter}${hiddenFilter}),
    date,
    endDate,
    allDay,
    venue,
    sheetTab,
    "timeslots": timeslots[]{ _key, label, capacity, booked },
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
    fulfilment,
    date,
    endDate,
    allDay,
    venue
  }
`

// The state of the events in a paid order, for counting places and spotting
// orders that need the owner's attention. Needs ticketDateParams().
export const getOrderedEventsQuery = groq`
  *[_type == "ticket" && _id in $ids] {
    _id,
    "onSale": ${upcomingFilter} && hidden != true,
    timeslots[]{ _key, label, capacity, booked }
  }
`
