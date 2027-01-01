// How a product reaches the customer. Set per product in Sanity; tickets have none.
export type Fulfilment = 'shipping' | 'pickup'

// Flat rate per order, in cents, however many shipped items are in it.
export const SHIPPING_RATE = 1500

export const PICKUP_LOCATION = 'Burwood'

// One pick-up only product makes the whole order pick-up, with no shipping
// charge. Returns null when there is nothing to post or collect (tickets only).
export function orderFulfilment(
  items: { fulfilment?: Fulfilment | null }[]
): Fulfilment | null {
  if (items.some((item) => item.fulfilment === 'pickup')) return 'pickup'
  if (items.some((item) => item.fulfilment === 'shipping')) return 'shipping'
  return null
}

export const SHIPPING_TEXT = `$${SHIPPING_RATE / 100} flat-rate shipping per order, within Australia only.`
export const PICKUP_TEXT = `Pick-up only, from ${PICKUP_LOCATION}.`
export const PICKUP_ORDER_TEXT = `Your whole order will be ready for pick-up from ${PICKUP_LOCATION}, with no shipping charge.`
