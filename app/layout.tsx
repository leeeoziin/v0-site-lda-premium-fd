import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const geistSans = Geist({ 
  subsets: ["latin"],
  variable: '--font-sans'
})

const geistMono = Geist_Mono({ 
  subsets: ["latin"],
  variable: '--font-mono'
})

export const metadata: Metadata = {
  title: 'LDA Lobby Premium | Rainbow Six Siege',
  description: 'Plataforma oficial de lobbies competitivos 5v5 da LDA para Rainbow Six Siege. Rankings, estatisticas avancadas, matchmaking automatico e muito mais.',
  keywords: ['Rainbow Six Siege', 'R6', 'LDA', 'Lobby', 'Competitivo', 'Esports', 'Ranking', 'Matchmaking'],
  authors: [{ name: 'LDA' }],
  openGraph: {
    title: 'LDA Lobby Premium',
    description: 'Plataforma oficial de lobbies competitivos da LDA para Rainbow Six Siege',
    type: 'website',
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="dark bg-background">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased min-h-screen bg-background text-foreground`}>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
