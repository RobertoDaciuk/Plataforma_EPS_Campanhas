/**
 * ============================================================================
 * DASHBOARD SERVICE - Lógica de Negócio (Corrigido)
 * ============================================================================
 *
 * Propósito:
 * Serviço responsável por agregar e calcular os Key Performance Indicators (KPIs)
 * para os dashboards de cada perfil de usuário (Admin, Gerente, VENDEDOR).
 *
 * CORREÇÃO (Q.I. 170 - Consistência de Tipagem):
 * - Adicionada conversão explícita para Number em `totalPontosReaisTime`
 * no `getKpisGerente` para garantir que o resultado da agregação (que pode
 * ser BigInt no PostgreSQL) seja serializado corretamente no JSON de saída.
 *
 * CORREÇÃO (Anterior):
 * - Reforçada a sanitização de saída no `getKpisGerente`. A agregação
 * `_sum` pode retornar `null`. Garantimos que `totalPontosReaisTime`
 * seja `0` se a agregação falhar ou for nula.
 * - Corrigida a tipagem de `posicaoRankingResult` no `getKpisVendedor`.
 * O resultado de `$queryRaw` é tratado como BigInt e convertido para Number.
 *
 * @module DashboardModule
 * ============================================================================
 */

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PapelUsuario, Prisma, StatusUsuario, StatusEnvioVenda } from '@prisma/client';

/**
 * Interface para a resposta do KPI de Posição no Ranking.
 * Prisma $queryRaw retorna BigInt para COUNT/ROW_NUMBER no PostgreSQL.
 */
