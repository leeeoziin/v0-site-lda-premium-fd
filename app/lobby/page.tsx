'use client'

import { AppProvider } from '@/components/providers/app-provider'
import { Navbar } from '@/components/layout/navbar'
import { LobbySection } from '@/components/lobby/lobby-section'
import { ParticleBackground } from '@/components/ui/particle-background'

export default function LobbyPage() {
  return (
    <AppProvider>
      <Navbar />
      <main className="relative min-h-screen">
        <ParticleBackground />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
              <span className="text-primary">Lobby</span> Competitivo
            </h1>
            <p className="text-muted-foreground mt-2">
              Entre no lobby para participar das partidas 5v5 ranqueadas
            </p>
          </div>
          
          <LobbySection />
        </div>
      </main>
    </AppProvider>
  )
}
