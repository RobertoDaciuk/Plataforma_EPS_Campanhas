/**
 * ============================================================================
 * RANKING PAGE - ADMINISTRADOR
 * ============================================================================
 *
 * Página de ranking premium para perfil ADMIN com múltiplas visualizações.
 * 
 * Funcionalidades:
 * - Sistema de tabs para diferentes rankings
 * - Busca inteligente de óticas (autocomplete)
 * - Ranking de vendedores com filtro
 * - Ranking de óticas (total de pontos)
 * - Widget de participação em campanhas
 * - Gráficos e visualizações
 * - Mobile-first design
 * - Performance otimizada
 * - Skeleton loaders premium
 *
 * @module RankingAdmin
 * ============================================================================
 */
"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/axios";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Trophy,
  Store,
  Users,
  Target,
  TrendingUp,
  Sparkles,
  BarChart3,
  Filter,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import Podium from "@/components/ranking/Podium";
import RankingList from "@/components/ranking/RankingList";
import SkeletonPodium from "@/components/ranking/SkeletonPodium";
import SkeletonRankingList from "@/components/ranking/SkeletonRankingList";
import OticaSearch from "@/components/admin/ranking/OticaSearch";
import RankingOticasWidget from "@/components/admin/ranking/RankingOticasWidget";
import RankingCampanhasWidget from "@/components/admin/ranking/RankingCampanhasWidget";
import StatsWidget from "@/components/admin/ranking/StatsWidget";

interface Vendedor {
  id: string;
  nome: string;
  avatarUrl?: string | null;
  valorTotal: number;
  nivel: string;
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
}

interface Otica {
  id: string;
  nome: string;
  cnpj: string;
}

type TabType = "vendedores" | "oticas" | "campanhas";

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

    {/* Skeleton Tabs */}
    <div className="flex gap-2 border-b border-border/20">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-12 w-32 bg-muted/50 rounded-t-xl animate-pulse" />
      ))}
    </div>

    {/* Skeleton Content */}
    <div className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6">
      <SkeletonRankingList count={10} />
    </div>
  </div>
);

