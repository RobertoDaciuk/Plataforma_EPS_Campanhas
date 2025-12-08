'use client';

/**
 * ============================================================================
 * MODAL: Criar/Editar Usuário
 * ============================================================================
 *
 * Modal responsável por criar novos usuários ou editar usuários existentes.
 * Suporta seleção de Ótica e Gerente (com dados buscados da API).
 *
 * Features:
 * - Criação e edição de usuários
 * - Dropdowns dinâmicos (Ótica, Gerente, Papel, Status)
 * - Máscaras de CPF e WhatsApp
 * - Validação de campos
 * - Estados de loading
 * - Feedback visual com toasts
 *
 * @module CriarEditarUsuarioModal
 * ============================================================================
 */

import { useState, useEffect, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, Loader2, User, Shield, Building2, UserCog } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '@/lib/axios';
import toast from 'react-hot-toast';
import { converterParaBR } from '@/lib/timezone';
import { format } from 'date-fns';

// ============================================================================
// INTERFACES
// ============================================================================

interface Usuario {
  id: string;
  nome: string;
  email: string;
  cpf?: string | null;
  whatsapp?: string | null;
  dataNascimento?: string | null;
  papel: 'ADMIN' | 'GERENTE' | 'VENDEDOR';
  status: 'PENDENTE' | 'ATIVO' | 'BLOQUEADO';
  opticaId?: string | null;
  optica?: {
    id: string;
    nome: string;
  } | null;
  gerenteId?: string | null;
  gerente?: {
    id: string;
    nome: string;
  } | null;
}

interface Optica {
  id: string;
  nome: string;
  cnpj: string;
}

interface CriarEditarUsuarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  userToEdit: Usuario | null;
}

// ============================================================================
// UTILITÁRIOS
// ============================================================================

/**
 * Formata CPF adicionando pontuação (000.000.000-00)
 */
const formatCPF = (value: string): string => {
  const numbers = value.replace(/\D/g, '');
  if (numbers.length <= 11) {
    return numbers
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1-$2');
  }
  return value;
};

/**
 * Formata WhatsApp adicionando pontuação ((00) 00000-0000)
 */
const formatWhatsApp = (value: string): string => {
  const numbers = value.replace(/\D/g, '');
  if (numbers.length <= 11) {
    return numbers
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2');
  }
  return value;
};

/**
 * Remove pontuação (apenas números)
 */
const cleanNumbers = (value: string): string => {
  return value.replace(/\D/g, '');
};

/**
 * Formata data ISO (UTC) para formato de input date (YYYY-MM-DD) no timezone de São Paulo
 */
