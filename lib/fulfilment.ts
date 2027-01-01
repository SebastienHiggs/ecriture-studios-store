// How a product reaches the customer. Set per product in Sanity; tickets have none.
export type Fulfilment = 'shipping' | 'pickup'

// Flat rate per order, in cents, however many shipped items are in it.
export const SHIPPING_RATE = 1500

// Stripe requires dropdown values to be alphanumeric.
export const PICKUP_LOCATIONS = [
  { label: 'Burwood', value: 'burwood' },
  { label: 'Martin Place', value: 'martinplace' },
]

export const SHIPPING_TEXT = `$${SHIPPING_RATE / 100} flat-rate shipping per order, within Australia only.`
export const PICKUP_TEXT = `Pick-up only, from ${PICKUP_LOCATIONS.map((l) => l.label).join(' or ')}.`
