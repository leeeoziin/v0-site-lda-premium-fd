'use client'

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { createClient, SupabaseClient } from '@/lib/supabase/client'
import type { Player, RankTier, Season, GameMap, Lobby, LobbyPlayer, Match, DrawHistory, Announcement } from '@/lib/types'

interface AppContextType {
  // Data
  players: Player[]
  rankTiers: RankTier[]
  seasons: Season[]
  activeSeason: Season | null
  maps: GameMap[]
  lobby: Lobby | null
  lobbyPlayers: LobbyPlayer[]
  matches: Match[]
  drawHistory: DrawHistory[]
  settings: Record<string, string>
  announcements: Announcement[]
  
  // Admin
  isAdmin: boolean
  setIsAdmin: (value: boolean) => void
  
  // Loading states
  loading: boolean
  
  // Supabase client
  supabase: SupabaseClient
  
  // Actions
  refreshData: () => Promise<void>
  refreshPlayers: () => Promise<void>
  refreshLobby: () => Promise<void>
  refreshMatches: () => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [players, setPlayers] = useState<Player[]>([])
  const [rankTiers, setRankTiers] = useState<RankTier[]>([])
  const [seasons, setSeasons] = useState<Season[]>([])
  const [activeSeason, setActiveSeason] = useState<Season | null>(null)
  const [maps, setMaps] = useState<GameMap[]>([])
  const [lobby, setLobby] = useState<Lobby | null>(null)
  const [lobbyPlayers, setLobbyPlayers] = useState<LobbyPlayer[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [drawHistory, setDrawHistory] = useState<DrawHistory[]>([])
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [supabase, setSupabase] = useState<SupabaseClient>(null)
  
  // Initialize supabase client on mount
  useEffect(() => {
    const client = createClient()
    setSupabase(client)
  }, [])
  
  const refreshPlayers = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase
      .from('players')
      .select('*')
      .order('elo', { ascending: false })
    if (data) setPlayers(data)
  }, [supabase])
  
  const refreshLobby = useCallback(async () => {
    if (!supabase) return
    const { data: lobbyData } = await supabase
      .from('lobbies')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()
    
    if (lobbyData) {
      setLobby(lobbyData)
      
      const { data: playersData } = await supabase
        .from('lobby_players')
        .select('*')
        .eq('lobby_id', lobbyData.id)
        .order('joined_at', { ascending: true })
      
      if (playersData) setLobbyPlayers(playersData)
    }
  }, [supabase])
  
  const refreshMatches = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase
      .from('matches')
      .select(`
        *,
        match_players (*)
      `)
      .order('match_date', { ascending: false })
    if (data) setMatches(data)
  }, [supabase])
  
  const refreshData = useCallback(async () => {
    if (!supabase) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      // Fetch all data in parallel
      const [
        { data: playersData },
        { data: rankTiersData },
        { data: seasonsData },
        { data: mapsData },
        { data: lobbyData },
        { data: matchesData },
        { data: drawHistoryData },
        { data: settingsData },
        { data: announcementsData }
      ] = await Promise.all([
        supabase.from('players').select('*').order('elo', { ascending: false }),
        supabase.from('rank_tiers').select('*').order('order_index', { ascending: true }),
        supabase.from('seasons').select('*').order('created_at', { ascending: false }),
        supabase.from('maps').select('*').order('name', { ascending: true }),
        supabase.from('lobbies').select('*').order('created_at', { ascending: false }).limit(1).single(),
        supabase.from('matches').select('*, match_players (*)').order('match_date', { ascending: false }),
        supabase.from('draw_history').select('*').order('draw_date', { ascending: false }),
        supabase.from('settings').select('*'),
        supabase.from('announcements').select('*').eq('is_active', true).order('created_at', { ascending: false })
      ])
      
      if (playersData) setPlayers(playersData)
      if (rankTiersData) setRankTiers(rankTiersData)
      if (seasonsData) {
        setSeasons(seasonsData)
        const active = seasonsData.find(s => s.is_active)
        setActiveSeason(active || null)
      }
      if (mapsData) setMaps(mapsData)
      if (lobbyData) {
        setLobby(lobbyData)
        
        const { data: lobbyPlayersData } = await supabase
          .from('lobby_players')
          .select('*')
          .eq('lobby_id', lobbyData.id)
          .order('joined_at', { ascending: true })
        
        if (lobbyPlayersData) setLobbyPlayers(lobbyPlayersData)
      }
      if (matchesData) setMatches(matchesData)
      if (drawHistoryData) setDrawHistory(drawHistoryData)
      if (settingsData) {
        const settingsObj: Record<string, string> = {}
        settingsData.forEach(s => {
          settingsObj[s.key] = s.value
        })
        setSettings(settingsObj)
      }
      if (announcementsData) setAnnouncements(announcementsData)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }, [supabase])
  
  // Fetch data when supabase is initialized
  useEffect(() => {
    if (supabase) {
      refreshData()
    }
  }, [supabase, refreshData])
  
  // Real-time subscriptions
  useEffect(() => {
    if (!supabase) return
    
    const channel = supabase
      .channel('realtime-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, () => {
        refreshPlayers()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lobby_players' }, () => {
        refreshLobby()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lobbies' }, () => {
        refreshLobby()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches' }, () => {
        refreshMatches()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, () => {
        refreshData()
      })
      .subscribe()
    
    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, refreshPlayers, refreshLobby, refreshMatches, refreshData])
  
  return (
    <AppContext.Provider
      value={{
        players,
        rankTiers,
        seasons,
        activeSeason,
        maps,
        lobby,
        lobbyPlayers,
        matches,
        drawHistory,
        settings,
        announcements,
        isAdmin,
        setIsAdmin,
        loading,
        supabase,
        refreshData,
        refreshPlayers,
        refreshLobby,
        refreshMatches
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
