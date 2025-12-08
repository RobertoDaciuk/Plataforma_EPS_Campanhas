"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Target, Trophy, TrendingUp, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { getImageUrl } from "@/lib/image-url";
import AnalyticsModal from "@/components/admin/campanhas/AnalyticsModal";

interface TopCampanhasCardProps {
  topCampanhas: Array<{
    id: string;
    titulo: string;
    imagemUrl: string | null;
    totalVendas: number;
    ativa: boolean;
  }>;
}

export function TopCampanhasCard({ topCampanhas }: TopCampanhasCardProps) {
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [campanhaSelecionada, setCampanhaSelecionada] = useState<{
    id: string;
    titulo: string;
  } | null>(null);

  // Debug: Log dos dados recebidos
  if (process.env.NODE_ENV === "development") {
    console.log("[TopCampanhasCard] Dados recebidos:", {
      topCampanhas,
      isArray: Array.isArray(topCampanhas),
      length: topCampanhas?.length,
      type: typeof topCampanhas,
    });
  }

  const handleOpenAnalytics = (campanha: { id: string; titulo: string }) => {
    setCampanhaSelecionada(campanha);
    setAnalyticsOpen(true);
  };

  // Verificar se topCampanhas é válido e não está vazio
  if (!topCampanhas || !Array.isArray(topCampanhas) || topCampanhas.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="rounded-xl sm:rounded-2xl border border-border/40 bg-card/80 p-6 sm:p-8 text-center shadow-sm backdrop-blur-sm"
      >
        <Target className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-muted-foreground/30" />
        <p className="text-sm sm:text-base text-muted-foreground">
          Nenhuma campanha encontrada
        </p>
      </motion.div>
    );
  }

  // Filtrar campanhas inválidas (sem id ou titulo)
  const campanhasValidas = topCampanhas.filter(
    (c) => c && c.id && c.titulo && typeof c.totalVendas === "number"
  );

  // Se após filtrar não houver campanhas válidas, mostrar estado vazio
  if (campanhasValidas.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="rounded-xl sm:rounded-2xl border border-border/40 bg-card/80 p-6 sm:p-8 text-center shadow-sm backdrop-blur-sm"
      >
        <Target className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-muted-foreground/30" />
        <p className="text-sm sm:text-base text-muted-foreground">
          Nenhuma campanha encontrada
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="rounded-xl sm:rounded-2xl border border-border/40 bg-card/80 p-4 sm:p-6 shadow-sm backdrop-blur-sm"
    >
      <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
        <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-primary/10 flex-shrink-0">
          <Trophy className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-foreground">Top Campanhas</h3>
          <p className="text-xs sm:text-sm text-muted-foreground">Por número de vendas validadas</p>
        </div>
      </div>

      <div className="space-y-3 sm:space-y-4">
        {campanhasValidas.map((campanha, idx) => (
          <motion.div
            key={campanha.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * idx }}
            onClick={() => handleOpenAnalytics({ id: campanha.id, titulo: campanha.titulo })}
            className="p-3 sm:p-4 rounded-xl border border-border/30 bg-card/50 hover:bg-card/80 transition-all duration-300 group cursor-pointer"
          >
              <div className="flex items-center gap-3 sm:gap-4">
                {/* Imagem ou Ícone */}
                <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-lg sm:rounded-xl overflow-hidden bg-muted flex-shrink-0">
                  {campanha.imagemUrl ? (
                    <Image
                      src={getImageUrl(campanha.imagemUrl)}
                      alt={campanha.titulo}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground/50" />
                    </div>
                  )}
                </div>

                {/* Conteúdo */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="text-sm sm:text-base font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                      {campanha.titulo}
                    </h4>
                    {idx < 3 && (
                      <span className="text-lg sm:text-xl flex-shrink-0">
                        {idx === 0 ? "🥇" : idx === 1 ? "🥈" : "🥉"}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-success" />
                      <span className="text-xs sm:text-sm font-semibold text-success">
                        {campanha.totalVendas.toLocaleString("pt-BR")} vendas
                      </span>
                    </div>
                    {campanha.ativa && (
                      <span className="px-2 py-0.5 rounded-full bg-success/10 text-success text-[10px] sm:text-xs font-medium">
                        Ativa
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
        ))}
      </div>

      {/* Modal de Analytics - Renderizado via Portal para aparecer sobre todo o conteúdo */}
      {typeof window !== "undefined" && campanhaSelecionada && createPortal(
        <AnalyticsModal
          isOpen={analyticsOpen}
          onClose={() => {
            setAnalyticsOpen(false);
            setCampanhaSelecionada(null);
          }}
          campanhaId={campanhaSelecionada.id}
          campanhaTitulo={campanhaSelecionada.titulo}
        />,
        document.body
      )}
    </motion.div>
  );
}

