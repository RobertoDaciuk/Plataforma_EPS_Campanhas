/**
 * ============================================================================
 * SERVIÇO: FINANCEIRO SCHEDULER (Processamento Automático de Saldo Expirado)
 * ============================================================================
 *
 * Executa automaticamente a migração de saldo reservado expirado de campanhas
 * encerradas. Roda diariamente às 02:00 AM (horário de São Paulo).
 *
 * FUNCIONALIDADES:
 * - Processamento automático diário via cron job
 * - Logs detalhados para auditoria
 * - Tratamento de erros para não interromper a aplicação
 * - Idempotente: pode executar múltiplas vezes sem duplicar valores
 *
 * AGENDAMENTO:
 * - Executa diariamente às 02:00 AM (horário de São Paulo)
 * - Cron expression: '0 2 * * *' (2 AM todos os dias)
 *
 * NOTA:
 * O serviço usa um adminId genérico 'SYSTEM_SCHEDULER' para identificar
 * execuções automáticas no sistema.
 *
 * ============================================================================
 */

import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { FinanceiroService } from './financeiro.service';

@Injectable()
export class FinanceiroSchedulerService {
  private readonly logger = new Logger(FinanceiroSchedulerService.name);
  private readonly SYSTEM_ADMIN_ID = 'SYSTEM_SCHEDULER';

  constructor(private readonly financeiroService: FinanceiroService) {}

  /**
   * ============================================================================
   * CRON JOB: Processar Saldo Reservado Expirado Automaticamente
   * ============================================================================
   *
   * Executa diariamente às 02:00 AM (horário de São Paulo) para processar
   * campanhas encerradas e migrar saldo reservado pendente para histórico.
   *
   * CRON EXPRESSION: '0 2 * * *'
   * - 0: minuto 0
   * - 2: hora 2 (2 AM)
   * - *: qualquer dia do mês
   * - *: qualquer mês
   * - *: qualquer dia da semana
   *
   * NOTA: O horário é em UTC. Para 02:00 AM em São Paulo (UTC-3), use:
   * - Horário de verão (out-mar): 05:00 UTC
   * - Horário padrão (abr-out): 05:00 UTC
   *
   * Por simplicidade, usamos CronExpression.EVERY_DAY_AT_2AM que é 02:00 UTC.
   * Em produção, ajustar conforme necessidade do timezone.
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM, {
    name: 'processarSaldoReservadoExpirado',
    timeZone: 'America/Sao_Paulo', // Timezone de São Paulo
  })
  async handleProcessarSaldoReservadoExpirado() {
    this.logger.log('\n========== [AUTOMÁTICO] INICIANDO PROCESSAMENTO DE SALDO RESERVADO EXPIRADO ==========');
    this.logger.log(`Timestamp: ${new Date().toISOString()}`);
    this.logger.log(`Timezone: America/Sao_Paulo`);

    try {
      const resultado = await this.financeiroService.processarSaldoReservadoExpirado(
        this.SYSTEM_ADMIN_ID
      );

      this.logger.log('\n========== [AUTOMÁTICO] PROCESSAMENTO CONCLUÍDO COM SUCESSO ==========');
      this.logger.log(`Campanhas processadas: ${resultado.campanhasProcessadas}`);
      this.logger.log(`Usuários afetados: ${resultado.usuariosAfetados}`);
      this.logger.log(`Valor total expirado: R$ ${resultado.valorTotalExpirado.toFixed(2)}`);

      if (resultado.detalhes && resultado.detalhes.length > 0) {
        this.logger.log('\n--- Detalhes por Campanha ---');
        resultado.detalhes.forEach((detalhe) => {
          this.logger.log(
            `  - ${detalhe.campanhaTitulo}: ${detalhe.usuariosAfetados} usuários, R$ ${detalhe.valorExpirado.toFixed(2)}`
          );
        });
      }
    } catch (error) {
      // Não lançar erro para não interromper o scheduler
      this.logger.error(
        '\n========== [AUTOMÁTICO] ERRO NO PROCESSAMENTO DE SALDO RESERVADO EXPIRADO ==========',
        error.stack || error
      );
      this.logger.error(`Erro: ${error.message}`);
      this.logger.error(
        'NOTA: O erro foi capturado e não interrompeu o scheduler. Verifique os logs para mais detalhes.'
      );
    }
  }
}

