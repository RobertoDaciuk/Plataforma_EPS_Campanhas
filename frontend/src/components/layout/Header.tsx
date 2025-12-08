"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { Menu, Sun, Moon, Bell, User, X } from "lucide-react";
import api from "@/lib/axios";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

/**
 * Header - Barra superior fixa
 * 
 * Funcionalidades:
 * - Botão de menu (mobile)
 * - Toggle de tema (light/dark)
 * - Notificações
 * - Menu de usuário
 * 
 * @param setSidebarOpen - Função para abrir a sidebar mobile
 */
interface HeaderProps {
  setSidebarOpen: (open: boolean) => void;
}

interface Notificacao {
  id: string;
  mensagem: string;
  dataCriacao: string;
  linkUrl: string | null;
  lida: boolean;
}

export default function Header({ setSidebarOpen }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [notificacoesAberto, setNotificacoesAberto] = useState(false);
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [contagemNaoLidas, setContagemNaoLidas] = useState(0);
  const [carregandoNotificacoes, setCarregandoNotificacoes] = useState(false);

  // Evita hidratação incorreta
  useEffect(() => {
    setMounted(true);
  }, []);

  // Buscar notificações quando o dropdown for aberto
  useEffect(() => {
    if (notificacoesAberto) {
      carregarNotificacoes();
    }
  }, [notificacoesAberto]);

  // Buscar contagem de não lidas periodicamente
  useEffect(() => {
    carregarContagemNaoLidas();
    const interval = setInterval(carregarContagemNaoLidas, 30000); // Atualizar a cada 30 segundos
    return () => clearInterval(interval);
  }, []);

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (notificacoesAberto && !target.closest('.notificacoes-dropdown')) {
        setNotificacoesAberto(false);
      }
    };

    if (notificacoesAberto) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [notificacoesAberto]);

  const carregarNotificacoes = async () => {
    try {
      console.log("Carregando notificações...");
      setCarregandoNotificacoes(true);
      const response = await api.get("/notificacoes");
      console.log("Notificações recebidas:", response.data);
      setNotificacoes(response.data || []);
    } catch (error) {
      console.error("Erro ao carregar notificações:", error);
      setNotificacoes([]);
    } finally {
      setCarregandoNotificacoes(false);
    }
  };

  const carregarContagemNaoLidas = async () => {
    try {
      const response = await api.get("/notificacoes/contagem-nao-lidas");
      setContagemNaoLidas(response.data?.contagem || 0);
    } catch (error) {
      console.error("Erro ao carregar contagem de notificações:", error);
    }
  };

  const handleNotificacaoClick = async (notificacao: Notificacao) => {
    // Marcar como lida se não estiver lida
    if (!notificacao.lida) {
      try {
        await api.patch(`/notificacoes/${notificacao.id}/marcar-como-lida`);
        setNotificacoes((prev) =>
          prev.map((n) => (n.id === notificacao.id ? { ...n, lida: true } : n))
        );
        setContagemNaoLidas((prev) => Math.max(0, prev - 1));
      } catch (error) {
        console.error("Erro ao marcar notificação como lida:", error);
      }
    }

    // Navegar para o link se existir
    if (notificacao.linkUrl) {
      router.push(notificacao.linkUrl);
      setNotificacoesAberto(false);
    }
  };

  const handleMarcarTodasComoLidas = async () => {
    try {
      await api.patch("/notificacoes/marcar-todas-como-lidas");
      setNotificacoes([]);
      setContagemNaoLidas(0);
    } catch (error) {
      console.error("Erro ao marcar todas como lidas:", error);
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full h-16 bg-background/80 backdrop-blur-lg border-b border-border px-6">
      <div className="h-full flex items-center justify-between">
        {/* ========================================
            LADO ESQUERDO - Botão Menu (Mobile)
            ======================================== */}
        <div className="flex items-center">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 rounded-lg hover:bg-accent transition-colors"
            aria-label="Abrir menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Título da Página removido para evitar redundância visual */}
        </div>

        {/* ========================================
            LADO DIREITO - Controles
            ======================================== */}
        <div className="flex items-center space-x-2">
          {/* Botão de Tema */}
          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-lg hover:bg-accent transition-colors"
              aria-label="Alternar tema"
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
          )}

          {/* Botão de Notificações */}
          <div className="relative notificacoes-dropdown">
            <button
              onClick={() => setNotificacoesAberto(!notificacoesAberto)}
              className="relative p-2 rounded-lg hover:bg-accent transition-colors"
              aria-label="Notificações"
            >
              <Bell className="w-5 h-5" />
              {/* Badge de notificações não lidas */}
              {contagemNaoLidas > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
              )}
            </button>
            {/* Dropdown de notificações recentes */}
            {notificacoesAberto && (
              <div className="fixed left-4 right-4 top-[4.5rem] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-card border border-border rounded-lg shadow-lg z-50 notificacoes-dropdown">
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Notificações Recentes</h3>
                  <div className="flex items-center gap-2">
                    {notificacoes.length > 0 && (
                      <button
                        onClick={handleMarcarTodasComoLidas}
                        className="text-xs text-primary hover:text-primary/80 font-medium transition-colors"
                      >
                        Marcar como lidas
                      </button>
                    )}
                    <button
                      onClick={() => setNotificacoesAberto(false)}
                      className="p-1 rounded hover:bg-accent transition-colors"
                      aria-label="Fechar"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {carregandoNotificacoes ? (
                    <div className="p-4 text-sm text-muted-foreground text-center">
                      Carregando...
                    </div>
                  ) : notificacoes.length === 0 ? (
                    <div className="p-4 text-sm text-muted-foreground text-center">
                      Nenhuma notificação no momento
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      {notificacoes.slice(0, 20).map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => handleNotificacaoClick(notif)}
                          className={`p-4 cursor-pointer hover:bg-accent/50 transition-colors ${!notif.lida ? "bg-primary/5" : ""
                            }`}
                        >
                          <p className="text-sm break-words">{notif.mensagem}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDistanceToNow(new Date(notif.dataCriacao), {
                              addSuffix: true,
                              locale: ptBR,
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Botão de Perfil */}
          <button
            onClick={() => router.push("/perfil")}
            className="p-2 rounded-lg hover:bg-accent transition-colors"
            aria-label="Perfil do usuário"
          >
            <User className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}