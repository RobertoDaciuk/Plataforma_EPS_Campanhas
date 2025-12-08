'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import api from '@/lib/axios'
import { Trophy, Target, TrendingUp, Sparkles } from 'lucide-react'

interface OticaCampanha {
  opticaId: string
  opticaNome: string
  totalCampanhas: number
  totalEnvioss: number
  taxaParticipacao: number
}

/**
 * Widget de Ranking de Óticas por Participação em Campanhas
 * 
 * Exibe quais óticas mais participam de campanhas
 * (Estrutura preparada para quando o endpoint for criado)
 */
const RankingCampanhasWidget: React.FC = () => {
  const [data, setData] = useState<OticaCampanha[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const carregarDados = async () => {
      setIsLoading(true)
      setError(null)
      
      try {
        // TODO: Criar endpoint no backend: GET /ranking/oticas/campanhas
        // Por enquanto, vamos simular dados ou buscar de outra forma
        // const response = await api.get('/ranking/oticas/campanhas')
        // setData(response.data)
        
        // Placeholder: estrutura pronta para quando o endpoint existir
        setData([])
      } catch (err: any) {
        console.error('Erro ao carregar ranking de campanhas:', err)
        setError('Endpoint ainda não disponível')
      } finally {
        setIsLoading(false)
      }
    }

    carregarDados()
  }, [])

  if (isLoading) {
    return (
      <div className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-40 bg-muted/50 rounded" />
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-muted/50 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error || data.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card/70 backdrop-blur-lg border border-border/20 rounded-2xl p-4 sm:p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-xl bg-primary/10">
            <Target className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground">Participação em Campanhas</h3>
            <p className="text-xs text-muted-foreground">Em breve</p>
          </div>
        </div>
        <div className="text-center py-8">
          <Sparkles className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm font-semibold text-muted-foreground mb-2">
            Nenhum dado disponível no momento
          </p>
          <p className="text-xs text-muted-foreground">
            Os dados de participação em campanhas aparecerão aqui quando houver atividade registrada
          </p>
        </div>
      </motion.div>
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
        <div className="p-2 rounded-xl bg-primary/10">
          <Target className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">Participação em Campanhas</h3>
          <p className="text-xs text-muted-foreground">Óticas mais ativas</p>
        </div>
      </div>

      {/* Lista */}
      <div className="space-y-3">
        {data.map((item, index) => (
          <motion.div
            key={item.opticaId}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center gap-3 p-3 rounded-xl border border-border/30 hover:bg-muted/20 transition-colors"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center font-bold text-primary">
              #{index + 1}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-foreground truncate">
                {item.opticaNome}
              </p>
              <div className="flex items-center gap-4 mt-1">
                <span className="text-xs text-muted-foreground">
                  {item.totalCampanhas} campanhas
                </span>
                <span className="text-xs text-muted-foreground">
                  {item.totalEnvioss} envios
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-success">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-bold">{item.taxaParticipacao}%</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

export default RankingCampanhasWidget

