'use client'

import { AppProvider } from '@/components/providers/app-provider'
import { Navbar } from '@/components/layout/navbar'
import { HomePage } from '@/components/home/home-page'

export default function Page() {
  return (
    <AppProvider>
      <Navbar />
      <main>
        <HomePage />
      </main>
    </AppProvider>
  )
}
