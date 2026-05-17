'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Home, 
  Trophy, 
  Users, 
  Swords, 
  BarChart3, 
  Settings, 
  Menu, 
  X,
  Target,
  History,
  Shield
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useApp } from '@/components/providers/app-provider'

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/ranking', label: 'Ranking', icon: Trophy },
  { href: '/lobby', label: 'Lobby', icon: Target },
  { href: '/partidas', label: 'Partidas', icon: Swords },
  { href: '/sorteios', label: 'Sorteios', icon: History },
  { href: '/estatisticas', label: 'Estatisticas', icon: BarChart3 },
]

export function Navbar() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { isAdmin } = useApp()
  
  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 glass-dark"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="relative"
              >
                <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center glow-yellow-sm">
                  <Shield className="w-6 h-6 text-primary-foreground" />
                </div>
              </motion.div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold text-foreground">
                  <span className="text-primary">LDA</span> Lobby
                </h1>
                <p className="text-xs text-muted-foreground">Premium</p>
              </div>
            </Link>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link key={item.href} href={item.href}>
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                        isActive
                          ? 'bg-primary text-primary-foreground glow-yellow-sm'
                          : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                      )}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </motion.div>
                  </Link>
                )
              })}
              
              {isAdmin && (
                <Link href="/admin">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                      pathname === '/admin'
                        ? 'bg-destructive text-destructive-foreground'
                        : 'text-destructive hover:bg-destructive/10'
                    )}
                  >
                    <Settings className="w-4 h-4" />
                    Admin
                  </motion.div>
                </Link>
              )}
              
              {!isAdmin && (
                <Link href="/admin/login">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-200"
                  >
                    <Settings className="w-4 h-4" />
                    Admin
                  </motion.div>
                </Link>
              )}
            </nav>
            
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden glass-dark border-t border-border"
          >
            <nav className="px-4 py-4 space-y-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                      )}
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </div>
                  </Link>
                )
              })}
              
              <Link
                href={isAdmin ? '/admin' : '/admin/login'}
                onClick={() => setMobileMenuOpen(false)}
              >
                <div
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200',
                    pathname === '/admin'
                      ? 'bg-destructive text-destructive-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                  )}
                >
                  <Settings className="w-5 h-5" />
                  Admin
                </div>
              </Link>
            </nav>
          </motion.div>
        )}
      </motion.header>
      
      {/* Spacer for fixed header */}
      <div className="h-16" />
    </>
  )
}
