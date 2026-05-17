'use client'

import { AppProvider } from '@/components/providers/app-provider'
import { Navbar } from '@/components/layout/navbar'
import { StatisticsPage } from '@/components/statistics/statistics-page'
import { ParticleBackground } from '@/components/ui/particle-background'

export default function EstatisticasPage() {
  return (
    <AppProvider>
      <Navbar />
      <main className="relative min-h-screen">
        <ParticleBackground />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
              <span className="text-primary">Estatisticas</span> Avancadas
            </h1>
            <p className="text-muted-foreground mt-2">
              Analise completa de desempenho e metricas da temporada
            </p>
          </div>
          
          <StatisticsPage />
        </div>
      </main>
    </AppProvider>
  )
}
