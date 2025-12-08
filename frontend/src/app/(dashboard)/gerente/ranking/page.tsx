/**
 * ============================================================================
 * RANKING PAGE - GERENTE
 * ============================================================================
 *
 * Página de ranking para perfil GERENTE com design magnífico.
 * 
 * Funcionalidades:
 * - Gerente de Matriz: pode filtrar por filial específica
 * - Gerente de Filial: vê apenas sua filial (sem filtros)
 * - Pódio visual premium (Top 3)
 * - Toggle para habilitar/desabilitar ranking para vendedores (Optimistic UI)
 * - Paginação otimizada
 * - Mobile-first design
 * - Skeleton loaders
 * - Animações suaves
 * - Confetes quando usuário está no top 3
 *
 * @module RankingGerente
 * ============================================================================
 */
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/axios";
import { useAuth } from "@/contexts/ContextoAutenticacao";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Trophy,
  Filter,
  Eye,
  EyeOff,
  Info,
  Sparkles,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import Podium from "@/components/ranking/Podium";
import RankingList from "@/components/ranking/RankingList";
import SkeletonPodium from "@/components/ranking/SkeletonPodium";
import SkeletonRankingList from "@/components/ranking/SkeletonRankingList";

interface Vendedor {
  id: string;
  nome: string;
  avatarUrl?: string | null;
  nivel: string;
  valorTotal: number;
  posicao: number;
  optica: {
    id: string;
    nome: string;
    cnpj: string;
  };
}

interface RankingResponse {
  dados: Vendedor[];
  paginaAtual: number;
  totalPaginas: number;
  totalRegistros: number;
  oticasFiltro?: Array<{ id: string; nome: string; cnpj: string }>;
}

/**
 * Skeleton completo para estado de carregamento inicial
 */
