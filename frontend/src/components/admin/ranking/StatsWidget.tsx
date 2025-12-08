'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Users, Store, Award, BarChart3 } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  gradient: string
  trend?: {
    value: number
    isPositive: boolean
  }
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, gradient, trend }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -2 }}
      className={`
        relative overflow-hidden rounded-2xl p-4 sm:p-6
        bg-gradient-to-br ${gradient}
        border border-border/20 backdrop-blur-sm
        shadow-lg
      `}
    >
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm">
            {icon}
          </div>
          {trend && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${
              trend.isPositive ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'
            }`}>
              <TrendingUp className={`w-3 h-3 ${!trend.isPositive && 'rotate-180'}`} />
              {Math.abs(trend.value)}%
            </div>
          )}
        </div>
        <h3 className="text-xs sm:text-sm font-semibold text-white/80 mb-1">{title}</h3>
        <p className="text-2xl sm:text-3xl font-black text-white">{value}</p>
      </div>
      <div className="absolute bottom-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -z-0" />
    </motion.div>
  )
}

interface StatsWidgetProps {
  totalVendedores?: number
  totalOticas?: number
  totalPontos?: number
  mediaPontos?: number
}

/**
 * Widget de Estatísticas Gerais
 * 
 * Exibe métricas importantes do ranking
 */
const StatsWidget: React.FC<StatsWidgetProps> = ({
  totalVendedores = 0,
  totalOticas = 0,
  totalPontos = 0,
  mediaPontos = 0,
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
      <StatCard
        title="Total Vendedores"
        value={totalVendedores.toLocaleString('pt-BR')}
        icon={<Users className="w-5 h-5 text-white" />}
        gradient="from-primary/80 to-primary/60"
      />
      <StatCard
        title="Total Óticas"
        value={totalOticas.toLocaleString('pt-BR')}
        icon={<Store className="w-5 h-5 text-white" />}
        gradient="from-warning/80 to-warning/60"
      />
      <StatCard
        title="Total Pontos"
        value={Math.round(totalPontos).toLocaleString('pt-BR')}
        icon={<Award className="w-5 h-5 text-white" />}
        gradient="from-success/80 to-success/60"
      />
      <StatCard
        title="Média por Vendedor"
        value={Math.round(mediaPontos).toLocaleString('pt-BR')}
        icon={<BarChart3 className="w-5 h-5 text-white" />}
        gradient="from-cyan-500/80 to-cyan-500/60"
      />
    </div>
  )
}

export default StatsWidget

