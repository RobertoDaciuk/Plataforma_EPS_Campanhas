"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/ContextoAutenticacao";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { TOKEN_KEY } from "@/lib/constantes";
import {
  Users, UserPlus, Search, Filter, X, Crown, Shield, User,
  CheckCircle, Clock, Ban, Edit, Trash2, Key, Award,
  Store, Phone, Mail, Loader2, AlertCircle, TrendingUp, LogIn
} from "lucide-react";
import CriarEditarUsuarioModal from "@/components/admin/usuarios/CriarEditarUsuarioModal";
import ResetSenhaModal from "@/components/admin/usuarios/ResetSenhaModal";

interface Usuario {
  id: string;
  nome: string;
  email: string;
  cpf?: string | null;
  whatsapp?: string | null;
  avatarUrl?: string | null;
  papel: "ADMIN" | "GERENTE" | "VENDEDOR";
  status: "PENDENTE" | "ATIVO" | "BLOQUEADO";
  nivel?: "BRONZE" | "PRATA" | "OURO" | "DIAMANTE";
  
  opticaId?: string | null;
  optica?: { id: string; nome: string; } | null;
  gerenteId?: string | null;
  gerente?: { id: string; nome: string; } | null;
}

interface Otica {
  id: string;
  nome: string;
}

