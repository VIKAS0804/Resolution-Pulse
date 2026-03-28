import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pulse — Your AI Life Coach',
  description: 'Pulse reads your biology, knows your goals, and coaches you through every hour of your day.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-pulse-bg text-pulse-text min-h-screen">
        {children}
      </body>
    </html>
  )
}
