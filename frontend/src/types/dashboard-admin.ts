/**
 * ============================================================================
 * TIPOS: DASHBOARD ADMIN COMPLETO
 * ============================================================================
 * 
 * Tipos TypeScript para o dashboard completo do admin.
 * Sincronizado com o backend (dashboard.service.ts - getDashboardAdminCompleto)
 * 
 * @module DashboardAdmin
 * ============================================================================
 */

export interface DashboardAdminCompleto {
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
    financeiro: {
      totalPagoMesAtual: number;
      totalPagoMesAnterior: number;
      crescimentoFinanceiro: number;
      saldoDisponivel: number;
      saldoReservado: number;
      lotesPendentes: number;
      lotesPagosMes: number;
      relatoriosPendentes: number;
    };
  };
  validacao: {
    taxaValidacao: number;
    totalProcessados: number;
    validado: number;
    rejeitado: number;
    conflito_manual: number;
    em_analise: number;
    revalidado: number;
    topMotivosRejeicao: Array<{
      motivo: string;
      quantidade: number;
    }>;
  };
  evolucao: {
    vendas: Array<{
      data: Date;
      validadas: number;
      rejeitadas: number;
      emAnalise: number;
    }>;
  };
  topCampanhas: Array<{
    id: string;
    titulo: string;
    imagemUrl: string | null;
    totalVendas: number;
    ativa: boolean;
  }>;
  atividades: {
    validacoes: Array<{
      id: string;
      totalProcessados: number;
      validado: number;
      rejeitado: number;
      dataHora: Date;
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
      criadoEm: Date;
    }>;
    campanhas: Array<{
      id: string;
      titulo: string;
      dataInicio: Date;
      dataFim: Date;
      criadoEm: Date;
    }>;
  };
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