export default function AdminUsuariosPage() {
  const router = useRouter();
  const { usuario, carregando: isAuthLoading } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [oticas, setOticas] = useState<Otica[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filtroNome, setFiltroNome] = useState("");
  const [filtroPapel, setFiltroPapel] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [filtroOtica, setFiltroOtica] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [usuarioParaEditar, setUsuarioParaEditar] = useState<Usuario | null>(null);
  const [usuarioParaResetar, setUsuarioParaResetar] = useState<Usuario | null>(null);

  useEffect(() => {
    if (!isAuthLoading && (!usuario || usuario.papel !== "ADMIN")) {
      router.push("/");
      toast.error("Acesso negado");
    }
  }, [isAuthLoading, usuario, router]);

  useEffect(() => {
    if (usuario?.papel === "ADMIN") {
      fetchOticas();
      fetchUsuarios();
    }
  }, [usuario]);

  const fetchOticas = async () => {
    try {
      const res = await api.get("/oticas");
      setOticas(res.data);
    } catch (error) {
      console.error("Erro ao carregar óticas:", error);
    }
  };

  const fetchUsuarios = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (filtroNome) params.append("nomeOuEmail", filtroNome);
      if (filtroPapel) params.append("papel", filtroPapel);
      if (filtroStatus) params.append("status", filtroStatus);
      if (filtroOtica) params.append("opticaId", filtroOtica);
      const res = await api.get(`/usuarios?${params.toString()}`);
      setUsuarios(res.data);
    } catch (error: any) {
      toast.error("Erro ao carregar usuários");
    } finally {
      setIsLoading(false);
    }
  }, [filtroNome, filtroPapel, filtroStatus, filtroOtica]);

  useEffect(() => {
    if (usuario?.papel === "ADMIN") {
      fetchUsuarios();
    }
  }, [usuario, fetchUsuarios]);

  const limparFiltros = () => {
    setFiltroNome("");
    setFiltroPapel("");
    setFiltroStatus("");
    setFiltroOtica("");
  };

  const abrirModalCriar = () => {
    setUsuarioParaEditar(null);
    setIsModalOpen(true);
  };

  const abrirModalEditar = (usuario: Usuario) => {
    setUsuarioParaEditar(usuario);
    setIsModalOpen(true);
  };

  const fecharModal = () => {
    setIsModalOpen(false);
    setUsuarioParaEditar(null);
  };

  const abrirModalReset = (usuario: Usuario) => {
    setUsuarioParaResetar(usuario);
    setIsResetModalOpen(true);
  };

  const fecharModalReset = () => {
    setIsResetModalOpen(false);
    setUsuarioParaResetar(null);
  };

  const handleDeletar = async (usuario: Usuario) => {
    if (!confirm(`Tem certeza que deseja deletar o usuário ${usuario.nome}?`)) {
      return;
    }

    try {
      await api.delete(`/usuarios/${usuario.id}`);
      toast.success("Usuário deletado com sucesso!");
      fetchUsuarios();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao deletar usuário");
    }
  };

  const handlePersonificar = async (usuario: Usuario) => {
    if (!confirm(`Deseja entrar como ${usuario.nome}?`)) {
      return;
    }

    try {
      const response = await api.post(`/usuarios/${usuario.id}/personificar`);
      // Backend retorna STRING diretamente, não objeto { token }
      const token = response.data;

      // Salva o token usando a chave correta do sistema
      localStorage.setItem(TOKEN_KEY, token);
      toast.success(`Agora você está logado como ${usuario.nome}`);

      // Recarrega a página para atualizar o contexto de autenticação
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao personificar usuário");
    }
  };

  const getPapelIcon = (papel: string) => {
    if (papel === "ADMIN") return <Crown className="w-4 h-4" />;
    if (papel === "GERENTE") return <Shield className="w-4 h-4" />;
    return <User className="w-4 h-4" />;
  };

  const getPapelColor = (papel: string) => {
    if (papel === "ADMIN") return "bg-purple-500/10 text-purple-500 border-purple-500/20";
    if (papel === "GERENTE") return "bg-primary/10 text-primary border-primary/20";
    return "bg-success/10 text-success border-success/20";
  };

  const getStatusIcon = (status: string) => {
    if (status === "ATIVO") return <CheckCircle className="w-4 h-4" />;
    if (status === "PENDENTE") return <Clock className="w-4 h-4" />;
    return <Ban className="w-4 h-4" />;
  };

  const getStatusColor = (status: string) => {
    if (status === "ATIVO") return "bg-success/10 text-success border-success/20";
    if (status === "PENDENTE") return "bg-warning/10 text-warning border-warning/20";
    return "bg-destructive/10 text-destructive border-destructive/20";
  };

  const getNivelColor = (nivel?: string) => {
    if (nivel === "DIAMANTE") return "text-cyan-400";
    if (nivel === "OURO") return "text-yellow-400";
    if (nivel === "PRATA") return "text-gray-400";
    return "text-orange-400";
  };

  

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!usuario || usuario.papel !== "ADMIN") return null;

  const stats = {
    total: usuarios.length,
    ativos: usuarios.filter(u => u.status === "ATIVO").length,
    pendentes: usuarios.filter(u => u.status === "PENDENTE").length,
    bloqueados: usuarios.filter(u => u.status === "BLOQUEADO").length,
  };

  return (
    <div className="flex-1 space-y-8 pb-8">
      {/* Header Premium com Design Elegante */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative overflow-hidden rounded-3xl p-4 sm:p-6
                   bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5
                   border-2 border-primary/30 backdrop-blur-md
                   shadow-xl shadow-primary/10"
      >
        {/* Decorações de Fundo Animadas */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary-light/10 rounded-full blur-3xl -z-10" />
        
        <div className="relative flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
            {/* Ícone com Gradiente Premium */}
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="p-2 sm:p-3 rounded-xl 
                         bg-gradient-to-br from-primary to-primary-light
                         shadow-lg shadow-primary/30 flex-shrink-0"
            >
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-primary-foreground" />
            </motion.div>
            
            <div className="flex-1 min-w-0">
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="text-xl sm:text-2xl md:text-3xl font-black text-foreground tracking-tight whitespace-nowrap
                           bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text text-transparent"
              >
                Gerenciamento de Usuários
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="text-xs sm:text-sm text-muted-foreground mt-1 whitespace-nowrap"
              >
                Gerencie todos os usuários da plataforma
              </motion.p>
            </div>
          </div>
          
          <motion.button 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={abrirModalCriar} 
            className="px-3 py-2 sm:px-4 sm:py-2.5 md:px-5 md:py-3 rounded-xl 
                       bg-gradient-to-r from-primary to-primary-light 
                       text-primary-foreground font-semibold 
                       shadow-lg shadow-primary/30 hover:shadow-primary/50 
                       transition-all flex items-center gap-2 whitespace-nowrap flex-shrink-0 text-xs sm:text-sm"
          >
            <UserPlus className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Novo Usuário</span>
            <span className="sm:hidden">Novo</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Cards de Estatísticas Premium */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6">
        {[
          { label: "Total", value: stats.total, icon: Users, gradient: "from-blue-500/80 to-cyan-500/80", bg: "bg-blue-500/5", border: "border-blue-500/20", text: "text-blue-500" },
          { label: "Ativos", value: stats.ativos, icon: CheckCircle, gradient: "from-success/80 to-success/60", bg: "bg-success/5", border: "border-success/20", text: "text-success" },
          { label: "Pendentes", value: stats.pendentes, icon: Clock, gradient: "from-warning/80 to-warning/60", bg: "bg-warning/5", border: "border-warning/20", text: "text-warning" },
          { label: "Bloqueados", value: stats.bloqueados, icon: Ban, gradient: "from-destructive/80 to-destructive/60", bg: "bg-destructive/5", border: "border-destructive/20", text: "text-destructive" },
        ].map((stat, idx) => (
          <motion.div 
            key={stat.label} 
            initial={{ opacity: 0, y: 20, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ delay: idx * 0.1, duration: 0.4 }}
            whileHover={{ scale: 1.02, y: -2 }}
            className={`glass rounded-2xl p-5 sm:p-6 border-2 ${stat.border} ${stat.bg} 
                       hover:shadow-xl transition-all duration-300 relative overflow-hidden group`}
          >
            {/* Efeito de brilho no hover */}
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
            
            <div className="relative flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-lg shadow-${stat.text.split('-')[1]}/20`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className={`w-5 h-5 ${stat.text} opacity-60`} />
            </div>
            <p className={`text-3xl sm:text-4xl font-black ${stat.text} mb-1`}>{stat.value}</p>
            <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Container de Filtros e Tabela Premium */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="glass rounded-2xl border-2 border-border/50 overflow-hidden shadow-lg"
      >
        {/* Header dos Filtros */}
        <div className="p-4 sm:p-6 border-b border-border/50 bg-gradient-to-r from-muted/30 to-transparent">
          <button 
            onClick={() => setShowFilters(!showFilters)} 
            className="flex items-center gap-3 w-full justify-between hover:bg-accent/50 rounded-lg p-2 -m-2 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Filter className="w-5 h-5 text-primary" />
              </div>
              <span className="font-bold text-foreground">Filtros Avançados</span>
              {(filtroNome || filtroPapel || filtroStatus || filtroOtica) && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="px-2 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold border border-primary/30"
                >
                  Ativos
                </motion.span>
              )}
            </div>
            <motion.div animate={{ rotate: showFilters ? 180 : 0 }} transition={{ duration: 0.3 }}>
              <Search className="w-5 h-5 text-muted-foreground" />
            </motion.div>
          </button>

          <AnimatePresence>
            {showFilters && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }} 
                animate={{ height: "auto", opacity: 1 }} 
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6"
              >
                <input 
                  type="text" 
                  placeholder="Buscar por nome ou email..." 
                  value={filtroNome} 
                  onChange={(e) => setFiltroNome(e.target.value)} 
                  className="px-4 py-3 rounded-xl bg-background/60 dark:bg-background/40 border-2 border-border/50 
                             text-foreground placeholder:text-muted-foreground/60
                             focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all" 
                />
                <select 
                  value={filtroPapel} 
                  onChange={(e) => setFiltroPapel(e.target.value)} 
                  className="px-4 py-3 rounded-xl bg-background/60 dark:bg-background/40 border-2 border-border/50 
                             text-foreground focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                >
                  <option value="">Todos os Papéis</option>
                  <option value="ADMIN">Admin</option>
                  <option value="GERENTE">Gerente</option>
                  <option value="VENDEDOR">Vendedor</option>
                </select>
                <select 
                  value={filtroStatus} 
                  onChange={(e) => setFiltroStatus(e.target.value)} 
                  className="px-4 py-3 rounded-xl bg-background/60 dark:bg-background/40 border-2 border-border/50 
                             text-foreground focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                >
                  <option value="">Todos os Status</option>
                  <option value="ATIVO">Ativo</option>
                  <option value="PENDENTE">Pendente</option>
                  <option value="BLOQUEADO">Bloqueado</option>
                </select>
                <select 
                  value={filtroOtica} 
                  onChange={(e) => setFiltroOtica(e.target.value)} 
                  className="px-4 py-3 rounded-xl bg-background/60 dark:bg-background/40 border-2 border-border/50 
                             text-foreground focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                >
                  <option value="">Todas as Óticas</option>
                  {oticas.map(o => <option key={o.id} value={o.id}>{o.nome}</option>)}
                </select>
                {(filtroNome || filtroPapel || filtroStatus || filtroOtica) && (
                  <motion.button 
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    onClick={limparFiltros} 
                    className="px-4 py-3 rounded-xl border-2 border-destructive/30 
                               bg-destructive/10 text-destructive hover:bg-destructive/20 hover:border-destructive/50 
                               flex items-center justify-center gap-2 transition-all font-semibold"
                  >
                    <X className="w-4 h-4" />
                    Limpar
                  </motion.button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          ) : usuarios.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
              >
                <AlertCircle className="w-16 h-16 text-muted-foreground mb-4 mx-auto" />
              </motion.div>
              <p className="text-xl font-bold text-foreground mb-2">Nenhum usuário encontrado</p>
              <p className="text-muted-foreground">Tente ajustar os filtros</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-muted/50 to-muted/30 border-b-2 border-border/50">
                  <tr>
                    <th className="px-4 sm:px-6 py-4 text-left text-xs font-bold uppercase text-foreground tracking-wider">Usuário</th>
                    <th className="px-4 sm:px-6 py-4 text-left text-xs font-bold uppercase text-foreground tracking-wider">Contato</th>
                    <th className="px-4 sm:px-6 py-4 text-left text-xs font-bold uppercase text-foreground tracking-wider">Papel</th>
                    <th className="px-4 sm:px-6 py-4 text-left text-xs font-bold uppercase text-foreground tracking-wider">Status</th>
                    <th className="px-4 sm:px-6 py-4 text-left text-xs font-bold uppercase text-foreground tracking-wider">Ótica</th>
                    <th className="px-4 sm:px-6 py-4 text-right text-xs font-bold uppercase text-foreground tracking-wider">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {usuarios.map((u, idx) => (
                    <motion.tr 
                      key={u.id} 
                      initial={{ opacity: 0, x: -20 }} 
                      animate={{ opacity: 1, x: 0 }} 
                      transition={{ delay: idx * 0.03 }} 
                      className="hover:bg-accent/30 transition-colors group"
                    >
                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary-light 
                                        flex items-center justify-center text-primary-foreground font-bold shadow-md
                                        group-hover:scale-110 transition-transform">
                            {u.nome.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">{u.nome}</p>
                            <p className="text-xs text-muted-foreground">{u.cpf || "CPF não informado"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-foreground">
                            <Mail className="w-3 h-3 text-muted-foreground" />
                            {u.email}
                          </div>
                          {u.whatsapp && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Phone className="w-3 h-3" />
                              {u.whatsapp}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${getPapelColor(u.papel)}`}>
                          {getPapelIcon(u.papel)}
                          {u.papel}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${getStatusColor(u.status)}`}>
                          {getStatusIcon(u.status)}
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        {u.optica ? (
                          <div className="flex items-center gap-2">
                            <Store className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-foreground">{u.optica.nome}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">Sem ótica</span>
                        )}
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex items-center justify-end gap-1.5 sm:gap-2">
                          <motion.button 
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handlePersonificar(u)}
                            className="p-2 rounded-lg hover:bg-primary/10 text-primary transition-colors"
                            title="Entrar como este usuário"
                          >
                            <LogIn className="w-4 h-4" />
                          </motion.button>
                          <motion.button 
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => abrirModalEditar(u)}
                            className="p-2 rounded-lg hover:bg-primary/10 text-primary transition-colors"
                            title="Editar usuário"
                          >
                            <Edit className="w-4 h-4" />
                          </motion.button>
                          <motion.button 
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => abrirModalReset(u)}
                            className="p-2 rounded-lg hover:bg-warning/10 text-warning transition-colors"
                            title="Resetar senha"
                          >
                            <Key className="w-4 h-4" />
                          </motion.button>
                          <motion.button 
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDeletar(u)}
                            className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                            title="Deletar usuário"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>

      {/* Modal de Criar/Editar Usuário */}
      <CriarEditarUsuarioModal
        isOpen={isModalOpen}
        onClose={fecharModal}
        onSuccess={() => {
          fecharModal();
          fetchUsuarios();
        }}
        userToEdit={usuarioParaEditar}
      />

      {/* Modal de Reset de Senha */}
      <ResetSenhaModal
        isOpen={isResetModalOpen}
        onClose={fecharModalReset}
        usuario={usuarioParaResetar}
      />
    </div>
  );
}
