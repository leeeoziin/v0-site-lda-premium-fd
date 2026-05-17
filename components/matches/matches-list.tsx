'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useApp } from '@/components/providers/app-provider'
import { GlowCard } from '@/components/ui/glow-card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { 
  Search, 
  Calendar,
  Trophy,
  Users,
  Map,
  Clock,
  Image as ImageIcon,
  ExternalLink
} from 'lucide-react'
import { cn } from '@/lib/utils'

export function MatchesList() {
  const { matches, maps } = useApp()
  const [search, setSearch] = useState('')
  const [filterMap, setFilterMap] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  
  const filteredMatches = matches.filter(match => {
    const matchesSearch = 
      match.team_a_name.toLowerCase().includes(search.toLowerCase()) ||
      match.team_b_name.toLowerCase().includes(search.toLowerCase()) ||
      match.mvp_name?.toLowerCase().includes(search.toLowerCase()) ||
      match.match_players?.some(p => p.player_name.toLowerCase().includes(search.toLowerCase()))
    
    const matchesMap = filterMap === 'all' || match.map_id === filterMap
    const matchesStatus = filterStatus === 'all' || match.status === filterStatus
    
    return matchesSearch && matchesMap && matchesStatus
  })
  
  return (
    <div className="space-y-6">
      {/* Filters */}
      <GlowCard>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar partida, jogador ou MVP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-secondary border-border"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={filterMap}
              onChange={(e) => setFilterMap(e.target.value)}
              className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground"
            >
              <option value="all">Todos os mapas</option>
              {maps.filter(m => m.is_active).map(map => (
                <option key={map.id} value={map.id}>{map.name}</option>
              ))}
            </select>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground"
            >
              <option value="all">Todos os status</option>
              <option value="completed">Finalizadas</option>
              <option value="in_progress">Em Andamento</option>
              <option value="pending">Pendentes</option>
            </select>
          </div>
        </div>
      </GlowCard>
      
      {/* Matches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredMatches.map((match, index) => {
          const teamAPlayers = match.match_players?.filter(p => p.team === 'A') || []
          const teamBPlayers = match.match_players?.filter(p => p.team === 'B') || []
          
          return (
            <motion.div
              key={match.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link href={`/partida/${match.id}`}>
                <GlowCard hoverGlow className="h-full">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        'px-2 py-1 rounded text-xs font-medium',
                        match.status === 'completed' && 'bg-green-500/20 text-green-500',
                        match.status === 'in_progress' && 'bg-yellow-500/20 text-yellow-500',
                        match.status === 'pending' && 'bg-gray-500/20 text-gray-500'
                      )}>
                        {match.status === 'completed' && 'Finalizada'}
                        {match.status === 'in_progress' && 'Em Andamento'}
                        {match.status === 'pending' && 'Pendente'}
                      </span>
                      {match.is_overtime && (
                        <span className="px-2 py-1 rounded text-xs font-medium bg-yellow-500/20 text-yellow-500">
                          OT
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {new Date(match.match_date).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                  
                  {/* Score */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1">
                      <p className={cn(
                        'font-bold text-lg',
                        match.winner === 'A' ? 'text-primary' : 'text-foreground'
                      )}>
                        {match.team_a_name}
                      </p>
                      <p className="text-xs text-muted-foreground">{match.team_a_side}</p>
                    </div>
                    
                    <div className="flex items-center gap-4 px-4">
                      <span className={cn(
                        'text-3xl font-bold',
                        match.winner === 'A' ? 'text-primary' : 'text-foreground'
                      )}>
                        {match.team_a_score}
                      </span>
                      <span className="text-muted-foreground">x</span>
                      <span className={cn(
                        'text-3xl font-bold',
                        match.winner === 'B' ? 'text-primary' : 'text-foreground'
                      )}>
                        {match.team_b_score}
                      </span>
                    </div>
                    
                    <div className="flex-1 text-right">
                      <p className={cn(
                        'font-bold text-lg',
                        match.winner === 'B' ? 'text-primary' : 'text-foreground'
                      )}>
                        {match.team_b_name}
                      </p>
                      <p className="text-xs text-muted-foreground">{match.team_b_side}</p>
                    </div>
                  </div>
                  
                  {/* Players */}
                  <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
                    <div className="space-y-1">
                      {teamAPlayers.slice(0, 3).map(player => (
                        <div key={player.id} className="flex items-center justify-between">
                          <span className="text-muted-foreground truncate">{player.player_name}</span>
                          <span className="text-foreground">{player.kills}/{player.deaths}/{player.assists}</span>
                        </div>
                      ))}
                      {teamAPlayers.length > 3 && (
                        <span className="text-muted-foreground">+{teamAPlayers.length - 3} mais</span>
                      )}
                    </div>
                    <div className="space-y-1">
                      {teamBPlayers.slice(0, 3).map(player => (
                        <div key={player.id} className="flex items-center justify-between">
                          <span className="text-muted-foreground truncate">{player.player_name}</span>
                          <span className="text-foreground">{player.kills}/{player.deaths}/{player.assists}</span>
                        </div>
                      ))}
                      {teamBPlayers.length > 3 && (
                        <span className="text-muted-foreground">+{teamBPlayers.length - 3} mais</span>
                      )}
                    </div>
                  </div>
                  
                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-border text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Map className="w-3 h-3" />
                      {match.map_name || 'Mapa nao definido'}
                    </div>
                    {match.mvp_name && (
                      <div className="flex items-center gap-2 text-primary">
                        <Trophy className="w-3 h-3" />
                        MVP: {match.mvp_name}
                      </div>
                    )}
                    {match.screenshot_url && (
                      <ImageIcon className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                </GlowCard>
              </Link>
            </motion.div>
          )
        })}
      </div>
      
      {filteredMatches.length === 0 && (
        <GlowCard>
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nenhuma partida encontrada</p>
          </div>
        </GlowCard>
      )}
    </div>
  )
}
