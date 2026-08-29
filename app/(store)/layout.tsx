import { CartProvider } from '@/components/CartProvider'
import { Header } from '@/components/Header'
import { ShoppingCart } from '@/components/ShoppingCart'
import { client } from '@/sanity/lib/client'
import { getTicketCountQuery, ticketDateParams } from '@/sanity/lib/queries'

export const revalidate = 60

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const ticketCount = await client.fetch(getTicketCountQuery, ticketDateParams())
  const hasTickets = ticketCount > 0

  return (
    <CartProvider>
      <div className="site-bg" />
      <Header hasTickets={hasTickets} />
      <main className="flex-1 mt-16">
        {children}
      </main>
      <ShoppingCart />
    </CartProvider>
  )
}
