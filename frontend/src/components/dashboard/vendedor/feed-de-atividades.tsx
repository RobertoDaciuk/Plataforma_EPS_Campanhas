"use client";

import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle,
  XCircle,
  Trophy,
  DollarSign,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface HistoricoVenda {
  id: string;
  numeroPedido: string;
  status: string;
  dataEnvio: Date;
  dataValidacao: Date | null;
  valorFinal: number;
  multiplicadorAplicado: number;
  numeroCartelaAtendida: number | null;
  motivoRejeicaoVendedor: string | null;
  campanha: {
    titulo: string;
    imagemCampanha16x9Url: string | null;
  };
  requisito: {
    descricao: string;
  };
}

interface Notificacao {
  id: string;
  mensagem: string;
  dataCriacao: Date;
  linkUrl: string | null;
}

interface FeedDeAtividadesProps {
  historico: HistoricoVenda[];
  notificacoes?: {
    itens: Notificacao[];
    totalNaoLidas: number;
  };
}

const STATUS_CONFIG = {
  VALIDADO: {
    icon: CheckCircle,
    color: "text-success",
    bg: "bg-success/10",
    border: "border-success/20",
    label: "Aprovada",
  },
  REJEITADO: {
    icon: XCircle,
    color: "text-destructive",
    bg: "bg-destructive/10",
    border: "border-destructive/20",
    label: "Rejeitada",
  },
  EM_ANALISE: {
    icon: Clock,
    color: "text-warning",
    bg: "bg-warning/10",
    border: "border-warning/20",
    label: "Em Análise",
  },
  CONFLITO_MANUAL: {
    icon: XCircle,
    color: "text-destructive",
    bg: "bg-destructive/10",
    border: "border-destructive/20",
    label: "Conflito",
  },
};

export function FeedDeAtividades({ historico, notificacoes }: FeedDeAtividadesProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl sm:rounded-3xl bg-card border border-border/50 shadow-xl overflow-hidden h-full flex flex-col"
    >
      {/* Header (Mobile-First) */}
      <div className="p-4 sm:p-6 bg-gradient-to-br from-primary/10 to-primary/5 border-b border-border/50 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-primary/10 backdrop-blur-sm relative flex-shrink-0">
              <Activity className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg sm:text-xl font-bold truncate">Feed de Atividades</h3>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">
                Últimas atualizações
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Conteúdo (Mobile-First) */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Histórico de Vendas */}
          {historico.length > 0 && (
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-success flex-shrink-0" />
                <h4 className="text-sm sm:text-base font-semibold">Histórico Recente</h4>
              </div>

              {historico.slice(0, 20).map((venda, idx) => {
                const config = STATUS_CONFIG[venda.status as keyof typeof STATUS_CONFIG];
                const Icon = config?.icon || Activity;
                const dataExibicao = venda.dataValidacao || venda.dataEnvio;

                return (
                  <motion.div
                    key={venda.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className={cn(
                      "p-3 sm:p-4 rounded-xl sm:rounded-2xl border transition-all duration-300",
                      config?.bg,
                      config?.border
                    )}
                  >
                    {/* Header da Venda (Mobile-First) */}
                    <div className="flex items-start justify-between mb-2 gap-2">
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
                        <Icon className={cn("w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0", config?.color)} />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm font-semibold truncate">
                            Pedido #{venda.numeroPedido}
                          </p>
                          <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                            {venda.campanha.titulo}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium whitespace-nowrap flex-shrink-0",
                          config?.bg,
                          config?.color
                        )}
                      >
                        {config?.label}
                      </span>
                    </div>

                    {/* Detalhes (Mobile-First) */}
                    <div className="mt-2 sm:mt-3 space-y-1">
                      <p className="text-[10px] sm:text-xs text-muted-foreground line-clamp-2">
                        {venda.requisito.descricao}
                      </p>

                      {venda.status === "VALIDADO" && (
                        <div className="flex items-center gap-1.5 sm:gap-2 mt-1.5 sm:mt-2 flex-wrap">
                          <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-success flex-shrink-0" />
                          <span className="text-xs sm:text-sm font-bold text-success">
                            +{Math.floor(venda.valorFinal).toLocaleString("pt-BR")} pts
                          </span>
                          {venda.multiplicadorAplicado > 1 && (
                            <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-warning/20 text-warning 
                                         text-[10px] sm:text-xs font-bold">
                              {venda.multiplicadorAplicado}x
                            </span>
                          )}
                        </div>
                      )}

                      {venda.status === "REJEITADO" && venda.motivoRejeicaoVendedor && (
                        <p className="text-[10px] sm:text-xs text-destructive mt-1.5 sm:mt-2 line-clamp-2">
                          Motivo: {venda.motivoRejeicaoVendedor}
                        </p>
                      )}

                      <p className="text-[10px] sm:text-xs text-muted-foreground mt-1.5 sm:mt-2">
                        {formatDistanceToNow(new Date(dataExibicao), {
                          addSuffix: true,
                          locale: ptBR,
                        })}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Estado Vazio (Mobile-First) */}
          {historico.length === 0 && (
            <div className="text-center py-8 sm:py-12">
              <Activity className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-muted-foreground/30" />
              <p className="text-xs sm:text-sm text-muted-foreground">
                Nenhuma atividade recente
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
