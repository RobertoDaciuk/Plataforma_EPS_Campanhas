/**
 * ============================================================================
 * PÁGINA DASHBOARD (Refatorada V2 - Dashboard Premium para Vendedor)
 * ============================================================================
 *
 * REFATORAÇÃO V2 (Sprint 21 - Dashboard Magnífico):
 * - Contexto: Mantém useAuth de ContextoAutenticacao
 * - Busca de Dados: Dual-endpoint strategy:
 *   * /dashboard/kpis - KPIs básicos (compatibilidade com Admin/Gerente)
 *   * /dashboard/vendedor/completo - Dados enriquecidos (apenas Vendedor)
 * - Renderização Condicional: 
 *   * Admin: KpisAdmin
 *   * Gerente: Redireciona para /gerente (dashboard completo)
 *   * Vendedor: Dashboard Premium com componentes especializados
 * - Design: Layout responsivo com grid moderno, componentes glassmorphism
 * - Animações: Framer Motion com entrada escalonada e micro-interações
 *
 * @module DashboardPage
 * ============================================================================
 */
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { useAuth } from "@/contexts/ContextoAutenticacao";
import { SaldoCard } from "@/components/dashboard/vendedor/saldo-card";
import { CampanhasAtivasCarousel } from "@/components/dashboard/vendedor/campanhas-ativas-carousel";
import { FeedDeAtividades } from "@/components/dashboard/vendedor/feed-de-atividades";
import api from "@/lib/axios";
import { AlertTriangle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { getSaudacao, getSubsaudacao } from "@/lib/utils";
import type { DashboardAdminCompleto } from "@/types/dashboard-admin";
import { FinanceiroHeroCard } from "@/components/dashboard/admin/financeiro-hero-card";
import { KpisExpandidos } from "@/components/dashboard/admin/kpis-expandidos";
import { ValidacaoStatsCard } from "@/components/dashboard/admin/validacao-stats-card";
import { TopCampanhasCard } from "@/components/dashboard/admin/top-campanhas-card";
import { AtividadesRecentCard } from "@/components/dashboard/admin/atividades-recentes-card";
import { DistribuicoesChart } from "@/components/dashboard/admin/distribuicoes-chart";

/**
 * Função 'fetcher' para o SWR usar com o Axios.
 */
const fetcher = (url: string) =>
  api.get(url).then((res) => {
    if (process.env.NODE_ENV === "development") {
      console.log(`[DASHBOARD SWR] Dados recebidos:`, res.data);
    }
    return res.data;
  });

/**
 * Componente Skeleton para estado de carregamento (Mobile-First).
 */
const SkeletonKpis = () => (
  <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
    {[...Array(4)].map((_, i) => (
      <div
        key={i}
        className="bg-card/70 backdrop-blur-lg border border-border/20 
                   rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg shadow-black/5 animate-pulse"
      >
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="h-3 sm:h-4 bg-muted-foreground/20 rounded-md w-3/4"></div>
          <div className="h-8 w-8 sm:h-9 sm:w-9 bg-muted-foreground/20 rounded-full"></div>
        </div>
        <div className="h-8 sm:h-10 bg-muted-foreground/20 rounded-md w-1/2"></div>
        <div className="h-2 sm:h-3 bg-muted-foreground/20 rounded-md w-full mt-2 sm:mt-3"></div>
      </div>
    ))}
  </div>
);

/**
 * Skeleton para Dashboard Vendedor Completo (Mobile-First).
 */
const SkeletonDashboardVendedor = () => (
  <div className="space-y-4 sm:space-y-6">
    <div className="h-48 sm:h-64 bg-card/50 rounded-2xl sm:rounded-3xl animate-pulse" />
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
      <div className="lg:col-span-2 h-80 sm:h-96 bg-card/50 rounded-2xl sm:rounded-3xl animate-pulse" />
      <div className="h-80 sm:h-96 bg-card/50 rounded-2xl sm:rounded-3xl animate-pulse" />
    </div>
  </div>
);

/**
 * Skeleton para Dashboard Admin Completo (Mobile-First).
 */
const SkeletonDashboardAdmin = () => (
  <div className="space-y-4 sm:space-y-6">
    {/* Hero Card */}
    <div className="h-48 sm:h-64 bg-card/50 rounded-2xl sm:rounded-3xl animate-pulse" />
    
    {/* KPIs Grid */}
    <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="h-32 sm:h-36 bg-card/50 rounded-xl sm:rounded-2xl animate-pulse" />
      ))}
    </div>

    {/* Charts */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      <div className="h-64 sm:h-80 bg-card/50 rounded-xl sm:rounded-2xl animate-pulse" />
      <div className="h-64 sm:h-80 bg-card/50 rounded-xl sm:rounded-2xl animate-pulse" />
    </div>
  </div>
);

/**
 * Página principal do Dashboard.
 */
