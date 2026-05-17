'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useApp } from '@/components/providers/app-provider'
import { createClient } from '@/lib/supabase/client'
import { GlowCard } from '@/components/ui/glow-card'
import { RankBadge } from '@/components/ui/rank-badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { getPlayerRank, getRankDisplayName } from '@/lib/utils/ranking'
import { 
  Users, 
  Swords, 
  Map, 
  Settings, 
  Trophy,
  Bell,
  LogOut,
  Plus,
  Minus,
  Save,
  Trash2,
  Edit,
  Search,
  RefreshCw,
  Calendar,
  Link as LinkIcon,
  Shield,
  Target,
  Clock
} from 'lucide-react'
import { cn } from '@/lib/utils'

type AdminTab = 'players' | 'matches' | 'lobby' | 'maps' | 'seasons' | 'ranks' | 'announcements' | 'settings'

export function AdminPanel() {
  const { 
    players, 
    matches, 
    maps, 
    seasons, 
    rankTiers,
    announcements,
    lobby, 
    lobbyPlayers, 
    settings,
    isAdmin, 
    setIsAdmin,
    refreshData,
    refreshLobby
  } = useApp()
  
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<AdminTab>('players')
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  const supabase = useMemo(() => {
    if (typeof window === 'undefined') return null
    return createClient()
  }, [])
  
  const handleLogout = () => {
    setIsAdmin(false)
    router.push('/')
  }
  
  if (!isAdmin) {
    router.push('/admin/login')
    return null
  }
  
  const tabs = [
    { id: 'players' as const, label: 'Jogadores', icon: Users },
    { id: 'matches' as const, label: 'Partidas', icon: Swords },
    { id: 'lobby' as const, label: 'Lobby', icon: Target },
    { id: 'maps' as const, label: 'Mapas', icon: Map },
    { id: 'seasons' as const, label: 'Temporadas', icon: Calendar },
    { id: 'ranks' as const, label: 'Ranks', icon: Trophy },
    { id: 'announcements' as const, label: 'Avisos', icon: Bell },
    { id: 'settings' as const, label: 'Config', icon: Settings },
  ]
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            Painel Administrativo
          </h1>
          <p className="text-muted-foreground">Gerencie todos os dados da plataforma</p>
        </div>
        <Button variant="outline" onClick={handleLogout} className="text-red-500 border-red-500/30">
          <LogOut className="w-4 h-4 mr-2" />
          Sair
        </Button>
      </div>
      
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 p-2 rounded-lg bg-secondary/50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* Content */}
      <div className="min-h-[600px]">
        {activeTab === 'players' && (
          <PlayersTab 
            players={players} 
            rankTiers={rankTiers}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            refreshData={refreshData}
          />
        )}
        
        {activeTab === 'matches' && (
          <MatchesTab 
            matches={matches}
            players={players}
            maps={maps}
            refreshData={refreshData}
          />
        )}
        
        {activeTab === 'lobby' && (
          <LobbyTab 
            lobby={lobby}
            lobbyPlayers={lobbyPlayers}
            players={players}
            refreshLobby={refreshLobby}
          />
        )}
        
        {activeTab === 'maps' && (
          <MapsTab maps={maps} refreshData={refreshData} />
        )}
        
        {activeTab === 'seasons' && (
          <SeasonsTab seasons={seasons} refreshData={refreshData} />
        )}
        
        {activeTab === 'ranks' && (
          <RanksTab rankTiers={rankTiers} refreshData={refreshData} />
        )}
        
        {activeTab === 'announcements' && (
          <AnnouncementsTab announcements={announcements} refreshData={refreshData} />
        )}
        
        {activeTab === 'settings' && (
          <SettingsTab settings={settings} lobby={lobby} refreshData={refreshData} />
        )}
      </div>
    </div>
  )
}

