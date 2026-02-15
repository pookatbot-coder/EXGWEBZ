import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Egoistix United - Esports Team',
  description: 'Egoistix United Esports Team Portal',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
