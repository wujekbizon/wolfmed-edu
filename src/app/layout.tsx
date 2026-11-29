import '@/styles/globals.css'
import '@excalidraw/excalidraw/index.css'

import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import Navbar from './_components/Navbar'
import Providers from './providers'
import ToastProvider from './_components/ToastProvider'
import ClerkProviderWrapper from './_components/ClerkProviderWrapper'
import { CookieConsentBanner } from './_components/cookies'
import GoogleAnalyticsHead from './_components/GoogleAnalyticsHead'
import GoogleAnalyticsNoscript from './_components/GoogleAnalyticsNoscript'
import GoogleAnalytics from './_components/GoogleAnalytics'
import { SITE_DESCRIPTION, SITE_OPEN_GRAPH, SITE_ORIGIN } from '@/constants/siteMetadata'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['200', '400', '600', '800']
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: 'Wolfmed Edukacja - Innowacyjna platforma edukacyjna',
  description: SITE_DESCRIPTION,
  keywords:
    'edukacja, opiekun, testy, kursy, egzamin, szkolenie-zawodowe, medyczna',
  authors: { name: 'WESA', url: 'https://wesa.vercel.app/' },
  creator: 'WESA',
  category: 'education',
  robots: {
    index: true,
    follow: true,
    nocache: true,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  },
  openGraph: SITE_OPEN_GRAPH,
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='pl' data-scroll-behavior='smooth'>
      <head>
        <GoogleAnalyticsHead />
      </head>
      <body className={`${poppins.className} bg-[#fcf2f1] scrollbar-webkit`}>
        <ClerkProviderWrapper>
          <GoogleAnalyticsNoscript />
          <GoogleAnalytics />
          <main>
            <Providers>
              <Navbar />
              <ToastProvider>{children}</ToastProvider>
            </Providers>
          </main>
          <CookieConsentBanner />
        </ClerkProviderWrapper>
      </body>
    </html>
  )
}
