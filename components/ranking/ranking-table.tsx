'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '@/components/providers/app-provider'
import { GlowCard } from '@/components/ui/glow-card'
import { RankBadge } from '@/components/ui/rank-badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { 
  getPlayerRank, 
  getRankDisplayName, 
  calculateKD, 
  calculateWinRate,
  getEloProgress,
  getEloToNextRank
} from '@/lib/utils/ranking'
import { 
  Search, 
  Trophy, 
  Target, 
  Skull, 
  Award,
  TrendingUp,
  TrendingDown,
  Filter,
  ChevronUp,
  ChevronDown,
  Medal,
  Flame
} from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

type SortField = 'elo' | 'kills' | 'deaths' | 'assists' | 'kd' | 'winrate' | 'matches' | 'mvp' | 'points'
type SortDirection = 'asc' | 'desc'

export function RankingTable() {
  const { players, rankTiers, seasons, activeSeason } = useApp()
  const [search, setSearch] = useState('')
  const [sortField, setSortField] = useState<SortField>('elo')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const [selectedSeason, setSelectedSeason] = useState<string>('all')
  const [page, setPage] = useState(1)
  const perPage = 20
  
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'desc' ? 'asc' : 'desc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }
  
  const filteredAndSortedPlayers = useMemo(() => {
    let result = [...players]
    
    // Filter by search
    if (search) {
      result = result.filter(p => 
        p.name.toLowerCase().includes(search.toLowerCase())
      )
    }
    
    // Filter by season
    if (selectedSeason !== 'all') {
      result = result.filter(p => p.season_id === selectedSeason)
    }
    
    // Sort
    result.sort((a, b) => {
      let aValue: number = 0
      let bValue: number = 0
      
      switch (sortField) {
        case 'elo':
          aValue = a.elo
          bValue = b.elo
          break
        case 'kills':
          aValue = a.kills
          bValue = b.kills
          break
        case 'deaths':
          aValue = a.deaths
          bValue = b.deaths
          break
        case 'assists':
          aValue = a.assists
          bValue = b.assists
          break
        case 'kd':
          aValue = calculateKD(a.kills, a.deaths)
          bValue = calculateKD(b.kills, b.deaths)
          break
        case 'winrate':
          aValue = calculateWinRate(a.wins, a.wins_ot, a.matches_played)
          bValue = calculateWinRate(b.wins, b.wins_ot, b.matches_played)
          break
        case 'matches':
          aValue = a.matches_played
          bValue = b.matches_played
          break
        case 'mvp':
          aValue = a.mvp_count
          bValue = b.mvp_count
          break
        case 'points':
          aValue = a.points
          bValue = b.points
          break
      }
      
      return sortDirection === 'desc' ? bValue - aValue : aValue - bValue
    })
    
    return result
  }, [players, search, selectedSeason, sortField, sortDirection])
  
  const paginatedPlayers = useMemo(() => {
    const start = (page - 1) * perPage
    return filteredAndSortedPlayers.slice(start, start + perPage)
  }, [filteredAndSortedPlayers, page])
  
  const totalPages = Math.ceil(filteredAndSortedPlayers.length / perPage)
  
  const getPositionStyle = (index: number) => {
    if (index === 0) return 'bg-yellow-500/20 border-yellow-500/50 text-yellow-500'
    if (index === 1) return 'bg-gray-400/20 border-gray-400/50 text-gray-400'
    if (index === 2) return 'bg-orange-600/20 border-orange-600/50 text-orange-600'
    return 'bg-secondary border-border text-muted-foreground'
  }
  
  const SortHeader = ({ field, children }: { field: SortField, children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(field)}
      className={cn(
        'flex items-center gap-1 text-xs font-medium uppercase tracking-wide hover:text-primary transition-colors',
        sortField === field ? 'text-primary' : 'text-muted-foreground'
      )}
    >
      {children}
      {sortField === field && (
        sortDirection === 'desc' ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />
      )}
    </button>
  )
  
  return (
    <div className="space-y-6">
      {/* Filters */}
      <GlowCard>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar jogador..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-secondary border-border"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground"
            >
              <option value="all">Todas as temporadas</option>
              {seasons.map(season => (
                <option key={season.id} value={season.id}>
                  {season.name} {season.is_active && '(Atual)'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </GlowCard>
      
      {/* Top 3 Highlight */}
      {page === 1 && search === '' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredAndSortedPlayers.slice(0, 3).map((player, index) => {
            const rank = getPlayerRank(player.elo, rankTiers)
            const kd = calculateKD(player.kills, player.deaths)
            const winRate = calculateWinRate(player.wins, player.wins_ot, player.matches_played)
            
            const medals = [
              { icon: Medal, color: 'text-yellow-500', label: '1o Lugar', glow: 'glow-yellow' },
              { icon: Medal, color: 'text-gray-400', label: '2o Lugar', glow: '' },
              { icon: Medal, color: 'text-orange-600', label: '3o Lugar', glow: '' }
            ]
            
            return (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={`/jogador/${player.id}`}>
                  <GlowCard 
                    className={cn(
                      index === 0 && 'border-2 border-yellow-500/50',
                      index === 1 && 'border-2 border-gray-400/50',
                      index === 2 && 'border-2 border-orange-600/50'
                    )}
                    glowColor={index === 0 ? 'rgba(234, 179, 8, 0.3)' : undefined}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        'w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold',
                        getPositionStyle(index)
                      )}>
                        {index + 1}
                      </div>
                      
                      {rank && (
                        <RankBadge
                          rank={rank.name}
                          tier={rank.tier}
                          color={rank.color}
                          size="lg"
                        />
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-foreground truncate">{player.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {rank ? getRankDisplayName(rank) : 'Sem Rank'}
                        </p>
                        <p className="text-lg font-bold text-primary">{player.elo} ELO</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-border">
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">K/D</p>
                        <p className="font-bold text-foreground">{kd}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">Win Rate</p>
                        <p className="font-bold text-foreground">{winRate}%</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">MVPs</p>
                        <p className="font-bold text-foreground">{player.mvp_count}</p>
                      </div>
                    </div>
                    
                    {/* Streak indicator */}
                    {player.current_streak > 0 && (
                      <div className="mt-4 flex items-center gap-2 text-green-500">
                        <Flame className="w-4 h-4" />
                        <span className="text-sm font-medium">{player.current_streak} vitorias seguidas</span>
                      </div>
                    )}
                  </GlowCard>
                </Link>
              </motion.div>
            )
          })}
        </div>
      )}
      
      {/* Full Ranking Table */}
      <GlowCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">#</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">Jogador</th>
                <th className="px-4 py-3 text-left"><SortHeader field="elo">ELO</SortHeader></th>
                <th className="px-4 py-3 text-left"><SortHeader field="points">Pts</SortHeader></th>
                <th className="px-4 py-3 text-left"><SortHeader field="kills">Kills</SortHeader></th>
                <th className="px-4 py-3 text-left"><SortHeader field="deaths">Mortes</SortHeader></th>
                <th className="px-4 py-3 text-left"><SortHeader field="assists">Assist</SortHeader></th>
                <th className="px-4 py-3 text-left"><SortHeader field="kd">K/D</SortHeader></th>
                <th className="px-4 py-3 text-left"><SortHeader field="matches">Partidas</SortHeader></th>
                <th className="px-4 py-3 text-left"><SortHeader field="winrate">Win%</SortHeader></th>
                <th className="px-4 py-3 text-left"><SortHeader field="mvp">MVP</SortHeader></th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">Streak</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPlayers.map((player, index) => {
                const globalIndex = (page - 1) * perPage + index
                const rank = getPlayerRank(player.elo, rankTiers)
                const kd = calculateKD(player.kills, player.deaths)
                const winRate = calculateWinRate(player.wins, player.wins_ot, player.matches_played)
                const eloProgress = getEloProgress(player.elo, rankTiers)
                const eloToNext = getEloToNextRank(player.elo, rankTiers)
                
                return (
                  <motion.tr
                    key={player.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className="border-b border-border/50 hover:bg-secondary/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border',
                        getPositionStyle(globalIndex)
                      )}>
                        {globalIndex + 1}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/jogador/${player.id}`} className="flex items-center gap-3 group">
                        {rank && (
                          <RankBadge
                            rank={rank.name}
                            tier={rank.tier}
                            color={rank.color}
                            size="sm"
                            showAnimation={false}
                          />
                        )}
                        <div>
                          <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                            {player.name}
                          </p>
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-muted-foreground">
                              {rank ? getRankDisplayName(rank) : 'Sem Rank'}
                            </p>
                            {eloToNext > 0 && (
                              <p className="text-xs text-primary">
                                -{eloToNext} para subir
                              </p>
                            )}
                          </div>
                          {/* Progress bar */}
                          <div className="w-24 h-1 bg-secondary rounded-full mt-1 overflow-hidden">
                            <div 
                              className="h-full bg-primary transition-all"
                              style={{ width: `${eloProgress}%` }}
                            />
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-primary">{player.elo}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">{player.points}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-green-500">{player.kills}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-red-500">{player.deaths}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-blue-500">{player.assists}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        'font-medium',
                        kd >= 1.5 ? 'text-green-500' : kd >= 1 ? 'text-foreground' : 'text-red-500'
                      )}>
                        {kd}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-foreground">{player.matches_played}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        'font-medium',
                        winRate >= 60 ? 'text-green-500' : winRate >= 50 ? 'text-foreground' : 'text-red-500'
                      )}>
                        {winRate}%
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Award className="w-4 h-4 text-yellow-500" />
                        <span className="font-medium text-foreground">{player.mvp_count}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {player.current_streak > 0 ? (
                        <div className="flex items-center gap-1 text-green-500">
                          <TrendingUp className="w-4 h-4" />
                          <span>{player.current_streak}</span>
                        </div>
                      ) : player.current_streak < 0 ? (
                        <div className="flex items-center gap-1 text-red-500">
                          <TrendingDown className="w-4 h-4" />
                          <span>{Math.abs(player.current_streak)}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-4 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Mostrando {(page - 1) * perPage + 1} - {Math.min(page * perPage, filteredAndSortedPlayers.length)} de {filteredAndSortedPlayers.length}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Proximo
              </Button>
            </div>
          </div>
        )}
      </GlowCard>
    </div>
  )
}
