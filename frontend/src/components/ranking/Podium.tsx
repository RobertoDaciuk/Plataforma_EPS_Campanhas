'use client'

import React, { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import PodiumCard from './PodiumCard'
import SkeletonPodium from './SkeletonPodium'
import Confetti from './Confetti'

export interface PodiumUser {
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

interface PodiumProps {
  top3: PodiumUser[]
  isLoading?: boolean
  currentUserId?: string
}

/**
 * ============================================================================
 * PÓDIO MAGNÍFICO - Componente Premium
 * ============================================================================
 * 
 * Design inspirado em pódios olímpicos com:
 * - Layout responsivo mobile-first
 * - Animações suaves e elegantes
 * - Visual premium com glassmorphism
 * - Hierarquia visual clara (1º > 2º > 3º)
 * - Confetes quando usuário está no top 3
 * 
 * Mobile: Cards empilhados verticalmente
 * Desktop: Layout em linha (2º, 1º, 3º) com 1º lugar destacado
 */
const Podium: React.FC<PodiumProps> = ({ top3, isLoading = false, currentUserId }) => {
  // Ordenar e preparar dados do pódio
  const podiumData = useMemo(() => {
    if (!top3 || top3.length === 0) return null

    const sorted = [...top3].sort((a, b) => a.posicao - b.posicao)
    
    // Garantir que temos exatamente 3 posições
    const result: (PodiumUser | null)[] = [null, null, null]
    
    sorted.forEach((user) => {
      if (user.posicao >= 1 && user.posicao <= 3) {
        result[user.posicao - 1] = user
      }
    })

    return result as PodiumUser[]
  }, [top3])

  if (isLoading) {
    return <SkeletonPodium />
  }

  if (!podiumData || podiumData.length === 0) {
    return null
  }

  const [primeiro, segundo, terceiro] = podiumData

  // Verificar se o usuário atual está no top 3
  const usuarioNoTop3 = useMemo(() => {
    if (!currentUserId || !podiumData) return false
    return podiumData.some(user => user && user.id === currentUserId)
  }, [currentUserId, podiumData])

  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    if (usuarioNoTop3) {
      setShowConfetti(true)
      const timer = setTimeout(() => setShowConfetti(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [usuarioNoTop3])

  return (
    <>
      <Confetti trigger={showConfetti} />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full"
      >
        {/* Título do Pódio */}
        <div className="text-center mb-6 sm:mb-8 md:mb-10">
          <motion.h2
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="text-xl sm:text-2xl md:text-3xl font-black bg-gradient-to-r from-primary via-primary-light to-primary bg-clip-text text-transparent mb-1.5 sm:mb-2"
          >
            🏆 Top 3 Vendedores
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="text-xs sm:text-sm text-muted-foreground"
          >
            Os maiores destaques da equipe
          </motion.p>
        </div>

        {/* Container do Pódio - Mobile First */}
        <div className="relative pt-2 sm:pt-4">
          {/* Background decorativo */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent rounded-3xl -z-10" />
          
          {/* Grid responsivo */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-7xl mx-auto items-end relative">
            {/* 2º Lugar - Mobile: aparece primeiro, Desktop: esquerda */}
            {segundo && (
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.1, duration: 0.5, type: 'spring', stiffness: 100 }}
                className="order-2 sm:order-1 sm:pb-8 relative z-0"
              >
                <PodiumCard
                  user={{
                    id: segundo.id,
                    nome: segundo.nome,
                    avatarUrl: segundo.avatarUrl,
                    rankingPontosReais: segundo.valorTotal,
                    posicao: segundo.posicao,
                    optica: segundo.optica ? { nome: segundo.optica.nome } : null,
                  }}
                  metric="pontos"
                  size="md"
                />
              </motion.div>
            )}

            {/* 1º Lugar - Mobile: aparece no meio, Desktop: centro (maior) */}
            {primeiro && (
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.6, type: 'spring', stiffness: 80 }}
                className="order-1 sm:order-2 relative z-20"
              >
                {/* Efeito de brilho para o 1º lugar - ajustado para não sobrepor o texto */}
                <div className="absolute -inset-4 -top-2 bg-gradient-to-r from-yellow-400/20 via-amber-500/20 to-yellow-400/20 rounded-full blur-2xl opacity-50 animate-pulse -z-10" />
                
                <PodiumCard
                  user={{
                    id: primeiro.id,
                    nome: primeiro.nome,
                    avatarUrl: primeiro.avatarUrl,
                    rankingPontosReais: primeiro.valorTotal,
                    posicao: primeiro.posicao,
                    optica: primeiro.optica ? { nome: primeiro.optica.nome } : null,
                  }}
                  metric="pontos"
                  size="lg"
                />
              </motion.div>
            )}

            {/* 3º Lugar - Mobile: aparece por último, Desktop: direita */}
            {terceiro && (
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.5, type: 'spring', stiffness: 100 }}
                className="order-3 sm:pb-8 relative z-0"
              >
                <PodiumCard
                  user={{
                    id: terceiro.id,
                    nome: terceiro.nome,
                    avatarUrl: terceiro.avatarUrl,
                    rankingPontosReais: terceiro.valorTotal,
                    posicao: terceiro.posicao,
                    optica: terceiro.optica ? { nome: terceiro.optica.nome } : null,
                  }}
                  metric="pontos"
                  size="md"
                />
              </motion.div>
            )}
          </div>

          {/* Linha divisória decorativa */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mt-8 sm:mt-12 h-px bg-gradient-to-r from-transparent via-border to-transparent"
          />
        </div>
      </motion.div>
    </>
  )
}

export default Podium