// Players Tab Component
function PlayersTab({ players, rankTiers, searchTerm, setSearchTerm, refreshData }: any) {
  const [editingPlayer, setEditingPlayer] = useState<any>(null)
  const [showAddPlayer, setShowAddPlayer] = useState(false)
  const [newPlayer, setNewPlayer] = useState({ name: '', platform: 'PC', elo: 1000 })
  const supabase = createClient()
  
  const filteredPlayers = players.filter((p: any) => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  )
  
  const handleSavePlayer = async (player: any) => {
    await supabase
      .from('players')
      .update({
        name: player.name,
        kills: player.kills,
        deaths: player.deaths,
        assists: player.assists,
        elo: player.elo,
        wins: player.wins,
        wins_ot: player.wins_ot,
        losses: player.losses,
        losses_ot: player.losses_ot,
        mvp_count: player.mvp_count,
        points: player.points,
        entry_kills: player.entry_kills,
        current_streak: player.current_streak
      })
      .eq('id', player.id)
    
    setEditingPlayer(null)
    await refreshData()
  }
  
  const handleAddPlayer = async () => {
    if (!newPlayer.name) return
    
    await supabase.from('players').insert({
      name: newPlayer.name,
      platform: newPlayer.platform,
      elo: newPlayer.elo
    })
    
    setNewPlayer({ name: '', platform: 'PC', elo: 1000 })
    setShowAddPlayer(false)
    await refreshData()
  }
  
  const handleDeletePlayer = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este jogador?')) return
    
    await supabase.from('players').delete().eq('id', id)
    await refreshData()
  }
  
  const incrementStat = (field: string, amount: number) => {
    if (!editingPlayer) return
    setEditingPlayer({ 
      ...editingPlayer, 
      [field]: Math.max(0, (editingPlayer[field] || 0) + amount) 
    })
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar jogador..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-secondary border-border"
          />
        </div>
        <Button onClick={() => setShowAddPlayer(true)} className="bg-primary text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" />
          Adicionar Jogador
        </Button>
      </div>
      
      {/* Add Player Form */}
      {showAddPlayer && (
        <GlowCard>
          <h3 className="font-semibold text-foreground mb-4">Novo Jogador</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Nome"
              value={newPlayer.name}
              onChange={(e) => setNewPlayer({ ...newPlayer, name: e.target.value })}
              className="bg-secondary"
            />
            <select
              value={newPlayer.platform}
              onChange={(e) => setNewPlayer({ ...newPlayer, platform: e.target.value })}
              className="bg-secondary border border-border rounded-lg px-3"
            >
              <option value="PC">PC</option>
              <option value="PSN">PSN</option>
              <option value="Xbox">Xbox</option>
            </select>
            <Input
              type="number"
              placeholder="ELO inicial"
              value={newPlayer.elo}
              onChange={(e) => setNewPlayer({ ...newPlayer, elo: parseInt(e.target.value) || 1000 })}
              className="bg-secondary"
            />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowAddPlayer(false)}>Cancelar</Button>
            <Button onClick={handleAddPlayer} className="bg-primary text-primary-foreground">
              <Save className="w-4 h-4 mr-2" />
              Salvar
            </Button>
          </div>
        </GlowCard>
      )}
      
      {/* Players List */}
      <GlowCard>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Jogador</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">ELO</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Kills</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Mortes</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Assist</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Vitorias</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Derrotas</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">MVPs</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Acoes</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlayers.map((player: any) => {
                const rank = getPlayerRank(player.elo, rankTiers)
                const isEditing = editingPlayer?.id === player.id
                const displayPlayer = isEditing ? editingPlayer : player
                
                return (
                  <tr key={player.id} className="border-b border-border/50 hover:bg-secondary/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {rank && (
                          <RankBadge rank={rank.name} tier={rank.tier} color={rank.color} size="sm" showAnimation={false} />
                        )}
                        <div>
                          <p className="font-medium text-foreground">{player.name}</p>
                          <p className="text-xs text-muted-foreground">{player.platform}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('elo', -10)}>
                            <Minus className="w-3 h-3" />
                          </Button>
                          <Input
                            type="number"
                            value={displayPlayer.elo}
                            onChange={(e) => setEditingPlayer({ ...editingPlayer, elo: parseInt(e.target.value) || 0 })}
                            className="w-20 h-8 text-center bg-secondary"
                          />
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('elo', 10)}>
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <span className="font-bold text-primary">{displayPlayer.elo}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('kills', -1)}>
                            <Minus className="w-3 h-3" />
                          </Button>
                          <Input
                            type="number"
                            value={displayPlayer.kills}
                            onChange={(e) => setEditingPlayer({ ...editingPlayer, kills: parseInt(e.target.value) || 0 })}
                            className="w-16 h-8 text-center bg-secondary"
                          />
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('kills', 1)}>
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-green-500">{displayPlayer.kills}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('deaths', -1)}>
                            <Minus className="w-3 h-3" />
                          </Button>
                          <Input
                            type="number"
                            value={displayPlayer.deaths}
                            onChange={(e) => setEditingPlayer({ ...editingPlayer, deaths: parseInt(e.target.value) || 0 })}
                            className="w-16 h-8 text-center bg-secondary"
                          />
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('deaths', 1)}>
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-red-500">{displayPlayer.deaths}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('assists', -1)}>
                            <Minus className="w-3 h-3" />
                          </Button>
                          <Input
                            type="number"
                            value={displayPlayer.assists}
                            onChange={(e) => setEditingPlayer({ ...editingPlayer, assists: parseInt(e.target.value) || 0 })}
                            className="w-16 h-8 text-center bg-secondary"
                          />
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('assists', 1)}>
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-blue-500">{displayPlayer.assists}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('wins', -1)}>
                            <Minus className="w-3 h-3" />
                          </Button>
                          <Input
                            type="number"
                            value={displayPlayer.wins}
                            onChange={(e) => setEditingPlayer({ ...editingPlayer, wins: parseInt(e.target.value) || 0 })}
                            className="w-16 h-8 text-center bg-secondary"
                          />
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('wins', 1)}>
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-foreground">{displayPlayer.wins + displayPlayer.wins_ot}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('losses', -1)}>
                            <Minus className="w-3 h-3" />
                          </Button>
                          <Input
                            type="number"
                            value={displayPlayer.losses}
                            onChange={(e) => setEditingPlayer({ ...editingPlayer, losses: parseInt(e.target.value) || 0 })}
                            className="w-16 h-8 text-center bg-secondary"
                          />
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('losses', 1)}>
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-foreground">{displayPlayer.losses + displayPlayer.losses_ot}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('mvp_count', -1)}>
                            <Minus className="w-3 h-3" />
                          </Button>
                          <Input
                            type="number"
                            value={displayPlayer.mvp_count}
                            onChange={(e) => setEditingPlayer({ ...editingPlayer, mvp_count: parseInt(e.target.value) || 0 })}
                            className="w-16 h-8 text-center bg-secondary"
                          />
                          <Button size="sm" variant="ghost" onClick={() => incrementStat('mvp_count', 1)}>
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-yellow-500">{displayPlayer.mvp_count}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {isEditing ? (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => setEditingPlayer(null)}>
                              Cancelar
                            </Button>
                            <Button size="sm" className="bg-green-600" onClick={() => handleSavePlayer(editingPlayer)}>
                              <Save className="w-3 h-3" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => setEditingPlayer({ ...player })}>
                              <Edit className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleDeletePlayer(player.id)}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </GlowCard>
    </div>
  )
}

