"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Wallet, TrendingUp, DollarSign, Lock, Info, X } from "lucide-react";

interface SaldoCardProps {
  saldo: {
    disponivel: number;
    reservado: number;
    total: number;
    ganhosMes: number;
  };
}

export function SaldoCard({ saldo }: SaldoCardProps) {
  const { disponivel, reservado, total, ganhosMes } = saldo;
  const [tooltipAberto, setTooltipAberto] = useState<string | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: "spring" }}
      className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-br from-primary/10 via-primary/5 to-background
                 border border-primary/20 shadow-xl sm:shadow-2xl shadow-primary/10"
    >
      {/* Efeito de brilho animado */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent 
                      animate-shimmer" />
      
      <div className="relative p-4 sm:p-6 md:p-8">
        {/* Grid de Cards (Mobile-First) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Total de Pontos */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-primary/10 border border-primary/20 relative"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
                <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
                <span className="text-xs font-medium text-primary truncate">Total de Pontos</span>
              </div>
              <button
                onClick={() => setTooltipAberto(tooltipAberto === "total" ? null : "total")}
                className="flex-shrink-0 ml-1 p-1 touch-manipulation"
                aria-label="Informações sobre Total de Pontos"
              >
                <Info className="w-3.5 h-3.5 text-primary/50 active:text-primary transition-colors" />
              </button>
            </div>
            {tooltipAberto === "total" && (
              <div className="absolute bottom-full left-0 right-0 mb-2 z-[100] bg-popover text-popover-foreground text-xs rounded-lg p-2 shadow-lg border animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-start justify-between gap-2">
                  <p>Total de pontos já pagos desde o início</p>
                  <button
                    onClick={() => setTooltipAberto(null)}
                    className="flex-shrink-0 p-0.5 touch-manipulation"
                    aria-label="Fechar"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
            <p className="text-xl sm:text-2xl font-bold text-primary break-words">
              {Math.floor(total).toLocaleString("pt-BR")} pts
            </p>
          </motion.div>

          {/* Pontos Disponíveis */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-success/10 border border-success/20 relative"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
                <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-success flex-shrink-0" />
                <span className="text-xs font-medium text-success truncate">Pontos Disponíveis</span>
              </div>
              <button
                onClick={() => setTooltipAberto(tooltipAberto === "disponivel" ? null : "disponivel")}
                className="flex-shrink-0 ml-1 p-1 touch-manipulation"
                aria-label="Informações sobre Pontos Disponíveis"
              >
                <Info className="w-3.5 h-3.5 text-success/50 active:text-success transition-colors" />
              </button>
            </div>
            {tooltipAberto === "disponivel" && (
              <div className="absolute bottom-full left-0 right-0 mb-2 z-[100] bg-popover text-popover-foreground text-xs rounded-lg p-2 shadow-lg border animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-start justify-between gap-2">
                  <p>Total de pontos liberados para pagamento</p>
                  <button
                    onClick={() => setTooltipAberto(null)}
                    className="flex-shrink-0 p-0.5 touch-manipulation"
                    aria-label="Fechar"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
            <p className="text-xl sm:text-2xl font-bold text-success break-words">
              {Math.floor(disponivel).toLocaleString("pt-BR")} pts
            </p>
          </motion.div>

          {/* Pontos Pendentes */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-warning/10 border border-warning/20 relative"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
                <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-warning flex-shrink-0" />
                <span className="text-xs font-medium text-warning truncate">Pontos Pendentes</span>
              </div>
              <button
                onClick={() => setTooltipAberto(tooltipAberto === "pendente" ? null : "pendente")}
                className="flex-shrink-0 ml-1 p-1 touch-manipulation"
                aria-label="Informações sobre Pontos Pendentes"
              >
                <Info className="w-3.5 h-3.5 text-warning/50 active:text-warning transition-colors" />
              </button>
            </div>
            {tooltipAberto === "pendente" && (
              <div className="absolute bottom-full left-0 right-0 mb-2 z-[100] bg-popover text-popover-foreground text-xs rounded-lg p-2 shadow-lg border animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-start justify-between gap-2">
                  <p>Vendas validadas aguardando conclusão de cartela</p>
                  <button
                    onClick={() => setTooltipAberto(null)}
                    className="flex-shrink-0 p-0.5 touch-manipulation"
                    aria-label="Fechar"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
            <p className="text-xl sm:text-2xl font-bold text-warning break-words">
              {Math.floor(reservado).toLocaleString("pt-BR")} pts
            </p>
          </motion.div>

          {/* Ganhos do Mês */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-primary/10 border border-primary/20 relative"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
                <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
                <span className="text-xs font-medium text-primary truncate">Neste mês</span>
              </div>
              <button
                onClick={() => setTooltipAberto(tooltipAberto === "mes" ? null : "mes")}
                className="flex-shrink-0 ml-1 p-1 touch-manipulation"
                aria-label="Informações sobre Ganhos do Mês"
              >
                <Info className="w-3.5 h-3.5 text-primary/50 active:text-primary transition-colors" />
              </button>
            </div>
            {tooltipAberto === "mes" && (
              <div className="absolute bottom-full left-0 right-0 mb-2 z-[100] bg-popover text-popover-foreground text-xs rounded-lg p-2 shadow-lg border animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-start justify-between gap-2">
                  <p>Pontos conquistados no mês atual</p>
                  <button
                    onClick={() => setTooltipAberto(null)}
                    className="flex-shrink-0 p-0.5 touch-manipulation"
                    aria-label="Fechar"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
            <p className="text-xl sm:text-2xl font-bold text-primary break-words">
              {Math.floor(ganhosMes).toLocaleString("pt-BR")} pts
            </p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
