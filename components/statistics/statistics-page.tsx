'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '@/components/providers/app-provider'
import { GlowCard, StatCard } from '@/components/ui/glow-card'
import { RankBadge } from '@/components/ui/rank-badge'
import { getPlayerRank, getRankDisplayName, calculateKD, calculateWinRate } from '@/lib/utils/ranking'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts'
import { 
  Users, 
  Swords, 
  Target, 
  Trophy, 
  TrendingUp,
  Map
} from 'lucide-react'

const COLORS = ['#FACC15', '#22C55E', '#3B82F6', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316']

export function StatisticsPage() {
  const { players, matches, maps, rankTiers, activeSeason } = useApp()
  
  // Calculate various statistics
  const stats = useMemo(() => {
    const totalPlayers = players.length
    const totalMatches = matches.length
    const totalKills = players.reduce((sum, p) => sum + p.kills, 0)
    const totalDeaths = players.reduce((sum, p) => sum + p.deaths, 0)
    const totalAssists = players.reduce((sum, p) => sum + p.assists, 0)
    const completedMatches = matches.filter(m => m.status === 'completed').length
    
    // Top performers
    const topKiller = [...players].sort((a, b) => b.kills - a.kills)[0]
    const topKD = [...players].filter(p => p.matches_played >= 3).sort((a, b) => 
      calculateKD(b.kills, b.deaths) - calculateKD(a.kills, a.deaths)
    )[0]
    const topWinRate = [...players].filter(p => p.matches_played >= 3).sort((a, b) => 
      calculateWinRate(b.wins, b.wins_ot, b.matches_played) - calculateWinRate(a.wins, a.wins_ot, a.matches_played)
    )[0]
    const topMVP = [...players].sort((a, b) => b.mvp_count - a.mvp_count)[0]
    
    // Rank distribution
    const rankDistribution = rankTiers.reduce((acc, tier) => {
      const key = tier.name
      if (!acc[key]) {
        acc[key] = { name: key, count: 0, color: tier.color }
      }
      const playersInRank = players.filter(p => {
        const rank = getPlayerRank(p.elo, rankTiers)
        return rank?.name === tier.name
      }).length
      acc[key].count = playersInRank
      return acc
    }, {} as Record<string, { name: string, count: number, color: string }>)
    
    // Map statistics
    const mapStats = maps.map(map => {
      const mapMatches = matches.filter(m => m.map_id === map.id)
      return {
        name: map.name,
        matches: mapMatches.length,
        id: map.id
      }
    }).filter(m => m.matches > 0).sort((a, b) => b.matches - a.matches)
    
    // Average stats
    const avgKD = totalDeaths > 0 ? (totalKills / totalDeaths).toFixed(2) : '0'
    const avgKillsPerMatch = completedMatches > 0 ? Math.round(totalKills / completedMatches) : 0
    
    return {
      totalPlayers,
      totalMatches,
      totalKills,
      totalDeaths,
      totalAssists,
      completedMatches,
      topKiller,
      topKD,
      topWinRate,
      topMVP,
      rankDistribution: Object.values(rankDistribution),
      mapStats,
      avgKD,
      avgKillsPerMatch
    }
  }, [players, matches, maps, rankTiers])
  
  return (
    <div className="space-y-8">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Jogadores"
          value={stats.totalPlayers}
          subtitle={activeSeason?.name}
          icon={<Users className="w-6 h-6" />}
        />
        <StatCard
          title="Partidas Jogadas"
          value={stats.completedMatches}
          subtitle={`${stats.totalMatches} total`}
          icon={<Swords className="w-6 h-6" />}
        />
        <StatCard
          title="Total Kills"
          value={stats.totalKills.toLocaleString()}
          subtitle={`Media: ${stats.avgKillsPerMatch}/partida`}
          icon={<Target className="w-6 h-6" />}
        />
        <StatCard
          title="K/D Global"
          value={stats.avgKD}
          subtitle={`${stats.totalDeaths.toLocaleString()} mortes`}
          icon={<TrendingUp className="w-6 h-6" />}
        />
      </div>
      
      {/* Top Performers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.topKiller && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <GlowCard>
              <div className="text-center">
                <Target className="w-8 h-8 text-red-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Mais Kills</p>
                <p className="text-xl font-bold text-foreground">{stats.topKiller.name}</p>
                <p className="text-2xl font-bold text-red-500">{stats.topKiller.kills}</p>
              </div>
            </GlowCard>
          </motion.div>
        )}
        
        {stats.topKD && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <GlowCard>
              <div className="text-center">
                <TrendingUp className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Melhor K/D</p>
                <p className="text-xl font-bold text-foreground">{stats.topKD.name}</p>
                <p className="text-2xl font-bold text-green-500">
                  {calculateKD(stats.topKD.kills, stats.topKD.deaths)}
                </p>
              </div>
            </GlowCard>
          </motion.div>
        )}
        
        {stats.topWinRate && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <GlowCard>
              <div className="text-center">
                <Trophy className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Melhor Win Rate</p>
                <p className="text-xl font-bold text-foreground">{stats.topWinRate.name}</p>
                <p className="text-2xl font-bold text-blue-500">
                  {calculateWinRate(stats.topWinRate.wins, stats.topWinRate.wins_ot, stats.topWinRate.matches_played)}%
                </p>
              </div>
            </GlowCard>
          </motion.div>
        )}
        
        {stats.topMVP && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <GlowCard glowColor="rgba(234, 179, 8, 0.3)">
              <div className="text-center">
                <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Mais MVPs</p>
                <p className="text-xl font-bold text-foreground">{stats.topMVP.name}</p>
                <p className="text-2xl font-bold text-yellow-500">{stats.topMVP.mvp_count}</p>
              </div>
            </GlowCard>
          </motion.div>
        )}
      </div>
      
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rank Distribution */}
        <GlowCard>
          <h3 className="text-lg font-semibold text-foreground mb-4">Distribuicao de Ranks</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.rankDistribution.filter(r => r.count > 0)}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, count }) => `${name}: ${count}`}
                >
                  {stats.rankDistribution.filter(r => r.count > 0).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    border: '1px solid rgba(250,204,21,0.3)',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </GlowCard>
        
        {/* Map Statistics */}
        <GlowCard>
          <h3 className="text-lg font-semibold text-foreground mb-4">Mapas Mais Jogados</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.mapStats.slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis type="number" stroke="rgba(255,255,255,0.5)" />
                <YAxis dataKey="name" type="category" width={100} stroke="rgba(255,255,255,0.5)" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    border: '1px solid rgba(250,204,21,0.3)',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="matches" fill="#FACC15" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlowCard>
      </div>
      
      {/* Top 10 by Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Killers */}
        <GlowCard>
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-red-500" />
            Top 10 Kills
          </h3>
          <div className="space-y-2">
            {[...players].sort((a, b) => b.kills - a.kills).slice(0, 10).map((player, index) => {
              const rank = getPlayerRank(player.elo, rankTiers)
              return (
                <div key={player.id} className="flex items-center gap-3 p-2 rounded bg-secondary/50">
                  <span className="w-6 text-sm font-bold text-muted-foreground">{index + 1}</span>
                  {rank && (
                    <RankBadge rank={rank.name} tier={rank.tier} color={rank.color} size="sm" showAnimation={false} />
                  )}
                  <span className="flex-1 text-foreground truncate">{player.name}</span>
                  <span className="font-bold text-red-500">{player.kills}</span>
                </div>
              )
            })}
          </div>
        </GlowCard>
        
        {/* Best K/D */}
        <GlowCard>
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Top 10 K/D
          </h3>
          <div className="space-y-2">
            {[...players].filter(p => p.matches_played >= 3)
              .sort((a, b) => calculateKD(b.kills, b.deaths) - calculateKD(a.kills, a.deaths))
              .slice(0, 10).map((player, index) => {
              const rank = getPlayerRank(player.elo, rankTiers)
              const kd = calculateKD(player.kills, player.deaths)
              return (
                <div key={player.id} className="flex items-center gap-3 p-2 rounded bg-secondary/50">
                  <span className="w-6 text-sm font-bold text-muted-foreground">{index + 1}</span>
                  {rank && (
                    <RankBadge rank={rank.name} tier={rank.tier} color={rank.color} size="sm" showAnimation={false} />
                  )}
                  <span className="flex-1 text-foreground truncate">{player.name}</span>
                  <span className="font-bold text-green-500">{kd}</span>
                </div>
              )
            })}
          </div>
        </GlowCard>
        
        {/* Most Assists */}
        <GlowCard>
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Top 10 Assistencias
          </h3>
          <div className="space-y-2">
            {[...players].sort((a, b) => b.assists - a.assists).slice(0, 10).map((player, index) => {
              const rank = getPlayerRank(player.elo, rankTiers)
              return (
                <div key={player.id} className="flex items-center gap-3 p-2 rounded bg-secondary/50">
                  <span className="w-6 text-sm font-bold text-muted-foreground">{index + 1}</span>
                  {rank && (
                    <RankBadge rank={rank.name} tier={rank.tier} color={rank.color} size="sm" showAnimation={false} />
                  )}
                  <span className="flex-1 text-foreground truncate">{player.name}</span>
                  <span className="font-bold text-blue-500">{player.assists}</span>
                </div>
              )
            })}
          </div>
        </GlowCard>
      </div>
    </div>
  )
}
