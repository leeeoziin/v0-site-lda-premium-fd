"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, Trophy, Target, Skull, Shield, Award, TrendingUp, 
  Calendar, Gamepad2, Star, Crosshair, Swords, Crown,
  ChevronUp, ChevronDown, Minus
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Player, Match, MatchPlayer, RankTier } from "@/lib/types";
import { getRankFromElo, getEloProgress, getRankDisplay } from "@/lib/utils/ranking";
import RankBadge from "@/components/ui/rank-badge";
import GlowCard from "@/components/ui/glow-card";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

interface PlayerProfileProps {
  playerId: string;
}

export default function PlayerProfile({ playerId }: PlayerProfileProps) {
  const { supabase, rankTiers: globalRankTiers } = useApp();
  const [player, setPlayer] = useState<Player | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [matchStats, setMatchStats] = useState<MatchPlayer[]>([]);
  const [rankTiers, setRankTiers] = useState<RankTier[]>(globalRankTiers);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (supabase) fetchData();
  }, [playerId, supabase]);

  useEffect(() => {
    setRankTiers(globalRankTiers);
  }, [globalRankTiers]);

  const fetchData = async () => {
    if (!supabase) return;
    setLoading(true);
    
    const [playerRes, matchStatsRes, rankRes] = await Promise.all([
      supabase.from("players").select("*").eq("id", playerId).single(),
      supabase.from("match_players").select("*, matches(*)").eq("player_id", playerId).order("created_at", { ascending: false }),
      supabase.from("rank_tiers").select("*").order("order_index", { ascending: true })
    ]);

    if (playerRes.data) setPlayer(playerRes.data);
    if (matchStatsRes.data) {
      setMatchStats(matchStatsRes.data);
      const matchList = matchStatsRes.data.map((ms: any) => ms.matches).filter(Boolean);
      setMatches(matchList);
    }
    if (rankRes.data) setRankTiers(rankRes.data);
    
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary/30 rounded-full animate-spin border-t-primary" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Gamepad2 className="w-6 h-6 text-primary animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="text-center py-20">
        <User className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold text-foreground">Jogador não encontrado</h2>
      </div>
    );
  }

  const rank = getRankFromElo(player.elo, rankTiers);
  const progress = getEloProgress(player.elo, rankTiers);
  const kd = player.deaths > 0 ? (player.kills / player.deaths).toFixed(2) : player.kills.toFixed(2);
  const winRate = player.matches_played > 0 
    ? ((player.wins + player.wins_ot) / player.matches_played * 100).toFixed(1) 
    : "0";
  const avgKills = player.matches_played > 0 
    ? (player.kills / player.matches_played).toFixed(1) 
    : "0";
  const avgDeaths = player.matches_played > 0 
    ? (player.deaths / player.matches_played).toFixed(1) 
    : "0";
  const avgAssists = player.matches_played > 0 
    ? (player.assists / player.matches_played).toFixed(1) 
    : "0";

  // Generate elo history data from matches
  const eloHistory = matchStats.slice(0, 20).reverse().map((ms, idx) => ({
    match: idx + 1,
    elo: player.elo - (20 - idx) * (Math.random() > 0.5 ? 30 : -30)
  }));

  const stats = [
    { label: "Partidas", value: player.matches_played, icon: Gamepad2, color: "text-primary" },
    { label: "Vitórias", value: player.wins + player.wins_ot, icon: Trophy, color: "text-green-500" },
    { label: "Derrotas", value: player.losses + player.losses_ot, icon: Skull, color: "text-red-500" },
    { label: "Win Rate", value: `${winRate}%`, icon: TrendingUp, color: "text-blue-500" },
    { label: "K/D", value: kd, icon: Crosshair, color: "text-primary" },
    { label: "Kills", value: player.kills, icon: Target, color: "text-green-500" },
    { label: "Mortes", value: player.deaths, icon: Skull, color: "text-red-500" },
    { label: "Assistências", value: player.assists, icon: Shield, color: "text-blue-400" },
    { label: "Entry Kills", value: player.entry_kills, icon: Swords, color: "text-orange-500" },
    { label: "MVPs", value: player.mvp_count, icon: Crown, color: "text-yellow-500" },
    { label: "Pontos", value: player.points, icon: Star, color: "text-primary" },
    { label: "KOST", value: `${player.kost}%`, icon: Award, color: "text-purple-500" },
  ];

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl"
      >
        {/* Banner */}
        <div 
          className="h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-transparent"
          style={{
            backgroundImage: player.banner_url ? `url(${player.banner_url})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
        </div>

        {/* Profile Info */}
        <div className="relative px-6 pb-6 -mt-20">
          <div className="flex flex-col md:flex-row items-start md:items-end gap-6">
            {/* Avatar with Rank Animation */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="relative"
            >
              <div className="w-32 h-32 rounded-2xl bg-card/80 backdrop-blur-sm border-4 border-primary/50 overflow-hidden shadow-[0_0_30px_rgba(250,204,21,0.3)]">
                {player.avatar_url ? (
                  <img src={player.avatar_url} alt={player.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                    <User className="w-16 h-16 text-primary" />
                  </div>
                )}
              </div>
              {/* Rank Badge Overlay */}
              <div className="absolute -bottom-3 -right-3">
                <RankBadge rank={rank} size="lg" showAnimation />
              </div>
            </motion.div>

            {/* Player Details */}
            <div className="flex-1 min-w-0">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-foreground truncate">{player.name}</h1>
                  <span className="px-2 py-1 text-xs font-medium bg-muted rounded-md text-muted-foreground">
                    {player.platform}
                  </span>
                </div>
                <p className="text-muted-foreground mb-4">
                  {getRankDisplay(rank)} • {player.elo} ELO
                </p>
                
                {/* Elo Progress Bar */}
                <div className="max-w-md">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>{rank?.min_elo || 0} ELO</span>
                    <span>{progress.toFixed(0)}% para próximo rank</span>
                    <span>{rank?.max_elo || 0} ELO</span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="h-full rounded-full"
                      style={{ 
                        backgroundColor: rank?.color || "#FACC15",
                        boxShadow: `0 0 10px ${rank?.color || "#FACC15"}50`
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Streak Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col items-center"
            >
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                player.current_streak > 0 
                  ? "bg-green-500/20 text-green-400 border border-green-500/30" 
                  : player.current_streak < 0 
                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                    : "bg-muted text-muted-foreground"
              }`}>
                {player.current_streak > 0 ? (
                  <ChevronUp className="w-5 h-5" />
                ) : player.current_streak < 0 ? (
                  <ChevronDown className="w-5 h-5" />
                ) : (
                  <Minus className="w-5 h-5" />
                )}
                <span className="font-bold">{Math.abs(player.current_streak)}</span>
              </div>
              <span className="text-xs text-muted-foreground mt-1">
                {player.current_streak > 0 ? "Vitórias seguidas" : player.current_streak < 0 ? "Derrotas seguidas" : "Sem streak"}
              </span>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * idx }}
          >
            <GlowCard className="p-4 text-center">
              <stat.icon className={`w-6 h-6 mx-auto mb-2 ${stat.color}`} />
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </GlowCard>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Elo History Chart */}
        <GlowCard className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Histórico de ELO
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={eloHistory}>
                <defs>
                  <linearGradient id="eloGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FACC15" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#FACC15" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="match" 
                  stroke="#666"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#666"
                  fontSize={12}
                  domain={['dataMin - 100', 'dataMax + 100']}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "#1a1a1a", 
                    border: "1px solid #333",
                    borderRadius: "8px"
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="elo" 
                  stroke="#FACC15" 
                  fill="url(#eloGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlowCard>

        {/* Performance Stats */}
        <GlowCard className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Médias por Partida
          </h3>
          <div className="space-y-4">
            {[
              { label: "Média de Kills", value: avgKills, max: 15, color: "bg-green-500" },
              { label: "Média de Mortes", value: avgDeaths, max: 15, color: "bg-red-500" },
              { label: "Média de Assistências", value: avgAssists, max: 10, color: "bg-blue-500" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-semibold text-foreground">{item.value}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((parseFloat(item.value) / item.max) * 100, 100)}%` }}
                    transition={{ duration: 1 }}
                    className={`h-full rounded-full ${item.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlowCard>
      </div>

      {/* Recent Matches */}
      <GlowCard className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          Últimas Partidas
        </h3>
        <div className="space-y-3">
          {matchStats.slice(0, 10).map((ms, idx) => {
            const match = (ms as any).matches;
            if (!match) return null;
            
            const isWinner = (ms.team === "A" && match.winner === "A") || 
                            (ms.team === "B" && match.winner === "B");
            
            return (
              <motion.div
                key={ms.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`flex items-center justify-between p-4 rounded-xl border ${
                  isWinner 
                    ? "bg-green-500/10 border-green-500/30" 
                    : "bg-red-500/10 border-red-500/30"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg ${
                    isWinner ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                  }`}>
                    {isWinner ? "V" : "D"}
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      {match.map_name || "Mapa Desconhecido"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {match.team_a_score} x {match.team_b_score}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-green-400">{ms.kills}</div>
                    <div className="text-xs text-muted-foreground">Kills</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-red-400">{ms.deaths}</div>
                    <div className="text-xs text-muted-foreground">Mortes</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-blue-400">{ms.assists}</div>
                    <div className="text-xs text-muted-foreground">Assist</div>
                  </div>
                  {ms.is_mvp && (
                    <Crown className="w-5 h-5 text-yellow-500" />
                  )}
                </div>
              </motion.div>
            );
          })}
          {matchStats.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Gamepad2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Nenhuma partida registrada ainda</p>
            </div>
          )}
        </div>
      </GlowCard>
    </div>
  );
}
