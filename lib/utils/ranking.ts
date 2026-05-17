import { Player, RankTier } from '@/lib/types'

export function getPlayerRank(elo: number, rankTiers: RankTier[]): RankTier | null {
  const sortedTiers = [...rankTiers].sort((a, b) => a.order_index - b.order_index)
  for (const tier of sortedTiers) {
    if (elo >= tier.min_elo && elo <= tier.max_elo) {
      return tier
    }
  }
  return sortedTiers[0] || null
}

export function getNextRank(elo: number, rankTiers: RankTier[]): RankTier | null {
  const currentRank = getPlayerRank(elo, rankTiers)
  if (!currentRank) return null
  
  const sortedTiers = [...rankTiers].sort((a, b) => a.order_index - b.order_index)
  const currentIndex = sortedTiers.findIndex(t => t.id === currentRank.id)
  
  if (currentIndex < sortedTiers.length - 1) {
    return sortedTiers[currentIndex + 1]
  }
  return null
}

export function getEloProgress(elo: number, rankTiers: RankTier[]): number {
  const currentRank = getPlayerRank(elo, rankTiers)
  if (!currentRank) return 0
  
  const rangeSize = currentRank.max_elo - currentRank.min_elo
  const progress = elo - currentRank.min_elo
  return Math.min(100, Math.max(0, (progress / rangeSize) * 100))
}

export function getEloToNextRank(elo: number, rankTiers: RankTier[]): number {
  const nextRank = getNextRank(elo, rankTiers)
  if (!nextRank) return 0
  return nextRank.min_elo - elo
}

export function calculateKD(kills: number, deaths: number): number {
  if (deaths === 0) return kills
  return Math.round((kills / deaths) * 100) / 100
}

export function calculateWinRate(wins: number, winsOt: number, totalMatches: number): number {
  if (totalMatches === 0) return 0
  return Math.round(((wins + winsOt) / totalMatches) * 100)
}

export function calculateAverageKills(kills: number, matches: number): number {
  if (matches === 0) return 0
  return Math.round((kills / matches) * 100) / 100
}

export function calculateAverageDeaths(deaths: number, matches: number): number {
  if (matches === 0) return 0
  return Math.round((deaths / matches) * 100) / 100
}

export function calculateAverageAssists(assists: number, matches: number): number {
  if (matches === 0) return 0
  return Math.round((assists / matches) * 100) / 100
}

export function getRankDisplayName(rank: RankTier | null): string {
  if (!rank) return 'Sem Rank'
  if (rank.name === 'Champions') return 'Champions'
  return `${rank.name} ${rank.tier}`
}

export function balanceTeams(players: Player[], rankTiers: RankTier[]): { teamA: Player[], teamB: Player[] } {
  // Sort players by elo descending
  const sortedPlayers = [...players].sort((a, b) => b.elo - a.elo)
  
  const teamA: Player[] = []
  const teamB: Player[] = []
  let teamAElo = 0
  let teamBElo = 0
  
  // Distribute players using snake draft to balance elos
  for (let i = 0; i < sortedPlayers.length; i++) {
    const player = sortedPlayers[i]
    
    if (teamA.length >= 5) {
      teamB.push(player)
      teamBElo += player.elo
    } else if (teamB.length >= 5) {
      teamA.push(player)
      teamAElo += player.elo
    } else if (teamAElo <= teamBElo) {
      teamA.push(player)
      teamAElo += player.elo
    } else {
      teamB.push(player)
      teamBElo += player.elo
    }
  }
  
  return { teamA, teamB }
}

export function getTeamAverageElo(players: Player[]): number {
  if (players.length === 0) return 0
  const totalElo = players.reduce((sum, p) => sum + p.elo, 0)
  return Math.round(totalElo / players.length)
}
