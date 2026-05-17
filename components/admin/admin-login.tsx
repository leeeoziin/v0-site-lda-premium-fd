'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useApp } from '@/components/providers/app-provider'
import { GlowCard } from '@/components/ui/glow-card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Shield, Lock, Eye, EyeOff } from 'lucide-react'

export function AdminLogin() {
  const { settings, setIsAdmin } = useApp()
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    
    // Simulate a small delay for UX
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const adminPassword = settings.admin_password || 'LOBBYLDA00'
    
    if (password === adminPassword) {
      setIsAdmin(true)
      router.push('/admin')
    } else {
      setError('Senha incorreta')
    }
    
    setIsLoading(false)
  }
  
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <GlowCard className="text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
              <Shield className="w-8 h-8 text-primary" />
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-foreground mb-2">Acesso Admin</h1>
          <p className="text-muted-foreground mb-6">
            Digite a senha para acessar o painel administrativo
          </p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 bg-secondary border-border"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            
            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}
            
            <Button
              type="submit"
              disabled={isLoading || !password}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isLoading ? 'Verificando...' : 'Entrar'}
            </Button>
          </form>
        </GlowCard>
      </motion.div>
    </div>
  )
}
