'use client'

import { useEffect } from 'react'

interface ConfettiProps {
  trigger: boolean
}

/**
 * Componente de Confetes para celebração
 * 
 * Exibe confetes animados quando o usuário está no top 3
 */
const Confetti: React.FC<ConfettiProps> = ({ trigger }) => {
  useEffect(() => {
    if (!trigger) return

    // Criar confetes
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE']
    const confettiCount = 50

    for (let i = 0; i < confettiCount; i++) {
      const confetti = document.createElement('div')
      const color = colors[Math.floor(Math.random() * colors.length)]
      const size = Math.random() * 10 + 5
      const startX = Math.random() * window.innerWidth
      const startY = -10
      const duration = Math.random() * 3 + 2
      const delay = Math.random() * 0.5
      const rotation = Math.random() * 720 - 360

      confetti.style.position = 'fixed'
      confetti.style.left = `${startX}px`
      confetti.style.top = `${startY}px`
      confetti.style.width = `${size}px`
      confetti.style.height = `${size}px`
      confetti.style.backgroundColor = color
      confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0'
      confetti.style.pointerEvents = 'none'
      confetti.style.zIndex = '9999'
      confetti.style.opacity = '0'
      confetti.style.transform = `rotate(0deg)`

      document.body.appendChild(confetti)

      // Animar confete
      const animation = confetti.animate(
        [
          {
            transform: `translateY(0) rotate(0deg)`,
            opacity: 1,
          },
          {
            transform: `translateY(${window.innerHeight + 100}px) rotate(${rotation}deg)`,
            opacity: 0,
          },
        ],
        {
          duration: duration * 1000,
          delay: delay * 1000,
          easing: 'cubic-bezier(0.5, 0, 0.5, 1)',
        }
      )

      animation.onfinish = () => {
        confetti.remove()
      }
    }
  }, [trigger])

  return null
}

export default Confetti