export default function DashboardPage() {
  /**
   * Hook de Autenticação.
   */
  const { usuario, carregando } = useAuth();
  const router = useRouter();

  /**
   * Redirecionar gerente para o dashboard completo
   */
  useEffect(() => {
    if (!carregando && usuario?.papel === "GERENTE") {
      router.replace("/gerente"); // replace evita histórico e flash
    }
  }, [usuario, carregando, router]);


  // Se gerente, não renderiza nada (redireciona imediatamente)
  if (usuario?.papel === "GERENTE") {
    return null;
  }

  /**
   * Hook de busca de dados (SWR) - Dashboard Completo Admin
   */
  const { data: dashboardAdminCompleto, error: erroAdmin } = useSWR<DashboardAdminCompleto>(
    usuario?.papel === "ADMIN" ? "/dashboard/admin/completo" : null,
    fetcher,
    { revalidateOnFocus: false, refreshInterval: 120000 } // Atualizar a cada 2 minutos
  );

  /**
   * Hook de busca de dados (SWR) - Dashboard Completo (apenas Vendedor)
   */
  const { data: dashboardCompleto, error: erroDashboard } = useSWR(
    usuario?.papel === "VENDEDOR" ? "/dashboard/vendedor/completo" : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  /**
   * Renderiza o dashboard específico por papel
   */
  const renderizarDashboard = () => {
    // 1. Estado de Erro (Mobile-First)
    if (erroAdmin || erroDashboard) {
      return (
        <div
          className="bg-destructive/10 border border-destructive/30 
                     text-destructive p-3 sm:p-4 rounded-lg sm:rounded-xl flex 
                     items-start sm:items-center gap-2 sm:gap-3"
        >
          <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 mt-0.5 sm:mt-0" />
          <div className="flex-1 min-w-0">
            <h4 className="text-sm sm:text-base font-semibold">Erro ao carregar dados</h4>
            <p className="text-xs sm:text-sm mt-0.5">
              {(erroAdmin || erroDashboard)?.message || "Erro desconhecido"}
            </p>
          </div>
        </div>
      );
    }

    // 2. Estado de Carregamento
    const carregandoAdmin = usuario?.papel === "ADMIN" && !dashboardAdminCompleto;
    const carregandoVendedor = usuario?.papel === "VENDEDOR" && !dashboardCompleto;

    if (!usuario || carregandoAdmin || carregandoVendedor) {
      if (usuario?.papel === "VENDEDOR") {
        return <SkeletonDashboardVendedor />;
      }
      if (usuario?.papel === "ADMIN") {
        return <SkeletonDashboardAdmin />;
      }
      return <SkeletonKpis />;
    }

    // 3. Renderização por Papel
    switch (usuario.papel) {
      case "ADMIN":
        // Dashboard Completo para Admin
        if (!dashboardAdminCompleto) {
          return <SkeletonDashboardAdmin />;
        }
        return (
          <div className="space-y-4 sm:space-y-6 md:space-y-8">
            {/* Financeiro Hero Card */}
            <FinanceiroHeroCard financeiro={dashboardAdminCompleto.kpis.financeiro} />

            {/* KPIs Expandidos */}
            <KpisExpandidos kpis={dashboardAdminCompleto.kpis} />

            {/* Estatísticas de Validação */}
            <ValidacaoStatsCard validacao={dashboardAdminCompleto.validacao} />

            {/* Top Campanhas e Atividades Recentes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <TopCampanhasCard topCampanhas={dashboardAdminCompleto.topCampanhas} />
              <AtividadesRecentCard atividades={dashboardAdminCompleto.atividades} />
            </div>

            {/* Distribuições */}
            <DistribuicoesChart distribuicoes={dashboardAdminCompleto.distribuicoes} />
          </div>
        );
      case "VENDEDOR":
        // Dashboard Premium para Vendedor (Mobile-First)
        if (!dashboardCompleto) {
          return <SkeletonDashboardVendedor />;
        }
        return (
          <div className="space-y-4 sm:space-y-6 md:space-y-8">
            {/* Saldo Card - Destaque */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <SaldoCard saldo={dashboardCompleto.saldo} />
            </motion.div>

            {/* Campanhas Ativas Carousel */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <CampanhasAtivasCarousel campanhas={dashboardCompleto.campanhas} />
            </motion.div>

            {/* Feed de Atividades */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <FeedDeAtividades
                historico={dashboardCompleto.historico}
                notificacoes={dashboardCompleto.notificacoes}
              />
            </motion.div>
          </div>
        );
      default:
        return (
          <p className="text-muted-foreground">
            Perfil de usuário desconhecido.
          </p>
        );
    }
  };


  return (
    <div className="flex-1 space-y-4 sm:space-y-6 p-4 sm:p-6 md:p-8 pt-4 sm:pt-6">
      {/* Cabeçalho com Animação (Mobile-First) */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between space-y-2"
      >
        <div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight bg-gradient-to-r 
                       from-primary to-primary/60 bg-clip-text text-transparent whitespace-nowrap">
            {getSaudacao(usuario?.nome)}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1 whitespace-nowrap">
            {getSubsaudacao(usuario?.papel)}
          </p>
        </div>
      </motion.div>

      {/* Renderização Condicional dos Dashboards */}
      {renderizarDashboard()}
    </div>
  );
}
