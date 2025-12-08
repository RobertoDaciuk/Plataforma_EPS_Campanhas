'use client'

import React, { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import RankingListItem from './RankingListItem'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export interface RankingUser {
  id: string
  nome: string
  avatarUrl?: string | null
  valorTotal: number
  posicao: number
  nivel?: string
  optica?: {
    id?: string
    nome: string
    cnpj?: string
  } | null
}

interface RankingListProps {
  users: RankingUser[]
  currentUserId?: string
  isLoading?: boolean
  paginaAtual?: number
  totalPaginas?: number
  onPageChange?: (page: number) => void
  showPagination?: boolean
}

/**
 * Skeleton para lista de ranking
 */
const SkeletonRankingList: React.FC<{ count?: number }> = ({ count = 10 }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="glass rounded-xl p-4 border border-border/30 animate-pulse"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-muted/50" />
            <div className="w-14 h-14 rounded-full bg-muted/50" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 bg-muted/50 rounded" />
              <div className="h-3 w-1/4 bg-muted/50 rounded" />
            </div>
            <div className="w-24 h-8 bg-muted/50 rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * ============================================================================
 * LISTA DE RANKING - Componente Premium
 * ============================================================================
 * 
 * Lista responsiva com:
 * - Animações suaves de entrada
 * - Paginação otimizada
 * - Destaque para usuário atual
 * - Mobile-first design
 */
const RankingList: React.FC<RankingListProps> = ({
  users,
  currentUserId,
  isLoading = false,
  paginaAtual = 1,
  totalPaginas = 1,
  onPageChange,
  showPagination = true,
}) => {
  // Converter formato de dados
  const rankingUsers = useMemo(() => {
    return users.map((user) => ({
      id: user.id,
      nome: user.nome,
      avatarUrl: user.avatarUrl,
      rankingPontosReais: user.valorTotal,
      posicao: user.posicao,
      nivel: user.nivel,
      optica: user.optica ? { nome: user.optica.nome } : null,
    }))
  }, [users])

  if (isLoading) {
    return <SkeletonRankingList count={10} />
  }

  if (!rankingUsers || rankingUsers.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-12"
      >
        <p className="text-muted-foreground">Nenhum vendedor encontrado no ranking.</p>
      </motion.div>
    )
  }

  const canGoPrev = paginaAtual > 1
  const canGoNext = paginaAtual < totalPaginas

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full space-y-4"
    >
      {/* Lista de usuários */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {rankingUsers.map((user, index) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ 
                duration: 0.3,
                delay: index * 0.03,
                ease: [0.34, 1.56, 0.64, 1]
              }}
            >
              <RankingListItem
                user={user}
                metric="pontos"
                isCurrentUser={currentUserId === user.id}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Paginação - Sticky em mobile */}
      {showPagination && totalPaginas > 1 && onPageChange && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="sticky bottom-4 sm:static bg-card/80 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6 mt-6 shadow-lg"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Info */}
            <p className="text-sm text-muted-foreground text-center sm:text-left">
              Página <span className="font-bold text-foreground">{paginaAtual}</span> de{' '}
              <span className="font-bold text-foreground">{totalPaginas}</span>
            </p>

            {/* Controles */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => onPageChange(paginaAtual - 1)}
                disabled={!canGoPrev}
                className={`
                  flex items-center justify-center
                  w-10 h-10 sm:w-12 sm:h-12
                  rounded-xl border-2
                  transition-all duration-200
                  ${
                    canGoPrev
                      ? 'border-border/50 hover:border-primary hover:bg-primary/10 active:scale-95 cursor-pointer'
                      : 'border-border/30 bg-muted/30 opacity-50 cursor-not-allowed'
                  }
                `}
                aria-label="Página anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                onClick={() => onPageChange(paginaAtual + 1)}
                disabled={!canGoNext}
                className={`
                  flex items-center justify-center
                  w-10 h-10 sm:w-12 sm:h-12
                  rounded-xl border-2
                  transition-all duration-200
                  ${
                    canGoNext
                      ? 'border-border/50 hover:border-primary hover:bg-primary/10 active:scale-95 cursor-pointer'
                      : 'border-border/30 bg-muted/30 opacity-50 cursor-not-allowed'
                  }
                `}
                aria-label="Próxima página"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

export default RankingList

