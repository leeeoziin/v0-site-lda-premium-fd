'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useApp } from '@/components/providers/app-provider'
import { ParticleBackground } from '@/components/ui/particle-background'
import { GlowCard, StatCard } from '@/components/ui/glow-card'
import { RankBadge } from '@/components/ui/rank-badge'
import { 
  getPlayerRank, 
  getRankDisplayName, 
  calculateKD,
  calculateWinRate 
} from '@/lib/utils/ranking'
import { 
  Users, 
  Swords, 
  Target, 
  Trophy, 
  Award,
  TrendingUp,
  ArrowRight,
  Shield,
  Clock,
  Gamepad2,
  Info,
  AlertTriangle,
  Bell
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function HomePage() {
  const { players, matches, rankTiers, announcements, activeSeason, lobbyPlayers, lobby } = useApp()
  
  // Calculate global stats
  const totalPlayers = players.length
  const totalMatches = matches.length
  const totalKills = players.reduce((sum, p) => sum + p.kills, 0)
  
  // Find MVP of the season (most MVPs)
  const mvpPlayer = [...players].sort((a, b) => b.mvp_count - a.mvp_count)[0]
  const mvpRank = mvpPlayer ? getPlayerRank(mvpPlayer.elo, rankTiers) : null
  
  // Top 5 players
  const topPlayers = [...players].sort((a, b) => b.elo - a.elo).slice(0, 5)
  
  // Recent matches
  const recentMatches = matches.slice(0, 5)
  
  // Lobby status
  const regularPlayers = lobbyPlayers.filter(p => !p.is_reserve)
  const lobbyCount = regularPlayers.length
  const maxPlayers = lobby?.max_players || 10
  
  return (
    <div className="relative min-h-screen">
      <ParticleBackground />
      
      <div className="relative z-10">
        {/* Hero Section */}
        <section className="relative py-20 overflow-hidden">
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              {/* Logo */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                className="inline-flex items-center justify-center w-24 h-24 rounded-2xl bg-primary/20 border-2 border-primary glow-yellow mb-8"
              >
                <Shield className="w-14 h-14 text-primary" />
              </motion.div>
              
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-5xl sm:text-7xl font-bold mb-4"
              >
                <span className="text-primary text-glow-yellow">LDA</span>{' '}
                <span className="text-foreground">Lobby</span>
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl sm:text-2xl text-muted-foreground mb-2"
              >
                Premium
              </motion.p>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8"
              >
                A plataforma oficial de lobbies competitivos 5v5 para Rainbow Six Siege.
                Rankings, estatisticas avancadas e matchmaking automatico.
              </motion.p>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4"
              >
                <Link href="/lobby">
                  <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 glow-yellow-sm">
                    <Gamepad2 className="w-5 h-5 mr-2" />
                    Entrar no Lobby
                  </Button>
                </Link>
                <Link href="/ranking">
                  <Button size="lg" variant="outline" className="border-primary/50 hover:bg-primary/10">
                    <Trophy className="w-5 h-5 mr-2" />
                    Ver Ranking
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>
        
        {/* Announcements */}
        {announcements.length > 0 && (
          <section className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="space-y-3">
              {announcements.map((announcement, index) => (
                <motion.div
                  key={announcement.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    'flex items-start gap-3 p-4 rounded-lg border',
                    announcement.type === 'info' && 'bg-blue-500/10 border-blue-500/30',
                    announcement.type === 'warning' && 'bg-yellow-500/10 border-yellow-500/30',
                    announcement.type === 'success' && 'bg-green-500/10 border-green-500/30',
                    announcement.type === 'error' && 'bg-red-500/10 border-red-500/30'
                  )}
                >
                  {announcement.type === 'info' && <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />}
                  {announcement.type === 'warning' && <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0" />}
                  {announcement.type === 'success' && <Bell className="w-5 h-5 text-green-500 flex-shrink-0" />}
                  {announcement.type === 'error' && <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />}
                  <div>
                    <p className="font-semibold text-foreground">{announcement.title}</p>
                    <p className="text-sm text-muted-foreground">{announcement.content}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}
        
        {/* Stats Section */}
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <StatCard
              title="Jogadores"
              value={totalPlayers}
              subtitle={activeSeason?.name}
              icon={<Users className="w-6 h-6" />}
            />
            <StatCard
              title="Partidas"
              value={totalMatches}
              subtitle="Total jogadas"
              icon={<Swords className="w-6 h-6" />}
            />
            <StatCard
              title="Total Kills"
              value={totalKills.toLocaleString()}
              subtitle="Na temporada"
              icon={<Target className="w-6 h-6" />}
            />
            <StatCard
              title="Lobby Atual"
              value={`${lobbyCount}/${maxPlayers}`}
              subtitle={lobby?.status === 'open' ? 'Aberto' : 'Fechado'}
              icon={<Gamepad2 className="w-6 h-6" />}
            />
          </motion.div>
        </section>
        
        {/* Rank Tiers Overview */}
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">Sistema de Rankings</h2>
            </div>
            
            <GlowCard>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-4">
                {['Cobre', 'Bronze', 'Prata', 'Ouro', 'Platina', 'Esmeralda', 'Diamante', 'Champions'].map((rankName) => {
                  const tier = rankTiers.find(r => r.name === rankName)
                  if (!tier) return null
                  
                  const playersInRank = players.filter(p => {
                    const playerRank = getPlayerRank(p.elo, rankTiers)
                    return playerRank?.name === rankName
                  }).length
                  
                  return (
                    <motion.div
                      key={rankName}
                      whileHover={{ scale: 1.05 }}
                      className="flex flex-col items-center gap-2 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                    >
                      <RankBadge
                        rank={tier.name}
                        tier={tier.tier}
                        color={tier.color}
                        size="md"
                        showAnimation={false}
                      />
                      <p className="text-xs font-medium text-foreground">{rankName}</p>
                      <p className="text-xs text-muted-foreground">{playersInRank} jogadores</p>
                    </motion.div>
                  )
                })}
              </div>
            </GlowCard>
          </motion.div>
        </section>
        
        {/* MVP and Top Ranking */}
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* MVP of Season */}
            {mvpPlayer && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 }}
              >
                <GlowCard className="h-full" glowColor="rgba(234, 179, 8, 0.4)">
                  <div className="flex items-center gap-2 mb-4">
                    <Award className="w-6 h-6 text-yellow-500" />
                    <h2 className="text-xl font-bold text-foreground">MVP da Temporada</h2>
                  </div>
                  
                  <Link href={`/jogador/${mvpPlayer.id}`}>
                    <div className="flex items-center gap-4 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30 hover:bg-yellow-500/20 transition-colors">
                      {mvpRank && (
                        <RankBadge
                          rank={mvpRank.name}
                          tier={mvpRank.tier}
                          color={mvpRank.color}
                          size="lg"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-foreground">{mvpPlayer.name}</h3>
                        <p className="text-muted-foreground">
                          {mvpRank ? getRankDisplayName(mvpRank) : 'Sem Rank'} • {mvpPlayer.elo} ELO
                        </p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-yellow-500 font-bold">{mvpPlayer.mvp_count} MVPs</span>
                          <span className="text-muted-foreground">K/D: {calculateKD(mvpPlayer.kills, mvpPlayer.deaths)}</span>
                        </div>
                      </div>
                      <Trophy className="w-12 h-12 text-yellow-500" />
                    </div>
                  </Link>
                </GlowCard>
              </motion.div>
            )}
            
            {/* Top 5 */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1 }}
            >
              <GlowCard className="h-full">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-6 h-6 text-primary" />
                    <h2 className="text-xl font-bold text-foreground">Top 5 Ranking</h2>
                  </div>
                  <Link href="/ranking">
                    <Button variant="ghost" size="sm" className="text-primary">
                      Ver todos <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </div>
                
                <div className="space-y-3">
                  {topPlayers.map((player, index) => {
                    const rank = getPlayerRank(player.elo, rankTiers)
                    const kd = calculateKD(player.kills, player.deaths)
                    
                    return (
                      <Link key={player.id} href={`/jogador/${player.id}`}>
                        <motion.div
                          whileHover={{ x: 4 }}
                          className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                        >
                          <div className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border',
                            index === 0 && 'bg-yellow-500/20 border-yellow-500/50 text-yellow-500',
                            index === 1 && 'bg-gray-400/20 border-gray-400/50 text-gray-400',
                            index === 2 && 'bg-orange-600/20 border-orange-600/50 text-orange-600',
                            index > 2 && 'bg-secondary border-border text-muted-foreground'
                          )}>
                            {index + 1}
                          </div>
                          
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
                            <p className="font-medium text-foreground truncate">{player.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {rank ? getRankDisplayName(rank) : 'Sem Rank'}
                            </p>
                          </div>
                          
                          <div className="text-right">
                            <p className="font-bold text-primary">{player.elo}</p>
                            <p className="text-xs text-muted-foreground">K/D: {kd}</p>
                          </div>
                        </motion.div>
                      </Link>
                    )
                  })}
                </div>
              </GlowCard>
            </motion.div>
          </div>
        </section>
        
        {/* Recent Matches */}
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Swords className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">Ultimas Partidas</h2>
              </div>
              <Link href="/partidas">
                <Button variant="ghost" size="sm" className="text-primary">
                  Ver todas <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentMatches.map((match, index) => (
                <motion.div
                  key={match.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 + index * 0.1 }}
                >
                  <Link href={`/partida/${match.id}`}>
                    <GlowCard hoverGlow>
                      <div className="flex items-center justify-between mb-3">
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
                        <span className="text-xs text-muted-foreground">
                          {new Date(match.match_date).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-center flex-1">
                          <p className="font-semibold text-foreground">{match.team_a_name}</p>
                          <p className="text-xs text-muted-foreground">{match.team_a_side}</p>
                        </div>
                        
                        <div className="px-4">
                          <p className={cn(
                            'text-2xl font-bold',
                            match.winner === 'A' && 'text-primary',
                            match.winner === 'B' && 'text-foreground'
                          )}>
                            {match.team_a_score}
                          </p>
                        </div>
                        
                        <div className="px-2 text-muted-foreground">x</div>
                        
                        <div className="px-4">
                          <p className={cn(
                            'text-2xl font-bold',
                            match.winner === 'B' && 'text-primary',
                            match.winner === 'A' && 'text-foreground'
                          )}>
                            {match.team_b_score}
                          </p>
                        </div>
                        
                        <div className="text-center flex-1">
                          <p className="font-semibold text-foreground">{match.team_b_name}</p>
                          <p className="text-xs text-muted-foreground">{match.team_b_side}</p>
                        </div>
                      </div>
                      
                      <div className="mt-3 pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                        <span>{match.map_name || 'Mapa nao definido'}</span>
                        {match.is_overtime && (
                          <span className="text-yellow-500">Overtime</span>
                        )}
                        {match.mvp_name && (
                          <span className="text-primary">MVP: {match.mvp_name}</span>
                        )}
                      </div>
                    </GlowCard>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>
        
        {/* Footer */}
        <footer className="py-8 border-t border-border mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Shield className="w-6 h-6 text-primary" />
                <span className="font-bold text-foreground">LDA Lobby Premium</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Rainbow Six Siege Competitive Platform
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
