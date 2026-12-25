import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './styles/base.css'
import './styles/stage.css'
import './styles/home.css'
import './styles/pages.css'

// Kept in the repo rather than fetched from Google at build time, so a deploy
// never depends on another service being up.
const archivo = localFont({
  src: './fonts/archivo-latin.woff2',
  variable: '--font-archivo',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
})

export const viewport: Viewport = { themeColor: '#061a22' }

export const metadata: Metadata = {
  metadataBase: new URL('https://spearpointstudio.com'),
  title: 'Spearpoint Studio',
  description: 'Spearpoint Studio designs, builds, and runs experiences on Roblox.',
  openGraph: {
    title: 'Spearpoint Studio',
    description: 'Spearpoint Studio designs, builds, and runs experiences on Roblox.',
    url: 'https://spearpointstudio.com',
    siteName: 'Spearpoint Studio',
    images: ['/brand/og.jpg'],
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
