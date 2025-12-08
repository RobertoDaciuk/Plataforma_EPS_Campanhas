/**
 * ============================================================================
 * RANKING PAGE - VENDEDOR
 * ============================================================================
 *
 * Página de ranking para perfil VENDEDOR com design magnífico.
 * 
 * Funcionalidades:
 * - Pódio visual premium (Top 3)
 * - Lista completa de ranking
 * - Paginação otimizada
 * - Mobile-first design
 * - Skeleton loaders
 * - Animações suaves
 * - Confetes quando usuário está no top 3
 *
 * @module RankingVendedor
 * ============================================================================
 */
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import api from "@/lib/axios";
import { useSearchParams, useRouter } from "next/navigation";
import { Trophy, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import Podium from "@/components/ranking/Podium";
import RankingList from "@/components/ranking/RankingList";
import SkeletonPodium from "@/components/ranking/SkeletonPodium";
import SkeletonRankingList from "@/components/ranking/SkeletonRankingList";
import { useAuth } from "@/contexts/ContextoAutenticacao";

interface Vendedor {
  id: string;
  nome: string;
  avatarUrl?: string | null;
  valorTotal: number;
  nivel: string;
  posicao: number;
  optica?: {
    id?: string;
    nome: string;
    cnpj?: string;
  } | null;
}

interface RankingResponse {
  dados: Vendedor[];
  paginaAtual: number;
  totalPaginas: number;
  totalRegistros: number;
}

/**
 * Skeleton completo para estado de carregamento inicial
 */
const SkeletonRankingPage = () => (
  <div className="flex-1 space-y-6 sm:space-y-8 pb-8">
    {/* Skeleton Header */}
    <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 md:p-10 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 backdrop-blur-sm animate-pulse">
      <div className="flex items-start gap-4 sm:gap-6">
        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-muted/50" />
        <div className="flex-1 space-y-3">
          <div className="h-8 sm:h-10 w-3/4 bg-muted/50 rounded-xl" />
          <div className="h-4 sm:h-5 w-1/2 bg-muted/50 rounded-lg" />
        </div>
      </div>
    </div>

    {/* Skeleton Pódio */}
    <SkeletonPodium />

    {/* Skeleton Lista */}
    <div className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6">
      <SkeletonRankingList count={10} />
    </div>
  </div>
);

export default function RankingVendedorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { usuario } = useAuth();
  const [ranking, setRanking] = useState<RankingResponse | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  
  const paginaAtual = useMemo(
    () => parseInt(searchParams.get("pagina") || "1"),
    [searchParams]
  );

  // Carregar ranking com useCallback para otimização
  const carregarRanking = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    
    try {
      const params = { pagina: paginaAtual, limite: 50 };
      const response = await api.get<RankingResponse>("/ranking/vendedor", { params });
      setRanking(response.data);
    } catch (error: any) {
      console.error("Erro ao carregar ranking:", error);
      const mensagemErro = error.response?.data?.message || "Erro ao carregar ranking";
      setErro(mensagemErro);
      toast.error(mensagemErro);
    } finally {
      setCarregando(false);
    }
  }, [paginaAtual]);

  useEffect(() => {
    carregarRanking();
  }, [carregarRanking]);

  // Navegação de página otimizada
  const mudarPagina = useCallback(
    (novaPagina: number) => {
      const params = new URLSearchParams(searchParams);
      params.set("pagina", novaPagina.toString());
      router.push(`/ranking?${params.toString()}`);
    },
    [searchParams, router]
  );

  // Separar top 3 e demais
  const { top3, demais } = useMemo(() => {
    if (!ranking?.dados) return { top3: [], demais: [] };
    
    const dados = ranking.dados;
    const top3 = dados.slice(0, 3);
    const demais = paginaAtual === 1 ? dados.slice(3) : dados;
    
    return { top3, demais };
  }, [ranking?.dados, paginaAtual]);

  // Estado de carregamento inicial
  if (carregando && !ranking) {
    return <SkeletonRankingPage />;
  }

  // Estado de erro
  if (erro && !ranking) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-4"
        >
          <div className="w-16 h-16 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
            <Trophy className="w-8 h-8 text-destructive" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-foreground mb-2">Erro ao carregar ranking</h3>
            <p className="text-muted-foreground">{erro}</p>
          </div>
          <button
            onClick={carregarRanking}
            className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
          >
            Tentar novamente
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 sm:space-y-8 pb-8">
      {/* Cabeçalho Premium Melhorado */}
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
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-primary-foreground" />
          </motion.div>
          
          <div className="flex-1 min-w-0">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="text-xl sm:text-2xl md:text-3xl font-black text-foreground tracking-tight whitespace-nowrap
                         bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text text-transparent"
            >
              Ranking da Equipe
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-xs sm:text-sm text-muted-foreground flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary animate-pulse flex-shrink-0" />
              Classificação por pontos de vendas
            </motion.p>
          </div>
        </div>
      </motion.div>

      {/* Pódio - Apenas na primeira página */}
      {paginaAtual === 1 && top3.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8"
        >
          <Podium top3={top3} isLoading={false} currentUserId={usuario?.id} />
        </motion.div>
      )}

      {/* Lista de Ranking */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl sm:rounded-3xl p-4 sm:p-6 overflow-hidden"
      >
        {/* Título da lista */}
        <div className="mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl font-bold text-foreground">
            {paginaAtual === 1 && top3.length > 0
              ? "Demais Classificados"
              : "Classificação Completa"}
          </h2>
          {ranking && (
            <p className="text-sm text-muted-foreground mt-1">
              {ranking.totalRegistros} vendedor{ranking.totalRegistros !== 1 ? "es" : ""} no ranking
            </p>
          )}
        </div>

        {/* Lista */}
        <RankingList
          users={demais}
          currentUserId={usuario?.id}
          isLoading={carregando}
          paginaAtual={paginaAtual}
          totalPaginas={ranking?.totalPaginas || 1}
          onPageChange={mudarPagina}
          showPagination={true}
        />
      </motion.div>
    </div>
  );
}
