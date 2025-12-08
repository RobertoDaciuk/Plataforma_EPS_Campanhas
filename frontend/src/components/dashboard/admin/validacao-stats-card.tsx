"use client";

import { motion } from "framer-motion";
import { CheckCircle2, XCircle, AlertTriangle, Clock, TrendingUp, FileCheck } from "lucide-react";

interface ValidacaoStatsCardProps {
  validacao: {
    taxaValidacao: number;
    totalProcessados: number;
    validado: number;
    rejeitado: number;
    conflito_manual: number;
    em_analise: number;
    revalidado: number;
    topMotivosRejeicao: Array<{
      motivo: string;
      quantidade: number;
    }>;
  };
}

export function ValidacaoStatsCard({ validacao }: ValidacaoStatsCardProps) {
  const {
    taxaValidacao,
    totalProcessados,
    validado,
    rejeitado,
    conflito_manual,
    em_analise,
    revalidado,
    topMotivosRejeicao,
  } = validacao;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="rounded-xl sm:rounded-2xl border border-border/40 bg-card/80 p-4 sm:p-6 shadow-sm backdrop-blur-sm"
    >
      {/* Header */}
      <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
        <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-green-100 dark:bg-green-900/30 flex-shrink-0">
          <FileCheck className="h-5 w-5 sm:h-6 sm:w-6 text-green-600 dark:text-green-400" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-foreground">Estatísticas de Validação</h3>
          <p className="text-xs sm:text-sm text-muted-foreground">Últimos 30 dias</p>
        </div>
      </div>

      {/* Taxa de Validação - Destaque */}
      <div className="mb-4 sm:mb-6 p-3 sm:p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Taxa de Validação</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">
              {taxaValidacao.toFixed(1)}%
            </p>
          </div>
          <TrendingUp className="h-8 w-8 sm:h-10 sm:w-10 text-green-500/50" />
        </div>
      </div>

      {/* Grid de Métricas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
            <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-green-500 flex-shrink-0" />
            <span className="truncate">Validadas</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-foreground break-words">
            {validado.toLocaleString("pt-BR")}
          </p>
        </div>

        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
            <XCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-500 flex-shrink-0" />
            <span className="truncate">Rejeitadas</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-foreground break-words">
            {rejeitado.toLocaleString("pt-BR")}
          </p>
        </div>

        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
            <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-yellow-500 flex-shrink-0" />
            <span className="truncate">Em Análise</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-foreground break-words">
            {em_analise.toLocaleString("pt-BR")}
          </p>
        </div>

        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
            <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-orange-500 flex-shrink-0" />
            <span className="truncate">Conflitos</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-foreground break-words">
            {conflito_manual.toLocaleString("pt-BR")}
          </p>
        </div>

        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
            <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-500 flex-shrink-0" />
            <span className="truncate">Revalidadas</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-foreground break-words">
            {revalidado.toLocaleString("pt-BR")}
          </p>
        </div>

        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
            <FileCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary flex-shrink-0" />
            <span className="truncate">Total</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-foreground break-words">
            {totalProcessados.toLocaleString("pt-BR")}
          </p>
        </div>
      </div>

      {/* Top Motivos de Rejeição */}
      {topMotivosRejeicao.length > 0 && (
        <div className="border-t border-border/30 pt-4 sm:pt-6">
          <h4 className="text-sm sm:text-base font-semibold text-foreground mb-3 sm:mb-4">
            Principais Motivos de Rejeição
          </h4>
          <div className="space-y-2">
            {topMotivosRejeicao.map((motivo, idx) => {
              const porcentagem = totalProcessados > 0 ? (motivo.quantidade / totalProcessados) * 100 : 0;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * idx }}
                  className="space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-muted-foreground truncate flex-1 pr-2">{motivo.motivo}</span>
                    <span className="font-semibold text-foreground whitespace-nowrap">
                      {motivo.quantidade} ({porcentagem.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-1.5 sm:h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${porcentagem}%` }}
                      transition={{ delay: 0.1 * idx + 0.2, duration: 0.5 }}
                      className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}

