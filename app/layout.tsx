import type { Metadata } from 'next'
import { Libre_Baskerville, EB_Garamond } from 'next/font/google'
import './globals.css'

const libreBaskerville = Libre_Baskerville({
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-libre-baskerville',
  subsets: ['latin'],
})

const ebGaramond = EB_Garamond({
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-eb-garamond',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Ecriture Studios',
  description: 'Garments in celebration of relationship as sanctuary.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${libreBaskerville.variable} ${ebGaramond.variable} antialiased min-h-screen flex flex-col`}>
        {children}
      </body>
    </html>
  )
}
