'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useCallback } from 'react'
import { Player, GameMap } from '@/lib/types'
import { useApp } from '@/components/providers/app-provider'
import { RankBadge } from '@/components/ui/rank-badge'
import { getPlayerRank, getRankDisplayName } from '@/lib/utils/ranking'
import { Shuffle, Users, Map, Swords, Shield, Volume2 } from 'lucide-react'

interface DrawAnimationProps {
  players: Player[]
  onComplete: (result: DrawResult) => void
  isVisible: boolean
}

export interface DrawResult {
  teamA: Player[]
  teamB: Player[]
  teamASide: 'ATK' | 'DEF'
  teamBSide: 'ATK' | 'DEF'
  map: GameMap
}

export function DrawAnimation({ players, onComplete, isVisible }: DrawAnimationProps) {
  const { maps, rankTiers } = useApp()
  const [phase, setPhase] = useState<'idle' | 'shuffling' | 'teams' | 'sides' | 'map' | 'complete'>('idle')
  const [shuffledPlayers, setShuffledPlayers] = useState<Player[]>([])
  const [teamA, setTeamA] = useState<Player[]>([])
  const [teamB, setTeamB] = useState<Player[]>([])
  const [teamASide, setTeamASide] = useState<'ATK' | 'DEF'>('ATK')
  const [teamBSide, setTeamBSide] = useState<'ATK' | 'DEF'>('DEF')
  const [selectedMap, setSelectedMap] = useState<GameMap | null>(null)
  const [shuffleIndex, setShuffleIndex] = useState(0)
  
  const activeMaps = maps.filter(m => m.is_active)
  
  const balanceTeams = useCallback((playersList: Player[]): { a: Player[], b: Player[] } => {
    const sorted = [...playersList].sort((a, b) => b.elo - a.elo)
    const a: Player[] = []
    const b: Player[] = []
    let aElo = 0
    let bElo = 0
    
    for (const player of sorted) {
      if (a.length >= 5) {
        b.push(player)
        bElo += player.elo
      } else if (b.length >= 5) {
        a.push(player)
        aElo += player.elo
      } else if (aElo <= bElo) {
        a.push(player)
        aElo += player.elo
      } else {
        b.push(player)
        bElo += player.elo
      }
    }
    
    return { a, b }
  }, [])
  
  useEffect(() => {
    if (!isVisible || phase !== 'idle' || players.length < 10) return
    
    // Start the animation sequence
    setPhase('shuffling')
    
    // Shuffling phase
    let shuffleCount = 0
    const shuffleInterval = setInterval(() => {
      const shuffled = [...players].sort(() => Math.random() - 0.5)
      setShuffledPlayers(shuffled)
      setShuffleIndex(prev => (prev + 1) % players.length)
      shuffleCount++
      
      if (shuffleCount >= 20) {
        clearInterval(shuffleInterval)
        
        // Balance teams
        const { a, b } = balanceTeams(players)
        
        setTimeout(() => {
          setPhase('teams')
          setTeamA(a)
          setTeamB(b)
          
          setTimeout(() => {
            setPhase('sides')
            const atkFirst = Math.random() > 0.5
            setTeamASide(atkFirst ? 'ATK' : 'DEF')
            setTeamBSide(atkFirst ? 'DEF' : 'ATK')
            
            setTimeout(() => {
              setPhase('map')
              const randomMap = activeMaps[Math.floor(Math.random() * activeMaps.length)]
              setSelectedMap(randomMap)
              
              setTimeout(() => {
                setPhase('complete')
                onComplete({
                  teamA: a,
                  teamB: b,
                  teamASide: atkFirst ? 'ATK' : 'DEF',
                  teamBSide: atkFirst ? 'DEF' : 'ATK',
                  map: randomMap
                })
              }, 2000)
            }, 1500)
          }, 2000)
        }, 500)
      }
    }, 100)
    
    return () => clearInterval(shuffleInterval)
  }, [isVisible, phase, players, activeMaps, balanceTeams, onComplete])
  
  if (!isVisible) return null
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-lg"
      >
        {/* Animated background glow */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-gradient-radial from-primary/20 via-transparent to-transparent"
        />
        
        <div className="relative w-full max-w-6xl mx-auto px-4">
          {/* Title */}
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl sm:text-5xl font-bold text-primary text-glow-yellow">
              SORTEIO
            </h1>
            <p className="text-muted-foreground mt-2">
              {phase === 'shuffling' && 'Sorteando jogadores...'}
              {phase === 'teams' && 'Definindo times...'}
              {phase === 'sides' && 'Definindo lados...'}
              {phase === 'map' && 'Sorteando mapa...'}
              {phase === 'complete' && 'Sorteio completo!'}
            </p>
          </motion.div>
          
          {/* Shuffling Phase */}
          {phase === 'shuffling' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-wrap justify-center gap-4"
            >
              {shuffledPlayers.map((player, index) => (
                <motion.div
                  key={player.id}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{
                    scale: index === shuffleIndex ? 1.1 : 1,
                    rotate: 0,
                    y: index === shuffleIndex ? -10 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className={`glass p-4 rounded-lg border ${
                    index === shuffleIndex ? 'border-primary glow-yellow' : 'border-border'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                      <Users className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{player.name}</p>
                      <p className="text-xs text-muted-foreground">{player.elo} ELO</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
          
          {/* Teams Phase */}
          {(phase === 'teams' || phase === 'sides' || phase === 'map' || phase === 'complete') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Team A */}
              <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="glass rounded-xl p-6 border-2 border-primary/50 glow-yellow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-primary">TIME A</h2>
                  {(phase === 'sides' || phase === 'map' || phase === 'complete') && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                        teamASide === 'ATK' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
                      }`}
                    >
                      {teamASide === 'ATK' ? <Swords className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
                      <span className="font-bold">{teamASide === 'ATK' ? 'ATAQUE' : 'DEFESA'}</span>
                    </motion.div>
                  )}
                </div>
                <div className="space-y-3">
                  {teamA.map((player, index) => {
                    const rank = getPlayerRank(player.elo, rankTiers)
                    return (
                      <motion.div
                        key={player.id}
                        initial={{ x: -50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                        className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50"
                      >
                        {rank && (
                          <RankBadge
                            rank={rank.name}
                            tier={rank.tier}
                            color={rank.color}
                            size="sm"
                            showAnimation={false}
                          />
                        )}
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">{player.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {rank ? getRankDisplayName(rank) : 'Sem Rank'} • {player.elo} ELO
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground">{player.platform}</span>
                      </motion.div>
                    )
                  })}
                </div>
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground">
                    Media ELO: <span className="text-primary font-bold">
                      {Math.round(teamA.reduce((sum, p) => sum + p.elo, 0) / teamA.length)}
                    </span>
                  </p>
                </div>
              </motion.div>
              
              {/* Team B */}
              <motion.div
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="glass rounded-xl p-6 border border-border"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-foreground">TIME B</h2>
                  {(phase === 'sides' || phase === 'map' || phase === 'complete') && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                        teamBSide === 'ATK' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
                      }`}
                    >
                      {teamBSide === 'ATK' ? <Swords className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
                      <span className="font-bold">{teamBSide === 'ATK' ? 'ATAQUE' : 'DEFESA'}</span>
                    </motion.div>
                  )}
                </div>
                <div className="space-y-3">
                  {teamB.map((player, index) => {
                    const rank = getPlayerRank(player.elo, rankTiers)
                    return (
                      <motion.div
                        key={player.id}
                        initial={{ x: 50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                        className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50"
                      >
                        {rank && (
                          <RankBadge
                            rank={rank.name}
                            tier={rank.tier}
                            color={rank.color}
                            size="sm"
                            showAnimation={false}
                          />
                        )}
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">{player.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {rank ? getRankDisplayName(rank) : 'Sem Rank'} • {player.elo} ELO
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground">{player.platform}</span>
                      </motion.div>
                    )
                  })}
                </div>
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground">
                    Media ELO: <span className="text-foreground font-bold">
                      {Math.round(teamB.reduce((sum, p) => sum + p.elo, 0) / teamB.length)}
                    </span>
                  </p>
                </div>
              </motion.div>
            </div>
          )}
          
          {/* Map Phase */}
          {(phase === 'map' || phase === 'complete') && selectedMap && (
            <motion.div
              initial={{ y: 50, opacity: 0, scale: 0.8 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
              className="mt-8 glass rounded-xl p-8 text-center border-2 border-primary glow-yellow"
            >
              <div className="flex items-center justify-center gap-3 mb-4">
                <Map className="w-8 h-8 text-primary" />
                <h3 className="text-xl font-bold text-muted-foreground">MAPA SORTEADO</h3>
              </div>
              <motion.h2
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.7, type: 'spring', stiffness: 200 }}
                className="text-4xl sm:text-5xl font-bold text-primary text-glow-yellow"
              >
                {selectedMap.name}
              </motion.h2>
            </motion.div>
          )}
          
          {/* Sound indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="absolute bottom-4 right-4 flex items-center gap-2 text-muted-foreground"
          >
            <Volume2 className="w-4 h-4" />
            <span className="text-xs">Som ativado</span>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
