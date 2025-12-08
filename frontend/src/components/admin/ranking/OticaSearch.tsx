'use client'

import React, { useState, useMemo, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Store, X, Check } from 'lucide-react'

interface Otica {
  id: string
  nome: string
  cnpj: string
}

interface OticaSearchProps {
  oticas: Otica[]
  selectedOticaId?: string
  onSelect: (oticaId: string | null) => void
  placeholder?: string
}

/**
 * Componente de busca inteligente de óticas
 * 
 * Features:
 * - Autocomplete com busca em tempo real
 * - Mobile-first design
 * - Debounce para performance
 * - Feedback visual imediato
 */
const OticaSearch: React.FC<OticaSearchProps> = ({
  oticas,
  selectedOticaId,
  onSelect,
  placeholder = "Buscar ótica por nome ou CNPJ...",
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number; width: number } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Ótica selecionada
  const selectedOtica = useMemo(
    () => oticas.find(o => o.id === selectedOticaId),
    [oticas, selectedOticaId]
  )

  // Filtrar óticas baseado no termo de busca
  const filteredOticas = useMemo(() => {
    if (!searchTerm.trim()) return []

    const term = searchTerm.toLowerCase().trim()
    return oticas.filter(otica => {
      const nomeMatch = otica.nome.toLowerCase().includes(term)
      const cnpjMatch = otica.cnpj.replace(/\D/g, '').includes(term.replace(/\D/g, ''))
      return nomeMatch || cnpjMatch
    }).slice(0, 10) // Limitar a 10 resultados
  }, [searchTerm, oticas])

  // Calcular posição do dropdown quando abrir ou quando houver scroll/resize
  useEffect(() => {
    const updatePosition = () => {
      if (isOpen && inputRef.current) {
        // Usar requestAnimationFrame para garantir que o cálculo seja feito após o render
        requestAnimationFrame(() => {
          if (inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect()
            // Para fixed positioning, usamos coordenadas da viewport (sem scrollY/scrollX)
            setDropdownPosition({
              top: rect.bottom + 8, // 8px = mt-2 (relativo à viewport)
              left: rect.left, // relativo à viewport
              width: rect.width,
            })
          }
        })
      }
    }

    if (isOpen) {
      // Calcular posição imediatamente
      updatePosition()
      // Atualizar posição ao rolar ou redimensionar
      window.addEventListener('scroll', updatePosition, true)
      window.addEventListener('resize', updatePosition)
      return () => {
        window.removeEventListener('scroll', updatePosition, true)
        window.removeEventListener('resize', updatePosition)
      }
    }
  }, [isOpen, searchTerm])

  // Resetar posição quando fechar
  useEffect(() => {
    if (!isOpen) {
      setDropdownPosition(null)
    }
  }, [isOpen])

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setFocusedIndex(-1)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Navegação por teclado
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setFocusedIndex(prev => 
        prev < filteredOticas.length - 1 ? prev + 1 : prev
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setFocusedIndex(prev => prev > 0 ? prev - 1 : -1)
    } else if (e.key === 'Enter' && focusedIndex >= 0) {
      e.preventDefault()
      handleSelect(filteredOticas[focusedIndex].id)
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      setFocusedIndex(-1)
    }
  }

  const handleSelect = (oticaId: string) => {
    onSelect(oticaId === selectedOticaId ? null : oticaId)
    setSearchTerm('')
    setIsOpen(false)
    setFocusedIndex(-1)
    inputRef.current?.blur()
  }

  const handleClear = () => {
    onSelect(null)
    setSearchTerm('')
    setIsOpen(false)
    inputRef.current?.focus()
  }

  const formatCNPJ = (cnpj: string) => {
    const cleaned = cnpj.replace(/\D/g, '');
    return cleaned
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2')
      .substring(0, 18);
  }

  return (
    <div ref={containerRef} className="relative w-full z-[100000]">
      {/* Input de busca */}
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
          <Search className="w-5 h-5 text-muted-foreground" />
        </div>
        
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setIsOpen(true)
            setFocusedIndex(-1)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={selectedOtica ? selectedOtica.nome : placeholder}
          className="w-full h-12 sm:h-14 pl-12 pr-12 bg-background/60 dark:bg-background/40
                     border-2 border-border/50 rounded-xl
                     text-foreground font-medium text-sm sm:text-base
                     focus:outline-none focus:ring-4 focus:ring-warning/20 focus:border-warning
                     transition-all duration-300
                     placeholder:text-muted-foreground/60"
        />

        {/* Botão limpar */}
        {(selectedOticaId || searchTerm) && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2
                       p-1.5 rounded-lg hover:bg-muted/50
                       transition-colors duration-200
                       active:scale-95"
            aria-label="Limpar seleção"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* Badge da ótica selecionada */}
      {selectedOtica && !isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 flex items-center gap-2 px-4 py-2 bg-warning/10 border border-warning/20 rounded-xl"
        >
          <Store className="w-4 h-4 text-warning" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">
              {selectedOtica.nome}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatCNPJ(selectedOtica.cnpj)}
            </p>
          </div>
          <Check className="w-4 h-4 text-success flex-shrink-0" />
        </motion.div>
      )}

      {/* Dropdown de resultados - Usando fixed positioning para aparecer acima de tudo */}
      {typeof window !== 'undefined' && dropdownPosition && (
        <AnimatePresence>
          {isOpen && filteredOticas.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="fixed z-[99999] bg-card border-2 border-border/50 rounded-xl shadow-2xl
                         backdrop-blur-xl max-h-80 overflow-y-auto
                         scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent"
              style={{
                top: `${dropdownPosition.top}px`,
                left: `${dropdownPosition.left}px`,
                width: `${dropdownPosition.width}px`,
              }}
            >
            {filteredOticas.map((otica, index) => (
              <motion.button
                key={otica.id}
                onClick={() => handleSelect(otica.id)}
                onMouseEnter={() => setFocusedIndex(index)}
                className={`
                  w-full px-4 py-3 text-left
                  transition-colors duration-150
                  flex items-center gap-3
                  ${index === focusedIndex ? 'bg-warning/10' : 'hover:bg-muted/50'}
                  ${selectedOticaId === otica.id ? 'bg-warning/20 border-l-4 border-warning' : ''}
                `}
              >
                <div className="p-2 rounded-lg bg-warning/10">
                  <Store className="w-4 h-4 text-warning" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {otica.nome}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatCNPJ(otica.cnpj)}
                  </p>
                </div>
                {selectedOticaId === otica.id && (
                  <Check className="w-4 h-4 text-success flex-shrink-0" />
                )}
              </motion.button>
            ))}
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Mensagem quando não há resultados - Usando fixed positioning */}
      {typeof window !== 'undefined' && dropdownPosition && isOpen && searchTerm && filteredOticas.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed z-[99999] bg-card border-2 border-border/50 rounded-xl shadow-2xl p-6 text-center"
          style={{
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`,
            width: `${dropdownPosition.width}px`,
          }}
        >
          <p className="text-sm text-muted-foreground">
            Nenhuma ótica encontrada para "{searchTerm}"
          </p>
        </motion.div>
      )}
    </div>
  )
}

export default OticaSearch