export default function RankingAdminPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [ranking, setRanking] = useState<RankingResponse | null>(null);
  const [oticas, setOticas] = useState<Otica[]>([]);
  const [oticaSelecionada, setOticaSelecionada] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [carregandoOticas, setCarregandoOticas] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("vendedores");
  

  const paginaAtual = useMemo(
    () => parseInt(searchParams.get("pagina") || "1"),
    [searchParams]
  );

  // Carregar lista de óticas
  useEffect(() => {
    const carregarOticas = async () => {
      setCarregandoOticas(true);
      try {
        const response = await api.get<Otica[]>("/oticas");
        setOticas(response.data);
      } catch (error: any) {
        console.error("Erro ao carregar óticas:", error);
        toast.error("Erro ao carregar lista de óticas");
      } finally {
        setCarregandoOticas(false);
      }
    };
    carregarOticas();
  }, []);

  // Carregar ranking de vendedores
  const carregarRanking = useCallback(async () => {
    if (activeTab !== "vendedores") return;

    setCarregando(true);
    setErro(null);

    try {
      const params: any = { pagina: paginaAtual, limite: 50 };
      if (oticaSelecionada) {
        params.oticaId = oticaSelecionada;
      }

      const response = await api.get<RankingResponse>("/ranking/admin", { params });
      setRanking(response.data);
    } catch (error: any) {
      console.error("Erro ao carregar ranking:", error);
      const mensagemErro = error.response?.data?.message || "Erro ao carregar ranking";
      setErro(mensagemErro);
      toast.error(mensagemErro);
    } finally {
      setCarregando(false);
    }
  }, [paginaAtual, oticaSelecionada, activeTab]);

  useEffect(() => {
    carregarRanking();
  }, [carregarRanking]);

  // Navegação de página otimizada
  const mudarPagina = useCallback(
    (novaPagina: number) => {
      const params = new URLSearchParams(searchParams);
      params.set("pagina", novaPagina.toString());
      router.push(`/admin/ranking?${params.toString()}`);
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

  // Calcular estatísticas agregadas
  const stats = useMemo(() => {
    if (!ranking?.dados || ranking.dados.length === 0) {
      return {
        totalVendedores: 0,
        totalOticas: 0,
        totalPontos: 0,
        mediaPontos: 0,
      };
    }

    const totalVendedores = ranking.totalRegistros;
    const oticasUnicas = new Set(ranking.dados.map((v) => v.optica.id)).size;
    const totalPontos = ranking.dados.reduce((sum, v) => sum + v.valorTotal, 0);
    const mediaPontos = totalVendedores > 0 ? totalPontos / totalVendedores : 0;

    return {
      totalVendedores,
      totalOticas: oticasUnicas,
      totalPontos,
      mediaPontos,
    };
  }, [ranking]);

  // Ótica selecionada para exibição
  const oticaSelecionadaObj = useMemo(
    () => oticas.find((o) => o.id === oticaSelecionada),
    [oticas, oticaSelecionada]
  );

  // Tabs configuration
  const tabs = [
    {
      id: "vendedores" as TabType,
      label: "Vendedores",
      icon: Users,
      gradient: "from-primary to-primary-light",
    },
    {
      id: "oticas" as TabType,
      label: "Óticas",
      icon: Store,
      gradient: "from-warning to-warning/80",
    },
    {
      id: "campanhas" as TabType,
      label: "Campanhas",
      icon: Target,
      gradient: "from-success to-success/80",
    },
  ];

  // Estado de carregamento inicial
  if (carregando && !ranking && activeTab === "vendedores") {
    return <SkeletonRankingPage />;
  }

  return (
    <div className="flex-1 pb-8">
      {/* Cabeçalho Premium Melhorado - PRIMEIRO ELEMENTO */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative overflow-hidden rounded-3xl p-4 sm:p-6 mb-4 sm:mb-6
                   bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5
                   border-2 border-primary/30 backdrop-blur-md
                   shadow-xl shadow-primary/10"
      >
        {/* Decoração de fundo melhorada */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl -z-10 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-primary/15 rounded-full blur-3xl -z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/10 rounded-full blur-2xl -z-10" />

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="p-3 sm:p-4 rounded-2xl bg-gradient-to-br from-primary to-primary/90 
                       shadow-2xl shadow-primary/40 ring-4 ring-primary/20"
          >
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-primary-foreground" />
          </motion.div>

          <div className="flex-1 text-center sm:text-left">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="text-xl sm:text-2xl md:text-3xl font-black text-foreground tracking-tight whitespace-nowrap
                         bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text text-transparent"
            >
              Ranking Administrativo
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-xs sm:text-sm text-muted-foreground flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 whitespace-nowrap mt-1"
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary animate-pulse flex-shrink-0" />
              <span className="truncate">Visão completa de desempenho e participação</span>
            </motion.p>
          </div>
        </div>
      </motion.div>

      {/* Sistema de Tabs - SEGUNDO ELEMENTO */}
      <div 
        className="bg-background/98 backdrop-blur-xl border-b border-border/30 shadow-md mb-4 sm:mb-6 rounded-2xl"
        style={{ 
          marginLeft: '-1.5rem',
          marginRight: '-1.5rem',
          paddingLeft: '1.5rem',
          paddingRight: '1.5rem',
          paddingTop: '0.75rem',
          paddingBottom: '0.75rem',
        }}
      >
        <div className="bg-card rounded-2xl p-2 shadow-sm">
          <div className="grid grid-cols-3 gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <motion.button
                  key={tab.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + (tabs.indexOf(tab) * 0.1) }}
                  onClick={() => {
                    setActiveTab(tab.id);
                    // Reset página ao mudar tab
                    const params = new URLSearchParams(searchParams);
                    params.set("pagina", "1");
                    router.push(`/admin/ranking?${params.toString()}`);
                  }}
                  className={`
                    flex items-center justify-center gap-1.5 sm:gap-2
                    px-2 sm:px-4 py-2.5 sm:py-3 rounded-xl
                    font-semibold text-xs sm:text-sm md:text-base
                    transition-all duration-300
                    whitespace-nowrap
                    ${
                      isActive
                        ? `bg-gradient-to-r ${tab.gradient} text-white shadow-lg scale-105`
                        : "bg-muted/30 text-muted-foreground hover:bg-muted/50 active:scale-95"
                    }
                  `}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 flex-shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Conteúdo por Tab */}
      <AnimatePresence mode="wait">
        {activeTab === "vendedores" && (
          <motion.div
            key="vendedores"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4 sm:space-y-6"
          >
            {/* Filtro Inteligente de Ótica - TERCEIRO ELEMENTO */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex gap-2 p-2 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-200/50 mb-4 sm:mb-6"
            >
              <div className="flex-1">
                <OticaSearch
                  oticas={oticas}
                  selectedOticaId={oticaSelecionada || undefined}
                  onSelect={(id) => {
                    setOticaSelecionada(id);
                    const params = new URLSearchParams(searchParams);
                    params.set("pagina", "1");
                    router.push(`/admin/ranking?${params.toString()}`);
                  }}
                  placeholder="Filtrar por Ótica..."
                />
              </div>
              {oticaSelecionada && (
                <button
                  onClick={() => {
                    setOticaSelecionada(null);
                    const params = new URLSearchParams(searchParams);
                    params.set("pagina", "1");
                    router.push(`/admin/ranking?${params.toString()}`);
                  }}
                  className="px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors active:scale-95 flex items-center gap-2 flex-shrink-0"
                  aria-label="Remover filtro"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground hidden sm:inline">Limpar</span>
                </button>
              )}
            </motion.div>

            {/* Widget de Estatísticas */}
            {!oticaSelecionada && paginaAtual === 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <StatsWidget {...stats} />
              </motion.div>
            )}

            {/* Pódio - Apenas na primeira página e sem filtro */}
            {paginaAtual === 1 && top3.length > 0 && !oticaSelecionada && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 relative z-[1]"
              >
                <Podium top3={top3} isLoading={false} />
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
                  {oticaSelecionadaObj
                    ? `Ranking - ${oticaSelecionadaObj.nome}`
                    : paginaAtual === 1 && top3.length > 0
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
              {erro && !ranking ? (
                <div className="text-center py-12">
                  <p className="text-destructive mb-4">{erro}</p>
                  <button
                    onClick={carregarRanking}
                    className="px-6 py-3 rounded-xl bg-warning text-warning-foreground font-semibold hover:bg-warning/90 transition-colors"
                  >
                    Tentar novamente
                  </button>
                </div>
              ) : (
                <RankingList
                  users={demais}
                  isLoading={carregando}
                  paginaAtual={paginaAtual}
                  totalPaginas={ranking?.totalPaginas || 1}
                  onPageChange={mudarPagina}
                  showPagination={true}
                />
              )}
            </motion.div>
          </motion.div>
        )}

        {activeTab === "oticas" && (
          <motion.div
            key="oticas"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4 sm:space-y-6"
          >
            <RankingOticasWidget />
          </motion.div>
        )}

        {activeTab === "campanhas" && (
          <motion.div
            key="campanhas"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4 sm:space-y-6"
          >
            <RankingCampanhasWidget />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
