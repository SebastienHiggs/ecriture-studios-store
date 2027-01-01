import { NextResponse } from 'next/server'
import { client } from '@/sanity/lib/client'
import { getCartItemsQuery } from '@/sanity/lib/queries'

// Current title, price and fulfilment for basket items, so a saved basket shows
// the same terms that checkout will apply.
export async function GET(req: Request) {
  const ids = new URL(req.url).searchParams.getAll('id')
  try {
    return NextResponse.json(
      await client.fetch(getCartItemsQuery, { ids }, { cache: 'no-store' })
    )
  } catch (error) {
    console.error('Basket refresh error:', error)
    return NextResponse.json({ error: 'Could not refresh basket' }, { status: 500 })
  }
}
