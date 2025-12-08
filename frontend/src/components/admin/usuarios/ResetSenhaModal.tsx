'use client';

/**
 * ============================================================================
 * MODAL: Resetar Senha de Usuário (Admin)
 * ============================================================================
 *
 * Modal para o Admin gerar token temporário de reset de senha para um usuário.
 * O token gerado deve ser enviado ao usuário para que ele possa redefinir a senha.
 *
 * Features:
 * - Gerar token temporário de reset de senha
 * - Copiar token para área de transferência
 * - Feedback visual com toasts
 * - Estados de loading
 *
 * @module ResetSenhaModal
 * ============================================================================
 */

import { useState, useEffect, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { motion } from 'framer-motion';
import { X, KeyRound, Copy, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import api from '@/lib/axios';
import toast from 'react-hot-toast';

// ============================================================================
// INTERFACES
// ============================================================================

interface Usuario {
  id: string;
  nome: string;
  email: string;
}

interface ResetSenhaModalProps {
  isOpen: boolean;
  onClose: () => void;
  usuario: Usuario | null;
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export default function ResetSenhaModal({
  isOpen,
  onClose,
  usuario,
}: ResetSenhaModalProps) {
  // ==========================================================================
  // ESTADOS
  // ==========================================================================

  const [tokenGerado, setTokenGerado] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiado, setCopiado] = useState(false);

  // ==========================================================================
  // EFFECT: Resetar Token ao Fechar
  // ==========================================================================

  useEffect(() => {
    if (!isOpen) {
      setTokenGerado(null);
      setCopiado(false);
    }
  }, [isOpen]);

  // ==========================================================================
  // FUNÇÃO: Gerar Token
  // ==========================================================================

  const handleGerarToken = async () => {
    if (!usuario) return;

    try {
      setIsLoading(true);
      const response = await api.post(`/usuarios/${usuario.id}/iniciar-reset-senha`);

      setTokenGerado(response.data.tokenOriginal);
      toast.success('Token gerado com sucesso!');
    } catch (error: any) {
      console.error('Erro ao gerar token:', error);
      const mensagemErro =
        error.response?.data?.message || 'Erro ao gerar token de reset';
      toast.error(mensagemErro);
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================================================
  // FUNÇÃO: Copiar Token
  // ==========================================================================

  const handleCopiarToken = async () => {
    if (!tokenGerado) return;

    try {
      await navigator.clipboard.writeText(tokenGerado);
      setCopiado(true);
      toast.success('Token copiado para a área de transferência!');

      // Resetar estado de "copiado" após 3 segundos
      setTimeout(() => {
        setCopiado(false);
      }, 3000);
    } catch (error) {
      console.error('Erro ao copiar token:', error);
      toast.error('Erro ao copiar token');
    }
  };

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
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
              <Dialog.Panel className="w-full max-w-lg transform overflow-hidden rounded-2xl bg-card border-2 border-border/50 shadow-2xl backdrop-blur-xl transition-all">
                {/* Header Premium */}
                <div className="flex items-center justify-between border-b-2 border-border/50 bg-gradient-to-br from-warning/20 via-warning/10 to-warning/5 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-warning/20 p-2.5 backdrop-blur-sm">
                      <KeyRound className="h-6 w-6 text-warning" />
                    </div>
                    <Dialog.Title className="text-xl font-bold text-foreground">
                      Resetar Senha
                    </Dialog.Title>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isLoading}
                    className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Body */}
                <div className="p-6">
                  {/* Informações do Usuário */}
                  {usuario && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-6 glass rounded-lg border-2 border-border/50 p-4"
                    >
                      <p className="text-sm text-muted-foreground mb-1">Resetar senha para:</p>
                      <p className="text-lg font-bold text-foreground">{usuario.nome}</p>
                      <p className="text-sm text-muted-foreground mt-1">{usuario.email}</p>
                    </motion.div>
                  )}

                  {/* Alerta de Instruções */}
                  {!tokenGerado && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mb-6 rounded-lg bg-warning/10 border border-warning/20 p-4 flex gap-3"
                    >
                      <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-warning">
                        <p className="font-semibold mb-2">Como funciona:</p>
                        <ol className="list-decimal list-inside space-y-1">
                          <li>Clique em "Gerar Token Temporário"</li>
                          <li>Copie o token gerado</li>
                          <li>Envie o token ao usuário (WhatsApp, email, etc.)</li>
                          <li>O usuário usa o token para redefinir a senha</li>
                        </ol>
                      </div>
                    </motion.div>
                  )}

                  {/* Botão: Gerar Token */}
                  {!tokenGerado && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleGerarToken}
                      disabled={isLoading}
                      className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg 
                                 bg-gradient-to-r from-warning to-warning/80 
                                 text-primary-foreground font-semibold 
                                 shadow-lg shadow-warning/30 hover:shadow-warning/50 
                                 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Gerando Token...
                        </>
                      ) : (
                        <>
                          <KeyRound className="h-5 w-5" />
                          Gerar Token Temporário
                        </>
                      )}
                    </motion.button>
                  )}

                  {/* Token Gerado */}
                  {tokenGerado && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      {/* Alerta de Sucesso */}
                      <div className="rounded-lg bg-success/10 border border-success/20 p-4 flex gap-3">
                        <CheckCircle className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-success">
                          <p className="font-semibold mb-1">Token gerado com sucesso!</p>
                          <p>Copie o token abaixo e envie ao usuário.</p>
                        </div>
                      </div>

                      {/* Campo do Token */}
                      <div>
                        <label className="block text-sm font-semibold text-foreground mb-2">
                          Token Temporário
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={tokenGerado}
                            readOnly
                            className="w-full rounded-lg bg-background/60 dark:bg-background/40 border-2 border-border/50 px-4 py-3 pr-12 text-sm font-mono text-foreground focus:outline-none focus:ring-4 focus:ring-warning/20 focus:border-warning"
                          />
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={handleCopiarToken}
                            className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md transition-all ${
                              copiado
                                ? 'bg-success/20 text-success'
                                : 'bg-muted text-muted-foreground hover:bg-accent'
                            }`}
                            title="Copiar token"
                          >
                            {copiado ? (
                              <CheckCircle className="h-5 w-5" />
                            ) : (
                              <Copy className="h-5 w-5" />
                            )}
                          </motion.button>
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                          Este token expira em 15 minutos
                        </p>
                      </div>

                      {/* Botão: Copiar Token (Grande) */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleCopiarToken}
                        className={`w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-semibold shadow-lg transition-all ${
                          copiado
                            ? 'bg-gradient-to-r from-success to-success/80 text-primary-foreground shadow-success/30'
                            : 'bg-gradient-to-r from-warning to-warning/80 text-primary-foreground shadow-warning/30 hover:shadow-warning/50'
                        }`}
                      >
                        {copiado ? (
                          <>
                            <CheckCircle className="h-5 w-5" />
                            Token Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="h-5 w-5" />
                            Copiar Token
                          </>
                        )}
                      </motion.button>
                    </motion.div>
                  )}

                  {/* Footer */}
                  <div className="mt-6 pt-6 border-t border-border/50">
                    <button
                      onClick={onClose}
                      className="w-full px-5 py-2.5 rounded-lg border-2 border-border text-sm font-semibold text-foreground hover:bg-accent transition-colors"
                    >
                      {tokenGerado ? 'Fechar' : 'Cancelar'}
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
