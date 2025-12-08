-- ============================================================================
-- Migration: Add saldoReservadoExpirado and historicoSaldoReservadoExpirado fields
-- Created: 2025-11-20
-- Purpose: Store expired reserved balance from incomplete cartels of closed campaigns
-- ============================================================================

-- Add saldoReservadoExpirado field to usuarios table
-- This field tracks money that was reserved but can no longer be earned (campaign ended)
ALTER TABLE "usuarios"
ADD COLUMN "saldoReservadoExpirado" DECIMAL(10,2) NOT NULL DEFAULT 0;

-- Add historicoSaldoReservadoExpirado field to usuarios table
-- This field stores detailed history of expired reserved balance by campaign
ALTER TABLE "usuarios"
ADD COLUMN "historicoSaldoReservadoExpirado" JSONB;

-- Add comment for documentation
COMMENT ON COLUMN "usuarios"."saldoReservadoExpirado" IS 'Saldo reservado expirado - pontos de cartelas incompletas de campanhas encerradas que não podem mais ser conquistados';
COMMENT ON COLUMN "usuarios"."historicoSaldoReservadoExpirado" IS 'Histórico detalhado de saldo reservado expirado por campanha em formato JSON';