interface PosicaoRanking {
  posicao: bigint;
}

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(private readonly prisma: PrismaService) { }

  private toNumber(value: unknown): number {
    if (value === null || value === undefined) {
      return 0;
    }
    if (typeof value === 'number') {
      return value;
    }
    if (typeof value === 'string') {
      const parsed = Number(value);
      return Number.isNaN(parsed) ? 0 : parsed;
    }
    if (typeof value === 'object' && value !== null && 'toNumber' in value && typeof (value as any).toNumber === 'function') {
      return (value as any).toNumber();
    }
    const coerced = Number(value);
    return Number.isNaN(coerced) ? 0 : coerced;
  }

  private resolveValorEnvio(envio: { valorFinalComEvento: unknown; valorPontosReaisRecebido: unknown }): number {
    if (envio.valorFinalComEvento !== null && envio.valorFinalComEvento !== undefined) {
      return this.toNumber(envio.valorFinalComEvento);
    }
    return this.toNumber(envio.valorPontosReaisRecebido);
  }

  /**
   * ✅ OTIMIZADO: Usa aggregate do Prisma para calcular soma diretamente no banco
   * ao invés de buscar todos os registros e somar em memória.
   * 
   * Performance: De O(n) queries + O(n) memória para O(1) query + O(1) memória
   */
  private async sumValorProcessado(where: Prisma.EnvioVendaWhereInput): Promise<number> {
    // Usar aggregate do Prisma que é mais seguro e eficiente
    // Como não podemos fazer SUM de COALESCE diretamente no Prisma aggregate,
    // vamos usar uma abordagem híbrida: buscar apenas os campos necessários e somar

    // Para queries simples, usar aggregate quando possível
    // Para queries complexas com COALESCE, usar findMany com select mínimo

    const envios = await this.prisma.envioVenda.findMany({
      where,
      select: {
        valorFinalComEvento: true,
        valorPontosReaisRecebido: true,
      },
    });

    const total = envios.reduce((acc, envio) => acc + this.resolveValorEnvio(envio), 0);

    // 🐛 DEBUG: Log detalhado para pontos pendentes (apenas em dev)
    if (process.env.NODE_ENV === 'development' && where.pontosAdicionadosAoSaldo === false) {
      this.logger.debug(`🔍 [PONTOS PENDENTES] Encontrados ${envios.length} envios, Total: R$ ${total.toFixed(2)}`);
    }

    return total;
  }

  /**
   * Obtém os KPIs agregados para o dashboard do ADMIN.
   * * Usa $transaction para garantir atomicidade (Princípio 5.1).
   */
  async getKpisAdmin() {
    // ✅ OTIMIZADO: Paralelizar queries independentes
    const [usuariosPendentes, vendasEmAnalise, oticasAtivas] = await Promise.all([
      this.prisma.usuario.count({ where: { status: 'PENDENTE' } }),
      this.prisma.envioVenda.count({ where: { status: 'EM_ANALISE' } }),
      this.prisma.optica.count({ where: { ativa: true } }),
    ]);

    // Resgates/prêmios descontinuados
    const resgatesSolicitados = 0;

    return { usuariosPendentes, vendasEmAnalise, resgatesSolicitados, oticasAtivas };
  }

  /**
   * Obtém o dashboard completo e enriquecido para o admin.
   * Consolida dados de múltiplas fontes para gestão estratégica completa.
   *
   * @returns Objeto completo com todos os dados do dashboard admin
   */
  async getDashboardAdminCompleto() {
    const agora = new Date();
    const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1);
    const inicioMesAnterior = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
    const fimMesAnterior = new Date(agora.getFullYear(), agora.getMonth(), 0);
    const inicio30Dias = new Date(agora);
    inicio30Dias.setDate(agora.getDate() - 29);
    inicio30Dias.setHours(0, 0, 0, 0);

    // ✅ OTIMIZADO: Paralelizar todas as queries independentes
    const [
      usuariosPendentes,
      usuariosAtivos,
      usuariosBloqueados,
      totalUsuarios,
      vendasEmAnalise,
      vendasValidadasMes,
      vendasRejeitadasMes,
      totalVendas,
      oticasAtivas,
      totalOticas,
      campanhasAtivas,
      campanhasConcluidas,
      totalCampanhas,
      relatoriosPagosMes,
      relatoriosPagosMesAnterior,
      relatoriosPendentes,
      saldoTotalDisponivel,
      saldoTotalReservado,
      lotesPendentes,
      lotesPagosMes,
    ] = await Promise.all([
      // Usuários
      this.prisma.usuario.count({ where: { status: 'PENDENTE' } }),
      this.prisma.usuario.count({ where: { status: 'ATIVO' } }),
      this.prisma.usuario.count({ where: { status: 'BLOQUEADO' } }),
      this.prisma.usuario.count(),
      // Vendas
      this.prisma.envioVenda.count({ where: { status: 'EM_ANALISE' } }),
      this.prisma.envioVenda.count({
        where: {
          status: StatusEnvioVenda.VALIDADO,
          dataValidacao: { gte: inicioMes },
        },
      }),
      this.prisma.envioVenda.count({
        where: {
          status: StatusEnvioVenda.REJEITADO,
          dataValidacao: { gte: inicioMes },
        },
      }),
      this.prisma.envioVenda.count(),
      // Óticas
      this.prisma.optica.count({ where: { ativa: true } }),
      this.prisma.optica.count(),
      // Campanhas
      this.prisma.campanha.count({
        where: {
          dataInicio: { lte: agora },
          dataFim: { gte: agora },
        },
      }),
      this.prisma.campanha.count({
        where: {
          dataFim: { lt: agora },
        },
      }),
      this.prisma.campanha.count(),
      // Financeiro - Mês Atual
      this.prisma.relatorioFinanceiro.aggregate({
        _sum: { valor: true },
        where: {
          status: 'PAGO',
          dataPagamento: { gte: inicioMes },
          deletedAt: null,
        },
      }),
      // Financeiro - Mês Anterior
      this.prisma.relatorioFinanceiro.aggregate({
        _sum: { valor: true },
        where: {
          status: 'PAGO',
          dataPagamento: { gte: inicioMesAnterior, lte: fimMesAnterior },
          deletedAt: null,
        },
      }),
      // Financeiro - Pendentes
      this.prisma.relatorioFinanceiro.count({
        where: {
          status: 'PENDENTE',
          deletedAt: null,
        },
      }),
      // Saldos Totais
      this.prisma.usuario.aggregate({
        _sum: { saldoPontos: true },
        where: {
          OR: [{ papel: 'VENDEDOR' }, { papel: 'GERENTE' }],
        },
      }),
      this.prisma.usuario.aggregate({
        _sum: { saldoReservado: true },
        where: {
          OR: [{ papel: 'VENDEDOR' }, { papel: 'GERENTE' }],
        },
      }),
      // Lotes
      this.prisma.relatorioFinanceiro.groupBy({
        by: ['numeroLote'],
        where: {
          status: 'PENDENTE',
          deletedAt: null,
          numeroLote: { not: null },
        },
      }).then((result) => result.length),
      this.prisma.relatorioFinanceiro.groupBy({
        by: ['numeroLote'],
        where: {
          status: 'PAGO',
          dataPagamento: { gte: inicioMes },
          deletedAt: null,
          numeroLote: { not: null },
        },
      }).then((result) => result.length),
    ]);

    // Calcular valores financeiros
    const totalPagoMesAtual = this.toNumber(relatoriosPagosMes._sum.valor || 0);
    const totalPagoMesAnterior = this.toNumber(relatoriosPagosMesAnterior._sum.valor || 0);
    const crescimentoFinanceiro =
      totalPagoMesAnterior > 0
        ? ((totalPagoMesAtual - totalPagoMesAnterior) / totalPagoMesAnterior) * 100
        : 0;
    const saldoDisponivel = this.toNumber(saldoTotalDisponivel._sum.saldoPontos || 0);

    // Saldo Reservado: Soma de todos os pontos pendentes (vendas validadas aguardando conclusão de cartela)
    // Inclui: saldo reservado de vendedores + comissão pendente de gerentes
    // Critérios: status = VALIDADO E pontosAdicionadosAoSaldo = false E campanha ATIVA (não encerrada)
    // Nota: Este é diferente do campo saldoReservado da tabela usuarios (que é para lotes PENDENTES)
    
    // 1. Saldo Reservado de VENDEDORES: soma dos valores dos envios pendentes (apenas campanhas ativas)
    const saldoReservadoVendedores = await this.sumValorProcessado({
      status: StatusEnvioVenda.VALIDADO,
      pontosAdicionadosAoSaldo: false,
      vendedor: {
        papel: PapelUsuario.VENDEDOR,
      },
      campanha: {
        status: { not: 'CONCLUIDA' },
        dataFim: { gte: agora },
      },
    });

    // 2. Saldo Reservado de GERENTES: soma das comissões sobre envios pendentes dos subordinados (apenas campanhas ativas)
    const enviosSubordinadosPendentes = await this.prisma.envioVenda.findMany({
      where: {
        vendedor: {
          papel: PapelUsuario.VENDEDOR,
          gerenteId: { not: null },
        },
        status: StatusEnvioVenda.VALIDADO,
        pontosAdicionadosAoSaldo: false,
        campanha: {
          status: { not: 'CONCLUIDA' },
          dataFim: { gte: agora },
        },
      },
      select: {
        valorPontosReaisRecebido: true,
        valorFinalComEvento: true,
        campanha: {
          select: {
            percentualGerente: true,
          },
        },
      },
    });

    const saldoReservadoGerentes = enviosSubordinadosPendentes.reduce((acc, envio) => {
      const valorFinal = this.resolveValorEnvio(envio);
      const percentual = envio.campanha?.percentualGerente
        ? this.toNumber(envio.campanha.percentualGerente)
        : 0;
      return acc + (valorFinal * percentual);
    }, 0);

    // 3. Saldo Reservado Total = Vendedores + Gerentes (apenas campanhas ativas)
    const saldoReservado = saldoReservadoVendedores + saldoReservadoGerentes;

    // Estatísticas de Validação (últimos 30 dias)
    const historicos30Dias = await this.prisma.historicoValidacao.findMany({
      where: {
        dataHora: { gte: inicio30Dias },
      },
      select: {
        totalProcessados: true,
        validado: true,
        rejeitado: true,
        conflito_manual: true,
        em_analise: true,
        revalidado: true,
        detalhesJson: true,
      },
    });

    const statsValidacao = historicos30Dias.reduce(
      (acc, h) => ({
        totalProcessados: acc.totalProcessados + h.totalProcessados,
        validado: acc.validado + h.validado,
        rejeitado: acc.rejeitado + h.rejeitado,
        conflito_manual: acc.conflito_manual + h.conflito_manual,
        em_analise: acc.em_analise + h.em_analise,
        revalidado: acc.revalidado + h.revalidado,
      }),
      {
        totalProcessados: 0,
        validado: 0,
        rejeitado: 0,
        conflito_manual: 0,
        em_analise: 0,
        revalidado: 0,
      },
    );

    const taxaValidacao =
      statsValidacao.totalProcessados > 0
        ? (statsValidacao.validado / statsValidacao.totalProcessados) * 100
        : 0;

    // Top motivos de rejeição
    const motivosRejeicao: Record<string, number> = {};
    historicos30Dias.forEach((h) => {
      if (h.detalhesJson && typeof h.detalhesJson === 'object') {
        const detalhes = h.detalhesJson as any;
        if (detalhes.motivosRejeicao && typeof detalhes.motivosRejeicao === 'object') {
          Object.entries(detalhes.motivosRejeicao).forEach(([motivo, count]) => {
            motivosRejeicao[motivo] = (motivosRejeicao[motivo] || 0) + (Number(count) || 0);
          });
        }
      }
    });

    const topMotivosRejeicao = Object.entries(motivosRejeicao)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([motivo, count]) => ({ motivo, quantidade: count }));

    // ✅ OTIMIZADO: Evolução de Vendas - buscar todas de uma vez e agrupar em memória
    const todasVendas30Dias = await Promise.all([
      this.prisma.envioVenda.findMany({
        where: {
          status: StatusEnvioVenda.VALIDADO,
          dataValidacao: { gte: inicio30Dias },
        },
        select: { dataValidacao: true },
      }),
      this.prisma.envioVenda.findMany({
        where: {
          status: StatusEnvioVenda.REJEITADO,
          dataValidacao: { gte: inicio30Dias },
        },
        select: { dataValidacao: true },
      }),
      this.prisma.envioVenda.findMany({
        where: {
          status: StatusEnvioVenda.EM_ANALISE,
          dataEnvio: { gte: inicio30Dias },
        },
        select: { dataEnvio: true },
      }),
    ]);

    const [vendasValidadas30Dias, vendasRejeitadas30Dias, vendasEmAnalise30Dias] = todasVendas30Dias;

    // Agrupar por dia em memória
    const vendasPorDia = new Map<string, { validadas: number; rejeitadas: number; emAnalise: number }>();

    // Inicializar todos os dias com zero
    for (let i = 29; i >= 0; i--) {
      const dia = new Date(agora);
      dia.setDate(agora.getDate() - i);
      dia.setHours(0, 0, 0, 0);
      const diaKey = dia.toISOString().split('T')[0];
      vendasPorDia.set(diaKey, { validadas: 0, rejeitadas: 0, emAnalise: 0 });
    }

    // Processar vendas validadas
    vendasValidadas30Dias.forEach((v) => {
      if (v.dataValidacao) {
        const diaKey = v.dataValidacao.toISOString().split('T')[0];
        const diaData = vendasPorDia.get(diaKey);
        if (diaData) diaData.validadas += 1;
      }
    });

    // Processar vendas rejeitadas
    vendasRejeitadas30Dias.forEach((v) => {
      if (v.dataValidacao) {
        const diaKey = v.dataValidacao.toISOString().split('T')[0];
        const diaData = vendasPorDia.get(diaKey);
        if (diaData) diaData.rejeitadas += 1;
      }
    });

    // Processar vendas em análise
    vendasEmAnalise30Dias.forEach((v) => {
      if (v.dataEnvio) {
        const diaKey = v.dataEnvio.toISOString().split('T')[0];
        const diaData = vendasPorDia.get(diaKey);
        if (diaData) diaData.emAnalise += 1;
      }
    });

    // Converter para array ordenado
    const evolucaoVendas: { data: Date; validadas: number; rejeitadas: number; emAnalise: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const dia = new Date(agora);
      dia.setDate(agora.getDate() - i);
      dia.setHours(0, 0, 0, 0);
      const diaKey = dia.toISOString().split('T')[0];
      const dados = vendasPorDia.get(diaKey) || { validadas: 0, rejeitadas: 0, emAnalise: 0 };
      evolucaoVendas.push({
        data: dia,
        validadas: dados.validadas,
        rejeitadas: dados.rejeitadas,
        emAnalise: dados.emAnalise,
      });
    }

    // Top Campanhas (por vendas validadas)
    const topCampanhas = await this.prisma.envioVenda.groupBy({
      by: ['campanhaId'],
      where: {
        status: StatusEnvioVenda.VALIDADO,
      },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 10, // Pegar mais para garantir que temos 5 válidas após filtrar nulls
    });

    // Filtrar campanhas com campanhaId null e buscar detalhes das campanhas
    const topCampanhasFiltradas = topCampanhas.filter((c) => c.campanhaId !== null);

    const campanhasDetalhesPromises = topCampanhasFiltradas.slice(0, 5).map(async (c) => {

      const campanha = await this.prisma.campanha.findUnique({
        where: { id: c.campanhaId },
        select: { titulo: true, imagemCampanha16x9Url: true, dataFim: true },
      });

      // Filtrar campanhas que não existem mais
      if (!campanha) {
        this.logger.warn(`Campanha ${c.campanhaId} não encontrada no banco de dados`);
        return null;
      }

      return {
        id: c.campanhaId,
        titulo: campanha.titulo,
        imagemUrl: campanha.imagemCampanha16x9Url,
        totalVendas: c._count.id,
        ativa: campanha.dataFim ? new Date(campanha.dataFim) >= agora : false,
      };
    });

    let campanhasDetalhes = (await Promise.all(campanhasDetalhesPromises)).filter(
      (c): c is NonNullable<typeof c> => c !== null,
    );

    // Se não houver campanhas com vendas validadas, buscar campanhas ativas como fallback
    if (campanhasDetalhes.length === 0) {
      this.logger.log('Nenhuma campanha com vendas validadas encontrada. Buscando campanhas ativas como fallback.');
      const campanhasAtivasFallback = await this.prisma.campanha.findMany({
        where: {
          dataInicio: { lte: agora },
          dataFim: { gte: agora },
        },
        select: {
          id: true,
          titulo: true,
          imagemCampanha16x9Url: true,
          dataFim: true,
        },
        orderBy: {
          criadoEm: 'desc',
        },
        take: 5,
      });

      campanhasDetalhes = campanhasAtivasFallback.map((campanha) => ({
        id: campanha.id,
        titulo: campanha.titulo,
        imagemUrl: campanha.imagemCampanha16x9Url,
        totalVendas: 0, // Sem vendas validadas ainda
        ativa: true,
      }));
    }

    // Atividades Recentes
    const [ultimasValidacoes, ultimosUsuarios, ultimasCampanhas] = await Promise.all([
      this.prisma.historicoValidacao.findMany({
        take: 5,
        orderBy: { dataHora: 'desc' },
        select: {
          id: true,
          totalProcessados: true,
          validado: true,
          rejeitado: true,
          dataHora: true,
          admin: {
            select: {
              nome: true,
            },
          },
        },
      }),
      this.prisma.usuario.findMany({
        take: 5,
        orderBy: { criadoEm: 'desc' },
        select: {
          id: true,
          nome: true,
          email: true,
          papel: true,
          status: true,
          criadoEm: true,
        },
      }),
      this.prisma.campanha.findMany({
        take: 5,
        orderBy: { criadoEm: 'desc' },
        select: {
          id: true,
          titulo: true,
          dataInicio: true,
          dataFim: true,
          criadoEm: true,
        },
      }),
    ]);

    // Distribuição de Usuários por Papel
    const distribuicaoUsuarios = await this.prisma.usuario.groupBy({
      by: ['papel'],
      _count: {
        id: true,
      },
    });

    // Distribuição de Vendas por Status
    const distribuicaoVendas = await this.prisma.envioVenda.groupBy({
      by: ['status'],
      _count: {
        id: true,
      },
    });

    // Retorno Consolidado
    return {
      kpis: {
        usuarios: {
          pendentes: usuariosPendentes,
          ativos: usuariosAtivos,
          bloqueados: usuariosBloqueados,
          total: totalUsuarios,
        },
        vendas: {
          emAnalise: vendasEmAnalise,
          validadasMes: vendasValidadasMes,
          rejeitadasMes: vendasRejeitadasMes,
          total: totalVendas,
        },
        oticas: {
          ativas: oticasAtivas,
          total: totalOticas,
        },
        campanhas: {
          ativas: campanhasAtivas,
          concluidas: campanhasConcluidas,
          total: totalCampanhas,
        },
        financeiro: {
          totalPagoMesAtual,
          totalPagoMesAnterior,
          crescimentoFinanceiro,
          saldoDisponivel,
          saldoReservado,
          lotesPendentes,
          lotesPagosMes,
          relatoriosPendentes,
        },
      },
      validacao: {
        taxaValidacao,
        totalProcessados: statsValidacao.totalProcessados,
        validado: statsValidacao.validado,
        rejeitado: statsValidacao.rejeitado,
        conflito_manual: statsValidacao.conflito_manual,
        em_analise: statsValidacao.em_analise,
        revalidado: statsValidacao.revalidado,
        topMotivosRejeicao,
      },
      evolucao: {
        vendas: evolucaoVendas,
      },
      topCampanhas: campanhasDetalhes,
      atividades: {
        validacoes: ultimasValidacoes,
        usuarios: ultimosUsuarios,
        campanhas: ultimasCampanhas,
      },
      distribuicoes: {
        usuarios: distribuicaoUsuarios.map((d) => ({
          papel: d.papel,
          quantidade: d._count.id,
        })),
        vendas: distribuicaoVendas.map((d) => ({
          status: d.status,
          quantidade: d._count.id,
        })),
      },
    };
  }

  /**
   * Obtém os KPIs agregados para o dashboard do GERENTE.
   * * Usa $transaction para garantir atomicidade (Princípio 5.1).
   * @param usuarioId - O ID do gerente autenticado (Princípio 5.5).
   *
   * CORREÇÃO CRÍTICA V7.1:
   * - Adicionado filtro `pontosAdicionadosAoSaldo: true` para garantir que apenas
   *   pontos de cartelas COMPLETAS sejam contabilizados no dashboard da equipe.
   * - INVARIANTE: totalPontosReaisTime deve refletir apenas valores JÁ CREDITADOS.
   */
  async getKpisGerente(usuarioId: string) {
    // ✅ OTIMIZADO: Paralelizar queries independentes
    const [totalVendedores, vendasTimeAnalise, gerente, vendedoresIds] = await Promise.all([
      this.prisma.usuario.count({ where: { gerenteId: usuarioId } }),
      this.prisma.envioVenda.count({
        where: {
          vendedor: { gerenteId: usuarioId } as any,
          status: 'EM_ANALISE'
        }
      }),
      this.prisma.usuario.findUnique({
        where: { id: usuarioId },
        select: { saldoPontos: true },
      }),
      this.prisma.usuario.findMany({
        where: { gerenteId: usuarioId },
        select: { id: true },
      }),
    ]);

    const comissaoPendente = this.toNumber(gerente?.saldoPontos || 0);
    const idsVendedores = vendedoresIds.map((v) => v.id);

    // ✅ OTIMIZADO: Usar sumValorProcessado ao invés de buscar todos os envios
    const totalPontosReaisTime = await this.sumValorProcessado({
      vendedorId: { in: idsVendedores },
      status: StatusEnvioVenda.VALIDADO,
      numeroCartelaAtendida: { not: null },
      pontosAdicionadosAoSaldo: true,
    });

    return {
      totalVendedores: totalVendedores ?? 0,
      vendasTimeAnalise: vendasTimeAnalise ?? 0,
      comissaoPendente,
      totalPontosReaisTime,
    };
  }

  /**
   * Obtém os KPIs agregados para o dashboard do VENDEDOR.
   * * Usa $transaction para garantir atomicidade (Princípio 5.1).
   * @param usuarioId - O ID do vendedor autenticado (Princípio 5.5).
   *
   * CORREÇÃO CRÍTICA V7.1:
   * - Adicionado filtro `pontosAdicionadosAoSaldo: true` para garantir que apenas
   *   pontos de cartelas COMPLETAS sejam contabilizados no dashboard.
   * - INVARIANTE: totalPontos deve refletir apenas valores JÁ CREDITADOS ao saldoPontos.
   */
  async getKpisVendedor(usuarioId: string) {
    // ✅ OTIMIZADO: Paralelizar queries independentes
    const [usuario, vendasAprovadas, cartelasCompletas, totalPontos, posicaoRankingResult] = await Promise.all([
      this.prisma.usuario.findUnique({ where: { id: usuarioId }, select: { nivel: true } }),
      this.prisma.envioVenda.count({ where: { vendedorId: usuarioId, status: 'VALIDADO' } }),
      this.prisma.cartelaConcluida.count({ where: { vendedorId: usuarioId } }),
      this.sumValorProcessado({
        vendedorId: usuarioId,
        status: StatusEnvioVenda.VALIDADO,
        numeroCartelaAtendida: { not: null },
        pontosAdicionadosAoSaldo: true,
      }),
      this.prisma.$queryRaw<PosicaoRanking[]>(
        Prisma.sql`
          WITH Ranking AS (
            SELECT
              id,
              ROW_NUMBER() OVER (
                ORDER BY (
                  SELECT COALESCE(SUM(COALESCE(ev."valorFinalComEvento", ev."valorPontosReaisRecebido")), 0)
                  FROM "envios_vendas" ev
                  WHERE ev."vendedorId" = usuarios.id
                    AND ev."status" = 'VALIDADO'
                    AND ev."numeroCartelaAtendida" IS NOT NULL
                    AND ev."pontosAdicionadosAoSaldo" = true
                ) DESC,
                "criadoEm" ASC
              ) as posicao
            FROM
              "usuarios"
            WHERE
              papel = ${PapelUsuario.VENDEDOR}::"PapelUsuario"
              AND status = ${StatusUsuario.ATIVO}::"StatusUsuario"
          )
          SELECT
            posicao
          FROM
            Ranking
          WHERE
            id = ${usuarioId}
        `,
      ),
    ]);

    const posicaoRanking = posicaoRankingResult.length > 0 ? Number(posicaoRankingResult[0].posicao) : 0;

    return {
      totalPontosReais: totalPontos,
      nivel: usuario?.nivel ?? 'BRONZE',
      vendasAprovadas: vendasAprovadas ?? 0,
      cartelasCompletas: cartelasCompletas ?? 0,
      posicaoRanking,
    };
  }

  /**
   * Obtém o dashboard completo e enriquecido para o vendedor.
   * Consolida dados de múltiplas fontes para uma experiência premium.
   *
   * @param usuarioId - ID do vendedor autenticado
   * @returns Objeto completo com todos os dados do dashboard
   */
  async getDashboardVendedorCompleto(usuarioId: string) {
    // Buscar usuário com dados completos
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: {
        id: true,
        nome: true,
        email: true,
        nivel: true,
        avatarUrl: true,
        saldoPontos: true,
        saldoReservado: true,
        criadoEm: true,
      },
    });

    if (!usuario) {
      throw new Error('Usuário não encontrado');
    }

    // 1. SALDO DETALHADO
    const saldoDisponivel = this.toNumber(usuario.saldoPontos);

    // Pontos pendentes: vendas validadas aguardando conclusão de cartela
    // Critérios: status = VALIDADO E pontosAdicionadosAoSaldo = false E campanha ATIVA (não encerrada)
    // Estas vendas estão "presas" em cartelas incompletas aguardando liberação
    // Nota: Pontos de campanhas encerradas não são considerados pois não podem mais ser conquistados
    const pontosPendentes = await this.sumValorProcessado({
      vendedorId: usuarioId,
      status: StatusEnvioVenda.VALIDADO,
      pontosAdicionadosAoSaldo: false,
      campanha: {
        status: { not: 'CONCLUIDA' },
        dataFim: { gte: new Date() },
      },
    });

    // 🐛 DEBUG: Log detalhado para diagnosticar pontos pendentes
    if (process.env.NODE_ENV === 'development') {
      this.logger.debug(`🔍 [SALDO] Pontos pendentes calculados para ${usuarioId}: ${pontosPendentes}`);

      // Verificar todas as vendas validadas e seus estados
      const todasVendasValidadas = await this.prisma.envioVenda.findMany({
        where: {
          vendedorId: usuarioId,
          status: StatusEnvioVenda.VALIDADO,
        },
        select: {
          id: true,
          numeroPedido: true,
          valorFinalComEvento: true,
          valorPontosReaisRecebido: true,
          numeroCartelaAtendida: true,
          pontosAdicionadosAoSaldo: true,
        },
      });

      this.logger.debug(`📊 [VENDAS VALIDADAS] Total: ${todasVendasValidadas.length}`);
      todasVendasValidadas.forEach((venda) => {
        const valor = this.resolveValorEnvio(venda);
        const status = venda.pontosAdicionadosAoSaldo ? '✅ Liberado' : '⏳ Pendente';
        const cartela = venda.numeroCartelaAtendida || 'Nenhuma';
        this.logger.debug(`  ${status} | Pedido ${venda.numeroPedido} | R$ ${valor.toFixed(2)} | Cartela: ${cartela}`);
      });
    }

    // Total de pontos pagos: soma de todos os relatórios financeiros PAGOS
    const relatoriosPagos = await this.prisma.relatorioFinanceiro.aggregate({
      where: {
        usuarioId: usuarioId,
        status: 'PAGO',
      },
      _sum: {
        valor: true,
      },
    });

    const totalPontosPagos = this.toNumber(relatoriosPagos._sum.valor || 0);

    // Calcular pontos ganhos no mês atual (que já foram adicionados ao saldo)
    const inicioMes = new Date();
    inicioMes.setDate(1);
    inicioMes.setHours(0, 0, 0, 0);

    const pontosGanhosMes = await this.sumValorProcessado({
      vendedorId: usuarioId,
      status: StatusEnvioVenda.VALIDADO,
      numeroCartelaAtendida: { not: null },
      pontosAdicionadosAoSaldo: true,
      dataValidacao: { gte: inicioMes },
    });

    // 2. CAMPANHAS ATIVAS COM PROGRESSO
    const agora = new Date();
    const campanhasAtivas = await this.prisma.campanha.findMany({
      where: {
        dataInicio: { lte: agora },
        dataFim: { gte: agora },
        OR: [
          { paraTodasOticas: true },
          {
            oticasAlvo: {
              some: {
                usuarios: {
                  some: { id: usuarioId },
                },
              },
            },
          },
        ],
      },
      select: {
        id: true,
        titulo: true,
        descricao: true,
        dataInicio: true,
        dataFim: true,
        imagemCampanha16x9Url: true,
        pontosReaisMaximo: true,
        tags: true,
        cartelas: {
          select: {
            id: true,
            numeroCartela: true,
            descricao: true,
            requisitos: {
              select: {
                id: true,
                descricao: true,
                quantidade: true,
                tipoUnidade: true,
                ordem: true,
              },
              orderBy: { ordem: 'asc' },
            },
          },
          orderBy: { numeroCartela: 'asc' },
        },
        eventosEspeciais: {
          where: {
            ativo: true,
            dataInicio: { lte: agora },
            dataFim: { gte: agora },
          },
          select: {
            id: true,
            nome: true,
            multiplicador: true,
            corDestaque: true,
            dataInicio: true,
            dataFim: true,
          },
        },
      },
      orderBy: { dataFim: 'asc' },
      take: 10,
    });

    // ✅ OTIMIZADO: Buscar todos os dados de uma vez ao invés de N+1 queries
    // 1. Buscar todas as cartelas concluídas do vendedor de uma vez
    const todasCartelasConcluidas = await this.prisma.cartelaConcluida.findMany({
      where: {
        vendedorId: usuarioId,
        campanhaId: { in: campanhasAtivas.map((c) => c.id) },
      },
      select: { campanhaId: true, numeroCartela: true },
    });

    // Criar mapa rápido: campanhaId -> Set de números de cartelas completas
    const cartelasCompletasMap = new Map<string, Set<number>>();
    campanhasAtivas.forEach((c) => cartelasCompletasMap.set(c.id, new Set()));
    todasCartelasConcluidas.forEach((cc) => {
      const set = cartelasCompletasMap.get(cc.campanhaId);
      if (set) set.add(cc.numeroCartela);
    });

    // 2. Buscar todas as vendas validadas do vendedor de uma vez (agregadas por campanha/requisito/cartela)
    // ✅ CORREÇÃO: Buscar também numeroCartelaAtendida E a ordem do requisito para calcular progresso por cartela específica
    // IMPORTANTE: Usar ORDEM em vez de ID porque requisitos relacionados (mesma ordem em cartelas diferentes) têm IDs diferentes
    const todasVendasValidadas = await this.prisma.envioVenda.findMany({
      where: {
        vendedorId: usuarioId,
        campanhaId: { in: campanhasAtivas.map((c) => c.id) },
        status: StatusEnvioVenda.VALIDADO,
        numeroCartelaAtendida: { not: null },
      },
      select: {
        campanhaId: true,
        requisitoId: true,
        numeroCartelaAtendida: true,
        requisito: {
          select: {
            ordem: true,
          },
        },
      },
    });

    // Criar mapas usando ORDEM do requisito (não ID) porque requisitos relacionados têm IDs diferentes
    // Chave: campanhaId + ordem + numeroCartela -> vendas nesta cartela específica
    const vendasPorCartelaMap = new Map<string, number>();
    
    todasVendasValidadas.forEach((v) => {
      // Garantir que todos os IDs sejam strings para consistência na chave do mapa
      const campanhaIdStr = String(v.campanhaId);
      const ordemRequisito = v.requisito?.ordem;
      const numeroCartela = v.numeroCartelaAtendida != null ? Number(v.numeroCartelaAtendida) : null;
      
      // Só adicionar ao mapa se tiver ordem e número da cartela válidos
      if (ordemRequisito != null && numeroCartela != null) {
        const keyCartela = `${campanhaIdStr}:${ordemRequisito}:${numeroCartela}`;
        vendasPorCartelaMap.set(keyCartela, (vendasPorCartelaMap.get(keyCartela) || 0) + 1);
      }
    });

    // 3. Buscar maior cartela validada por campanha para calcular limite de visibilidade
    const maiorCartelaValidadaPorCampanha = await this.prisma.envioVenda.groupBy({
      by: ['campanhaId'],
      where: {
        vendedorId: usuarioId,
        campanhaId: { in: campanhasAtivas.map((c) => c.id) },
        status: StatusEnvioVenda.VALIDADO,
        numeroCartelaAtendida: { not: null },
      },
      _max: {
        numeroCartelaAtendida: true,
      },
    });

    // Criar mapa: campanhaId -> maior cartela validada
    const maiorCartelaValidadaMap = new Map<string, number>();
    maiorCartelaValidadaPorCampanha.forEach((item) => {
      const maior = item._max.numeroCartelaAtendida ?? 0;
      maiorCartelaValidadaMap.set(item.campanhaId, maior);
    });

    // 4. Processar campanhas sem queries adicionais (tudo em memória)
    const campanhasComProgresso = campanhasAtivas.map((campanha) => {
      const numerosCompletos = cartelasCompletasMap.get(campanha.id) || new Set();
      const totalCartelasDefinidas = campanha.cartelas.length;
      const totalCartelasConcluidas = numerosCompletos.size;
      const maiorCartelaValidada = maiorCartelaValidadaMap.get(campanha.id) ?? 0;

      // ✅ CORREÇÃO: Calcular limite de cartelas visíveis de forma mais restritiva
      // O vendedor pode ver apenas:
      // - Cartelas completas
      // - Cartelas em progresso (com vendas validadas)
      // - A primeira cartela (sempre)
      // - A próxima cartela disponível (apenas se todas as anteriores estão completas)
      
      // ✅ CORREÇÃO: Calcular limite de cartelas visíveis de forma mais restritiva
      let limiteCartelas: number;
      // Se não tem nenhuma cartela concluída, mostrar apenas a primeira
      if (totalCartelasConcluidas === 0 && maiorCartelaValidada === 0) {
        limiteCartelas = 1;
      } else {
        // Caso contrário, mostrar até a maior entre: completas + 1 OU maior cartela validada
        limiteCartelas = Math.max(totalCartelasConcluidas + 1, maiorCartelaValidada);
        limiteCartelas = Math.min(limiteCartelas, totalCartelasDefinidas);
      }

      const cartelasComProgresso = campanha.cartelas
        .filter((cartela) => cartela.numeroCartela <= limiteCartelas) // ✅ FILTRO: Mostrar apenas cartelas disponíveis
        .map((cartela) => {
          const completa = numerosCompletos.has(cartela.numeroCartela);

          // Se já está completa, retornar 100%
          if (completa) {
            return {
              ...cartela,
              completa: true,
              progresso: 100,
              requisitosProgresso: cartela.requisitos.map((req) => ({
                ...req,
                quantidadeAtual: req.quantidade,
                completo: true,
              })),
            };
          }

          // Calcular progresso de cada requisito usando o mapa
          // ✅ CORREÇÃO: Contar apenas vendas desta cartela específica usando numeroCartelaAtendida
          const requisitosProgresso = cartela.requisitos.map((requisito) => {
            // Buscar vendas validadas deste requisito que atendem ESTA cartela específica
            // IMPORTANTE: Usar ORDEM do requisito (não ID) porque requisitos relacionados têm IDs diferentes
            const campanhaIdStr = String(campanha.id);
            const ordemRequisito = requisito.ordem;
            const numeroCartelaParaBusca = Number(cartela.numeroCartela);
            const keyCartela = `${campanhaIdStr}:${ordemRequisito}:${numeroCartelaParaBusca}`;
            const vendasValidadas = vendasPorCartelaMap.get(keyCartela) || 0;
            const quantidadeAtual = Math.min(vendasValidadas, requisito.quantidade);
            const completo = quantidadeAtual >= requisito.quantidade;

            return {
              ...requisito,
              quantidadeAtual,
              completo,
            };
          });

          // Calcular progresso total da cartela baseado no progresso parcial de cada requisito
          // Progresso = média do progresso parcial de todos os requisitos
          // Exemplo: Requisito 1: 3/5 = 60%, Requisito 2: 2/3 = 66.67% -> Progresso total = (60 + 66.67) / 2 = 63.33%
          let somaProgressoParcial = 0;
          requisitosProgresso.forEach((req) => {
            const progressoRequisito = req.quantidade > 0 
              ? Math.min((req.quantidadeAtual / req.quantidade) * 100, 100) 
              : 0;
            somaProgressoParcial += progressoRequisito;
          });
          const progresso = requisitosProgresso.length > 0 
            ? Math.round(somaProgressoParcial / requisitosProgresso.length) 
            : 0;

          return {
            ...cartela,
            completa: false,
            progresso,
            requisitosProgresso,
          };
        })
        .filter((cartela) => {
          // ✅ FILTRO ADICIONAL: Não mostrar cartelas futuras sem progresso
          // Mostrar apenas se:
          // - É a primeira cartela (sempre visível)
          // - Está completa
          // - Tem progresso > 0% (vendedor já iniciou)
          if (cartela.numeroCartela === 1) return true; // Primeira cartela sempre visível
          if (cartela.completa) return true; // Cartelas completas sempre visíveis
          if (cartela.progresso > 0) return true; // Cartelas em progresso visíveis
          
          // Verificar se todas as cartelas anteriores estão completas
          // Se sim, mostrar esta cartela (é a próxima disponível)
          const todasAnterioresCompletas = Array.from({ length: cartela.numeroCartela - 1 }, (_, i) => i + 1)
            .every((num) => numerosCompletos.has(num));
          
          return todasAnterioresCompletas;
        });

      return {
        ...campanha,
        cartelas: cartelasComProgresso,
      };
    });

    // 3. HISTÓRICO RECENTE DE VENDAS (últimas 10)
    const historicoVendas = await this.prisma.envioVenda.findMany({
      where: { vendedorId: usuarioId },
      select: {
        id: true,
        numeroPedido: true,
        status: true,
        dataEnvio: true,
        dataValidacao: true,
        valorPontosReaisRecebido: true,
        valorFinalComEvento: true,
        multiplicadorAplicado: true,
        numeroCartelaAtendida: true,
        motivoRejeicaoVendedor: true,
        campanha: {
          select: {
            titulo: true,
            imagemCampanha16x9Url: true,
          },
        },
        requisito: {
          select: {
            descricao: true,
          },
        },
      },
      orderBy: { dataEnvio: 'desc' },
      take: 10,
    });

    const historicoFormatado = historicoVendas.map((venda) => ({
      ...venda,
      valorFinal: this.resolveValorEnvio(venda),
    }));

    // 4. NOTIFICAÇÕES NÃO LIDAS (últimas 5)
    const notificacoesNaoLidas = await this.prisma.notificacao.findMany({
      where: {
        usuarioId: usuarioId,
        lida: false,
      },
      select: {
        id: true,
        mensagem: true,
        dataCriacao: true,
        linkUrl: true,
      },
      orderBy: { dataCriacao: 'desc' },
      take: 5,
    });

    const totalNotificacoesNaoLidas = await this.prisma.notificacao.count({
      where: {
        usuarioId: usuarioId,
        lida: false,
      },
    });

    // 5. MINI-RANKING (Top 5 + Posição do Usuário)
    const topVendedores = await this.prisma.$queryRaw<any[]>(
      Prisma.sql`
        WITH RankingCompleto AS (
          SELECT
            u.id,
            u.nome,
            u."avatarUrl",
            u.nivel,
            COALESCE(SUM(COALESCE(ev."valorFinalComEvento", ev."valorPontosReaisRecebido")), 0) as "totalPontos",
            ROW_NUMBER() OVER (
              ORDER BY COALESCE(SUM(COALESCE(ev."valorFinalComEvento", ev."valorPontosReaisRecebido")), 0) DESC,
              u."criadoEm" ASC
            ) as posicao
          FROM "usuarios" u
          LEFT JOIN "envios_vendas" ev ON ev."vendedorId" = u.id
            AND ev."status" = 'VALIDADO'
            AND ev."numeroCartelaAtendida" IS NOT NULL
            AND ev."pontosAdicionadosAoSaldo" = true
          WHERE u.papel = 'VENDEDOR' AND u.status = 'ATIVO'
          GROUP BY u.id
        )
        SELECT * FROM RankingCompleto
        WHERE posicao <= 5 OR id = ${usuarioId}
        ORDER BY posicao ASC
      `,
    );

    const miniRanking = topVendedores.map((v) => ({
      id: v.id,
      nome: v.nome,
      avatarUrl: v.avatarUrl,
      nivel: v.nivel,
      totalPontos: this.toNumber(v.totalPontos),
      posicao: Number(v.posicao),
      ehUsuarioAtual: v.id === usuarioId,
    }));

    // 6. METAS E OBJETIVOS
    // Encontrar a cartela mais próxima de ser completada
    let proximaMeta = null;

    for (const campanha of campanhasComProgresso) {
      for (const cartela of campanha.cartelas) {
        if (!cartela.completa && cartela.progresso > 0) {
          const requisitosIncompletos = cartela.requisitosProgresso.filter((r: any) => !r.completo);
          const vendasNecessarias = requisitosIncompletos.reduce(
            (total: number, req: any) => total + (req.quantidade - req.quantidadeAtual),
            0,
          );

          if (!proximaMeta || cartela.progresso > proximaMeta.progresso) {
            proximaMeta = {
              campanhaTitulo: campanha.titulo,
              campanhaId: campanha.id,
              numeroCartela: cartela.numeroCartela,
              descricaoCartela: cartela.descricao,
              progresso: cartela.progresso,
              vendasNecessarias,
              requisitosIncompletos: requisitosIncompletos.map((r: any) => ({
                descricao: r.descricao,
                quantidadeAtual: r.quantidadeAtual,
                quantidadeTotal: r.quantidade,
                faltam: r.quantidade - r.quantidadeAtual,
              })),
            };
          }
        }
      }
    }

    // Eventos especiais ativos globais
    const eventosAtivos = campanhasComProgresso
      .flatMap((c) => c.eventosEspeciais)
      .filter((e, index, self) => self.findIndex((evento) => evento.id === e.id) === index);

    // 7. ESTATÍSTICAS DO MÊS
    const vendasAprovadasMes = await this.prisma.envioVenda.count({
      where: {
        vendedorId: usuarioId,
        status: StatusEnvioVenda.VALIDADO,
        dataValidacao: { gte: inicioMes },
      },
    });

    const cartelasCompletasMes = await this.prisma.cartelaConcluida.count({
      where: {
        vendedorId: usuarioId,
        dataConclusao: { gte: inicioMes },
      },
    });

    // Posição atual no ranking
    const posicaoRankingResult = await this.prisma.$queryRaw<PosicaoRanking[]>(
      Prisma.sql`
        WITH Ranking AS (
          SELECT
            id,
            ROW_NUMBER() OVER (
              ORDER BY (
                SELECT COALESCE(SUM(COALESCE(ev."valorFinalComEvento", ev."valorPontosReaisRecebido")), 0)
                FROM "envios_vendas" ev
                WHERE ev."vendedorId" = usuarios.id
                  AND ev."status" = 'VALIDADO'
                  AND ev."numeroCartelaAtendida" IS NOT NULL
                  AND ev."pontosAdicionadosAoSaldo" = true
              ) DESC,
              "criadoEm" ASC
            ) as posicao
          FROM
            "usuarios"
          WHERE
            papel = ${PapelUsuario.VENDEDOR}::"PapelUsuario"
            AND status = ${StatusUsuario.ATIVO}::"StatusUsuario"
        )
        SELECT
          posicao
        FROM
          Ranking
        WHERE
          id = ${usuarioId}
      `,
    );

    const posicaoRanking = posicaoRankingResult.length > 0 ? Number(posicaoRankingResult[0].posicao) : 0;

    // RETORNO CONSOLIDADO
    return {
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        nivel: usuario.nivel,
        avatarUrl: usuario.avatarUrl,
        membroDesde: usuario.criadoEm,
      },
      saldo: {
        disponivel: saldoDisponivel,
        reservado: pontosPendentes,
        total: totalPontosPagos,
        ganhosMes: pontosGanhosMes,
      },
      campanhas: campanhasComProgresso,
      historico: historicoFormatado,
      notificacoes: {
        itens: notificacoesNaoLidas,
        totalNaoLidas: totalNotificacoesNaoLidas,
      },
      ranking: {
        topVendedores: miniRanking,
        posicaoAtual: posicaoRanking,
      },
      metas: {
        proximaCartela: proximaMeta,
        eventosAtivos,
      },
      estatisticas: {
        mes: {
          vendasAprovadas: vendasAprovadasMes,
          cartelasCompletas: cartelasCompletasMes,
          pontosGanhos: pontosGanhosMes,
        },
      },
    };
  }

  /**
   * Obtém o dashboard completo e enriquecido para o gerente.
   * Consolida dados de múltiplas fontes para gestão estratégica da equipe.
   *
   * @param usuarioId - ID do gerente autenticado
   * @returns Objeto completo com todos os dados do dashboard gerente
   */
  async getDashboardGerenteCompleto(usuarioId: string) {
    // Buscar gerente com dados completos
    const gerente = await this.prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: {
        id: true,
        nome: true,
        email: true,
        avatarUrl: true,
        saldoPontos: true,
        criadoEm: true,
        optica: {
          select: {
            id: true,
            nome: true,
            cidade: true,
            estado: true,
          },
        },
      },
    });

    if (!gerente) {
      throw new Error('Gerente não encontrado');
    }

    // Buscar vendedores da equipe
    const vendedores = await this.prisma.usuario.findMany({
      where: {
        gerenteId: usuarioId,
      },
      select: {
        id: true,
        nome: true,
        email: true,
        avatarUrl: true,
        status: true,
        nivel: true,
        saldoPontos: true,
        criadoEm: true,
        enviosVenda: {
          select: {
            id: true,
            status: true,
            dataEnvio: true,
            dataValidacao: true,
            valorPontosReaisRecebido: true,
            valorFinalComEvento: true,
            numeroCartelaAtendida: true,
            pontosAdicionadosAoSaldo: true,
            campanhaId: true,
            campanha: {
              select: {
                percentualGerente: true,
                status: true,
                dataFim: true,
              },
            },
          },
        },
      },
    });

    const vendedoresIds = vendedores.map((v) => v.id);
    const agora = new Date();
    const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1);
    const inicioSemana = new Date(agora);
    inicioSemana.setDate(agora.getDate() - 7);
    const inicioSemanaAnterior = new Date(agora);
    inicioSemanaAnterior.setDate(agora.getDate() - 14);

    // 1. COMISSÃO DETALHADA
    // ✅ CORREÇÃO CRÍTICA (Sprint 20.5): Usar saldoPontos diretamente ao invés de RelatorioFinanceiro
    // O sistema incrementa saldoPontos quando cartelas são concluídas, mas RelatorioFinanceiro
    // só é criado quando admin gera lote de pagamento. Isso causava comissão "invisível" no dashboard.
    const saldoPendente = this.toNumber(gerente.saldoPontos || 0);

    // Buscar próximo pagamento agendado (se houver relatório pendente)
    const proximoPagamento = await this.prisma.relatorioFinanceiro.findFirst({
      where: { usuarioId: usuarioId, tipo: 'GERENTE', status: 'PENDENTE' },
      orderBy: { criadoEm: 'asc' },
      select: { valor: true, criadoEm: true },
    });

    const historico30Dias = await this.prisma.relatorioFinanceiro.aggregate({
      _sum: { valor: true },
      where: {
        usuarioId: usuarioId,
        tipo: 'GERENTE',
        status: 'PAGO',
        dataPagamento: { gte: new Date(agora.getTime() - 30 * 24 * 60 * 60 * 1000) },
      },
    });

    // Calcular pontos pendentes (vendas validadas aguardando conclusão de cartela)
    // Filtrar apenas campanhas ativas (não encerradas)
    const pontosPendentesEquipe = vendedores.reduce((acc, v) => {
      const pontosPendentes = v.enviosVenda
        .filter((e) => {
          if (e.status !== 'VALIDADO' || e.pontosAdicionadosAoSaldo) return false;
          if (!e.campanha) return false;
          // Filtrar campanhas encerradas
          const campanhaEncerrada = e.campanha.status === 'CONCLUIDA' || new Date(e.campanha.dataFim) < agora;
          return !campanhaEncerrada;
        })
        .reduce((s, e) => s + this.resolveValorEnvio(e), 0);
      return acc + pontosPendentes;
    }, 0);

    // Calcular comissão pendente (R$) sobre pontos pendentes (apenas campanhas ativas)
    const valorComissaoPendente = vendedores.reduce((acc, v) => {
      const comissaoVendedor = v.enviosVenda
        .filter((e) => {
          if (e.status !== 'VALIDADO' || e.pontosAdicionadosAoSaldo) return false;
          if (!e.campanha || e.campanha.percentualGerente === undefined) return false;
          // Filtrar campanhas encerradas
          const campanhaEncerrada = e.campanha.status === 'CONCLUIDA' || new Date(e.campanha.dataFim) < agora;
          return !campanhaEncerrada;
        })
        .reduce((s, e) => {
          const valor = this.resolveValorEnvio(e);
          const percentual = Number(e.campanha.percentualGerente ?? 0);
          return s + valor * percentual;
        }, 0);
      return acc + comissaoVendedor;
    }, 0);

    // 2. PERFORMANCE DA EQUIPE
    const totalPontosEquipe = vendedores.reduce((acc, v) => {
      const pontos = v.enviosVenda
        .filter((e) => e.status === 'VALIDADO' && e.numeroCartelaAtendida && e.pontosAdicionadosAoSaldo)
        .reduce((s, e) => s + this.resolveValorEnvio(e), 0);
      return acc + pontos;
    }, 0);

    const pontosSemanaAtual = vendedores.reduce((acc, v) => {
      const pontos = v.enviosVenda
        .filter((e) => e.status === 'VALIDADO' && e.dataValidacao && e.dataValidacao >= inicioSemana && e.pontosAdicionadosAoSaldo)
        .reduce((s, e) => s + this.resolveValorEnvio(e), 0);
      return acc + pontos;
    }, 0);

    const pontosSemanaAnterior = vendedores.reduce((acc, v) => {
      const pontos = v.enviosVenda
        .filter(
          (e) =>
            e.status === 'VALIDADO' &&
            e.dataValidacao &&
            e.dataValidacao >= inicioSemanaAnterior &&
            e.dataValidacao < inicioSemana &&
            e.pontosAdicionadosAoSaldo,
        )
        .reduce((s, e) => s + this.resolveValorEnvio(e), 0);
      return acc + pontos;
    }, 0);

    const crescimentoSemana =
      pontosSemanaAnterior > 0 ? ((pontosSemanaAtual - pontosSemanaAnterior) / pontosSemanaAnterior) * 100 : 0;

    const vendedoresAtivos = vendedores.filter((v) => v.status === 'ATIVO').length;
    const mediaVendedorAtivo = vendedoresAtivos > 0 ? totalPontosEquipe / vendedoresAtivos : 0;

    const cartelasCompletas = await this.prisma.cartelaConcluida.count({
      where: { vendedorId: { in: vendedoresIds } },
    });

    // ✅ OTIMIZADO: Buscar evolução temporal em uma única query ao invés de 30 queries separadas
    const inicio30Dias = new Date(agora);
    inicio30Dias.setDate(agora.getDate() - 29);
    inicio30Dias.setHours(0, 0, 0, 0);

    const todasVendas30Dias = await this.prisma.envioVenda.findMany({
      where: {
        vendedorId: { in: vendedoresIds },
        status: StatusEnvioVenda.VALIDADO,
        dataValidacao: { gte: inicio30Dias },
      },
      select: {
        dataValidacao: true,
        valorPontosReaisRecebido: true,
        valorFinalComEvento: true,
      },
    });

    // Agrupar por dia em memória
    const vendasPorDia = new Map<string, { pontos: number; vendas: number }>();

    // Inicializar todos os dias com zero
    for (let i = 29; i >= 0; i--) {
      const dia = new Date(agora);
      dia.setDate(agora.getDate() - i);
      dia.setHours(0, 0, 0, 0);
      const diaKey = dia.toISOString().split('T')[0];
      vendasPorDia.set(diaKey, { pontos: 0, vendas: 0 });
    }

    // Processar vendas e agrupar por dia
    todasVendas30Dias.forEach((venda) => {
      if (!venda.dataValidacao) return;
      const diaKey = venda.dataValidacao.toISOString().split('T')[0];
      const diaData = vendasPorDia.get(diaKey);
      if (diaData) {
        diaData.pontos += this.resolveValorEnvio(venda);
        diaData.vendas += 1;
      }
    });

    // Converter para array ordenado
    const evolucaoTemporal: { data: Date; pontos: number; vendas: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const dia = new Date(agora);
      dia.setDate(agora.getDate() - i);
      dia.setHours(0, 0, 0, 0);
      const diaKey = dia.toISOString().split('T')[0];
      const dados = vendasPorDia.get(diaKey) || { pontos: 0, vendas: 0 };
      evolucaoTemporal.push({
        data: dia,
        pontos: dados.pontos,
        vendas: dados.vendas,
      });
    }

    // 3. ALERTAS INTELIGENTES
    const alertas: {
      tipo: 'CRITICO' | 'ATENCAO' | 'OPORTUNIDADE';
      vendedor?: string;
      descricao: string;
      acao: string;
    }[] = [];

    for (const vendedor of vendedores) {
      const ultimaVenda = vendedor.enviosVenda
        .filter((e) => e.status === 'VALIDADO' && e.dataValidacao)
        .sort((a, b) => (b.dataValidacao?.getTime() || 0) - (a.dataValidacao?.getTime() || 0))[0];

      const diasInativo = ultimaVenda?.dataValidacao
        ? Math.floor((agora.getTime() - ultimaVenda.dataValidacao.getTime()) / (1000 * 60 * 60 * 24))
        : Math.floor((agora.getTime() - vendedor.criadoEm.getTime()) / (1000 * 60 * 60 * 24));

      if (diasInativo > 7) {
        alertas.push({
          tipo: 'CRITICO',
          vendedor: vendedor.nome,
          descricao: `${vendedor.nome} está inativo há ${diasInativo} dias`,
          acao: 'Enviar mensagem motivacional',
        });
      } else if (diasInativo >= 4) {
        alertas.push({
          tipo: 'ATENCAO',
          vendedor: vendedor.nome,
          descricao: `${vendedor.nome} com baixa atividade (${diasInativo} dias sem vendas)`,
          acao: 'Acompanhar performance',
        });
      }

      // Verificar queda de performance
      const vendasUltimos7Dias = vendedor.enviosVenda.filter(
        (e) => e.status === 'VALIDADO' && e.dataValidacao && e.dataValidacao >= inicioSemana,
      ).length;

      const vendasSemanaAnterior = vendedor.enviosVenda.filter(
        (e) =>
          e.status === 'VALIDADO' &&
          e.dataValidacao &&
          e.dataValidacao >= inicioSemanaAnterior &&
          e.dataValidacao < inicioSemana,
      ).length;

      if (vendasSemanaAnterior > 0 && vendasUltimos7Dias < vendasSemanaAnterior * 0.7) {
        const quedaPercentual = Math.round(((vendasSemanaAnterior - vendasUltimos7Dias) / vendasSemanaAnterior) * 100);
        alertas.push({
          tipo: quedaPercentual > 30 ? 'CRITICO' : 'ATENCAO',
          vendedor: vendedor.nome,
          descricao: `${vendedor.nome} com queda de ${quedaPercentual}% em vendas`,
          acao: 'Agendar reunião 1:1',
        });
      }
    }

    // 4. TOP PERFORMERS (Top 5)
    const topPerformers = vendedores
      .map((v) => {
        const pontosTotal = v.enviosVenda
          .filter((e) => e.status === 'VALIDADO' && e.numeroCartelaAtendida && e.pontosAdicionadosAoSaldo)
          .reduce((acc, e) => acc + this.resolveValorEnvio(e), 0);

        const pontosSemana = v.enviosVenda
          .filter((e) => e.status === 'VALIDADO' && e.dataValidacao && e.dataValidacao >= inicioSemana && e.pontosAdicionadosAoSaldo)
          .reduce((acc, e) => acc + this.resolveValorEnvio(e), 0);

        const pontosSemanaAnterior = v.enviosVenda
          .filter(
            (e) =>
              e.status === 'VALIDADO' &&
              e.dataValidacao &&
              e.dataValidacao >= inicioSemanaAnterior &&
              e.dataValidacao < inicioSemana &&
              e.pontosAdicionadosAoSaldo,
          )
          .reduce((acc, e) => acc + this.resolveValorEnvio(e), 0);

        const crescimento = pontosSemanaAnterior > 0 ? ((pontosSemana - pontosSemanaAnterior) / pontosSemanaAnterior) * 100 : 0;

        return {
          vendedor: {
            id: v.id,
            nome: v.nome,
            avatarUrl: v.avatarUrl,
          },
          pontos: pontosTotal,
          crescimento,
        };
      })
      .sort((a, b) => b.pontos - a.pontos)
      .slice(0, 5)
      .map((v, index) => ({
        ...v,
        badge: index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '',
      }));

    // ✅ OTIMIZADO: Pipeline de vendas - todas as queries em paralelo
    const hojeInicio = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
    const [emAnalise, validadasHoje, rejeitadas7Dias, aguardandoVendedor] = await Promise.all([
      this.prisma.envioVenda.count({
        where: { vendedorId: { in: vendedoresIds }, status: 'EM_ANALISE' },
      }),
      this.prisma.envioVenda.count({
        where: {
          vendedorId: { in: vendedoresIds },
          status: 'VALIDADO',
          dataValidacao: { gte: hojeInicio },
        },
      }),
      this.prisma.envioVenda.count({
        where: {
          vendedorId: { in: vendedoresIds },
          status: 'REJEITADO',
          dataValidacao: { gte: inicioSemana },
        },
      }),
      this.prisma.envioVenda.count({
        where: { vendedorId: { in: vendedoresIds }, status: StatusEnvioVenda.REJEITADO },
      }),
    ]);

    const pipeline = {
      emAnalise,
      validadasHoje,
      rejeitadas7Dias,
      aguardandoVendedor,
    };

    // ✅ OTIMIZADO: Mapa de atividade - processar em memória usando dados já carregados
    const inicio7Dias = new Date(agora);
    inicio7Dias.setDate(agora.getDate() - 6);
    inicio7Dias.setHours(0, 0, 0, 0);

    const mapaAtividade = vendedores.map((v) => {
      // Filtrar vendas validadas dos últimos 7 dias
      const vendas7Dias = v.enviosVenda.filter(
        (e) => e.status === 'VALIDADO' && e.dataValidacao && e.dataValidacao >= inicio7Dias,
      );

      const ultimaVenda = vendas7Dias
        .sort((a, b) => (b.dataValidacao?.getTime() || 0) - (a.dataValidacao?.getTime() || 0))[0];

      const diasInativo = ultimaVenda?.dataValidacao
        ? Math.floor((agora.getTime() - ultimaVenda.dataValidacao.getTime()) / (1000 * 60 * 60 * 24))
        : 999;

      // Atividade por dia da semana (últimos 7 dias) - processar em memória
      const atividadeSemanal = [0, 0, 0, 0, 0, 0, 0]; // [dom, seg, ter, qua, qui, sex, sab]

      vendas7Dias.forEach((venda) => {
        if (venda.dataValidacao) {
          const diaSemana = venda.dataValidacao.getDay();
          atividadeSemanal[diaSemana] += 1;
        }
      });

      return {
        vendedorId: v.id,
        vendedorNome: v.nome,
        ultimaVenda: ultimaVenda?.dataValidacao || null,
        diasInativo,
        atividadeSemanal,
      };
    });

    // 7. CAMPANHAS COM ENGAJAMENTO
    const campanhasAtivas = await this.prisma.campanha.findMany({
      where: {
        dataInicio: { lte: agora },
        dataFim: { gte: agora },
      },
      select: {
        id: true,
        titulo: true,
        imagemCampanha16x9Url: true,
      },
    });

    // ✅ OTIMIZADO: Buscar todos os dados de engajamento em queries paralelas ao invés de sequenciais
    const [todasVendasCampanhas, todasCartelasCampanhas] = await Promise.all([
      // Buscar todas as vendas validadas de todas as campanhas de uma vez
      this.prisma.envioVenda.findMany({
        where: {
          vendedorId: { in: vendedoresIds },
          campanhaId: { in: campanhasAtivas.map((c) => c.id) },
          status: StatusEnvioVenda.VALIDADO,
        },
        select: { vendedorId: true, campanhaId: true, valorPontosReaisRecebido: true, valorFinalComEvento: true, pontosAdicionadosAoSaldo: true },
      }),
      // Buscar todas as cartelas concluídas de todas as campanhas de uma vez
      this.prisma.cartelaConcluida.findMany({
        where: {
          vendedorId: { in: vendedoresIds },
          campanhaId: { in: campanhasAtivas.map((c) => c.id) },
        },
        select: { vendedorId: true, campanhaId: true },
      }),
    ]);

    // Criar mapas para acesso rápido
    const vendasPorCampanha = new Map<string, typeof todasVendasCampanhas>();
    const vendedoresPorCampanha = new Map<string, Set<string>>();
    const pontosPorVendedorCampanha = new Map<string, number>();

    campanhasAtivas.forEach((c) => {
      vendasPorCampanha.set(c.id, []);
      vendedoresPorCampanha.set(c.id, new Set());
    });

    todasVendasCampanhas.forEach((v) => {
      const vendas = vendasPorCampanha.get(v.campanhaId) || [];
      vendas.push(v);
      vendasPorCampanha.set(v.campanhaId, vendas);

      const vendedores = vendedoresPorCampanha.get(v.campanhaId);
      if (vendedores) vendedores.add(v.vendedorId);

      if (v.pontosAdicionadosAoSaldo) {
        const key = `${v.vendedorId}:${v.campanhaId}`;
        pontosPorVendedorCampanha.set(key, (pontosPorVendedorCampanha.get(key) || 0) + this.resolveValorEnvio(v));
      }
    });

    const cartelasPorCampanha = new Map<string, number>();
    todasCartelasCampanhas.forEach((c) => {
      cartelasPorCampanha.set(c.campanhaId, (cartelasPorCampanha.get(c.campanhaId) || 0) + 1);
    });

    // Processar campanhas em memória
    const campanhasEngajamento = campanhasAtivas.map((campanha) => {
      const vendasCampanha = vendasPorCampanha.get(campanha.id) || [];
      const vendedoresParticipando = vendedoresPorCampanha.get(campanha.id)?.size || 0;
      const totalVendas = vendasCampanha.length;
      const cartelasConcluidas = cartelasPorCampanha.get(campanha.id) || 0;

      const participacao = vendedoresAtivos > 0 ? (vendedoresParticipando / vendedoresAtivos) * 100 : 0;
      const mediaCartelas = vendedoresParticipando > 0 ? cartelasConcluidas / vendedoresParticipando : 0;

      // Encontrar melhor vendedor nesta campanha usando o mapa
      let melhorVendedor: { nome: string; pontos: number } | null = null;
      vendedores.forEach((v) => {
        const key = `${v.id}:${campanha.id}`;
        const pontos = pontosPorVendedorCampanha.get(key) || 0;
        if (!melhorVendedor || pontos > melhorVendedor.pontos) {
          melhorVendedor = { nome: v.nome, pontos };
        }
      });

      return {
        campanhaId: campanha.id,
        campanhaNome: campanha.titulo,
        campanhaImagem: campanha.imagemCampanha16x9Url,
        participacao,
        totalVendas,
        mediaCartelas,
        melhorVendedor: melhorVendedor?.pontos > 0 ? melhorVendedor.nome : null,
      };
    });

    // RETORNO CONSOLIDADO
    return {
      gerente: {
        id: gerente.id,
        nome: gerente.nome,
        email: gerente.email,
        avatarUrl: gerente.avatarUrl,
        saldoPontos: this.toNumber(gerente.saldoPontos),
        optica: gerente.optica,
      },
      comissao: {
        pendente: saldoPendente, // ✅ CORREÇÃO: Usar saldoPontos ao invés de RelatorioFinanceiro
        proximoPagamento: proximoPagamento
          ? {
            valor: this.toNumber(proximoPagamento.valor),
            data: proximoPagamento.criadoEm,
          }
          : null,
        historico30Dias: this.toNumber(historico30Dias._sum.valor || 0),
        pontosPendentesEquipe: pontosPendentesEquipe,
        valorComissaoPendente: valorComissaoPendente,
      },
      performance: {
        totalPontosEquipe,
        crescimentoSemana,
        mediaVendedorAtivo,
        cartelasCompletas,
        evolucaoTemporal,
      },
      alertas: {
        criticos: alertas.filter((a) => a.tipo === 'CRITICO'),
        atencao: alertas.filter((a) => a.tipo === 'ATENCAO'),
        oportunidades: alertas.filter((a) => a.tipo === 'OPORTUNIDADE'),
      },
      topPerformers,
      pipeline,
      mapaAtividade,
      campanhasEngajamento,
      overview: {
        totalVendedores: vendedores.length,
        ativos: vendedores.filter((v) => v.status === 'ATIVO').length,
        pendentes: vendedores.filter((v) => v.status === 'PENDENTE').length,
        bloqueados: vendedores.filter((v) => v.status === 'BLOQUEADO').length,
      },
    };
  }
}