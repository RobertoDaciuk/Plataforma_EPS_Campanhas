/**
 * ============================================================================
 * PÁGINA: Listagem de Campanhas (CORRIGIDO - Erros de Módulo, Tipagem e Lógica)
 * ============================================================================
 * * Descrição:
 * Página de listagem de campanhas com filtros por status e carregamento dinâmico.
 * * CORREÇÃO (Q.I. 170):
 * - Corrigida a importação de `useAuth` e a desestruturação de `carregando`
 * para resolver o erro de compilação (Princípio 1, 2).
 * - Refatorada a função `getStatusCampanha` para adicionar o status `FUTURA`
 * e corrigir a lógica de agrupamento.
 *
 * @module Campanhas
 * ============================================================================
 */
"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/ContextoAutenticacao"; // CORRIGIDO: Nome do contexto
import api from "@/lib/axios";
import { Loader2, Filter, Target, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

// Componentes
import CampaignCard, { Campanha } from "@/components/campanhas/CampaignCard";
import SkeletonCampaignCard from "@/components/campanhas/SkeletonCampaignCard";

/**
 * Tipo de filtro de status
 */
type FiltroStatus = "ATIVAS" | "CONCLUIDAS";

/**
 * Determina o status atual da campanha baseado nas datas (Lógica Corrigida)
 * * @param campanha - Dados da campanha
 * @returns Status calculado (ATIVA, CONCLUIDA, FUTURA)
 */
function getStatusCampanha(campanha: Campanha): string {
  const agora = new Date();
  const dataInicio = new Date(campanha.dataInicio);
  const dataFim = new Date(campanha.dataFim);

  // Campanha ainda não começou (CORRIGIDO: Status FUTURA)
  if (agora < dataInicio) {
    return "FUTURA";
  }

  // Campanha já terminou
  if (agora > dataFim) {
    return "CONCLUIDA";
  }

  // Campanha está no período ativo
  if (agora >= dataInicio && agora <= dataFim) {
    return "ATIVA";
  }

  // Fallback para o status da API (embora as datas devam cobrir todos os casos)
  return campanha.status;
}

/**
 * Página de Listagem de Campanhas
 */
export default function CampanhasPage() {
  const router = useRouter();
  // CORRIGIDO: Usar 'carregando' e renomear para isAuthLoading
  const { estaAutenticado, carregando: isAuthLoading } = useAuth();

  // Estados
  const [campanhas, setCampanhas] = useState<Campanha[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>("ATIVAS");

  // ========================================
  // PROTEÇÃO DE ROTA
  // ========================================

  useEffect(() => {
    if (isAuthLoading) return;

    if (!estaAutenticado) {
      router.push("/login");
    }
  }, [isAuthLoading, estaAutenticado, router]);

  // ========================================
  // BUSCAR CAMPANHAS DA API
  // ========================================

  useEffect(() => {
    const fetchCampanhas = async () => {
      if (!estaAutenticado) return;

      setIsLoading(true);

      try {
        // O serviço de backend já filtra as campanhas visíveis ao usuário (Princípio 5.5)
        const response = await api.get<Campanha[]>("/campanhas"); 
        setCampanhas(response.data);
      } catch (error: any) {
        console.error("Erro ao buscar campanhas:", error);

        const errorMessage =
          error.response?.data?.message ||
          "Erro ao carregar campanhas. Tente novamente.";

        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    if (estaAutenticado) {
      fetchCampanhas();
    }
  }, [estaAutenticado]);

  // ========================================
  // FILTRAR CAMPANHAS POR STATUS
  // ========================================

  const campanhasFiltradas = useMemo(() => {
    return campanhas.filter((campanha) => {
      const statusAtual = getStatusCampanha(campanha);

      if (filtroStatus === "ATIVAS") return statusAtual === "ATIVA";
      if (filtroStatus === "CONCLUIDAS") return statusAtual === "CONCLUIDA";

      return false;
    });
  }, [campanhas, filtroStatus]);

  // ========================================
  // LOADING STATE INICIAL
  // ========================================

  if (isAuthLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  // ========================================
  // RENDER DA PÁGINA
  // ========================================

  // Função auxiliar para contar o número de campanhas por status
  const contarStatus = (status: string) => 
    campanhas.filter((c) => getStatusCampanha(c) === status).length;


  return (
    <div className="space-y-6">
      {/* ========================================
          HEADER
          ======================================== */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative overflow-hidden rounded-3xl p-4 sm:p-6
                   bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5
                   border-2 border-primary/30 backdrop-blur-md
                   shadow-xl shadow-primary/10"
      >
        {/* Decoração de fundo melhorada */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl -z-10 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-primary-light/15 rounded-full blur-3xl -z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/10 rounded-full blur-2xl -z-10" />
        
        <div className="relative flex items-center gap-3 sm:gap-4">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="p-2 sm:p-3 rounded-xl bg-gradient-to-br from-primary to-primary/90 
                       shadow-2xl shadow-primary/40 ring-2 ring-primary/20 flex-shrink-0"
      >
            <Target className="w-5 h-5 sm:w-6 sm:h-6 text-primary-foreground" />
          </motion.div>
          
          <div className="flex-1 min-w-0">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="text-xl sm:text-2xl md:text-3xl font-black text-foreground tracking-tight whitespace-nowrap
                         bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text text-transparent"
            >
              Campanhas
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-xs sm:text-sm text-muted-foreground flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary animate-pulse flex-shrink-0" />
          Participe das campanhas e acumule pontos
            </motion.p>
          </div>
        </div>
      </motion.div>

      {/* ========================================
          ABAS DE FILTRO
          ======================================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="glass rounded-xl p-1.5 sm:p-2 w-full flex flex-nowrap gap-1 sm:gap-2 overflow-hidden"
      >
        {/* Aba: Ativas */}
        <button
          onClick={() => setFiltroStatus("ATIVAS")}
          className={`flex-1 flex items-center justify-center px-2 py-1 sm:px-3 sm:py-1.5 md:px-4 md:py-2 rounded-lg text-[10px] sm:text-xs md:text-sm font-medium transition-all duration-200 whitespace-nowrap ${
            filtroStatus === "ATIVAS"
              ? "bg-primary text-primary-foreground shadow-md"
              : "text-muted-foreground hover:text-foreground hover:bg-accent"
          }`}
        >
          Ativas
          {!isLoading && (
            <span
              className={`ml-1 sm:ml-2 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-xs ${
                filtroStatus === "ATIVAS"
                  ? "bg-primary-foreground/20"
                  : "bg-muted"
              }`}
            >
              {contarStatus("ATIVA")}
            </span>
          )}
        </button>

        {/* Aba: Concluídas */}
        <button
          onClick={() => setFiltroStatus("CONCLUIDAS")}
          className={`flex-1 flex items-center justify-center px-2 py-1 sm:px-3 sm:py-1.5 md:px-4 md:py-2 rounded-lg text-[10px] sm:text-xs md:text-sm font-medium transition-all duration-200 whitespace-nowrap ${
            filtroStatus === "CONCLUIDAS"
              ? "bg-primary text-primary-foreground shadow-md"
              : "text-muted-foreground hover:text-foreground hover:bg-accent"
          }`}
        >
          Concluídas
          {!isLoading && (
            <span
              className={`ml-1 sm:ml-2 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-xs ${
                filtroStatus === "CONCLUIDAS"
                  ? "bg-primary-foreground/20"
                  : "bg-muted"
              }`}
            >
              {contarStatus("CONCLUIDA")}
            </span>
          )}
        </button>
      </motion.div>

      {/* ========================================
          GRID DE CAMPANHAS
          ======================================== */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          // LOADING - Skeletons
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <SkeletonCampaignCard key={index} />
            ))}
          </motion.div>
        ) : campanhasFiltradas.length === 0 ? (
          // ESTADO VAZIO
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass rounded-2xl p-12 text-center"
          >
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-20 h-20 rounded-full bg-muted/20 flex items-center justify-center mx-auto">
                <Filter className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold">
                Nenhuma campanha encontrada
              </h3>
              <p className="text-muted-foreground text-sm">
                Não há campanhas{" "}
                {filtroStatus === "ATIVAS" && "ativas"}
                {filtroStatus === "CONCLUIDAS" && "concluídas"}
                {" "}no momento.
              </p>
              {filtroStatus !== "ATIVAS" && (
                <button
                  onClick={() => setFiltroStatus("ATIVAS")}
                  className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  Ver campanhas ativas
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          // GRID DE CARDS
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {campanhasFiltradas.map((campanha, index) => (
              <motion.div
                key={campanha.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
              >
                <CampaignCard campanha={campanha} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}