const SkeletonRankingPage = () => (
  <div className="flex-1 space-y-6 sm:space-y-8 pb-8">
    {/* Skeleton Header */}
    <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 md:p-10 bg-gradient-to-br from-warning/10 via-warning/5 to-transparent border border-warning/20 backdrop-blur-sm animate-pulse">
      <div className="flex items-start gap-4 sm:gap-6">
        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-muted/50" />
        <div className="flex-1 space-y-3">
          <div className="h-8 sm:h-10 w-3/4 bg-muted/50 rounded-xl" />
          <div className="h-4 sm:h-5 w-1/2 bg-muted/50 rounded-lg" />
        </div>
      </div>
    </div>

    {/* Skeleton Controles */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      <div className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6 animate-pulse">
        <div className="h-6 w-32 bg-muted/50 rounded mb-4" />
        <div className="h-12 w-full bg-muted/50 rounded-xl" />
      </div>
      <div className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6 animate-pulse">
        <div className="h-6 w-40 bg-muted/50 rounded mb-4" />
        <div className="h-12 w-full bg-muted/50 rounded-xl" />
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

export default function RankingGerentePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { usuario, atualizarUsuario } = useAuth();
  const [ranking, setRanking] = useState<RankingResponse | null>(null);
  const [filialSelecionada, setFilialSelecionada] = useState<string>("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  
  // Optimistic UI para toggle de visibilidade
  const [rankingVisivel, setRankingVisivel] = useState(false);
  const [alterandoVisibilidade, setAlterandoVisibilidade] = useState(false);
  const [optimisticRankingVisivel, setOptimisticRankingVisivel] = useState<boolean | null>(null);

  const paginaAtual = useMemo(
    () => parseInt(searchParams.get("pagina") || "1"),
    [searchParams]
  );

  // Verifica se é gerente de matriz (tem filiais disponíveis)
  const ehGerenteMatriz = useMemo(
    () => ranking?.oticasFiltro && ranking.oticasFiltro.length > 0,
    [ranking?.oticasFiltro]
  );

  // Carregar estado inicial do ranking visível
  useEffect(() => {
    if (usuario?.optica?.rankingVisivelParaVendedores !== undefined) {
      setRankingVisivel(usuario.optica.rankingVisivelParaVendedores);
    }
  }, [usuario]);

  // Carregar ranking com useCallback para otimização
  const carregarRanking = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    
    try {
      const params: any = { pagina: paginaAtual, limite: 50 };
      if (filialSelecionada) {
        params.filialId = filialSelecionada;
      }

      const response = await api.get<RankingResponse>("/ranking/gerente", { params });
      setRanking(response.data);
    } catch (error: any) {
      console.error("Erro ao carregar ranking:", error);
      const mensagemErro = error.response?.data?.message || "Erro ao carregar ranking";
      setErro(mensagemErro);
      toast.error(mensagemErro);
    } finally {
      setCarregando(false);
    }
  }, [paginaAtual, filialSelecionada]);

  useEffect(() => {
    carregarRanking();
  }, [carregarRanking]);

  // Navegação de página otimizada
  const mudarPagina = useCallback(
    (novaPagina: number) => {
      const params = new URLSearchParams(searchParams);
      params.set("pagina", novaPagina.toString());
      router.push(`/gerente/ranking?${params.toString()}`);
    },
    [searchParams, router]
  );

  // Toggle visibilidade com Optimistic UI
  const toggleVisibilidadeRanking = useCallback(async () => {
    const novoEstado = !rankingVisivel;
    
    // Optimistic UI: atualizar imediatamente
    setOptimisticRankingVisivel(novoEstado);
    setAlterandoVisibilidade(true);

    try {
      await api.patch("/oticas/minha-otica/toggle-ranking-vendedores", {
        rankingVisivelParaVendedores: novoEstado,
      });

      // Sucesso: confirmar estado otimista
      setRankingVisivel(novoEstado);
      setOptimisticRankingVisivel(null);

      // Atualizar contexto global
      if (usuario && usuario.optica) {
        atualizarUsuario({
          optica: {
            ...usuario.optica,
            rankingVisivelParaVendedores: novoEstado,
          },
        });
      }

      toast.success(
        novoEstado
          ? "Ranking habilitado para vendedores!"
          : "Ranking desabilitado para vendedores!",
        {
          icon: novoEstado ? "👁️" : "🙈",
          duration: 3000,
        }
      );
    } catch (error: any) {
      console.error("❌ Erro ao alterar visibilidade:", error);
      
      // Reverter estado otimista em caso de erro
      setOptimisticRankingVisivel(null);
      
      toast.error(
        error.response?.data?.message || "Erro ao alterar visibilidade do ranking"
      );
    } finally {
      setAlterandoVisibilidade(false);
    }
  }, [rankingVisivel, usuario, atualizarUsuario]);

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
            className="px-6 py-3 rounded-xl bg-warning text-warning-foreground font-semibold hover:bg-warning/90 transition-colors"
          >
            Tentar novamente
          </button>
        </motion.div>
      </div>
    );
  }

  // Estado atual do toggle (optimistic ou real)
  const toggleEstadoAtual = optimisticRankingVisivel !== null 
    ? optimisticRankingVisivel 
    : rankingVisivel;

  return (
    <div className="flex-1 space-y-6 sm:space-y-8 pb-8">
      {/* Cabeçalho Premium Melhorado */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative overflow-hidden rounded-3xl p-4 sm:p-6
                   bg-gradient-to-br from-warning/20 via-warning/10 to-warning/5
                   border-2 border-warning/30 backdrop-blur-md
                   shadow-xl shadow-warning/10"
      >
        {/* Decoração de fundo melhorada */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-warning/20 rounded-full blur-3xl -z-10 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-warning/15 rounded-full blur-3xl -z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-warning/10 rounded-full blur-2xl -z-10" />
        
        <div className="relative flex items-center gap-3 sm:gap-4">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="p-2 sm:p-3 rounded-xl bg-gradient-to-br from-warning to-warning/90 
                       shadow-2xl shadow-warning/40 ring-2 ring-warning/20 flex-shrink-0"
          >
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-warning-foreground" />
          </motion.div>
          
          <div className="flex-1 min-w-0">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="text-xl sm:text-2xl md:text-3xl font-black text-foreground tracking-tight whitespace-nowrap
                         bg-gradient-to-r from-foreground via-foreground to-warning bg-clip-text text-transparent"
            >
              Ranking da Equipe
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-xs sm:text-sm text-muted-foreground flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-warning animate-pulse flex-shrink-0" />
              Desempenho dos vendedores por valor de vendas
            </motion.p>
          </div>
        </div>
      </motion.div>

      {/* Controles: Filtros + Toggle Visibilidade */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Filtros (apenas se for gerente de matriz) */}
        {ehGerenteMatriz && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <Filter className="w-5 h-5 text-warning" />
              <h3 className="text-lg font-bold text-foreground">Filtrar por Filial</h3>
            </div>
            <select
              value={filialSelecionada}
              onChange={(e) => {
                setFilialSelecionada(e.target.value);
                // Reset para página 1 ao mudar filtro
                const params = new URLSearchParams(searchParams);
                params.set("pagina", "1");
                router.push(`/gerente/ranking?${params.toString()}`);
              }}
              className="w-full h-12 px-4 bg-background/60 dark:bg-background/40
                         border-2 border-border/50 rounded-xl
                         text-foreground font-medium
                         focus:outline-none focus:ring-4 focus:ring-warning/20 focus:border-warning
                         transition-all duration-300
                         cursor-pointer"
            >
              <option value="">Todas as Filiais</option>
              {ranking?.oticasFiltro?.map((filial) => (
                <option key={filial.id} value={filial.id}>
                  {filial.nome}
                </option>
              ))}
            </select>
          </motion.div>
        )}

        {/* Toggle Visibilidade para Vendedores - Optimistic UI */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <AnimatePresence mode="wait">
                {toggleEstadoAtual ? (
                  <motion.div
                    key="eye"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  >
                    <Eye className="w-5 h-5 text-success" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="eye-off"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  >
                    <EyeOff className="w-5 h-5 text-muted-foreground" />
                  </motion.div>
                )}
              </AnimatePresence>
              <h3 className="text-lg font-bold text-foreground">
                Ranking para Vendedores
              </h3>
            </div>
            
            <button
              onClick={toggleVisibilidadeRanking}
              disabled={alterandoVisibilidade}
              className={`
                relative inline-flex h-8 w-14 items-center rounded-full transition-all duration-300
                ${toggleEstadoAtual ? "bg-success" : "bg-muted"}
                ${alterandoVisibilidade ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:scale-105 active:scale-95"}
                focus:outline-none focus:ring-4 focus:ring-success/20
              `}
              aria-label={toggleEstadoAtual ? "Ocultar ranking" : "Mostrar ranking"}
            >
              <motion.span
                layout
                className={`
                  inline-block h-6 w-6 transform rounded-full bg-white shadow-lg
                  transition-transform duration-300
                  ${toggleEstadoAtual ? "translate-x-7" : "translate-x-1"}
                `}
              >
                {alterandoVisibilidade && (
                  <Loader2 className="w-full h-full p-1 text-muted-foreground animate-spin" />
                )}
              </motion.span>
            </button>
          </div>
          
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {toggleEstadoAtual
                ? "Vendedores podem ver o ranking no menu"
                : "Ranking oculto para vendedores"}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Pódio - Apenas na primeira página */}
      {paginaAtual === 1 && top3.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8"
        >
          <Podium top3={top3} isLoading={false} currentUserId={usuario?.id} />
        </motion.div>
      )}

      {/* Lista de Ranking */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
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
