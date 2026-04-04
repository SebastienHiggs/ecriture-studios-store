import { CartProvider } from '@/components/CartProvider'
import { Header } from '@/components/Header'
import { ShoppingCart } from '@/components/ShoppingCart'

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <CartProvider>
      <div className="site-bg" />
      <Header />
      <main className="flex-1 mt-16">
        {children}
      </main>
      <ShoppingCart />
    </CartProvider>
  )
}