const formatDateForInput = (dateString: string | null | undefined): string => {
  if (!dateString) return '';
  
  // Se já está no formato YYYY-MM-DD, retorna direto
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return dateString;
  }
  
  // Se está no formato ISO completo (UTC), converte para São Paulo e formata
  try {
    const dateBR = converterParaBR(dateString);
    return format(dateBR, 'yyyy-MM-dd');
  } catch (error) {
    console.error('Erro ao formatar data:', error);
  }
  
  return '';
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export default function CriarEditarUsuarioModal({
  isOpen,
  onClose,
  onSuccess,
  userToEdit,
}: CriarEditarUsuarioModalProps) {
  // ==========================================================================
  // ESTADOS DO FORMULÁRIO
  // ==========================================================================

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [papel, setPapel] = useState<'ADMIN' | 'GERENTE' | 'VENDEDOR'>('VENDEDOR');
  const [status, setStatus] = useState<'PENDENTE' | 'ATIVO' | 'BLOQUEADO'>('ATIVO');
  const [opticaId, setOpticaId] = useState<string>('');
  const [gerenteId, setGerenteId] = useState<string>('');

  // ==========================================================================
  // ESTADOS DE CONTROLE
  // ==========================================================================

  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingData, setIsFetchingData] = useState(false);
  const [listaOticas, setListaOticas] = useState<Optica[]>([]);
  const [listaGerentes, setListaGerentes] = useState<Usuario[]>([]);
  const [erro, setErro] = useState<string>('');
  const [tokenGerado, setTokenGerado] = useState<string | null>(null);
  const [showTokenModal, setShowTokenModal] = useState(false);

  const isEditMode = !!userToEdit;

  // ==========================================================================
  // EFFECT: Carregar Dados (Óticas e Gerentes)
  // ==========================================================================

  useEffect(() => {
    if (isOpen) {
      fetchDados();
    }
  }, [isOpen]);

  // ==========================================================================
  // EFFECT: Popular Formulário no Modo Edição
  // ==========================================================================

  useEffect(() => {
    if (userToEdit) {
      setNome(userToEdit.nome);
      setEmail(userToEdit.email);
      setCpf(userToEdit.cpf ? formatCPF(userToEdit.cpf) : '');
      setWhatsapp(userToEdit.whatsapp ? formatWhatsApp(userToEdit.whatsapp) : '');
      setDataNascimento(formatDateForInput(userToEdit.dataNascimento));
      setPapel(userToEdit.papel);
      setStatus(userToEdit.status);
      setOpticaId(userToEdit.opticaId || '');
      setGerenteId(userToEdit.gerenteId || '');

      // Se for vendedor e tem ótica, buscar gerentes
      if (userToEdit.papel === 'VENDEDOR' && userToEdit.opticaId) {
        fetchGerentesPorOtica(userToEdit.opticaId);
      }
    } else {
      // Modo criar - limpar formulário
      resetForm();
    }
  }, [userToEdit]);

  // ==========================================================================
  // FUNÇÃO: Buscar Óticas e Gerentes
  // ==========================================================================

  const fetchDados = async () => {
    try {
      setIsFetchingData(true);

      // Buscar apenas óticas (gerentes serão buscados por ótica)
      const oticasResponse = await api.get('/oticas');
      setListaOticas(oticasResponse.data);
    } catch (error: any) {
      console.error('Erro ao buscar dados:', error);
      toast.error('Erro ao carregar dados do formulário');
    } finally {
      setIsFetchingData(false);
    }
  };

  // ==========================================================================
  // FUNÇÃO: Buscar Gerentes por Ótica (NOVA LÓGICA)
  // ==========================================================================

  const fetchGerentesPorOtica = async (opticaId: string) => {
    try {
      const response = await api.get(`/usuarios/gerentes-por-otica/${opticaId}`);
      setListaGerentes(response.data);

      // LÓGICA INTELIGENTE: Se apenas 1 gerente, selecionar automaticamente
      if (response.data.length === 1 && papel === 'VENDEDOR') {
        setGerenteId(response.data[0].id);
        toast.success(`Gerente ${response.data[0].nome} selecionado automaticamente`);
      } else if (response.data.length === 0) {
        setGerenteId('');
        toast('Esta ótica não possui gerentes cadastrados', { icon: 'ℹ️' });
      }
    } catch (error: any) {
      console.error('Erro ao buscar gerentes:', error);
      setListaGerentes([]);
      setGerenteId('');
    }
  };

  // ==========================================================================
  // FUNÇÃO: Resetar Formulário
  // ==========================================================================

  const resetForm = () => {
    setNome('');
    setEmail('');
    setCpf('');
    setWhatsapp('');
    setDataNascimento('');
    setPapel('VENDEDOR');
    setStatus('ATIVO');
    setOpticaId('');
    setGerenteId('');
    setErro('');
  };

  // ==========================================================================
  // HANDLER: Fechar Modal
  // ==========================================================================

  const handleClose = () => {
    if (!isLoading) {
      resetForm();
      onClose();
    }
  };

  // ==========================================================================
  // HANDLER: Submeter Formulário
  // ==========================================================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    // Validações básicas
    if (!nome.trim()) {
      setErro('Nome é obrigatório');
      return;
    }

    if (!email.trim()) {
      setErro('Email é obrigatório');
      return;
    }

    // Montar payload
    const payload: any = {
      nome: nome.trim(),
      email: email.trim(),
      cpf: cpf ? cleanNumbers(cpf) : undefined,
      whatsapp: whatsapp ? cleanNumbers(whatsapp) : undefined,
      dataNascimento: dataNascimento || undefined,
      papel,
      status,
      opticaId: opticaId || undefined,
      gerenteId: gerenteId || undefined,
    };

    try {
      setIsLoading(true);

      if (isEditMode) {
        // Modo Edição
        await api.patch(`/usuarios/${userToEdit.id}`, payload);
        toast.success('Usuário atualizado com sucesso!');
        onSuccess();
        handleClose();
      } else {
        // Modo Criar - Backend retorna { usuario, tokenOriginal }
        const response = await api.post('/usuarios', payload);

        // Se token foi gerado (senha não fornecida), mostrar para o Admin
        if (response.data.tokenOriginal) {
          setTokenGerado(response.data.tokenOriginal);
          setShowTokenModal(true);
          toast.success('Usuário criado! Token de primeiro acesso gerado.');
        } else {
          toast.success('Usuário criado com sucesso!');
          onSuccess();
          handleClose();
        }
      }
    } catch (error: any) {
      console.error('Erro ao salvar usuário:', error);
      const mensagemErro =
        error.response?.data?.message || 'Erro ao salvar usuário';
      setErro(mensagemErro);
      toast.error(mensagemErro);
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        {/* Overlay */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm" />
        </Transition.Child>

        {/* Container do Modal */}
        <div className="fixed inset-0 overflow-y-auto z-50">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-4xl max-h-[90vh] transform overflow-hidden rounded-2xl bg-card border-2 border-border/50 shadow-2xl backdrop-blur-xl transition-all flex flex-col">
                {/* Header Premium */}
                <div className="flex items-center justify-between border-b-2 border-border/50 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-primary/20 p-2.5 backdrop-blur-sm">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <Dialog.Title className="text-xl font-bold text-foreground">
                      {isEditMode ? 'Editar Usuário' : 'Novo Usuário'}
                    </Dialog.Title>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    disabled={isLoading}
                    className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1">
                  {isFetchingData ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <span className="ml-3 text-muted-foreground">Carregando...</span>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Erro Geral */}
                      {erro && (
                        <motion.div 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive"
                        >
                          {erro}
                        </motion.div>
                      )}

                      {/* Informações Básicas */}
                      <div>
                        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-primary/10">
                            <User className="h-4 w-4 text-primary" />
                          </div>
                          Informações Básicas
                        </h3>
                        <div className="space-y-4">
                          {/* Nome */}
                          <div>
                            <label className="block text-sm font-semibold text-foreground mb-2">
                              Nome Completo *
                            </label>
                            <input
                              type="text"
                              value={nome}
                              onChange={(e) => setNome(e.target.value)}
                              placeholder="Ex: João Silva"
                              disabled={isLoading}
                              className="w-full rounded-lg bg-background/60 dark:bg-background/40 border-2 border-border/50 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed transition-all"
                            />
                          </div>

                          {/* Grid: Email e CPF */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-foreground mb-2">
                                Email *
                              </label>
                              <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="joao@email.com"
                                disabled={isLoading}
                                className="w-full rounded-lg bg-background/60 dark:bg-background/40 border-2 border-border/50 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed transition-all"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-foreground mb-2">
                                CPF
                              </label>
                              <input
                                type="text"
                                value={cpf}
                                onChange={(e) => setCpf(formatCPF(e.target.value))}
                                placeholder="000.000.000-00"
                                maxLength={14}
                                disabled={isLoading}
                                className="w-full rounded-lg bg-background/60 dark:bg-background/40 border-2 border-border/50 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed transition-all"
                              />
                            </div>
                          </div>

                          {/* Grid: WhatsApp e Data Nascimento */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-foreground mb-2">
                                WhatsApp
                              </label>
                              <input
                                type="text"
                                value={whatsapp}
                                onChange={(e) => setWhatsapp(formatWhatsApp(e.target.value))}
                                placeholder="(11) 98765-4321"
                                maxLength={15}
                                disabled={isLoading}
                                className="w-full rounded-lg bg-background/60 dark:bg-background/40 border-2 border-border/50 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed transition-all"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-foreground mb-2">
                                Data de Nascimento
                              </label>
                              <input
                                type="date"
                                value={dataNascimento}
                                onChange={(e) => setDataNascimento(e.target.value)}
                                disabled={isLoading}
                                className="w-full rounded-lg bg-background/60 dark:bg-background/40 border-2 border-border/50 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed transition-all"
                              />
                              <p className="mt-1 text-xs text-muted-foreground">
                                Obrigatório para gerentes e vendedores
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Permissões e Status */}
                      <div className="border-t border-border/50 pt-6">
                        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-primary/10">
                            <Shield className="h-4 w-4 text-primary" />
                          </div>
                          Permissões e Status
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Papel */}
                          <div>
                            <label className="block text-sm font-semibold text-foreground mb-2">
                              Papel *
                            </label>
                            <select
                              value={papel}
                              onChange={(e) => setPapel(e.target.value as any)}
                              disabled={isLoading}
                              className="w-full rounded-lg bg-background/60 dark:bg-background/40 border-2 border-border/50 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed transition-all"
                            >
                              <option value="ADMIN">Admin</option>
                              <option value="GERENTE">Gerente</option>
                              <option value="VENDEDOR">Vendedor</option>
                            </select>
                          </div>

                          {/* Status */}
                          <div>
                            <label className="block text-sm font-semibold text-foreground mb-2">
                              Status *
                            </label>
                            <select
                              value={status}
                              onChange={(e) => setStatus(e.target.value as any)}
                              disabled={isLoading}
                              className="w-full rounded-lg bg-background/60 dark:bg-background/40 border-2 border-border/50 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed transition-all"
                            >
                              <option value="PENDENTE">Pendente</option>
                              <option value="ATIVO">Ativo</option>
                              <option value="BLOQUEADO">Bloqueado</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Vinculações (esconder para ADMIN) */}
                      {papel !== 'ADMIN' && (
                        <div className="border-t border-border/50 pt-6">
                          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-primary/10">
                              <Building2 className="h-4 w-4 text-primary" />
                            </div>
                            Vinculações
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Ótica */}
                            <div>
                              <label className="block text-sm font-semibold text-foreground mb-2">
                                Ótica {papel === 'GERENTE' || papel === 'VENDEDOR' ? '*' : ''}
                              </label>
                              <select
                                value={opticaId}
                                onChange={(e) => {
                                  const novaOpticaId = e.target.value;
                                  setOpticaId(novaOpticaId);

                                  // Se for vendedor e selecionou uma ótica, buscar gerentes
                                  if (papel === 'VENDEDOR' && novaOpticaId) {
                                    fetchGerentesPorOtica(novaOpticaId);
                                  } else {
                                    setListaGerentes([]);
                                    setGerenteId('');
                                  }
                                }}
                                disabled={isLoading}
                                className="w-full rounded-lg bg-background/60 dark:bg-background/40 border-2 border-border/50 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed transition-all"
                              >
                                <option value="">Selecione uma ótica</option>
                                {listaOticas.map((otica) => (
                                  <option key={otica.id} value={otica.id}>
                                    {otica.nome}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Gerente (apenas para VENDEDOR) */}
                            {papel === 'VENDEDOR' && (
                              <div>
                                <label className="block text-sm font-semibold text-foreground mb-2">
                                  Gerente
                                </label>
                                <select
                                  value={gerenteId}
                                  onChange={(e) => setGerenteId(e.target.value)}
                                  disabled={isLoading}
                                  className="w-full rounded-lg bg-background/60 dark:bg-background/40 border-2 border-border/50 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed transition-all"
                                >
                                  <option value="">Nenhum gerente</option>
                                  {listaGerentes.map((gerente) => (
                                    <option key={gerente.id} value={gerente.id}>
                                      {gerente.nome}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="mt-8 flex flex-col-reverse sm:flex-row gap-3 justify-end border-t border-border/50 pt-6">
                    <button
                      type="button"
                      onClick={handleClose}
                      disabled={isLoading}
                      className="px-5 py-2.5 rounded-lg border-2 border-border text-sm font-semibold text-foreground hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading || isFetchingData}
                      className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-primary to-primary-light text-primary-foreground text-sm font-semibold shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                      {isLoading ? 'Salvando...' : isEditMode ? 'Atualizar' : 'Criar'}
                    </button>
                  </div>
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>

        {/* Modal de Token Gerado */}
        {showTokenModal && tokenGerado && (
          <Transition appear show={showTokenModal} as={Fragment}>
            <Dialog
              as="div"
              className="relative z-[60]"
              onClose={() => {
                setShowTokenModal(false);
                setTokenGerado(null);
                onSuccess();
                handleClose();
              }}
            >
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0"
                enterTo="opacity-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <div className="fixed inset-0 bg-black/70 dark:bg-black/90 backdrop-blur-sm" />
              </Transition.Child>

              <div className="fixed inset-0 overflow-y-auto">
                <div className="flex min-h-full items-center justify-center p-4">
                  <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0 scale-95"
                    enterTo="opacity-100 scale-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100 scale-100"
                    leaveTo="opacity-0 scale-95"
                  >
                    <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-card border-2 border-border/50 shadow-2xl backdrop-blur-xl transition-all">
                      {/* Header Premium */}
                      <div className="bg-gradient-to-br from-success/20 via-success/10 to-success/5 border-b-2 border-border/50 px-6 py-5">
                        <Dialog.Title className="text-xl font-bold text-foreground">
                          Token de Primeiro Acesso Gerado
                        </Dialog.Title>
                        <p className="mt-2 text-sm text-muted-foreground">
                          Envie este token para o usuário. Válido por 7 dias.
                        </p>
                      </div>

                      {/* Body */}
                      <div className="p-6 space-y-4">
                        {/* Token Display */}
                        <div className="glass rounded-lg border-2 border-border/50 p-4">
                          <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-2">
                            Token
                          </label>
                          <div className="flex items-center gap-2">
                            <code className="flex-1 bg-background/60 dark:bg-background/40 rounded border-2 border-border/50 px-3 py-2 text-sm font-mono text-foreground break-all">
                              {tokenGerado}
                            </code>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(tokenGerado);
                                toast.success('Token copiado!');
                              }}
                              className="flex-shrink-0 px-4 py-2 bg-gradient-to-r from-primary to-primary-light text-primary-foreground rounded-lg text-sm font-semibold shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all"
                            >
                              Copiar
                            </button>
                          </div>
                        </div>

                        {/* Info Alert */}
                        <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
                          <p className="text-sm text-warning">
                            <strong>Importante:</strong> O usuário deve acessar a página de
                            redefinição de senha e usar este token para criar sua senha
                            permanente. O token expira em 7 dias.
                          </p>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="bg-muted/30 px-6 py-4 flex justify-end border-t border-border/50">
                        <button
                          type="button"
                          onClick={() => {
                            setShowTokenModal(false);
                            setTokenGerado(null);
                            onSuccess();
                            handleClose();
                          }}
                          className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-success to-success/80 text-primary-foreground text-sm font-semibold shadow-lg shadow-success/30 hover:shadow-success/50 transition-all"
                        >
                          Entendido
                        </button>
                      </div>
                    </Dialog.Panel>
                  </Transition.Child>
                </div>
              </div>
            </Dialog>
          </Transition>
        )}
      </Dialog>
    </Transition>
  );
}
