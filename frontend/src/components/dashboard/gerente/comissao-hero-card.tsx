/**
 * ============================================================================
 * COMPONENT: COMISSÃO HERO CARD
 * ============================================================================
 * 
 * Card de destaque com informações financeiras do gerente.
 * Hero section com glassmorphism e gradiente roxo.
 * 
 * @module DashboardGerente
 * ============================================================================
 */
"use client";

import { motion } from "framer-motion";
import { DollarSign, TrendingUp, Calendar, History } from "lucide-react";
import { formatarDataBR } from "@/lib/timezone";
import type { Comissao } from "@/types/dashboard-gerente";

interface ComissaoHeroCardProps {
  comissao: Comissao;
}

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const numberFormatter = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 0,
});

const pontosFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function ComissaoHeroCard({ comissao }: ComissaoHeroCardProps) {
  const formatarData = (data: Date | string | undefined | null) => {
    if (!data) return "—";
    return formatarDataBR(data, "dd 'de' MMMM");
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-purple-500/20 bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-800 p-4 sm:p-6 md:p-8 shadow-xl sm:shadow-2xl shadow-purple-500/20"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

      {/* Glassmorphism Overlay */}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl" />

      {/* Content (Mobile-First) */}
      <div className="relative z-10 space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl sm:rounded-2xl bg-white/10 backdrop-blur-sm flex-shrink-0">
              <DollarSign className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-purple-200">Pontos da Gerência</p>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white truncate">Pontos Disponíveis</h3>
            </div>
          </div>

          {comissao.proximoPagamento && (
            <div className="flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/10 px-3 sm:px-4 py-1.5 sm:py-2 backdrop-blur-sm">
              <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-purple-200 flex-shrink-0" />
              <span className="text-xs sm:text-sm font-semibold text-white truncate">
                Próximo: {formatarData(comissao.proximoPagamento.data)}
              </span>
            </div>
          )}
        </div>

        {/* Valor Principal - PONTOS (Mobile-First) */}
        <div className="space-y-1 sm:space-y-2">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white drop-shadow-lg break-words"
          >
            {pontosFormatter.format(comissao.pendente)} <span className="text-2xl sm:text-3xl">pts</span>
          </motion.h2>
        </div>

        {/* Métricas Secundárias (Mobile-First) */}
        <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-3">
          {/* Próximo Pagamento */}
          {comissao.proximoPagamento && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="rounded-xl sm:rounded-2xl bg-white/10 p-3 sm:p-4 backdrop-blur-sm"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
                <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-purple-300 flex-shrink-0" />
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-purple-300 truncate">
                  Próximo Pagamento
                </p>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-white break-words">
                {currencyFormatter.format(comissao.proximoPagamento.valor)}
              </p>
            </motion.div>
          )}

          {/* Histórico 30 Dias */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="rounded-xl sm:rounded-2xl bg-white/10 p-3 sm:p-4 backdrop-blur-sm"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
              <History className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-purple-300 flex-shrink-0" />
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-purple-300 truncate">
                Recebido (30 dias)
              </p>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white break-words">
              {currencyFormatter.format(comissao.historico30Dias)}
            </p>
          </motion.div>

          {/* Pontos Pendentes da Equipe */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="rounded-xl sm:rounded-2xl bg-white/10 p-3 sm:p-4 backdrop-blur-sm"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
              <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-purple-300 flex-shrink-0" />
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-purple-300 truncate">
                Pontos Pendentes
              </p>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white break-words">
              {pontosFormatter.format(comissao.valorComissaoPendente)} <span className="text-sm sm:text-base">pts</span>
            </p>
            <p className="text-[10px] sm:text-xs text-purple-200 mt-1 line-clamp-2">
              Vendas validadas aguardando conclusão de cartela
            </p>
          </motion.div>
        </div>
      </div>

      {/* Glow Effect */}
      <div className="absolute -bottom-12 -right-12 h-64 w-64 rounded-full bg-purple-400/20 blur-3xl" />
      <div className="absolute -top-12 -left-12 h-64 w-64 rounded-full bg-indigo-400/20 blur-3xl" />
    </motion.div>
  );
}
