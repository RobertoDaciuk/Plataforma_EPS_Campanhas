/**
 * ============================================================================
 * KPIS GERENTE (Corrigido) - Princípios 1, 3, 4
 * ============================================================================
 *
 * Propósito:
 * Renderiza o grid de KPIs específico para o perfil GERENTE.
 *
 * CORREÇÃO (Princípio 1):
 * - Adicionada verificação defensiva para prevenir erros com valores nulos/indefinidos.
 *
 * @module Dashboard
 * ============================================================================
 */
"use client";

import { motion } from "framer-motion";
import { KpiCard } from "./KpiCard";
import { Users, Files, DollarSign } from "lucide-react";
import { formatarBRL } from "@/lib/utils";

/**
 * Propriedades do KpisGerente.
 */
interface KpisGerenteProps {
  /**
   * Dados buscados do endpoint /api/dashboard/kpis.
   */
  dados: {
    totalVendedores: number;
    vendasTimeAnalise: number;
    comissaoPendente: number;
  };
}

/**
 * Variantes de animação para o container (stagger).
 */
const containerVariantes = {
  oculto: { opacity: 0 },
  visivel: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

/**
 * Componente do Dashboard do Gerente.
 */
export function KpisGerente({ dados }: KpisGerenteProps) {
  if (!dados) return null;

  return (
    <div className="space-y-4 sm:space-y-6">
      <motion.div
        variants={containerVariantes}
        initial="oculto"
        animate="visivel"
        className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <KpiCard
          titulo="Comissão Pendente"
          valor={formatarBRL(dados.comissaoPendente)}
          descricao="Valor a receber"
          Icone={DollarSign}
          cor={dados.comissaoPendente > 0 ? "success" : "primary"}
        />
        <KpiCard
          titulo="Vendedores na Equipe"
          valor={(dados.totalVendedores ?? 0).toLocaleString("pt-BR")}
          descricao="Total de vendedores gerenciados"
          Icone={Users}
          cor="primary"
        />
        <KpiCard
          titulo="Vendas (Equipe) em Análise"
          valor={(dados.vendasTimeAnalise ?? 0).toLocaleString("pt-BR")}
          descricao="Aguardando validação do Admin"
          Icone={Files}
          cor={dados.vendasTimeAnalise > 0 ? "warning" : "primary"}
        />
      </motion.div>

      {/* Call to Action - Dashboard Completo (Mobile-First) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="rounded-xl sm:rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-4 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex-1">
            <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1">
              📊 Dashboard Premium do Gerente
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Acesse insights avançados, alertas inteligentes e performance detalhada da sua equipe
            </p>
          </div>
          <a
            href="/gerente"
            className="rounded-full bg-primary px-4 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all active:scale-95 sm:hover:scale-105 shadow-lg shadow-primary/20 text-center whitespace-nowrap"
          >
            Ver Dashboard Completo →
          </a>
        </div>
      </motion.div>
    </div>
  );
}