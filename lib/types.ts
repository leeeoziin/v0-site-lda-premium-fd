export interface Player {
  id: string
  name: string
  avatar_url?: string
  banner_url?: string
  platform: string
  elo: number
  kills: number
  deaths: number
  assists: number
  matches_played: number
  wins: number
  wins_ot: number
  losses: number
  losses_ot: number
  mvp_count: number
  points: number
  kost: number
  entry_kills: number
  current_streak: number
  best_streak: number
  season_id?: string
  created_at: string
  updated_at: string
}

export interface RankTier {
  id: string
  name: string
  tier: number
  min_elo: number
  max_elo: number
  elo_gain_win: number
  elo_gain_win_ot: number
  elo_loss_defeat: number
  elo_loss_defeat_ot: number
  color: string
  icon?: string
  order_index: number
  created_at: string
}

export interface Season {
  id: string
  name: string
  start_date: string
  end_date?: string
  is_active: boolean
  created_at: string
}

export interface GameMap {
  id: string
  name: string
  image_url?: string
  is_active: boolean
  created_at: string
}

export interface Lobby {
  id: string
  name: string
  status: string
  max_players: number
  max_reserves: number
  scheduled_time?: string
  group_link?: string
  group_link_message?: string
  created_at: string
  updated_at: string
}

export interface LobbyPlayer {
  id: string
  lobby_id: string
  player_id?: string
  player_name: string
  platform: string
  is_reserve: boolean
  joined_at: string
  player?: Player
}

export interface Match {
  id: string
  season_id?: string
  lobby_id?: string
  map_id?: string
  map_name?: string
  team_a_name: string
  team_b_name: string
  team_a_score: number
  team_b_score: number
  team_a_side: string
  team_b_side: string
  winner?: string
  is_overtime: boolean
  mvp_player_id?: string
  mvp_name?: string
  status: string
  screenshot_url?: string
  match_date: string
  created_at: string
  updated_at: string
  match_players?: MatchPlayer[]
}

export interface MatchPlayer {
  id: string
  match_id: string
  player_id?: string
  player_name: string
  team: string
  kills: number
  deaths: number
  assists: number
  entry_kills: number
  is_mvp: boolean
  created_at: string
}

export interface DrawHistory {
  id: string
  lobby_id?: string
  match_id?: string
  team_a_players: any[]
  team_b_players: any[]
  team_a_side: string
  team_b_side: string
  map_name: string
  map_id?: string
  draw_date: string
  created_at: string
}

export interface Setting {
  id: string
  key: string
  value: string
  created_at: string
  updated_at: string
}

export interface Announcement {
  id: string
  title: string
  content: string
  type: string
  is_active: boolean
  created_at: string
  updated_at: string
}
