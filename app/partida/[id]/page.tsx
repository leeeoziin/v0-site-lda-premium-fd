"use client";

import { use, useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Trophy, Swords, Users, Crown, Calendar, MapPin, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Match, MatchPlayer } from "@/lib/types";
import Navbar from "@/components/layout/navbar";
import ParticleBackground from "@/components/ui/particle-background";
import GlowCard from "@/components/ui/glow-card";
import { AppProvider } from "@/components/providers/app-provider";

export default function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [match, setMatch] = useState<Match | null>(null);
  const [players, setPlayers] = useState<MatchPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  
  const supabase = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return createClient();
  }, []);

  useEffect(() => {
    if (supabase) fetchMatch();
  }, [id, supabase]);

  const fetchMatch = async () => {
    if (!supabase) return;
    const [matchRes, playersRes] = await Promise.all([
      supabase.from("matches").select("*").eq("id", id).single(),
      supabase.from("match_players").select("*").eq("match_id", id)
    ]);

    if (matchRes.data) setMatch(matchRes.data);
    if (playersRes.data) setPlayers(playersRes.data);
    setLoading(false);
  };

  if (loading) {
    return (
      <AppProvider>
        <div className="min-h-screen bg-background">
          <ParticleBackground />
          <Navbar />
          <main className="container mx-auto px-4 pt-24 pb-12">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="w-16 h-16 border-4 border-primary/30 rounded-full animate-spin border-t-primary" />
            </div>
          </main>
        </div>
      </AppProvider>
    );
  }

  if (!match) {
    return (
      <AppProvider>
        <div className="min-h-screen bg-background">
          <ParticleBackground />
          <Navbar />
          <main className="container mx-auto px-4 pt-24 pb-12">
            <div className="text-center py-20">
              <h2 className="text-xl font-semibold text-foreground">Partida não encontrada</h2>
            </div>
          </main>
        </div>
      </AppProvider>
    );
  }

  const teamAPlayers = players.filter(p => p.team === "A");
  const teamBPlayers = players.filter(p => p.team === "B");
  const mvp = players.find(p => p.is_mvp);

  return (
    <AppProvider>
      <div className="min-h-screen bg-background">
        <ParticleBackground />
        <Navbar />
        <main className="container mx-auto px-4 pt-24 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Link 
              href="/partidas"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar às Partidas
            </Link>
          </motion.div>

          {/* Match Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <GlowCard className="p-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                {/* Team A */}
                <div className="flex-1 text-center md:text-right">
                  <h3 className="text-xl font-bold text-foreground mb-2">{match.team_a_name}</h3>
                  <div className={`text-5xl font-black ${
                    match.winner === "A" ? "text-green-400" : "text-muted-foreground"
                  }`}>
                    {match.team_a_score}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {match.team_a_side === "ATK" ? "ATAQUE" : "DEFESA"}
                  </div>
                </div>

                {/* VS Badge */}
                <div className="flex flex-col items-center">
                  <div className="text-3xl font-black text-primary">VS</div>
                  <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {match.map_name}
                  </div>
                  {match.is_overtime && (
                    <span className="mt-2 px-3 py-1 bg-orange-500/20 text-orange-400 text-xs rounded-full">
                      OVERTIME
                    </span>
                  )}
                </div>

                {/* Team B */}
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-xl font-bold text-foreground mb-2">{match.team_b_name}</h3>
                  <div className={`text-5xl font-black ${
                    match.winner === "B" ? "text-green-400" : "text-muted-foreground"
                  }`}>
                    {match.team_b_score}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {match.team_b_side === "ATK" ? "ATAQUE" : "DEFESA"}
                  </div>
                </div>
              </div>

              {/* Match Info */}
              <div className="flex flex-wrap items-center justify-center gap-4 mt-6 pt-6 border-t border-border">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  {new Date(match.match_date).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  })}
                </div>
                {mvp && (
                  <div className="flex items-center gap-2 text-sm">
                    <Crown className="w-4 h-4 text-yellow-500" />
                    <span className="text-muted-foreground">MVP:</span>
                    <span className="font-semibold text-yellow-400">{mvp.player_name}</span>
                  </div>
                )}
              </div>
            </GlowCard>
          </motion.div>

          {/* Screenshot */}
          {match.screenshot_url && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-8"
            >
              <GlowCard className="p-4">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-primary" />
                  Screenshot da Partida
                </h3>
                <img 
                  src={match.screenshot_url} 
                  alt="Screenshot da partida"
                  className="w-full rounded-xl border border-border"
                />
              </GlowCard>
            </motion.div>
          )}

          {/* Teams Stats */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Team A */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <GlowCard className={`p-6 ${match.winner === "A" ? "border-green-500/50" : ""}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    {match.team_a_name}
                  </h3>
                  {match.winner === "A" && (
                    <Trophy className="w-5 h-5 text-green-400" />
                  )}
                </div>
                <div className="space-y-3">
                  {teamAPlayers.map((player) => (
                    <div 
                      key={player.id}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        player.is_mvp ? "bg-yellow-500/10 border border-yellow-500/30" : "bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {player.is_mvp && <Crown className="w-4 h-4 text-yellow-500" />}
                        <Link 
                          href={player.player_id ? `/jogador/${player.player_id}` : "#"}
                          className="font-medium text-foreground hover:text-primary transition-colors"
                        >
                          {player.player_name}
                        </Link>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-green-400">{player.kills}K</span>
                        <span className="text-red-400">{player.deaths}D</span>
                        <span className="text-blue-400">{player.assists}A</span>
                        <span className="text-primary font-semibold">
                          {player.deaths > 0 ? (player.kills / player.deaths).toFixed(2) : player.kills.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </GlowCard>
            </motion.div>

            {/* Team B */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <GlowCard className={`p-6 ${match.winner === "B" ? "border-green-500/50" : ""}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    {match.team_b_name}
                  </h3>
                  {match.winner === "B" && (
                    <Trophy className="w-5 h-5 text-green-400" />
                  )}
                </div>
                <div className="space-y-3">
                  {teamBPlayers.map((player) => (
                    <div 
                      key={player.id}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        player.is_mvp ? "bg-yellow-500/10 border border-yellow-500/30" : "bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {player.is_mvp && <Crown className="w-4 h-4 text-yellow-500" />}
                        <Link 
                          href={player.player_id ? `/jogador/${player.player_id}` : "#"}
                          className="font-medium text-foreground hover:text-primary transition-colors"
                        >
                          {player.player_name}
                        </Link>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-green-400">{player.kills}K</span>
                        <span className="text-red-400">{player.deaths}D</span>
                        <span className="text-blue-400">{player.assists}A</span>
                        <span className="text-primary font-semibold">
                          {player.deaths > 0 ? (player.kills / player.deaths).toFixed(2) : player.kills.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </GlowCard>
            </motion.div>
          </div>
        </main>
      </div>
    </AppProvider>
  );
}
