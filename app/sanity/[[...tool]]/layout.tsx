export const metadata = {
  title: 'Sanity Studio',
  description: 'Manage contents of the storefront',
}

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div style={{ margin: 0, height: '100vh', width: '100vw', zIndex: 9999, position: 'relative' }}>
      {children}
    </div>
  )
}
