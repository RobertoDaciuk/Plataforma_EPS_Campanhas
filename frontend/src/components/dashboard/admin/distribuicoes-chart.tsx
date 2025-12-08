"use client";

import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { BarChart3 } from "lucide-react";

interface DistribuicoesChartProps {
  distribuicoes: {
    usuarios: Array<{
      papel: string;
      quantidade: number;
    }>;
    vendas: Array<{
      status: string;
      quantidade: number;
    }>;
  };
}

const CORES_USUARIOS = {
  ADMIN: "#3b82f6",
  GERENTE: "#8b5cf6",
  VENDEDOR: "#10b981",
};

const CORES_VENDAS = {
  VALIDADO: "#10b981",
  REJEITADO: "#ef4444",
  EM_ANALISE: "#f59e0b",
  CONFLITO_MANUAL: "#9333ea", // Cor diferente para distinguir de REJEITADO
};

export function DistribuicoesChart({ distribuicoes }: DistribuicoesChartProps) {
  // Debug: Log dos dados recebidos
  if (process.env.NODE_ENV === "development") {
    console.log("[DistribuicoesChart] Dados recebidos:", {
      distribuicoes,
      usuariosLength: distribuicoes?.usuarios?.length,
      vendasLength: distribuicoes?.vendas?.length,
    });
  }

  // Validação de dados
  if (!distribuicoes || !distribuicoes.usuarios || !distribuicoes.vendas) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-xl sm:rounded-2xl border border-border/40 bg-card/80 p-6 sm:p-8 text-center shadow-sm backdrop-blur-sm"
        >
          <BarChart3 className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-muted-foreground/30" />
          <p className="text-sm sm:text-base text-muted-foreground">
            Dados de distribuição não disponíveis
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-xl sm:rounded-2xl border border-border/40 bg-card/80 p-6 sm:p-8 text-center shadow-sm backdrop-blur-sm"
        >
          <BarChart3 className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-muted-foreground/30" />
          <p className="text-sm sm:text-base text-muted-foreground">
            Dados de distribuição não disponíveis
          </p>
        </motion.div>
      </div>
    );
  }

  // Processar dados de usuários com validação
  const dadosUsuarios = (distribuicoes.usuarios || [])
    .filter((d) => d && d.papel && typeof d.quantidade === "number" && d.quantidade >= 0)
    .map((d) => ({
      name: d.papel === "ADMIN" ? "Administradores" : d.papel === "GERENTE" ? "Gerentes" : "Vendedores",
      value: d.quantidade,
      cor: CORES_USUARIOS[d.papel as keyof typeof CORES_USUARIOS] || "#6b7280",
    }));

  // Processar dados de vendas com validação
  const dadosVendas = (distribuicoes.vendas || [])
    .filter((d) => d && d.status && typeof d.quantidade === "number" && d.quantidade >= 0)
    .map((d) => ({
      name:
        d.status === "VALIDADO"
          ? "Validadas"
          : d.status === "REJEITADO"
            ? "Rejeitadas"
            : d.status === "EM_ANALISE"
              ? "Em Análise"
              : d.status === "CONFLITO_MANUAL"
                ? "Conflito Manual"
                : d.status, // Fallback para status desconhecido
      value: d.quantidade,
      cor: CORES_VENDAS[d.status as keyof typeof CORES_VENDAS] || "#6b7280",
    }));

  // Calcular totais para usar no tooltip
  const totalUsuarios = dadosUsuarios.reduce((sum, item) => sum + item.value, 0);
  const totalVendas = dadosVendas.reduce((sum, item) => sum + item.value, 0);

  // Verificar se há dados para exibir
  const temDadosUsuarios = dadosUsuarios.length > 0 && totalUsuarios > 0;
  const temDadosVendas = dadosVendas.length > 0 && totalVendas > 0;

  // Tooltip customizado que calcula porcentagem baseado no total
  const CustomTooltipUsuarios = ({ active, payload }: any) => {
    if (active && payload && payload.length > 0 && totalUsuarios > 0) {
      const value = payload[0].value ?? 0;
      const percentage = ((value / totalUsuarios) * 100).toFixed(1);
      
      return (
        <div className="rounded-lg border border-border/40 bg-card/95 backdrop-blur-sm p-2 shadow-lg">
          <p className="text-sm font-semibold text-foreground">
            {percentage}%
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomTooltipVendas = ({ active, payload }: any) => {
    if (active && payload && payload.length > 0 && totalVendas > 0) {
      const value = payload[0].value ?? 0;
      const percentage = ((value / totalVendas) * 100).toFixed(1);
      
      return (
        <div className="rounded-lg border border-border/40 bg-card/95 backdrop-blur-sm p-2 shadow-lg">
          <p className="text-sm font-semibold text-foreground">
            {percentage}%
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {/* Distribuição de Usuários */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="rounded-xl sm:rounded-2xl border border-border/40 bg-card/80 p-4 sm:p-6 shadow-sm backdrop-blur-sm"
      >
        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-4 sm:mb-6">
          Distribuição de Usuários
        </h3>
        {temDadosUsuarios ? (
          <div className="h-64 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dadosUsuarios}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {dadosUsuarios.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.cor} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltipUsuarios />} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => <span className="text-xs sm:text-sm">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 sm:h-80 w-full flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-muted-foreground/30" />
              <p className="text-sm sm:text-base text-muted-foreground">
                Nenhum dado de usuários disponível
              </p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Distribuição de Vendas */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="rounded-xl sm:rounded-2xl border border-border/40 bg-card/80 p-4 sm:p-6 shadow-sm backdrop-blur-sm"
      >
        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-4 sm:mb-6">
          Distribuição de Vendas
        </h3>
        {temDadosVendas ? (
          <div className="h-64 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dadosVendas}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {dadosVendas.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.cor} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltipVendas />} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => <span className="text-xs sm:text-sm">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 sm:h-80 w-full flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-muted-foreground/30" />
              <p className="text-sm sm:text-base text-muted-foreground">
                Nenhum dado de vendas disponível
              </p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

