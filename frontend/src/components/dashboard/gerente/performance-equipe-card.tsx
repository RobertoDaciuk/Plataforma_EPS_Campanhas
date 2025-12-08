/**
 * ============================================================================
 * COMPONENT: PERFORMANCE EQUIPE CARD
 * ============================================================================
 * 
 * Card com métricas agregadas da performance da equipe.
 * Inclui sparkline de crescimento e métricas principais.
 * 
 * @module DashboardGerente
 * ============================================================================
 */
"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Users, Trophy, Target } from "lucide-react";
import type { Performance } from "@/types/dashboard-gerente";

interface PerformanceEquipeCardProps {
  performance: Performance;
}

const numberFormatter = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function PerformanceEquipeCard({ performance }: PerformanceEquipeCardProps) {
  const crescimentoPositivo = performance.crescimentoSemana >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="rounded-xl sm:rounded-2xl border border-border/40 bg-card/80 p-4 sm:p-6 shadow-sm backdrop-blur-sm"
    >
      {/* Header (Mobile-First) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4 sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-blue-100 dark:bg-blue-900/30 flex-shrink-0">
            <Target className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-semibold text-foreground">Performance da Equipe</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">Métricas consolidadas</p>
          </div>
        </div>

        {/* Badge de Crescimento (Mobile-First) */}
        <div
          className={`flex items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 flex-shrink-0 ${
            crescimentoPositivo
              ? "bg-emerald-100 dark:bg-emerald-900/30"
              : "bg-rose-100 dark:bg-rose-900/30"
          }`}
        >
          {crescimentoPositivo ? (
            <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-600 dark:text-rose-400 flex-shrink-0" />
          )}
          <span
            className={`text-xs sm:text-sm font-bold whitespace-nowrap ${
              crescimentoPositivo
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {crescimentoPositivo ? "+" : ""}
            {percentFormatter.format(performance.crescimentoSemana / 100)}
          </span>
        </div>
      </div>

      {/* Grid de Métricas (Mobile-First) */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-3">
        {/* Total de Pontos */}
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
            <Trophy className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate">Total de Pontos</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-foreground break-words">
            {numberFormatter.format(performance.totalPontosEquipe)}
          </p>
          <p className="text-[10px] sm:text-xs text-muted-foreground">Pontos acumulados</p>
        </div>

        {/* Média por Vendedor */}
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
            <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate">Média / Vendedor</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-foreground break-words">
            {numberFormatter.format(performance.mediaVendedorAtivo)}
          </p>
          <p className="text-[10px] sm:text-xs text-muted-foreground">Pontos por ativo</p>
        </div>

        {/* Cartelas Completas */}
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
            <Target className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate">Cartelas Completas</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-foreground break-words">
            {numberFormatter.format(performance.cartelasCompletas)}
          </p>
          <p className="text-[10px] sm:text-xs text-muted-foreground">Total conquistado</p>
        </div>
      </div>

      {/* Sparkline (Mini Gráfico) - Mobile-First */}
      <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-border/30">
        <p className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3">
          Evolução (últimos 30 dias)
        </p>
        <div className="flex items-end justify-between gap-0.5 sm:gap-1 h-12 sm:h-16">
          {performance.evolucaoTemporal.slice(-30).map((item, index) => {
            const maxPontos = Math.max(...performance.evolucaoTemporal.slice(-30).map((e) => e.pontos));
            const altura = maxPontos > 0 ? (item.pontos / maxPontos) * 100 : 0;
            return (
              <motion.div
                key={index}
                initial={{ height: 0 }}
                animate={{ height: `${altura}%` }}
                transition={{ delay: index * 0.01, duration: 0.3 }}
                className="flex-1 bg-gradient-to-t from-blue-600 to-blue-400 dark:from-blue-500 dark:to-blue-300 rounded-t-sm min-h-[2px] hover:opacity-80 transition-opacity"
                title={`${item.pontos} pontos em ${new Date(item.data).toLocaleDateString("pt-BR")}`}
              />
            );
          })}
        </div>
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>-30d</span>
          <span>Hoje</span>
        </div>
      </div>
    </motion.div>
  );
}
