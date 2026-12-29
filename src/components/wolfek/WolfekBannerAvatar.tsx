'use client'

import WolfekAvatar from './WolfekAvatar'
import { useWolfekBannerGlances } from '@/hooks/useWolfekBannerGlances'
import type { WolfekBannerAvatarProps } from '@/types/wolfekTypes'

export default function WolfekBannerAvatar({ gaze, following, ambientMotion }: WolfekBannerAvatarProps) {
  const glance = useWolfekBannerGlances({ following, ambientMotion })

  return <WolfekAvatar positive supportive excited interactive={false} festive staticAnimation={!ambientMotion && !following} gaze={following ? gaze : glance} />
}
