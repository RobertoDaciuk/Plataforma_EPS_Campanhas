"use client";

import { motion } from "framer-motion";
import { Activity, UserPlus, Target, CheckCircle2, XCircle, Clock, AlertTriangle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import Link from "next/link";

interface AtividadesRecentCardProps {
  atividades: {
    validacoes: Array<{
      id: string;
      totalProcessados: number;
      validado: number;
      rejeitado: number;
      dataHora: Date | string;
      admin: {
        nome: string;
      };
    }>;
    usuarios: Array<{
      id: string;
      nome: string;
      email: string;
      papel: string;
      status: string;
      criadoEm: Date | string;
    }>;
    campanhas: Array<{
      id: string;
      titulo: string;
      dataInicio: Date | string;
      dataFim: Date | string;
      criadoEm: Date | string;
    }>;
  };
}

const STATUS_CONFIG = {
  ATIVO: {
    icon: CheckCircle2,
    color: "text-success",
    bg: "bg-success/10",
  },
  PENDENTE: {
    icon: Clock,
    color: "text-warning",
    bg: "bg-warning/10",
  },
  BLOQUEADO: {
    icon: XCircle,
    color: "text-destructive",
    bg: "bg-destructive/10",
  },
};

export function AtividadesRecentCard({ atividades }: AtividadesRecentCardProps) {
  // Limitar a 3 itens por categoria
  const validacoes = (atividades.validacoes || []).slice(0, 3);
  const usuarios = (atividades.usuarios || []).slice(0, 3);
  const campanhas = (atividades.campanhas || []).slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="rounded-xl sm:rounded-2xl border border-border/40 bg-card/80 p-4 sm:p-6 shadow-sm backdrop-blur-sm"
    >
      <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
        <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-primary/10 flex-shrink-0">
          <Activity className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-foreground">Atividades Recentes</h3>
          <p className="text-xs sm:text-sm text-muted-foreground">Últimas ações no sistema</p>
        </div>
      </div>

      <div className="space-y-4 sm:space-y-6">
        {/* Validações */}
        {validacoes.length > 0 && (
          <div>
            <h4 className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Validações Recentes
            </h4>
            <div className="space-y-2">
              {validacoes.map((validacao) => (
                <motion.div
                  key={validacao.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-2 sm:p-3 rounded-lg bg-card/50 border border-border/20 text-xs sm:text-sm"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-medium text-foreground truncate">{validacao.admin.nome}</span>
                    <span className="text-muted-foreground whitespace-nowrap">
                      {formatDistanceToNow(new Date(validacao.dataHora), {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-xs text-muted-foreground">
                    <span className="text-success">✓ {validacao.validado} validadas</span>
                    <span className="text-destructive">✗ {validacao.rejeitado} rejeitadas</span>
                    <span>{validacao.totalProcessados} processadas</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Usuários */}
        {usuarios.length > 0 && (
          <div>
            <h4 className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 flex items-center gap-1.5">
              <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Novos Usuários
            </h4>
            <div className="space-y-2">
              {usuarios.map((usuario) => {
                const config = STATUS_CONFIG[usuario.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.PENDENTE;
                const Icon = config.icon;
                return (
                  <Link
                    key={usuario.id}
                    href="/admin/usuarios"
                    className="block"
                  >
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-2 sm:p-3 rounded-lg bg-card/50 border border-border/20 hover:bg-card/80 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
                          <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0 ${config.color}`} />
                          <span className="font-medium text-foreground truncate group-hover:text-primary transition-colors">
                            {usuario.nome}
                          </span>
                        </div>
                        <span className="text-muted-foreground whitespace-nowrap text-[10px] sm:text-xs">
                          {formatDistanceToNow(new Date(usuario.criadoEm), {
                            addSuffix: true,
                            locale: ptBR,
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] sm:text-xs text-muted-foreground">
                        <span className="capitalize">{usuario.papel.toLowerCase()}</span>
                        <span>•</span>
                        <span className="capitalize">{usuario.status.toLowerCase()}</span>
                      </div>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Campanhas */}
        {campanhas.length > 0 && (
          <div>
            <h4 className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Campanhas Criadas
            </h4>
            <div className="space-y-2">
              {campanhas.map((campanha) => {
                const agora = new Date();
                const dataFim = new Date(campanha.dataFim);
                const ativa = dataFim >= agora;
                return (
                  <Link
                    key={campanha.id}
                    href="/admin/campanhas"
                    className="block"
                  >
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-2 sm:p-3 rounded-lg bg-card/50 border border-border/20 hover:bg-card/80 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-medium text-foreground truncate flex-1 group-hover:text-primary transition-colors">
                          {campanha.titulo}
                        </span>
                        <span className="text-muted-foreground whitespace-nowrap text-[10px] sm:text-xs">
                          {formatDistanceToNow(new Date(campanha.criadoEm), {
                            addSuffix: true,
                            locale: ptBR,
                          })}
                        </span>
                      </div>
                      {ativa && (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-success/10 text-success text-[10px] sm:text-xs font-medium">
                          Ativa
                        </span>
                      )}
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

