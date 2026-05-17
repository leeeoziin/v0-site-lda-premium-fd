'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/components/providers/app-provider'
import { createClient } from '@/lib/supabase/client'
import { GlowCard } from '@/components/ui/glow-card'
import { RankBadge } from '@/components/ui/rank-badge'
import { DrawAnimation, DrawResult } from '@/components/lobby/draw-animation'
import { getPlayerRank, getRankDisplayName } from '@/lib/utils/ranking'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Users, 
  UserPlus, 
  UserMinus, 
  Clock, 
  Link as LinkIcon,
  AlertTriangle,
  Search,
  Monitor,
  Gamepad2,
  Smartphone,
  ExternalLink,
  Play,
  RefreshCw
} from 'lucide-react'
import { cn } from '@/lib/utils'

const platformIcons = {
  PC: Monitor,
  PSN: Gamepad2,
  Xbox: Smartphone
}

export function LobbySection() {
  const { lobby, lobbyPlayers, players, rankTiers, settings, isAdmin, refreshLobby } = useApp()
  const [nickname, setNickname] = useState('')
  const [platform, setPlatform] = useState<'PC' | 'PSN' | 'Xbox'>('PC')
  const [isReserve, setIsReserve] = useState(false)
  const [searchResults, setSearchResults] = useState<typeof players>([])
  const [showSearch, setShowSearch] = useState(false)
  const [isJoining, setIsJoining] = useState(false)
  const [showDrawAnimation, setShowDrawAnimation] = useState(false)
  const [error, setError] = useState('')
  
  const supabase = useMemo(() => {
    if (typeof window === 'undefined') return null
    return createClient()
  }, [])
  
  const regularPlayers = lobbyPlayers.filter(p => !p.is_reserve)
  const reservePlayers = lobbyPlayers.filter(p => p.is_reserve)
  const maxPlayers = lobby?.max_players || 10
  const maxReserves = lobby?.max_reserves || 3
  const isFull = regularPlayers.length >= maxPlayers
  const toleranceMinutes = parseInt(settings.tolerance_minutes || '10')
  
  // Search for existing players
  useEffect(() => {
    if (nickname.length >= 2) {
      const results = players.filter(p => 
        p.name.toLowerCase().includes(nickname.toLowerCase())
      ).slice(0, 5)
      setSearchResults(results)
      setShowSearch(results.length > 0)
    } else {
      setSearchResults([])
      setShowSearch(false)
    }
  }, [nickname, players])
  
  const handleJoinLobby = async (existingPlayerId?: string, existingPlayerName?: string) => {
    if (!lobby || !supabase) return
    
    const nameToUse = existingPlayerName || nickname.trim()
    if (!nameToUse) {
      setError('Digite seu nickname')
      return
    }
    
    // Check if already in lobby
    const alreadyInLobby = lobbyPlayers.find(p => 
      p.player_name.toLowerCase() === nameToUse.toLowerCase()
    )
    if (alreadyInLobby) {
      setError('Voce ja esta no lobby')
      return
    }
    
    // Check capacity
    if (!isReserve && regularPlayers.length >= maxPlayers) {
      setError('Lobby cheio! Entre como reserva.')
      return
    }
    if (isReserve && reservePlayers.length >= maxReserves) {
      setError('Reservas lotadas!')
      return
    }
    
    setIsJoining(true)
    setError('')
    
    try {
      // Check if player exists, if not create
      let playerId = existingPlayerId
      
      if (!playerId) {
        const { data: existingPlayer } = await supabase
          .from('players')
          .select('id')
          .eq('name', nameToUse)
          .single()
        
        if (existingPlayer) {
          playerId = existingPlayer.id
        } else {
          // Create new player
          const { data: newPlayer, error: createError } = await supabase
            .from('players')
            .insert({
              name: nameToUse,
              platform,
              elo: 1000
            })
            .select()
            .single()
          
          if (createError) throw createError
          playerId = newPlayer.id
        }
      }
      
      // Add to lobby
      const { error: joinError } = await supabase
        .from('lobby_players')
        .insert({
          lobby_id: lobby.id,
          player_id: playerId,
          player_name: nameToUse,
          platform,
          is_reserve: isReserve
        })
      
      if (joinError) throw joinError
      
      setNickname('')
      setShowSearch(false)
      await refreshLobby()
      
      // Play sound if lobby is now full
      if (!isReserve && regularPlayers.length + 1 >= maxPlayers) {
        try {
          const audio = new Audio('/sounds/lobby-full.mp3')
          audio.play()
        } catch {
          // Sound not available
        }
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao entrar no lobby')
    } finally {
      setIsJoining(false)
    }
  }
  
  const handleLeaveLobby = async (playerName: string) => {
    if (!lobby || !supabase) return
    
    try {
      // Check if there's a reserve to promote
      const leavingPlayer = lobbyPlayers.find(p => p.player_name === playerName)
      const isLeavingRegular = leavingPlayer && !leavingPlayer.is_reserve
      
      await supabase
        .from('lobby_players')
        .delete()
        .eq('lobby_id', lobby.id)
        .eq('player_name', playerName)
      
      // Promote first reserve if a regular player left
      if (isLeavingRegular && reservePlayers.length > 0) {
        const firstReserve = reservePlayers[0]
        await supabase
          .from('lobby_players')
          .update({ is_reserve: false })
          .eq('id', firstReserve.id)
      }
      
      await refreshLobby()
    } catch (err) {
      console.error('Error leaving lobby:', err)
    }
  }
  
  const handleDrawComplete = async (result: DrawResult) => {
    if (!lobby || !isAdmin || !supabase) return
    
    try {
      // Get active season
      const { data: season } = await supabase
        .from('seasons')
        .select('id')
        .eq('is_active', true)
        .single()
      
      // Create match
      const { data: match, error: matchError } = await supabase
        .from('matches')
        .insert({
          season_id: season?.id,
          lobby_id: lobby.id,
          map_id: result.map.id,
          map_name: result.map.name,
          team_a_name: 'Time A',
          team_b_name: 'Time B',
          team_a_side: result.teamASide,
          team_b_side: result.teamBSide,
          status: 'in_progress'
        })
        .select()
        .single()
      
      if (matchError) throw matchError
      
      // Add match players
      const matchPlayers = [
        ...result.teamA.map(p => ({
          match_id: match.id,
          player_id: p.id,
          player_name: p.name,
          team: 'A'
        })),
        ...result.teamB.map(p => ({
          match_id: match.id,
          player_id: p.id,
          player_name: p.name,
          team: 'B'
        }))
      ]
      
      await supabase.from('match_players').insert(matchPlayers)
      
      // Save draw history
      await supabase.from('draw_history').insert({
        lobby_id: lobby.id,
        match_id: match.id,
        team_a_players: result.teamA.map(p => ({ id: p.id, name: p.name, elo: p.elo })),
        team_b_players: result.teamB.map(p => ({ id: p.id, name: p.name, elo: p.elo })),
        team_a_side: result.teamASide,
        team_b_side: result.teamBSide,
        map_name: result.map.name,
        map_id: result.map.id
      })
      
      // Update lobby status
      await supabase
        .from('lobbies')
        .update({ status: 'in_progress' })
        .eq('id', lobby.id)
      
      setShowDrawAnimation(false)
      await refreshLobby()
    } catch (err) {
      console.error('Error completing draw:', err)
    }
  }
  
  const getPlayerData = (playerName: string) => {
    return players.find(p => p.name === playerName)
  }
  
  return (
    <>
      <DrawAnimation
        players={regularPlayers
          .map(lp => getPlayerData(lp.player_name))
          .filter((p): p is typeof players[0] => p !== undefined)}
        onComplete={handleDrawComplete}
        isVisible={showDrawAnimation}
      />
      
      <div className="space-y-6">
        {/* Lobby Header */}
        <GlowCard>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground">{lobby?.name || 'Lobby Principal'}</h2>
              <p className="text-muted-foreground mt-1">
                Status: <span className={cn(
                  'font-semibold',
                  lobby?.status === 'open' && 'text-green-500',
                  lobby?.status === 'closed' && 'text-red-500',
                  lobby?.status === 'in_progress' && 'text-yellow-500'
                )}>
                  {lobby?.status === 'open' && 'Aberto'}
                  {lobby?.status === 'closed' && 'Fechado'}
                  {lobby?.status === 'in_progress' && 'Em Andamento'}
                </span>
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-2xl font-bold">
                <Users className="w-6 h-6 text-primary" />
                <span className={cn(
                  isFull ? 'text-green-500' : 'text-foreground'
                )}>
                  {regularPlayers.length}/{maxPlayers}
                </span>
              </div>
              
              {isFull && isAdmin && (
                <Button
                  onClick={() => setShowDrawAnimation(true)}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 glow-yellow-sm"
                >
                  <Play className="w-4 h-4 mr-2" />
                  SORTEAR
                </Button>
              )}
            </div>
          </div>
          
          {/* Scheduled time */}
          {lobby?.scheduled_time && (
            <div className="mt-4 flex items-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>
                Agendado para: {new Date(lobby.scheduled_time).toLocaleString('pt-BR')}
              </span>
            </div>
          )}
          
          {/* Group link */}
          {lobby?.group_link && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 rounded-lg bg-primary/10 border border-primary/30"
            >
              <div className="flex items-center gap-2 text-primary">
                <LinkIcon className="w-5 h-5" />
                <span className="font-medium">{lobby.group_link_message}</span>
              </div>
              <a
                href={lobby.group_link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-2 text-primary hover:underline"
              >
                Entrar no grupo <ExternalLink className="w-4 h-4" />
              </a>
            </motion.div>
          )}
        </GlowCard>
        
        {/* Warning */}
        <div className="flex items-start gap-3 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
          <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-yellow-500 font-medium">Atencao!</p>
            <p className="text-sm text-muted-foreground">
              Tolerancia de {toleranceMinutes} minutos de atraso apos entrar no lobby.
              Certifique-se de digitar seu nickname corretamente para facilitar o convite!
            </p>
          </div>
        </div>
        
        {/* Join Form */}
        {lobby?.status === 'open' && (
          <GlowCard>
            <h3 className="text-lg font-semibold text-foreground mb-4">Entrar no Lobby</h3>
            
            <div className="space-y-4">
              {/* Nickname Input */}
              <div className="relative">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Digite seu nickname (exatamente como no jogo)"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      className="pl-10 bg-secondary border-border"
                    />
                  </div>
                </div>
                
                {/* Search Results */}
                <AnimatePresence>
                  {showSearch && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 right-0 mt-2 glass rounded-lg border border-border overflow-hidden z-10"
                    >
                      <p className="px-4 py-2 text-xs text-muted-foreground border-b border-border">
                        Jogadores encontrados (clique para selecionar)
                      </p>
                      {searchResults.map((player) => {
                        const rank = getPlayerRank(player.elo, rankTiers)
                        return (
                          <button
                            key={player.id}
                            onClick={() => handleJoinLobby(player.id, player.name)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary transition-colors"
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
                            <div className="flex-1 text-left">
                              <p className="font-medium text-foreground">{player.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {rank ? getRankDisplayName(rank) : 'Sem Rank'} • {player.elo} ELO
                              </p>
                            </div>
                            <span className="text-xs text-muted-foreground">{player.platform}</span>
                          </button>
                        )
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              {/* Platform Selection */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Plataforma</p>
                <div className="flex gap-2">
                  {(['PC', 'PSN', 'Xbox'] as const).map((p) => {
                    const Icon = platformIcons[p]
                    return (
                      <button
                        key={p}
                        onClick={() => setPlatform(p)}
                        className={cn(
                          'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
                          platform === p
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        {p}
                      </button>
                    )
                  })}
                </div>
              </div>
              
              {/* Reserve Toggle */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsReserve(!isReserve)}
                  className={cn(
                    'w-12 h-6 rounded-full transition-colors relative',
                    isReserve ? 'bg-primary' : 'bg-secondary'
                  )}
                >
                  <div className={cn(
                    'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                    isReserve ? 'translate-x-7' : 'translate-x-1'
                  )} />
                </button>
                <span className="text-sm text-muted-foreground">
                  Entrar como reserva ({reservePlayers.length}/{maxReserves})
                </span>
              </div>
              
              {/* Error Message */}
              {error && (
                <p className="text-sm text-red-500">{error}</p>
              )}
              
              {/* Join Button */}
              <Button
                onClick={() => handleJoinLobby()}
                disabled={isJoining || !nickname.trim()}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {isJoining ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <UserPlus className="w-4 h-4 mr-2" />
                )}
                {isReserve ? 'Entrar como Reserva' : 'Entrar no Lobby'}
              </Button>
            </div>
          </GlowCard>
        )}
        
        {/* Players Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Regular Players */}
          <GlowCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Titulares</h3>
              <span className="text-sm text-muted-foreground">
                {regularPlayers.length}/{maxPlayers}
              </span>
            </div>
            
            <div className="space-y-2">
              {Array.from({ length: maxPlayers }).map((_, index) => {
                const lobbyPlayer = regularPlayers[index]
                const playerData = lobbyPlayer ? getPlayerData(lobbyPlayer.player_name) : null
                const rank = playerData ? getPlayerRank(playerData.elo, rankTiers) : null
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border transition-all',
                      lobbyPlayer
                        ? 'bg-secondary/50 border-primary/30'
                        : 'bg-secondary/20 border-border border-dashed'
                    )}
                  >
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm font-bold text-primary">
                      {index + 1}
                    </div>
                    
                    {lobbyPlayer ? (
                      <>
                        {rank && (
                          <RankBadge
                            rank={rank.name}
                            tier={rank.tier}
                            color={rank.color}
                            size="sm"
                            showAnimation={false}
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">
                            {lobbyPlayer.player_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {playerData ? `${playerData.elo} ELO` : 'Novo jogador'}
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {lobbyPlayer.platform}
                        </span>
                        <button
                          onClick={() => handleLeaveLobby(lobbyPlayer.player_name)}
                          className="p-1 rounded hover:bg-red-500/20 text-red-500 transition-colors"
                        >
                          <UserMinus className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <span className="text-muted-foreground">Vago</span>
                    )}
                  </motion.div>
                )
              })}
            </div>
            
            {regularPlayers.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground">
                  Media ELO: <span className="text-primary font-bold">
                    {getTeamAverageElo(
                      regularPlayers
                        .map(lp => getPlayerData(lp.player_name))
                        .filter((p): p is typeof players[0] => p !== undefined)
                    )}
                  </span>
                </p>
              </div>
            )}
          </GlowCard>
          
          {/* Reserves */}
          <GlowCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Reservas</h3>
              <span className="text-sm text-muted-foreground">
                {reservePlayers.length}/{maxReserves}
              </span>
            </div>
            
            <div className="space-y-2">
              {Array.from({ length: maxReserves }).map((_, index) => {
                const lobbyPlayer = reservePlayers[index]
                const playerData = lobbyPlayer ? getPlayerData(lobbyPlayer.player_name) : null
                const rank = playerData ? getPlayerRank(playerData.elo, rankTiers) : null
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border transition-all',
                      lobbyPlayer
                        ? 'bg-secondary/50 border-yellow-500/30'
                        : 'bg-secondary/20 border-border border-dashed'
                    )}
                  >
                    <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center text-sm font-bold text-yellow-500">
                      R{index + 1}
                    </div>
                    
                    {lobbyPlayer ? (
                      <>
                        {rank && (
                          <RankBadge
                            rank={rank.name}
                            tier={rank.tier}
                            color={rank.color}
                            size="sm"
                            showAnimation={false}
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">
                            {lobbyPlayer.player_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {playerData ? `${playerData.elo} ELO` : 'Novo jogador'}
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {lobbyPlayer.platform}
                        </span>
                        <button
                          onClick={() => handleLeaveLobby(lobbyPlayer.player_name)}
                          className="p-1 rounded hover:bg-red-500/20 text-red-500 transition-colors"
                        >
                          <UserMinus className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <span className="text-muted-foreground">Vago</span>
                    )}
                  </motion.div>
                )
              })}
            </div>
            
            <p className="mt-4 text-xs text-muted-foreground">
              Reservas sao promovidos automaticamente quando um titular sai.
            </p>
          </GlowCard>
        </div>
      </div>
    </>
  )
}
