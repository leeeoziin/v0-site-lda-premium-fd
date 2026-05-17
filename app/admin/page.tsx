"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield } from "lucide-react";
import AdminLogin from "@/components/admin/admin-login";
import AdminPanel from "@/components/admin/admin-panel";
import Navbar from "@/components/layout/navbar";
import ParticleBackground from "@/components/ui/particle-background";
import { AppProvider } from "@/components/providers/app-provider";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const auth = sessionStorage.getItem("lda_admin_auth");
    if (auth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = () => {
    sessionStorage.setItem("lda_admin_auth", "true");
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("lda_admin_auth");
    setIsAuthenticated(false);
  };

  return (
    <AppProvider>
      <div className="min-h-screen bg-background">
        <ParticleBackground />
        <Navbar />
        <main className="container mx-auto px-4 pt-24 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-2">
              <Shield className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-bold text-foreground">
                Painel Administrativo
              </h1>
            </div>
            <p className="text-muted-foreground">
              Gerencie todos os aspectos do LDA Lobby Premium
            </p>
          </motion.div>

          {isAuthenticated ? (
            <AdminPanel onLogout={handleLogout} />
          ) : (
            <AdminLogin onLogin={handleLogin} />
          )}
        </main>
      </div>
    </AppProvider>
  );
}
