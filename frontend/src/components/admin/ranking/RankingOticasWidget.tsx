'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import api from '@/lib/axios'
import { Store, TrendingUp, Award, Users } from 'lucide-react'
import { formatarCNPJ } from '@/lib/utils'

interface OticaRanking {
  posicao: number
  optica: {
    id: string
    nome: string
    cidade?: string
    estado?: string
  }
  totalPontosReais: number
}

interface RankingOticasResponse {
  data: OticaRanking[]
  paginacao: {
    paginaAtual: number
    porPagina: number
    total: number
    totalPaginas: number
  }
}

/**
 * Widget de Ranking de Óticas
 * 
 * Exibe ranking de óticas por total de pontos agregados
 */
const RankingOticasWidget: React.FC = () => {
  const [ranking, setRanking] = useState<RankingOticasResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const carregarRanking = async () => {
      setIsLoading(true)
      setError(null)
      
      try {
        const response = await api.get<RankingOticasResponse>('/ranking/oticas', {
          params: { pagina: 1, porPagina: 10 }
        })
        setRanking(response.data)
      } catch (err: any) {
        console.error('Erro ao carregar ranking de óticas:', err)
        setError(err.response?.data?.message || 'Erro ao carregar ranking')
      } finally {
        setIsLoading(false)
      }
    }

    carregarRanking()
  }, [])

  const top3 = useMemo(() => ranking?.data.slice(0, 3) || [], [ranking])

  if (isLoading) {
    return (
      <div className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-32 bg-muted/50 rounded" />
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-muted/50 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    )
  }

  if (!ranking || ranking.data.length === 0) {
    return (
      <div className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6">
        <p className="text-sm text-muted-foreground">Nenhuma ótica no ranking</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-xl bg-warning/10">
          <Store className="w-5 h-5 text-warning" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">Top Óticas</h3>
          <p className="text-xs text-muted-foreground">Por total de pontos</p>
        </div>
      </div>

      {/* Top 3 */}
      <div className="space-y-3 mb-6">
        {top3.map((item, index) => {
          const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'
          const bgColor = index === 0 
            ? 'bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border-yellow-400/30'
            : index === 1
            ? 'bg-gradient-to-r from-slate-400/10 to-gray-300/10 border-slate-400/30'
            : 'bg-gradient-to-r from-orange-400/10 to-amber-600/10 border-orange-400/30'

          return (
            <motion.div
              key={item.optica.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`
                flex items-center gap-3 p-3 rounded-xl border-2
                ${bgColor}
                transition-all duration-200 hover:scale-[1.02]
              `}
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-background/50 font-bold text-lg">
                {medal}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground truncate">
                  {item.optica.nome}
                </p>
                {item.optica.cidade && (
                  <p className="text-xs text-muted-foreground">
                    {item.optica.cidade}, {item.optica.estado}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-foreground">
                  {Math.round(item.totalPontosReais).toLocaleString('pt-BR')}
                </p>
                <p className="text-xs text-muted-foreground">pontos</p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Demais óticas */}
      {ranking.data.length > 3 && (
        <div className="space-y-2 pt-4 border-t border-border/20">
          {ranking.data.slice(3, 8).map((item) => (
            <div
              key={item.optica.id}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center text-xs font-bold">
                #{item.posicao}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {item.optica.nome}
                </p>
              </div>
              <p className="text-xs font-bold text-muted-foreground">
                {Math.round(item.totalPontosReais).toLocaleString('pt-BR')}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      {ranking.paginacao.total > 8 && (
        <div className="mt-4 pt-4 border-t border-border/20 text-center">
          <p className="text-xs text-muted-foreground">
            Mostrando top 8 de {ranking.paginacao.total} óticas
          </p>
        </div>
      )}
    </motion.div>
  )
}

export default RankingOticasWidget

