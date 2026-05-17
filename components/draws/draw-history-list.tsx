'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useApp } from '@/components/providers/app-provider'
import { GlowCard } from '@/components/ui/glow-card'
import { RankBadge } from '@/components/ui/rank-badge'
import { getPlayerRank, getRankDisplayName } from '@/lib/utils/ranking'
import { 
  Users, 
  Map, 
  Swords, 
  Shield, 
  Calendar,
  ArrowRight
} from 'lucide-react'

export function DrawHistoryList() {
  const { drawHistory, rankTiers } = useApp()
  
  return (
    <div className="space-y-6">
      {drawHistory.length === 0 ? (
        <GlowCard>
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nenhum sorteio realizado ainda</p>
          </div>
        </GlowCard>
      ) : (
        <div className="space-y-4">
          {drawHistory.map((draw, index) => (
            <motion.div
              key={draw.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <GlowCard>
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {new Date(draw.draw_date).toLocaleString('pt-BR')}
                    </span>
                  </div>
                  {draw.match_id && (
                    <Link 
                      href={`/partida/${draw.match_id}`}
                      className="flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      Ver partida <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
                
                {/* Map */}
                <div className="flex items-center gap-2 mb-4 p-3 rounded-lg bg-primary/10 border border-primary/30">
                  <Map className="w-5 h-5 text-primary" />
                  <span className="font-bold text-primary">{draw.map_name}</span>
                </div>
                
                {/* Teams */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Team A */}
                  <div className="p-4 rounded-lg bg-secondary/50 border border-primary/30">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-primary">TIME A</h3>
                      <div className={`flex items-center gap-2 px-3 py-1 rounded ${
                        draw.team_a_side === 'ATK' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {draw.team_a_side === 'ATK' ? <Swords className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                        <span className="text-sm font-medium">
                          {draw.team_a_side === 'ATK' ? 'ATAQUE' : 'DEFESA'}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {draw.team_a_players?.map((player: any, idx: number) => {
                        const rank = getPlayerRank(player.elo || 1000, rankTiers)
                        return (
                          <div key={idx} className="flex items-center gap-2 p-2 rounded bg-secondary/50">
                            {rank && (
                              <RankBadge
                                rank={rank.name}
                                tier={rank.tier}
                                color={rank.color}
                                size="sm"
                                showAnimation={false}
                              />
                            )}
                            <span className="flex-1 text-foreground">{player.name}</span>
                            <span className="text-xs text-muted-foreground">{player.elo} ELO</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  
                  {/* Team B */}
                  <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-foreground">TIME B</h3>
                      <div className={`flex items-center gap-2 px-3 py-1 rounded ${
                        draw.team_b_side === 'ATK' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {draw.team_b_side === 'ATK' ? <Swords className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                        <span className="text-sm font-medium">
                          {draw.team_b_side === 'ATK' ? 'ATAQUE' : 'DEFESA'}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {draw.team_b_players?.map((player: any, idx: number) => {
                        const rank = getPlayerRank(player.elo || 1000, rankTiers)
                        return (
                          <div key={idx} className="flex items-center gap-2 p-2 rounded bg-secondary/50">
                            {rank && (
                              <RankBadge
                                rank={rank.name}
                                tier={rank.tier}
                                color={rank.color}
                                size="sm"
                                showAnimation={false}
                              />
                            )}
                            <span className="flex-1 text-foreground">{player.name}</span>
                            <span className="text-xs text-muted-foreground">{player.elo} ELO</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </GlowCard>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
