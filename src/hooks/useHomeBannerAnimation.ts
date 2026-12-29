'use client'

import { useEffect, useState } from 'react'
import { useAnimationControls, useReducedMotion } from 'framer-motion'
import { useBannerAmbientMotion } from '@/hooks/useBannerAmbientMotion'

export function useHomeBannerAnimation() {
  const [dismissed, setDismissed] = useState(false)
  const [closing, setClosing] = useState(false)
  const [entered, setEntered] = useState(false)
  const animation = useAnimationControls()
  const reduceMotion = useReducedMotion()
  const ambientMotion = useBannerAmbientMotion()

  useEffect(() => {
    if (dismissed) return

    let active = true
    const playEntry = async () => {
      if (closing) {
        await animation.start({
          x: 0,
          y: reduceMotion ? 0 : '-120%',
          opacity: 0,
          transition: { duration: reduceMotion ? 0 : .24, ease: 'easeIn' },
        })
        if (active) setDismissed(true)
        return
      }

      if (entered) {
        if (ambientMotion && !reduceMotion) {
          void animation.start({
            x: [0, 6, 0, -6, 0],
            transition: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
          })
        } else {
          animation.set({ x: 0 })
        }
        return
      }

      if (reduceMotion) {
        await animation.start({ x: 0, transition: { duration: 0 } })
      } else {
        const distance = window.innerWidth
        animation.set({ x: distance })
        await animation.start({
          x: [distance, -24, 10, -4, 0],
          transition: { duration: 1.25, times: [0, .66, .82, .93, 1], ease: ['easeOut', 'easeInOut', 'easeInOut', 'easeOut'] },
        })
      }
      if (active) setEntered(true)
    }

    void playEntry()
    return () => {
      active = false
      animation.stop()
    }
  }, [animation, ambientMotion, closing, dismissed, entered, reduceMotion])

  return { animation, ambientMotion, closing, dismissed, entered, reduceMotion, close: () => setClosing(true) }
}
