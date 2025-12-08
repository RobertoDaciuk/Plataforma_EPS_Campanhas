"use client";

import { motion } from "framer-motion";
import { Target, Zap, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/lib/image-url";

interface CartelaProgresso {
  id: string;
  numeroCartela: number;
  descricao: string | null;
  completa: boolean;
  progresso: number;
  requisitosProgresso: Array<{
    id: string;
    descricao: string;
    quantidade: number;
    quantidadeAtual: number;
    completo: boolean;
  }>;
}

interface EventoEspecial {
  id: string;
  nome: string;
  multiplicador: number;
  corDestaque: string;
  dataInicio: Date;
  dataFim: Date;
}

interface Campanha {
  id: string;
  titulo: string;
  descricao: string;
  dataInicio: Date;
  dataFim: Date;
  imagemCampanha16x9Url: string | null;
  pontosReaisMaximo: number;
  tags: string[];
  cartelas: CartelaProgresso[];
  eventosEspeciais: EventoEspecial[];
}

interface CampanhasAtivasCarouselProps {
  campanhas: Campanha[];
}

export function CampanhasAtivasCarousel({ campanhas }: CampanhasAtivasCarouselProps) {
  const [campanhaAtiva, setCampanhaAtiva] = useState(0);

  // Autoplay: avança para o próximo slide a cada 10 segundos
  useEffect(() => {
    if (!campanhas || campanhas.length <= 1) return;

    const interval = setInterval(() => {
      setCampanhaAtiva((prev) => (prev + 1) % campanhas.length);
    }, 10000); // 10000ms = 10s

    return () => clearInterval(interval);
  }, [campanhas]);
  if (!campanhas || campanhas.length === 0) {
    return (
      <div className="rounded-2xl sm:rounded-3xl bg-card/50 backdrop-blur-sm border border-border/50 p-6 sm:p-8 text-center">
        <Target className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-muted-foreground/30" />
        <h3 className="text-lg sm:text-xl font-semibold mb-1.5 sm:mb-2">Nenhuma campanha ativa</h3>
        <p className="text-sm sm:text-base text-muted-foreground">
          Aguarde novas campanhas ou entre em contato com seu gerente.
        </p>
      </div>
    );
  }

  const campanha = campanhas[campanhaAtiva];
  const eventoAtivo = campanha.eventosEspeciais[0];
  const cartelasCompletas = campanha.cartelas.filter((c) => c.completa).length;
  const totalCartelas = campanha.cartelas.length;
  const progressoGeral = totalCartelas > 0 ? Math.round((cartelasCompletas / totalCartelas) * 100) : 0;

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Header (Mobile-First) */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-1.5 sm:gap-2">
          <Target className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
          <span className="truncate">Campanhas Ativas</span>
        </h2>
        <Link href="/campanhas" className="flex-shrink-0">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="text-xs sm:text-sm font-medium text-primary hover:text-primary/80 flex items-center gap-1 px-2 sm:px-0 py-1.5 sm:py-0 touch-manipulation"
          >
            Ver todas
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </motion.button>
        </Link>
      </div>

      {/* Carousel */}
      <div className="relative">
        <motion.div
          key={campanhaAtiva}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl sm:rounded-3xl overflow-hidden bg-card border border-border/50 shadow-xl sm:shadow-2xl"
        >
          {/* Imagem da Campanha (Mobile-First com next/image otimizado) */}
          <div className="relative h-48 sm:h-64 w-full bg-gradient-to-br from-primary/20 to-primary/5">
            {campanha.imagemCampanha16x9Url ? (
              <Image
                src={getImageUrl(campanha.imagemCampanha16x9Url)}
                alt={campanha.titulo}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                priority={campanhaAtiva === 0}
                placeholder="blur"
                blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgZmlsbD0iI2U1ZTdlYiIvPjwvc3ZnPg=="
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-16 h-16 sm:w-20 sm:h-20 text-primary/30" />
              </div>
            )}
            
            {/* Badge de Evento Especial (Mobile-First) */}
            {eventoAtivo && (
              <div
                className="absolute top-3 right-3 sm:top-4 sm:right-4 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full backdrop-blur-md
                           font-bold text-xs sm:text-sm shadow-lg flex items-center gap-1 sm:gap-2"
                style={{ backgroundColor: `${eventoAtivo.corDestaque}33`, color: eventoAtivo.corDestaque }}
              >
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="currentColor" />
                <span className="whitespace-nowrap">{eventoAtivo.multiplicador}x PONTOS</span>
              </div>
            )}

            {/* Overlay gradiente */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            
            {/* Progresso geral (Mobile-First) */}
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4">
              <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                <span className="text-white font-semibold text-xs sm:text-sm">
                  Progresso Geral
                </span>
                <span className="text-white font-bold text-xs sm:text-sm whitespace-nowrap">
                  {cartelasCompletas}/{totalCartelas} Cartelas
                </span>
              </div>
              <div className="h-1.5 sm:h-2 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressoGeral}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="h-full bg-gradient-to-r from-success to-primary rounded-full"
                />
              </div>
            </div>
          </div>

          {/* Conteúdo (Mobile-First) */}
          <div className="p-4 sm:p-6">
            <div className="mb-3 sm:mb-4">
              <h3 className="text-xl sm:text-2xl font-bold mb-1.5 sm:mb-2 line-clamp-2">{campanha.titulo}</h3>
              <p className="text-muted-foreground text-xs sm:text-sm line-clamp-2">
                {campanha.descricao}
              </p>
            </div>

            {/* Tags */}
            {campanha.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                {campanha.tags.slice(0, 3).map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-primary/10 text-primary text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Cartelas */}
            <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
              <h4 className="text-xs sm:text-sm font-semibold text-muted-foreground">Suas Cartelas</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                {campanha.cartelas.map((cartela) => (
                  <div
                    key={cartela.id}
                    className={cn(
                      "p-4 rounded-2xl border transition-all duration-300",
                      cartela.completa
                        ? "bg-success/10 border-success/30"
                        : "bg-card/50 border-border/30 hover:border-primary/30"
                    )}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold">
                        Cartela {cartela.numeroCartela}
                      </span>
                      <span className={cn(
                        "text-xs font-bold",
                        cartela.completa ? "text-success" : "text-muted-foreground"
                      )}>
                        {Math.round(cartela.progresso || 0)}%
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.round(cartela.progresso || 0)}%` }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className={cn(
                          "h-full rounded-full",
                          cartela.completa
                            ? "bg-success"
                            : "bg-primary"
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA (Mobile-First com touch-friendly) */}
            <Link href={`/campanhas/${campanha.id}`} className="block">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl
                         bg-primary text-primary-foreground text-sm sm:text-base font-semibold
                         hover:bg-primary/90 active:bg-primary/80 transition-all duration-300
                         shadow-lg shadow-primary/20 touch-manipulation min-h-[44px]"
              >
                <span className="truncate">Ver Detalhes da Campanha</span>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* Navegação (Mobile-First com touch-friendly) */}
        {campanhas.length > 1 && (
          <div className="flex items-center justify-center gap-2 mt-3 sm:mt-4">
            {campanhas.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCampanhaAtiva(idx)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 touch-manipulation min-w-[8px]",
                  idx === campanhaAtiva
                    ? "w-8 bg-primary"
                    : "w-2 bg-muted-foreground/30 active:bg-muted-foreground/50 sm:hover:bg-muted-foreground/50"
                )}
                aria-label={`Ir para campanha ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
