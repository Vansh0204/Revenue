import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: 'Revive — AI Revenue Recovery',
  description:
    'Detect, diagnose, and recover lost revenue from failed payments using AI. Built for Razorpay AI Builder Internship 2026.',
  keywords: ['revenue recovery', 'AI', 'payments', 'Razorpay', 'fintech'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">{children}</body>
    </html>
  )
}
