'use client'

import { useEffect } from 'react'
import { animate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import WolfekAvatar from './WolfekAvatar'
import type { WolfekBannerAvatarProps } from '@/types/wolfekTypes'

export default function WolfekBannerAvatar({ gaze, following, ambientMotion }: WolfekBannerAvatarProps) {
  const horizontal = useMotionValue(0)
  const vertical = useMotionValue(0)
  const x = useSpring(horizontal, { stiffness: 320, damping: 30 })
  const y = useSpring(vertical, { stiffness: 320, damping: 30 })
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || following || !ambientMotion) {
      horizontal.jump(0)
      vertical.jump(0)
      x.jump(0)
      y.jump(0)
      return
    }

    const timing = { duration: 4.2, repeat: Infinity, times: [0, .37, .41, .58, .62, 1], ease: 'easeInOut' as const }
    const lookLeft = animate(horizontal, [0, 0, -1.8, -1.8, 0, 0], timing)
    const lookDown = animate(vertical, [0, 0, 1.2, 1.2, 0, 0], timing)
    return () => {
      lookLeft.stop()
      lookDown.stop()
    }
  }, [horizontal, vertical, x, y, reduced, following, ambientMotion])

  return <WolfekAvatar positive supportive excited interactive={false} festive staticAnimation={!ambientMotion && !following} gaze={following ? gaze : { x, y }} />
}
