"use client";

import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface EvolucaoVendasChartProps {
  evolucao: Array<{
    data: Date | string;
    validadas: number;
    rejeitadas: number;
    emAnalise: number;
  }>;
}

export function EvolucaoVendasChart({ evolucao }: EvolucaoVendasChartProps) {
  const dadosFormatados = evolucao.map((item) => ({
    data: format(new Date(item.data), "dd/MM", { locale: ptBR }),
    validadas: item.validadas,
    rejeitadas: item.rejeitadas,
    emAnalise: item.emAnalise,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="rounded-xl sm:rounded-2xl border border-border/40 bg-card/80 p-4 sm:p-6 shadow-sm backdrop-blur-sm"
    >
      <div className="mb-4 sm:mb-6">
        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1 sm:mb-2">
          Evolução de Vendas (30 dias)
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Tendência de validações, rejeições e análises
        </p>
      </div>

      <div className="h-64 sm:h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dadosFormatados} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
            <XAxis
              dataKey="data"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="validadas"
              stroke="hsl(var(--chart-1))"
              strokeWidth={2}
              dot={{ r: 3 }}
              name="Validadas"
            />
            <Line
              type="monotone"
              dataKey="rejeitadas"
              stroke="hsl(var(--destructive))"
              strokeWidth={2}
              dot={{ r: 3 }}
              name="Rejeitadas"
            />
            <Line
              type="monotone"
              dataKey="emAnalise"
              stroke="hsl(var(--warning))"
              strokeWidth={2}
              dot={{ r: 3 }}
              name="Em Análise"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

