import type { Metadata } from 'next'
import { Cinzel, Inter } from 'next/font/google'
import BottomNav from '@/components/BottomNav'
import './globals.css'

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-cinzel',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Solo Leveling — Quest Manager',
  description: 'A Solo Leveling-themed task management app',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${cinzel.variable} ${inter.variable}`}>
      <body className="font-inter antialiased pb-20">
        <main className="min-h-screen">{children}</main>
        <BottomNav />
      </body>
    </html>
  )
}
