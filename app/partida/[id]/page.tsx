"use client";

import { use, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Trophy, Swords, Users, Crown, Calendar, MapPin, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import { Match, MatchPlayer } from "@/lib/types";
import Navbar from "@/components/layout/navbar";
import ParticleBackground from "@/components/ui/particle-background";
import GlowCard from "@/components/ui/glow-card";
import { AppProvider, useApp } from "@/components/providers/app-provider";

function MatchContent({ id }: { id: string }) {
  const { supabase } = useApp();
  const [match, setMatch] = useState<Match | null>(null);
  const [players, setPlayers] = useState<MatchPlayer[]>([]);
  const [loading, setLoading] = useState(true);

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
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="w-16 h-16 border-4 border-primary/30 rounded-full animate-spin border-t-primary" />
        </div>
      </main>
    );
  }

  if (!match) {
    return (
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-foreground">Partida nao encontrada</h1>
          <Link href="/partidas" className="text-primary hover:underline mt-4 inline-block">
            Voltar para partidas
          </Link>
        </div>
      </main>
    );
  }

  const teamAPlayers = players.filter(p => p.team === 'team_a');
  const teamBPlayers = players.filter(p => p.team === 'team_b');
  const isTeamAWinner = match.winner === 'team_a';

  return (
    <main className="container mx-auto px-4 pt-24 pb-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <Link 
          href="/partidas"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para partidas
        </Link>

        <GlowCard className="p-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className={`flex-1 text-center ${isTeamAWinner ? 'order-1' : 'order-3 md:order-1'}`}>
              <h2 className={`text-2xl font-bold ${isTeamAWinner ? 'text-primary' : 'text-muted-foreground'}`}>
                {match.team_a_name}
              </h2>
              <p className="text-sm text-muted-foreground">{match.team_a_side}</p>
              {isTeamAWinner && (
                <div className="flex items-center justify-center gap-2 mt-2 text-primary">
                  <Trophy className="w-5 h-5" />
                  <span>Vencedor</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-4 order-2">
              <span className={`text-5xl font-bold ${isTeamAWinner ? 'text-primary' : 'text-muted-foreground'}`}>
                {match.team_a_score}
              </span>
              <Swords className="w-8 h-8 text-muted-foreground" />
              <span className={`text-5xl font-bold ${!isTeamAWinner ? 'text-primary' : 'text-muted-foreground'}`}>
                {match.team_b_score}
              </span>
            </div>

            <div className={`flex-1 text-center ${!isTeamAWinner ? 'order-3' : 'order-3'}`}>
              <h2 className={`text-2xl font-bold ${!isTeamAWinner ? 'text-primary' : 'text-muted-foreground'}`}>
                {match.team_b_name}
              </h2>
              <p className="text-sm text-muted-foreground">{match.team_b_side}</p>
              {!isTeamAWinner && (
                <div className="flex items-center justify-center gap-2 mt-2 text-primary">
                  <Trophy className="w-5 h-5" />
                  <span>Vencedor</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 mt-8 pt-8 border-t border-border/30">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span>{match.map_name}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{new Date(match.match_date).toLocaleDateString('pt-BR')}</span>
            </div>
            {match.is_overtime && (
              <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-sm">
                Overtime
              </span>
            )}
            {match.mvp_name && (
              <div className="flex items-center gap-2 text-primary">
                <Crown className="w-4 h-4" />
                <span>MVP: {match.mvp_name}</span>
              </div>
            )}
          </div>
        </GlowCard>

        {match.screenshot_url && (
          <GlowCard className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <ImageIcon className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">Screenshot da Partida</h3>
            </div>
            <img 
              src={match.screenshot_url} 
              alt="Screenshot da partida"
              className="w-full rounded-lg border border-border/30"
            />
          </GlowCard>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <GlowCard className={`p-6 ${isTeamAWinner ? 'border-primary/30' : ''}`}>
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">{match.team_a_name}</h3>
            </div>
            <div className="space-y-3">
              {teamAPlayers.map(player => (
                <div 
                  key={player.id}
                  className={`flex items-center justify-between p-3 rounded-lg bg-background/50 ${player.is_mvp ? 'border border-primary/50' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    {player.is_mvp && <Crown className="w-4 h-4 text-primary" />}
                    <span className="font-medium">{player.player_name}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{player.kills} K</span>
                    <span>{player.deaths} D</span>
                    <span>{player.assists} A</span>
                    <span className="text-primary font-medium">
                      {player.deaths > 0 ? (player.kills / player.deaths).toFixed(2) : player.kills.toFixed(2)} K/D
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </GlowCard>

          <GlowCard className={`p-6 ${!isTeamAWinner ? 'border-primary/30' : ''}`}>
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">{match.team_b_name}</h3>
            </div>
            <div className="space-y-3">
              {teamBPlayers.map(player => (
                <div 
                  key={player.id}
                  className={`flex items-center justify-between p-3 rounded-lg bg-background/50 ${player.is_mvp ? 'border border-primary/50' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    {player.is_mvp && <Crown className="w-4 h-4 text-primary" />}
                    <span className="font-medium">{player.player_name}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{player.kills} K</span>
                    <span>{player.deaths} D</span>
                    <span>{player.assists} A</span>
                    <span className="text-primary font-medium">
                      {player.deaths > 0 ? (player.kills / player.deaths).toFixed(2) : player.kills.toFixed(2)} K/D
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </GlowCard>
        </div>
      </motion.div>
    </main>
  );
}

export default function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <AppProvider>
      <div className="min-h-screen bg-background">
        <ParticleBackground />
        <Navbar />
        <MatchContent id={id} />
      </div>
    </AppProvider>
  );
}
