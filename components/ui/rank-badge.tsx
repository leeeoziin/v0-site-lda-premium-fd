'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface RankBadgeProps {
  rank: string
  tier?: number
  color: string
  size?: 'sm' | 'md' | 'lg'
  showAnimation?: boolean
  className?: string
}

const rankAnimations: Record<string, string> = {
  'Cobre': 'from-amber-900/30 to-amber-700/30',
  'Bronze': 'from-orange-900/30 to-orange-600/30',
  'Prata': 'from-gray-400/30 to-gray-200/30',
  'Ouro': 'from-yellow-600/30 to-yellow-400/30',
  'Platina': 'from-gray-300/30 to-white/30',
  'Esmeralda': 'from-emerald-700/30 to-emerald-400/30',
  'Diamante': 'from-cyan-500/30 to-cyan-200/30',
  'Champions': 'from-purple-700/30 to-purple-400/30',
}

const getRankIcon = (rank: string) => {
  switch (rank) {
    case 'Cobre':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
        </svg>
      )
    case 'Bronze':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
        </svg>
      )
    case 'Prata':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
        </svg>
      )
    case 'Ouro':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5M19 19C19 19.6 18.6 20 18 20H6C5.4 20 5 19.6 5 19V18H19V19Z" />
        </svg>
      )
    case 'Platina':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5M19 19C19 19.6 18.6 20 18 20H6C5.4 20 5 19.6 5 19V18H19V19Z" />
        </svg>
      )
    case 'Esmeralda':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M12 2L2 7L12 12L22 7L12 2M2 17L12 22L22 17L12 12L2 17Z" />
        </svg>
      )
    case 'Diamante':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M6 2L2 8L12 22L22 8L18 2H6M16.5 4L19 7H16L14.5 4H16.5M11 4H13L14.5 7H9.5L11 4M7.5 4H9.5L8 7H5L7.5 4M5 9H8.5L12 18L5 9M9.5 9H14.5L12 16L9.5 9M15.5 9H19L12 18L15.5 9Z" />
        </svg>
      )
    case 'Champions':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M12 4C14.21 4 16 5.79 16 8C16 10.21 14.21 12 12 12C9.79 12 8 10.21 8 8C8 5.79 9.79 4 12 4M17 16V22H15V19H13V22H11V19H9V22H7V16C7 14.9 7.9 14 9 14H15C16.1 14 17 14.9 17 16M5 2V5H3.5C2.67 5 2 5.67 2 6.5V8C2 9.88 3.36 11.45 5.15 11.9C5.57 10.59 6.4 9.46 7.5 8.68C7.18 8.11 7 7.58 7 7H5V2M19 2V7H17C17 7.58 16.82 8.11 16.5 8.68C17.6 9.46 18.43 10.59 18.85 11.9C20.64 11.45 22 9.88 22 8V6.5C22 5.67 21.33 5 20.5 5H19V2Z" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
        </svg>
      )
  }
}

export function RankBadge({ rank, tier, color, size = 'md', showAnimation = true, className }: RankBadgeProps) {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-base'
  }
  
  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  }
  
  return (
    <motion.div
      initial={showAnimation ? { scale: 0, rotate: -180 } : {}}
      animate={showAnimation ? { scale: 1, rotate: 0 } : {}}
      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      className={cn(
        'relative flex flex-col items-center justify-center rounded-lg',
        sizeClasses[size],
        className
      )}
    >
      {/* Glow background */}
      <div
        className={cn(
          'absolute inset-0 rounded-lg bg-gradient-to-br blur-md opacity-50',
          rankAnimations[rank] || 'from-gray-500/30 to-gray-300/30'
        )}
      />
      
      {/* Badge content */}
      <div
        className="relative flex flex-col items-center justify-center rounded-lg p-1"
        style={{ color }}
      >
        <div className={iconSizes[size]}>
          {getRankIcon(rank)}
        </div>
        {tier && rank !== 'Champions' && (
          <span className="text-xs font-bold" style={{ color }}>
            {tier}
          </span>
        )}
      </div>
      
      {/* Animated ring for Champions */}
      {rank === 'Champions' && showAnimation && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-lg border-2 border-dashed"
          style={{ borderColor: color }}
        />
      )}
    </motion.div>
  )
}
