"use client";

import { motion } from "framer-motion";
import { KpiCard } from "../KpiCard";
import { UserCheck, FileSearch, Building, Target, Users, Shield, AlertCircle, CheckCircle2 } from "lucide-react";

interface KpisExpandidosProps {
  kpis: {
    usuarios: {
      pendentes: number;
      ativos: number;
      bloqueados: number;
      total: number;
    };
    vendas: {
      emAnalise: number;
      validadasMes: number;
      rejeitadasMes: number;
      total: number;
    };
    oticas: {
      ativas: number;
      total: number;
    };
    campanhas: {
      ativas: number;
      concluidas: number;
      total: number;
    };
  };
}

const containerVariantes = {
  oculto: { opacity: 0 },
  visivel: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export function KpisExpandidos({ kpis }: KpisExpandidosProps) {
  if (!kpis) return null;

  return (
    <motion.div
      variants={containerVariantes}
      initial="oculto"
      animate="visivel"
      className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4"
    >
      {/* Usuários */}
      <KpiCard
        titulo="Usuários Pendentes"
        valor={kpis.usuarios.pendentes}
        descricao={`${kpis.usuarios.ativos} ativos, ${kpis.usuarios.total} total`}
        Icone={UserCheck}
        cor={kpis.usuarios.pendentes > 0 ? "warning" : "success"}
      />
      <KpiCard
        titulo="Usuários Ativos"
        valor={kpis.usuarios.ativos}
        descricao={`${kpis.usuarios.total} total no sistema`}
        Icone={Users}
        cor="success"
      />
      <KpiCard
        titulo="Usuários Bloqueados"
        valor={kpis.usuarios.bloqueados}
        descricao="Contas bloqueadas"
        Icone={Shield}
        cor={kpis.usuarios.bloqueados > 0 ? "danger" : "primary"}
      />

      {/* Vendas */}
      <KpiCard
        titulo="Vendas em Análise"
        valor={kpis.vendas.emAnalise}
        descricao="Aguardando validação manual"
        Icone={FileSearch}
        cor={kpis.vendas.emAnalise > 0 ? "warning" : "primary"}
      />
      <KpiCard
        titulo="Vendas Validadas (Mês)"
        valor={kpis.vendas.validadasMes}
        descricao={`${kpis.vendas.total} total`}
        Icone={CheckCircle2}
        cor="success"
      />
      <KpiCard
        titulo="Vendas Rejeitadas (Mês)"
        valor={kpis.vendas.rejeitadasMes}
        descricao="Este mês"
        Icone={AlertCircle}
        cor={kpis.vendas.rejeitadasMes > 0 ? "danger" : "primary"}
      />

      {/* Óticas */}
      <KpiCard
        titulo="Óticas Ativas"
        valor={kpis.oticas.ativas}
        descricao={`${kpis.oticas.total} total cadastradas`}
        Icone={Building}
        cor="primary"
      />

      {/* Campanhas */}
      <KpiCard
        titulo="Campanhas Ativas"
        valor={kpis.campanhas.ativas}
        descricao={`${kpis.campanhas.concluidas} concluídas, ${kpis.campanhas.total} total`}
        Icone={Target}
        cor={kpis.campanhas.ativas > 0 ? "success" : "primary"}
      />
    </motion.div>
  );
}

