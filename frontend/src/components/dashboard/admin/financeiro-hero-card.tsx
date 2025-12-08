"use client";

import { motion } from "framer-motion";
import { DollarSign, TrendingUp, TrendingDown, Wallet, Lock, FileText } from "lucide-react";
import { formatarBRL } from "@/lib/utils";

interface FinanceiroHeroCardProps {
  financeiro: {
    totalPagoMesAtual: number;
    totalPagoMesAnterior: number;
    crescimentoFinanceiro: number;
    saldoDisponivel: number;
    saldoReservado: number;
    lotesPendentes: number;
    lotesPagosMes: number;
    relatoriosPendentes: number;
  };
}

export function FinanceiroHeroCard({ financeiro }: FinanceiroHeroCardProps) {
  const {
    totalPagoMesAtual,
    totalPagoMesAnterior,
    crescimentoFinanceiro,
    saldoDisponivel,
    saldoReservado,
    lotesPendentes,
    lotesPagosMes,
    relatoriosPendentes,
  } = financeiro;

  const crescimentoPositivo = crescimentoFinanceiro >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-4 sm:p-6 md:p-8 shadow-xl sm:shadow-2xl shadow-blue-500/20"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
      
      {/* Glassmorphism Overlay */}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl" />

      {/* Content */}
      <div className="relative z-10 space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl sm:rounded-2xl bg-white/10 backdrop-blur-sm flex-shrink-0">
              <DollarSign className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-blue-200">Financeiro</p>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white truncate">Visão Geral</h3>
            </div>
          </div>
          
          {/* Badge de Crescimento */}
          <div className={`flex items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 backdrop-blur-sm flex-shrink-0 ${
            crescimentoPositivo ? "bg-emerald-500/20" : "bg-rose-500/20"
          }`}>
            {crescimentoPositivo ? (
              <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white flex-shrink-0" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white flex-shrink-0" />
            )}
            <span className="text-xs sm:text-sm font-semibold text-white whitespace-nowrap">
              {crescimentoPositivo ? "+" : ""}{crescimentoFinanceiro.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Valor Principal */}
        <div className="space-y-1 sm:space-y-2">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white drop-shadow-lg break-words"
          >
            {formatarBRL(totalPagoMesAtual)}
          </motion.h2>
          <p className="text-xs sm:text-sm text-blue-200">
            Total pago neste mês
          </p>
        </div>

        {/* Métricas Secundárias (Mobile-First) */}
        <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Saldo Disponível */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="rounded-xl sm:rounded-2xl bg-white/10 p-3 sm:p-4 backdrop-blur-sm"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
              <Wallet className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-300 flex-shrink-0" />
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-blue-300 truncate">
                Saldo Disponível
              </p>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white break-words">
              {formatarBRL(saldoDisponivel)}
            </p>
          </motion.div>

          {/* Saldo Reservado */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="rounded-xl sm:rounded-2xl bg-white/10 p-3 sm:p-4 backdrop-blur-sm"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
              <Lock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-300 flex-shrink-0" />
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-blue-300 truncate">
                Saldo Reservado
              </p>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white break-words">
              {formatarBRL(saldoReservado)}
            </p>
          </motion.div>

          {/* Lotes Pendentes */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="rounded-xl sm:rounded-2xl bg-white/10 p-3 sm:p-4 backdrop-blur-sm"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
              <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-300 flex-shrink-0" />
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-blue-300 truncate">
                Lotes Pendentes
              </p>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white break-words">
              {lotesPendentes}
            </p>
            <p className="text-[10px] sm:text-xs text-blue-200 mt-1">
              {relatoriosPendentes} relatórios
            </p>
          </motion.div>

          {/* Lotes Pagos (Mês) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="rounded-xl sm:rounded-2xl bg-white/10 p-3 sm:p-4 backdrop-blur-sm"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
              <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-300 flex-shrink-0" />
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-blue-300 truncate">
                Lotes Pagos (Mês)
              </p>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white break-words">
              {lotesPagosMes}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Glow Effect */}
      <div className="absolute -bottom-12 -right-12 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="absolute -top-12 -left-12 h-64 w-64 rounded-full bg-indigo-400/20 blur-3xl" />
    </motion.div>
  );
}

