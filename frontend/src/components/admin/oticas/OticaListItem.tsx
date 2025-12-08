'use client';

/**
 * ============================================================================
 * COMPONENTE: Item da Lista de Óticas
 * ============================================================================
 *
 * Componente responsável por renderizar um item individual da lista de óticas.
 * Exibe informações principais e ações disponíveis (Editar, Desativar/Reativar).
 *
 * Features:
 * - Exibição de informações da ótica
 * - Badges para status (Ativa/Inativa)
 * - Badge para tipo (Matriz/Filial)
 * - Ações: Editar, Desativar, Reativar
 * - Responsivo (mobile-first)
 *
 * @module OticaListItem
 * ============================================================================
 */

import { Building2, Edit, Power, MapPin, Network, Phone, Mail } from 'lucide-react';

// ============================================================================
// INTERFACES
// ============================================================================

interface Optica {
  id: string;
  nome: string;
  cnpj: string;
  codigoOtica?: string | null;
  endereco?: string | null;
  cidade?: string | null;
  estado?: string | null;
  telefone?: string | null;
  email?: string | null;
  ativa: boolean;
  ehMatriz: boolean;
  matrizId?: string | null;
  matriz?: {
    id: string;
    nome: string;
  } | null;
}

interface OticaListItemProps {
  otica: Optica;
  onEdit: (otica: Optica) => void;
  onToggleAtiva: (id: string, ativa: boolean) => Promise<void>;
}

// ============================================================================
// UTILITÁRIOS
// ============================================================================

/**
 * Formata CNPJ adicionando pontuação (00.000.000/0000-00)
 */
const formatCNPJ = (cnpj: string): string => {
  const numbers = cnpj.replace(/\D/g, '');
  if (numbers.length === 14) {
    return numbers
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
  return cnpj;
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export default function OticaListItem({
  otica,
  onEdit,
  onToggleAtiva,
}: OticaListItemProps) {
  // ==========================================================================
  // HANDLERS
  // ==========================================================================

  const handleToggle = async () => {
    await onToggleAtiva(otica.id, !otica.ativa);
  };

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return (
    <div className="group relative overflow-hidden rounded-xl border border-border/50 glass hover:shadow-lg transition-all duration-200">
      {/* Barra de Status (Lateral Esquerda) */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1 ${
          otica.ativa
            ? 'bg-gradient-to-b from-success to-success/80'
            : 'bg-gradient-to-b from-muted-foreground/50 to-muted-foreground/30'
        }`}
      />

      {/* Conteúdo Principal */}
      <div className="p-5 pl-6">
        {/* Header: Nome + Badges */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
          <div className="flex items-start gap-3">
            {/* Ícone */}
            <div
              className={`flex-shrink-0 rounded-lg p-2.5 ${
                otica.ativa
                  ? 'bg-gradient-to-br from-primary to-primary-light'
                  : 'bg-gradient-to-br from-muted to-muted-foreground/50'
              }`}
            >
              <Building2 className="h-5 w-5 text-primary-foreground" />
            </div>

            {/* Nome + CNPJ + Código */}
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold text-foreground truncate">
                {otica.nome}
              </h3>
              <p className="text-sm font-mono text-muted-foreground mt-0.5">
                {formatCNPJ(otica.cnpj)}
              </p>
              {otica.codigoOtica && (
                <p className="text-xs text-muted-foreground/70 mt-1 flex items-center gap-1">
                  <span className="font-medium">Código:</span>
                  <span className="font-mono">{otica.codigoOtica}</span>
                </p>
              )}
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            {/* Badge: Status Ativa/Inativa */}
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                otica.ativa
                  ? 'bg-success/10 text-success border border-success/20'
                  : 'bg-muted text-muted-foreground border border-border'
              }`}
            >
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  otica.ativa ? 'bg-success' : 'bg-muted-foreground'
                }`}
              />
              {otica.ativa ? 'Ativa' : 'Inativa'}
            </span>

            {/* Badge: Matriz ou Filial */}
            {otica.ehMatriz ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-500 border border-purple-500/20">
                <Network className="h-3 w-3" />
                Matriz
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                Filial
              </span>
            )}
          </div>
        </div>

        {/* Informações Adicionais */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          {/* Localização */}
          {(otica.cidade || otica.estado) && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 text-muted-foreground/60 flex-shrink-0" />
              <span className="truncate">
                {otica.cidade}
                {otica.cidade && otica.estado && ', '}
                {otica.estado}
              </span>
            </div>
          )}

          {/* Telefone */}
          {otica.telefone && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="h-4 w-4 text-muted-foreground/60 flex-shrink-0" />
              <span className="truncate">{otica.telefone}</span>
            </div>
          )}

          {/* Email */}
          {otica.email && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground sm:col-span-2">
              <Mail className="h-4 w-4 text-muted-foreground/60 flex-shrink-0" />
              <span className="truncate">{otica.email}</span>
            </div>
          )}

          {/* Se for Filial, mostrar a Matriz */}
          {!otica.ehMatriz && otica.matriz && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground sm:col-span-2">
              <Network className="h-4 w-4 text-purple-500 flex-shrink-0" />
              <span className="truncate">
                <span className="font-medium">Matriz:</span> {otica.matriz.nome}
              </span>
            </div>
          )}
        </div>

        {/* Ações */}
        <div className="flex flex-wrap gap-2 pt-3 border-t border-border/50">
          {/* Botão: Editar */}
          <button
            onClick={() => onEdit(otica)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-primary bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-colors"
          >
            <Edit className="h-4 w-4" />
            Editar
          </button>

          {/* Botão: Desativar/Reativar */}
          <button
            onClick={handleToggle}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              otica.ativa
                ? 'text-destructive bg-destructive/10 hover:bg-destructive/20 border border-destructive/20'
                : 'text-success bg-success/10 hover:bg-success/20 border border-success/20'
            }`}
          >
            <Power className="h-4 w-4" />
            {otica.ativa ? 'Desativar' : 'Reativar'}
          </button>
        </div>
      </div>

      {/* Efeito de Hover (Brilho) */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-primary/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  );
}
