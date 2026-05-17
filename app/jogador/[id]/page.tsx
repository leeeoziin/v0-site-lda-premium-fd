"use client";

import { use } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, User } from "lucide-react";
import Link from "next/link";
import PlayerProfile from "@/components/profile/player-profile";
import Navbar from "@/components/layout/navbar";
import ParticleBackground from "@/components/ui/particle-background";
import { AppProvider } from "@/components/providers/app-provider";

export default function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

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
              href="/ranking"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar ao Ranking
            </Link>
          </motion.div>

          <PlayerProfile playerId={id} />
        </main>
      </div>
    </AppProvider>
  );
}