// Matches Tab Component
function MatchesTab({ matches, players, maps, refreshData }: any) {
  const [showAddMatch, setShowAddMatch] = useState(false)
  const [editingMatch, setEditingMatch] = useState<any>(null)
  const supabase = createClient()
  
  const [newMatch, setNewMatch] = useState({
    map_id: '',
    map_name: '',
    team_a_score: 0,
    team_b_score: 0,
    is_overtime: false,
    mvp_name: '',
    screenshot_url: '',
    status: 'completed',
    match_date: new Date().toISOString().split('T')[0]
  })
  
  const handleAddMatch = async () => {
    const selectedMap = maps.find((m: any) => m.id === newMatch.map_id)
    
    const { data: season } = await supabase
      .from('seasons')
      .select('id')
      .eq('is_active', true)
      .single()
    
    const winner = newMatch.team_a_score > newMatch.team_b_score ? 'A' : 'B'
    
    await supabase.from('matches').insert({
      season_id: season?.id,
      map_id: newMatch.map_id || null,
      map_name: selectedMap?.name || newMatch.map_name,
      team_a_score: newMatch.team_a_score,
      team_b_score: newMatch.team_b_score,
      is_overtime: newMatch.is_overtime,
      winner,
      mvp_name: newMatch.mvp_name,
      screenshot_url: newMatch.screenshot_url,
      status: newMatch.status,
      match_date: newMatch.match_date
    })
    
    setNewMatch({
      map_id: '',
      map_name: '',
      team_a_score: 0,
      team_b_score: 0,
      is_overtime: false,
      mvp_name: '',
      screenshot_url: '',
      status: 'completed',
      match_date: new Date().toISOString().split('T')[0]
    })
    setShowAddMatch(false)
    await refreshData()
  }
  
  const handleUpdateMatch = async (match: any) => {
    const winner = match.team_a_score > match.team_b_score ? 'A' : 
                   match.team_b_score > match.team_a_score ? 'B' : null
    
    await supabase
      .from('matches')
      .update({
        team_a_score: match.team_a_score,
        team_b_score: match.team_b_score,
        is_overtime: match.is_overtime,
        winner,
        mvp_name: match.mvp_name,
        screenshot_url: match.screenshot_url,
        status: match.status
      })
      .eq('id', match.id)
    
    setEditingMatch(null)
    await refreshData()
  }
  
  const handleDeleteMatch = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta partida?')) return
    
    await supabase.from('matches').delete().eq('id', id)
    await refreshData()
  }
  
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setShowAddMatch(true)} className="bg-primary text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" />
          Adicionar Partida
        </Button>
      </div>
      
      {showAddMatch && (
        <GlowCard>
          <h3 className="font-semibold text-foreground mb-4">Nova Partida</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <select
              value={newMatch.map_id}
              onChange={(e) => setNewMatch({ ...newMatch, map_id: e.target.value })}
              className="bg-secondary border border-border rounded-lg px-3 py-2"
            >
              <option value="">Selecione o mapa</option>
              {maps.filter((m: any) => m.is_active).map((map: any) => (
                <option key={map.id} value={map.id}>{map.name}</option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="Time A"
                value={newMatch.team_a_score}
                onChange={(e) => setNewMatch({ ...newMatch, team_a_score: parseInt(e.target.value) || 0 })}
                className="bg-secondary"
              />
              <span className="text-muted-foreground">x</span>
              <Input
                type="number"
                placeholder="Time B"
                value={newMatch.team_b_score}
                onChange={(e) => setNewMatch({ ...newMatch, team_b_score: parseInt(e.target.value) || 0 })}
                className="bg-secondary"
              />
            </div>
            <Input
              placeholder="MVP"
              value={newMatch.mvp_name}
              onChange={(e) => setNewMatch({ ...newMatch, mvp_name: e.target.value })}
              className="bg-secondary"
            />
            <Input
              type="date"
              value={newMatch.match_date}
              onChange={(e) => setNewMatch({ ...newMatch, match_date: e.target.value })}
              className="bg-secondary"
            />
            <Input
              placeholder="URL da Screenshot"
              value={newMatch.screenshot_url}
              onChange={(e) => setNewMatch({ ...newMatch, screenshot_url: e.target.value })}
              className="bg-secondary"
            />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newMatch.is_overtime}
                onChange={(e) => setNewMatch({ ...newMatch, is_overtime: e.target.checked })}
              />
              <span className="text-sm text-muted-foreground">Overtime</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowAddMatch(false)}>Cancelar</Button>
            <Button onClick={handleAddMatch} className="bg-primary text-primary-foreground">
              <Save className="w-4 h-4 mr-2" />
              Salvar
            </Button>
          </div>
        </GlowCard>
      )}
      
      <GlowCard>
        <div className="space-y-3">
          {matches.slice(0, 20).map((match: any) => (
            <div key={match.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border">
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">{new Date(match.match_date).toLocaleDateString('pt-BR')}</p>
                  <p className="font-medium text-foreground">{match.map_name || 'Sem mapa'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn('text-xl font-bold', match.winner === 'A' ? 'text-primary' : 'text-foreground')}>
                    {match.team_a_score}
                  </span>
                  <span className="text-muted-foreground">x</span>
                  <span className={cn('text-xl font-bold', match.winner === 'B' ? 'text-primary' : 'text-foreground')}>
                    {match.team_b_score}
                  </span>
                </div>
                {match.is_overtime && (
                  <span className="px-2 py-1 rounded text-xs bg-yellow-500/20 text-yellow-500">OT</span>
                )}
                {match.mvp_name && (
                  <span className="text-sm text-primary">MVP: {match.mvp_name}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" onClick={() => setEditingMatch({ ...match })}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleDeleteMatch(match.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </GlowCard>
      
      {editingMatch && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur flex items-center justify-center z-50 p-4">
          <GlowCard className="w-full max-w-lg">
            <h3 className="font-semibold text-foreground mb-4">Editar Partida</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={editingMatch.team_a_score}
                  onChange={(e) => setEditingMatch({ ...editingMatch, team_a_score: parseInt(e.target.value) || 0 })}
                  className="bg-secondary"
                />
                <span className="text-muted-foreground">x</span>
                <Input
                  type="number"
                  value={editingMatch.team_b_score}
                  onChange={(e) => setEditingMatch({ ...editingMatch, team_b_score: parseInt(e.target.value) || 0 })}
                  className="bg-secondary"
                />
              </div>
              <Input
                placeholder="MVP"
                value={editingMatch.mvp_name || ''}
                onChange={(e) => setEditingMatch({ ...editingMatch, mvp_name: e.target.value })}
                className="bg-secondary"
              />
              <Input
                placeholder="URL da Screenshot"
                value={editingMatch.screenshot_url || ''}
                onChange={(e) => setEditingMatch({ ...editingMatch, screenshot_url: e.target.value })}
                className="bg-secondary"
              />
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingMatch.is_overtime}
                  onChange={(e) => setEditingMatch({ ...editingMatch, is_overtime: e.target.checked })}
                />
                <span className="text-sm text-muted-foreground">Overtime</span>
              </label>
              <select
                value={editingMatch.status}
                onChange={(e) => setEditingMatch({ ...editingMatch, status: e.target.value })}
                className="w-full bg-secondary border border-border rounded-lg px-3 py-2"
              >
                <option value="pending">Pendente</option>
                <option value="in_progress">Em Andamento</option>
                <option value="completed">Finalizada</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setEditingMatch(null)}>Cancelar</Button>
              <Button onClick={() => handleUpdateMatch(editingMatch)} className="bg-primary text-primary-foreground">
                <Save className="w-4 h-4 mr-2" />
                Salvar
              </Button>
            </div>
          </GlowCard>
        </div>
      )}
    </div>
  )
}

// Lobby Tab Component
function LobbyTab({ lobby, lobbyPlayers, players, refreshLobby }: any) {
  const supabase = createClient()
  const [playerToAdd, setPlayerToAdd] = useState('')
  
  const handleRemovePlayer = async (playerName: string) => {
    if (!lobby) return
    await supabase
      .from('lobby_players')
      .delete()
      .eq('lobby_id', lobby.id)
      .eq('player_name', playerName)
    await refreshLobby()
  }
  
  const handleAddPlayerToLobby = async () => {
    if (!lobby || !playerToAdd) return
    
    const existingPlayer = players.find((p: any) => 
      p.name.toLowerCase() === playerToAdd.toLowerCase()
    )
    
    await supabase.from('lobby_players').insert({
      lobby_id: lobby.id,
      player_id: existingPlayer?.id,
      player_name: playerToAdd,
      platform: existingPlayer?.platform || 'PC',
      is_reserve: false
    })
    
    setPlayerToAdd('')
    await refreshLobby()
  }
  
  const handleUpdateLobby = async (updates: any) => {
    if (!lobby) return
    await supabase
      .from('lobbies')
      .update(updates)
      .eq('id', lobby.id)
    await refreshLobby()
  }
  
  const handleResetLobby = async () => {
    if (!lobby || !confirm('Tem certeza que deseja resetar o lobby?')) return
    
    await supabase
      .from('lobby_players')
      .delete()
      .eq('lobby_id', lobby.id)
    
    await supabase
      .from('lobbies')
      .update({ status: 'open' })
      .eq('id', lobby.id)
    
    await refreshLobby()
  }
  
  const regularPlayers = lobbyPlayers.filter((p: any) => !p.is_reserve)
  const reservePlayers = lobbyPlayers.filter((p: any) => p.is_reserve)
  
  return (
    <div className="space-y-6">
      <GlowCard>
        <h3 className="font-semibold text-foreground mb-4">Configuracoes do Lobby</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-sm text-muted-foreground">Status</label>
            <select
              value={lobby?.status || 'open'}
              onChange={(e) => handleUpdateLobby({ status: e.target.value })}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 mt-1"
            >
              <option value="open">Aberto</option>
              <option value="closed">Fechado</option>
              <option value="in_progress">Em Andamento</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Data/Hora Agendada</label>
            <Input
              type="datetime-local"
              value={lobby?.scheduled_time?.slice(0, 16) || ''}
              onChange={(e) => handleUpdateLobby({ scheduled_time: e.target.value })}
              className="bg-secondary mt-1"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Link do Grupo</label>
            <Input
              placeholder="https://..."
              value={lobby?.group_link || ''}
              onChange={(e) => handleUpdateLobby({ group_link: e.target.value })}
              className="bg-secondary mt-1"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Mensagem do Link</label>
            <Input
              placeholder="Entre no grupo..."
              value={lobby?.group_link_message || ''}
              onChange={(e) => handleUpdateLobby({ group_link_message: e.target.value })}
              className="bg-secondary mt-1"
            />
          </div>
        </div>
        <div className="flex justify-end mt-4">
          <Button variant="outline" className="text-red-500 border-red-500/30" onClick={handleResetLobby}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Resetar Lobby
          </Button>
        </div>
      </GlowCard>
      
      <GlowCard>
        <h3 className="font-semibold text-foreground mb-4">Adicionar Jogador ao Lobby</h3>
        <div className="flex gap-2">
          <Input
            placeholder="Nome do jogador"
            value={playerToAdd}
            onChange={(e) => setPlayerToAdd(e.target.value)}
            className="bg-secondary"
          />
          <Button onClick={handleAddPlayerToLobby} className="bg-primary text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" />
            Adicionar
          </Button>
        </div>
      </GlowCard>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlowCard>
          <h3 className="font-semibold text-foreground mb-4">
            Titulares ({regularPlayers.length}/{lobby?.max_players || 10})
          </h3>
          <div className="space-y-2">
            {regularPlayers.map((lp: any, index: number) => (
              <div key={lp.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-bold text-primary">{index + 1}</span>
                  <div>
                    <p className="font-medium text-foreground">{lp.player_name}</p>
                    <p className="text-xs text-muted-foreground">{lp.platform}</p>
                  </div>
                </div>
                <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleRemovePlayer(lp.player_name)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </GlowCard>
        
        <GlowCard>
          <h3 className="font-semibold text-foreground mb-4">
            Reservas ({reservePlayers.length}/{lobby?.max_reserves || 3})
          </h3>
          <div className="space-y-2">
            {reservePlayers.map((lp: any, index: number) => (
              <div key={lp.id} className="flex items-center justify-between p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-bold text-yellow-500">R{index + 1}</span>
                  <div>
                    <p className="font-medium text-foreground">{lp.player_name}</p>
                    <p className="text-xs text-muted-foreground">{lp.platform}</p>
                  </div>
                </div>
                <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleRemovePlayer(lp.player_name)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </GlowCard>
      </div>
    </div>
  )
}

// Maps Tab Component
function MapsTab({ maps, refreshData }: any) {
  const [newMapName, setNewMapName] = useState('')
  const supabase = createClient()
  
  const handleAddMap = async () => {
    if (!newMapName) return
    await supabase.from('maps').insert({ name: newMapName, is_active: true })
    setNewMapName('')
    await refreshData()
  }
  
  const handleToggleMap = async (id: string, isActive: boolean) => {
    await supabase.from('maps').update({ is_active: !isActive }).eq('id', id)
    await refreshData()
  }
  
  const handleDeleteMap = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este mapa?')) return
    await supabase.from('maps').delete().eq('id', id)
    await refreshData()
  }
  
  return (
    <div className="space-y-4">
      <GlowCard>
        <h3 className="font-semibold text-foreground mb-4">Adicionar Mapa</h3>
        <div className="flex gap-2">
          <Input
            placeholder="Nome do mapa"
            value={newMapName}
            onChange={(e) => setNewMapName(e.target.value)}
            className="bg-secondary"
          />
          <Button onClick={handleAddMap} className="bg-primary text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" />
            Adicionar
          </Button>
        </div>
      </GlowCard>
      
      <GlowCard>
        <h3 className="font-semibold text-foreground mb-4">Mapas ({maps.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {maps.map((map: any) => (
            <div key={map.id} className={cn(
              'flex items-center justify-between p-4 rounded-lg border',
              map.is_active ? 'bg-secondary/50 border-primary/30' : 'bg-secondary/20 border-border opacity-50'
            )}>
              <div className="flex items-center gap-3">
                <Map className="w-5 h-5 text-primary" />
                <span className="font-medium text-foreground">{map.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={() => handleToggleMap(map.id, map.is_active)}
                >
                  {map.is_active ? 'Desativar' : 'Ativar'}
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="text-red-500"
                  onClick={() => handleDeleteMap(map.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </GlowCard>
    </div>
  )
}

// Seasons Tab Component
function SeasonsTab({ seasons, refreshData }: any) {
  const [newSeasonName, setNewSeasonName] = useState('')
  const supabase = createClient()
  
  const handleAddSeason = async () => {
    if (!newSeasonName) return
    await supabase.from('seasons').insert({ name: newSeasonName, is_active: false })
    setNewSeasonName('')
    await refreshData()
  }
  
  const handleActivateSeason = async (id: string) => {
    // Deactivate all seasons first
    await supabase.from('seasons').update({ is_active: false }).neq('id', '')
    // Activate the selected one
    await supabase.from('seasons').update({ is_active: true }).eq('id', id)
    await refreshData()
  }
  
  return (
    <div className="space-y-4">
      <GlowCard>
        <h3 className="font-semibold text-foreground mb-4">Nova Temporada</h3>
        <div className="flex gap-2">
          <Input
            placeholder="Nome da temporada"
            value={newSeasonName}
            onChange={(e) => setNewSeasonName(e.target.value)}
            className="bg-secondary"
          />
          <Button onClick={handleAddSeason} className="bg-primary text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" />
            Criar
          </Button>
        </div>
      </GlowCard>
      
      <GlowCard>
        <h3 className="font-semibold text-foreground mb-4">Temporadas</h3>
        <div className="space-y-3">
          {seasons.map((season: any) => (
            <div key={season.id} className={cn(
              'flex items-center justify-between p-4 rounded-lg border',
              season.is_active ? 'bg-primary/10 border-primary/50' : 'bg-secondary/50 border-border'
            )}>
              <div>
                <p className="font-medium text-foreground">{season.name}</p>
                <p className="text-xs text-muted-foreground">
                  Criada em {new Date(season.created_at).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {season.is_active ? (
                  <span className="px-3 py-1 rounded bg-primary/20 text-primary text-sm font-medium">
                    Ativa
                  </span>
                ) : (
                  <Button size="sm" onClick={() => handleActivateSeason(season.id)}>
                    Ativar
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </GlowCard>
    </div>
  )
}

// Ranks Tab Component
function RanksTab({ rankTiers, refreshData }: any) {
  const [editingRank, setEditingRank] = useState<any>(null)
  const supabase = createClient()
  
  const handleUpdateRank = async () => {
    if (!editingRank) return
    await supabase
      .from('rank_tiers')
      .update({
        min_elo: editingRank.min_elo,
        max_elo: editingRank.max_elo,
        elo_gain_win: editingRank.elo_gain_win,
        elo_gain_win_ot: editingRank.elo_gain_win_ot,
        elo_loss_defeat: editingRank.elo_loss_defeat,
        elo_loss_defeat_ot: editingRank.elo_loss_defeat_ot
      })
      .eq('id', editingRank.id)
    
    setEditingRank(null)
    await refreshData()
  }
  
  // Group ranks by name
  const groupedRanks = rankTiers.reduce((acc: any, rank: any) => {
    if (!acc[rank.name]) acc[rank.name] = []
    acc[rank.name].push(rank)
    return acc
  }, {})
  
  return (
    <div className="space-y-4">
      <GlowCard>
        <h3 className="font-semibold text-foreground mb-4">Configuracao de Ranks</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Configure os pontos de ELO necessarios e ganhos/perdas para cada rank.
        </p>
        
        <div className="space-y-6">
          {Object.entries(groupedRanks).map(([rankName, tiers]: [string, any]) => (
            <div key={rankName} className="p-4 rounded-lg bg-secondary/50">
              <div className="flex items-center gap-3 mb-4">
                <RankBadge
                  rank={rankName}
                  tier={tiers[0]?.tier}
                  color={tiers[0]?.color}
                  size="md"
                  showAnimation={false}
                />
                <h4 className="font-semibold text-foreground">{rankName}</h4>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="px-2 py-2 text-left text-muted-foreground">Tier</th>
                      <th className="px-2 py-2 text-left text-muted-foreground">ELO Min</th>
                      <th className="px-2 py-2 text-left text-muted-foreground">ELO Max</th>
                      <th className="px-2 py-2 text-left text-muted-foreground">+Vitoria</th>
                      <th className="px-2 py-2 text-left text-muted-foreground">+Vitoria OT</th>
                      <th className="px-2 py-2 text-left text-muted-foreground">-Derrota</th>
                      <th className="px-2 py-2 text-left text-muted-foreground">-Derrota OT</th>
                      <th className="px-2 py-2 text-left text-muted-foreground">Acoes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tiers.sort((a: any, b: any) => b.tier - a.tier).map((tier: any) => (
                      <tr key={tier.id} className="border-b border-border/50">
                        <td className="px-2 py-2 font-medium">{tier.tier}</td>
                        <td className="px-2 py-2">{tier.min_elo}</td>
                        <td className="px-2 py-2">{tier.max_elo}</td>
                        <td className="px-2 py-2 text-green-500">+{tier.elo_gain_win}</td>
                        <td className="px-2 py-2 text-green-400">+{tier.elo_gain_win_ot}</td>
                        <td className="px-2 py-2 text-red-500">-{tier.elo_loss_defeat}</td>
                        <td className="px-2 py-2 text-red-400">-{tier.elo_loss_defeat_ot}</td>
                        <td className="px-2 py-2">
                          <Button size="sm" variant="ghost" onClick={() => setEditingRank({ ...tier })}>
                            <Edit className="w-3 h-3" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </GlowCard>
      
      {editingRank && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur flex items-center justify-center z-50 p-4">
          <GlowCard className="w-full max-w-md">
            <h3 className="font-semibold text-foreground mb-4">
              Editar {editingRank.name} {editingRank.tier}
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground">ELO Minimo</label>
                  <Input
                    type="number"
                    value={editingRank.min_elo}
                    onChange={(e) => setEditingRank({ ...editingRank, min_elo: parseInt(e.target.value) || 0 })}
                    className="bg-secondary"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">ELO Maximo</label>
                  <Input
                    type="number"
                    value={editingRank.max_elo}
                    onChange={(e) => setEditingRank({ ...editingRank, max_elo: parseInt(e.target.value) || 0 })}
                    className="bg-secondary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground">Ganho Vitoria</label>
                  <Input
                    type="number"
                    value={editingRank.elo_gain_win}
                    onChange={(e) => setEditingRank({ ...editingRank, elo_gain_win: parseInt(e.target.value) || 0 })}
                    className="bg-secondary"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Ganho Vitoria OT</label>
                  <Input
                    type="number"
                    value={editingRank.elo_gain_win_ot}
                    onChange={(e) => setEditingRank({ ...editingRank, elo_gain_win_ot: parseInt(e.target.value) || 0 })}
                    className="bg-secondary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground">Perda Derrota</label>
                  <Input
                    type="number"
                    value={editingRank.elo_loss_defeat}
                    onChange={(e) => setEditingRank({ ...editingRank, elo_loss_defeat: parseInt(e.target.value) || 0 })}
                    className="bg-secondary"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Perda Derrota OT</label>
                  <Input
                    type="number"
                    value={editingRank.elo_loss_defeat_ot}
                    onChange={(e) => setEditingRank({ ...editingRank, elo_loss_defeat_ot: parseInt(e.target.value) || 0 })}
                    className="bg-secondary"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setEditingRank(null)}>Cancelar</Button>
              <Button onClick={handleUpdateRank} className="bg-primary text-primary-foreground">
                <Save className="w-4 h-4 mr-2" />
                Salvar
              </Button>
            </div>
          </GlowCard>
        </div>
      )}
    </div>
  )
}

// Announcements Tab Component
function AnnouncementsTab({ announcements, refreshData }: any) {
  const [showAdd, setShowAdd] = useState(false)
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '', type: 'info' })
  const supabase = createClient()
  
  const handleAdd = async () => {
    if (!newAnnouncement.title || !newAnnouncement.content) return
    await supabase.from('announcements').insert({
      title: newAnnouncement.title,
      content: newAnnouncement.content,
      type: newAnnouncement.type,
      is_active: true
    })
    setNewAnnouncement({ title: '', content: '', type: 'info' })
    setShowAdd(false)
    await refreshData()
  }
  
  const handleToggle = async (id: string, isActive: boolean) => {
    await supabase.from('announcements').update({ is_active: !isActive }).eq('id', id)
    await refreshData()
  }
  
  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza?')) return
    await supabase.from('announcements').delete().eq('id', id)
    await refreshData()
  }
  
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setShowAdd(true)} className="bg-primary text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" />
          Novo Aviso
        </Button>
      </div>
      
      {showAdd && (
        <GlowCard>
          <h3 className="font-semibold text-foreground mb-4">Novo Aviso</h3>
          <div className="space-y-4">
            <Input
              placeholder="Titulo"
              value={newAnnouncement.title}
              onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
              className="bg-secondary"
            />
            <textarea
              placeholder="Conteudo"
              value={newAnnouncement.content}
              onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 min-h-[100px]"
            />
            <select
              value={newAnnouncement.type}
              onChange={(e) => setNewAnnouncement({ ...newAnnouncement, type: e.target.value })}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2"
            >
              <option value="info">Informacao</option>
              <option value="warning">Aviso</option>
              <option value="success">Sucesso</option>
              <option value="error">Erro</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancelar</Button>
            <Button onClick={handleAdd} className="bg-primary text-primary-foreground">
              <Save className="w-4 h-4 mr-2" />
              Publicar
            </Button>
          </div>
        </GlowCard>
      )}
      
      <GlowCard>
        <h3 className="font-semibold text-foreground mb-4">Avisos Ativos</h3>
        <div className="space-y-3">
          {announcements.map((ann: any) => (
            <div key={ann.id} className={cn(
              'p-4 rounded-lg border',
              ann.is_active ? 'bg-secondary/50 border-primary/30' : 'bg-secondary/20 border-border opacity-50'
            )}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-foreground">{ann.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">{ann.content}</p>
                  <span className={cn(
                    'inline-block mt-2 px-2 py-1 rounded text-xs',
                    ann.type === 'info' && 'bg-blue-500/20 text-blue-500',
                    ann.type === 'warning' && 'bg-yellow-500/20 text-yellow-500',
                    ann.type === 'success' && 'bg-green-500/20 text-green-500',
                    ann.type === 'error' && 'bg-red-500/20 text-red-500'
                  )}>
                    {ann.type}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost" onClick={() => handleToggle(ann.id, ann.is_active)}>
                    {ann.is_active ? 'Desativar' : 'Ativar'}
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleDelete(ann.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlowCard>
    </div>
  )
}

// Settings Tab Component
function SettingsTab({ settings, lobby, refreshData }: any) {
  const [localSettings, setLocalSettings] = useState(settings)
  const supabase = createClient()
  
  const handleSave = async (key: string, value: string) => {
    await supabase.from('settings').upsert({ key, value }, { onConflict: 'key' })
    await refreshData()
  }
  
  return (
    <div className="space-y-6">
      <GlowCard>
        <h3 className="font-semibold text-foreground mb-4">Configuracoes de Pontuacao</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-sm text-muted-foreground">Pontos Vitoria</label>
            <div className="flex gap-2 mt-1">
              <Input
                type="number"
                value={localSettings.points_win || '3'}
                onChange={(e) => setLocalSettings({ ...localSettings, points_win: e.target.value })}
                className="bg-secondary"
              />
              <Button size="sm" onClick={() => handleSave('points_win', localSettings.points_win)}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Pontos Vitoria OT</label>
            <div className="flex gap-2 mt-1">
              <Input
                type="number"
                value={localSettings.points_win_ot || '2'}
                onChange={(e) => setLocalSettings({ ...localSettings, points_win_ot: e.target.value })}
                className="bg-secondary"
              />
              <Button size="sm" onClick={() => handleSave('points_win_ot', localSettings.points_win_ot)}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Pontos Derrota OT</label>
            <div className="flex gap-2 mt-1">
              <Input
                type="number"
                value={localSettings.points_loss_ot || '1'}
                onChange={(e) => setLocalSettings({ ...localSettings, points_loss_ot: e.target.value })}
                className="bg-secondary"
              />
              <Button size="sm" onClick={() => handleSave('points_loss_ot', localSettings.points_loss_ot)}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Pontos Derrota</label>
            <div className="flex gap-2 mt-1">
              <Input
                type="number"
                value={localSettings.points_loss || '0'}
                onChange={(e) => setLocalSettings({ ...localSettings, points_loss: e.target.value })}
                className="bg-secondary"
              />
              <Button size="sm" onClick={() => handleSave('points_loss', localSettings.points_loss)}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </GlowCard>
      
      <GlowCard>
        <h3 className="font-semibold text-foreground mb-4">Configuracoes de ELO</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-sm text-muted-foreground">ELO Vitoria</label>
            <div className="flex gap-2 mt-1">
              <Input
                type="number"
                value={localSettings.elo_gain_win || '100'}
                onChange={(e) => setLocalSettings({ ...localSettings, elo_gain_win: e.target.value })}
                className="bg-secondary"
              />
              <Button size="sm" onClick={() => handleSave('elo_gain_win', localSettings.elo_gain_win)}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">ELO Vitoria OT</label>
            <div className="flex gap-2 mt-1">
              <Input
                type="number"
                value={localSettings.elo_gain_win_ot || '60'}
                onChange={(e) => setLocalSettings({ ...localSettings, elo_gain_win_ot: e.target.value })}
                className="bg-secondary"
              />
              <Button size="sm" onClick={() => handleSave('elo_gain_win_ot', localSettings.elo_gain_win_ot)}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">ELO Derrota</label>
            <div className="flex gap-2 mt-1">
              <Input
                type="number"
                value={localSettings.elo_loss_defeat || '60'}
                onChange={(e) => setLocalSettings({ ...localSettings, elo_loss_defeat: e.target.value })}
                className="bg-secondary"
              />
              <Button size="sm" onClick={() => handleSave('elo_loss_defeat', localSettings.elo_loss_defeat)}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">ELO Derrota OT</label>
            <div className="flex gap-2 mt-1">
              <Input
                type="number"
                value={localSettings.elo_loss_defeat_ot || '30'}
                onChange={(e) => setLocalSettings({ ...localSettings, elo_loss_defeat_ot: e.target.value })}
                className="bg-secondary"
              />
              <Button size="sm" onClick={() => handleSave('elo_loss_defeat_ot', localSettings.elo_loss_defeat_ot)}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </GlowCard>
      
      <GlowCard>
        <h3 className="font-semibold text-foreground mb-4">Outras Configuracoes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted-foreground">Tolerancia (minutos)</label>
            <div className="flex gap-2 mt-1">
              <Input
                type="number"
                value={localSettings.tolerance_minutes || '10'}
                onChange={(e) => setLocalSettings({ ...localSettings, tolerance_minutes: e.target.value })}
                className="bg-secondary"
              />
              <Button size="sm" onClick={() => handleSave('tolerance_minutes', localSettings.tolerance_minutes)}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Senha Admin</label>
            <div className="flex gap-2 mt-1">
              <Input
                type="password"
                value={localSettings.admin_password || ''}
                onChange={(e) => setLocalSettings({ ...localSettings, admin_password: e.target.value })}
                className="bg-secondary"
              />
              <Button size="sm" onClick={() => handleSave('admin_password', localSettings.admin_password)}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </GlowCard>
    </div>
  )
}
